require('dotenv').config();
const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');
const migrate = require('../src/config/migrate');

if (process.env.NODE_ENV !== 'test') {
  throw new Error('Test helper must only run when NODE_ENV=test.');
}

const initTestDb = async () => {
  await migrate();
};

const resetTestDb = async () => {
  await pool.query('TRUNCATE users RESTART IDENTITY CASCADE');
};

const closeTestDb = async () => {
  await pool.end();
};

/**
 * Registers and logs in a user, returning `{ user, token, authHeader }`.
 */
const createAuthenticatedUser = async ({
  name = 'Test User',
  email = 'user@example.com',
  password = 'password123',
} = {}) => {
  await request(app).post('/api/auth/register').send({ name, email, password });
  const loginRes = await request(app).post('/api/auth/login').send({ email, password });
  return {
    user: loginRes.body.user,
    token: loginRes.body.token,
    authHeader: { Authorization: `Bearer ${loginRes.body.token}` },
  };
};

/**
 * Computes a local calendar YYYY-MM-DD shifted by `offsetDays` from today.
 */
const getRelativeDate = (offsetDays = 0) => {
  const now = new Date();
  const shifted = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
  const year = shifted.getFullYear();
  const month = String(shifted.getMonth() + 1).padStart(2, '0');
  const day = String(shifted.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

module.exports = {
  app,
  pool,
  request,
  initTestDb,
  resetTestDb,
  closeTestDb,
  createAuthenticatedUser,
  getRelativeDate,
};
