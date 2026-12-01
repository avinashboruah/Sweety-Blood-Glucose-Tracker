const { resolveReportRange } = require('../src/utils/reportDates');
const {
  app,
  request,
  initTestDb,
  resetTestDb,
  closeTestDb,
  createAuthenticatedUser,
} = require('./testHelper');

beforeAll(initTestDb);
beforeEach(resetTestDb);
afterAll(closeTestDb);

describe('Reports API and Calendar Boundaries', () => {
  test.each([
    ['daily', '2026-10-15', '2026-10-15', '2026-10-15'],
    ['month-to-date', '2026-10-15', '2026-10-01', '2026-10-15'],
    ['monthly', '2026-10-15', '2026-09-01', '2026-09-30'],
    ['monthly', '2026-01-10', '2025-12-01', '2025-12-31'],
    ['monthly', '2024-03-05', '2024-02-01', '2024-02-29'],
    ['monthly', '2026-03-05', '2026-02-01', '2026-02-28'],
  ])('computes %s date range for %s accurately', (type, refDate, start, end) => {
    expect(resolveReportRange(type, refDate)).toEqual({ start, end });
  });

  test('computes daily, month-to-date, and previous-month reports with 1-decimal rounding and user isolation', async () => {
    const userA = await createAuthenticatedUser({ email: 'alpha@example.com' });
    const userB = await createAuthenticatedUser({ email: 'beta@example.com' });

    const add = (authHeader, date, slot, value) =>
      request(app).post('/api/readings').set(authHeader).send({ date, slot, value });

    // Previous month (September 2026) inclusive boundaries
    await add(userA.authHeader, '2026-09-01', 'MORNING', 100);
    await add(userA.authHeader, '2026-09-30', 'AFTER_DINNER', 201);

    // October 2026 MTD up to Oct 15 + one later reading on Oct 20 that must be excluded
    await add(userA.authHeader, '2026-10-01', 'MORNING', 95);
    await add(userA.authHeader, '2026-10-15', 'AFTER_DINNER', 180);
    await add(userA.authHeader, '2026-10-15', 'MORNING', 110);
    await add(userA.authHeader, '2026-10-15', 'AFTER_LUNCH', 140);
    await add(userA.authHeader, '2026-10-20', 'MORNING', 350);

    // User B outlier on Oct 15 must never affect User A
    await add(userB.authHeader, '2026-10-15', 'MORNING', 550);

    const dailyRes = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set(userA.authHeader);
    expect(dailyRes.status).toBe(200);
    expect(dailyRes.body).toMatchObject({
      dateRange: { start: '2026-10-15', end: '2026-10-15' },
      highest: 180,
      lowest: 110,
      average: 143.3,
      count: 3,
    });
    expect(dailyRes.body.readings.map((r) => ({ slot: r.slot, value: r.value }))).toEqual([
      { slot: 'MORNING', value: 110 },
      { slot: 'AFTER_LUNCH', value: 140 },
      { slot: 'AFTER_DINNER', value: 180 },
    ]);

    const mtdRes = await request(app)
      .get('/api/reports/month-to-date?date=2026-10-15')
      .set(userA.authHeader);
    expect(mtdRes.status).toBe(200);
    expect(mtdRes.body).toEqual({
      dateRange: { start: '2026-10-01', end: '2026-10-15' },
      highest: 180,
      lowest: 95,
      average: 131.3,
      count: 4,
      trend: [
        { date: '2026-10-01', highest: 95, lowest: 95, average: 95, count: 1 },
        { date: '2026-10-15', highest: 180, lowest: 110, average: 143.3, count: 3 },
      ],
    });

    const monthlyRes = await request(app)
      .get('/api/reports/monthly?date=2026-10-15')
      .set(userA.authHeader);
    expect(monthlyRes.status).toBe(200);
    expect(monthlyRes.body).toEqual({
      dateRange: { start: '2026-09-01', end: '2026-09-30' },
      highest: 201,
      lowest: 100,
      average: 150.5,
      count: 2,
      trend: [
        { date: '2026-09-01', highest: 100, lowest: 100, average: 100, count: 1 },
        { date: '2026-09-30', highest: 201, lowest: 201, average: 201, count: 1 },
      ],
    });

    const userBMonthly = await request(app)
      .get('/api/reports/monthly?date=2026-10-15')
      .set(userB.authHeader);
    expect(userBMonthly.status).toBe(200);
    expect(userBMonthly.body).toEqual({
      dateRange: { start: '2026-09-01', end: '2026-09-30' },
      highest: null,
      lowest: null,
      average: null,
      count: 0,
      trend: [],
    });
  });

  test('returns empty state with count 0 and null stats for dates with no readings', async () => {
    const { authHeader } = await createAuthenticatedUser();

    const emptyDaily = await request(app)
      .get('/api/reports/daily?date=2026-08-01')
      .set(authHeader);

    expect(emptyDaily.status).toBe(200);
    expect(emptyDaily.body).toEqual({
      dateRange: { start: '2026-08-01', end: '2026-08-01' },
      highest: null,
      lowest: null,
      average: null,
      count: 0,
      readings: [],
    });
  });
});
