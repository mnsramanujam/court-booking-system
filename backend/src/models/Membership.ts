export enum MembershipStatus {
  ACTIVE = 'Active',
  EXPIRED = 'Expired',
  SUSPENDED = 'Suspended'
}

export interface Membership {
  membership_id: number;
  user_id: number;
  start_date: Date;
  end_date: Date;
  monthly_fee: number;
  blocked_amount: number; // Pro-rata amount blocked for bookings
  status: MembershipStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateMembershipDTO {
  user_id: number;
  start_date: Date;
  end_date: Date;
  monthly_fee: number;
}

export interface UpdateMembershipDTO {
  end_date?: Date;
  monthly_fee?: number;
  blocked_amount?: number;
  status?: MembershipStatus;
}
