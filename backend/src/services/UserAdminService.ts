import { IUserAdminService, CreateMemberRequest } from './IUserAdminService';
import { IUserRepository } from '../repositories/IUserRepository';
import { IMembershipRepository } from '../repositories/IMembershipRepository';
import { User, UserType } from '../models/User';
import { Membership } from '../models/Membership';

export class UserAdminService implements IUserAdminService {
  constructor(
    private userRepository: IUserRepository,
    private membershipRepository: IMembershipRepository
  ) {}

  async createMember(request: CreateMemberRequest): Promise<{ user: User; membership: Membership }> {
    // Check if username or mobile already exists
    const existingUsername = await this.userRepository.findByUsername(request.username);
    if (existingUsername) {
      throw new Error('Username already exists');
    }

    const existingMobile = await this.userRepository.findByMobile(request.mobile);
    if (existingMobile) {
      throw new Error('Mobile number already registered');
    }

    // Create user
    const user = await this.userRepository.create({
      username: request.username,
      password: request.password,
      mobile: request.mobile,
      email: request.email,
      user_type: UserType.MEMBER
    });

    // Create membership
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + request.membership_duration_months);

    const membership = await this.membershipRepository.create({
      user_id: user.user_id,
      start_date: startDate,
      end_date: endDate,
      monthly_fee: request.monthly_fee
    });

    return { user, membership };
  }

  async getAllUsers(userType?: string): Promise<User[]> {
    return this.userRepository.findAll({ user_type: userType });
  }

  async updateUserStatus(userId: number, isActive: boolean): Promise<User> {
    const user = await this.userRepository.update(userId, { is_active: isActive });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async renewMembership(userId: number, durationMonths: number, monthlyFee?: number): Promise<Membership> {
    const existingMembership = await this.membershipRepository.findByUserId(userId);

    if (!existingMembership) {
      throw new Error('No existing membership found');
    }

    // Calculate new end date from current end date or today (whichever is later)
    const today = new Date();
    const currentEndDate = new Date(existingMembership.end_date);
    const startDate = currentEndDate > today ? currentEndDate : today;

    const newEndDate = new Date(startDate);
    newEndDate.setMonth(newEndDate.getMonth() + durationMonths);

    // Create new membership record
    const newMembership = await this.membershipRepository.create({
      user_id: userId,
      start_date: startDate,
      end_date: newEndDate,
      monthly_fee: monthlyFee || existingMembership.monthly_fee
    });

    return newMembership;
  }

  async getMembershipDetails(userId: number): Promise<Membership | null> {
    return this.membershipRepository.findByUserId(userId);
  }
}
