import { IPaymentService } from './IPaymentService';
import { IPaymentRepository } from '../repositories/IPaymentRepository';
import { IBookingRepository } from '../repositories/IBookingRepository';
import { IMembershipRepository } from '../repositories/IMembershipRepository';
import { IUserRepository } from '../repositories/IUserRepository';
import { Payment, PaymentMethod, PaymentStatus } from '../models/Payment';
import { UserType } from '../models/User';
import { calculateProRataAmount } from '../utils/dateTime';

export class PaymentService implements IPaymentService {
  constructor(
    private paymentRepository: IPaymentRepository,
    private bookingRepository: IBookingRepository,
    private membershipRepository: IMembershipRepository,
    private userRepository: IUserRepository
  ) {}

  async processBookingPayment(
    bookingId: number,
    userId: number,
    paymentMethod: string,
    transactionRef?: string
  ): Promise<Payment> {
    const booking = await this.bookingRepository.findById(bookingId);

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.user_id !== userId) {
      throw new Error('Unauthorized to process payment for this booking');
    }

    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    let amount: number;
    let finalPaymentMethod: PaymentMethod;

    if (user.user_type === UserType.MEMBER) {
      // Pro-rata calculation for members
      const membership = await this.membershipRepository.findActiveByUserId(userId);

      if (!membership) {
        throw new Error('No active membership found');
      }

      // Calculate pro-rata amount for the booking
      const bookingDate = new Date(booking.booking_date);
      const proRataAmount = calculateProRataAmount(membership.monthly_fee, bookingDate);

      amount = proRataAmount;
      finalPaymentMethod = PaymentMethod.MEMBERSHIP_DEDUCTION;

      // Block this amount from next month's payment
      await this.membershipRepository.updateBlockedAmount(membership.membership_id, proRataAmount);

    } else if (user.user_type === UserType.GUEST) {
      // Guests must pay instantly
      // In a real application, you would get this from a pricing table
      const GUEST_HOURLY_RATE = 500; // Example: 500 per hour
      amount = GUEST_HOURLY_RATE;
      finalPaymentMethod = paymentMethod as PaymentMethod;

    } else {
      throw new Error('Invalid user type for booking payment');
    }

    // Create payment record
    const payment = await this.paymentRepository.create({
      booking_id: bookingId,
      user_id: userId,
      amount,
      payment_method: finalPaymentMethod,
      payment_status: user.user_type === UserType.MEMBER ? PaymentStatus.COMPLETED : PaymentStatus.PENDING,
      transaction_reference: transactionRef
    });

    // For guests, verify payment was successful before marking as completed
    // In a real application, integrate with payment gateway here
    if (user.user_type === UserType.GUEST && transactionRef) {
      await this.paymentRepository.updateStatus(payment.payment_id, PaymentStatus.COMPLETED);
    }

    return payment;
  }

  async processMembershipPayment(
    membershipId: number,
    userId: number,
    amount: number,
    paymentMethod: string
  ): Promise<Payment> {
    const membership = await this.membershipRepository.findById(membershipId);

    if (!membership) {
      throw new Error('Membership not found');
    }

    if (membership.user_id !== userId) {
      throw new Error('Unauthorized to process payment for this membership');
    }

    // Deduct blocked amount from the payment
    const netAmount = amount - membership.blocked_amount;

    const payment = await this.paymentRepository.create({
      membership_id: membershipId,
      user_id: userId,
      amount: netAmount,
      payment_method: paymentMethod as PaymentMethod,
      payment_status: PaymentStatus.COMPLETED
    });

    // Reset blocked amount after payment
    await this.membershipRepository.update(membershipId, { blocked_amount: 0 });

    return payment;
  }

  async getUserPayments(userId: number): Promise<Payment[]> {
    return this.paymentRepository.findByUserId(userId);
  }

  async getPaymentByBooking(bookingId: number): Promise<Payment | null> {
    return this.paymentRepository.findByBookingId(bookingId);
  }
}
