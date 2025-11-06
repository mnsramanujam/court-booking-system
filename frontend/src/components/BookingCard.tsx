import React from 'react';
import { Booking } from '../types';

interface BookingCardProps {
  booking: Booking;
  onCancel?: (bookingId: number) => void;
  showActions?: boolean;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking, onCancel, showActions = true }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return '#27ae60';
      case 'Cancelled':
        return '#e74c3c';
      case 'Completed':
        return '#95a5a6';
      default:
        return '#7f8c8d';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ marginBottom: '8px' }}>{booking.court_name || `Court ${booking.court_id}`}</h3>
          <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '12px' }}>
            <p><strong>Date:</strong> {formatDate(booking.booking_date)}</p>
            <p><strong>Time:</strong> {booking.start_time} - {booking.end_time}</p>
            {booking.username && <p><strong>User:</strong> {booking.username}</p>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '500',
                backgroundColor: getStatusColor(booking.status),
                color: 'white'
              }}
            >
              {booking.status}
            </span>
          </div>
        </div>
        {showActions && onCancel && booking.status === 'Confirmed' && (
          <button
            className="btn btn-danger"
            onClick={() => onCancel(booking.booking_id)}
            style={{ marginLeft: '16px' }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};
