const reviewService = require('../services/review.service');
const { formatReviewResponse, formatReviewList } = require('../dto/review.dto');
const { sendSuccess, sendCreated } = require('../../../shared');

const addReview = async (req, res, next) => {
  try {
    const review = await reviewService.addReview(req.user, req.body);
    return sendCreated(res, formatReviewResponse(review), 'Review submitted successfully.');
  } catch (error) {
    next(error);
  }
};

const getTurfReviews = async (req, res, next) => {
  try {
    const { turfId } = req.params;
    const { limit } = req.query;
    const reviews = await reviewService.getTurfReviews(turfId, limit ? parseInt(limit) : 20);
    return sendSuccess(res, formatReviewList(reviews), 'Reviews retrieved.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addReview,
  getTurfReviews,
};
