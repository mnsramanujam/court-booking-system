import { Router } from 'express';
import { PaymentController } from '../controllers/PaymentController';
import { authenticate } from '../middleware/auth';
import { PaymentService } from '../services/PaymentService';
import { PaymentRepository } from '../repositories/PaymentRepository';
import { BookingRepository } from '../repositories/BookingRepository';
import { MembershipRepository } from '../repositories/MembershipRepository';
import { UserRepository } from '../repositories/UserRepository';
import { getDatabase } from '../config/database';

const router = Router();

// Initialize repositories
const db = getDatabase();
const paymentRepository = new PaymentRepository(db);
const bookingRepository = new BookingRepository(db);
const membershipRepository = new MembershipRepository(db);
const userRepository = new UserRepository(db);

// Initialize service
const paymentService = new PaymentService(
  paymentRepository,
  bookingRepository,
  membershipRepository,
  userRepository
);

// Initialize controller
const paymentController = new PaymentController(paymentService);

// Routes
router.post('/create-order', authenticate, paymentController.createOrder);
router.post('/verify', authenticate, paymentController.verifyPayment);
router.get('/my-payments', authenticate, paymentController.getUserPayments);

export default router;
