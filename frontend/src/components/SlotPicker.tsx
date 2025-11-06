import React from 'react';
import { AvailabilitySlot } from '../types';

interface SlotPickerProps {
  slots: AvailabilitySlot[];
  selectedSlot: AvailabilitySlot | null;
  onSelectSlot: (slot: AvailabilitySlot) => void;
}

export const SlotPicker: React.FC<SlotPickerProps> = ({ slots, selectedSlot, onSelectSlot }) => {
  // Group slots by court
  const slotsByCourt: Record<string, AvailabilitySlot[]> = {};

  slots.forEach((slot) => {
    if (!slotsByCourt[slot.court_name]) {
      slotsByCourt[slot.court_name] = [];
    }
    slotsByCourt[slot.court_name].push(slot);
  });

  return (
    <div className="slot-picker">
      {Object.entries(slotsByCourt).map(([courtName, courtSlots]) => (
        <div key={courtName} className="court-section" style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '15px', color: '#0a3d2e', fontSize: '20px' }}>{courtName}</h3>
          <div className="slot-grid">
            {courtSlots.map((slot) => {
              const isSelected = selectedSlot?.court_id === slot.court_id &&
                                selectedSlot?.time_slot === slot.time_slot;

              // Slot is clickable only if available AND not restricted
              const isClickable = slot.is_available && !slot.is_restricted;

              return (
                <div
                  key={`${slot.court_id}-${slot.time_slot}`}
                  className={`slot-card ${slot.is_available ? 'available' : 'unavailable'} ${slot.is_restricted ? 'restricted' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => isClickable && onSelectSlot(slot)}
                  title={slot.is_restricted ? 'Members Only' : ''}
                >
                  <div>{slot.time_slot}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
