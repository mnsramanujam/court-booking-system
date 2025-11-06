# Court Booking System

A comprehensive court booking system built with React (frontend) and Node.js + SQLite (backend), following SOLID principles and modular architecture.

## Features

### User Roles
- **Admin**: Full management access to users, courts, and bookings
- **Member**: Book courts between 6 AM - 11 PM, monthly pro-rata billing
- **Guest**: Limited booking with instant payment (blocked 6 AM - 11 AM)

### Key Features
- Real-time court availability
- Role-based booking restrictions
- Pro-rata billing for members
- OTP authentication for guests
- Admin dashboard for monitoring and management
- Responsive design (desktop, tablet, mobile)

## Technology Stack

### Backend
- Node.js + Express
- TypeScript
- SQLite3
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React 18
- TypeScript
- React Router
- Axios for API calls
- CSS Modules for styling

## Project Structure

```
court-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── models/          # Data models/interfaces
│   │   ├── repositories/    # Data access layer (Repository Pattern)
│   │   ├── services/        # Business logic (SOLID principles)
│   │   ├── controllers/     # API route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Utility functions
│   │   └── server.ts        # Entry point
│   ├── database/            # SQLite database files
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # React components
    │   ├── services/        # API service layer
    │   ├── hooks/           # Custom React hooks
    │   ├── contexts/        # React contexts
    │   ├── pages/           # Page components
    │   ├── types/           # TypeScript types
    │   └── App.tsx
    └── package.json
```

## Installation

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run build
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

## Database Schema

- **Users**: User accounts (Admin, Member, Guest)
- **Memberships**: Member subscription details
- **Courts**: Court information and availability
- **Bookings**: Booking records
- **Payments**: Payment transactions

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login for Admin/Member
- `POST /api/auth/guest-otp` - Request OTP for Guest
- `POST /api/auth/verify-otp` - Verify Guest OTP

### Bookings
- `GET /api/bookings/availability` - Get available slots
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - Get user's bookings
- `DELETE /api/bookings/:id` - Cancel booking

### Admin
- `POST /api/admin/users` - Create new member
- `GET /api/admin/users` - List all users
- `POST /api/admin/courts` - Add new court
- `PUT /api/admin/courts/:id` - Update court status
- `GET /api/admin/bookings` - View all bookings

## SOLID Principles Implementation

1. **Single Responsibility Principle (SRP)**: Separate services for booking, payment, user management, and authentication
2. **Open/Closed Principle (OCP)**: Extensible booking rules without modifying core logic
3. **Liskov Substitution Principle (LSP)**: Repository implementations interchangeable
4. **Interface Segregation Principle (ISP)**: Dedicated interfaces for admin functions
5. **Dependency Inversion Principle (DIP)**: Services depend on abstractions, not concrete implementations

## License

MIT
