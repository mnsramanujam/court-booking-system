import { Router } from 'express';
import { createAuthRoutes } from './auth.routes';
import { createBookingRoutes } from './booking.routes';
import { createAdminRoutes } from './admin.routes';
import paymentRoutes from './payment';
import { AuthController } from '../controllers/AuthController';
import { BookingController } from '../controllers/BookingController';
import { AdminController } from '../controllers/AdminController';

export interface RouteControllers {
  authController: AuthController;
  bookingController: BookingController;
  adminController: AdminController;
}

export const createRoutes = (controllers: RouteControllers): Router => {
  const router = Router();

  router.use('/auth', createAuthRoutes(controllers.authController));
  router.use('/bookings', createBookingRoutes(controllers.bookingController));
  router.use('/admin', createAdminRoutes(controllers.adminController));
  router.use('/payments', paymentRoutes);

  // Health check
  router.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  return router;
};
