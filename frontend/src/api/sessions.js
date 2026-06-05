import apiClient from './client';

export const sessionsAPI = {
  getSessions: async (role) => {
    // role: 'teacher' or 'learner' (optional)
    const params = role ? { role } : {};
    const { data } = await apiClient.get('/sessions', { params });
    return data;
  },
  getSession: async (sessionId) => {
    const { data } = await apiClient.get(`/sessions/${sessionId}`);
    return data;
  },
  scheduleSession: async (sessionData) => {
    // sessionData: { teacher_id, learner_id, skill_id, scheduled_at, mode, meeting_link, notes }
    const { data } = await apiClient.post('/sessions', sessionData);
    return data;
  },
  updateSession: async (sessionId, sessionData) => {
    const { data } = await apiClient.patch(`/sessions/${sessionId}`, sessionData);
    return data;
  },
  completeSession: async (sessionId) => {
    const { data } = await apiClient.patch(`/sessions/${sessionId}/complete`);
    return data;
  },
  cancelSession: async (sessionId) => {
    const { data } = await apiClient.patch(`/sessions/${sessionId}/cancel`);
    return data;
  }
};
