# Docker Setup Guide

## Prerequisites

- Docker Desktop installed (https://www.docker.com/products/docker-desktop)
- Docker Compose (included with Docker Desktop)

## Quick Start

### 1. Build and Run with Docker Compose

```bash
# Navigate to project root
cd court-booking-system

# Build and start all services
docker-compose up --build

# Or run in detached mode (background)
docker-compose up --build -d
```

The application will be available at:
- **Frontend**: http://localhost:6001
- **Backend API**: http://localhost:6000/api

### 2. Initial Setup

The backend will automatically:
- Create the SQLite database
- Run database migrations
- Seed initial data (admin user + 8 courts)

**Default Admin Credentials:**
- Username: `admin`
- Password: `admin123`

**Test Guest Account:**
- Phone: `0000`
- OTP: `123456`

### 3. Stop the Application

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (deletes database)
docker-compose down -v
```

## Environment Variables

Create a `.env` file in the project root for optional configurations:

```env
# Twilio SMS (optional - falls back to console logging)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Razorpay Payment Gateway (optional - falls back to test mode)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

## Manual Docker Commands

### Build Individual Services

```bash
# Build backend
cd backend
docker build -t badminton-backend .

# Build frontend
cd frontend
docker build -t badminton-frontend .
```

### Run Individual Containers

```bash
# Run backend
docker run -p 5000:5000 \
  -v $(pwd)/backend/database:/app/database \
  -e NODE_ENV=production \
  badminton-backend

# Run frontend
docker run -p 3000:80 badminton-frontend
```

## Database Management

### Reset Database

```bash
# Stop the containers
docker-compose down

# Remove the database volume
docker volume rm court-booking-system_db-data

# Restart (will create fresh database)
docker-compose up
```

### Backup Database

```bash
# Copy database from container
docker cp badminton-backend:/app/database/court_booking.db ./backup_$(date +%Y%m%d).db
```

### Restore Database

```bash
# Copy backup into container
docker cp ./backup.db badminton-backend:/app/database/court_booking.db

# Restart backend
docker-compose restart backend
```

## Development Mode

For development with hot-reload:

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (in another terminal)
cd frontend
npm install
npm run dev
```

Development URLs:
- Frontend: http://localhost:5173
- Backend: http://localhost:6000

## Troubleshooting

### Port Already in Use

If ports 6000 or 6001 are already in use, modify `docker-compose.yml`:

```yaml
services:
  backend:
    ports:
      - "5001:5000"  # Change 5001 to any available port

  frontend:
    ports:
      - "3001:80"    # Change 3001 to any available port
```

### Container Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs frontend

# Follow logs in real-time
docker-compose logs -f
```

### Health Check

```bash
# Check backend health
curl http://localhost:6000/health

# Check if services are running
docker-compose ps
```

### Clear Everything and Start Fresh

```bash
# Stop and remove containers, networks, volumes
docker-compose down -v

# Remove images
docker rmi badminton-backend badminton-frontend

# Rebuild and restart
docker-compose up --build
```

## Production Deployment

### Security Considerations

1. **Change JWT Secret**: Update `JWT_SECRET` in docker-compose.yml
2. **Use HTTPS**: Configure SSL certificates with nginx
3. **Environment Variables**: Never commit `.env` file with secrets
4. **Database Backup**: Set up automated backups
5. **Update Admin Password**: Change default admin password after first login

### Scaling

To run multiple frontend instances:

```bash
docker-compose up --scale frontend=3
```

## Architecture

```
┌─────────────────┐
│   Frontend      │  (React + Vite)
│   Port 6001     │  Nginx serving static files
└────────┬────────┘
         │
         │ HTTP requests to /api
         │
┌────────▼────────┐
│   Backend       │  (Node.js + Express)
│   Port 6000     │  REST API
└────────┬────────┘
         │
         │
┌────────▼────────┐
│   SQLite DB     │  (File-based)
│   Persistent    │  Mounted volume
└─────────────────┘
```

## Features Configured

### Time Slots
- **Members/Admin**: 06:00 - 21:00 (last slot ends at 22:00)
- **Guests**: 11:00 - 21:00 (6-10 AM restricted, visible but greyed out)
- **Slot Duration**: 1 hour

### Booking Configuration
- Members/Admin can book morning slots (6-10 AM)
- Guests see morning slots but cannot select them ("Members Only" tooltip)
- All slots from 11 AM onwards available to all users
- Last slot: 21:00 - 22:00

### Dashboard Metrics
- **Total Courts**: Number of courts in system
- **Bookings Today**: Total number of bookings made today
- **Available Courts**: Courts with zero bookings today
- **Court Occupancy**: Percentage with visual progress bar
- **Total Users**: All registered users

## Support

For issues or questions:
1. Check logs: `docker-compose logs`
2. Verify health: `curl http://localhost:6000/health`
3. Reset database: `docker-compose down -v && docker-compose up`
