import { Router } from 'express';
import { AdminController } from '../controllers/AdminController';
import { authenticate, authorizeAdmin } from '../middleware/auth';
import { createMemberValidation, createCourtValidation } from '../middleware/validators';
import { body } from 'express-validator';
import { handleValidationErrors } from '../middleware/validators';

export const createAdminRoutes = (adminController: AdminController): Router => {
  const router = Router();

  // All routes require admin authentication
  router.use(authenticate, authorizeAdmin);

  // User Management
  router.post('/users', createMemberValidation, adminController.createMember);
  router.get('/users', adminController.getAllUsers);
  router.put('/users/:id/status', [
    body('is_active').isBoolean(),
    handleValidationErrors
  ], adminController.updateUserStatus);
  router.post('/users/:id/renew-membership', [
    body('duration_months').isInt({ min: 1 }),
    body('monthly_fee').optional().isFloat({ min: 0 }),
    handleValidationErrors
  ], adminController.renewMembership);

  // Court Management
  router.post('/courts', createCourtValidation, adminController.createCourt);
  router.get('/courts', adminController.getAllCourts);
  router.put('/courts/:id', adminController.updateCourtAvailability);
  router.delete('/courts/:id', adminController.deleteCourt);
  router.get('/courts/occupancy', adminController.getCourtOccupancy);

  // Booking Monitoring
  router.get('/bookings', adminController.getAllBookings);

  return router;
};
