import React from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Info } from 'lucide-react';
import SkillTag from '../common/SkillTag';
import MatchScoreBar from '../common/MatchScoreBar';

const MatchCard = ({ match, onConnect, isConnected = false }) => {
  const user = match.matched_user;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-xl transition-all duration-300 relative group overflow-hidden flex flex-col h-full">
      {match.match_score >= 90 && (
        <div className="absolute top-0 right-0 bg-primary-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
          Top Match
        </div>
      )}

      <div className="flex items-center gap-4 mb-4">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex-shrink-0 flex items-center justify-center font-bold text-xl text-slate-400">
          {user.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0 pt-2">
          <Link to={`/profile/${user.id}`} className="block">
            <h3 className="text-lg font-bold text-slate-900 truncate hover:text-primary-600 transition-colors">
              {user.name}
            </h3>
          </Link>
          <p className="text-sm text-slate-500 truncate">{user.branch}</p>
        </div>
      </div>

      <div className="mb-5 bg-slate-50 p-3 rounded-xl border border-slate-100 relative group/score">
        <MatchScoreBar score={match.match_score} />
        
        {/* Hover Tooltip for Score Breakdown */}
        <div className="absolute opacity-0 invisible group-hover/score:opacity-100 group-hover/score:visible transition-all duration-200 bottom-full left-0 w-full mb-2 bg-slate-900 text-white p-3 rounded-xl text-xs z-10 shadow-xl">
          <p className="font-semibold mb-2 flex items-center gap-1"><Info className="w-3 h-3"/> Why this match?</p>
          <ul className="space-y-1 text-slate-300">
            <li className="flex justify-between"><span>Skill Complement:</span> <span className="font-medium text-white">{Math.round(match.breakdown.skill_score)}%</span></li>
            <li className="flex justify-between"><span>Reciprocity:</span> <span className="font-medium text-white">{Math.round(match.breakdown.reciprocity_score)}%</span></li>
            <li className="flex justify-between"><span>Availability:</span> <span className="font-medium text-white">{Math.round(match.breakdown.availability_score)}%</span></li>
            <li className="flex justify-between"><span>Experience Level:</span> <span className="font-medium text-white">{Math.round(match.breakdown.experience_score)}%</span></li>
          </ul>
          <div className="absolute -bottom-1 left-4 w-2 h-2 bg-slate-900 rotate-45"></div>
        </div>
      </div>

      <div className="flex-1 space-y-3 mb-5">
        {user.teach_skills && user.teach_skills.length > 0 && (
          <div>
            <p className="text-xs text-slate-500 mb-1">Teaches</p>
            <div className="flex flex-wrap gap-1.5">
              {user.teach_skills.slice(0, 2).map(skill => (
                <SkillTag key={skill.id} name={skill.name} variant="teach" size="sm" />
              ))}
            </div>
          </div>
        )}
        {user.learn_skills && user.learn_skills.length > 0 && (
          <div>
            <p className="text-xs text-slate-500 mb-1">Wants to learn</p>
            <div className="flex flex-wrap gap-1.5">
              {user.learn_skills.slice(0, 2).map(skill => (
                <SkillTag key={skill.id} name={skill.name} variant="learn" size="sm" />
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={() => onConnect(user)}
        disabled={isConnected}
        className={`w-full flex justify-center items-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors ${
          isConnected
            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
            : 'bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20'
        }`}
      >
        <UserPlus className="w-4 h-4" />
        {isConnected ? 'Request Sent' : 'Connect'}
      </button>
    </div>
  );
};

export default MatchCard;
