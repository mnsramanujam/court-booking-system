import { Database } from '../config/database';
import { User, CreateUserDTO, UpdateUserDTO, UserType } from '../models/User';
import { IUserRepository } from './IUserRepository';
import bcrypt from 'bcryptjs';

export class UserRepository implements IUserRepository {
  constructor(private db: Database) {}

  async create(userData: CreateUserDTO): Promise<User> {
    let passwordHash: string | undefined;

    if (userData.password) {
      passwordHash = await bcrypt.hash(userData.password, 10);
    }

    const result = await this.db.run(
      `INSERT INTO users (username, password_hash, mobile, user_type, email, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userData.username,
        passwordHash || null,
        userData.mobile,
        userData.user_type,
        userData.email || null,
        1
      ]
    );

    const user = await this.findById(result.lastID);
    if (!user) {
      throw new Error('Failed to create user');
    }

    return user;
  }

  async findById(userId: number): Promise<User | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM users WHERE user_id = ?',
      [userId]
    );

    return row ? this.mapRowToUser(row) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    return row ? this.mapRowToUser(row) : null;
  }

  async findByMobile(mobile: string): Promise<User | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM users WHERE mobile = ?',
      [mobile]
    );

    return row ? this.mapRowToUser(row) : null;
  }

  async update(userId: number, data: UpdateUserDTO): Promise<User | null> {
    const updates: string[] = [];
    const values: any[] = [];

    if (data.username !== undefined) {
      updates.push('username = ?');
      values.push(data.username);
    }

    if (data.password !== undefined) {
      const passwordHash = await bcrypt.hash(data.password, 10);
      updates.push('password_hash = ?');
      values.push(passwordHash);
    }

    if (data.mobile !== undefined) {
      updates.push('mobile = ?');
      values.push(data.mobile);
    }

    if (data.email !== undefined) {
      updates.push('email = ?');
      values.push(data.email);
    }

    if (data.is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(data.is_active ? 1 : 0);
    }

    if (updates.length === 0) {
      return this.findById(userId);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(userId);

    await this.db.run(
      `UPDATE users SET ${updates.join(', ')} WHERE user_id = ?`,
      values
    );

    return this.findById(userId);
  }

  async delete(userId: number): Promise<boolean> {
    const result = await this.db.run(
      'DELETE FROM users WHERE user_id = ?',
      [userId]
    );

    return result.changes > 0;
  }

  async findAll(filters?: { user_type?: string; is_active?: boolean }): Promise<User[]> {
    let sql = 'SELECT * FROM users WHERE 1=1';
    const params: any[] = [];

    if (filters?.user_type) {
      sql += ' AND user_type = ?';
      params.push(filters.user_type);
    }

    if (filters?.is_active !== undefined) {
      sql += ' AND is_active = ?';
      params.push(filters.is_active ? 1 : 0);
    }

    sql += ' ORDER BY created_at DESC';

    const rows = await this.db.all<any>(sql, params);
    return rows.map(row => this.mapRowToUser(row));
  }

  async updateOTP(userId: number, otp: string, expiryMinutes: number): Promise<void> {
    const expiryTime = new Date();
    expiryTime.setMinutes(expiryTime.getMinutes() + expiryMinutes);

    await this.db.run(
      `UPDATE users SET mobile_otp = ?, otp_expiry = ?, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`,
      [otp, expiryTime.toISOString(), userId]
    );
  }

  async verifyOTP(mobile: string, otp: string): Promise<User | null> {
    const row = await this.db.get<any>(
      `SELECT * FROM users
       WHERE mobile = ? AND mobile_otp = ? AND otp_expiry > datetime('now')`,
      [mobile, otp]
    );

    if (!row) {
      return null;
    }

    // Clear OTP after successful verification
    await this.db.run(
      'UPDATE users SET mobile_otp = NULL, otp_expiry = NULL WHERE user_id = ?',
      [row.user_id]
    );

    return this.mapRowToUser(row);
  }

  private mapRowToUser(row: any): User {
    return {
      user_id: row.user_id,
      username: row.username,
      password_hash: row.password_hash,
      mobile: row.mobile,
      mobile_otp: row.mobile_otp,
      otp_expiry: row.otp_expiry ? new Date(row.otp_expiry) : undefined,
      user_type: row.user_type as UserType,
      email: row.email,
      is_active: row.is_active === 1,
      created_at: new Date(row.created_at),
      updated_at: new Date(row.updated_at)
    };
  }
}
