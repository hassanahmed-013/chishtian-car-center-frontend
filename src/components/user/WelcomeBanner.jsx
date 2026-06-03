import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Sunrise, Calendar as CalendarIcon, Cloud, CloudRain, CloudLightning, CloudSnow, Wind } from 'lucide-react';

const WelcomeBanner = ({ userName }) => {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    fetch('https://wttr.in/Chishtian?format=j1')
      .then(res => res.json())
      .then(data => {
        if (data && data.current_condition && data.current_condition.length > 0) {
          const current = data.current_condition[0];
          setWeather({
            temp: current.temp_C,
            condition: current.weatherDesc[0]?.value || 'Clear',
          });
        }
      })
      .catch(err => console.error('Failed to fetch weather', err));
  }, []);

  const getWeatherIcon = (condition) => {
    if (!condition) return Cloud;
    const cond = condition.toLowerCase();
    if (cond.includes('rain') || cond.includes('drizzle')) return CloudRain;
    if (cond.includes('snow')) return CloudSnow;
    if (cond.includes('thunder')) return CloudLightning;
    if (cond.includes('wind')) return Wind;
    if (cond.includes('clear') || cond.includes('sun')) return Sun;
    return Cloud;
  };

  const WeatherIcon = getWeatherIcon(weather?.condition);
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good Morning', icon: Sunrise };
    if (hour < 18) return { text: 'Good Afternoon', icon: Sun };
    return { text: 'Good Evening', icon: Moon };
  };

  const { text, icon: GreetingIcon } = getGreeting();
  const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const today = new Date().toLocaleDateString(undefined, dateOptions);
  
  const firstName = userName?.split(' ')[0] || 'User';

  return (
    <>
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animated-gradient-bg {
          background: linear-gradient(-45deg, #0f2444, #1e3a5f, #0d1b3e, #162a4a);
          background-size: 400% 400%;
          animation: gradientShift 8s ease infinite;
        }
        @keyframes spinFast {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .wheel {
          transform-origin: center;
          animation: spinFast 1s linear infinite;
        }
      `}</style>
      
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-8 mb-6 text-white shadow-xl animated-gradient-bg"
      >
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -right-12 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-blue-200">
              <GreetingIcon className="w-5 h-5" />
              <span className="text-sm font-medium tracking-wide uppercase">{text}</span>
            </div>
            <h1 className="text-4xl font-black mb-2 text-white">
              Hello, {firstName}! 👋
            </h1>
            <p className="text-blue-100/80 text-lg">
              Welcome to Chishtian Car Center
            </p>
            
            <div className="flex flex-wrap items-center gap-4 mt-6">
              <div className="flex items-center gap-2 text-sm text-blue-200/80 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10 backdrop-blur-sm">
                <CalendarIcon className="w-4 h-4" />
                {today}
              </div>
              {weather && (
                <div className="flex items-center gap-2 text-sm text-blue-200/80 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10 backdrop-blur-sm">
                  <WeatherIcon className="w-4 h-4" />
                  {weather.temp}°C · {weather.condition} · Chishtian
                </div>
              )}
            </div>
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="hidden md:flex items-center justify-center shrink-0"
          >
            {/* Animated Car Icon */}
            <svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 24 24" fill="url(#carGradient)" className="drop-shadow-2xl">
              <defs>
                <linearGradient id="carGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
              <path d="M9 17h6"/>
              {/* Wheels */}
              <g className="wheel" style={{ transformOrigin: '7px 17px' }}>
                <circle cx="7" cy="17" r="2" fill="#1e293b"/>
                <circle cx="7" cy="17" r="0.5" fill="#e2e8f0"/>
                <line x1="7" y1="15" x2="7" y2="19" stroke="#94a3b8" strokeWidth="0.5"/>
                <line x1="5" y1="17" x2="9" y2="17" stroke="#94a3b8" strokeWidth="0.5"/>
              </g>
              <g className="wheel" style={{ transformOrigin: '17px 17px' }}>
                <circle cx="17" cy="17" r="2" fill="#1e293b"/>
                <circle cx="17" cy="17" r="0.5" fill="#e2e8f0"/>
                <line x1="17" y1="15" x2="17" y2="19" stroke="#94a3b8" strokeWidth="0.5"/>
                <line x1="15" y1="17" x2="19" y2="17" stroke="#94a3b8" strokeWidth="0.5"/>
              </g>
            </svg>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
};

export default WelcomeBanner;
