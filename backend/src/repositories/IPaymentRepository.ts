import { Payment, CreatePaymentDTO } from '../models/Payment';

export interface IPaymentRepository {
  create(payment: CreatePaymentDTO): Promise<Payment>;
  findById(paymentId: number): Promise<Payment | null>;
  findByBookingId(bookingId: number): Promise<Payment | null>;
  findByUserId(userId: number): Promise<Payment[]>;
  findByMembershipId(membershipId: number): Promise<Payment[]>;
  updateStatus(paymentId: number, status: string): Promise<void>;
  findAll(filters?: { user_id?: number; payment_status?: string }): Promise<Payment[]>;
}
