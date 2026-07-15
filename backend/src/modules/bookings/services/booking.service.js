const { FirestoreRepository, getFirestore } = require('../../../infrastructure/database');
const { NotFoundError, BusinessRuleError, AuthorizationError, COLLECTIONS, BOOKING_STATUS, SLOT_STATUS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('BookingService');
const bookingRepository = new FirestoreRepository(COLLECTIONS.BOOKINGS);
const turfRepository = new FirestoreRepository(COLLECTIONS.TURFS);

class BookingService {
  // Initiates a booking. It holds the slot and creates a PENDING booking.
  // In Phase 7 (Payment), this PENDING booking will be confirmed.
  async createBooking(customerId, { slotId }) {
    return await getFirestore().runTransaction(async (transaction) => {
      // 1. Fetch slot
      const slotRef = getFirestore().collection(COLLECTIONS.SLOTS).doc(slotId);
      const slotDoc = await transaction.get(slotRef);
      
      if (!slotDoc.exists) throw new NotFoundError('Slot not found');
      const slot = slotDoc.data();

      if (slot.status !== SLOT_STATUS.AVAILABLE) {
        throw new BusinessRuleError(`Slot is not available. Status: ${slot.status}`);
      }

      // 2. Fetch turf for denormalizing data
      const turfRef = getFirestore().collection(COLLECTIONS.TURFS).doc(slot.turfId);
      const turfDoc = await transaction.get(turfRef);
      if (!turfDoc.exists) throw new NotFoundError('Turf not found');
      const turf = turfDoc.data();

      // 3. Hold the slot
      transaction.update(slotRef, {
        status: SLOT_STATUS.HOLD,
        heldBy: customerId,
        heldAt: new Date(),
        updatedAt: new Date(),
      });

      // 4. Create PENDING booking
      const bookingRef = getFirestore().collection(COLLECTIONS.BOOKINGS).doc();
      const bookingData = {
        id: bookingRef.id,
        customerId,
        ownerId: turf.ownerId,
        turfId: turf.id,
        slotId: slot.id,
        turfName: turf.name,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        amount: slot.price, // Final amount for MVP
        status: BOOKING_STATUS.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      transaction.set(bookingRef, bookingData);
      
      logger.info(`Booking ${bookingRef.id} created (PENDING) for slot ${slotId} by user ${customerId}`);
      return bookingData;
    });
  }

  // Get bookings for a customer
  async getMyBookings(customerId) {
    const bookings = await bookingRepository.findMany([{ field: 'customerId', operator: '==', value: customerId }]);
    return bookings.sort((a, b) => b.createdAt - a.createdAt); // Newest first
  }

  // Get bookings for an owner (across all their turfs)
  async getOwnerBookings(ownerId) {
    const bookings = await bookingRepository.findMany([{ field: 'ownerId', operator: '==', value: ownerId }]);
    return bookings.sort((a, b) => b.createdAt - a.createdAt);
  }

  // Admin view all bookings
  async getAllBookings(limit = 50) {
    return await bookingRepository.findMany([], { limit });
  }

  // Customer or Owner cancels a booking
  async cancelBooking(userId, userRole, bookingId, reason) {
    return await getFirestore().runTransaction(async (transaction) => {
      const bookingRef = getFirestore().collection(COLLECTIONS.BOOKINGS).doc(bookingId);
      const bookingDoc = await transaction.get(bookingRef);
      
      if (!bookingDoc.exists) throw new NotFoundError('Booking not found');
      const booking = bookingDoc.data();

      // Auth check
      if (userRole === 'customer' && booking.customerId !== userId) {
        throw new AuthorizationError('Not authorized to cancel this booking.');
      }
      if (userRole === 'owner' && booking.ownerId !== userId) {
        throw new AuthorizationError('Not authorized to cancel this booking.');
      }

      if (booking.status === BOOKING_STATUS.CANCELLED || booking.status === BOOKING_STATUS.COMPLETED) {
        throw new BusinessRuleError(`Cannot cancel a booking with status: ${booking.status}`);
      }

      // 1. Update Booking
      transaction.update(bookingRef, {
        status: BOOKING_STATUS.CANCELLED,
        cancellationReason: reason || 'User initiated',
        cancelledBy: userId,
        updatedAt: new Date(),
      });

      // 2. Free up the slot
      const slotRef = getFirestore().collection(COLLECTIONS.SLOTS).doc(booking.slotId);
      transaction.update(slotRef, {
        status: SLOT_STATUS.AVAILABLE,
        heldBy: null,
        updatedAt: new Date(),
      });

      // Note: If booking was CONFIRMED and paid, we would trigger a refund process here (Phase 7).

      logger.info(`Booking ${bookingId} cancelled by ${userRole} ${userId}`);
      return { ...booking, status: BOOKING_STATUS.CANCELLED };
    });
  }
}

module.exports = new BookingService();
