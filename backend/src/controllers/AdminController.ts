import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { IUserAdminService } from '../services/IUserAdminService';
import { ICourtAdminService } from '../services/ICourtAdminService';
import { IBookingService } from '../services/IBookingService';

export class AdminController {
  constructor(
    private userAdminService: IUserAdminService,
    private courtAdminService: ICourtAdminService,
    private bookingService: IBookingService
  ) {}

  // User Management
  createMember = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const result = await this.userAdminService.createMember(req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { user_type } = req.query;
      const users = await this.userAdminService.getAllUsers(user_type as string);
      res.json({ users });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  updateUserStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { is_active } = req.body;
      const user = await this.userAdminService.updateUserStatus(parseInt(id), is_active);
      res.json({ user });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  renewMembership = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { duration_months, monthly_fee } = req.body;
      const membership = await this.userAdminService.renewMembership(
        parseInt(id),
        duration_months,
        monthly_fee
      );
      res.json({ membership });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  // Court Management
  createCourt = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const court = await this.courtAdminService.createCourt(req.body);
      res.status(201).json({ court });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getAllCourts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const courts = await this.courtAdminService.getAllCourts();
      res.json({ courts });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  updateCourtAvailability = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const court = await this.courtAdminService.updateCourtAvailability(parseInt(id), req.body);
      res.json({ court });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  deleteCourt = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      await this.courtAdminService.deleteCourt(parseInt(id));
      res.json({ message: 'Court deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getCourtOccupancy = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { date } = req.query;

      if (!date || typeof date !== 'string') {
        res.status(400).json({ error: 'Date parameter is required (YYYY-MM-DD)' });
        return;
      }

      const occupancy = await this.courtAdminService.getCourtOccupancy(date);
      res.json({ occupancy });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  // Booking Monitoring
  getAllBookings = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { date, court_id } = req.query;
      const bookings = await this.bookingService.getAllBookings({
        date: date as string,
        court_id: court_id ? parseInt(court_id as string) : undefined
      });
      res.json({ bookings });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
