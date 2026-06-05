import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usersAPI } from '../api/users';
import { sessionsAPI } from '../api/sessions';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { Calendar, Clock, MapPin, Video } from 'lucide-react';

const ScheduleSession = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [targetUser, setTargetUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    skill_id: '',
    role: 'learner', // Am I learning or teaching?
    date: '',
    time: '',
    mode: 'online',
    meeting_link: '',
    notes: ''
  });

  useEffect(() => {
    const fetchTarget = async () => {
      try {
        const data = await usersAPI.getUser(userId);
        setTargetUser(data);
        // Default to learning from their first teach skill if available
        if (data.teach_skills?.length > 0) {
          setFormData(prev => ({ ...prev, skill_id: data.teach_skills[0].id.toString() }));
        }
      } catch (err) {
        toast?.error("Failed to load user");
        navigate('/matches');
      } finally {
        setLoading(false);
      }
    };
    fetchTarget();
  }, [userId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Combine date and time
      const scheduled_at = new Date(`${formData.date}T${formData.time}:00`).toISOString();

      const sessionData = {
        teacher_id: formData.role === 'learner' ? parseInt(userId) : currentUser.id,
        learner_id: formData.role === 'learner' ? currentUser.id : parseInt(userId),
        skill_id: parseInt(formData.skill_id),
        scheduled_at,
        mode: formData.mode,
        meeting_link: formData.meeting_link,
        notes: formData.notes
      };

      await sessionsAPI.scheduleSession(sessionData);
      toast?.success("Session scheduled successfully!");
      navigate('/sessions');
    } catch (err) {
      toast?.error(err.response?.data?.detail || "Failed to schedule session");
      setSubmitting(false);
    }
  };

  if (loading) return <div className="animate-pulse max-w-2xl mx-auto h-96 bg-slate-200 rounded-3xl"></div>;

  // Determine available skills to select from based on role
  const availableSkills = formData.role === 'learner' 
    ? targetUser.teach_skills 
    : targetUser.learn_skills;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Schedule Session</h1>
        <p className="text-slate-500">Plan a learning session with <span className="font-semibold text-slate-700">{targetUser.name}</span></p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">I want to...</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({...formData, role: 'learner', skill_id: targetUser.teach_skills[0]?.id || ''})}
                className={`py-3 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${formData.role === 'learner' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                Learn from them
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, role: 'teacher', skill_id: targetUser.learn_skills[0]?.id || ''})}
                className={`py-3 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${formData.role === 'teacher' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                Teach them
              </button>
            </div>
          </div>

          {/* Skill Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Subject / Skill</label>
            <select 
              required
              value={formData.skill_id}
              onChange={(e) => setFormData({...formData, skill_id: e.target.value})}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50"
            >
              <option value="" disabled>Select a skill</option>
              {availableSkills?.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {availableSkills?.length === 0 && (
              <p className="text-red-500 text-xs mt-1">This user has no skills listed for this role.</p>
            )}
          </div>

          {/* Date and Time */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5"><Calendar className="w-4 h-4"/> Date</label>
              <input 
                type="date" required
                value={formData.date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5"><Clock className="w-4 h-4"/> Time</label>
              <input 
                type="time" required
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50"
              />
            </div>
          </div>

          {/* Mode */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Location Mode</label>
            <div className="grid grid-cols-2 gap-4 mb-3">
              <button
                type="button"
                onClick={() => setFormData({...formData, mode: 'online'})}
                className={`py-3 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${formData.mode === 'online' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <Video className="w-4 h-4"/> Online
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, mode: 'offline'})}
                className={`py-3 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${formData.mode === 'offline' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <MapPin className="w-4 h-4"/> In-Person
              </button>
            </div>
            <input 
              type="text" 
              placeholder={formData.mode === 'online' ? "Google Meet / Zoom link" : "Campus Library, Cafe, etc."}
              value={formData.meeting_link}
              onChange={(e) => setFormData({...formData, meeting_link: e.target.value})}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50 text-sm"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Notes for the session</label>
            <textarea
              rows="3"
              placeholder="What do you want to focus on?"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-slate-50 resize-none text-sm"
            ></textarea>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => navigate(-1)}
              className="px-6 py-3 border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting || !formData.skill_id}
              className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors shadow-sm shadow-primary-600/20 disabled:opacity-50"
            >
              {submitting ? 'Scheduling...' : 'Schedule Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleSession;
