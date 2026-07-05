const formatReviewResponse = (review) => {
  return {
    id: review.id,
    turfId: review.turfId,
    customerId: review.customerId,
    customerName: review.customerName, // denormalized
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  };
};

const formatReviewList = (reviews) => {
  return reviews.map(formatReviewResponse);
};

module.exports = {
  formatReviewResponse,
  formatReviewList,
};
