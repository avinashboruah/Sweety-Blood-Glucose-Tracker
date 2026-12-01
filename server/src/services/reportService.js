const pool = require('../config/db');
const readingService = require('./readingService');
const { resolveReportRange } = require('../utils/reportDates');

/**
 * Aggregates summary statistics for a user within an inclusive date range.
 */
const getSummaryStats = async (userId, { start, end }) => {
  const { rows } = await pool.query(
    `SELECT
       MAX(value) AS highest,
       MIN(value) AS lowest,
       ROUND(AVG(value), 1) AS average,
       COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1 AND date BETWEEN $2 AND $3`,
    [userId, start, end]
  );

  const row = rows[0];
  if (row.count === 0) {
    return { highest: null, lowest: null, average: null, count: 0 };
  }

  return {
    highest: row.highest,
    lowest: row.lowest,
    average: Number(row.average),
    count: row.count,
  };
};

/**
 * Aggregates per-day glucose statistics in ascending calendar order for charts.
 */
const getDailyTrend = async (userId, { start, end }) => {
  const { rows } = await pool.query(
    `SELECT
       TO_CHAR(date, 'YYYY-MM-DD') AS date,
       MAX(value) AS highest,
       MIN(value) AS lowest,
       ROUND(AVG(value), 1) AS average,
       COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1 AND date BETWEEN $2 AND $3
     GROUP BY date
     ORDER BY date ASC`,
    [userId, start, end]
  );

  return rows.map((row) => ({
    date: row.date,
    highest: row.highest,
    lowest: row.lowest,
    average: Number(row.average),
    count: row.count,
  }));
};

/**
 * Builds a daily, month-to-date, or previous-month report for the user.
 */
const getReport = async (userId, type, rawDate) => {
  const dateRange = resolveReportRange(type, rawDate);
  const summary = await getSummaryStats(userId, dateRange);

  if (type === 'daily') {
    const readings = await readingService.listReadings(userId, {
      date: dateRange.start,
    });
    return { dateRange, ...summary, readings };
  }

  const trend =
    summary.count === 0 ? [] : await getDailyTrend(userId, dateRange);

  return { dateRange, ...summary, trend };
};

module.exports = {
  getReport,
};
