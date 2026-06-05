import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ value, onChange, size = 'md' }) => {
  const [hoverValue, setHoverValue] = useState(0);
  
  const isReadOnly = onChange === undefined;
  
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-8 h-8",
    xl: "w-10 h-10"
  };

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = (hoverValue || value) >= star;
        return (
          <Star
            key={star}
            className={`${sizeClasses[size]} transition-all ${
              isFilled 
                ? 'fill-amber-400 text-amber-400' 
                : 'fill-slate-100 text-slate-200'
            } ${!isReadOnly ? 'cursor-pointer hover:scale-110' : ''}`}
            onMouseEnter={() => !isReadOnly && setHoverValue(star)}
            onMouseLeave={() => !isReadOnly && setHoverValue(0)}
            onClick={() => !isReadOnly && onChange(star)}
          />
        );
      })}
    </div>
  );
};

export default StarRating;
