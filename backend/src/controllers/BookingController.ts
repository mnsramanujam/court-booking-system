import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { IBookingService } from '../services/IBookingService';
import { IPaymentService } from '../services/IPaymentService';

export class BookingController {
  constructor(
    private bookingService: IBookingService,
    private paymentService: IPaymentService
  ) {}

  getAvailableSlots = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { date } = req.query;
      const userType = req.user?.user_type || 'Guest';

      if (!date || typeof date !== 'string') {
        res.status(400).json({ error: 'Date parameter is required (YYYY-MM-DD)' });
        return;
      }

      const slots = await this.bookingService.getAvailableSlots(date, userType);
      res.json({ slots });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  createBooking = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { court_id, booking_date, start_time, end_time, payment_method, transaction_reference } = req.body;

      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const booking = await this.bookingService.createBooking({
        user_id: req.user.user_id,
        court_id,
        booking_date,
        start_time,
        end_time
      });

      // Process payment
      const payment = await this.paymentService.processBookingPayment(
        booking.booking_id,
        req.user.user_id,
        payment_method || 'Online',
        transaction_reference
      );

      res.status(201).json({ booking, payment });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getMyBookings = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const bookings = await this.bookingService.getUserBookings(req.user.user_id);
      res.json({ bookings });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getBookingById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const booking = await this.bookingService.getBookingById(parseInt(id));

      if (!booking) {
        res.status(404).json({ error: 'Booking not found' });
        return;
      }

      res.json({ booking });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  cancelBooking = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      await this.bookingService.cancelBooking(parseInt(id), req.user.user_id);
      res.json({ message: 'Booking cancelled successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
