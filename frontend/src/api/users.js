import apiClient from './client';

export const usersAPI = {
  getUsers: async (params) => {
    const { data } = await apiClient.get('/users', { params });
    return data;
  },
  getUser: async (userId) => {
    const { data } = await apiClient.get(`/users/${userId}`);
    return data;
  },
  updateMe: async (userData) => {
    const { data } = await apiClient.patch('/users/me', userData);
    return data;
  },
  getMyStats: async () => {
    const { data } = await apiClient.get('/users/me/stats');
    return data;
  }
};
