import { Booking, BookingWithDetails, CreateBookingDTO, UpdateBookingDTO, AvailabilitySlot } from '../models/Booking';

export interface IBookingRepository {
  create(booking: CreateBookingDTO): Promise<Booking>;
  findById(bookingId: number): Promise<Booking | null>;
  findByIdWithDetails(bookingId: number): Promise<BookingWithDetails | null>;
  update(bookingId: number, data: UpdateBookingDTO): Promise<Booking | null>;
  findByUserId(userId: number, includeCompleted?: boolean): Promise<BookingWithDetails[]>;
  findByCourtAndDate(courtId: number, date: string): Promise<Booking[]>;
  findByDateRange(startDate: string, endDate: string): Promise<BookingWithDetails[]>;
  checkAvailability(courtId: number, date: string, startTime: string, endTime: string): Promise<boolean>;
  getAvailableSlots(date: string, userType: string): Promise<AvailabilitySlot[]>;
  findAll(filters?: { date?: string; court_id?: number; status?: string }): Promise<BookingWithDetails[]>;
  cancel(bookingId: number): Promise<boolean>;
}
