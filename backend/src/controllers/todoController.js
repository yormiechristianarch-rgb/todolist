const todoService = require('../services/todoService');
const { success, created, error } = require('../utils/response');

/**
 * GET /api/todos
 */
const getAll = async (req, res, next) => {
  try {
    const { status, priority, search, sort } = req.query;
    const todos = await todoService.getTodos(req.user.id, { status, priority, search, sort });
    return success(res, { todos }, 'Tasks retrieved.');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/todos/:id
 */
const getOne = async (req, res, next) => {
  try {
    const todo = await todoService.getTodoById(req.params.id, req.user.id);
    return success(res, { todo }, 'Task retrieved.');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/todos
 */
const create = async (req, res, next) => {
  try {
    const { title, description, priority, due_date } = req.body;
    const todo = await todoService.createTodo(req.user.id, {
      title,
      description,
      priority,
      dueDate: due_date,
    });
    return created(res, { todo }, 'Task created successfully.');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/todos/:id
 */
const update = async (req, res, next) => {
  try {
    const { title, description, status, priority, due_date } = req.body;
    const todo = await todoService.updateTodo(req.params.id, req.user.id, {
      title,
      description,
      status,
      priority,
      dueDate: due_date,
    });
    return success(res, { todo }, 'Task updated successfully.');
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/todos/:id/status
 */
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const todo = await todoService.updateTodoStatus(req.params.id, req.user.id, status);
    return success(res, { todo }, `Task marked as ${status}.`);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/todos/:id
 */
const remove = async (req, res, next) => {
  try {
    const result = await todoService.deleteTodo(req.params.id, req.user.id);
    return success(res, {}, result.message);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getOne, create, update, updateStatus, remove };
