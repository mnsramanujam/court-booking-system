import bcrypt from 'bcryptjs';
import { IUserRepository } from '../repositories/IUserRepository';
import { IAuthenticationService, LoginResult } from './IAuthenticationService';
import { generateToken } from '../utils/jwt';
import { generateOTP, sendOTP } from '../utils/otp';
import { UserType } from '../models/User';

export class AuthenticationService implements IAuthenticationService {
  constructor(private userRepository: IUserRepository) {}

  async login(username: string, password: string): Promise<LoginResult> {
    const user = await this.userRepository.findByUsername(username);

    if (!user || !user.is_active) {
      throw new Error('Invalid credentials or account is inactive');
    }

    if (user.user_type === UserType.GUEST) {
      throw new Error('Guests must use OTP authentication');
    }

    if (!user.password_hash) {
      throw new Error('Password not set for this user');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const token = generateToken({
      user_id: user.user_id,
      username: user.username,
      user_type: user.user_type
    });

    return {
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        user_type: user.user_type,
        email: user.email,
        mobile: user.mobile
      }
    };
  }

  async requestGuestOTP(mobile: string): Promise<void> {
    let user = await this.userRepository.findByMobile(mobile);

    // Create guest user if doesn't exist
    if (!user) {
      user = await this.userRepository.create({
        username: `guest_${mobile}`,
        mobile: mobile,
        user_type: UserType.GUEST
      });
    }

    if (user.user_type !== UserType.GUEST) {
      throw new Error('This mobile number is registered as a member. Please use password login.');
    }

    // Test account with phone 0000 - skip OTP for testing
    if (mobile === '0000') {
      const testOtp = '123456';
      await this.userRepository.updateOTP(user.user_id, testOtp, 10); // 10 minutes expiry
      console.log(`Test account detected. OTP: ${testOtp}`);
      return;
    }

    const otp = generateOTP(6);
    await this.userRepository.updateOTP(user.user_id, otp, 10); // 10 minutes expiry

    // Send OTP via SMS
    await sendOTP(mobile, otp);
  }

  async verifyGuestOTP(mobile: string, otp: string): Promise<LoginResult> {
    const user = await this.userRepository.verifyOTP(mobile, otp);

    if (!user) {
      throw new Error('Invalid or expired OTP');
    }

    if (user.user_type !== UserType.GUEST) {
      throw new Error('This account is not a guest account');
    }

    const token = generateToken({
      user_id: user.user_id,
      username: user.username,
      user_type: user.user_type
    });

    return {
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        user_type: user.user_type,
        email: user.email,
        mobile: user.mobile
      }
    };
  }
}
