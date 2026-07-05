const formatPaymentResponse = (payment) => {
  return {
    id: payment.id,
    bookingId: payment.bookingId,
    amount: payment.amount,
    status: payment.status,
    paymentMethod: payment.paymentMethod,
    createdAt: payment.createdAt,
  };
};

module.exports = {
  formatPaymentResponse,
};
