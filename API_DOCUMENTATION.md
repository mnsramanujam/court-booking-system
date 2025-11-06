# Court Booking System - API Documentation

Base URL: `http://localhost:6000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### 1. Login (Admin/Member)
**POST** `/auth/login`

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "user_id": 1,
    "username": "admin",
    "user_type": "Admin",
    "email": "admin@courtbooking.com",
    "mobile": "9999999999"
  }
}
```

### 2. Request Guest OTP
**POST** `/auth/guest-otp`

**Request Body:**
```json
{
  "mobile": "9876543210"
}
```

**Response:**
```json
{
  "message": "OTP sent successfully"
}
```

### 3. Verify Guest OTP
**POST** `/auth/verify-otp`

**Request Body:**
```json
{
  "mobile": "9876543210",
  "otp": "123456"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "user_id": 2,
    "username": "guest_9876543210",
    "user_type": "Guest",
    "mobile": "9876543210"
  }
}
```

---

## Booking Endpoints

### 1. Get Available Slots
**GET** `/bookings/availability?date=2025-01-15`

**Query Parameters:**
- `date` (required): Booking date in YYYY-MM-DD format

**Response:**
```json
{
  "slots": [
    {
      "court_id": 1,
      "court_name": "Court 1",
      "date": "2025-01-15",
      "time_slot": "06:00",
      "is_available": true
    },
    {
      "court_id": 1,
      "court_name": "Court 1",
      "date": "2025-01-15",
      "time_slot": "07:00",
      "is_available": false
    }
  ]
}
```

### 2. Create Booking
**POST** `/bookings` (Requires Authentication)

**Request Body:**
```json
{
  "court_id": 1,
  "booking_date": "2025-01-15",
  "start_time": "14:00",
  "end_time": "15:00",
  "payment_method": "Online",
  "transaction_reference": "TXN123456"
}
```

**Response:**
```json
{
  "booking": {
    "booking_id": 1,
    "court_id": 1,
    "user_id": 1,
    "booking_date": "2025-01-15",
    "start_time": "14:00",
    "end_time": "15:00",
    "status": "Confirmed"
  },
  "payment": {
    "payment_id": 1,
    "booking_id": 1,
    "amount": 500,
    "payment_method": "Online",
    "payment_status": "Completed"
  }
}
```

### 3. Get My Bookings
**GET** `/bookings/my-bookings` (Requires Authentication)

**Response:**
```json
{
  "bookings": [
    {
      "booking_id": 1,
      "court_id": 1,
      "court_name": "Court 1",
      "user_id": 1,
      "username": "john_doe",
      "booking_date": "2025-01-15",
      "start_time": "14:00",
      "end_time": "15:00",
      "status": "Confirmed"
    }
  ]
}
```

### 4. Cancel Booking
**DELETE** `/bookings/:id` (Requires Authentication)

**Response:**
```json
{
  "message": "Booking cancelled successfully"
}
```

---

## Admin Endpoints

All admin endpoints require Admin role authentication.

### User Management

#### 1. Create Member
**POST** `/admin/users`

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "password123",
  "mobile": "9876543210",
  "email": "john@example.com",
  "monthly_fee": 1000,
  "membership_duration_months": 12
}
```

**Response:**
```json
{
  "user": {
    "user_id": 3,
    "username": "john_doe",
    "user_type": "Member",
    "mobile": "9876543210",
    "email": "john@example.com"
  },
  "membership": {
    "membership_id": 1,
    "user_id": 3,
    "start_date": "2025-01-01",
    "end_date": "2026-01-01",
    "monthly_fee": 1000,
    "blocked_amount": 0,
    "status": "Active"
  }
}
```

#### 2. Get All Users
**GET** `/admin/users?user_type=Member`

**Query Parameters:**
- `user_type` (optional): Filter by user type (Admin, Member, Guest)

**Response:**
```json
{
  "users": [
    {
      "user_id": 1,
      "username": "admin",
      "user_type": "Admin",
      "mobile": "9999999999",
      "email": "admin@courtbooking.com",
      "is_active": true
    }
  ]
}
```

#### 3. Update User Status
**PUT** `/admin/users/:id/status`

**Request Body:**
```json
{
  "is_active": false
}
```

#### 4. Renew Membership
**POST** `/admin/users/:id/renew-membership`

**Request Body:**
```json
{
  "duration_months": 12,
  "monthly_fee": 1200
}
```

### Court Management

#### 1. Create Court
**POST** `/admin/courts`

**Request Body:**
```json
{
  "court_name": "Court 9"
}
```

**Response:**
```json
{
  "court": {
    "court_id": 9,
    "court_name": "Court 9",
    "is_available": true
  }
}
```

#### 2. Get All Courts
**GET** `/admin/courts`

**Response:**
```json
{
  "courts": [
    {
      "court_id": 1,
      "court_name": "Court 1",
      "is_available": true,
      "restriction_reason": null
    }
  ]
}
```

#### 3. Update Court Availability
**PUT** `/admin/courts/:id`

**Request Body:**
```json
{
  "is_available": false,
  "restriction_reason": "Maintenance scheduled"
}
```

#### 4. Delete Court
**DELETE** `/admin/courts/:id`

**Response:**
```json
{
  "message": "Court deleted successfully"
}
```

#### 5. Get Court Occupancy
**GET** `/admin/courts/occupancy?date=2025-01-15`

**Response:**
```json
{
  "occupancy": {
    "date": "2025-01-15",
    "total_courts": 8,
    "booked_courts": 4,
    "available_courts": 4,
    "occupancy_percentage": 50
  }
}
```

### Booking Monitoring

#### Get All Bookings
**GET** `/admin/bookings?date=2025-01-15&court_id=1`

**Query Parameters:**
- `date` (optional): Filter by date
- `court_id` (optional): Filter by court

**Response:**
```json
{
  "bookings": [
    {
      "booking_id": 1,
      "court_id": 1,
      "court_name": "Court 1",
      "user_id": 2,
      "username": "john_doe",
      "user_type": "Member",
      "mobile": "9876543210",
      "booking_date": "2025-01-15",
      "start_time": "14:00",
      "end_time": "15:00",
      "status": "Confirmed"
    }
  ]
}
```

---

## Error Responses

All endpoints return error responses in the following format:

```json
{
  "error": "Error message describing what went wrong"
}
```

Common HTTP Status Codes:
- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Missing or invalid authentication token
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## Business Rules

### Member Booking Rules
1. Can only book between **6 AM and 11 PM**
2. Must have an **active membership**
3. Payment is **pro-rated** based on monthly fee and deducted from next month's payment
4. Each slot is **1 hour** long
5. Cannot book for guests

### Guest Booking Rules
1. **Cannot book between 6 AM and 11 AM**
2. Must **pay instantly** (Rs. 500 per hour)
3. Each slot must be booked **separately**
4. Authentication via **mobile OTP** only

### Admin Capabilities
1. Create and manage members
2. Add, restrict, or delete courts
3. Monitor all bookings and court occupancy
4. Renew memberships

---

## Pro-Rata Calculation

For members, the booking cost is calculated as:
```
Pro-rata amount = (Monthly Fee / Days in Month)
```

This amount is blocked from the next month's membership payment.

Example:
- Monthly fee: Rs. 3000
- Days in January: 31
- One booking on January 15: Rs. 3000 / 31 = Rs. 96.77 (blocked from next payment)

---

## Health Check

**GET** `/health`

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```
