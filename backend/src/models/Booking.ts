export enum BookingStatus {
  CONFIRMED = 'Confirmed',
  CANCELLED = 'Cancelled',
  COMPLETED = 'Completed'
}

export interface Booking {
  booking_id: number;
  court_id: number;
  user_id: number;
  booking_date: string; // YYYY-MM-DD format
  start_time: string; // HH:MM format
  end_time: string; // HH:MM format
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface BookingWithDetails extends Booking {
  court_name: string;
  username: string;
  user_type: string;
  mobile: string;
}

export interface CreateBookingDTO {
  court_id: number;
  user_id: number;
  booking_date: string;
  start_time: string;
  end_time: string;
}

export interface UpdateBookingDTO {
  status: BookingStatus;
}

export interface AvailabilitySlot {
  court_id: number;
  court_name: string;
  date: string;
  time_slot: string; // HH:MM format
  is_available: boolean;
  is_restricted?: boolean; // True if slot is members-only (for guests)
}
