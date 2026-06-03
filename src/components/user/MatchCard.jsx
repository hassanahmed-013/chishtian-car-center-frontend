import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Heart, Car as CarIcon, Calendar, Activity } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';

const badgeColors = {
  1: "from-yellow-400 to-yellow-600 border-yellow-300 text-yellow-900 shadow-[0_0_15px_rgba(250,204,21,0.5)]",
  2: "from-gray-300 to-gray-500 border-gray-200 text-gray-900 shadow-[0_0_15px_rgba(156,163,175,0.5)]",
  3: "from-orange-400 to-orange-700 border-orange-300 text-orange-950 shadow-[0_0_15px_rgba(251,146,60,0.5)]",
};

const badgeText = {
  1: "🏆 #1 Best Match",
  2: "🥈 #2 Great Match",
  3: "🥉 #3 Good Match",
};

const MatchCard = ({ match, rank, onBookTestDrive }) => {
  const { car, matchScore, matchReasons } = match;
  const { toggleFavorite, isFavorite } = useFavorites();
  const favKey = car._id;
  const images = car.images?.length > 0 ? car.images : [];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: rank * 0.2 }}
      className={`bg-[#1c2128] rounded-2xl shadow-xl overflow-hidden border ${rank === 1 ? 'border-yellow-500/50' : 'border-[#30363d]'} relative flex flex-col md:flex-row`}
    >
      {/* Rank Badge */}
      <div className={`absolute top-4 left-4 z-10 bg-gradient-to-r ${badgeColors[rank] || badgeColors[3]} px-4 py-1.5 rounded-full font-black text-sm border`}>
        {badgeText[rank] || `#${rank} Match`}
      </div>

      {/* Score Ring */}
      <div className="absolute top-4 right-4 z-10 bg-[#161b22]/90 backdrop-blur-sm p-2 rounded-xl border border-[#30363d] shadow-lg flex items-center gap-2">
        <div className="relative w-10 h-10 flex items-center justify-center">
          <svg className="w-10 h-10 transform -rotate-90">
            <circle cx="20" cy="20" r="16" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-700" />
            <circle cx="20" cy="20" r="16" stroke="currentColor" strokeWidth="4" fill="transparent"
              strokeDasharray={100} strokeDashoffset={100 - matchScore}
              className={`${matchScore >= 90 ? 'text-green-500' : matchScore >= 70 ? 'text-blue-500' : 'text-yellow-500'} transition-all duration-1000 ease-out`} 
            />
          </svg>
          <span className="absolute text-xs font-bold text-white">{matchScore}%</span>
        </div>
        <span className="text-xs font-semibold text-gray-300 tracking-wide uppercase">Match Score</span>
      </div>

      <div className="md:w-2/5 relative h-64 md:h-auto">
        {images.length > 0 ? (
          <img src={images[0]} alt={car.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
            <CarIcon className="w-20 h-20 text-gray-700" />
          </div>
        )}
      </div>

      <div className="p-6 md:w-3/5 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">{car.title}</h2>
              <p className="text-blue-400 font-bold text-xl">PKR {car.price?.toLocaleString()}</p>
            </div>
            {car.status === 'available' ? (
              <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase">Available</span>
            ) : (
              <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase">{car.status}</span>
            )}
          </div>
          
          <div className="flex gap-4 mt-4 mb-6">
            <span className="flex items-center gap-1.5 text-sm text-gray-400 bg-[#21262d] px-3 py-1.5 rounded-lg border border-[#30363d]">
              <Calendar className="w-4 h-4 text-blue-400" /> {car.year}
            </span>
            <span className="flex items-center gap-1.5 text-sm text-gray-400 bg-[#21262d] px-3 py-1.5 rounded-lg border border-[#30363d]">
              <Activity className="w-4 h-4 text-blue-400" /> {car.mileage ? `${car.mileage.toLocaleString()} km` : '0 km'}
            </span>
          </div>

          <div className="bg-[#21262d] border border-[#30363d] rounded-xl p-5 mb-6">
            <h4 className="font-bold text-blue-400 mb-3 text-xs uppercase tracking-wider">Why it's a match:</h4>
            <ul className="space-y-2.5">
              {matchReasons?.length > 0 ? (
                matchReasons.map((reason, i) => {
                  const cleanReason = reason.replace('✅ ', '');
                  return (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      {cleanReason}
                    </li>
                  );
                })
              ) : (
                <li className="flex items-start gap-2 text-sm text-gray-300 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  A great overall balanced choice for you.
                </li>
              )}
            </ul>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 mt-auto">
          <Link to={`/cars/${car._id}`} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center font-bold py-3 rounded-xl transition">
            View Details
          </Link>
          <button 
            onClick={() => onBookTestDrive(car)}
            className="flex-1 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-white text-center font-bold py-3 rounded-xl transition">
            Test Drive
          </button>
          <button 
            onClick={() => toggleFavorite({ ...car, id: favKey, name: car.title, image: images[0] })}
            className={`px-4 py-3 rounded-xl border transition flex items-center justify-center ${
              isFavorite(favKey) 
                ? 'bg-red-500/10 border-red-500/30 text-red-500' 
                : 'bg-[#21262d] border-[#30363d] text-gray-400 hover:text-white hover:bg-[#30363d]'
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite(favKey) ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default MatchCard;
