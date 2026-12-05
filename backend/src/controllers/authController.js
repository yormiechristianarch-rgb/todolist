const { registerUser, loginUser } = require('../services/authService');
const { generateToken, setCookieToken, clearCookieToken } = require('../utils/jwt');
const { success, created, error } = require('../utils/response');

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { full_name, email, password } = req.body;
    const user = await registerUser({ fullName: full_name, email, password });
    const token = generateToken(user.id);
    setCookieToken(res, token);
    return created(res, { user, token }, 'Account created successfully.');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await loginUser({ email, password });
    const token = generateToken(user.id);
    setCookieToken(res, token);
    return success(res, { user, token }, 'Logged in successfully.');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/logout
 */
const logout = (req, res) => {
  clearCookieToken(res);
  return success(res, {}, 'Logged out successfully.');
};

/**
 * GET /api/auth/me
 */
const me = (req, res) => {
  return success(res, { user: req.user }, 'User data retrieved.');
};

module.exports = { register, login, logout, me };
