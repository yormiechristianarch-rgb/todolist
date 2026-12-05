const bcrypt = require('bcryptjs');
const { query } = require('../config/database');

const SALT_ROUNDS = 12;

/**
 * Register a new user.
 */
const registerUser = async ({ fullName, email, password }) => {
  // Check for existing email
  const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
  if (existing.rows.length > 0) {
    const err = new Error('An account with this email already exists.');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await query(
    `INSERT INTO users (full_name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, full_name, email, created_at`,
    [fullName.trim(), email.toLowerCase().trim(), passwordHash]
  );

  return result.rows[0];
};

/**
 * Authenticate a user and return their record.
 */
const loginUser = async ({ email, password }) => {
  const result = await query(
    'SELECT id, full_name, email, password_hash, created_at FROM users WHERE email = $1',
    [email.toLowerCase()]
  );

  if (result.rows.length === 0) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  const user = result.rows[0];
  const isMatch = await bcrypt.compare(password, user.password_hash);

  if (!isMatch) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  // Don't return the hash
  const { password_hash, ...safeUser } = user;
  return safeUser;
};

/**
 * Update user profile.
 */
const updateProfile = async (userId, { fullName, email }) => {
  // Check email isn't taken by another user
  if (email) {
    const existing = await query(
      'SELECT id FROM users WHERE email = $1 AND id != $2',
      [email.toLowerCase(), userId]
    );
    if (existing.rows.length > 0) {
      const err = new Error('Email is already in use by another account.');
      err.status = 409;
      throw err;
    }
  }

  const result = await query(
    `UPDATE users
     SET full_name = COALESCE($1, full_name),
         email = COALESCE($2, email)
     WHERE id = $3
     RETURNING id, full_name, email, created_at, updated_at`,
    [fullName ? fullName.trim() : null, email ? email.toLowerCase().trim() : null, userId]
  );

  return result.rows[0];
};

/**
 * Change a user's password.
 */
const changePassword = async (userId, { currentPassword, newPassword }) => {
  const result = await query(
    'SELECT password_hash FROM users WHERE id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    const err = new Error('User not found.');
    err.status = 404;
    throw err;
  }

  const isMatch = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
  if (!isMatch) {
    const err = new Error('Current password is incorrect.');
    err.status = 400;
    throw err;
  }

  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, userId]);

  return { message: 'Password updated successfully.' };
};

module.exports = { registerUser, loginUser, updateProfile, changePassword };
