const { FirestoreRepository, getFirestore } = require('../../../infrastructure/database');
const { BusinessRuleError, NotFoundError, COLLECTIONS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('FavoriteService');
const favRepository = new FirestoreRepository(COLLECTIONS.FAVORITES);

class FavoriteService {
  async addFavorite(customerId, turfId) {
    // Check if turf exists
    const turfDoc = await getFirestore().collection(COLLECTIONS.TURFS).doc(turfId).get();
    if (!turfDoc.exists) throw new NotFoundError('Turf not found');

    // Check if already favorited
    const existing = await favRepository.findMany([
      ['customerId', '==', customerId],
      ['turfId', '==', turfId]
    ]);

    if (existing.length > 0) {
      throw new BusinessRuleError('Turf is already in your favorites.');
    }

    const favRef = getFirestore().collection(COLLECTIONS.FAVORITES).doc();
    const favData = {
      id: favRef.id,
      customerId,
      turfId,
      createdAt: new Date(),
    };

    await favRef.set(favData);
    logger.info(`Customer ${customerId} favorited Turf ${turfId}`);
    return favData;
  }

  async removeFavorite(customerId, turfId) {
    const existing = await favRepository.findMany([
      ['customerId', '==', customerId],
      ['turfId', '==', turfId]
    ]);

    if (existing.length === 0) {
      throw new NotFoundError('Favorite not found.');
    }

    const favId = existing[0].id;
    await favRepository.delete(favId);
    logger.info(`Customer ${customerId} removed Turf ${turfId} from favorites`);
    return { success: true };
  }

  async getMyFavorites(customerId) {
    const favorites = await favRepository.findMany([['customerId', '==', customerId]]);
    
    if (favorites.length === 0) return [];

    // Fetch turf details to enrich the favorite response
    // Firestore 'in' queries are limited to 10 items, but for MVP let's assume we do 
    // a basic fetch. We can fetch them one by one or chunk it.
    // For simplicity of MVP, we chunk.
    const turfIds = favorites.map(f => f.turfId);
    
    const chunks = [];
    for (let i = 0; i < turfIds.length; i += 10) {
      chunks.push(turfIds.slice(i, i + 10));
    }

    const enrichedFavorites = [];
    
    for (const chunk of chunks) {
      const turfSnaps = await getFirestore().collection(COLLECTIONS.TURFS)
        .where('id', 'in', chunk)
        .get();
        
      const turfMap = {};
      turfSnaps.forEach(doc => {
        turfMap[doc.id] = doc.data();
      });

      for (const fav of favorites) {
        if (turfMap[fav.turfId]) {
          const t = turfMap[fav.turfId];
          enrichedFavorites.push({
            ...fav,
            turfName: t.name,
            turfImage: t.images && t.images.length > 0 ? t.images[0].url : null,
            turfRating: t.rating,
            turfLocation: t.location,
          });
        }
      }
    }

    return enrichedFavorites.sort((a, b) => b.createdAt - a.createdAt);
  }
}

module.exports = new FavoriteService();
