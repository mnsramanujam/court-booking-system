import { Court, CreateCourtDTO, UpdateCourtDTO } from '../models/Court';

export interface ICourtRepository {
  create(court: CreateCourtDTO): Promise<Court>;
  findById(courtId: number): Promise<Court | null>;
  findByName(courtName: string): Promise<Court | null>;
  update(courtId: number, data: UpdateCourtDTO): Promise<Court | null>;
  delete(courtId: number): Promise<boolean>;
  findAll(includeRestricted?: boolean): Promise<Court[]>;
  findAvailable(): Promise<Court[]>;
  getOccupancyStats(date: string): Promise<{ total: number; booked: number; available: number; totalBookings: number }>;
}
