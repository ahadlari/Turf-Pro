const { FirestoreRepository, getFirestore } = require('../../../infrastructure/database');
const { BusinessRuleError, NotFoundError, AuthorizationError, COLLECTIONS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('PromotionService');
const promoRepository = new FirestoreRepository(COLLECTIONS.PROMOTIONS);
const turfRepository = new FirestoreRepository(COLLECTIONS.TURFS);

class PromotionService {
  async createPromotion(userId, userRole, data) {
    // 1. Authorization & Turf Validation
    if (data.turfId) {
      const turf = await turfRepository.findById(data.turfId);
      if (!turf) throw new NotFoundError('Turf not found');
      
      if (userRole === 'owner' && turf.ownerId !== userId) {
        throw new AuthorizationError('Not authorized to create promotions for this turf.');
      }
    } else {
      // Only admins can create global promos
      if (userRole !== 'admin' && userRole !== 'superadmin') {
        throw new AuthorizationError('Only admins can create global promotions.');
      }
    }

    // 2. Check for duplicate active code
    const existingPromos = await promoRepository.findMany([
      ['code', '==', data.code],
      ['isActive', '==', true]
    ]);

    if (existingPromos.length > 0) {
      throw new BusinessRuleError('An active promotion with this code already exists.');
    }

    // 3. Create Promotion
    const promoRef = getFirestore().collection(COLLECTIONS.PROMOTIONS).doc();
    const promoData = {
      id: promoRef.id,
      code: data.code,
      discountPercentage: data.discountPercentage,
      validFrom: data.validFrom,
      validUntil: data.validUntil,
      maxUses: data.maxUses || null,
      usedCount: 0,
      turfId: data.turfId || null,
      createdBy: userId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await promoRef.set(promoData);
    logger.info(`Promotion ${data.code} created by ${userId}`);
    return promoData;
  }

  async validatePromotion(code, turfId) {
    const today = new Date().toISOString().split('T')[0];
    
    // Find active promo by code
    const promos = await promoRepository.findMany([
      ['code', '==', code],
      ['isActive', '==', true]
    ]);

    if (promos.length === 0) {
      throw new BusinessRuleError('Invalid or expired promotion code.');
    }

    const promo = promos[0];

    // Check validity dates
    if (promo.validFrom > today || promo.validUntil < today) {
      throw new BusinessRuleError('Promotion code is expired or not yet valid.');
    }

    // Check usage limits
    if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
      throw new BusinessRuleError('Promotion code usage limit reached.');
    }

    // Check turf applicability
    if (promo.turfId && promo.turfId !== turfId) {
      throw new BusinessRuleError('Promotion code is not valid for this turf.');
    }

    return promo;
  }

  async getMyPromotions(ownerId) {
    // Find all turfs owned by this owner
    const turfs = await turfRepository.findMany([['ownerId', '==', ownerId]]);
    const turfIds = turfs.map(t => t.id);
    
    if (turfIds.length === 0) return [];

    // Note: Firestore 'in' queries are limited to 10 items.
    // For MVP, we will fetch them client side or do simple loops if > 10.
    // Assuming < 10 turfs for MVP.
    const chunks = [];
    for (let i = 0; i < turfIds.length; i += 10) {
      chunks.push(turfIds.slice(i, i + 10));
    }

    let allPromos = [];
    for (const chunk of chunks) {
      const promos = await promoRepository.findMany([['turfId', 'in', chunk]]);
      allPromos = allPromos.concat(promos);
    }

    return allPromos;
  }

  async incrementUsage(promoId) {
    return await getFirestore().runTransaction(async (transaction) => {
      const promoRef = getFirestore().collection(COLLECTIONS.PROMOTIONS).doc(promoId);
      const promoDoc = await transaction.get(promoRef);
      if (!promoDoc.exists) return null;
      
      const promo = promoDoc.data();
      const newCount = promo.usedCount + 1;
      
      let isActive = promo.isActive;
      if (promo.maxUses !== null && newCount >= promo.maxUses) {
        isActive = false;
      }

      transaction.update(promoRef, { usedCount: newCount, isActive });
    });
  }
}

module.exports = new PromotionService();
