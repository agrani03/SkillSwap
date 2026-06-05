import React, { useState, useEffect } from 'react';
import { sessionsAPI } from '../api/sessions';
import SessionCard from '../components/cards/SessionCard';
import EmptyState from '../components/common/EmptyState';
import { Calendar as CalIcon, Filter } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { useAuth } from '../context/AuthContext';

const Sessions = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'upcoming', 'completed'

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const data = await sessionsAPI.getSessions();
        // Sort descending by date
        data.sort((a, b) => new Date(b.scheduled_at) - new Date(a.scheduled_at));
        setSessions(data);
      } catch (err) {
        toast?.error("Failed to load sessions");
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  const filteredSessions = sessions.filter(session => {
    if (filter === 'upcoming') return session.status === 'scheduled';
    if (filter === 'completed') return session.status === 'completed';
    return true; // 'all'
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <CalIcon className="w-5 h-5 text-primary-600" />
          My Learning Sessions
        </h1>
        
        <div className="flex items-center bg-slate-100 p-1 rounded-lg w-full sm:w-auto">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === 'all' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === 'upcoming' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === 'completed' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Completed
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-200 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : filteredSessions.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map(session => (
            <SessionCard 
              key={session.id} 
              session={session} 
              isTeacher={session.teacher_id === user.id} 
            />
          ))}
        </div>
      ) : (
        <EmptyState 
          icon={CalIcon}
          title="No sessions found"
          description={filter === 'all' ? "You don't have any sessions scheduled yet." : `You have no ${filter} sessions.`}
          actionLabel="Browse Matches"
          onAction={() => window.location.href = '/matches'}
        />
      )}
    </div>
  );
};

export default Sessions;
