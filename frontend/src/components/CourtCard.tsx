import React from 'react';
import { Court } from '../types';

interface CourtCardProps {
  court: Court;
  onEdit?: (court: Court) => void;
  onDelete?: (courtId: number) => void;
  showActions?: boolean;
}

export const CourtCard: React.FC<CourtCardProps> = ({ court, onEdit, onDelete, showActions = false }) => {
  return (
    <div className="card" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ marginBottom: '8px' }}>{court.court_name}</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                display: 'inline-block',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: court.is_available ? '#27ae60' : '#e74c3c'
              }}
            />
            <span style={{ color: court.is_available ? '#27ae60' : '#e74c3c', fontWeight: '500' }}>
              {court.is_available ? 'Available' : 'Restricted'}
            </span>
          </div>
          {court.restriction_reason && (
            <p style={{ fontSize: '14px', color: '#7f8c8d', marginTop: '8px' }}>
              {court.restriction_reason}
            </p>
          )}
        </div>
        {showActions && (
          <div style={{ display: 'flex', gap: '8px' }}>
            {onEdit && (
              <button className="btn btn-secondary" onClick={() => onEdit(court)}>
                Edit
              </button>
            )}
            {onDelete && (
              <button className="btn btn-danger" onClick={() => onDelete(court.court_id)}>
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
