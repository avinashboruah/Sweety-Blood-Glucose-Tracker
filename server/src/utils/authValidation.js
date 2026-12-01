const AppError = require('./AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getTrimmedString = (value) => (typeof value === 'string' ? value.trim() : '');

/**
 * Validates and normalizes email and password fields shared by register and login.
 */
const validateCredentials = (body = {}) => {
  const email = getTrimmedString(body?.email).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !password.trim()) {
    throw new AppError(400, 'Email and password are required.');
  }

  return { email, password };
};

/**
 * Validates registration payload fields.
 */
const validateRegisterInput = (body = {}) => {
  const name = getTrimmedString(body?.name);
  if (!name) {
    throw new AppError(400, 'Name, email, and password are required.');
  }

  const { email, password } = validateCredentials(body);
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError(400, 'Please enter a valid email address.');
  }

  return { name, email, password };
};

module.exports = {
  validateCredentials,
  validateRegisterInput,
};
