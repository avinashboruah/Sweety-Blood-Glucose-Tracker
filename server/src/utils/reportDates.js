const {
  getTodayDateString,
  validateCalendarDate,
} = require('./readingValidation');

const formatUtcDate = (date) => date.toISOString().slice(0, 10);

const RANGE_RESOLVERS = Object.freeze({
  daily: (date) => ({ start: date, end: date }),
  'month-to-date': (date) => ({ start: `${date.slice(0, 8)}01`, end: date }),
  monthly: (date) => {
    const [year, month] = date.split('-').map(Number);
    return {
      start: formatUtcDate(new Date(Date.UTC(year, month - 2, 1))),
      end: formatUtcDate(new Date(Date.UTC(year, month - 1, 0))),
    };
  },
});

/**
 * Resolves inclusive YYYY-MM-DD start/end boundaries for a report type.
 */
const resolveReportRange = (type, rawDate) => {
  const resolver = RANGE_RESOLVERS[type];
  if (!resolver) {
    throw new Error(`Unsupported report type: ${type}`);
  }

  const selectedDate =
    rawDate !== undefined && rawDate !== ''
      ? validateCalendarDate(rawDate)
      : getTodayDateString();

  return resolver(selectedDate);
};

module.exports = {
  resolveReportRange,
};
