import apiClient from './client';

export const matchesAPI = {
  getMatches: async () => {
    const { data } = await apiClient.get('/matches');
    return data; // { matches: [...] }
  },
  refreshMatches: async () => {
    const { data } = await apiClient.post('/matches/refresh');
    return data;
  },
  getMatchScore: async (userId) => {
    const { data } = await apiClient.get(`/matches/score/${userId}`);
    return data;
  }
};
