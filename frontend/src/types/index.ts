export enum UserType {
  ADMIN = 'Admin',
  MEMBER = 'Member',
  GUEST = 'Guest'
}

export interface User {
  user_id: number;
  username: string;
  user_type: UserType;
  email?: string;
  mobile: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Court {
  court_id: number;
  court_name: string;
  is_available: boolean;
  restriction_reason?: string;
}

export interface Booking {
  booking_id: number;
  court_id: number;
  user_id: number;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: string;
  court_name?: string;
  username?: string;
}

export interface AvailabilitySlot {
  court_id: number;
  court_name: string;
  date: string;
  time_slot: string;
  is_available: boolean;
  is_restricted?: boolean; // True if slot is members-only (for guests)
}

export interface Membership {
  membership_id: number;
  user_id: number;
  start_date: string;
  end_date: string;
  monthly_fee: number;
  blocked_amount: number;
  status: string;
}

export interface CourtOccupancy {
  date: string;
  total_courts: number;
  booked_courts: number;
  available_courts: number;
  occupancy_percentage: number;
  total_bookings: number;
}
