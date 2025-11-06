# Badminton Court Booking System

A full-stack court booking system with member management, guest bookings, payment integration, and admin dashboard.

## 🚀 Quick Start with Docker

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed

### Run the Application

```bash
# Clone or navigate to the project directory
cd court-booking-system

# Start the application
docker-compose up --build
```

Access the application:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

### Default Credentials

**Admin Login:**
- Username: `admin`
- Password: `admin123`

**Test Guest:**
- Phone: `0000`
- OTP: `123456`

### Stop the Application

```bash
docker-compose down
```

For detailed Docker setup instructions, see [DOCKER_SETUP.md](./DOCKER_SETUP.md)

## 📋 Features

### User Roles
- **Admin**: Full system access, court management, user management
- **Member**: Book courts 6 AM - 10 PM, manage bookings
- **Guest**: Book courts 11 AM - 10 PM, pay per booking

### Booking System
- **Time Slots**: 1-hour slots from 6 AM to 10 PM
- **Restricted Slots**: 6-10 AM visible to guests but members-only (greyed out with lock icon)
- **Real-time Availability**: Live updates of court availability
- **Confirmation Modal**: Visual booking confirmation with date/time details

### Dashboard Metrics
- **Bookings Today**: Total number of bookings made
- **Available Courts**: Courts with no bookings
- **Court Occupancy**: Visual progress bar with percentage
- **User Management**: View and manage all users

### Payment Integration
- **Razorpay**: Test mode payment gateway for guests
- **Pro-rata Billing**: Automatic calculation for members
- **Payment Tracking**: Full payment history

### OTP Authentication
- **Twilio SMS**: OTP delivery for guest bookings
- **Fallback Mode**: Console logging when Twilio not configured
- **10-minute Validity**: Secure OTP expiration

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for fast builds
- Axios for API calls
- React Router for navigation
- CSS3 with professional badminton theme

**Backend:**
- Node.js with Express
- TypeScript for type safety
- SQLite database
- JWT authentication
- bcrypt for password hashing

**Integrations:**
- Twilio for SMS OTP
- Razorpay for payments

### Design Patterns
- **Repository Pattern**: Clean data access layer
- **SOLID Principles**: Dependency injection, single responsibility
- **Strategy Pattern**: Booking rules for different user types
- **Middleware Pattern**: Authentication and validation

## 📁 Project Structure

```
court-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── models/          # Data models and interfaces
│   │   ├── repositories/    # Data access layer
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   └── utils/           # Helper functions
│   ├── database/            # SQLite database files
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   ├── contexts/        # React context (Auth)
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service layer
│   │   ├── styles/          # CSS stylesheets
│   │   └── types/           # TypeScript types
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── DOCKER_SETUP.md
├── CHANGELOG.md
└── README.md
```

## 🛠️ Development Setup

### Local Development (without Docker)

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000

### Environment Variables

Create `.env` file in backend directory:

```env
# Required
PORT=5000
JWT_SECRET=your-super-secret-key
NODE_ENV=development

# Booking Configuration
MEMBER_BOOKING_START_HOUR=6
MEMBER_BOOKING_END_HOUR=22
GUEST_BOOKING_BLOCKED_START_HOUR=6
GUEST_BOOKING_BLOCKED_END_HOUR=11
SLOT_DURATION_MINUTES=60

# Optional: Twilio SMS
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# Optional: Razorpay Payments
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

## 🐳 Docker Deployment

See [DOCKER_SETUP.md](./DOCKER_SETUP.md) for comprehensive Docker instructions including:
- Production deployment
- Environment variables
- Database management
- Backup and restore
- Troubleshooting
- Scaling

## 📖 API Documentation

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/request-otp` - Request OTP for guest
- `POST /api/auth/verify-otp` - Verify OTP and login

### Bookings
- `GET /api/bookings/availability?date=YYYY-MM-DD` - Get available slots (requires authentication)
- `POST /api/bookings` - Create booking (requires authentication)
- `GET /api/bookings/my-bookings` - Get user's bookings
- `DELETE /api/bookings/:id` - Cancel booking

### Admin
- `GET /api/admin/users` - Get all users
- `POST /api/admin/members` - Create member
- `GET /api/admin/courts` - Get all courts
- `POST /api/admin/courts` - Create court
- `PUT /api/admin/courts/:id` - Update court availability
- `DELETE /api/admin/courts/:id` - Delete court
- `GET /api/admin/occupancy?date=YYYY-MM-DD` - Get court occupancy stats
- `GET /api/admin/bookings` - Get all bookings

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment
- `GET /api/payments/user/:userId` - Get user payments

## 🎨 UI Features

### Professional Badminton Theme
- Green & gold color scheme
- Poppins and Rajdhani fonts
- Smooth animations and transitions
- Responsive design

### Slot Visualization
- **Green**: Available slots
- **Red/Pink**: Already booked
- **Grey with 🔒**: Restricted (members-only for guests)
- **Gold**: Selected slot

### Dashboard
- Visual occupancy rate with color-coded progress bar
- Real-time statistics
- Clear labels and descriptions

## 🔒 Security

- JWT token authentication
- bcrypt password hashing
- Input validation with express-validator
- SQL injection prevention
- CORS configuration
- HTTP security headers

## 📝 Database Schema

- **users**: User accounts (Admin, Member, Guest)
- **memberships**: Membership records with billing
- **courts**: Court information and availability
- **bookings**: Booking records with status
- **payments**: Payment transactions

## 🧪 Testing

### Test Accounts

**Admin:**
- Username: `admin`
- Password: `admin123`

**Test Guest:**
- Phone: `0000`
- OTP: `123456` (no SMS required)

### Razorpay Test Cards

- Card Number: `4111 1111 1111 1111`
- CVV: `123`
- Expiry: Any future date

## 🐛 Troubleshooting

### Database Issues
```bash
# Reset database
docker-compose down -v
docker-compose up --build
```

### Port Conflicts
Edit `docker-compose.yml` to change ports:
```yaml
ports:
  - "3001:80"   # Frontend
  - "5001:5000" # Backend
```

### View Logs
```bash
docker-compose logs -f
```

## 📚 Additional Documentation

- [CHANGELOG.md](./CHANGELOG.md) - Version history and updates
- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Detailed Docker instructions
- [START_FRESH.md](./START_FRESH.md) - Clean restart guide
- [FINAL_CHECKLIST.md](./FINAL_CHECKLIST.md) - Implementation verification

## 🤝 Support

For issues:
1. Check logs: `docker-compose logs`
2. Verify health: `curl http://localhost:5000/api/health`
3. Reset database: `docker-compose down -v && docker-compose up`

## 📄 License

This project is for demonstration purposes.

---

**Built with ❤️ using React, Node.js, and Docker**
