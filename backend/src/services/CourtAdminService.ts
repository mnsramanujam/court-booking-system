import { ICourtAdminService, CreateCourtRequest, UpdateCourtAvailabilityRequest, CourtOccupancy } from './ICourtAdminService';
import { ICourtRepository } from '../repositories/ICourtRepository';
import { Court } from '../models/Court';

export class CourtAdminService implements ICourtAdminService {
  constructor(private courtRepository: ICourtRepository) {}

  async createCourt(request: CreateCourtRequest): Promise<Court> {
    // Check if court name already exists
    const existing = await this.courtRepository.findByName(request.court_name);

    if (existing) {
      throw new Error('Court with this name already exists');
    }

    return this.courtRepository.create({
      court_name: request.court_name,
      is_available: true
    });
  }

  async getAllCourts(): Promise<Court[]> {
    return this.courtRepository.findAll(true);
  }

  async updateCourtAvailability(courtId: number, request: UpdateCourtAvailabilityRequest): Promise<Court> {
    const court = await this.courtRepository.findById(courtId);

    if (!court) {
      throw new Error('Court not found');
    }

    const updated = await this.courtRepository.update(courtId, {
      is_available: request.is_available,
      restriction_reason: request.restriction_reason
    });

    if (!updated) {
      throw new Error('Failed to update court');
    }

    return updated;
  }

  async deleteCourt(courtId: number): Promise<void> {
    const court = await this.courtRepository.findById(courtId);

    if (!court) {
      throw new Error('Court not found');
    }

    const deleted = await this.courtRepository.delete(courtId);

    if (!deleted) {
      throw new Error('Failed to delete court');
    }
  }

  async getCourtOccupancy(date: string): Promise<CourtOccupancy> {
    const stats = await this.courtRepository.getOccupancyStats(date);

    return {
      date,
      total_courts: stats.total,
      booked_courts: stats.booked,
      available_courts: stats.available,
      occupancy_percentage: stats.total > 0 ? Math.round((stats.booked / stats.total) * 100) : 0,
      total_bookings: stats.totalBookings
    };
  }
}
