const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const AppError = require('../utils/AppError');
const { validateCredentials, validateRegisterInput } = require('../utils/authValidation');

const SALT_ROUNDS = 10;
const SAFE_USER_COLUMNS = 'id, name, email, created_at';

/**
 * Registers a new user with a bcrypt-hashed password.
 */
const registerUser = async (payload) => {
  const { name, email, password } = validateRegisterInput(payload);

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rowCount > 0) {
    throw new AppError(409, 'Email is already registered.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     RETURNING ${SAFE_USER_COLUMNS}`,
    [name, email, passwordHash]
  );

  return rows[0];
};

/**
 * Authenticates a user and returns a signed JWT with safe user details.
 */
const loginUser = async (payload) => {
  const { email, password } = validateCredentials(payload);

  const { rows } = await pool.query(
    `SELECT ${SAFE_USER_COLUMNS}, password FROM users WHERE email = $1`,
    [email]
  );

  const user = rows[0];
  const isPasswordValid = user ? await bcrypt.compare(password, user.password) : false;

  if (!user || !isPasswordValid) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

  const { password: _omitted, ...safeUser } = user;
  return { token, user: safeUser };
};

/**
 * Fetches safe profile details for the authenticated user.
 */
const getCurrentUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE id = $1`,
    [userId]
  );

  const user = rows[0];
  if (!user) {
    throw new AppError(401, 'Authentication required.');
  }

  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
};
