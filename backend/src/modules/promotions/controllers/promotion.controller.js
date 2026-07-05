const promotionService = require('../services/promotion.service');
const { formatPromotionResponse, formatPromotionList } = require('../dto/promotion.dto');
const { sendSuccess, sendCreated } = require('../../../shared');

const createPromotion = async (req, res, next) => {
  try {
    const promo = await promotionService.createPromotion(req.user.id, req.user.role, req.body);
    return sendCreated(res, formatPromotionResponse(promo), 'Promotion created successfully.');
  } catch (error) {
    next(error);
  }
};

const validatePromotion = async (req, res, next) => {
  try {
    const { code, turfId } = req.body;
    const promo = await promotionService.validatePromotion(code, turfId);
    return sendSuccess(res, formatPromotionResponse(promo), 'Promotion applied successfully.');
  } catch (error) {
    next(error);
  }
};

const getOwnerPromotions = async (req, res, next) => {
  try {
    const promos = await promotionService.getMyPromotions(req.user.id);
    return sendSuccess(res, formatPromotionList(promos), 'Promotions retrieved.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPromotion,
  validatePromotion,
  getOwnerPromotions,
};
