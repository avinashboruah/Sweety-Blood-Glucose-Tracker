const jwt = require('jsonwebtoken');
const {
  app,
  pool,
  request,
  initTestDb,
  resetTestDb,
  closeTestDb,
  createAuthenticatedUser,
} = require('./testHelper');

beforeAll(initTestDb);
beforeEach(resetTestDb);
afterAll(closeTestDb);

describe('Authentication API', () => {
  test('registers a user with a bcrypt-hashed password and omits password from response', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'Alice@Example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: 'Alice',
      email: 'alice@example.com',
    });
    expect(res.body.user.password).toBeUndefined();

    const { rows } = await pool.query('SELECT password FROM users WHERE email = $1', [
      'alice@example.com',
    ]);
    expect(rows[0].password).toMatch(/^\$2[aby]\$/);
    expect(rows[0].password).not.toBe('password123');
  });

  test.each([
    ['missing name', { email: 'a@b.com', password: 'secret' }],
    ['missing email', { name: 'Alice', password: 'secret' }],
    ['missing password', { name: 'Alice', email: 'a@b.com' }],
    ['invalid email format', { name: 'Alice', email: 'not-an-email', password: 'secret' }],
  ])('rejects registration with %s', async (_label, payload) => {
    const res = await request(app).post('/api/auth/register').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  test('rejects duplicate email registration', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Alice Clone',
      email: 'ALICE@example.com',
      password: 'password123',
    });

    expect(dup.status).toBe(409);
  });

  test('logs in with valid credentials and returns JWT', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects wrong password and unknown email with identical 401 message', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    const wrongPw = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'wrong-password',
    });
    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'wrong-password',
    });

    expect(wrongPw.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPw.body.error).toBe(unknownEmail.body.error);
  });

  test('returns current user on GET /api/auth/me with valid token and rejects missing/invalid JWTs', async () => {
    const { authHeader } = await createAuthenticatedUser({ email: 'me@example.com' });

    const validRes = await request(app).get('/api/auth/me').set(authHeader);
    expect(validRes.status).toBe(200);
    expect(validRes.body.user.email).toBe('me@example.com');

    const expiredToken = jwt.sign({ userId: 1 }, process.env.JWT_SECRET, { expiresIn: '-1s' });

    for (const headers of [
      {},
      { Authorization: 'Bearer invalid.jwt.token' },
      { Authorization: `Bearer ${expiredToken}` },
    ]) {
      const res = await request(app).get('/api/auth/me').set(headers);
      expect(res.status).toBe(401);
    }

    const unauthReadings = await request(app).get('/api/readings');
    expect(unauthReadings.status).toBe(401);
  });
});
