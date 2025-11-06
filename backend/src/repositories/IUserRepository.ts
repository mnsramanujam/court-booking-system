import { User, CreateUserDTO, UpdateUserDTO } from '../models/User';

export interface IUserRepository {
  create(user: CreateUserDTO): Promise<User>;
  findById(userId: number): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  findByMobile(mobile: string): Promise<User | null>;
  update(userId: number, data: UpdateUserDTO): Promise<User | null>;
  delete(userId: number): Promise<boolean>;
  findAll(filters?: { user_type?: string; is_active?: boolean }): Promise<User[]>;
  updateOTP(userId: number, otp: string, expiryMinutes: number): Promise<void>;
  verifyOTP(mobile: string, otp: string): Promise<User | null>;
}
