export const SLOT_OPTIONS = [
  { value: 'MORNING', label: 'Morning (fasting)', note: 'Before first meal' },
  { value: 'AFTER_BREAKFAST', label: 'After breakfast', note: 'Post-morning meal' },
  { value: 'AFTER_LUNCH', label: 'After lunch', note: 'Post-midday meal' },
  { value: 'AFTER_DINNER', label: 'After dinner', note: 'Post-evening meal' },
];

export const SLOT_LABEL_MAP = Object.fromEntries(
  SLOT_OPTIONS.map(({ value, label }) => [value, label])
);

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Returns today's local calendar date as YYYY-MM-DD without UTC drift.
 */
export const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Returns the last calendar date (YYYY-MM-DD) of the selected date's month.
 */
export const getMonthEndDateString = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return getTodayDateString();
  const [year, month] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
};

/**
 * Formats a YYYY-MM-DD calendar date into a readable label without timezone shift.
 */
export const formatDisplayDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr ?? '';
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${day} ${SHORT_MONTHS[month - 1]} ${year}`;
};

export const formatShortDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr ?? '';
  const [, month, day] = dateStr.split('-').map(Number);
  return `${day} ${SHORT_MONTHS[month - 1]}`;
};

export const formatMonthYear = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [year, month] = dateStr.split('-').map(Number);
  return `${FULL_MONTHS[month - 1]} ${year}`;
};

/**
 * Returns a time-of-day greeting for the welcome banner.
 */
export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

/**
 * Calculates daily summary stats strictly from recorded readings.
 */
export const computeDailyStats = (readings) => {
  if (!Array.isArray(readings) || readings.length === 0) {
    return { average: null, highest: null, lowest: null, count: 0 };
  }

  let sum = 0;
  let highest = readings[0].value;
  let lowest = readings[0].value;

  for (const r of readings) {
    sum += r.value;
    if (r.value > highest) highest = r.value;
    if (r.value < lowest) lowest = r.value;
  }

  return {
    average: Math.round((sum / readings.length) * 10) / 10,
    highest,
    lowest,
    count: readings.length,
  };
};

/**
 * Classifies a glucose reading into a subtle display badge.
 */
export const getGlucoseStatus = (value) => {
  if (value < 70) {
    return { label: 'Low', tone: 'bg-[#fdf4e3] text-[#9c6515] border-[#e7cfa1]' };
  }
  if (value <= 140) {
    return { label: 'Target', tone: 'bg-[#e6f0ec] text-[#2c5e4f] border-[#b7d3c8]' };
  }
  return { label: 'Elevated', tone: 'bg-[#fbece9] text-[#a63a2b] border-[#e4bab3]' };
};
