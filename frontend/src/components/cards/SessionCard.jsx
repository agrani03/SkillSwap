import React from 'react';
import { Calendar as CalIcon, Clock, Video, MapPin, ExternalLink, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

const SessionCard = ({ session, isTeacher, onAction }) => {
  const otherPerson = isTeacher ? session.learner : session.teacher;
  const dateObj = new Date(session.scheduled_at);
  const dateStr = dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const timeStr = dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

  const statusColors = {
    scheduled: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    cancelled: "bg-red-50 text-red-700 border-red-200"
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-300 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-slate-900">{session.skill.name}</h3>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border ${statusColors[session.status]}`}>
              {session.status}
            </span>
          </div>
          <p className="text-sm text-slate-500">
            with <Link to={`/profile/${otherPerson.id}`} className="font-medium text-slate-700 hover:text-primary-600">{otherPerson.name}</Link>
            <span className="ml-2 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-xs">
              As {isTeacher ? 'Teacher' : 'Learner'}
            </span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-5 text-sm text-slate-600 bg-slate-50 p-3 rounded-xl">
        <div className="flex items-center gap-2">
          <CalIcon className="w-4 h-4 text-slate-400" />
          {dateStr}
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          {timeStr}
        </div>
        <div className="flex items-center gap-2 col-span-2">
          {session.mode === 'online' ? <Video className="w-4 h-4 text-slate-400" /> : <MapPin className="w-4 h-4 text-slate-400" />}
          <span className="truncate">
            {session.mode === 'online' ? 'Online' : 'In-person'}
            {session.meeting_link && session.mode === 'online' && (
              <a href={session.meeting_link} target="_blank" rel="noreferrer" className="ml-2 text-primary-600 hover:underline inline-flex items-center gap-1">
                Link <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {session.meeting_link && session.mode !== 'online' && (
              <span className="ml-2 text-slate-500">({session.meeting_link})</span>
            )}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link 
          to={`/sessions/${session.id}`}
          className="flex-1 py-2 text-center bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-xl transition-colors"
        >
          View Details
        </Link>
        {session.status === 'scheduled' && session.meeting_link && session.mode === 'online' && (
          <a 
            href={session.meeting_link}
            target="_blank"
            rel="noreferrer"
            className="flex-1 py-2 text-center bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm shadow-primary-600/20"
          >
            Join Call
          </a>
        )}
        {session.status === 'completed' && (
          <Link 
            to={`/sessions/${session.id}/feedback`}
            className="flex-1 py-2 text-center bg-amber-50 hover:bg-amber-100 text-amber-700 text-sm font-medium rounded-xl transition-colors flex items-center justify-center gap-1"
          >
            <MessageSquare className="w-4 h-4" /> Rate Session
          </Link>
        )}
      </div>
    </div>
  );
};

export default SessionCard;
