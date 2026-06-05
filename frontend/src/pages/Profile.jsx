import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { usersAPI } from '../api/users';
import { requestsAPI } from '../api/requests';
import { skillsAPI } from '../api/skills';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import SkillTag from '../components/common/SkillTag';
import SkillSelector from '../components/forms/SkillSelector';
import AvailabilityGrid from '../components/forms/AvailabilityGrid';
import { MapPin, BookOpen, Star, MessageSquare, Clock, Edit2, Check, X } from 'lucide-react';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  
  const isMe = !userId || userId === 'me' || userId === currentUser?.id;
  const targetId = isMe ? currentUser?.id : userId;
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editingTeach, setEditingTeach] = useState(false);
  const [teachSkillsLocal, setTeachSkillsLocal] = useState([]);
  
  const [editingLearn, setEditingLearn] = useState(false);
  const [learnSkillsLocal, setLearnSkillsLocal] = useState([]);

  const [editingAvailability, setEditingAvailability] = useState(false);
  const [availabilityLocal, setAvailabilityLocal] = useState([]);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await usersAPI.getUser(targetId);
      setProfile(data);
    } catch (err) {
      toast?.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [targetId, toast]);

  useEffect(() => {
    if (targetId) fetchProfile();
  }, [targetId, fetchProfile]);

  const handleSaveTeach = async () => {
    try {
      const currentIds = profile.teach_skills.map(ts => ts.skill.id);
      const newIds = teachSkillsLocal.map(s => s.id);
      const added = newIds.filter(id => !currentIds.includes(id));
      const removed = currentIds.filter(id => !newIds.includes(id));
      for (const id of added) await skillsAPI.addTeachSkill(id);
      for (const id of removed) await skillsAPI.removeTeachSkill(id);
      toast?.success("Teach skills updated");
      setEditingTeach(false);
      fetchProfile();
    } catch (err) {
      toast?.error("Failed to update teach skills");
    }
  };

  const handleSaveLearn = async () => {
    try {
      const currentIds = profile.learn_skills.map(ls => ls.skill.id);
      const newIds = learnSkillsLocal.map(s => s.id);
      const added = newIds.filter(id => !currentIds.includes(id));
      const removed = currentIds.filter(id => !newIds.includes(id));
      for (const id of added) await skillsAPI.addLearnSkill(id);
      for (const id of removed) await skillsAPI.removeLearnSkill(id);
      toast?.success("Learn skills updated");
      setEditingLearn(false);
      fetchProfile();
    } catch (err) {
      toast?.error("Failed to update learn skills");
    }
  };

  const handleSaveAvailability = async () => {
    try {
      await skillsAPI.setAvailability(availabilityLocal);
      toast?.success("Availability updated");
      setEditingAvailability(false);
      fetchProfile();
    } catch (err) {
      toast?.error("Failed to update availability");
    }
  };

  const handleConnect = async () => {
    try {
      await requestsAPI.sendRequest({
        receiver_id: profile.id,
        skill_id: profile.teach_skills[0]?.id || 1,
        message: `Hi ${profile.name}, I'd love to connect!`
      });
      toast?.success("Request sent!");
    } catch (err) {
      toast?.error(err.response?.data?.detail || "Failed to send request");
    }
  };

  if (loading) {
    return <div className="animate-pulse space-y-6">
      <div className="h-64 bg-slate-200 rounded-3xl"></div>
      <div className="h-40 bg-slate-200 rounded-3xl"></div>
    </div>;
  }

  if (!profile) return <div>Profile not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="h-32 bg-gradient-to-r from-primary-500 to-secondary-500"></div>
        <div className="px-6 md:px-10 pb-8 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-16 mb-6">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-4">
              <div className="w-32 h-32 rounded-2xl bg-white p-2 shadow-lg">
                <div className="w-full h-full rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-5xl">
                  {profile.name.charAt(0)}
                </div>
              </div>
              <div className="text-center md:text-left mb-2">
                <h1 className="text-2xl font-bold text-slate-900">{profile.name}</h1>
                <p className="text-slate-500 font-medium">{profile.branch} • Year {profile.year}</p>
              </div>
            </div>
            
            {isMe ? (
              <button onClick={() => window.location.href = '/onboarding'} className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors">
                <Edit2 className="w-4 h-4" /> Edit Profile
              </button>
            ) : (
              <button onClick={handleConnect} className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors shadow-sm shadow-primary-600/20">
                <MessageSquare className="w-4 h-4" /> Request to Learn
              </button>
            )}
          </div>

          {profile.bio && (
            <p className="text-slate-700 max-w-2xl text-center md:text-left mx-auto md:mx-0">
              {profile.bio}
            </p>
          )}

          <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-slate-100 text-sm text-slate-600">
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg"><MapPin className="w-4 h-4 text-slate-400" /> {profile.college}</div>
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg capitalize"><BookOpen className="w-4 h-4 text-slate-400" /> Prefers {profile.preferred_mode}</div>
            <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg font-medium"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {profile.avg_rating > 0 ? profile.avg_rating.toFixed(1) : 'New'} ({profile.sessions_completed || 0} sessions)</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Teach Skills */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center"><BookOpen className="w-4 h-4"/></span>
              Can Teach
            </h2>
            {isMe && !editingTeach && (
              <button onClick={() => { setTeachSkillsLocal(profile.teach_skills.map(ts => ts.skill)); setEditingTeach(true); }} className="text-slate-400 hover:text-primary-600 transition-colors"><Edit2 className="w-4 h-4"/></button>
            )}
            {isMe && editingTeach && (
              <div className="flex gap-2">
                <button onClick={() => setEditingTeach(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X className="w-5 h-5"/></button>
                <button onClick={handleSaveTeach} className="text-primary-600 hover:text-primary-700 transition-colors"><Check className="w-5 h-5"/></button>
              </div>
            )}
          </div>
          {editingTeach ? (
            <SkillSelector selectedSkills={teachSkillsLocal} onChange={setTeachSkillsLocal} variant="teach" maxSelection={5} />
          ) : profile.teach_skills?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.teach_skills.map(ts => (
                <SkillTag key={ts.id} name={ts.skill?.name} variant="teach" size="lg" />
              ))}
            </div>
          ) : (
            <p className="text-slate-500 italic text-sm">No skills added yet.</p>
          )}
        </div>

        {/* Learn Skills */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><BookOpen className="w-4 h-4"/></span>
              Wants to Learn
            </h2>
            {isMe && !editingLearn && (
              <button onClick={() => { setLearnSkillsLocal(profile.learn_skills.map(ls => ls.skill)); setEditingLearn(true); }} className="text-slate-400 hover:text-primary-600 transition-colors"><Edit2 className="w-4 h-4"/></button>
            )}
            {isMe && editingLearn && (
              <div className="flex gap-2">
                <button onClick={() => setEditingLearn(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X className="w-5 h-5"/></button>
                <button onClick={handleSaveLearn} className="text-primary-600 hover:text-primary-700 transition-colors"><Check className="w-5 h-5"/></button>
              </div>
            )}
          </div>
          {editingLearn ? (
            <SkillSelector selectedSkills={learnSkillsLocal} onChange={setLearnSkillsLocal} variant="learn" maxSelection={5} />
          ) : profile.learn_skills?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.learn_skills.map(ls => (
                <SkillTag key={ls.id} name={ls.skill?.name} variant="learn" size="lg" />
              ))}
            </div>
          ) : (
            <p className="text-slate-500 italic text-sm">No skills added yet.</p>
          )}
        </div>

        {/* Availability */}
        <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center"><Clock className="w-4 h-4"/></span>
              Availability
            </h2>
            {isMe && !editingAvailability && (
              <button onClick={() => { setAvailabilityLocal(profile.availability.map(a => ({ day_of_week: a.day, start_time: a.slot, end_time: 'auto' }))); setEditingAvailability(true); }} className="text-slate-400 hover:text-primary-600 transition-colors"><Edit2 className="w-4 h-4"/></button>
            )}
            {isMe && editingAvailability && (
              <div className="flex gap-2">
                <button onClick={() => setEditingAvailability(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X className="w-5 h-5"/></button>
                <button onClick={handleSaveAvailability} className="text-primary-600 hover:text-primary-700 transition-colors"><Check className="w-5 h-5"/></button>
              </div>
            )}
          </div>
          {editingAvailability ? (
            <AvailabilityGrid selectedSlots={availabilityLocal} onChange={setAvailabilityLocal} />
          ) : profile.availability?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.availability.map((slot, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-sm text-slate-700 font-medium flex items-center shadow-sm">
                  <span className="uppercase text-xs text-slate-500 mr-2 bg-white px-2 py-0.5 rounded shadow-sm border border-slate-100">{slot.day}</span>
                  <span className="capitalize">{slot.slot}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 italic text-sm">No availability set.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
