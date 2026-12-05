const { updateProfile, changePassword } = require('../services/authService');
const { success, error } = require('../utils/response');

/**
 * GET /api/users/profile
 */
const getProfile = (req, res) => {
  return success(res, { user: req.user }, 'Profile retrieved.');
};

/**
 * PUT /api/users/profile
 */
const updateProfileHandler = async (req, res, next) => {
  try {
    const { full_name, email } = req.body;
    const updated = await updateProfile(req.user.id, { fullName: full_name, email });
    return success(res, { user: updated }, 'Profile updated successfully.');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/change-password
 */
const changePasswordHandler = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    const result = await changePassword(req.user.id, {
      currentPassword: current_password,
      newPassword: new_password,
    });
    return success(res, {}, result.message);
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfileHandler, changePasswordHandler };
