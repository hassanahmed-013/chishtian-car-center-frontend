import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import SmartMatchQuestion from '../../components/user/SmartMatchQuestion';
import SmartMatchResults from '../../components/user/SmartMatchResults';

const questions = [
  {
    id: 'budget',
    title: "What is your budget?",
    options: [
      { label: 'Under PKR 30 Lac', value: 'under30lac', icon: '💵', description: 'Affordable & practical' },
      { label: 'PKR 30 Lac – 50 Lac', value: '30to50lac', icon: '💰', description: 'Mid-range comfort' },
      { label: 'PKR 50 Lac – 1 Crore', value: '50lacto1cr', icon: '💎', description: 'Premium experience' },
      { label: 'Over PKR 1 Crore', value: 'over1cr', icon: '👑', description: 'Luxury & exotic' },
    ]
  },
  {
    id: 'primaryUse',
    title: "How will you mainly use the car?",
    options: [
      { label: 'Daily City Commute', value: 'commute', icon: '🏙️', description: 'Fuel efficient, easy parking' },
      { label: 'Family Trips', value: 'family', icon: '👨‍👩‍👧‍👦', description: 'Spacious & safe' },
      { label: 'Off-road & Adventure', value: 'offroad', icon: '🏔️', description: 'Rugged & powerful' },
      { label: 'Luxury & Status', value: 'luxury', icon: '✨', description: 'Premium & stylish' },
    ]
  },
  {
    id: 'familySize',
    title: "How many people usually travel with you?",
    options: [
      { label: 'Just Me (1-2)', value: 'small', icon: '🧑', description: 'Compact & sporty' },
      { label: 'Small Family (3-4)', value: 'medium', icon: '👨‍👩‍👦', description: 'Sedan or hatchback' },
      { label: 'Large Family (5+)', value: 'large', icon: '👨‍👩‍👧‍👦👦', description: 'SUV or minivan' },
    ]
  },
  {
    id: 'fuelPreference',
    title: "Do you have a fuel preference?",
    options: [
      { label: 'Petrol', value: 'Petrol', icon: '⛽', description: 'Widely available' },
      { label: 'Hybrid', value: 'Hybrid', icon: '🌿', description: 'Fuel saving' },
      { label: 'Electric', value: 'Electric', icon: '⚡', description: 'Eco friendly' },
      { label: 'Diesel', value: 'Diesel', icon: '🛢️', description: 'Long distance' },
      { label: 'No Preference', value: 'any', icon: '🤷', description: 'Show me all' },
    ]
  },
  {
    id: 'resaleValue',
    title: "How important is resale value?",
    options: [
      { label: 'Very Important', value: 'high', icon: '📈', description: 'Toyota, Honda hold value best' },
      { label: 'Somewhat Important', value: 'moderate', icon: '🤝', description: 'Balance of value & style' },
      { label: 'Not Important', value: 'low', icon: '🎨', description: 'I buy what I love' },
    ]
  }
];

const SmartMatch = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleSelect = async (questionId, value) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);
    
    if (currentStep < questions.length - 1) {
      setTimeout(() => setCurrentStep(prev => prev + 1), 300);
    } else {
      // Finished all 5 steps
      setLoading(true);
      try {
        const response = await api.post('/smartmatch', newAnswers);
        setResults(response.data.matches);
      } catch (error) {
        console.error("Error fetching SmartMatch results:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  const retakeQuiz = () => {
    setResults(null);
    setCurrentStep(0);
    setAnswers({});
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col items-center justify-center p-6">
        <motion.div animate={{ rotate: 360, scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
          <Sparkles className="w-20 h-20 text-blue-500 mb-6 drop-shadow-[0_0_15px_rgba(59,130,246,0.6)]" />
        </motion.div>
        <h2 className="text-3xl font-bold text-white mb-2">Analyzing Inventory...</h2>
        <p className="text-blue-300">SmartMatch™ is finding your perfect car.</p>
      </div>
    );
  }

  if (results) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] pt-8 pb-20 px-4">
        <div className="max-w-5xl mx-auto">
          <SmartMatchResults results={results} onRetake={retakeQuiz} />
        </div>
      </div>
    );
  }

  const currentQ = questions[currentStep];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4">
      <div className="w-full max-w-[650px] bg-[#161b22] rounded-3xl shadow-[0_0_40px_rgba(59,130,246,0.1)] border border-blue-500/20 overflow-hidden min-h-[500px] flex flex-col relative">
        
        {/* Progress Bar (Header) */}
        <div className="p-6 pb-0">
          <div className="flex justify-between items-center mb-4 relative px-2">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-[#30363d] -z-10 -translate-y-1/2 rounded-full"></div>
            {/* Animated Fill Line */}
            <motion.div 
              className="absolute top-1/2 left-0 h-1 bg-blue-500 -z-10 -translate-y-1/2 rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${(currentStep / (questions.length - 1)) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
            {questions.map((_, i) => (
              <div 
                key={i} 
                className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shadow-lg transition-all duration-300 ${
                  i < currentStep ? 'bg-blue-500 text-transparent' : 
                  i === currentStep ? 'bg-blue-400 ring-4 ring-blue-500/30 scale-125' : 
                  'bg-[#30363d] text-transparent'
                }`}
              >
              </div>
            ))}
          </div>
          <div className="text-center">
            <p className="text-blue-400 font-bold tracking-widest uppercase text-xs">Step {currentStep + 1} of {questions.length}</p>
          </div>
        </div>

        <div className="p-8 flex-1 flex flex-col relative">
          {currentStep > 0 && (
            <button 
              onClick={() => setCurrentStep(prev => prev - 1)} 
              className="absolute top-8 left-8 text-gray-500 hover:text-white transition bg-[#21262d] p-2 rounded-full border border-[#30363d] hover:border-gray-500 z-20"
              title="Go Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <div className="text-center mb-10 mt-2 z-10">
            <h2 className="text-3xl font-bold text-white leading-tight">{currentQ.title}</h2>
          </div>

          <div className="flex-1 flex flex-col justify-center relative z-10">
            <AnimatePresence mode="wait">
              <SmartMatchQuestion 
                key={currentStep}
                question={currentQ}
                answer={answers[currentQ.id]}
                onSelect={handleSelect}
              />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartMatch;
