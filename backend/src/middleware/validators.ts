import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  next();
};

export const loginValidation = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

export const otpRequestValidation = [
  body('mobile').trim().custom((value) => {
    // Test account
    if (value === '0000') {
      return true;
    }
    // Must be exactly 10 digits for regular accounts
    if (!/^\d{10}$/.test(value)) {
      throw new Error('Mobile number must be exactly 10 digits');
    }
    return true;
  }),
  handleValidationErrors
];

export const otpVerifyValidation = [
  body('mobile').trim().custom((value) => {
    // Test account
    if (value === '0000') {
      return true;
    }
    // Must be exactly 10 digits for regular accounts
    if (!/^\d{10}$/.test(value)) {
      throw new Error('Mobile number must be exactly 10 digits');
    }
    return true;
  }),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  handleValidationErrors
];

export const createBookingValidation = [
  body('court_id').isInt({ min: 1 }).withMessage('Valid court ID is required'),
  body('booking_date').isDate().withMessage('Valid booking date is required (YYYY-MM-DD)'),
  body('start_time').matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Valid start time is required (HH:MM)'),
  body('end_time').matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Valid end time is required (HH:MM)'),
  handleValidationErrors
];

export const createMemberValidation = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('mobile').trim().custom((value) => {
    // Must be exactly 10 digits
    if (!/^\d{10}$/.test(value)) {
      throw new Error('Mobile number must be exactly 10 digits');
    }
    return true;
  }),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('monthly_fee').isFloat({ min: 0 }).withMessage('Valid monthly fee is required'),
  body('membership_duration_months').isInt({ min: 1 }).withMessage('Valid duration is required'),
  handleValidationErrors
];

export const createCourtValidation = [
  body('court_name').trim().notEmpty().withMessage('Court name is required'),
  handleValidationErrors
];
