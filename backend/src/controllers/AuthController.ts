import { Request, Response } from 'express';
import { IAuthenticationService } from '../services/IAuthenticationService';

export class AuthController {
  constructor(private authService: IAuthenticationService) {}

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { username, password } = req.body;
      const result = await this.authService.login(username, password);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  requestGuestOTP = async (req: Request, res: Response): Promise<void> => {
    try {
      const { mobile } = req.body;
      await this.authService.requestGuestOTP(mobile);
      res.json({ message: 'OTP sent successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  verifyGuestOTP = async (req: Request, res: Response): Promise<void> => {
    try {
      const { mobile, otp } = req.body;
      const result = await this.authService.verifyGuestOTP(mobile, otp);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
