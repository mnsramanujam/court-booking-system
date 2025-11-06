# Fresh Start Guide

## Complete Reset and Restart Instructions

Follow these steps to start with a clean database and see all features working:

### Step 1: Reset Database

```bash
cd backend
node reset-database.js
```

This will delete the old database file.

### Step 2: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
Server is running on port 5000
API available at http://localhost:5000/api
```

The backend will automatically create a fresh database with:
- Admin user (admin/admin123)
- 8 courts (Court 1 through Court 8)

### Step 3: Start Frontend (New Terminal)

```bash
cd frontend
npm run dev
```

You should see:
```
  Local:   http://localhost:5173/
```

### Step 4: Test Member Slots from 6 AM

1. Open browser: http://localhost:5173
2. Click "Login"
3. Enter:
   - Username: `admin`
   - Password: `admin123`
4. Click "Book Court"
5. Select tomorrow's date
6. **VERIFY**: You should see slots starting from **06:00**

### Step 5: Test Slot Selection

1. Click on any available slot (green)
2. **VERIFY**: Slot highlights in gold/yellow
3. **VERIFY**: Confirmation modal appears immediately
4. Check the modal shows:
   - 🏸 Court name
   - Full formatted date
   - Time range
   - Duration: 1 Hour
5. Click "Cancel" or outside to close
6. Click another slot
7. **VERIFY**: Previous selection clears, new slot highlights

### Step 6: Test Guest Booking

1. Logout
2. Click "Book as Guest"
3. Enter phone: `0000`
4. Click "Request OTP"
5. Enter OTP: `123456`
6. Click "Verify OTP"
7. Select tomorrow's date
8. **VERIFY**: Slots start from **11:00** (not 06:00)
9. Click on a slot after 11 AM
10. **VERIFY**: Confirmation modal appears
11. Click "Confirm Booking"
12. **VERIFY**: Success message appears

---

## If Slots Still Don't Show from 6 AM

### Debug Check 1: Verify Environment Variables

```bash
cd backend
cat .env | grep MEMBER
```

Should show:
```
MEMBER_BOOKING_START_HOUR=6
MEMBER_BOOKING_END_HOUR=22
```

### Debug Check 2: Check Backend Logs

When you load slots, backend console should show the request.
Look for any errors.

### Debug Check 3: Check Browser Console

1. Open browser Dev Tools (F12)
2. Go to Network tab
3. Click on booking page
4. Look for `/api/bookings/availability?date=...` request
5. Click on it
6. Check "Response" tab
7. Verify slots array includes times starting from "06:00"

### Debug Check 4: Manual API Test

Open browser and go to:
```
http://localhost:5000/api/bookings/availability?date=2024-12-10
```

(Replace date with tomorrow)

You should see JSON with slots starting at "06:00"

---

## Common Issues

### Issue: "Invalid credentials"
**Solution**: Database might not have admin user. Run reset-database.js and restart backend.

### Issue: No slots showing at all
**Solution**:
1. Check backend is running
2. Check frontend can connect to backend
3. Look for CORS errors in browser console

### Issue: Slots show but start from 11:00 for admin
**Solution**:
1. Clear browser cache
2. Hard refresh (Ctrl+Shift+R)
3. Check you're logged in as admin/member (not guest)

---

## Quick Commands

### Reset Everything
```bash
# Terminal 1
cd backend
node reset-database.js
npm run dev

# Terminal 2
cd frontend
npm run dev
```

### Check Current User Type
After login, check header nav bar - it should show:
```
admin (Admin)
```

Or if member:
```
member_name (Member)
```

---

## Expected Behavior Summary

| User Type | Start Hour | End Hour | Last Slot |
|-----------|------------|----------|-----------|
| Admin     | 06:00      | 21:00    | 21:00-22:00 |
| Member    | 06:00      | 21:00    | 21:00-22:00 |
| Guest     | 11:00      | 21:00    | 21:00-22:00 |

All users share the same end time (courts close at 22:00/10 PM).

---

**If issues persist after following these steps, check IMPLEMENTATION_SUMMARY.md for detailed troubleshooting.**
