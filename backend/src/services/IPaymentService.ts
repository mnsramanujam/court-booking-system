import { Payment } from '../models/Payment';

export interface ProcessPaymentRequest {
  user_id: number;
  booking_id?: number;
  membership_id?: number;
  amount: number;
  payment_method: string;
  transaction_reference?: string;
}

export interface IPaymentService {
  processBookingPayment(bookingId: number, userId: number, paymentMethod: string, transactionRef?: string): Promise<Payment>;
  processMembershipPayment(membershipId: number, userId: number, amount: number, paymentMethod: string): Promise<Payment>;
  getUserPayments(userId: number): Promise<Payment[]>;
  getPaymentByBooking(bookingId: number): Promise<Payment | null>;
}
