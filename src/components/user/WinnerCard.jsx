import React from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';

const WinnerCard = ({ winner, reasons }) => {
  if (!winner) return null;

  const image = winner.images?.[0] || winner.image;
  const name = winner.title || winner.name;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 w-full rounded-2xl bg-gradient-to-br from-amber-500 to-orange-400 p-[2px] shadow-lg"
    >
      <div className="flex h-full w-full flex-col md:flex-row items-center gap-6 rounded-[14px] bg-gradient-to-br from-white to-amber-50 p-6">
        
        {/* Left side: Icon & Title */}
        <div className="flex flex-col items-center justify-center shrink-0 border-b md:border-b-0 md:border-r border-amber-200/50 pb-4 md:pb-0 md:pr-6">
          <div className="bg-amber-100 p-3 rounded-full mb-2">
            <Trophy className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-lg font-extrabold text-amber-900 tracking-tight text-center">SmartPick™<br/>Recommendation</h2>
        </div>

        {/* Middle: Car Image & Basic Info */}
        <div className="flex items-center gap-4 flex-1">
          <div className="h-20 w-32 shrink-0 rounded-xl overflow-hidden shadow-sm border border-amber-200">
            {image ? (
              <img src={image} alt={name} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-amber-100 flex items-center justify-center text-amber-300">No Image</div>
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{name}</h3>
            <p className="text-sm font-medium text-amber-700 mt-0.5">
              Best overall value based on price, features and condition
            </p>
            
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mt-3">
              {reasons.map((reason, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-amber-200 text-xs font-bold text-amber-700 shadow-sm">
                  {reason}
                </span>
              ))}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default WinnerCard;
