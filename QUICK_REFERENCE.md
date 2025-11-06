# Quick Reference Card

## 🚀 Start the Application

```bash
cd court-booking-system
docker-compose up --build
```

**Access:**
- Frontend: http://localhost:6001
- Backend: http://localhost:6000/api

## 🔑 Login Credentials

| Type | Credential | Value |
|------|-----------|-------|
| **Admin Username** | Username | `admin` |
| **Admin Password** | Password | `admin123` |
| **Test Guest Phone** | Phone | `0000` |
| **Test Guest OTP** | OTP | `123456` |

## 🛑 Stop the Application

```bash
docker-compose down
```

## 🔄 Reset Database

```bash
docker-compose down -v
docker-compose up --build
```

## 🕐 Time Slot Rules

| User Type | Available Hours | Restrictions |
|-----------|----------------|--------------|
| **Admin** | 06:00 - 22:00 | None |
| **Member** | 06:00 - 22:00 | None |
| **Guest** | 06:00 - 22:00 | 06:00-10:00 visible but locked (Members Only) |

## 🎨 Slot Colors

| Color | Meaning |
|-------|---------|
| 🟢 **Green** | Available - Click to book |
| 🔴 **Red/Pink** | Already booked |
| ⚪ **Grey with 🔒** | Members only (for guests) |
| 🟡 **Gold** | Currently selected |

## 📊 Dashboard Metrics

| Metric | Description |
|--------|-------------|
| **Total Courts** | Number of courts in system |
| **Bookings Today** | Total bookings made today |
| **Available Courts** | Courts with zero bookings today |
| **Court Occupancy** | % with visual progress bar |

**Progress Bar Colors:**
- Green: 0-50% (Low)
- Orange: 51-75% (Medium)
- Red: 76-100% (High)

## 🐛 Troubleshooting

### Application won't start
```bash
# Check if ports are in use
netstat -ano | findstr "3000"
netstat -ano | findstr "5000"

# Use different ports in docker-compose.yml if needed
```

### Database issues
```bash
# Full reset
docker-compose down -v
docker-compose up --build
```

### View logs
```bash
# All logs
docker-compose logs

# Specific service
docker-compose logs backend
docker-compose logs frontend

# Follow in real-time
docker-compose logs -f
```

## 💳 Test Payment

| Field | Value |
|-------|-------|
| **Card Number** | `4111 1111 1111 1111` |
| **CVV** | `123` |
| **Expiry** | Any future date |
| **Name** | Any name |

## 📁 Key Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Main Docker configuration |
| `DOCKER_SETUP.md` | Detailed Docker guide |
| `FIXES_v2.1.md` | Latest changes and fixes |
| `CHANGELOG.md` | Version history |
| `README.md` | Main documentation |

## 🔧 Common Commands

```bash
# Start in background
docker-compose up --build -d

# Stop services
docker-compose down

# Restart specific service
docker-compose restart backend

# View running containers
docker-compose ps

# Enter backend container
docker exec -it badminton-backend sh

# Check backend health
curl http://localhost:6000/api/health

# Backup database
docker cp badminton-backend:/app/database/court_booking.db ./backup.db
```

## 📱 API Endpoints

**Authentication:**
- `POST /api/auth/login` - Login
- `POST /api/auth/request-otp` - Request OTP
- `POST /api/auth/verify-otp` - Verify OTP

**Bookings:**
- `GET /api/bookings/availability?date=YYYY-MM-DD`
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings`
- `DELETE /api/bookings/:id`

**Admin:**
- `GET /api/admin/users`
- `GET /api/admin/courts`
- `GET /api/admin/occupancy?date=YYYY-MM-DD`
- `GET /api/admin/bookings`

## 🎯 Quick Test Workflow

1. **Start Application**
   ```bash
   docker-compose up --build
   ```

2. **Login as Admin**
   - Go to http://localhost:6001
   - Click "Login"
   - Username: `admin`, Password: `admin123`

3. **Check Dashboard**
   - Click "Admin Dashboard"
   - Verify metrics display correctly

4. **Book a Court (Member)**
   - Click "Book Court"
   - Select tomorrow's date
   - Verify slots from 06:00 are green
   - Click any slot
   - Confirm booking

5. **Test Guest Restrictions**
   - Logout
   - Click "Book as Guest"
   - Phone: `0000`, OTP: `123456`
   - Select tomorrow's date
   - Verify 06:00-10:00 slots are grey with 🔒
   - Verify 11:00+ slots are green

## ⚠️ Important Notes

- Default admin password should be changed in production
- Database file is in `backend/database/court_booking.db`
- JWT_SECRET should be changed for production
- Twilio and Razorpay are optional (fallback modes available)
- Frontend uses port 3000, backend uses 5000
- All times are in 24-hour format
- Last booking slot: 21:00-22:00

## 📞 Support

**Check these first:**
1. Logs: `docker-compose logs -f`
2. Health: `curl http://localhost:5000/api/health`
3. Reset: `docker-compose down -v && docker-compose up --build`

**Documentation:**
- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Full Docker guide
- [README.md](./README.md) - Complete documentation
- [FIXES_v2.1.md](./FIXES_v2.1.md) - Latest changes

---

**Keep this card handy for quick reference!** 📋
