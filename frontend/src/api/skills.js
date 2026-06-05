import apiClient from './client';

export const skillsAPI = {
  getAllSkills: async () => {
    const { data } = await apiClient.get('/skills');
    return data;
  },
  addTeachSkill: async (skillId, proficiencyLevel = 'intermediate') => {
    const { data } = await apiClient.post(`/users/me/teach-skills`, { skills: [{ skill_id: skillId, proficiency: proficiencyLevel }] });
    return data;
  },
  removeTeachSkill: async (skillId) => {
    const { data } = await apiClient.delete(`/users/me/teach-skills/${skillId}`);
    return data;
  },
  addLearnSkill: async (skillId) => {
    const { data } = await apiClient.post(`/users/me/learn-skills`, { skills: [{ skill_id: skillId }] });
    return data;
  },
  removeLearnSkill: async (skillId) => {
    const { data } = await apiClient.delete(`/users/me/learn-skills/${skillId}`);
    return data;
  },
  setAvailability: async (slots) => {
    const mappedSlots = slots.map(s => ({
      day: s.day_of_week || s.day,
      slot: s.start_time || s.slot
    }));
    const { data } = await apiClient.post('/users/me/availability', { slots: mappedSlots });
    return data;
  }
};
