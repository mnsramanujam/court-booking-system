# Changelog

## Version 2.0.0 - Latest Updates

### 🎨 UI/UX Improvements
- **Badminton Theme**: Professional green & gold color scheme with Poppins/Rajdhani fonts
- **Header Enhancement**: Added 🏸 badminton emoji and rebranded to "Badminton Court Booking"
- **Slot Highlighting**: Gold background with scale effect for selected slots
- **Confirmation Modal**: Beautiful popup with booking details before confirmation
- **Responsive Design**: Mobile-first approach with smooth animations

### 🔧 Bug Fixes
- **Member Slots**: Fixed issue where Admin users couldn't see 6 AM slots
- **Slot Generation**: Corrected loop to show last slot at 21:00 (ending at 22:00)
- **User Type Check**: Now properly recognizes both 'Member' and 'Admin' for slot access

### 💬 Error Messages
- Replaced generic "Failed to..." messages with specific, actionable errors:
  - "This time slot has just been booked. Please select a different slot."
  - "Your membership has expired. Please renew to continue booking."
  - "This court is currently unavailable for maintenance..."
  - "Unable to load available time slots. Please try again."

### 📅 Booking Configuration
- **Members/Admin**: 06:00 - 21:00 (last slot ends at 22:00)
- **Guests**: 11:00 - 21:00 (morning hours reserved for members)
- **Slot Duration**: 1 hour (configurable)

### 🔐 Authentication
- **Test Account**: Phone `0000` with OTP `123456` for easy testing
- **Phone Validation**: Enforces 10-digit format
- **Twilio Integration**: SMS OTP support with fallback to console logging
- **OTP Expiry**: 10 minutes validity

### 💳 Payment Integration
- **Razorpay Gateway**: Full test mode integration
- **Member Billing**: Pro-rata calculation (monthly fee ÷ days in month)
- **Guest Payment**: ₹500 per hour with instant payment
- **Test Mode**: Automatic fallback when credentials not configured

### 📚 Documentation
- **Consolidated Docs**: Removed 5 redundant files, kept essentials
- **Quick Start Guide**: Step-by-step setup instructions
- **Razorpay Setup**: Detailed payment gateway configuration
- **Fresh Start Guide**: Database reset and clean restart procedures
- **API Documentation**: Comprehensive endpoint reference

### 🛠️ Technical Changes
- **Repository Pattern**: Clean separation of data access logic
- **Environment Config**: All time restrictions configurable via `.env`
- **Error Handling**: Improved error messages throughout stack
- **Code Cleanup**: Removed inline styles, standardized CSS classes
- **Path Management**: No absolute paths, all relative imports

### 🗄️ Database
- **Schema**: Users, Memberships, Courts, Bookings, Payments tables
- **Seed Data**: Admin user (admin/admin123) + 8 courts pre-configured
- **Reset Script**: `reset-database.js` for clean database initialization

---

## Version 1.0.0 - Initial Release

### Core Features
- Role-based access (Admin, Member, Guest)
- Court booking system with time restrictions
- OTP authentication for guests
- Payment processing (pro-rata for members)
- Admin dashboard for management
- SQLite database with proper indexing
- JWT authentication
- SOLID principles implementation

---

## Upgrade Notes

### From v1.0.0 to v2.0.0

**Database Changes**:
- Run `node reset-database.js` for fresh start
- Or keep existing data (compatible)

**Environment Variables**:
```env
# New in v2.0.0
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

**Frontend Changes**:
- Clear browser cache after update
- New theme requires font loading (Google Fonts)
- Modal popups now standard for all bookings

**API Changes**:
- New endpoints: `/api/payments/*`
- Enhanced error responses
- Backward compatible with v1.0.0 clients

---

## Quick Reference

### Default Credentials
- Admin: `admin` / `admin123`
- Test Guest: `0000` / `123456`

### Test Payment
- Card: `4111111111111111`
- CVV: `123`
- Expiry: Any future date

### Time Slots
- Members: 6 AM - 9 PM
- Guests: 11 AM - 9 PM
- Duration: 1 hour

---

**Last Updated**: 2025-11-06
