import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ChevronRight, ArrowLeft, RefreshCw, Car as CarIcon, 
  CheckCircle2, Sparkles, DollarSign, Users, Fuel, TrendingUp 
} from 'lucide-react';
import { carsAPI } from '../services/api';

const questions = [
  {
    id: 'budget',
    title: "What's your estimated budget?",
    icon: DollarSign,
    options: [
      { label: 'Under PKR 3,000,000', value: 'under_3m' },
      { label: 'PKR 3M - 5M', value: '3m_to_5m' },
      { label: 'PKR 5M - 10M', value: '5m_to_10m' },
      { label: 'Over PKR 10M', value: 'over_10m' },
    ]
  },
  {
    id: 'primaryUse',
    title: "What will be the primary use of the car?",
    icon: CarIcon,
    options: [
      { label: 'Daily Commute', value: 'commute' },
      { label: 'Family Trips', value: 'family' },
      { label: 'Off-road & Adventure', value: 'offroad' },
      { label: 'Luxury & Status', value: 'luxury' },
    ]
  },
  {
    id: 'familySize',
    title: "How many people usually travel with you?",
    icon: Users,
    options: [
      { label: 'Just me or 1 passenger (1-2)', value: 'small' },
      { label: 'A small family (3-4)', value: 'medium' },
      { label: 'A large family (5+)', value: 'large' },
    ]
  },
  {
    id: 'fuel',
    title: "Do you have a fuel preference?",
    icon: Fuel,
    options: [
      { label: 'Petrol', value: 'Petrol' },
      { label: 'Hybrid', value: 'Hybrid' },
      { label: 'Electric', value: 'Electric' },
      { label: 'Diesel', value: 'Diesel' },
      { label: "Doesn't Matter", value: 'any' },
    ]
  },
  {
    id: 'resale',
    title: "How important is Resale Value to you?",
    icon: TrendingUp,
    options: [
      { label: 'Very Important (Need a safe investment)', value: 'high' },
      { label: 'Somewhat Important', value: 'moderate' },
      { label: 'Not Important (I buy what I like)', value: 'low' },
    ]
  }
];

