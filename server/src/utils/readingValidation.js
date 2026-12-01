const AppError = require('./AppError');

const MIN_GLUCOSE = 40;
const MAX_GLUCOSE = 600;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const SLOT_LABELS = Object.freeze({
  MORNING: 'Morning (fasting)',
  AFTER_BREAKFAST: 'After breakfast',
  AFTER_LUNCH: 'After lunch',
  AFTER_DINNER: 'After dinner',
});

/**
 * Formats today's local calendar date as YYYY-MM-DD without UTC drift.
 */
const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Validates that a string is a real YYYY-MM-DD calendar date.
 */
const validateCalendarDate = (rawDate) => {
  const date = typeof rawDate === 'string' ? rawDate.trim() : '';
  if (!ISO_DATE_REGEX.test(date)) {
    throw new AppError(400, 'Please enter a valid date (YYYY-MM-DD).');
  }

  const [year, month, day] = date.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day;

  if (!isRealDate) {
    throw new AppError(400, 'Please enter a valid calendar date.');
  }

  return date;
};

/**
 * Validates a reading date (valid calendar date and not in the future).
 */
const validateReadingDate = (rawDate) => {
  const date = validateCalendarDate(rawDate);
  if (date > getTodayDateString()) {
    throw new AppError(400, 'Date cannot be in the future.');
  }
  return date;
};

/**
 * Validates that a slot matches one of the four permitted time slots.
 */
const validateSlot = (rawSlot) => {
  const slot = typeof rawSlot === 'string' ? rawSlot.trim() : '';
  if (!Object.hasOwn(SLOT_LABELS, slot)) {
    throw new AppError(400, 'Please select a valid time slot.');
  }
  return slot;
};

/**
 * Validates that a glucose value is a whole number between 40 and 600 mg/dl.
 */
const validateGlucoseValue = (rawValue) => {
  if (
    rawValue === undefined ||
    rawValue === null ||
    (typeof rawValue === 'string' && rawValue.trim() === '')
  ) {
    throw new AppError(400, 'Please enter a glucose value.');
  }

  const isWholeNumber =
    typeof rawValue === 'number'
      ? Number.isInteger(rawValue)
      : typeof rawValue === 'string' && /^-?\d+$/.test(rawValue.trim());

  const value = isWholeNumber ? Number(rawValue) : NaN;

  if (!Number.isInteger(value) || value < MIN_GLUCOSE || value > MAX_GLUCOSE) {
    throw new AppError(400, 'Value must be between 40 and 600 mg/dl.');
  }

  return value;
};

/**
 * Validates full reading input for creation or updates.
 */
const validateReadingInput = (body = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'Invalid reading payload.');
  }

  return {
    date: validateReadingDate(body.date),
    slot: validateSlot(body.slot),
    value: validateGlucoseValue(body.value),
  };
};

module.exports = {
  SLOT_LABELS,
  getTodayDateString,
  validateCalendarDate,
  validateReadingDate,
  validateSlot,
  validateGlucoseValue,
  validateReadingInput,
};
