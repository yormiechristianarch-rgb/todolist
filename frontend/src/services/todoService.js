import api from './api';

export const getTodos = async (params = {}) => {
  const res = await api.get('/api/todos', { params });
  return res.data;
};

export const getTodoById = async (id) => {
  const res = await api.get(`/api/todos/${id}`);
  return res.data;
};

export const createTodo = async (data) => {
  const res = await api.post('/api/todos', data);
  return res.data;
};

export const updateTodo = async (id, data) => {
  const res = await api.put(`/api/todos/${id}`, data);
  return res.data;
};

export const updateTodoStatus = async (id, status) => {
  const res = await api.patch(`/api/todos/${id}/status`, { status });
  return res.data;
};

export const deleteTodo = async (id) => {
  const res = await api.delete(`/api/todos/${id}`);
  return res.data;
};

export const getDashboardStats = async () => {
  const res = await api.get('/api/dashboard/stats');
  return res.data;
};
