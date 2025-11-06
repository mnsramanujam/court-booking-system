import { User } from '../models/User';
import { Membership } from '../models/Membership';

export interface CreateMemberRequest {
  username: string;
  password: string;
  mobile: string;
  email?: string;
  monthly_fee: number;
  membership_duration_months: number;
}

export interface IUserAdminService {
  createMember(request: CreateMemberRequest): Promise<{ user: User; membership: Membership }>;
  getAllUsers(userType?: string): Promise<User[]>;
  updateUserStatus(userId: number, isActive: boolean): Promise<User>;
  renewMembership(userId: number, durationMonths: number, monthlyFee?: number): Promise<Membership>;
  getMembershipDetails(userId: number): Promise<Membership | null>;
}
