const {
  app,
  request,
  initTestDb,
  resetTestDb,
  closeTestDb,
  createAuthenticatedUser,
  getRelativeDate,
} = require('./testHelper');

beforeAll(initTestDb);
beforeEach(resetTestDb);
afterAll(closeTestDb);

describe('Readings CRUD, Validation, and User Isolation', () => {
  const today = getRelativeDate(0);
  const yesterday = getRelativeDate(-1);
  const tomorrow = getRelativeDate(1);

  test('adds a valid reading and lists it for the authenticated user', async () => {
    const { authHeader } = await createAuthenticatedUser();

    const createRes = await request(app)
      .post('/api/readings')
      .set(authHeader)
      .send({ date: today, slot: 'MORNING', value: 110 });

    expect(createRes.status).toBe(201);
    expect(createRes.body.reading).toMatchObject({
      date: today,
      slot: 'MORNING',
      value: 110,
    });

    const listRes = await request(app).get('/api/readings').set(authHeader);
    expect(listRes.status).toBe(200);
    expect(listRes.body.readings).toHaveLength(1);
  });

  test.each([
    ['missing value', { date: today, slot: 'MORNING' }, 'Please enter a glucose value.'],
    ['empty value', { date: today, slot: 'MORNING', value: '' }, 'Please enter a glucose value.'],
    ['decimal value', { date: today, slot: 'MORNING', value: 110.5 }, 'Value must be between 40 and 600 mg/dl.'],
    ['value below 40', { date: today, slot: 'MORNING', value: 39 }, 'Value must be between 40 and 600 mg/dl.'],
    ['value above 600', { date: today, slot: 'MORNING', value: 601 }, 'Value must be between 40 and 600 mg/dl.'],
    ['invalid slot', { date: today, slot: 'SNACK', value: 110 }, 'Please select a valid time slot.'],
    ['future date', { date: tomorrow, slot: 'MORNING', value: 110 }, 'Date cannot be in the future.'],
  ])('rejects %s with 400 and expected message', async (_label, payload, expectedError) => {
    const { authHeader } = await createAuthenticatedUser();

    const res = await request(app).post('/api/readings').set(authHeader).send(payload);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(expectedError);
  });

  test('rejects duplicate slot on the same date and allows same slot on a different date', async () => {
    const { authHeader } = await createAuthenticatedUser();

    await request(app)
      .post('/api/readings')
      .set(authHeader)
      .send({ date: today, slot: 'MORNING', value: 105 });

    const dupRes = await request(app)
      .post('/api/readings')
      .set(authHeader)
      .send({ date: today, slot: 'MORNING', value: 112 });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error).toBe(
      'You already have an Morning (fasting) reading for this date.'
    );

    const otherDayRes = await request(app)
      .post('/api/readings')
      .set(authHeader)
      .send({ date: yesterday, slot: 'MORNING', value: 98 });

    expect(otherDayRes.status).toBe(201);
  });

  test('rejects a fifth reading on the same date', async () => {
    const { authHeader } = await createAuthenticatedUser();
    const slots = ['MORNING', 'AFTER_BREAKFAST', 'AFTER_LUNCH', 'AFTER_DINNER'];

    for (const slot of slots) {
      const res = await request(app)
        .post('/api/readings')
        .set(authHeader)
        .send({ date: today, slot, value: 110 });
      expect(res.status).toBe(201);
    }

    const fifthRes = await request(app)
      .post('/api/readings')
      .set(authHeader)
      .send({ date: today, slot: 'MORNING', value: 120 });

    expect(fifthRes.status).toBe(400);
    expect(fifthRes.body.error).toBe('You can add only 4 readings per day.');
  });

  test('allows different users to use the same date and slot, and isolates records', async () => {
    const userA = await createAuthenticatedUser({ email: 'a@example.com' });
    const userB = await createAuthenticatedUser({ email: 'b@example.com' });

    const resA = await request(app)
      .post('/api/readings')
      .set(userA.authHeader)
      .send({ date: today, slot: 'MORNING', value: 105 });
    const resB = await request(app)
      .post('/api/readings')
      .set(userB.authHeader)
      .send({ date: today, slot: 'MORNING', value: 130 });

    expect(resA.status).toBe(201);
    expect(resB.status).toBe(201);

    const idA = resA.body.reading.id;

    expect((await request(app).get(`/api/readings/${idA}`).set(userB.authHeader)).status).toBe(404);
    expect(
      (
        await request(app)
          .put(`/api/readings/${idA}`)
          .set(userB.authHeader)
          .send({ date: today, slot: 'MORNING', value: 150 })
      ).status
    ).toBe(404);
    expect(
      (
        await request(app)
          .patch(`/api/readings/${idA}`)
          .set(userB.authHeader)
          .send({ value: 150 })
      ).status
    ).toBe(404);
    expect((await request(app).delete(`/api/readings/${idA}`).set(userB.authHeader)).status).toBe(404);

    const verifyA = await request(app).get(`/api/readings/${idA}`).set(userA.authHeader);
    expect(verifyA.status).toBe(200);
    expect(verifyA.body.reading.value).toBe(105);
  });

  test('owner can edit and delete readings while invalid edits are rejected', async () => {
    const { authHeader } = await createAuthenticatedUser();
    const created = await request(app)
      .post('/api/readings')
      .set(authHeader)
      .send({ date: today, slot: 'MORNING', value: 110 });

    const id = created.body.reading.id;

    const badEdit = await request(app)
      .patch(`/api/readings/${id}`)
      .set(authHeader)
      .send({ value: 110.5 });
    expect(badEdit.status).toBe(400);
    expect(badEdit.body.error).toBe('Value must be between 40 and 600 mg/dl.');

    const goodEdit = await request(app)
      .put(`/api/readings/${id}`)
      .set(authHeader)
      .send({ date: today, slot: 'AFTER_LUNCH', value: 138 });
    expect(goodEdit.status).toBe(200);
    expect(goodEdit.body.reading).toMatchObject({ slot: 'AFTER_LUNCH', value: 138 });

    const delRes = await request(app).delete(`/api/readings/${id}`).set(authHeader);
    expect(delRes.status).toBe(200);
    expect((await request(app).get(`/api/readings/${id}`).set(authHeader)).status).toBe(404);
  });
});
