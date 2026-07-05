const formatBookingResponse = (booking) => {
  return {
    id: booking.id,
    customerId: booking.customerId,
    turfId: booking.turfId,
    slotId: booking.slotId,
    turfName: booking.turfName,
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    amount: booking.amount,
    status: booking.status,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
  };
};

const formatBookingList = (bookings) => {
  return bookings.map(formatBookingResponse);
};

module.exports = {
  formatBookingResponse,
  formatBookingList,
};
