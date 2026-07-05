const bookingService = require('../services/booking.service');
const { formatBookingResponse, formatBookingList } = require('../dto/booking.dto');
const { sendSuccess, sendCreated } = require('../../../shared');

const createBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(req.user.id, req.body);
    return sendCreated(res, formatBookingResponse(booking), 'Booking initiated successfully. Please complete payment.');
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user.id);
    return sendSuccess(res, formatBookingList(bookings), 'My bookings retrieved.');
  } catch (error) {
    next(error);
  }
};

const getOwnerBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getOwnerBookings(req.user.id);
    return sendSuccess(res, formatBookingList(bookings), 'Owner bookings retrieved.');
  } catch (error) {
    next(error);
  }
};

const getAllBookingsAdmin = async (req, res, next) => {
  try {
    const bookings = await bookingService.getAllBookings();
    return sendSuccess(res, formatBookingList(bookings), 'All bookings retrieved.');
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    const booking = await bookingService.cancelBooking(req.user.id, req.user.role, bookingId, reason);
    return sendSuccess(res, formatBookingResponse(booking), 'Booking cancelled successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  getAllBookingsAdmin,
  cancelBooking,
};
