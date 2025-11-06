import { Database } from '../config/database';
import { Membership, CreateMembershipDTO, UpdateMembershipDTO, MembershipStatus } from '../models/Membership';
import { IMembershipRepository } from './IMembershipRepository';

export class MembershipRepository implements IMembershipRepository {
  constructor(private db: Database) {}

  async create(membershipData: CreateMembershipDTO): Promise<Membership> {
    const result = await this.db.run(
      `INSERT INTO memberships (user_id, start_date, end_date, monthly_fee, blocked_amount, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        membershipData.user_id,
        membershipData.start_date.toISOString().split('T')[0],
        membershipData.end_date.toISOString().split('T')[0],
        membershipData.monthly_fee,
        0,
        MembershipStatus.ACTIVE
      ]
    );

    const membership = await this.findById(result.lastID);
    if (!membership) {
      throw new Error('Failed to create membership');
    }

    return membership;
  }

  async findById(membershipId: number): Promise<Membership | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM memberships WHERE membership_id = ?',
      [membershipId]
    );

    return row ? this.mapRowToMembership(row) : null;
  }

  async findByUserId(userId: number): Promise<Membership | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM memberships WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    return row ? this.mapRowToMembership(row) : null;
  }

  async findActiveByUserId(userId: number): Promise<Membership | null> {
    const row = await this.db.get<any>(
      `SELECT * FROM memberships
       WHERE user_id = ? AND status = ? AND end_date >= date('now')
       ORDER BY created_at DESC LIMIT 1`,
      [userId, MembershipStatus.ACTIVE]
    );

    return row ? this.mapRowToMembership(row) : null;
  }

  async update(membershipId: number, data: UpdateMembershipDTO): Promise<Membership | null> {
    const updates: string[] = [];
    const values: any[] = [];

    if (data.end_date !== undefined) {
      updates.push('end_date = ?');
      values.push(data.end_date.toISOString().split('T')[0]);
    }

    if (data.monthly_fee !== undefined) {
      updates.push('monthly_fee = ?');
      values.push(data.monthly_fee);
    }

    if (data.blocked_amount !== undefined) {
      updates.push('blocked_amount = ?');
      values.push(data.blocked_amount);
    }

    if (data.status !== undefined) {
      updates.push('status = ?');
      values.push(data.status);
    }

    if (updates.length === 0) {
      return this.findById(membershipId);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(membershipId);

    await this.db.run(
      `UPDATE memberships SET ${updates.join(', ')} WHERE membership_id = ?`,
      values
    );

    return this.findById(membershipId);
  }

  async updateBlockedAmount(membershipId: number, amount: number): Promise<void> {
    await this.db.run(
      `UPDATE memberships
       SET blocked_amount = blocked_amount + ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE membership_id = ?`,
      [amount, membershipId]
    );
  }

  async findExpiring(daysBeforeExpiry: number): Promise<Membership[]> {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysBeforeExpiry);

    const rows = await this.db.all<any>(
      `SELECT * FROM memberships
       WHERE status = ? AND end_date <= ?
       ORDER BY end_date`,
      [MembershipStatus.ACTIVE, expiryDate.toISOString().split('T')[0]]
    );

    return rows.map(row => this.mapRowToMembership(row));
  }

  async findAll(): Promise<Membership[]> {
    const rows = await this.db.all<any>(
      'SELECT * FROM memberships ORDER BY created_at DESC'
    );

    return rows.map(row => this.mapRowToMembership(row));
  }

  private mapRowToMembership(row: any): Membership {
    return {
      membership_id: row.membership_id,
      user_id: row.user_id,
      start_date: new Date(row.start_date),
      end_date: new Date(row.end_date),
      monthly_fee: row.monthly_fee,
      blocked_amount: row.blocked_amount,
      status: row.status as MembershipStatus,
      created_at: new Date(row.created_at),
      updated_at: new Date(row.updated_at)
    };
  }
}
