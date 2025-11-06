import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { AvailabilitySlot } from '../types';
import { SlotPicker } from '../components/SlotPicker';
import { useNavigate } from 'react-router-dom';

export const BookingPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    loadAvailableSlots();
  }, [selectedDate]);

  const loadAvailableSlots = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await apiService.getAvailableSlots(selectedDate);
      setSlots(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Unable to load available time slots. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSlotSelection = (slot: AvailabilitySlot) => {
    setSelectedSlot(slot);
    setShowConfirmModal(true);
  };

  const handleBooking = async () => {
    if (!selectedSlot) return;

    setLoading(true);
    setError('');
    setSuccess('');
    setShowConfirmModal(false);

    try {
      const endTime = `${(parseInt(selectedSlot.time_slot.split(':')[0]) + 1).toString().padStart(2, '0')}:00`;

      await apiService.createBooking({
        court_id: selectedSlot.court_id,
        booking_date: selectedDate,
        start_time: selectedSlot.time_slot,
        end_time: endTime,
        payment_method: 'Online'
      });

      setSuccess('Court booked successfully! Redirecting to your bookings...');
      setSelectedSlot(null);
      await loadAvailableSlots();

      setTimeout(() => {
        navigate('/my-bookings');
      }, 2000);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error;
      if (errorMessage?.includes('already booked')) {
        setError('This time slot has just been booked. Please select a different slot.');
      } else if (errorMessage?.includes('not available')) {
        setError('This court is currently unavailable for maintenance. Please select a different court.');
      } else if (errorMessage?.includes('membership')) {
        setError('Your membership has expired. Please renew to continue booking.');
      } else if (errorMessage?.includes('time window') || errorMessage?.includes('only book')) {
        setError(errorMessage);
      } else {
        setError(errorMessage || 'Unable to complete booking. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowConfirmModal(false);
    setSelectedSlot(null);
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Book a Court</h2>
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
          <h3 style={{ marginBottom: '20px', fontSize: '22px' }}>Available Slots</h3>
          <SlotPicker
            slots={slots}
            selectedSlot={selectedSlot}
            onSelectSlot={handleSlotSelection}
          />
        </div>
      )}

      {!loading && slots.length === 0 && (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#7f8c8d' }}>No slots available for this date</p>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && selectedSlot && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '20px', color: '#0a3d2e' }}>Confirm Your Booking</h2>

            <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '40px', marginRight: '16px' }}>🏸</span>
                <div>
                  <p style={{ fontSize: '18px', fontWeight: '600', color: '#0a3d2e', marginBottom: '4px' }}>
                    {selectedSlot.court_name}
                  </p>
                  <p style={{ fontSize: '14px', color: '#666' }}>Badminton Court</p>
                </div>
              </div>

              <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: '#666', fontWeight: '500' }}>📅 Date:</span>
                  <span style={{ fontWeight: '600', color: '#0a3d2e' }}>
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: '#666', fontWeight: '500' }}>⏰ Time:</span>
                  <span style={{ fontWeight: '600', color: '#0a3d2e' }}>
                    {selectedSlot.time_slot} - {(parseInt(selectedSlot.time_slot.split(':')[0]) + 1).toString().padStart(2, '0')}:00
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#666', fontWeight: '500' }}>⏱️ Duration:</span>
                  <span style={{ fontWeight: '600', color: '#0a3d2e' }}>1 Hour</span>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={closeModal}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleBooking}
                disabled={loading}
              >
                {loading ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
