import { Database } from '../config/database';
import { Payment, CreatePaymentDTO, PaymentStatus } from '../models/Payment';
import { IPaymentRepository } from './IPaymentRepository';

export class PaymentRepository implements IPaymentRepository {
  constructor(private db: Database) {}

  async create(paymentData: CreatePaymentDTO): Promise<Payment> {
    const result = await this.db.run(
      `INSERT INTO payments (booking_id, membership_id, user_id, amount, payment_method, payment_status, transaction_reference)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        paymentData.booking_id || null,
        paymentData.membership_id || null,
        paymentData.user_id,
        paymentData.amount,
        paymentData.payment_method,
        paymentData.payment_status || PaymentStatus.PENDING,
        paymentData.transaction_reference || null
      ]
    );

    const payment = await this.findById(result.lastID);
    if (!payment) {
      throw new Error('Failed to create payment');
    }

    return payment;
  }

  async findById(paymentId: number): Promise<Payment | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM payments WHERE payment_id = ?',
      [paymentId]
    );

    return row ? this.mapRowToPayment(row) : null;
  }

  async findByBookingId(bookingId: number): Promise<Payment | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM payments WHERE booking_id = ? ORDER BY created_at DESC LIMIT 1',
      [bookingId]
    );

    return row ? this.mapRowToPayment(row) : null;
  }

  async findByUserId(userId: number): Promise<Payment[]> {
    const rows = await this.db.all<any>(
      'SELECT * FROM payments WHERE user_id = ? ORDER BY payment_date DESC',
      [userId]
    );

    return rows.map(row => this.mapRowToPayment(row));
  }

  async findByMembershipId(membershipId: number): Promise<Payment[]> {
    const rows = await this.db.all<any>(
      'SELECT * FROM payments WHERE membership_id = ? ORDER BY payment_date DESC',
      [membershipId]
    );

    return rows.map(row => this.mapRowToPayment(row));
  }

  async updateStatus(paymentId: number, status: string): Promise<void> {
    await this.db.run(
      `UPDATE payments SET payment_status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE payment_id = ?`,
      [status, paymentId]
    );
  }

  async findAll(filters?: { user_id?: number; payment_status?: string }): Promise<Payment[]> {
    let sql = 'SELECT * FROM payments WHERE 1=1';
    const params: any[] = [];

    if (filters?.user_id) {
      sql += ' AND user_id = ?';
      params.push(filters.user_id);
    }

    if (filters?.payment_status) {
      sql += ' AND payment_status = ?';
      params.push(filters.payment_status);
    }

    sql += ' ORDER BY payment_date DESC';

    const rows = await this.db.all<any>(sql, params);
    return rows.map(row => this.mapRowToPayment(row));
  }

  private mapRowToPayment(row: any): Payment {
    return {
      payment_id: row.payment_id,
      booking_id: row.booking_id,
      membership_id: row.membership_id,
      user_id: row.user_id,
      amount: row.amount,
      payment_date: new Date(row.payment_date),
      payment_method: row.payment_method,
      payment_status: row.payment_status,
      transaction_reference: row.transaction_reference,
      created_at: new Date(row.created_at),
      updated_at: new Date(row.updated_at)
    };
  }
}
