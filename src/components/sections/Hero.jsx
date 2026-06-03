import { Link } from "react-router-dom";
import { Search, ArrowRight, Sparkles } from 'lucide-react';

const Hero = () => {
  return (
    <div className="relative bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 text-[var(--text-primary)]">
      <div className="absolute inset-0 bg-black opacity-50"></div>
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200')"
        }}
      ></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            Find Your Dream Car
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-200">
            Premium Selection • Best Prices • Trusted Service
          </p>
          <p className="text-lg mb-12 max-w-2xl mx-auto">
            Discover the perfect vehicle from our extensive collection of luxury, sports, and family cars. 
            Your journey to excellence starts here at Chishtian Car Center.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
            <Link 
              to="/cars" 
              className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-lg font-semibold transition transform hover:scale-105 shadow-lg"
            >
              <Search className="w-5 h-5 mr-2" />
              Browse Cars
            </Link>
            <Link 
              to="/smartmatch" 
              className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-[var(--text-primary)] hover:from-emerald-600 hover:to-teal-700 rounded-lg text-lg font-semibold transition transform hover:scale-105 shadow-xl border border-emerald-400"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              SmartMatch™
            </Link>
            <Link 
              to="/contact" 
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-900 hover:bg-gray-100 rounded-lg text-lg font-semibold transition transform hover:scale-105 shadow-lg"
            >
              Contact Us
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="bg-[var(--bg-card)] bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
              <p className="text-3xl font-bold mb-1">500+</p>
              <p className="text-sm text-blue-200">Cars Available</p>
            </div>
            <div className="bg-[var(--bg-card)] bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
              <p className="text-3xl font-bold mb-1">50+</p>
              <p className="text-sm text-blue-200">Brands</p>
            </div>
            <div className="bg-[var(--bg-card)] bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
              <p className="text-3xl font-bold mb-1">1000+</p>
              <p className="text-sm text-blue-200">Happy Customers</p>
            </div>
            <div className="bg-[var(--bg-card)] bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
              <p className="text-3xl font-bold mb-1">15+</p>
              <p className="text-sm text-blue-200">Years Experience</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
