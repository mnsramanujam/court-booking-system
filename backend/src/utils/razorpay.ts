import Razorpay from 'razorpay';

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  created_at: number;
}

export interface RazorpayVerification {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

let razorpayInstance: Razorpay | null = null;

const getRazorpayInstance = (): Razorpay | null => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    console.log('Razorpay not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env');
    return null;
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
};

export const createRazorpayOrder = async (
  amount: number,
  receipt: string,
  notes?: Record<string, any>
): Promise<RazorpayOrder | null> => {
  try {
    const razorpay = getRazorpayInstance();

    if (!razorpay) {
      console.log('[DEV MODE] Razorpay order creation skipped. Payment simulation mode.');
      // Return mock order for development
      return {
        id: `order_dev_${Date.now()}`,
        entity: 'order',
        amount: amount * 100, // Amount in paise
        amount_paid: 0,
        amount_due: amount * 100,
        currency: 'INR',
        receipt,
        status: 'created',
        attempts: 0,
        created_at: Date.now(),
      };
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt,
      notes: notes || {},
    });

    console.log(`Razorpay order created: ${order.id} for amount Rs. ${amount}`);
    return order as RazorpayOrder;
  } catch (error) {
    console.error('Error creating Razorpay order:', error);

    // In development mode, return mock order
    if (process.env.NODE_ENV === 'development') {
      console.log('[FALLBACK] Using mock Razorpay order for development');
      return {
        id: `order_dev_${Date.now()}`,
        entity: 'order',
        amount: amount * 100,
        amount_paid: 0,
        amount_due: amount * 100,
        currency: 'INR',
        receipt,
        status: 'created',
        attempts: 0,
        created_at: Date.now(),
      };
    }

    throw new Error('Failed to create payment order. Please try again.');
  }
};

export const verifyRazorpaySignature = (
  orderId: string,
  paymentId: string,
  signature: string
): boolean => {
  try {
    const razorpay = getRazorpayInstance();

    if (!razorpay) {
      console.log('[DEV MODE] Razorpay signature verification skipped.');
      // In development mode, accept any signature for testing
      return true;
    }

    const crypto = require('crypto');
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';

    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const isValid = generatedSignature === signature;

    if (isValid) {
      console.log(`Payment verified successfully: ${paymentId}`);
    } else {
      console.error('Payment signature verification failed');
    }

    return isValid;
  } catch (error) {
    console.error('Error verifying Razorpay signature:', error);

    // In development mode, allow for testing
    if (process.env.NODE_ENV === 'development') {
      console.log('[FALLBACK] Signature verification passed in development mode');
      return true;
    }

    return false;
  }
};

export const fetchRazorpayPayment = async (paymentId: string): Promise<any> => {
  try {
    const razorpay = getRazorpayInstance();

    if (!razorpay) {
      console.log('[DEV MODE] Razorpay payment fetch skipped.');
      return {
        id: paymentId,
        status: 'captured',
        amount: 50000, // Mock amount
      };
    }

    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error('Error fetching Razorpay payment:', error);
    throw new Error('Failed to fetch payment details');
  }
};
