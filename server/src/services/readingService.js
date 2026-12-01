const pool = require('../config/db');
const AppError = require('../utils/AppError');
const {
  SLOT_LABELS,
  validateCalendarDate,
  validateReadingInput,
} = require('../utils/readingValidation');

const MAX_READINGS_PER_DAY = 4;

const READING_COLUMNS = `
  id,
  TO_CHAR(date, 'YYYY-MM-DD') AS date,
  slot,
  value,
  created_at,
  updated_at
`;

const SLOT_ORDER_SQL = `
  CASE slot
    WHEN 'MORNING' THEN 1
    WHEN 'AFTER_BREAKFAST' THEN 2
    WHEN 'AFTER_LUNCH' THEN 3
    WHEN 'AFTER_DINNER' THEN 4
  END ASC
`;

/**
 * Parses and validates a numeric route reading ID.
 */
const parseReadingId = (rawId) => {
  if (!/^\d+$/.test(String(rawId ?? ''))) {
    throw new AppError(404, 'Reading not found.');
  }
  return Number(rawId);
};

/**
 * Enforces daily limit (max 4) and unique slot rules for a user and date.
 */
const ensureSlotAvailable = async ({ userId, date, slot, excludeId = null }) => {
  const params = excludeId ? [userId, date, excludeId] : [userId, date];
  const excludeClause = excludeId ? 'AND id <> $3' : '';

  const { rows } = await pool.query(
    `SELECT slot FROM readings WHERE user_id = $1 AND date = $2 ${excludeClause}`,
    params
  );

  if (rows.length >= MAX_READINGS_PER_DAY) {
    throw new AppError(400, 'You can add only 4 readings per day.');
  }

  if (rows.some((row) => row.slot === slot)) {
    throw new AppError(
      409,
      `You already have an ${SLOT_LABELS[slot]} reading for this date.`
    );
  }
};

/**
 * Executes a reading write and translates composite unique constraint conflicts.
 */
const runWithSlotConflictGuard = async (slot, fn) => {
  try {
    return await fn();
  } catch (err) {
    if (err?.code === '23505' && err?.constraint === 'unique_user_date_slot') {
      throw new AppError(
        409,
        `You already have an ${SLOT_LABELS[slot]} reading for this date.`
      );
    }
    throw err;
  }
};

/**
 * Creates a new glucose reading for the authenticated user.
 */
const createReading = async (userId, payload) => {
  const { date, slot, value } = validateReadingInput(payload);
  await ensureSlotAvailable({ userId, date, slot });

  return runWithSlotConflictGuard(slot, async () => {
    const { rows } = await pool.query(
      `INSERT INTO readings (user_id, date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING ${READING_COLUMNS}`,
      [userId, date, slot, value]
    );
    return rows[0];
  });
};

/**
 * Lists readings belonging to the authenticated user, optionally filtered by date.
 */
const listReadings = async (userId, { date } = {}) => {
  const params = [userId];
  let dateFilter = '';

  if (date !== undefined && date !== '') {
    params.push(validateCalendarDate(date));
    dateFilter = 'AND date = $2';
  }

  const { rows } = await pool.query(
    `SELECT ${READING_COLUMNS}
     FROM readings
     WHERE user_id = $1 ${dateFilter}
     ORDER BY date DESC, ${SLOT_ORDER_SQL}`,
    params
  );

  return rows;
};

/**
 * Fetches a single reading owned by the authenticated user.
 */
const getReadingById = async (userId, rawId) => {
  const id = parseReadingId(rawId);

  const { rows } = await pool.query(
    `SELECT ${READING_COLUMNS}
     FROM readings
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );

  if (!rows[0]) {
    throw new AppError(404, 'Reading not found.');
  }

  return rows[0];
};

/**
 * Updates an existing reading owned by the authenticated user.
 */
const updateReading = async (userId, rawId, payload, { partial = false } = {}) => {
  const existing = await getReadingById(userId, rawId);
  const candidate = partial
    ? { date: existing.date, slot: existing.slot, value: existing.value, ...payload }
    : payload;

  const { date, slot, value } = validateReadingInput(candidate);
  await ensureSlotAvailable({ userId, date, slot, excludeId: existing.id });

  return runWithSlotConflictGuard(slot, async () => {
    const { rows } = await pool.query(
      `UPDATE readings
       SET date = $1, slot = $2, value = $3, updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING ${READING_COLUMNS}`,
      [date, slot, value, existing.id, userId]
    );
    return rows[0];
  });
};

/**
 * Deletes a reading owned by the authenticated user.
 */
const deleteReading = async (userId, rawId) => {
  const id = parseReadingId(rawId);

  const { rowCount } = await pool.query(
    'DELETE FROM readings WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (rowCount === 0) {
    throw new AppError(404, 'Reading not found.');
  }
};

module.exports = {
  createReading,
  listReadings,
  getReadingById,
  updateReading,
  deleteReading,
};
