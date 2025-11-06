import { Booking, BookingWithDetails, AvailabilitySlot } from '../models/Booking';

export interface CreateBookingRequest {
  user_id: number;
  court_id: number;
  booking_date: string;
  start_time: string;
  end_time: string;
}

export interface IBookingService {
  createBooking(request: CreateBookingRequest): Promise<Booking>;
  getAvailableSlots(date: string, userType: string): Promise<AvailabilitySlot[]>;
  getUserBookings(userId: number): Promise<BookingWithDetails[]>;
  getBookingById(bookingId: number): Promise<BookingWithDetails | null>;
  cancelBooking(bookingId: number, userId: number): Promise<void>;
  getAllBookings(filters?: { date?: string; court_id?: number }): Promise<BookingWithDetails[]>;
}
