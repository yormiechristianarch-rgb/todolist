const router = require('express').Router();
const { body } = require('express-validator');
const { getProfile, updateProfileHandler, changePasswordHandler } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const profileValidation = [
  body('full_name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 150 }).withMessage('Full name must be 2–150 characters.'),
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Please provide a valid email address.')
    .normalizeEmail(),
];

const passwordValidation = [
  body('current_password').notEmpty().withMessage('Current password is required.'),
  body('new_password')
    .notEmpty().withMessage('New password is required.')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter.')
    .matches(/[0-9]/).withMessage('Password must contain at least one number.'),
  body('confirm_new_password')
    .notEmpty().withMessage('Please confirm your new password.')
    .custom((value, { req }) => {
      if (value !== req.body.new_password) throw new Error('Passwords do not match.');
      return true;
    }),
];

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, profileValidation, validate, updateProfileHandler);
router.put('/change-password', authenticate, passwordValidation, validate, changePasswordHandler);

module.exports = router;
