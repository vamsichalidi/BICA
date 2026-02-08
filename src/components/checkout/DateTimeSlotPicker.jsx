import React, { useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { addDays, format, isSameDay } from 'date-fns';

const TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '01:00 PM - 03:00 PM',
  '03:00 PM - 05:00 PM',
  '05:00 PM - 07:00 PM',
];

export default function DateTimeSlotPicker({ selectedDate, selectedTime, onDateChange, onTimeChange }) {
  const [showCalendar, setShowCalendar] = useState(false);

  // Calculate min and max dates (today to 6 months from now)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxDate = addDays(today, 180); // 6 months

  return (
    <div className="bg-white rounded-xl p-4 border-2 border-[#003A70]">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-[#003A70]" />
        <h3 className="font-semibold text-[#1A1A1A]">Book Your Service Slot</h3>
      </div>

      {/* Date Selection */}
      <div className="mb-4">
        <label className="text-sm font-medium text-[#1A1A1A] mb-2 block">Select Date</label>
        <Button
          variant="outline"
          onClick={() => setShowCalendar(!showCalendar)}
          className="w-full h-12 justify-start text-left font-normal border-2"
        >
          <Calendar className="mr-2 h-4 w-4" />
          {selectedDate ? format(selectedDate, 'PPP') : 'Pick a date'}
        </Button>
        
        {showCalendar && (
          <div className="mt-3 border rounded-lg p-3 bg-white">
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                onDateChange(date);
                setShowCalendar(false);
              }}
              disabled={(date) => date < today || date > maxDate}
              initialFocus
              className="rounded-md"
            />
          </div>
        )}
      </div>

      {/* Time Slot Selection */}
      {selectedDate && (
        <div>
          <label className="text-sm font-medium text-[#1A1A1A] mb-2 block">Select Time Slot</label>
          <div className="grid grid-cols-1 gap-2">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                onClick={() => onTimeChange(slot)}
                className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                  selectedTime === slot
                    ? 'border-[#003A70] bg-[#003A70]/5 text-[#003A70]'
                    : 'border-gray-200 text-[#6B6B6B] hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4" />
                  {slot}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedDate && selectedTime && (
        <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
          <p className="text-sm text-green-800 font-medium text-center">
            ✓ Service booked for {format(selectedDate, 'PPP')} at {selectedTime}
          </p>
        </div>
      )}
    </div>
  );
}