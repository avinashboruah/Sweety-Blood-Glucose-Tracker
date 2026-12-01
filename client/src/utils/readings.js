export const SLOT_OPTIONS = [
  { value: 'MORNING', label: 'Morning (fasting)' },
  { value: 'AFTER_BREAKFAST', label: 'After breakfast' },
  { value: 'AFTER_LUNCH', label: 'After lunch' },
  { value: 'AFTER_DINNER', label: 'After dinner' },
];

export const SLOT_LABEL_MAP = Object.fromEntries(
  SLOT_OPTIONS.map(({ value, label }) => [value, label])
);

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

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Formats a YYYY-MM-DD calendar date into a readable label without timezone shift.
 */
export const formatDisplayDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr ?? '';
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

export const formatShortDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr ?? '';
  const [, month, day] = dateStr.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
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
