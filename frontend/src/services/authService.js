import api from './api';

export const register = async (data) => {
  const res = await api.post('/api/auth/register', data);
  if (res.data.data?.token) localStorage.setItem('token', res.data.data.token);
  return res.data;
};

export const login = async (data) => {
  const res = await api.post('/api/auth/login', data);
  if (res.data.data?.token) localStorage.setItem('token', res.data.data.token);
  return res.data;
};

export const logout = async () => {
  await api.post('/api/auth/logout');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getMe = async () => {
  const res = await api.get('/api/auth/me');
  return res.data;
};
