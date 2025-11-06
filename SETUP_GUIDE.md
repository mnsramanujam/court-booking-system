# Quick Setup Guide - Court Booking System

## Table of Contents
1. [Basic Setup](#basic-setup)
2. [Twilio SMS Setup](#twilio-sms-setup)
3. [Razorpay Payment Setup](#razorpay-payment-setup)
4. [Testing the Application](#testing-the-application)

---

## Basic Setup

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 2. Configure Environment

Copy the example environment file:
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your preferred settings:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_change_in_production_please
```

### 3. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

---

## Twilio SMS Setup

### Step 1: Create Twilio Account

1. Go to [https://www.twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up for a free trial account
3. Verify your email and phone number

### Step 2: Get Credentials

1. After login, go to [Twilio Console](https://console.twilio.com)
2. Find your **Account SID** and **Auth Token** on the dashboard
3. Copy both values

### Step 3: Get a Phone Number

1. In Twilio Console, click **"Get a Trial Number"**
2. Accept the number provided
3. Copy the phone number (format: +1234567890)

### Step 4: Configure Backend

Add to `backend/.env`:
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

### Step 5: Test SMS

**Important for Trial Accounts:**
- Trial accounts can only send SMS to **verified phone numbers**
- To verify a number:
  1. Go to Twilio Console
  2. Navigate to Phone Numbers → Verified Caller IDs
  3. Add your test phone number
  4. Enter verification code received

**Test the OTP:**
```bash
# Use a verified phone number
Phone: 9876543210
# You should receive actual SMS
```

### Twilio Limitations (Free Trial)

- ✅ $15.50 free credit
- ✅ ~500 SMS messages
- ⚠️ Can only send to verified numbers
- ⚠️ SMS includes "Sent from Twilio trial account" message
- 💡 Upgrade to paid account to remove restrictions

### Upgrade to Production

1. Add payment method to Twilio account
2. Upgrade from trial to paid
3. Remove trial restrictions
4. Start sending to any phone number

---

## Razorpay Payment Setup

### Step 1: Create Razorpay Account

1. Go to [https://razorpay.com](https://razorpay.com)
2. Click **"Sign Up"**
3. Choose **"I'm a Developer/Business"**
4. Complete registration and KYC (for production)

### Step 2: Access Dashboard

1. Login to [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Skip KYC for now if testing only
3. Navigate to **Settings → API Keys**

### Step 3: Generate Test Keys

1. Click **"Generate Test Key"** (or use existing)
2. You'll see:
   - **Key Id**: `rzp_test_xxxxxxxxxxxxx`
   - **Key Secret**: Click "Show" to reveal
3. Copy both values

### Step 4: Configure Backend

Add to `backend/.env`:
```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_key_secret_here
```

### Step 5: Test Payments

**Test Card Details (Razorpay Test Mode):**

| Card Number      | CVV | Expiry | Status  |
|-----------------|-----|--------|---------|
| 4111111111111111 | Any | Future | Success |
| 4012001038443335 | Any | Future | Success |
| 5555555555554444 | Any | Future | Success |

**Test UPI:**
- UPI ID: `success@razorpay`
- Status: Success

**Test Netbanking:**
- Select any bank
- Choose "Success" option

### Step 6: Enable Payment Methods

1. Go to Dashboard → Settings → Configuration
2. Enable payment methods:
   - ✅ Credit/Debit Cards
   - ✅ Netbanking
   - ✅ UPI
   - ✅ Wallets
3. Save settings

### Test vs Live Mode

**Test Mode (Current Setup):**
- Keys start with `rzp_test_`
- No real money processed
- Use test card numbers
- Instant success/failure
- No KYC required

**Live Mode (Production):**
- Keys start with `rzp_live_`
- Real money transactions
- Complete KYC required
- Actual card/UPI payments
- Settlement to bank account

### Switch to Production

1. Complete KYC verification
2. Add bank account details
3. Generate Live API keys
4. Update `.env` with live keys:
```env
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_live_secret
```
5. Set `NODE_ENV=production`

### Payment Flow Testing

**Test a Guest Booking:**
```
1. Open guest booking page
2. Enter phone: 0000 (test account)
3. Enter OTP: 123456
4. Select date and time slot
5. Click "Book Slot"
6. Payment modal opens
7. Use test card: 4111111111111111
8. Complete payment
9. Booking confirmed!
```

### Razorpay Webhooks (Optional)

For production, set up webhooks:

1. Go to Dashboard → Settings → Webhooks
2. Add webhook URL: `https://yourdomain.com/api/payments/webhook`
3. Select events:
   - payment.authorized
   - payment.captured
   - payment.failed
4. Save secret key
5. Implement webhook handler in backend

---

## Testing the Application

### Test Accounts

#### Admin Account
```
Username: admin
Password: admin123
```

#### Test Guest Account (No SMS)
```
Phone: 0000
OTP: 123456
```

#### Regular Guest Account
```
Phone: Any 10-digit number (e.g., 9876543210)
OTP: Check server console or SMS (if Twilio configured)
```

### Test Scenarios

#### Scenario 1: Guest Booking (Test Mode)
1. Navigate to Guest Booking
2. Phone: `0000`, OTP: `123456`
3. Select tomorrow's date
4. Choose slot after 11:00 AM
5. Complete mock payment
6. ✅ Booking should succeed

#### Scenario 2: Guest Blocked Time
1. Login as guest
2. Try to book slot at 10:00 AM
3. ❌ Should be blocked

#### Scenario 3: Member Booking
1. Create member via admin panel
2. Login as member
3. Book any slot 6 AM - 10 PM
4. ✅ Pro-rata payment applied

#### Scenario 4: SMS Testing (if Twilio configured)
1. Use verified phone number
2. Request OTP
3. Check SMS on phone
4. Enter OTP
5. ✅ Should authenticate

#### Scenario 5: Real Payment (if Razorpay configured)
1. Book as guest
2. Use test card: `4111111111111111`
3. CVV: any 3 digits
4. Expiry: any future date
5. ✅ Payment succeeds

### Checking Logs

**Backend Logs:**
```bash
cd backend
npm run dev

# Watch for:
# - [DEV MODE] messages (when services not configured)
# - OTP codes logged to console
# - Razorpay order creation
# - Payment verification
```

**Database Check:**
```bash
cd backend
sqlite3 database/court_booking.db

# Check bookings
SELECT * FROM bookings;

# Check payments
SELECT * FROM payments;

# Exit
.exit
```

---

## Troubleshooting

### Issue: "Twilio not configured"

**Symptom:** See `[DEV MODE]` messages for OTP
**Solution:**
- Check if `.env` has Twilio credentials
- Verify credentials are correct
- Check no extra spaces in `.env` file
- Restart backend server

### Issue: "Razorpay not configured"

**Symptom:** See `[DEV MODE]` messages for payment
**Solution:**
- Add Razorpay keys to `.env`
- Verify key format (starts with `rzp_test_`)
- Restart backend server

### Issue: SMS not received

**Possible Causes:**
1. **Trial Account**: Phone number not verified
   - Verify number in Twilio console
2. **Wrong Number Format**:
   - Use 10 digits only: `9876543210`
   - Don't include +91 prefix
3. **Insufficient Credits**:
   - Check Twilio balance
4. **Network Issues**:
   - Wait 1-2 minutes
   - Check spam/blocked messages

### Issue: Payment fails

**Possible Causes:**
1. **Wrong Card Number**: Use test cards listed above
2. **Live Keys in Test**: Don't mix test/live keys
3. **Signature Verification**: Check console for errors
4. **Browser Issues**: Clear cache, try incognito

### Issue: Can't book slots

**Check:**
1. **User Type**: Members vs Guests have different restrictions
2. **Time Restrictions**: Verify `.env` settings
3. **Server Time**: Ensure server time is correct
4. **Slot Already Booked**: Choose different time

---

## Development Tips

### Skip Payment for Testing

Temporarily modify `backend/src/controllers/BookingController.ts`:
```typescript
// Comment out payment processing
// const payment = await this.paymentService.processBookingPayment(...);

// Just create booking
const booking = await this.bookingService.createBooking({...});
res.status(201).json({ booking });
```

### Use Test Account Always

For rapid testing, always use:
- Phone: `0000`
- OTP: `123456`

### Mock SMS in Development

The system automatically falls back to console logging when Twilio is not configured. Check terminal for OTP codes.

### Test Different Time Zones

Adjust server time to test different scenarios:
```javascript
// In booking service
const now = new Date();
// Override for testing
// const now = new Date('2024-12-01T09:00:00');
```

---

## Next Steps

### For Development:
1. ✅ Test basic functionality without SMS/Payment
2. ✅ Set up Twilio trial account
3. ✅ Set up Razorpay test account
4. ✅ Test complete booking flow
5. ✅ Customize theme/colors as needed

### For Production:
1. Complete Razorpay KYC
2. Upgrade Twilio to paid account
3. Set up proper domain and SSL
4. Configure production `.env`
5. Migrate to production database
6. Set up monitoring and logging
7. Configure backups
8. Load test the application

---

## Support Resources

### Official Documentation:
- **Twilio SMS**: https://www.twilio.com/docs/sms
- **Razorpay Payments**: https://razorpay.com/docs/payments
- **Razorpay Test Cards**: https://razorpay.com/docs/payments/payments/test-card-details

### Video Tutorials:
- **Twilio SMS with Node.js**: [YouTube Search](https://www.youtube.com/results?search_query=twilio+sms+nodejs)
- **Razorpay Integration**: [YouTube Search](https://www.youtube.com/results?search_query=razorpay+nodejs+integration)

### Community:
- **Stack Overflow**: Tag questions with `twilio`, `razorpay`, `nodejs`
- **Twilio Support**: Available in console
- **Razorpay Support**: support@razorpay.com

---

## Quick Reference

### Environment Variables
```env
# Required
PORT=5000
JWT_SECRET=change_this_secret

# Time Restrictions
MEMBER_BOOKING_END_HOUR=22
GUEST_BOOKING_BLOCKED_START_HOUR=6
GUEST_BOOKING_BLOCKED_END_HOUR=11

# Twilio (Optional)
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_PHONE_NUMBER=+1234567890

# Razorpay (Optional)
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
```

### Test Data
```
Admin: admin / admin123
Guest Test: 0000 / 123456
Payment Test: 4111111111111111
```

### Important URLs
```
Frontend: http://localhost:5173
Backend: http://localhost:5000
API Docs: See API_DOCUMENTATION.md
Twilio Console: https://console.twilio.com
Razorpay Dashboard: https://dashboard.razorpay.com
```

---

**Happy Coding! 🚀**

For detailed API documentation, see `API_DOCUMENTATION.md`
For complete update details, see `UPDATES.md`
