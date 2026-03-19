import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const DEFAULT_SETTINGS = {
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

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseTime(timeStr) {
  const [h, m] = (timeStr || '09:00').split(':').map(Number);
  return { h: h || 0, m: m || 0 };
}

function formatSlot(h, m) {
  const period = h < 12 ? 'AM' : 'PM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const mm = m.toString().padStart(2, '0');
  return `${displayH}:${mm} ${period}`;
}

function isDateToday(dateStr) {
  const now = new Date();
  const d = new Date(dateStr + 'T00:00:00');
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function computeSlotsForDate(settings, dateStr) {
  if (!dateStr) return { slots: [], reason: null };

  const s = { ...DEFAULT_SETTINGS, ...settings };
  const date = new Date(dateStr + 'T00:00:00');
  const dayName = DAY_NAMES[date.getDay()];
  const isToday = isDateToday(dateStr);

  // Working day check
  if (!s.working_days.includes(dayName)) {
    return { slots: [], reason: 'closed_day' };
  }

  // Holiday check
  if ((s.closed_dates || []).includes(dateStr)) {
    return { slots: [], reason: 'holiday' };
  }

  // Same-day disabled
  if (isToday && !s.allow_same_day) {
    return { slots: [], reason: 'no_same_day' };
  }

  const open = parseTime(s.opening_time);
  const close = parseTime(s.closing_time);
  const openMins = open.h * 60 + open.m;
  const closeMins = close.h * 60 + close.m;

  const slots = [];
  let cur = openMins;

  // For today, compute earliest allowed slot
  let earliestMins = -1;
  if (isToday) {
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    earliestMins = nowMins + s.min_advance_hours * 60;
  }

  while (cur + (s.buffer_minutes || 0) < closeMins) {
    if (isToday && cur < earliestMins) {
      cur += s.slot_interval_minutes;
      continue;
    }
    const h = Math.floor(cur / 60);
    const m = cur % 60;
    slots.push(formatSlot(h, m));
    cur += s.slot_interval_minutes;
  }

  return { slots, reason: slots.length === 0 ? 'no_slots_today' : null };
}

export function computeAvailableDates(settings, count = 14) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  const dates = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  let checked = 0;

  while (dates.length < count && checked < 90) {
    checked++;
    const iso = cursor.toISOString().split('T')[0];
    const dayName = DAY_NAMES[cursor.getDay()];
    const isToday = isDateToday(iso);
    const isHoliday = (s.closed_dates || []).includes(iso);
    const isWorkingDay = (s.working_days || []).includes(dayName);

    if (isWorkingDay && !isHoliday) {
      if (isToday) {
        // Only include today if same-day is allowed AND slots exist
        if (s.allow_same_day) {
          const { slots } = computeSlotsForDate(s, iso);
          if (slots.length > 0) dates.push(iso);
        }
      } else {
        dates.push(iso);
      }
    }

    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
}

export function computeNextAvailable(settings) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1); // start from tomorrow
  cursor.setHours(0, 0, 0, 0);

  for (let i = 0; i < 60; i++) {
    const iso = cursor.toISOString().split('T')[0];
    const { slots } = computeSlotsForDate(s, iso);
    if (slots.length > 0) {
      return { date: iso, firstSlot: slots[0] };
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return null;
}

export function useBookingSchedule() {
  const { data: settingsArr = [], isLoading } = useQuery({
    queryKey: ['scheduleSettings'],
    queryFn: () => base44.entities.ScheduleSettings.list(),
    staleTime: 5 * 60 * 1000,
  });

  const settings = settingsArr.length > 0
    ? { ...DEFAULT_SETTINGS, ...settingsArr[0] }
    : DEFAULT_SETTINGS;

  const getAvailableDates = (count = 14) => computeAvailableDates(settings, count);
  const getSlotsForDate = (dateStr) => computeSlotsForDate(settings, dateStr);
  const getNextAvailableInfo = () => computeNextAvailable(settings);

  return { settings, isLoading, getAvailableDates, getSlotsForDate, getNextAvailableInfo };
}