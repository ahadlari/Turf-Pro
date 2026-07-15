const { FirestoreRepository } = require('../../../infrastructure/database');
const { NotFoundError, AuthorizationError, COLLECTIONS, OWNER_STATUS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('TurfService');
const turfRepository = new FirestoreRepository(COLLECTIONS.TURFS);
const ownerRepository = new FirestoreRepository(COLLECTIONS.OWNERS);

class TurfService {
  async checkOwnerStatus(ownerId) {
    const owner = await ownerRepository.findById(ownerId);
    if (!owner) throw new NotFoundError('Owner not found');
    if (owner.status !== OWNER_STATUS.APPROVED) {
      throw new AuthorizationError('Owner account is not approved. Cannot manage turfs.');
    }
    return owner;
  }

  async createTurf(ownerId, turfData) {
    await this.checkOwnerStatus(ownerId);

    const newTurf = await turfRepository.create({
      ...turfData,
      ownerId,
      rating: 0,
      totalReviews: 0,
      isVerified: false, // Turfs might need separate admin verification
      status: 'PENDING', // Required for admin dashboard queries
    });

    logger.info(`Turf created: ${newTurf.id} by Owner: ${ownerId}`);
    return newTurf;
  }

  async updateTurf(ownerId, turfId, updateData) {
    await this.checkOwnerStatus(ownerId);
    
    const turf = await turfRepository.findById(turfId);
    if (!turf) throw new NotFoundError('Turf not found');
    
    if (turf.ownerId !== ownerId) {
      throw new AuthorizationError('You do not have permission to update this turf.');
    }

    const updatedTurf = await turfRepository.update(turfId, updateData);
    logger.info(`Turf updated: ${turfId} by Owner: ${ownerId}`);
    return updatedTurf;
  }

  async getTurfById(turfId) {
    const turf = await turfRepository.findById(turfId);
    if (!turf) throw new NotFoundError('Turf not found');
    return turf;
  }

  async getTurfsByOwner(ownerId) {
    return turfRepository.findMany([{ field: 'ownerId', operator: '==', value: ownerId }]);
  }

  async searchTurfs(filters = {}) {
    const { cityId, minPrice, maxPrice, startAfter } = filters;
    const limit = filters.limit ? Number(filters.limit) : 20;
    
    // In a production NoSQL environment (like Firestore), complex multi-field filtering + geo-queries 
    // often require Algolia, Typesense, or ElasticSearch.
    // For this implementation, we will use basic Firestore querying.
    
    const conditions = [];
    conditions.push({ field: 'isActive', operator: '==', value: true });
    conditions.push({ field: 'isVerified', operator: '==', value: true });
    
    if (cityId) {
      conditions.push({ field: 'location.cityId', operator: '==', value: cityId });
    }
    
    // Firestore only allows range filters on one field. So we do in-memory filtering if needed,
    // or just rely on basic limits. Here we apply minPrice if provided.
    if (minPrice) {
      conditions.push({ field: 'basePricePerHour', operator: '>=', value: Number(minPrice) });
    }
    
    let turfs = await turfRepository.findMany(conditions, { limit, startAfter });
    
    // In-memory max price filter since Firestore can't do multiple range fields easily
    if (maxPrice) {
      turfs = turfs.filter(t => t.basePricePerHour <= Number(maxPrice));
    }

    return turfs;
  }

  async verifyTurfByAdmin(adminId, turfId) {
    const turf = await turfRepository.findById(turfId);
    if (!turf) throw new NotFoundError('Turf not found');
    
    const updatedTurf = await turfRepository.update(turfId, { 
      isVerified: true,
      verifiedBy: adminId,
      verifiedAt: new Date()
    });
    
    logger.info(`Turf ${turfId} verified by admin ${adminId}`);
    return updatedTurf;
  }
}

module.exports = new TurfService();
