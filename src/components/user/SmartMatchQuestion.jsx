import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

const SmartMatchQuestion = ({ question, answer, onSelect }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full"
    >
      {question.options.map((option) => {
        const isSelected = answer === option.value;
        
        return (
          <button
            key={option.value}
            onClick={() => onSelect(question.id, option.value)}
            className={`
              relative p-6 rounded-2xl border-2 text-left transition-all duration-300 group overflow-hidden
              ${isSelected 
                ? 'border-blue-500 bg-blue-600/10 scale-[1.02] shadow-[0_0_20px_rgba(59,130,246,0.3)]' 
                : 'border-[#30363d] bg-[#1c2128] hover:border-blue-400 hover:bg-[#21262d] hover:scale-[1.01]'
              }
            `}
          >
            <div className="flex flex-col h-full z-10 relative">
              <span className="text-4xl mb-4 block transition-transform group-hover:scale-110 duration-300">
                {option.icon}
              </span>
              <span className={`text-lg font-bold mb-1 transition-colors ${isSelected ? 'text-blue-400' : 'text-white'}`}>
                {option.label}
              </span>
              <span className={`text-sm transition-colors ${isSelected ? 'text-blue-200' : 'text-gray-400'}`}>
                {option.description}
              </span>
            </div>

            {isSelected && (
              <motion.div 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                className="absolute top-4 right-4 text-blue-500 z-10"
              >
                <CheckCircle2 className="w-6 h-6 fill-current text-white" />
              </motion.div>
            )}
            
            {/* Background glow effect for selected */}
            {isSelected && (
              <div className="absolute inset-0 bg-blue-500/5 z-0"></div>
            )}
          </button>
        );
      })}
    </motion.div>
  );
};

export default SmartMatchQuestion;
