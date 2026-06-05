import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { sessionsAPI } from '../api/sessions';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { Calendar as CalIcon, Clock, Video, MapPin, Check, X, FileText, MessageSquare } from 'lucide-react';

const SessionDetail = () => {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const data = await sessionsAPI.getSession(sessionId);
        setSession(data);
      } catch (err) {
        toast?.error("Failed to load session details");
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [sessionId]);

  const handleAction = async (action) => {
    setActionLoading(true);
    try {
      if (action === 'complete') {
        if (!window.confirm("Mark this session as completed?")) return;
        await sessionsAPI.completeSession(sessionId);
        toast?.success("Session marked as completed!");
      } else if (action === 'cancel') {
        if (!window.confirm("Are you sure you want to cancel this session?")) return;
        await sessionsAPI.cancelSession(sessionId);
        toast?.success("Session cancelled.");
      }
      
      // refresh
      const data = await sessionsAPI.getSession(sessionId);
      setSession(data);
    } catch (err) {
      toast?.error(`Failed to ${action} session`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse h-96 bg-slate-200 rounded-3xl max-w-3xl mx-auto"></div>;
  }

  if (!session) return <div>Session not found</div>;

  const isTeacher = session.teacher_id === user.id;
  const otherPerson = isTeacher ? session.learner : session.teacher;
  const dateObj = new Date(session.scheduled_at);

  const statusColors = {
    scheduled: "bg-blue-100 text-blue-700",
    completed: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-red-100 text-red-700"
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        {/* Header section */}
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-slate-900">{session.skill.name}</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusColors[session.status]}`}>
                {session.status}
              </span>
            </div>
            <p className="text-slate-600">
              Role: <span className="font-medium text-slate-900">{isTeacher ? 'Teacher' : 'Learner'}</span>
            </p>
          </div>
          
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold">
              {otherPerson.name.charAt(0)}
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold">With</p>
              <Link to={`/profile/${otherPerson.id}`} className="font-bold text-slate-900 hover:text-primary-600">
                {otherPerson.name}
              </Link>
            </div>
          </div>
        </div>

        {/* Details section */}
        <div className="p-8">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Session Details</h3>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <CalIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium mb-0.5">Date</p>
                <p className="font-semibold text-slate-900">{dateObj.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium mb-0.5">Time</p>
                <p className="font-semibold text-slate-900">{dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 md:col-span-2">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
                {session.mode === 'online' ? <Video className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
              </div>
              <div className="flex-1">
                <p className="text-sm text-slate-500 font-medium mb-0.5">Location ({session.mode === 'online' ? 'Online' : 'In-Person'})</p>
                {session.mode === 'online' && session.meeting_link ? (
                  <a href={session.meeting_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 font-medium rounded-lg hover:bg-primary-100 transition-colors mt-1">
                    <Video className="w-4 h-4" /> Join Meeting
                  </a>
                ) : (
                  <p className="font-semibold text-slate-900">{session.meeting_link || 'Location not specified'}</p>
                )}
              </div>
            </div>

            {session.notes && (
              <div className="flex items-start gap-4 md:col-span-2">
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium mb-0.5">Notes</p>
                  <p className="text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100">{session.notes}</p>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          {session.status === 'scheduled' && (
            <div className="border-t border-slate-100 pt-8 flex flex-col sm:flex-row gap-4 justify-end">
              <button 
                onClick={() => handleAction('cancel')}
                disabled={actionLoading}
                className="px-6 py-2.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" /> Cancel Session
              </button>
              <button 
                onClick={() => handleAction('complete')}
                disabled={actionLoading}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" /> Mark as Completed
              </button>
            </div>
          )}

          {session.status === 'completed' && (
            <div className="border-t border-slate-100 pt-8 flex justify-end">
              <Link 
                to={`/sessions/${sessionId}/feedback`}
                className="px-6 py-3 bg-amber-50 hover:bg-amber-100 text-amber-700 font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-5 h-5" /> Leave Feedback
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SessionDetail;
