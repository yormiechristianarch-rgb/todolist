const router = require('express').Router();
const { body, param, query } = require('express-validator');
const todoController = require('../controllers/todoController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const createValidation = [
  body('title').trim().notEmpty().withMessage('Task title is required.')
    .isLength({ max: 255 }).withMessage('Title must be 255 characters or fewer.'),
  body('description').optional({ nullable: true }).isString(),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high.'),
  body('due_date').optional({ nullable: true }).isISO8601().withMessage('Due date must be a valid date.'),
];

const updateValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid task ID.'),
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty.')
    .isLength({ max: 255 }).withMessage('Title must be 255 characters or fewer.'),
  body('description').optional({ nullable: true }).isString(),
  body('status').optional().isIn(['pending', 'completed']).withMessage('Status must be pending or completed.'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority.'),
  body('due_date').optional({ nullable: true }).isISO8601().withMessage('Due date must be a valid date.'),
];

const statusValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid task ID.'),
  body('status').isIn(['pending', 'completed']).withMessage('Status must be pending or completed.'),
];

// All todo routes require authentication
router.use(authenticate);

router.get('/', todoController.getAll);
router.get('/:id', [param('id').isInt({ min: 1 })], validate, todoController.getOne);
router.post('/', createValidation, validate, todoController.create);
router.put('/:id', updateValidation, validate, todoController.update);
router.patch('/:id/status', statusValidation, validate, todoController.updateStatus);
router.delete('/:id', [param('id').isInt({ min: 1 })], validate, todoController.remove);

module.exports = router;
