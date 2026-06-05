import React from 'react';
import { X } from 'lucide-react';

const SkillTag = ({ name, variant = 'neutral', size = 'md', removable = false, onRemove }) => {
  const baseClasses = "inline-flex items-center font-medium rounded-full";
  
  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-3 py-1 text-xs",
    lg: "px-4 py-1.5 text-sm"
  };

  const variantClasses = {
    teach: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    learn: "bg-blue-50 text-blue-700 border border-blue-200",
    neutral: "bg-slate-100 text-slate-700 border border-slate-200",
    primary: "bg-primary-50 text-primary-700 border border-primary-200"
  };

  return (
    <span className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]}`}>
      {name}
      {removable && (
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove && onRemove();
          }}
          className="ml-1.5 hover:bg-black/10 rounded-full p-0.5 transition-colors focus:outline-none"
        >
          <X className={size === 'sm' ? "w-2.5 h-2.5" : "w-3 h-3"} />
        </button>
      )}
    </span>
  );
};

export default SkillTag;
