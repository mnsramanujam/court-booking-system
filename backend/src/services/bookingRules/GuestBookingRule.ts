import { IBookingRule } from '../IBookingRules';
import { IUserRepository } from '../../repositories/IUserRepository';
import { UserType } from '../../models/User';
import { parseTime } from '../../utils/dateTime';

export class GuestBookingRule implements IBookingRule {
  private readonly BLOCKED_START_HOUR = parseInt(process.env.GUEST_BOOKING_BLOCKED_START_HOUR || '6');
  private readonly BLOCKED_END_HOUR = parseInt(process.env.GUEST_BOOKING_BLOCKED_END_HOUR || '11');

  constructor(private userRepository: IUserRepository) {}

  async validate(userId: number, courtId: number, date: string, startTime: string, endTime: string): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Only validate if user is a guest
    if (user.user_type !== UserType.GUEST) {
      return;
    }

    // Validate that guests cannot book between 6 AM and 11 AM
    const { hour: startHour } = parseTime(startTime);

    if (startHour >= this.BLOCKED_START_HOUR && startHour < this.BLOCKED_END_HOUR) {
      throw new Error(
        `Guests cannot book between ${this.BLOCKED_START_HOUR}:00 and ${this.BLOCKED_END_HOUR}:00. Please choose a different time slot.`
      );
    }
  }
}
