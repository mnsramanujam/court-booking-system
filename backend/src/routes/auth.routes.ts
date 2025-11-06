import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { loginValidation, otpRequestValidation, otpVerifyValidation } from '../middleware/validators';

export const createAuthRoutes = (authController: AuthController): Router => {
  const router = Router();

  router.post('/login', loginValidation, authController.login);
  router.post('/guest-otp', otpRequestValidation, authController.requestGuestOTP);
  router.post('/verify-otp', otpVerifyValidation, authController.verifyGuestOTP);

  return router;
};
