import React from 'react';

const MatchScoreBar = ({ score }) => {
  // Color logic based on score
  let gradientClass = "from-emerald-400 to-emerald-500";
  if (score < 50) gradientClass = "from-red-400 to-red-500";
  else if (score < 75) gradientClass = "from-amber-400 to-amber-500";
  else if (score >= 90) gradientClass = "from-primary-500 to-secondary-500"; // gradient for top matches

  return (
    <div className="w-full">
      <div className="flex justify-between items-end mb-1">
        <span className="text-xs font-semibold text-slate-700">Match Score</span>
        <span className="text-sm font-bold text-slate-900">{score}%</span>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full bg-gradient-to-r ${gradientClass} transition-all duration-1000 ease-out`}
          style={{ width: `${score}%` }}
        ></div>
      </div>
    </div>
  );
};

export default MatchScoreBar;
