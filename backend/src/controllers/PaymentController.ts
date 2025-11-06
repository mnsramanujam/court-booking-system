import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { IPaymentService } from '../services/IPaymentService';
import { createRazorpayOrder, verifyRazorpaySignature } from '../utils/razorpay';

export class PaymentController {
  constructor(private paymentService: IPaymentService) {}

  createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { amount, bookingId } = req.body;

      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (!amount || !bookingId) {
        res.status(400).json({ error: 'Amount and booking ID are required' });
        return;
      }

      // Create Razorpay order
      const order = await createRazorpayOrder(
        amount,
        `booking_${bookingId}`,
        {
          user_id: req.user.user_id,
          booking_id: bookingId,
        }
      );

      if (!order) {
        res.status(500).json({ error: 'Failed to create payment order' });
        return;
      }

      res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo',
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  verifyPayment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
        res.status(400).json({ error: 'Missing payment verification details' });
        return;
      }

      // Verify signature
      const isValid = verifyRazorpaySignature(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      if (!isValid) {
        res.status(400).json({ error: 'Invalid payment signature' });
        return;
      }

      // Update payment status
      const payment = await this.paymentService.getPaymentByBooking(parseInt(bookingId));

      if (!payment) {
        res.status(404).json({ error: 'Payment record not found' });
        return;
      }

      // Mark payment as completed
      await this.paymentService.processBookingPayment(
        parseInt(bookingId),
        req.user.user_id,
        'Online',
        razorpay_payment_id
      );

      res.json({
        success: true,
        message: 'Payment verified successfully',
        paymentId: razorpay_payment_id,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  getUserPayments = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const payments = await this.paymentService.getUserPayments(req.user.user_id);
      res.json({ payments });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };
}
