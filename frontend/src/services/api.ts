import axios, { AxiosInstance } from 'axios';
import type { LoginResponse, AvailabilitySlot, Booking, Court, Membership, CourtOccupancy, User } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: '/api',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Add token to requests
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle 401 responses
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication
  async login(username: string, password: string): Promise<LoginResponse> {
    const response = await this.api.post('/auth/login', { username, password });
    return response.data;
  }

  async requestGuestOTP(mobile: string): Promise<void> {
    await this.api.post('/auth/guest-otp', { mobile });
  }

  async verifyGuestOTP(mobile: string, otp: string): Promise<LoginResponse> {
    const response = await this.api.post('/auth/verify-otp', { mobile, otp });
    return response.data;
  }

  // Bookings
  async getAvailableSlots(date: string): Promise<AvailabilitySlot[]> {
    const response = await this.api.get('/bookings/availability', { params: { date } });
    return response.data.slots;
  }

  async createBooking(data: {
    court_id: number;
    booking_date: string;
    start_time: string;
    end_time: string;
    payment_method?: string;
    transaction_reference?: string;
  }): Promise<{ booking: Booking; payment: any }> {
    const response = await this.api.post('/bookings', data);
    return response.data;
  }

  async getMyBookings(): Promise<Booking[]> {
    const response = await this.api.get('/bookings/my-bookings');
    return response.data.bookings;
  }

  async cancelBooking(bookingId: number): Promise<void> {
    await this.api.delete(`/bookings/${bookingId}`);
  }

  // Admin - User Management
  async createMember(data: {
    username: string;
    password: string;
    mobile: string;
    email?: string;
    monthly_fee: number;
    membership_duration_months: number;
  }): Promise<{ user: User; membership: Membership }> {
    const response = await this.api.post('/admin/users', data);
    return response.data;
  }

  async getAllUsers(userType?: string): Promise<User[]> {
    const response = await this.api.get('/admin/users', { params: { user_type: userType } });
    return response.data.users;
  }

  async updateUserStatus(userId: number, isActive: boolean): Promise<User> {
    const response = await this.api.put(`/admin/users/${userId}/status`, { is_active: isActive });
    return response.data.user;
  }

  async renewMembership(userId: number, durationMonths: number, monthlyFee?: number): Promise<Membership> {
    const response = await this.api.post(`/admin/users/${userId}/renew-membership`, {
      duration_months: durationMonths,
      monthly_fee: monthlyFee
    });
    return response.data.membership;
  }

  // Admin - Court Management
  async createCourt(courtName: string): Promise<Court> {
    const response = await this.api.post('/admin/courts', { court_name: courtName });
    return response.data.court;
  }

  async getAllCourts(): Promise<Court[]> {
    const response = await this.api.get('/admin/courts');
    return response.data.courts;
  }

  async updateCourtAvailability(courtId: number, isAvailable: boolean, restrictionReason?: string): Promise<Court> {
    const response = await this.api.put(`/admin/courts/${courtId}`, {
      is_available: isAvailable,
      restriction_reason: restrictionReason
    });
    return response.data.court;
  }

  async deleteCourt(courtId: number): Promise<void> {
    await this.api.delete(`/admin/courts/${courtId}`);
  }

  async getCourtOccupancy(date: string): Promise<CourtOccupancy> {
    const response = await this.api.get('/admin/courts/occupancy', { params: { date } });
    return response.data.occupancy;
  }

  // Admin - Booking Monitoring
  async getAllBookings(filters?: { date?: string; court_id?: number }): Promise<Booking[]> {
    const response = await this.api.get('/admin/bookings', { params: filters });
    return response.data.bookings;
  }
}

export const apiService = new ApiService();
