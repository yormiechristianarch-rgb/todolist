const { getDashboardStats } = require('../services/todoService');
const { success } = require('../utils/response');

/**
 * GET /api/dashboard/stats
 */
const stats = async (req, res, next) => {
  try {
    const data = await getDashboardStats(req.user.id);
    return success(res, data, 'Dashboard statistics retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { stats };
