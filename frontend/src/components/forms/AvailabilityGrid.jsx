import React from 'react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOTS = [
  { id: 'morning', label: 'Morning', time: '8 AM - 12 PM' },
  { id: 'afternoon', label: 'Afternoon', time: '12 PM - 4 PM' },
  { id: 'evening', label: 'Evening', time: '4 PM - 8 PM' },
  { id: 'night', label: 'Night', time: '8 PM - 12 AM' }
];

const AvailabilityGrid = ({ selectedSlots = [], onChange }) => {
  
  const isSelected = (day, slotId) => {
    return selectedSlots.some(s => s.day_of_week === day && s.start_time === slotId); // we map slotId to start_time for simplicity
  };

  const toggleSlot = (day, slotId) => {
    if (isSelected(day, slotId)) {
      onChange(selectedSlots.filter(s => !(s.day_of_week === day && s.start_time === slotId)));
    } else {
      onChange([...selectedSlots, { day_of_week: day, start_time: slotId, end_time: 'auto' }]);
    }
  };

  return (
    <div className="w-full overflow-x-auto pb-4">
      <div className="min-w-[600px]">
        {/* Header Row */}
        <div className="grid grid-cols-8 gap-2 mb-2">
          <div className="col-span-1"></div>
          {DAYS.map(day => (
            <div key={day} className="col-span-1 text-center text-xs font-semibold text-slate-500 uppercase">
              {day}
            </div>
          ))}
        </div>

        {/* Time Slots Rows */}
        <div className="space-y-2">
          {SLOTS.map(slot => (
            <div key={slot.id} className="grid grid-cols-8 gap-2 items-center">
              <div className="col-span-1 text-right pr-2">
                <div className="text-sm font-medium text-slate-700">{slot.label}</div>
                <div className="text-[10px] text-slate-400">{slot.time}</div>
              </div>
              
              {DAYS.map(day => {
                const active = isSelected(day, slot.id);
                return (
                  <button
                    key={`${day}-${slot.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      toggleSlot(day, slot.id);
                    }}
                    className={`col-span-1 h-12 rounded-xl border transition-all ${
                      active 
                        ? 'bg-primary-500 border-primary-600 shadow-inner shadow-primary-700/20' 
                        : 'bg-white border-slate-200 hover:border-primary-300 hover:bg-slate-50'
                    }`}
                    aria-label={`Toggle ${day} ${slot.label}`}
                  >
                    {active && <div className="w-2 h-2 rounded-full bg-white mx-auto"></div>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AvailabilityGrid;
