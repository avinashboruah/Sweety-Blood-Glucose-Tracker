require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const migrate = require('../config/migrate');
const { getTodayDateString } = require('./readingValidation');

const DEMO_USER = Object.freeze({
  name: 'Demo User',
  email: 'demo@sweety.app',
  password: 'demo1234',
});

const formatUtcDate = (date) => date.toISOString().slice(0, 10);

/**
 * Generates sample readings across today (current month) and the previous month.
 */
const buildSampleReadings = () => {
  const today = getTodayDateString();
  const [year, month, day] = today.split('-').map(Number);

  const prevMonthDay = (targetDay) =>
    formatUtcDate(new Date(Date.UTC(year, month - 2, targetDay)));
  const prevMonthLastDay = formatUtcDate(new Date(Date.UTC(year, month - 1, 0)));

  const readings = [
    // Today (3 of 4 slots so user can still test adding a 4th slot)
    { date: today, slot: 'MORNING', value: 96 },
    { date: today, slot: 'AFTER_BREAKFAST', value: 132 },
    { date: today, slot: 'AFTER_LUNCH', value: 145 },

    // Previous month entries
    { date: prevMonthDay(5), slot: 'MORNING', value: 102 },
    { date: prevMonthDay(5), slot: 'AFTER_DINNER', value: 158 },
    { date: prevMonthDay(15), slot: 'MORNING', value: 94 },
    { date: prevMonthDay(15), slot: 'AFTER_LUNCH', value: 138 },
    { date: prevMonthLastDay, slot: 'MORNING', value: 99 },
    { date: prevMonthLastDay, slot: 'AFTER_BREAKFAST', value: 128 },
  ];

  // Add an earlier current-month day whenever today is past the 1st of the month.
  if (day > 1) {
    const earlierInMonth = `${today.slice(0, 8)}01`;
    readings.push(
      { date: earlierInMonth, slot: 'MORNING', value: 92 },
      { date: earlierInMonth, slot: 'AFTER_DINNER', value: 126 }
    );
  }

  return readings;
};

/**
 * Idempotently creates the demo user and sample readings.
 */
const seed = async () => {
  await migrate();

  const passwordHash = await bcrypt.hash(DEMO_USER.password, 10);

  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password = EXCLUDED.password
     RETURNING id, email`,
    [DEMO_USER.name, DEMO_USER.email, passwordHash]
  );

  const demoUserId = rows[0].id;
  const sampleReadings = buildSampleReadings();

  for (const { date, slot, value } of sampleReadings) {
    await pool.query(
      `INSERT INTO readings (user_id, date, slot, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, date, slot) DO UPDATE
         SET value = EXCLUDED.value,
             updated_at = NOW()`,
      [demoUserId, date, slot, value]
    );
  }

  console.log(
    `Seeded demo user (${DEMO_USER.email}) with ${sampleReadings.length} readings.`
  );
};

if (require.main === module) {
  seed()
    .then(() => pool.end())
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = seed;
