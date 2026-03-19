import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Clock, Save, Calendar, AlertCircle, CheckCircle2, Plus, X, Info } from 'lucide-react';
import { computeNextAvailable } from '@/lib/useBookingSchedule';
import AdminLayout from '@/components/admin/AdminLayout';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DEFAULT_FORM = {
  opening_time: '09:00',
  closing_time: '20:00',
  min_advance_hours: 6,
  slot_interval_minutes: 60,
  allow_same_day: true,
  working_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  max_bookings_per_slot: 5,
  buffer_minutes: 0,
  closed_dates: [],
};

function TimeInput({ label, value, onChange, hint }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#1A1A1A] mb-1">{label}</label>
      {hint && <p className="text-xs text-[#6B6B6B] mb-2">{hint}</p>}
      <input
        type="time"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="h-10 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#003A70] w-full"
      />
    </div>
  );
}

function NumberInput({ label, value, onChange, min, hint, suffix }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#1A1A1A] mb-1">{label}</label>
      {hint && <p className="text-xs text-[#6B6B6B] mb-2">{hint}</p>}
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          min={min ?? 0}
          className="h-10 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#003A70] w-32"
        />
        {suffix && <span className="text-sm text-[#6B6B6B]">{suffix}</span>}
      </div>
    </div>
  );
}

