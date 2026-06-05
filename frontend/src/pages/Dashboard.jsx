import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../api/users';
import { matchesAPI } from '../api/matches';
import { requestsAPI } from '../api/requests';
import { sessionsAPI } from '../api/sessions';
import MatchCard from '../components/cards/MatchCard';
import SessionCard from '../components/cards/SessionCard';
import RequestCard from '../components/cards/RequestCard';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Star, Calendar as CalIcon, Settings, UserPlus } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, matchesRes, requestsRes, sessionsRes] = await Promise.all([
        usersAPI.getMyStats(),
        matchesAPI.getMatches(),
        requestsAPI.getIncoming(),
        sessionsAPI.getSessions()
      ]);
      setStats(statsRes);
      setMatches(matchesRes.matches?.slice(0, 3) || []);
      setRequests(requestsRes.filter(r => r.status === 'pending').slice(0, 3));
      
      const upcoming = sessionsRes.filter(s => s.status === 'scheduled').slice(0, 3);
      setSessions(upcoming);
    } catch (err) {
      console.error("Dashboard data load failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Calculate completeness
  let completeness = 20; // Base
  if (user?.branch) completeness += 20;
  if (user?.bio) completeness += 20;
  if (user?.teach_skills?.length > 0) completeness += 20;
  if (user?.learn_skills?.length > 0) completeness += 20;

  if (loading) {
    return <div className="animate-pulse space-y-6">
      <div className="h-40 bg-slate-200 rounded-3xl"></div>
      <div className="grid grid-cols-4 gap-4"><div className="h-24 bg-slate-200 rounded-2xl"></div><div className="h-24 bg-slate-200 rounded-2xl"></div></div>
    </div>;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        {/* Decorative background shapes */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-50 rounded-full mix-blend-multiply blur-xl opacity-70"></div>
        <div className="absolute -bottom-10 right-10 w-32 h-32 bg-blue-50 rounded-full mix-blend-multiply blur-xl opacity-70"></div>
        
        <div className="flex-1 relative z-10">
          <div className="flex items-center gap-2 text-amber-500 font-medium mb-1 text-sm">
            Welcome back <span className="animate-wave inline-block origin-bottom-right text-xl">👋</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Let's continue your learning journey, {user?.name.split(' ')[0]}!</h1>
          <p className="text-slate-500 mb-6 max-w-lg">"The expert in anything was once a beginner." — Helen Hayes</p>
          
          <div className="flex items-center gap-4">
            <Link to="/browse" className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors shadow-sm shadow-primary-600/20">
              Browse Students
            </Link>
            <Link to="/profile/me" className="px-6 py-2.5 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded-xl transition-colors">
              Edit Profile
            </Link>
          </div>
        </div>

        <div className="hidden md:block w-48 h-48 relative z-10 opacity-90">
           {/* Placeholder for illustration */}
           <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=e2e8f0" alt="Illustration" className="w-full h-full" />
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <BookOpen className="w-6 h-6 text-blue-500 mb-2" />
          <div className="text-2xl font-bold text-slate-900">{stats?.total_skills || (user?.teach_skills?.length || 0) + (user?.learn_skills?.length || 0)}</div>
          <div className="text-xs font-medium text-slate-500 uppercase">Skills Listed</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <CalIcon className="w-6 h-6 text-emerald-500 mb-2" />
          <div className="text-2xl font-bold text-slate-900">{stats?.sessions_completed || user?.sessions_completed || 0}</div>
          <div className="text-xs font-medium text-slate-500 uppercase">Completed Sessions</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <Star className="w-6 h-6 text-amber-400 mb-2 fill-amber-400" />
          <div className="text-2xl font-bold text-slate-900">{stats?.avg_rating || user?.avg_rating > 0 ? user.avg_rating.toFixed(1) : 'N/A'}</div>
          <div className="text-xs font-medium text-slate-500 uppercase">Avg Rating</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <UserPlus className="w-6 h-6 text-primary-500 mb-2" />
          <div className="text-2xl font-bold text-slate-900">{stats?.pending_requests || requests.length}</div>
          <div className="text-xs font-medium text-slate-500 uppercase">Pending Requests</div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Left Column: Top Matches */}
        <div className="md:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900">Top Matches For You</h2>
            <Link to="/matches" className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {matches.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {matches.map(match => (
                <MatchCard 
                  key={match.id} 
                  match={match} 
                  onConnect={async (matchedUser) => {
                    await requestsAPI.sendRequest({
                      receiver_id: matchedUser.id,
                      skill_id: user.learn_skills[0]?.id || 1, // simplified
                      message: `Hi, I'd like to learn from you!`
                    });
                    fetchDashboardData();
                  }}
                />
              ))}
            </div>
          ) : (
             <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
               <p className="text-slate-500 mb-4">No AI matches found. Try adding more skills or availability.</p>
               <Link to="/profile/me" className="text-primary-600 font-medium">Update Profile</Link>
             </div>
          )}

          <div className="flex justify-between items-center mt-8">
            <h2 className="text-xl font-bold text-slate-900">Upcoming Sessions</h2>
            <Link to="/sessions" className="text-sm font-medium text-primary-600 hover:text-primary-700">View all</Link>
          </div>

          {sessions.length > 0 ? (
            <div className="space-y-3">
              {sessions.map(session => (
                <SessionCard key={session.id} session={session} isTeacher={session.teacher_id === user.id} />
              ))}
            </div>
          ) : (
            <div className="bg-slate-100/50 p-6 rounded-2xl border border-slate-200 border-dashed text-center">
              <p className="text-slate-500 text-sm">No upcoming sessions. Time to send some requests!</p>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Completeness */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-3">Profile Completeness</h3>
            <div className="flex justify-between items-end mb-1">
              <span className="text-xs text-slate-500">Finish setup to get better matches</span>
              <span className="text-sm font-bold text-primary-600">{completeness}%</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-primary-500 rounded-full" style={{ width: `${completeness}%` }}></div>
            </div>
            {completeness < 100 && (
              <Link to="/profile/me" className="text-xs font-medium text-slate-600 flex items-center gap-1 hover:text-primary-600">
                <Settings className="w-3 h-3" /> Complete your profile
              </Link>
            )}
          </div>

          {/* Pending Requests */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-slate-900">Pending Requests</h3>
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">{requests.length}</span>
            </div>
            {requests.length > 0 ? (
              <div className="space-y-3">
                {requests.map(req => (
                  <RequestCard key={req.id} request={req} type="incoming" onActionComplete={fetchDashboardData} />
                ))}
              </div>
            ) : (
              <div className="bg-white p-4 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
                You're all caught up!
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
