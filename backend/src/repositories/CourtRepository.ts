import { Database } from '../config/database';
import { Court, CreateCourtDTO, UpdateCourtDTO } from '../models/Court';
import { ICourtRepository } from './ICourtRepository';

export class CourtRepository implements ICourtRepository {
  constructor(private db: Database) {}

  async create(courtData: CreateCourtDTO): Promise<Court> {
    const result = await this.db.run(
      `INSERT INTO courts (court_name, is_available) VALUES (?, ?)`,
      [courtData.court_name, courtData.is_available !== undefined ? (courtData.is_available ? 1 : 0) : 1]
    );

    const court = await this.findById(result.lastID);
    if (!court) {
      throw new Error('Failed to create court');
    }

    return court;
  }

  async findById(courtId: number): Promise<Court | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM courts WHERE court_id = ?',
      [courtId]
    );

    return row ? this.mapRowToCourt(row) : null;
  }

  async findByName(courtName: string): Promise<Court | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM courts WHERE court_name = ?',
      [courtName]
    );

    return row ? this.mapRowToCourt(row) : null;
  }

  async update(courtId: number, data: UpdateCourtDTO): Promise<Court | null> {
    const updates: string[] = [];
    const values: any[] = [];

    if (data.court_name !== undefined) {
      updates.push('court_name = ?');
      values.push(data.court_name);
    }

    if (data.is_available !== undefined) {
      updates.push('is_available = ?');
      values.push(data.is_available ? 1 : 0);
    }

    if (data.restriction_reason !== undefined) {
      updates.push('restriction_reason = ?');
      values.push(data.restriction_reason);
    }

    if (updates.length === 0) {
      return this.findById(courtId);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(courtId);

    await this.db.run(
      `UPDATE courts SET ${updates.join(', ')} WHERE court_id = ?`,
      values
    );

    return this.findById(courtId);
  }

  async delete(courtId: number): Promise<boolean> {
    const result = await this.db.run(
      'DELETE FROM courts WHERE court_id = ?',
      [courtId]
    );

    return result.changes > 0;
  }

  async findAll(includeRestricted: boolean = true): Promise<Court[]> {
    let sql = 'SELECT * FROM courts';

    if (!includeRestricted) {
      sql += ' WHERE is_available = 1';
    }

    sql += ' ORDER BY court_name';

    const rows = await this.db.all<any>(sql);
    return rows.map(row => this.mapRowToCourt(row));
  }

  async findAvailable(): Promise<Court[]> {
    return this.findAll(false);
  }

  async getOccupancyStats(date: string): Promise<{ total: number; booked: number; available: number; totalBookings: number }> {
    const totalCourts = await this.db.get<any>('SELECT COUNT(*) as count FROM courts WHERE is_available = 1');

    const bookedCourts = await this.db.get<any>(
      `SELECT COUNT(DISTINCT court_id) as count FROM bookings
       WHERE booking_date = ? AND status = 'Confirmed'`,
      [date]
    );

    const totalBookings = await this.db.get<any>(
      `SELECT COUNT(*) as count FROM bookings
       WHERE booking_date = ? AND status = 'Confirmed'`,
      [date]
    );

    const total = totalCourts.count;
    const booked = bookedCourts.count;

    return {
      total,
      booked,
      available: total - booked,
      totalBookings: totalBookings.count
    };
  }

  private mapRowToCourt(row: any): Court {
    return {
      court_id: row.court_id,
      court_name: row.court_name,
      is_available: row.is_available === 1,
      restriction_reason: row.restriction_reason,
      created_at: new Date(row.created_at),
      updated_at: new Date(row.updated_at)
    };
  }
}
