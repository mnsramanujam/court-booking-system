import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { AvailabilitySlot } from '../types';
import { SlotPicker } from '../components/SlotPicker';

export const GuestBookingPage: React.FC = () => {
  const [step, setStep] = useState<'mobile' | 'otp' | 'booking'>('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { loginWithOTP } = useAuth();

  useEffect(() => {
    if (step === 'booking') {
      loadAvailableSlots();
    }
  }, [step, selectedDate]);

  const loadAvailableSlots = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await apiService.getAvailableSlots(selectedDate);
      setSlots(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiService.requestGuestOTP(mobile);
      setStep('otp');
      setSuccess('OTP sent to your mobile number');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await loginWithOTP(mobile, otp);
      setStep('booking');
      setSuccess('Login successful!');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedSlot) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const endTime = `${(parseInt(selectedSlot.time_slot.split(':')[0]) + 1).toString().padStart(2, '0')}:00`;

      await apiService.createBooking({
        court_id: selectedSlot.court_id,
        booking_date: selectedDate,
        start_time: selectedSlot.time_slot,
        end_time: endTime,
        payment_method: 'Online',
        transaction_reference: `TXN${Date.now()}`
      });

      setSuccess('Booking created successfully! Payment of Rs. 500 is required.');
      setSelectedSlot(null);
      await loadAvailableSlots();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      {step === 'mobile' && (
        <div className="card" style={{ maxWidth: '400px', margin: '60px auto' }}>
          <h2>Guest Booking</h2>
          <p style={{ marginBottom: '20px', color: '#7f8c8d' }}>
            Enter your mobile number to receive an OTP
          </p>
          <form onSubmit={handleRequestOTP}>
            <div className="form-group">
              <label htmlFor="mobile">Mobile Number</label>
              <input
                type="tel"
                id="mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Enter 10-digit mobile number"
                required
              />
            </div>
            {error && <div className="error">{error}</div>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
          <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '14px' }}>
            <a href="/login" style={{ color: '#3498db' }}>Login as Member/Admin</a>
          </div>
        </div>
      )}

      {step === 'otp' && (
        <div className="card" style={{ maxWidth: '400px', margin: '60px auto' }}>
          <h2>Verify OTP</h2>
          <p style={{ marginBottom: '20px', color: '#7f8c8d' }}>
            Enter the 6-digit OTP sent to {mobile}
          </p>
          {success && <div className="success" style={{ marginBottom: '16px' }}>{success}</div>}
          <form onSubmit={handleVerifyOTP}>
            <div className="form-group">
              <label htmlFor="otp">OTP</label>
              <input
                type="text"
                id="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                required
              />
            </div>
            {error && <div className="error">{error}</div>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
          <button
            className="btn btn-secondary"
            onClick={() => setStep('mobile')}
            style={{ width: '100%', marginTop: '12px' }}
          >
            Back
          </button>
        </div>
      )}

      {step === 'booking' && (
        <>
          <div className="card">
            <h2>Book a Court (Guest)</h2>
            <p style={{ color: '#7f8c8d', marginBottom: '16px' }}>
              Note: Guests cannot book between 6:00 AM - 11:00 AM. Booking fee: Rs. 500 per hour (instant payment required).
            </p>
            <div className="form-group">
              <label htmlFor="date">Select Date</label>
              <input
                type="date"
                id="date"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </div>

          {loading && <div className="loading">Loading available slots...</div>}

          {error && (
            <div className="card">
              <div className="error">{error}</div>
            </div>
          )}

          {success && (
            <div className="card">
              <div className="success">{success}</div>
            </div>
          )}

          {!loading && slots.length > 0 && (
            <div className="card">
              <h3>Available Slots</h3>
              <SlotPicker
                slots={slots}
                selectedSlot={selectedSlot}
                onSelectSlot={setSelectedSlot}
              />
              {selectedSlot && (
                <div style={{ marginTop: '20px', padding: '16px', backgroundColor: '#d6eaf8', borderRadius: '8px' }}>
                  <h4>Selected Slot</h4>
                  <p><strong>Court:</strong> {selectedSlot.court_name}</p>
                  <p><strong>Date:</strong> {selectedDate}</p>
                  <p><strong>Time:</strong> {selectedSlot.time_slot} - {(parseInt(selectedSlot.time_slot.split(':')[0]) + 1).toString().padStart(2, '0')}:00</p>
                  <p><strong>Payment:</strong> Rs. 500 (instant payment required)</p>
                  <button
                    className="btn btn-success"
                    onClick={handleBooking}
                    disabled={loading}
                    style={{ marginTop: '12px' }}
                  >
                    {loading ? 'Booking...' : 'Book & Pay Now'}
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
