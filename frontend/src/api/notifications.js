import apiClient from './client';

export const notificationsAPI = {
  getNotifications: async (skip = 0, limit = 20) => {
    const { data } = await apiClient.get('/notifications', { params: { skip, limit } });
    return data;
  },
  getUnreadCount: async () => {
    const { data } = await apiClient.get('/notifications/count');
    return data; // { unread: count }
  },
  markRead: async (notificationId) => {
    const { data } = await apiClient.patch(`/notifications/${notificationId}/read`);
    return data;
  },
  markAllRead: async () => {
    const { data } = await apiClient.patch('/notifications/read-all');
    return data;
  }
};
