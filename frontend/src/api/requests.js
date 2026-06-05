import apiClient from './client';

export const requestsAPI = {
  getRequests: async (status) => {
    // status can be 'pending', 'accepted', 'rejected'
    const params = status ? { status } : {};
    const { data } = await apiClient.get('/requests', { params });
    return data;
  },
  getIncoming: async () => {
    const { data } = await apiClient.get('/requests/incoming');
    return data;
  },
  getOutgoing: async () => {
    const { data } = await apiClient.get('/requests/outgoing');
    return data;
  },
  sendRequest: async (requestData) => {
    // requestData: { receiver_id, skill_id, message }
    const { data } = await apiClient.post('/requests', requestData);
    return data;
  },
  acceptRequest: async (requestId) => {
    const { data } = await apiClient.patch(`/requests/${requestId}/accept`);
    return data;
  },
  rejectRequest: async (requestId) => {
    const { data } = await apiClient.patch(`/requests/${requestId}/reject`);
    return data;
  },
  withdrawRequest: async (requestId) => {
    const { data } = await apiClient.delete(`/requests/${requestId}`);
    return data;
  }
};
