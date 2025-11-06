# Razorpay Test Keys Setup Guide

## Complete Step-by-Step Guide to Get Razorpay Test API Keys

---

## Step 1: Create Razorpay Account

### 1.1 Visit Razorpay Website
- Go to [https://razorpay.com](https://razorpay.com)
- Click on **"Sign Up"** button (top right)

### 1.2 Choose Account Type
- Select **"As a Developer"** or **"For my Business"**
- Both work for testing purposes

### 1.3 Fill Registration Form
```
- Email: your-email@example.com
- Mobile Number: Your 10-digit phone number
- Password: Create a strong password
```

### 1.4 Verify Email & Phone
- Check your email for verification link
- Enter OTP sent to your mobile number
- Complete verification

---

## Step 2: Access Razorpay Dashboard

### 2.1 Login to Dashboard
- Go to [https://dashboard.razorpay.com](https://dashboard.razorpay.com)
- Enter your email and password
- Complete 2FA if enabled

### 2.2 Dashboard Overview
You'll see:
- **Test Mode** toggle (top right) - Make sure it's ON
- Left sidebar with menu options
- Welcome screen for new accounts

---

## Step 3: Generate Test API Keys

### Method 1: Automatic Generation (New Accounts)

For new accounts, Razorpay automatically generates test keys:

1. Look for a banner saying **"Generate API Keys"** or similar
2. Click **"Generate Keys"** or **"Get Started"**
3. Test keys will be auto-generated

### Method 2: Manual Generation

1. **Click on Settings** (gear icon in left sidebar)
2. Navigate to **"API Keys"** section
   - Or go directly to: [https://dashboard.razorpay.com/app/keys](https://dashboard.razorpay.com/app/keys)
3. Make sure **"Test Mode"** toggle is ON (top right)
4. Click **"Generate Test Key"** button
5. A modal will appear with your keys

---

## Step 4: Copy Your Test Keys

You'll see two keys:

### Key ID (Public Key)
```
Format: rzp_test_XXXXXXXXXXXX
Example: rzp_test_1DP5mmOlF5G5ag
```
- This is safe to use in frontend
- Always starts with `rzp_test_`

### Key Secret (Private Key)
```
Format: Random alphanumeric string
Example: FiVGwLPtKuJZ9P6B1XC8a7N9
```
- Click **"Show"** or **"Reveal"** to see the secret
- ⚠️ Keep this SECRET - never share or commit to Git
- Only use in backend `.env` file

### Copy Both Keys
1. Click **"Copy"** button next to Key ID
2. Paste in a secure location (Notepad/Notes app)
3. Click **"Show"** next to Key Secret
4. Copy the revealed secret
5. Paste in your secure location

---

## Step 5: Configure Your Backend

### 5.1 Open Backend .env File
```bash
cd court-booking-system/backend
notepad .env
# or
code .env
```

### 5.2 Add Your Keys
```env
# Razorpay Payment Gateway (Test Mode)
RAZORPAY_KEY_ID=rzp_test_1DP5mmOlF5G5ag
RAZORPAY_KEY_SECRET=FiVGwLPtKuJZ9P6B1XC8a7N9
```

**Replace with your actual keys from Step 4!**

### 5.3 Save the File
- Save and close the `.env` file
- Do NOT commit this file to Git

---

## Step 6: Restart Your Backend Server

```bash
# Stop the running server (Ctrl+C)
# Then restart:
cd backend
npm run dev
```

You should see in console:
```
Server is running on port 5000
```

No error messages about Razorpay means it's configured correctly!

---

## Step 7: Test Payment Flow

### 7.1 Test Cards for Razorpay Test Mode

| Card Number         | CVV | Expiry  | Result      |
|---------------------|-----|---------|-------------|
| 4111 1111 1111 1111 | Any | Future  | Success ✅  |
| 4012 0010 3844 3335 | Any | Future  | Success ✅  |
| 5555 5555 5554 444  | Any | Future  | Success ✅  |
| 5105 1051 0510 5100 | Any | Future  | Success ✅  |

**For Testing Failures:**
| Card Number         | Result           |
|---------------------|------------------|
| 4000 0000 0000 0002 | Card Declined ❌ |
| 4000 0000 0000 0069 | Expired Card ❌  |

### 7.2 Test UPI IDs
```
success@razorpay - Always succeeds ✅
failure@razorpay - Always fails ❌
```

### 7.3 Test Netbanking
- Select any bank
- Choose "Success" or "Failure" option in test page

### 7.4 Test Wallets
- Select any wallet (Paytm, PhonePe, etc.)
- Test page will simulate success/failure

---

## Step 8: Complete Test Booking

### Test Scenario 1: Successful Payment

1. **Open Frontend**: http://localhost:5173
2. **Guest Login**:
   - Phone: `0000`
   - OTP: `123456`
3. **Select Date & Slot**:
   - Choose tomorrow's date
   - Select a slot after 11:00 AM
4. **Click "Book Slot"**
5. **Payment Modal Opens**:
   - Amount: ₹500 (or configured amount)
   - Razorpay checkout modal appears
6. **Enter Test Card**:
   ```
   Card: 4111 1111 1111 1111
   CVV: 123
   Expiry: 12/25
   Name: Test User
   ```
7. **Complete Payment**
8. **Verify Booking**:
   - Payment should succeed
   - Booking confirmed message
   - Check "My Bookings" to see confirmed booking

### Test Scenario 2: Check Backend Logs

In your backend terminal, you should see:
```
Razorpay order created: order_xxx for amount Rs. 500
Payment verified successfully: pay_xxx
```

If you see `[DEV MODE]` messages, your keys are not configured properly.

---

## Troubleshooting

### Issue 1: "Razorpay not configured" in logs

**Solution:**
- Check if keys are added to `.env`
- Ensure no extra spaces in `.env`
- Verify keys start with `rzp_test_`
- Restart backend server

### Issue 2: "Invalid API Key"

**Possible Causes:**
1. Wrong key copied (mixed up ID and Secret)
2. Extra spaces when copying
3. Using Live keys instead of Test keys

**Solution:**
- Re-copy keys from dashboard
- Test Mode must be ON
- Key ID should start with `rzp_test_`

### Issue 3: Payment modal doesn't appear

**Check:**
1. Browser console for JavaScript errors
2. Backend console for API errors
3. Network tab to see if API call succeeds
4. Test in incognito mode (disable extensions)

### Issue 4: "Key ID missing" error

**Solution:**
- Frontend needs Key ID to initialize Razorpay
- Ensure backend sends `keyId` in response
- Check `/api/payments/create-order` endpoint

---

## Understanding Test vs Live Mode

### Test Mode (Current Setup)
- ✅ Safe testing environment
- ✅ No real money involved
- ✅ Unlimited test transactions
- ✅ No KYC required
- ✅ Keys start with `rzp_test_`
- ✅ Use test cards/UPI
- ⚠️ No actual money settlement

### Live Mode (Production)
- ⚠️ Real money transactions
- ⚠️ Complete KYC required
- ⚠️ Bank account verification needed
- ⚠️ Business details mandatory
- ⚠️ Keys start with `rzp_live_`
- ⚠️ Use real cards/UPI
- ✅ Money settles to bank account

---

## Important Security Notes

### DO ✅
- ✅ Keep Key Secret in `.env` file only
- ✅ Add `.env` to `.gitignore`
- ✅ Use environment variables
- ✅ Test in Test Mode first
- ✅ Verify signatures on backend
- ✅ Validate all payments server-side

### DON'T ❌
- ❌ Commit `.env` to Git
- ❌ Share Key Secret publicly
- ❌ Use Key Secret in frontend
- ❌ Skip signature verification
- ❌ Trust frontend payment status alone
- ❌ Use Test keys in production

---

## Quick Reference

### Where to Find Test Keys
```
Dashboard URL: https://dashboard.razorpay.com/app/keys
Toggle: Make sure "Test Mode" is ON (top right)
Section: Settings → API Keys
```

### Key Formats
```
Test Key ID:     rzp_test_XXXXXXXXXXXX
Test Key Secret: XXXXXXXXXXXXXXXXXXXXXXXX
Live Key ID:     rzp_live_XXXXXXXXXXXX
```

### Environment Setup
```env
# In backend/.env
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### Test Payment
```
Card: 4111111111111111
CVV: Any 3 digits
Expiry: Any future date
```

---

## Next Steps After Testing

### 1. Test All Payment Methods
- ✅ Credit/Debit Cards
- ✅ UPI
- ✅ Netbanking
- ✅ Wallets

### 2. Test Error Scenarios
- ❌ Declined cards
- ❌ Expired cards
- ❌ Network failures

### 3. Verify Backend Logic
- Check payment records in database
- Verify booking status updates
- Test refund scenarios

### 4. Ready for Production?
- Complete KYC on Razorpay
- Switch to Live keys
- Update `.env` with live keys
- Test with small real payment first

---

## Additional Resources

### Razorpay Documentation
- **Getting Started**: https://razorpay.com/docs/payments/
- **Test Cards**: https://razorpay.com/docs/payments/payments/test-card-details/
- **API Reference**: https://razorpay.com/docs/api/

### Video Tutorials
- **Razorpay Integration**: Search "Razorpay Node.js integration" on YouTube
- **Test Payment Flow**: Available on Razorpay's YouTube channel

### Support
- **Email**: support@razorpay.com
- **Dashboard Support**: Chat option in bottom right
- **Documentation**: https://razorpay.com/docs/

---

## Checklist

Before starting development, ensure:

- [ ] Razorpay account created
- [ ] Test Mode is ON
- [ ] Test API keys generated
- [ ] Keys copied correctly (no spaces)
- [ ] Keys added to `backend/.env`
- [ ] Backend server restarted
- [ ] Test card payment successful
- [ ] Payment verified in backend logs
- [ ] Booking created in database

---

## Summary

**What You Need:**
1. Razorpay account (free)
2. Test Mode enabled
3. Two keys: Key ID and Key Secret

**Where to Get Them:**
- Dashboard → Settings → API Keys
- Toggle Test Mode ON

**How to Use:**
- Add to `backend/.env`
- Restart server
- Test with card: `4111111111111111`

**Cost:**
- ✅ Free for testing
- ✅ Unlimited test transactions
- ✅ No credit card required for test mode

---

**Questions? Issues?**
- Check Razorpay Dashboard support chat
- Review backend console logs
- Verify Test Mode is enabled
- Ensure no typos in `.env` file

Good luck with your testing! 🚀