const HelpMeChoose = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [allCars, setAllCars] = useState([]);

  useEffect(() => {
    carsAPI.getAll().then(res => setAllCars(res.data.filter(c => c.status === 'available'))).catch(console.error);
  }, []);

  const handleSelect = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    if (currentStep < questions.length - 1) {
      setTimeout(() => setCurrentStep(prev => prev + 1), 400);
    } else {
      calculateResults({ ...answers, [questionId]: value });
    }
  };

  const calculateResults = (finalAnswers) => {
    setLoading(true);
    
    setTimeout(() => {
      let scoredCars = [];
      
      allCars.forEach(car => {
        let score = 0;
        let matchReasons = [];
        const price = car.price || 0;
        const brand = (car.brand || '').toLowerCase();
        const model = (car.model || '').toLowerCase();
        const bodyType = getBodyType(brand, model);

        // 1. Budget Scoring (Strict Filter)
        let priceMatch = false;
        if (finalAnswers.budget === 'under_3m' && price <= 3000000) { priceMatch = true; }
        else if (finalAnswers.budget === '3m_to_5m' && price > 3000000 && price <= 5000000) { priceMatch = true; }
        else if (finalAnswers.budget === '5m_to_10m' && price > 5000000 && price <= 10000000) { priceMatch = true; }
        else if (finalAnswers.budget === 'over_10m' && price > 10000000) { priceMatch = true; }
        
        // If the car does not fit the budget, completely ignore it
        if (!priceMatch) return;

        score += 30;
        matchReasons.push("Fits perfectly within your budget.");

        // 2. Primary Use
        if (finalAnswers.primaryUse === 'commute') {
          if (bodyType === 'hatchback' || bodyType === 'sedan') { score += 20; matchReasons.push("Great size for daily city driving."); }
          if (car.fuelType === 'Hybrid' || car.fuelType === 'Electric') { score += 10; matchReasons.push("Excellent fuel economy for commutes."); }
        } else if (finalAnswers.primaryUse === 'family') {
          if (bodyType === 'suv' || bodyType === 'minivan') { score += 20; matchReasons.push("Spacious interior ideal for family trips."); }
          else if (bodyType === 'sedan') { score += 10; }
        } else if (finalAnswers.primaryUse === 'offroad') {
          if (bodyType === 'suv' || brand === 'toyota' || brand === 'jeep') { score += 20; matchReasons.push("Rugged build capable of off-road adventures."); }
        } else if (finalAnswers.primaryUse === 'luxury') {
          if (['mercedes', 'bmw', 'audi', 'lexus', 'porsche'].includes(brand) || price > 8000000) { score += 25; matchReasons.push("Offers premium luxury and status."); }
        }

        // 3. Family Size
        if (finalAnswers.familySize === 'small') {
          if (bodyType === 'hatchback' || bodyType === 'sedan' || bodyType === 'coupe') score += 10;
        } else if (finalAnswers.familySize === 'medium') {
          if (bodyType === 'sedan' || bodyType === 'suv') score += 15;
        } else if (finalAnswers.familySize === 'large') {
          if (bodyType === 'suv' || bodyType === 'minivan') { score += 25; matchReasons.push("Has the seating capacity you need."); }
          else score -= 20; // Penalty if too small
        }

        // 4. Fuel
        if (finalAnswers.fuel !== 'any') {
          if (car.fuelType === finalAnswers.fuel) { 
            score += 15; 
            matchReasons.push(`Uses ${finalAnswers.fuel}, exactly as you preferred.`); 
          }
        } else {
          score += 5; // Free points if flexible
        }

        // 5. Resale Value
        const highResaleBrands = ['toyota', 'honda', 'suzuki', 'kia'];
        if (finalAnswers.resale === 'high') {
          if (highResaleBrands.includes(brand)) { score += 20; matchReasons.push(`Known for exceptional resale value in the market.`); }
          else score -= 10;
        } else if (finalAnswers.resale === 'moderate') {
          if (highResaleBrands.includes(brand)) score += 10;
        }

        scoredCars.push({ ...car, score, matchReasons });
      });

      // Sort by score descending and take top 3
      scoredCars.sort((a, b) => b.score - a.score);
      setResults(scoredCars.slice(0, 3));
      setLoading(false);
    }, 1500); // Fake delay for AI thinking effect
  };

  // Helper to infer body type from typical Pakistani market cars
  const getBodyType = (brand, model) => {
    const suvs = ['sportage', 'tucson', 'fortuner', 'prado', 'land cruiser', 'vezel', 'chr', 'cross', 'rx', 'lx', 'gl', 'x5', 'sorento'];
    const hatchbacks = ['alto', 'wagonr', 'cultus', 'swift', 'picanto', 'vitz', 'passo', 'mira'];
    const sedans = ['civic', 'corolla', 'city', 'yaris', 'sonata', 'elantra', 'accord', 'camry', 'c-class', '3 series'];
    
    if (suvs.some(s => model.includes(s))) return 'suv';
    if (hatchbacks.some(h => model.includes(h))) return 'hatchback';
    if (sedans.some(s => model.includes(s))) return 'sedan';
    return 'sedan'; // default assumption
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col items-center justify-center p-6">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
          <Sparkles className="w-16 h-16 text-blue-600 mb-6" />
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analyzing Inventory...</h2>
        <p className="text-[var(--text-secondary)]">Our AI is crunching the numbers to find your perfect match.</p>
      </div>
    );
  }

  if (results) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Your Perfect Matches</h1>
            <p className="text-xl text-gray-600">Based on your answers, here are the top 3 cars we recommend.</p>
          </div>

          <div className="space-y-8">
            {results.map((car, index) => (
              <motion.div key={car._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.2 }}
                className="bg-[var(--bg-card)] rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row border border-gray-100 relative">
                
                {/* Badge for #1 match */}
                {index === 0 && (
                  <div className="absolute top-4 left-4 z-10 bg-gradient-to-r from-yellow-400 to-yellow-600 text-[var(--text-primary)] px-4 py-1.5 rounded-full font-bold shadow-lg flex items-center gap-2 text-sm">
                    <Sparkles className="w-4 h-4" /> Top Recommendation
                  </div>
                )}
                {/* Match Percentage */}
                <div className="absolute top-4 right-4 z-10 bg-[var(--bg-card)]/90 backdrop-blur text-blue-700 px-3 py-1 rounded-lg font-black shadow text-sm border border-blue-100">
                  {Math.min(99, Math.max(50, car.score + 20))}% Match
                </div>

                <div className="md:w-2/5 relative h-64 md:h-auto">
                  {car.images?.length > 0 ? (
                    <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                      <CarIcon className="w-20 h-20 text-[var(--text-primary)]/50" />
                    </div>
                  )}
                </div>
                <div className="p-8 md:w-3/5 flex flex-col">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{car.title}</h2>
                    <p className="text-blue-600 font-bold text-xl mb-6">PKR {car.price?.toLocaleString()}</p>
                    
                    <div className="bg-blue-50 rounded-xl p-5 mb-6">
                      <h4 className="font-bold text-blue-900 mb-3 text-sm uppercase tracking-wider">Why it fits you:</h4>
                      <ul className="space-y-2">
                        {car.matchReasons?.length > 0 ? (
                          car.matchReasons.map((reason, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-blue-800">
                              <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                              {reason}
                            </li>
                          ))
                        ) : (
                          <li className="flex items-start gap-2 text-sm text-blue-800">
                            <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                            A great overall balanced car.
                          </li>
                        )}
                      </ul>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="text-center p-3 bg-[var(--bg-primary)] rounded-lg">
                        <p className="text-xs text-[var(--text-secondary)] mb-1">Fuel</p>
                        <p className="font-semibold text-gray-900 text-sm">{car.fuelType}</p>
                      </div>
                      <div className="text-center p-3 bg-[var(--bg-primary)] rounded-lg">
                        <p className="text-xs text-[var(--text-secondary)] mb-1">Year</p>
                        <p className="font-semibold text-gray-900 text-sm">{car.year}</p>
                      </div>
                      <div className="text-center p-3 bg-[var(--bg-primary)] rounded-lg">
                        <p className="text-xs text-[var(--text-secondary)] mb-1">Mileage</p>
                        <p className="font-semibold text-gray-900 text-sm">{car.mileage ? `${car.mileage}km` : '0km'}</p>
                      </div>
                    </div>
                  </div>
                  
                  <Link to={`/cars/${car._id || car.id}`} className="block w-full text-center bg-gray-900 hover:bg-black text-[var(--text-primary)] font-bold py-3 rounded-xl transition">
                    View Full Details
                  </Link>
                </div>
              </motion.div>
            ))}

            {results.length === 0 && (
              <div className="text-center py-12 bg-[var(--bg-card)] rounded-2xl shadow">
                <p className="text-xl text-[var(--text-secondary)]">We couldn't find a perfect match right now.</p>
                <button onClick={() => { setResults(null); setCurrentStep(0); setAnswers({}); }} className="mt-4 text-blue-600 hover:underline">Try different answers</button>
              </div>
            )}
          </div>

          <div className="text-center mt-12">
            <button onClick={() => { setResults(null); setCurrentStep(0); setAnswers({}); }} 
              className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-gray-900 transition font-medium">
              <RefreshCw className="w-5 h-5" /> Retake Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentStep];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[var(--bg-card)] rounded-3xl shadow-xl overflow-hidden min-h-[500px] flex flex-col relative">
        {/* Progress Bar */}
        <div className="h-2 bg-gray-100 w-full">
          <div 
            className="h-full bg-blue-600 transition-all duration-500 ease-out"
            style={{ width: `${((currentStep) / questions.length) * 100}%` }}
          />
        </div>

        <div className="p-8 md:p-12 flex-1 flex flex-col">
          {currentStep > 0 && (
            <button onClick={() => setCurrentStep(prev => prev - 1)} className="absolute top-8 left-8 text-gray-400 hover:text-gray-900 transition">
              <ArrowLeft className="w-6 h-6" />
            </button>
          )}

          <div className="text-center mb-10 mt-8">
            <p className="text-blue-600 font-bold tracking-widest uppercase text-sm mb-2">Step {currentStep + 1} of {questions.length}</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">{currentQ.title}</h2>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 gap-4"
              >
                {currentQ.options.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelect(currentQ.id, option.value)}
                    className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 flex items-center justify-between group ${
                      answers[currentQ.id] === option.value 
                        ? 'border-blue-600 bg-blue-50 text-blue-900' 
                        : 'border-[var(--border-color)] hover:border-blue-300 hover:bg-[var(--bg-primary)]'
                    }`}
                  >
                    <span className="text-lg font-medium">{option.label}</span>
                    <ChevronRight className={`w-6 h-6 ${answers[currentQ.id] === option.value ? 'text-blue-600' : 'text-gray-300 group-hover:text-blue-400'}`} />
                  </button>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpMeChoose;
