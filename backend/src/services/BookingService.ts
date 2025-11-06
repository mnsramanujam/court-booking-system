import { IBookingService, CreateBookingRequest } from './IBookingService';
import { IBookingRepository } from '../repositories/IBookingRepository';
import { ICourtRepository } from '../repositories/ICourtRepository';
import { IBookingRule } from './IBookingRules';
import { Booking, BookingWithDetails, AvailabilitySlot } from '../models/Booking';
import { addMinutes } from '../utils/dateTime';

export class BookingService implements IBookingService {
  private bookingRules: IBookingRule[] = [];

  constructor(
    private bookingRepository: IBookingRepository,
    private courtRepository: ICourtRepository
  ) {}

  // Open/Closed Principle: Add rules without modifying this class
  addBookingRule(rule: IBookingRule): void {
    this.bookingRules.push(rule);
  }

  async createBooking(request: CreateBookingRequest): Promise<Booking> {
    const { user_id, court_id, booking_date, start_time, end_time } = request;

    // Validate court exists and is available
    const court = await this.courtRepository.findById(court_id);

    if (!court) {
      throw new Error('Court not found');
    }

    if (!court.is_available) {
      throw new Error(`Court is not available: ${court.restriction_reason || 'Under maintenance'}`);
    }

    // Apply all booking rules (SRP + OCP)
    for (const rule of this.bookingRules) {
      await rule.validate(user_id, court_id, booking_date, start_time, end_time);
    }

    // Check slot availability
    const isAvailable = await this.bookingRepository.checkAvailability(
      court_id,
      booking_date,
      start_time,
      end_time
    );

    if (!isAvailable) {
      throw new Error('This time slot is already booked');
    }

    // Validate slot duration (should be 1 hour)
    const slotDuration = parseInt(process.env.SLOT_DURATION_MINUTES || '60');
    const expectedEndTime = addMinutes(start_time, slotDuration);

    if (end_time !== expectedEndTime) {
      throw new Error(`Bookings must be exactly ${slotDuration} minutes (1 hour)`);
    }

    // Create booking
    const booking = await this.bookingRepository.create({
      user_id,
      court_id,
      booking_date,
      start_time,
      end_time
    });

    return booking;
  }

  async getAvailableSlots(date: string, userType: string): Promise<AvailabilitySlot[]> {
    return this.bookingRepository.getAvailableSlots(date, userType);
  }

  async getUserBookings(userId: number): Promise<BookingWithDetails[]> {
    return this.bookingRepository.findByUserId(userId, false);
  }

  async getBookingById(bookingId: number): Promise<BookingWithDetails | null> {
    return this.bookingRepository.findByIdWithDetails(bookingId);
  }

  async cancelBooking(bookingId: number, userId: number): Promise<void> {
    const booking = await this.bookingRepository.findById(bookingId);

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.user_id !== userId) {
      throw new Error('You can only cancel your own bookings');
    }

    if (booking.status === 'Cancelled') {
      throw new Error('Booking is already cancelled');
    }

    const success = await this.bookingRepository.cancel(bookingId);

    if (!success) {
      throw new Error('Failed to cancel booking');
    }
  }

  async getAllBookings(filters?: { date?: string; court_id?: number }): Promise<BookingWithDetails[]> {
    return this.bookingRepository.findAll(filters);
  }
}
