import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { Booking } from '../types';
import { BookingCard } from '../components/BookingCard';
import { useNavigate } from 'react-router-dom';

export const MyBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadBookings();
  }, [isAuthenticated, navigate]);

  const loadBookings = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await apiService.getMyBookings();
      setBookings(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await apiService.cancelBooking(bookingId);
      await loadBookings();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>My Bookings</h2>
      </div>

      {loading && <div className="loading">Loading bookings...</div>}

      {error && (
        <div className="card">
          <div className="error">{error}</div>
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#7f8c8d' }}>No bookings found</p>
          <button className="btn btn-primary" onClick={() => navigate('/bookings')} style={{ display: 'block', margin: '16px auto' }}>
            Book a Court
          </button>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="grid grid-2">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.booking_id}
              booking={booking}
              onCancel={handleCancelBooking}
              showActions={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};
