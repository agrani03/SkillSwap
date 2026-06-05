import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { skillsAPI } from '../api/skills';
import SkillSelector from '../components/forms/SkillSelector';
import AvailabilityGrid from '../components/forms/AvailabilityGrid';
import { useToast } from '../hooks/useToast';
import { Check } from 'lucide-react';

const Onboarding = () => {
  const { user, updateUser, setUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Step 1: Basic Profile
  const [profileData, setProfileData] = useState({
    college: user?.college || 'Delhi Technological University',
    branch: user?.branch || '',
    year: user?.year || 1,
    bio: user?.bio || '',
    preferred_mode: user?.preferred_mode || 'hybrid'
  });

  // Step 2: Teach Skills
  const [teachSkills, setTeachSkills] = useState([]);
  
  // Step 3: Learn Skills
  const [learnSkills, setLearnSkills] = useState([]);

  // Step 4: Availability
  const [availability, setAvailability] = useState([]);

  const handleNextStep = async () => {
    setLoading(true);
    try {
      if (step === 1) {
        await updateUser(profileData);
      } else if (step === 2 && teachSkills.length > 0) {
        // Add teach skills (defaulting to intermediate proficiency)
        for (const skill of teachSkills) {
          await skillsAPI.addTeachSkill(skill.id, 'intermediate');
        }
      } else if (step === 3 && learnSkills.length > 0) {
        for (const skill of learnSkills) {
          await skillsAPI.addLearnSkill(skill.id);
        }
      } else if (step === 4 && availability.length > 0) {
        await skillsAPI.setAvailability(availability);
        // On last step completion, fetch fresh user to update completeness and redirect
        toast?.success("Profile setup complete!");
        window.location.href = '/dashboard'; // Force full reload to ensure AuthContext gets fresh data
        return;
      }
      
      setStep(prev => prev + 1);
    } catch (err) {
      toast?.error(err.response?.data?.detail || "Failed to save data");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    if (step === 4) {
      window.location.href = '/dashboard';
    } else {
      setStep(prev => prev + 1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-2xl w-full mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-600 text-white font-bold text-2xl mb-4 shadow-lg shadow-primary-600/30">
            S
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Complete your profile</h2>
          <p className="mt-2 text-slate-600">Step {step} of 4</p>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-200 rounded-full h-2 mb-8">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${(step / 4) * 100}%` }}
          ></div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-10 border border-slate-100">
          
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-slate-900">Basic Information</h3>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">College/University</label>
                <input type="text" value={profileData.college} onChange={e => setProfileData({...profileData, college: e.target.value})} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Branch/Major</label>
                  <select value={profileData.branch} onChange={e => setProfileData({...profileData, branch: e.target.value})} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-white">
                    <option value="">Select Branch</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Design">Design</option>
                    <option value="Business">Business</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Year of Study</label>
                  <select value={profileData.year} onChange={e => setProfileData({...profileData, year: parseInt(e.target.value)})} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 bg-white">
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Learning Mode</label>
                <div className="grid grid-cols-3 gap-3">
                  {['online', 'offline', 'hybrid'].map(mode => (
                    <button
                      key={mode}
                      onClick={() => setProfileData({...profileData, preferred_mode: mode})}
                      className={`py-3 px-4 rounded-xl text-sm font-medium capitalize transition-all ${profileData.preferred_mode === mode ? 'bg-primary-50 border-2 border-primary-500 text-primary-700' : 'bg-white border-2 border-slate-200 text-slate-600 hover:border-slate-300'}`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-slate-900 mb-2">What skills can you teach?</h3>
              <p className="text-sm text-slate-500 mb-6">Share your expertise with the community. You can always edit this later.</p>
              <SkillSelector selectedSkills={teachSkills} onChange={setTeachSkills} variant="teach" maxSelection={5} />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-slate-900 mb-2">What do you want to learn?</h3>
              <p className="text-sm text-slate-500 mb-6">Select the skills you're interested in acquiring.</p>
              <SkillSelector selectedSkills={learnSkills} onChange={setLearnSkills} variant="learn" maxSelection={5} />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-slate-900 mb-2">When are you available?</h3>
              <p className="text-sm text-slate-500 mb-6">Let others know when you're free for skill exchange sessions.</p>
              <AvailabilityGrid selectedSlots={availability} onChange={setAvailability} />
            </div>
          )}

          <div className="mt-10 flex items-center justify-between border-t border-slate-100 pt-6">
            {step > 1 ? (
              <button onClick={handleSkip} className="text-sm font-medium text-slate-500 hover:text-slate-900 px-4 py-2">
                Skip for now
              </button>
            ) : <div></div>}
            
            <button
              onClick={handleNextStep}
              disabled={loading || (step === 1 && !profileData.branch)}
              className="flex items-center gap-2 px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors shadow-sm shadow-primary-600/20 disabled:opacity-50"
            >
              {loading ? 'Saving...' : step === 4 ? 'Complete Profile' : 'Continue'}
              {step === 4 && !loading && <Check className="w-4 h-4" />}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Onboarding;
