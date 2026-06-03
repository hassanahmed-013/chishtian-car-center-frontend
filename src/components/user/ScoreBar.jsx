import React from 'react';

const ScoreBar = ({ score }) => {
  // Cap score at 100
  const normalizedScore = Math.min(Math.max(score, 0), 100);
  
  let colorClass = 'bg-emerald-500';
  let textClass = 'text-emerald-700';
  if (normalizedScore < 60) {
    colorClass = 'bg-red-500';
    textClass = 'text-red-700';
  } else if (normalizedScore < 80) {
    colorClass = 'bg-yellow-500';
    textClass = 'text-yellow-700';
  }

  return (
    <div className="mt-3 w-full">
      <div className="flex justify-between items-end mb-1">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Overall Score</span>
        <span className={`text-sm font-black ${textClass}`}>{normalizedScore}/100</span>
      </div>
      <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full ${colorClass} transition-all duration-1000 ease-out`}
          style={{ width: `${normalizedScore}%` }}
        />
      </div>
    </div>
  );
};

export default ScoreBar;
