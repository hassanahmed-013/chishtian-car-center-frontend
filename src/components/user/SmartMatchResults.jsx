import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Car as CarIcon } from 'lucide-react';
import confetti from 'canvas-confetti';
import MatchCard from './MatchCard';

const SmartMatchResults = ({ results, onRetake }) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (results && results.length > 0) {
      // Fire confetti
      const duration = 3000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min, max) => Math.random() * (max - min) + min;

      const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        }));
        confetti(Object.assign({}, defaults, { particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        }));
      }, 250);
      
      return () => clearInterval(interval);
    }
  }, [results]);

  const handleBookTestDrive = (car) => {
    navigate(`/cars/${car._id}?testdrive=true`);
  };

  if (!results || results.length === 0) {
    return (
      <div className="py-12">
        <div className="text-center bg-[#1c2128] rounded-2xl shadow-xl p-12 border border-[#30363d] max-w-2xl mx-auto">
          <CarIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">No exact matches found</h2>
          <p className="text-gray-400 mb-8">We couldn't find a car that matches all your specific preferences right now.</p>
          <div className="flex justify-center gap-4">
            <button 
              onClick={onRetake} 
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition"
            >
              Adjust Preferences
            </button>
            <button 
              onClick={() => navigate('/cars')} 
              className="bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-white font-bold py-3 px-6 rounded-xl transition"
            >
              Browse All Cars
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">🎯 SmartMatch™ Found {results.length} Cars!</h1>
        <p className="text-xl text-blue-300 font-medium">Based on your preferences — here are your best matches</p>
      </div>

      <div className="space-y-8">
        {results.map((match) => (
          <MatchCard 
            key={match.car._id} 
            match={match} 
            rank={match.rank} 
            onBookTestDrive={handleBookTestDrive} 
          />
        ))}
      </div>

      <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-16 pt-8 border-t border-[#30363d]">
        <button 
          onClick={onRetake} 
          className="flex items-center justify-center gap-2 w-full sm:w-auto bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-white font-bold py-3 px-8 rounded-xl transition shadow-lg"
        >
          <RefreshCw className="w-5 h-5 text-blue-400" /> Retake SmartMatch™
        </button>
        <button 
          onClick={() => navigate('/cars')} 
          className="flex items-center justify-center gap-2 w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition shadow-lg shadow-blue-900/20"
        >
          <CarIcon className="w-5 h-5 text-blue-200" /> Browse All Cars
        </button>
      </div>
    </div>
  );
};

export default SmartMatchResults;
