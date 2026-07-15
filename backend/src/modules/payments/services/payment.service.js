const crypto = require('crypto');
const { getRazorpayInstance } = require('../../../config');
const { env } = require('../../../config');
const { FirestoreRepository, getFirestore } = require('../../../infrastructure/database');
const { 
  NotFoundError, 
  BusinessRuleError, 
  COLLECTIONS, 
  BOOKING_STATUS,
  SLOT_STATUS,
  PAYMENT_STATUS 
} = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');
const promotionService = require('../../promotions/services/promotion.service');

const logger = createModuleLogger('PaymentService');
const bookingRepository = new FirestoreRepository(COLLECTIONS.BOOKINGS);

class PaymentService {
  async createOrder(customerId, bookingId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new NotFoundError('Booking not found');
    if (booking.customerId !== customerId) throw new NotFoundError('Booking not found');
    
    if (booking.status !== BOOKING_STATUS.PENDING) {
      throw new BusinessRuleError(`Cannot create payment for booking with status: ${booking.status}`);
    }

    // Amount is in rupees. Razorpay expects paise (multiply by 100).
    const amountInPaise = Math.round(booking.amount * 100);

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rcpt_bk_${bookingId}`,
      notes: {
        bookingId: bookingId,
        customerId: customerId,
        turfId: booking.turfId
      }
    };

    try {
      const razorpay = getRazorpayInstance();
      if (!razorpay) throw new Error('Razorpay is not configured');
      const order = await razorpay.orders.create(options);
      logger.info(`Razorpay order created for booking ${bookingId}`);
      return order;
    } catch (error) {
      logger.error('Error creating Razorpay order:', error);
      throw new BusinessRuleError('Failed to initialize payment gateway.');
    }
  }

  async verifyPayment(customerId, { razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
    // 1. Verify Signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      throw new BusinessRuleError('Invalid payment signature. Verification failed.');
    }

    // 2. We need to find the booking associated with this order.
    // Razorpay allows fetching the order to read notes, but for efficiency, 
    // a real app usually stores order_id in the Booking doc when created.
    // For MVP, since we don't have order_id saved in booking (we just created it on the fly),
    // we'll fetch the order details from Razorpay to get the bookingId from notes.
    let razorpayOrder;
    try {
      const razorpay = getRazorpayInstance();
      if (!razorpay) throw new Error('Razorpay is not configured');
      razorpayOrder = await razorpay.orders.fetch(razorpay_order_id);
    } catch (error) {
      logger.error('Error fetching Razorpay order details:', error);
      throw new BusinessRuleError('Payment verified locally but order details could not be retrieved from Razorpay.');
    }

    const bookingId = razorpayOrder.notes.bookingId;
    if (!bookingId) throw new BusinessRuleError('Booking ID missing from Razorpay order notes.');

    // 3. Atomically update Booking, Slot, and create Payment record
    return await getFirestore().runTransaction(async (transaction) => {
      const bookingRef = getFirestore().collection(COLLECTIONS.BOOKINGS).doc(bookingId);
      const bookingDoc = await transaction.get(bookingRef);
      
      if (!bookingDoc.exists) throw new NotFoundError('Booking not found');
      const booking = bookingDoc.data();

      if (booking.customerId !== customerId) throw new NotFoundError('Booking not found');
      
      if (booking.status !== BOOKING_STATUS.PENDING) {
        throw new BusinessRuleError(`Booking is already in status: ${booking.status}`);
      }

      // Update Booking
      transaction.update(bookingRef, {
        status: BOOKING_STATUS.CONFIRMED,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        updatedAt: new Date(),
      });

      // Update Slot
      const slotRef = getFirestore().collection(COLLECTIONS.SLOTS).doc(booking.slotId);
      transaction.update(slotRef, {
        status: SLOT_STATUS.BOOKED,
        updatedAt: new Date(),
      });

      // Create Payment Record
      const paymentRef = getFirestore().collection(COLLECTIONS.PAYMENTS).doc();
      const paymentData = {
        id: paymentRef.id,
        bookingId,
        customerId,
        ownerId: booking.ownerId,
        turfId: booking.turfId,
        amount: booking.amount, // in rupees
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        status: PAYMENT_STATUS.COMPLETED,
        paymentMethod: 'RAZORPAY',
        createdAt: new Date(),
      };
      
      transaction.set(paymentRef, paymentData);

      logger.info(`Payment verified and booking ${bookingId} confirmed.`);
      return { ...booking, status: BOOKING_STATUS.CONFIRMED };
    });
  }
  async confirmFreeBooking(customerId, bookingId, promoCode) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new NotFoundError('Booking not found');
    if (booking.customerId !== customerId) throw new NotFoundError('Booking not found');
    
    if (booking.status !== BOOKING_STATUS.PENDING) {
      throw new BusinessRuleError(`Cannot confirm booking with status: ${booking.status}`);
    }

    // 1. Validate promo code
    const promo = await promotionService.validatePromotion(promoCode, booking.turfId);
    
    // 2. Check if discount is 100%
    if (promo.discountPercentage !== 100) {
      throw new BusinessRuleError('This endpoint is only for 100% free bookings.');
    }

    return await getFirestore().runTransaction(async (transaction) => {
      // Get fresh booking
      const bookingRef = getFirestore().collection(COLLECTIONS.BOOKINGS).doc(bookingId);
      const bookingDoc = await transaction.get(bookingRef);
      if (!bookingDoc.exists) throw new NotFoundError('Booking not found');
      
      const currentBooking = bookingDoc.data();
      if (currentBooking.status !== BOOKING_STATUS.PENDING) {
        throw new BusinessRuleError('Booking is no longer pending.');
      }

      // Update Booking
      transaction.update(bookingRef, {
        status: BOOKING_STATUS.CONFIRMED,
        paymentStatus: PAYMENT_STATUS.COMPLETED,
        updatedAt: new Date(),
        promoCodeApplied: promoCode,
        discountPercentage: promo.discountPercentage
      });

      // Update Slot
      const slotRef = getFirestore().collection(COLLECTIONS.SLOTS).doc(currentBooking.slotId);
      transaction.update(slotRef, {
        status: SLOT_STATUS.BOOKED,
        updatedAt: new Date(),
      });

      // Create Payment Record for 0 amount
      const paymentRef = getFirestore().collection(COLLECTIONS.PAYMENTS).doc();
      const paymentData = {
        id: paymentRef.id,
        bookingId: bookingId,
        customerId: customerId,
        ownerId: currentBooking.ownerId,
        turfId: currentBooking.turfId,
        amount: 0,
        currency: 'INR',
        status: PAYMENT_STATUS.COMPLETED,
        gateway: 'FreePromo',
        paymentMethod: 'PromoCode',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      transaction.set(paymentRef, paymentData);

      // We cannot easily increment usage inside this transaction without fetching promoRef,
      // But we can do it after transaction.
      return { ...currentBooking, status: BOOKING_STATUS.CONFIRMED };
    }).then(async (result) => {
      // Increment usage count of promo code
      await promotionService.incrementUsage(promo.id);
      logger.info(`Free Booking ${bookingId} confirmed with promo ${promoCode}`);
      return result;
    });
  }
}

module.exports = new PaymentService();
