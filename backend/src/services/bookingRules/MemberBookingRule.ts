import { IBookingRule } from '../IBookingRules';
import { IUserRepository } from '../../repositories/IUserRepository';
import { IMembershipRepository } from '../../repositories/IMembershipRepository';
import { UserType } from '../../models/User';
import { isTimeInRange, parseTime } from '../../utils/dateTime';

export class MemberBookingRule implements IBookingRule {
  private readonly MEMBER_START_HOUR = parseInt(process.env.MEMBER_BOOKING_START_HOUR || '6');
  private readonly MEMBER_END_HOUR = parseInt(process.env.MEMBER_BOOKING_END_HOUR || '23');

  constructor(
    private userRepository: IUserRepository,
    private membershipRepository: IMembershipRepository
  ) {}

  async validate(userId: number, courtId: number, date: string, startTime: string, endTime: string): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Only validate if user is a member
    if (user.user_type !== UserType.MEMBER) {
      return;
    }

    // Check if member has active membership
    const membership = await this.membershipRepository.findActiveByUserId(userId);

    if (!membership) {
      throw new Error('No active membership found. Please renew your membership.');
    }

    // Validate booking time window (e.g., 6 AM to 10 PM)
    // If end hour is 22, last slot is 21:00 (ending at 22:00)
    const { hour: startHour } = parseTime(startTime);

    if (startHour < this.MEMBER_START_HOUR || startHour >= this.MEMBER_END_HOUR) {
      throw new Error(
        `Members can only book slots starting from ${this.MEMBER_START_HOUR}:00 to ${this.MEMBER_END_HOUR - 1}:00 (ending at ${this.MEMBER_END_HOUR}:00)`
      );
    }

    // Members cannot book for guests - this rule is implicit in the system
    // as only the logged-in member's user_id will be used for booking
  }
}
