const formatPromotionResponse = (promo) => {
  return {
    id: promo.id,
    code: promo.code,
    discountPercentage: promo.discountPercentage,
    validFrom: promo.validFrom,
    validUntil: promo.validUntil,
    maxUses: promo.maxUses,
    usedCount: promo.usedCount,
    turfId: promo.turfId,
    createdBy: promo.createdBy,
    isActive: promo.isActive,
  };
};

const formatPromotionList = (promos) => {
  return promos.map(formatPromotionResponse);
};

module.exports = {
  formatPromotionResponse,
  formatPromotionList,
};
