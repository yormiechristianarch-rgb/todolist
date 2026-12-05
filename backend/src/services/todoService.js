const { query } = require('../config/database');

/**
 * Get all todos for a user with optional filtering/sorting/search.
 */
const getTodos = async (userId, { status, priority, search, sort = 'newest' }) => {
  let sql = `
    SELECT id, user_id, title, description, status, priority, due_date, created_at, updated_at
    FROM todos
    WHERE user_id = $1
  `;
  const params = [userId];
  let paramIdx = 2;

  if (status) {
    sql += ` AND status = $${paramIdx++}`;
    params.push(status);
  }

  if (priority) {
    sql += ` AND priority = $${paramIdx++}`;
    params.push(priority);
  }

  if (search) {
    sql += ` AND title ILIKE $${paramIdx++}`;
    params.push(`%${search}%`);
  }

  switch (sort) {
    case 'oldest':
      sql += ' ORDER BY created_at ASC';
      break;
    case 'due_date':
      sql += ' ORDER BY due_date ASC NULLS LAST';
      break;
    case 'newest':
    default:
      sql += ' ORDER BY created_at DESC';
      break;
  }

  const result = await query(sql, params);
  return result.rows;
};

/**
 * Get a single todo (must belong to user).
 */
const getTodoById = async (todoId, userId) => {
  const result = await query(
    `SELECT id, user_id, title, description, status, priority, due_date, created_at, updated_at
     FROM todos
     WHERE id = $1 AND user_id = $2`,
    [todoId, userId]
  );

  if (result.rows.length === 0) {
    const err = new Error('Task not found.');
    err.status = 404;
    throw err;
  }

  return result.rows[0];
};

/**
 * Create a new todo.
 */
const createTodo = async (userId, { title, description, priority, dueDate }) => {
  const result = await query(
    `INSERT INTO todos (user_id, title, description, priority, due_date)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, user_id, title, description, status, priority, due_date, created_at, updated_at`,
    [userId, title.trim(), description ? description.trim() : null, priority || 'medium', dueDate || null]
  );

  return result.rows[0];
};

/**
 * Update an existing todo (must belong to user).
 */
const updateTodo = async (todoId, userId, { title, description, status, priority, dueDate }) => {
  // Verify ownership first
  const existing = await getTodoById(todoId, userId);

  const result = await query(
    `UPDATE todos
     SET title       = COALESCE($1, title),
         description = COALESCE($2, description),
         status      = COALESCE($3, status),
         priority    = COALESCE($4, priority),
         due_date    = COALESCE($5, due_date)
     WHERE id = $6 AND user_id = $7
     RETURNING id, user_id, title, description, status, priority, due_date, created_at, updated_at`,
    [
      title ? title.trim() : null,
      description !== undefined ? (description ? description.trim() : null) : null,
      status || null,
      priority || null,
      dueDate !== undefined ? (dueDate || null) : null,
      todoId,
      userId,
    ]
  );

  return result.rows[0];
};

/**
 * Update only the status of a todo.
 */
const updateTodoStatus = async (todoId, userId, status) => {
  await getTodoById(todoId, userId); // ownership check

  const result = await query(
    `UPDATE todos SET status = $1 WHERE id = $2 AND user_id = $3
     RETURNING id, user_id, title, description, status, priority, due_date, created_at, updated_at`,
    [status, todoId, userId]
  );

  return result.rows[0];
};

/**
 * Delete a todo (must belong to user).
 */
const deleteTodo = async (todoId, userId) => {
  await getTodoById(todoId, userId); // ownership check

  await query('DELETE FROM todos WHERE id = $1 AND user_id = $2', [todoId, userId]);
  return { message: 'Task deleted successfully.' };
};

/**
 * Get dashboard statistics for a user.
 */
const getDashboardStats = async (userId) => {
  const now = new Date().toISOString();

  const result = await query(
    `SELECT
       COUNT(*)                                                              AS total,
       COUNT(*) FILTER (WHERE status = 'completed')                         AS completed,
       COUNT(*) FILTER (WHERE status = 'pending')                           AS pending,
       COUNT(*) FILTER (WHERE status = 'pending' AND due_date < $2)         AS overdue,
       COUNT(*) FILTER (WHERE priority = 'high' AND status = 'pending')     AS high_priority,
       COUNT(*) FILTER (WHERE due_date >= $2 AND due_date < $3 AND status = 'pending') AS due_this_week
     FROM todos
     WHERE user_id = $1`,
    [
      userId,
      now,
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    ]
  );

  const stats = result.rows[0];

  // Recent tasks (last 5)
  const recentResult = await query(
    `SELECT id, title, status, priority, due_date, created_at
     FROM todos WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5`,
    [userId]
  );

  // Upcoming tasks (next 7 days, pending)
  const upcomingResult = await query(
    `SELECT id, title, status, priority, due_date
     FROM todos
     WHERE user_id = $1
       AND status = 'pending'
       AND due_date >= $2
       AND due_date < $3
     ORDER BY due_date ASC LIMIT 5`,
    [userId, now, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()]
  );

  return {
    total: parseInt(stats.total, 10),
    completed: parseInt(stats.completed, 10),
    pending: parseInt(stats.pending, 10),
    overdue: parseInt(stats.overdue, 10),
    highPriority: parseInt(stats.high_priority, 10),
    dueThisWeek: parseInt(stats.due_this_week, 10),
    completionRate:
      parseInt(stats.total, 10) > 0
        ? Math.round((parseInt(stats.completed, 10) / parseInt(stats.total, 10)) * 100)
        : 0,
    recentTasks: recentResult.rows,
    upcomingTasks: upcomingResult.rows,
  };
};

module.exports = {
  getTodos,
  getTodoById,
  createTodo,
  updateTodo,
  updateTodoStatus,
  deleteTodo,
  getDashboardStats,
};
