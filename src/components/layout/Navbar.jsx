import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from 'react';
import { Menu, X, ShoppingCart, Heart, User, LogOut, Car, LayoutDashboard, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { favorites } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const linkClass = (path) => {
    return `hover:text-blue-200 transition-all duration-200 ${
      isActive(path) ? 'text-yellow-300 font-semibold border-b-2 border-yellow-300 pb-1' : ''
    }`;
  };

  return (
    <nav className="bg-gradient-to-r from-blue-900 via-blue-800 to-purple-900 text-[var(--text-primary)] shadow-2xl sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 text-2xl font-bold hover:text-yellow-300 transition-all duration-300 transform hover:scale-105">
            <Car className="w-8 h-8" />
            <span className="bg-gradient-to-r from-yellow-300 to-yellow-500 bg-clip-text text-transparent">Chishtian Car Center</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className={linkClass('/')}>Home</Link>
            <Link to="/cars" className={linkClass('/cars')}>Cars</Link>
            <Link to="/smartmatch" onClick={() => setIsOpen(false)} className={`flex items-center gap-2 px-3 py-2 rounded-md font-medium text-emerald-300 hover:text-emerald-200 hover:bg-white hover:bg-opacity-10 transition ${isActive('/smartmatch') ? 'bg-white bg-opacity-10 text-emerald-300' : ''}`}>
              <Sparkles className="w-4 h-4" /> SmartMatch™
            </Link>
            <Link to="/about" className={linkClass('/about')}>About</Link>
            <Link to="/services" className={linkClass('/services')}>Services</Link>
            <Link to="/contact" className={linkClass('/contact')}>Contact</Link>
            
            <Link to="/favorites" className="relative hover:text-blue-200 transition">
              <Heart className="w-6 h-6" />
              {favorites.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-[var(--text-primary)] text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative hover:text-blue-200 transition">
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-[var(--text-primary)] text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center space-x-4">
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="flex items-center space-x-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 px-4 py-2 rounded-lg hover:from-yellow-500 hover:to-orange-600 transition-all duration-300 font-semibold shadow-lg">
                    <LayoutDashboard className="w-5 h-5" />
                    <span>Admin Panel</span>
                  </Link>
                )}
                <Link to="/dashboard" className="flex items-center space-x-1 hover:text-yellow-300 transition-all duration-200">
                  <User className="w-5 h-5" />
                  <span className="font-medium">{user.name}</span>
                </Link>
                <button onClick={handleLogout} className="flex items-center space-x-1 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-all duration-300 shadow-lg">
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="hover:text-yellow-300 transition-all duration-200 font-medium">Login</Link>
                <Link to="/register" className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-6 py-2 rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300 font-semibold shadow-lg transform hover:scale-105">
                  Register
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 md:hidden">
            <Link to="/favorites" className="relative hover:text-blue-200 transition">
              <Heart className="w-6 h-6" />
              {favorites.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-[var(--text-primary)] text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>
            <Link to="/cart" className="relative hover:text-blue-200 transition">
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-[var(--text-primary)] text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </Link>
            <button onClick={() => setIsOpen(!isOpen)} className="ml-2">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link to="/" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>Home</Link>
            <Link to="/cars" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>Cars</Link>
            <Link to="/smartmatch" className="block py-2 text-emerald-300 font-bold hover:text-emerald-200 transition flex items-center gap-2" onClick={() => setIsOpen(false)}>
              <Sparkles className="w-4 h-4" /> SmartMatch™
            </Link>
            <Link to="/about" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>About</Link>
            <Link to="/services" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>Services</Link>
            <Link to="/contact" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>Contact</Link>
            <Link to="/favorites" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>
              Favorites ({favorites.length})
            </Link>
            <Link to="/cart" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>
              Cart ({cart.length})
            </Link>
            {user ? (
              <>
                <Link to="/dashboard" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>
                  Dashboard
                </Link>
                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="block py-2 hover:text-blue-200 transition w-full text-left">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>Login</Link>
                <Link to="/register" className="block py-2 hover:text-blue-200 transition" onClick={() => setIsOpen(false)}>Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