export default function AdminBookingSchedule() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [settingsId, setSettingsId] = useState(null);
  const [validationError, setValidationError] = useState('');
  const [newClosedDate, setNewClosedDate] = useState('');

  const { data: settingsArr = [], isLoading } = useQuery({
    queryKey: ['scheduleSettings'],
    queryFn: () => base44.entities.ScheduleSettings.list(),
  });

  useEffect(() => {
    if (settingsArr.length > 0) {
      const s = settingsArr[0];
      setSettingsId(s.id);
      setForm({
        opening_time: s.opening_time || DEFAULT_FORM.opening_time,
        closing_time: s.closing_time || DEFAULT_FORM.closing_time,
        min_advance_hours: s.min_advance_hours ?? DEFAULT_FORM.min_advance_hours,
        slot_interval_minutes: s.slot_interval_minutes ?? DEFAULT_FORM.slot_interval_minutes,
        allow_same_day: s.allow_same_day ?? DEFAULT_FORM.allow_same_day,
        working_days: s.working_days || DEFAULT_FORM.working_days,
        max_bookings_per_slot: s.max_bookings_per_slot ?? DEFAULT_FORM.max_bookings_per_slot,
        buffer_minutes: s.buffer_minutes ?? DEFAULT_FORM.buffer_minutes,
        closed_dates: s.closed_dates || [],
      });
    }
  }, [settingsArr]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (settingsId) {
        return base44.entities.ScheduleSettings.update(settingsId, data);
      } else {
        return base44.entities.ScheduleSettings.create(data);
      }
    },
    onSuccess: (result) => {
      if (!settingsId && result?.id) setSettingsId(result.id);
      queryClient.invalidateQueries({ queryKey: ['scheduleSettings'] });
      toast({ title: 'Settings saved!', description: 'Booking schedule updated successfully.' });
    },
  });

  const validate = () => {
    const [oh, om] = form.opening_time.split(':').map(Number);
    const [ch, cm] = form.closing_time.split(':').map(Number);
    if (ch * 60 + cm <= oh * 60 + om) {
      setValidationError('Closing time must be later than opening time.');
      return false;
    }
    if (form.min_advance_hours < 0) {
      setValidationError('Minimum advance hours cannot be negative.');
      return false;
    }
    if (form.slot_interval_minutes < 15) {
      setValidationError('Slot interval must be at least 15 minutes.');
      return false;
    }
    if (form.working_days.length === 0) {
      setValidationError('At least one working day must be selected.');
      return false;
    }
    setValidationError('');
    return true;
  };

  const handleSave = () => {
    if (!validate()) return;
    saveMutation.mutate(form);
  };

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      working_days: f.working_days.includes(day)
        ? f.working_days.filter(d => d !== day)
        : [...f.working_days, day],
    }));
  };

  const addClosedDate = () => {
    if (!newClosedDate) return;
    if (form.closed_dates.includes(newClosedDate)) return;
    setForm(f => ({ ...f, closed_dates: [...f.closed_dates, newClosedDate].sort() }));
    setNewClosedDate('');
  };

  const removeClosedDate = (d) => {
    setForm(f => ({ ...f, closed_dates: f.closed_dates.filter(x => x !== d) }));
  };

  // Preview next available slot
  const nextAvailable = computeNextAvailable(form);

  if (isLoading) {
    return (
      <AdminLayout currentPage="AdminBookingSchedule">
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-[#003A70] rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout currentPage="AdminBookingSchedule">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#003A70] rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1A1A1A]">Booking Schedule Settings</h1>
            <p className="text-sm text-[#6B6B6B]">Configure business hours and slot availability for customer bookings.</p>
          </div>
        </div>

        {/* Next available preview */}
        {nextAvailable && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-6 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
            <div className="text-sm text-green-800">
              <span className="font-semibold">Next available slot (preview): </span>
              {nextAvailable.date} at {nextAvailable.firstSlot}
            </div>
          </div>
        )}

        <div className="space-y-6">

          {/* Business Hours */}
          <Section title="Business Hours" icon={<Clock className="w-4 h-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <TimeInput
                label="Opening Time"
                value={form.opening_time}
                onChange={v => setForm(f => ({ ...f, opening_time: v }))}
                hint="When bookings start"
              />
              <TimeInput
                label="Closing Time"
                value={form.closing_time}
                onChange={v => setForm(f => ({ ...f, closing_time: v }))}
                hint="When bookings end"
              />
            </div>
          </Section>

          {/* Slot Configuration */}
          <Section title="Slot Configuration">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <NumberInput
                label="Minimum Advance Notice"
                value={form.min_advance_hours}
                onChange={v => setForm(f => ({ ...f, min_advance_hours: v }))}
                min={0}
                suffix="hours"
                hint="E.g. 6 means no booking within 6h"
              />
              <NumberInput
                label="Slot Interval"
                value={form.slot_interval_minutes}
                onChange={v => setForm(f => ({ ...f, slot_interval_minutes: v }))}
                min={15}
                suffix="minutes"
                hint="Time between slots"
              />
              <NumberInput
                label="Buffer Between Jobs"
                value={form.buffer_minutes}
                onChange={v => setForm(f => ({ ...f, buffer_minutes: v }))}
                min={0}
                suffix="minutes"
                hint="Gap after each booking"
              />
            </div>
            <div className="mt-4">
              <NumberInput
                label="Max Bookings Per Slot"
                value={form.max_bookings_per_slot}
                onChange={v => setForm(f => ({ ...f, max_bookings_per_slot: v }))}
                min={1}
                suffix="bookings"
                hint="How many customers can book the same slot"
              />
            </div>
          </Section>

          {/* Same-Day Booking */}
          <Section title="Same-Day Booking">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">Allow Same-Day Bookings</p>
                <p className="text-xs text-[#6B6B6B] mt-0.5">
                  If enabled, customers can book today subject to minimum advance notice.
                  If disabled, earliest booking is always tomorrow.
                </p>
              </div>
              <button
                onClick={() => setForm(f => ({ ...f, allow_same_day: !f.allow_same_day }))}
                className={`w-12 h-7 rounded-full transition-colors flex items-center px-1 shrink-0 ml-4 ${form.allow_same_day ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${form.allow_same_day ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </Section>

          {/* Working Days */}
          <Section title="Working Days">
            <p className="text-xs text-[#6B6B6B] mb-3">Select the days your business is open for bookings.</p>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map(day => (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                    form.working_days.includes(day)
                      ? 'bg-[#003A70] text-white border-[#003A70]'
                      : 'border-gray-200 text-[#6B6B6B] hover:border-gray-300'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </Section>

          {/* Closed Dates */}
          <Section title="Holidays & Closed Dates" icon={<Calendar className="w-4 h-4" />}>
            <p className="text-xs text-[#6B6B6B] mb-3">Add dates when the business will be closed (e.g. public holidays).</p>
            <div className="flex gap-2 mb-3">
              <input
                type="date"
                value={newClosedDate}
                onChange={e => setNewClosedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="h-10 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#003A70] flex-1"
              />
              <Button
                onClick={addClosedDate}
                disabled={!newClosedDate}
                className="bg-[#003A70] hover:bg-[#002855] h-10"
              >
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>
            {form.closed_dates.length === 0 ? (
              <p className="text-xs text-[#6B6B6B] italic">No closed dates added yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {form.closed_dates.map(d => (
                  <div key={d} className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 text-sm text-red-700">
                    <span>{d}</span>
                    <button onClick={() => removeClosedDate(d)} className="hover:text-red-900">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Validation error */}
          {validationError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{validationError}</p>
            </div>
          )}

          {/* Info note */}
          <div className="flex items-start gap-2 bg-[#003A70]/5 border border-[#003A70]/20 rounded-xl px-4 py-3">
            <Info className="w-4 h-4 text-[#003A70] shrink-0 mt-0.5" />
            <p className="text-xs text-[#003A70]">
              Changes take effect immediately for all new booking requests. Existing bookings are not affected.
            </p>
          </div>

          {/* Save */}
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="w-full h-12 bg-[#003A70] hover:bg-[#002855] font-bold text-base"
          >
            {saveMutation.isPending ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Save className="w-4 h-4 mr-2" /> Save Schedule Settings</>
            )}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}

function Section({ title, icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        {icon && <span className="text-[#003A70]">{icon}</span>}
        <h2 className="font-bold text-[#1A1A1A]">{title}</h2>
      </div>
      {children}
    </div>
  );
}