import { Database } from '../config/database';
import {
  Booking,
  BookingWithDetails,
  CreateBookingDTO,
  UpdateBookingDTO,
  BookingStatus,
  AvailabilitySlot
} from '../models/Booking';
import { IBookingRepository } from './IBookingRepository';

export class BookingRepository implements IBookingRepository {
  constructor(private db: Database) {}

  async create(bookingData: CreateBookingDTO): Promise<Booking> {
    const result = await this.db.run(
      `INSERT INTO bookings (court_id, user_id, booking_date, start_time, end_time, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        bookingData.court_id,
        bookingData.user_id,
        bookingData.booking_date,
        bookingData.start_time,
        bookingData.end_time,
        BookingStatus.CONFIRMED
      ]
    );

    const booking = await this.findById(result.lastID);
    if (!booking) {
      throw new Error('Failed to create booking');
    }

    return booking;
  }

  async findById(bookingId: number): Promise<Booking | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM bookings WHERE booking_id = ?',
      [bookingId]
    );

    return row ? this.mapRowToBooking(row) : null;
  }

  async findByIdWithDetails(bookingId: number): Promise<BookingWithDetails | null> {
    const row = await this.db.get<any>(
      `SELECT b.*, c.court_name, u.username, u.user_type, u.mobile
       FROM bookings b
       JOIN courts c ON b.court_id = c.court_id
       JOIN users u ON b.user_id = u.user_id
       WHERE b.booking_id = ?`,
      [bookingId]
    );

    return row ? this.mapRowToBookingWithDetails(row) : null;
  }

  async update(bookingId: number, data: UpdateBookingDTO): Promise<Booking | null> {
    await this.db.run(
      `UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE booking_id = ?`,
      [data.status, bookingId]
    );

    return this.findById(bookingId);
  }

  async findByUserId(userId: number, includeCompleted: boolean = false): Promise<BookingWithDetails[]> {
    let sql = `
      SELECT b.*, c.court_name, u.username, u.user_type, u.mobile
      FROM bookings b
      JOIN courts c ON b.court_id = c.court_id
      JOIN users u ON b.user_id = u.user_id
      WHERE b.user_id = ?
    `;

    if (!includeCompleted) {
      sql += ` AND b.status != '${BookingStatus.COMPLETED}'`;
    }

    sql += ' ORDER BY b.booking_date DESC, b.start_time DESC';

    const rows = await this.db.all<any>(sql, [userId]);
    return rows.map(row => this.mapRowToBookingWithDetails(row));
  }

  async findByCourtAndDate(courtId: number, date: string): Promise<Booking[]> {
    const rows = await this.db.all<any>(
      `SELECT * FROM bookings
       WHERE court_id = ? AND booking_date = ? AND status = ?
       ORDER BY start_time`,
      [courtId, date, BookingStatus.CONFIRMED]
    );

    return rows.map(row => this.mapRowToBooking(row));
  }

  async findByDateRange(startDate: string, endDate: string): Promise<BookingWithDetails[]> {
    const rows = await this.db.all<any>(
      `SELECT b.*, c.court_name, u.username, u.user_type, u.mobile
       FROM bookings b
       JOIN courts c ON b.court_id = c.court_id
       JOIN users u ON b.user_id = u.user_id
       WHERE b.booking_date BETWEEN ? AND ?
       ORDER BY b.booking_date, b.start_time`,
      [startDate, endDate]
    );

    return rows.map(row => this.mapRowToBookingWithDetails(row));
  }

  async checkAvailability(
    courtId: number,
    date: string,
    startTime: string,
    endTime: string
  ): Promise<boolean> {
    const row = await this.db.get<any>(
      `SELECT COUNT(*) as count FROM bookings
       WHERE court_id = ?
       AND booking_date = ?
       AND status = ?
       AND (
         (start_time < ? AND end_time > ?)
         OR (start_time >= ? AND start_time < ?)
       )`,
      [courtId, date, BookingStatus.CONFIRMED, endTime, startTime, startTime, endTime]
    );

    return row.count === 0;
  }

  async getAvailableSlots(date: string, userType: string): Promise<AvailabilitySlot[]> {
    // Get all available courts
    const courts = await this.db.all<any>(
      'SELECT court_id, court_name FROM courts WHERE is_available = 1'
    );

    // Define time slots based on environment variables
    const memberStartHour = parseInt(process.env.MEMBER_BOOKING_START_HOUR || '6');
    const memberEndHour = parseInt(process.env.MEMBER_BOOKING_END_HOUR || '22');
    const guestBlockedStart = parseInt(process.env.GUEST_BOOKING_BLOCKED_START_HOUR || '6');
    const guestBlockedEnd = parseInt(process.env.GUEST_BOOKING_BLOCKED_END_HOUR || '11');

    // Show all slots from 6 AM for everyone
    const startHour = memberStartHour;
    const endHour = memberEndHour;

    // Check if user is guest to mark restricted slots
    const isGuest = userType === 'Guest';

    const slots: AvailabilitySlot[] = [];

    for (const court of courts) {
      // Get existing bookings for this court on this date
      const bookings = await this.findByCourtAndDate(court.court_id, date);
      const bookedSlots = new Set(bookings.map(b => b.start_time));

      // Generate all possible slots for this court
      // Use < instead of <= to exclude the endHour (e.g., if endHour is 22, last slot is 21:00)
      for (let hour = startHour; hour < endHour; hour++) {
        const timeSlot = `${hour.toString().padStart(2, '0')}:00`;
        const isAvailable = !bookedSlots.has(timeSlot);

        // Mark slots from 6-10 AM as restricted for guests
        const isRestricted = isGuest && hour >= guestBlockedStart && hour < guestBlockedEnd;

        slots.push({
          court_id: court.court_id,
          court_name: court.court_name,
          date: date,
          time_slot: timeSlot,
          is_available: isAvailable,
          is_restricted: isRestricted
        });
      }
    }

    return slots;
  }

  async findAll(filters?: {
    date?: string;
    court_id?: number;
    status?: string;
  }): Promise<BookingWithDetails[]> {
    let sql = `
      SELECT b.*, c.court_name, u.username, u.user_type, u.mobile
      FROM bookings b
      JOIN courts c ON b.court_id = c.court_id
      JOIN users u ON b.user_id = u.user_id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (filters?.date) {
      sql += ' AND b.booking_date = ?';
      params.push(filters.date);
    }

    if (filters?.court_id) {
      sql += ' AND b.court_id = ?';
      params.push(filters.court_id);
    }

    if (filters?.status) {
      sql += ' AND b.status = ?';
      params.push(filters.status);
    }

    sql += ' ORDER BY b.booking_date DESC, b.start_time DESC';

    const rows = await this.db.all<any>(sql, params);
    return rows.map(row => this.mapRowToBookingWithDetails(row));
  }

  async cancel(bookingId: number): Promise<boolean> {
    const result = await this.db.run(
      `UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE booking_id = ?`,
      [BookingStatus.CANCELLED, bookingId]
    );

    return result.changes > 0;
  }

  private mapRowToBooking(row: any): Booking {
    return {
      booking_id: row.booking_id,
      court_id: row.court_id,
      user_id: row.user_id,
      booking_date: row.booking_date,
      start_time: row.start_time,
      end_time: row.end_time,
      status: row.status as BookingStatus,
      created_at: new Date(row.created_at),
      updated_at: new Date(row.updated_at)
    };
  }

  private mapRowToBookingWithDetails(row: any): BookingWithDetails {
    return {
      ...this.mapRowToBooking(row),
      court_name: row.court_name,
      username: row.username,
      user_type: row.user_type,
      mobile: row.mobile
    };
  }
}
