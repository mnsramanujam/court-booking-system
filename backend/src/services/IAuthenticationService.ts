export interface LoginResult {
  token: string;
  user: {
    user_id: number;
    username: string;
    user_type: string;
    email?: string;
    mobile: string;
  };
}

export interface IAuthenticationService {
  login(username: string, password: string): Promise<LoginResult>;
  requestGuestOTP(mobile: string): Promise<void>;
  verifyGuestOTP(mobile: string, otp: string): Promise<LoginResult>;
}
