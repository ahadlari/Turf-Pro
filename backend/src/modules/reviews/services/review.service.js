const { FirestoreRepository, getFirestore } = require('../../../infrastructure/database');
const { BusinessRuleError, NotFoundError, COLLECTIONS, BOOKING_STATUS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('ReviewService');
const reviewRepository = new FirestoreRepository(COLLECTIONS.REVIEWS);

class ReviewService {
  async addReview(customer, data) {
    // 1. Verify that customer actually completed the booking
    const bookingRef = getFirestore().collection(COLLECTIONS.BOOKINGS).doc(data.bookingId);
    const bookingDoc = await bookingRef.get();

    if (!bookingDoc.exists) throw new NotFoundError('Booking not found');
    const booking = bookingDoc.data();

    if (booking.customerId !== customer.id) {
      throw new BusinessRuleError('You can only review your own bookings.');
    }
    
    // For MVP, we'll allow reviewing CONFIRMED or COMPLETED bookings. 
    // Usually, you only allow after COMPLETED (time has passed).
    if (booking.status !== BOOKING_STATUS.COMPLETED && booking.status !== BOOKING_STATUS.CONFIRMED) {
      throw new BusinessRuleError('You can only review completed matches.');
    }

    // 2. Check if already reviewed
    const existingReviews = await reviewRepository.findMany([['bookingId', '==', data.bookingId]]);
    if (existingReviews.length > 0) {
      throw new BusinessRuleError('You have already reviewed this booking.');
    }

    // 3. Atomically add review and update turf rating
    return await getFirestore().runTransaction(async (transaction) => {
      // Fetch Turf
      const turfRef = getFirestore().collection(COLLECTIONS.TURFS).doc(data.turfId);
      const turfDoc = await transaction.get(turfRef);
      if (!turfDoc.exists) throw new NotFoundError('Turf not found');
      const turf = turfDoc.data();

      // Create Review
      const reviewRef = getFirestore().collection(COLLECTIONS.REVIEWS).doc();
      const reviewData = {
        id: reviewRef.id,
        turfId: data.turfId,
        bookingId: data.bookingId,
        customerId: customer.id,
        customerName: customer.name || 'TurfBook User',
        rating: data.rating,
        comment: data.comment || '',
        createdAt: new Date(),
      };
      
      transaction.set(reviewRef, reviewData);

      // Update Turf aggregate rating
      // Average Rating = ((old_rating * old_count) + new_rating) / (old_count + 1)
      const currentCount = turf.reviewCount || 0;
      const currentRating = turf.rating || 0;
      
      const newCount = currentCount + 1;
      const newRating = ((currentRating * currentCount) + data.rating) / newCount;

      transaction.update(turfRef, {
        rating: Number(newRating.toFixed(1)),
        reviewCount: newCount,
        updatedAt: new Date(),
      });

      logger.info(`Review added for turf ${data.turfId} by ${customer.id}`);
      return reviewData;
    });
  }

  async getTurfReviews(turfId, limit = 20) {
    const reviews = await reviewRepository.findMany([['turfId', '==', turfId]], { limit });
    return reviews.sort((a, b) => b.createdAt - a.createdAt); // newest first
  }
}

module.exports = new ReviewService();
