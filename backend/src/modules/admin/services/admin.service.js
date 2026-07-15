const { FirestoreRepository, getFirestore } = require('../../../infrastructure/database');
const { COLLECTIONS, NotFoundError, BusinessRuleError, BOOKING_STATUS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('AdminService');

class AdminService {
  async getGlobalAnalytics() {
    // Note: In Firestore, count() queries are efficient. 
    // We will use standard collection counting for analytics.
    const db = getFirestore();
    
    const usersCountSnap = await getFirestore().collection(COLLECTIONS.USERS).count().get();
    const turfsCountSnap = await getFirestore().collection(COLLECTIONS.TURFS).count().get();
    const bookingsCountSnap = await getFirestore().collection(COLLECTIONS.BOOKINGS).count().get();

    // To get total revenue, we have to fetch all completed/confirmed bookings or aggregate.
    // For MVP, if there are many bookings this is slow, but acceptable for a small app.
    // In production, you'd use a Cloud Function to keep a running total.
    const bookingsQuery = await getFirestore().collection(COLLECTIONS.BOOKINGS)
      .where('status', 'in', [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.COMPLETED])
      .get();
      
    let totalRevenue = 0;
    bookingsQuery.docs.forEach(doc => {
      totalRevenue += doc.data().amount || 0;
    });

    const recentBookings = await getFirestore().collection(COLLECTIONS.BOOKINGS)
      .orderBy('createdAt', 'desc')
      .limit(5)
      .get()
      .then(snap => snap.docs.map(doc => doc.data()));

    return {
      totalUsers: usersCountSnap.data().count,
      totalTurfs: turfsCountSnap.data().count,
      totalBookings: bookingsCountSnap.data().count,
      totalRevenue,
      recentBookings,
    };
  }

  async getPendingTurfs() {
    const db = getFirestore();
    const snap = await getFirestore().collection(COLLECTIONS.TURFS)
      .where('status', '==', 'PENDING')
      .get();
    return snap.docs.map(doc => {
      const data = doc.data();
      return { id: doc.id, ...data }; // ensure ID is included!
    });
  }

  async verifyTurf(turfId, status, rejectionReason) {
    const db = getFirestore();
    return await getFirestore().runTransaction(async (transaction) => {
      const turfRef = getFirestore().collection(COLLECTIONS.TURFS).doc(turfId);
      const turfDoc = await transaction.get(turfRef);

      if (!turfDoc.exists) throw new NotFoundError('Turf not found');
      
      const updateData = {
        status,
        isVerified: status === 'APPROVED',
        rejectionReason: status === 'REJECTED' ? rejectionReason : null,
        updatedAt: new Date()};

      transaction.update(turfRef, updateData);
      
      logger.info(`Turf ${turfId} verification status set to ${status}`);
      return { ...turfDoc.data(), ...updateData };
    });
  }
}

module.exports = new AdminService();
