export enum UserType {
  ADMIN = 'Admin',
  MEMBER = 'Member',
  GUEST = 'Guest'
}

export interface User {
  user_id: number;
  username: string;
  password_hash?: string;
  mobile: string;
  mobile_otp?: string;
  otp_expiry?: Date;
  user_type: UserType;
  email?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDTO {
  username: string;
  password?: string;
  mobile: string;
  user_type: UserType;
  email?: string;
}

export interface UpdateUserDTO {
  username?: string;
  password?: string;
  mobile?: string;
  email?: string;
  is_active?: boolean;
}
