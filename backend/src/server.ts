import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Database, getDatabase } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { createRoutes } from './routes';

// Repositories
import { UserRepository } from './repositories/UserRepository';
import { MembershipRepository } from './repositories/MembershipRepository';
import { CourtRepository } from './repositories/CourtRepository';
import { BookingRepository } from './repositories/BookingRepository';
import { PaymentRepository } from './repositories/PaymentRepository';

// Services
import { AuthenticationService } from './services/AuthenticationService';
import { BookingService } from './services/BookingService';
import { PaymentService } from './services/PaymentService';
import { UserAdminService } from './services/UserAdminService';
import { CourtAdminService } from './services/CourtAdminService';
import { MemberBookingRule } from './services/bookingRules/MemberBookingRule';
import { GuestBookingRule } from './services/bookingRules/GuestBookingRule';

// Controllers
import { AuthController } from './controllers/AuthController';
import { BookingController } from './controllers/BookingController';
import { AdminController } from './controllers/AdminController';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 6000;

class Server {
  private app: express.Application;
  private database: Database;

  constructor() {
    this.app = express();
    this.database = getDatabase();
  }

  private setupMiddleware(): void {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  private async initializeDatabase(): Promise<void> {
    await this.database.connect();
    await this.database.initialize();
  }

  private initializeDependencies() {
    // Create repositories (following Dependency Inversion Principle)
    const userRepository = new UserRepository(this.database);
    const membershipRepository = new MembershipRepository(this.database);
    const courtRepository = new CourtRepository(this.database);
    const bookingRepository = new BookingRepository(this.database);
    const paymentRepository = new PaymentRepository(this.database);

    // Create services
    const authService = new AuthenticationService(userRepository);

    const bookingService = new BookingService(bookingRepository, courtRepository);

    // Add booking rules (Open/Closed Principle)
    bookingService.addBookingRule(new MemberBookingRule(userRepository, membershipRepository));
    bookingService.addBookingRule(new GuestBookingRule(userRepository));

    const paymentService = new PaymentService(
      paymentRepository,
      bookingRepository,
      membershipRepository,
      userRepository
    );

    const userAdminService = new UserAdminService(userRepository, membershipRepository);
    const courtAdminService = new CourtAdminService(courtRepository);

    // Create controllers
    const authController = new AuthController(authService);
    const bookingController = new BookingController(bookingService, paymentService);
    const adminController = new AdminController(
      userAdminService,
      courtAdminService,
      bookingService
    );

    return {
      authController,
      bookingController,
      adminController
    };
  }

  private setupRoutes(): void {
    const controllers = this.initializeDependencies();

    this.app.use('/api', createRoutes(controllers));

    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({ error: 'Route not found' });
    });

    // Error handler (must be last)
    this.app.use(errorHandler);
  }

  async start(): Promise<void> {
    try {
      this.setupMiddleware();
      await this.initializeDatabase();
      this.setupRoutes();

      this.app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
        console.log(`API available at http://localhost:${PORT}/api`);
        console.log(`Health check: http://localhost:${PORT}/api/health`);
      });
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  async stop(): Promise<void> {
    await this.database.close();
  }
}

// Start server
const server = new Server();
server.start();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await server.stop();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await server.stop();
  process.exit(0);
});
