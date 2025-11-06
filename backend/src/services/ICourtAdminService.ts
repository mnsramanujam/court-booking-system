import { Court } from '../models/Court';

export interface CreateCourtRequest {
  court_name: string;
}

export interface UpdateCourtAvailabilityRequest {
  is_available: boolean;
  restriction_reason?: string;
}

export interface CourtOccupancy {
  date: string;
  total_courts: number;
  booked_courts: number; // Number of courts that have at least one booking
  available_courts: number;
  occupancy_percentage: number;
  total_bookings: number; // Total number of bookings made today
}

export interface ICourtAdminService {
  createCourt(request: CreateCourtRequest): Promise<Court>;
  getAllCourts(): Promise<Court[]>;
  updateCourtAvailability(courtId: number, request: UpdateCourtAvailabilityRequest): Promise<Court>;
  deleteCourt(courtId: number): Promise<void>;
  getCourtOccupancy(date: string): Promise<CourtOccupancy>;
}
