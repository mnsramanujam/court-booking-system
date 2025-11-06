import { Router } from 'express';
import { BookingController } from '../controllers/BookingController';
import { authenticate } from '../middleware/auth';
import { createBookingValidation } from '../middleware/validators';

export const createBookingRoutes = (bookingController: BookingController): Router => {
  const router = Router();

  router.get('/availability', authenticate, bookingController.getAvailableSlots);
  router.post('/', authenticate, createBookingValidation, bookingController.createBooking);
  router.get('/my-bookings', authenticate, bookingController.getMyBookings);
  router.get('/:id', authenticate, bookingController.getBookingById);
  router.delete('/:id', authenticate, bookingController.cancelBooking);

  return router;
};
