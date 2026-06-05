import React from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Star } from 'lucide-react';
import SkillTag from '../common/SkillTag';

const UserCard = ({ user, onConnect, isConnected = false }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xl flex-shrink-0">
          {user.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <Link to={`/profile/${user.id}`} className="block">
            <h3 className="text-lg font-semibold text-slate-900 truncate hover:text-primary-600 transition-colors">
              {user.name}
            </h3>
          </Link>
          <p className="text-sm text-slate-500 truncate">{user.branch} • Year {user.year}</p>
          <div className="flex items-center gap-1 mt-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-medium text-slate-700">{user.avg_rating > 0 ? user.avg_rating.toFixed(1) : 'New'}</span>
            <span className="text-xs text-slate-400">({user.sessions_completed || 0} sessions)</span>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        {user.teach_skills && user.teach_skills.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Can Teach</p>
            <div className="flex flex-wrap gap-1.5">
              {user.teach_skills.slice(0, 3).map(skill => (
                <SkillTag key={skill.id} name={skill.name} variant="teach" size="sm" />
              ))}
              {user.teach_skills.length > 3 && (
                <span className="text-xs text-slate-400 font-medium py-0.5">+{user.teach_skills.length - 3}</span>
              )}
            </div>
          </div>
        )}

        {user.learn_skills && user.learn_skills.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Wants to Learn</p>
            <div className="flex flex-wrap gap-1.5">
              {user.learn_skills.slice(0, 3).map(skill => (
                <SkillTag key={skill.id} name={skill.name} variant="learn" size="sm" />
              ))}
              {user.learn_skills.length > 3 && (
                <span className="text-xs text-slate-400 font-medium py-0.5">+{user.learn_skills.length - 3}</span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
        <Link 
          to={`/profile/${user.id}`}
          className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          View Profile
        </Link>
        <button
          onClick={() => onConnect(user)}
          disabled={isConnected}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            isConnected 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm shadow-primary-600/20'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          {isConnected ? 'Connected' : 'Connect'}
        </button>
      </div>
    </div>
  );
};

export default UserCard;
