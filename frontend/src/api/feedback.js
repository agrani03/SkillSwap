import apiClient from './client';

export const feedbackAPI = {
  submitFeedback: async (feedbackData) => {
    // feedbackData: { session_id, reviewee_id, rating, comment, tags }
    const { data } = await apiClient.post('/feedback', feedbackData);
    return data;
  },
  getSessionFeedback: async (sessionId) => {
    const { data } = await apiClient.get(`/feedback/session/${sessionId}`);
    return data;
  },
  getUserFeedback: async (userId) => {
    const { data } = await apiClient.get(`/feedback/user/${userId}`);
    return data;
  }
};
