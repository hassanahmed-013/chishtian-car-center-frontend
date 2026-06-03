import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Car, LogOut, Bell, X, ShoppingCart, Heart, User as UserIcon, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationPanel from './NotificationPanel';

const UserNavbar = () => {
  const { logout, user } = useAuth();
  const { cart } = useCart();
  const { favorites } = useFavorites();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="user-navbar bg-[var(--bg-primary)] border-b border-[var(--border-color)] px-6 py-4 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
          <Car className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-[var(--text-primary)] tracking-wide">Chishtian Car Center</span>
      </div>
      <div className="flex items-center gap-4">
        <Link to="/cars" className="text-sm text-[var(--text-secondary)] hover:text-blue-400 transition px-3 py-1.5 rounded-lg hover:bg-[var(--bg-card)]/5 font-semibold hidden sm:block">Browse Cars</Link>
        
        {/* Cart Icon */}
        <Link to="/cart" className="relative p-2 text-[var(--text-secondary)] hover:text-emerald-400 transition rounded-lg hover:bg-[var(--bg-card)]/5">
          <ShoppingCart className="w-5 h-5" />
          {cart.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-[var(--bg-primary)]">
              {cart.length}
            </span>
          )}
        </Link>

        {/* Favorites Icon */}
        <Link to="/favorites" className="relative p-2 text-[var(--text-secondary)] hover:text-pink-400 transition rounded-lg hover:bg-[var(--bg-card)]/5 hidden sm:block">
          <Heart className="w-5 h-5" />
          {favorites.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-[var(--bg-primary)]">
              {favorites.length}
            </span>
          )}
        </Link>

        {/* Notification Panel */}
        <NotificationPanel />

        {/* User Avatar & Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 focus:outline-none"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="Profile" className="w-9 h-9 rounded-full object-cover border-2 border-[var(--border-color)]" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-inner">
                {getInitials(user?.name)}
              </div>
            )}
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-48 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-2xl py-1 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/50 flex items-center gap-3">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="Profile" className="w-8 h-8 rounded-full object-cover border border-[var(--border-color)] shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                      {getInitials(user?.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{user?.name}</p>
                    <p className="text-xs text-[var(--text-secondary)] truncate">{user?.email}</p>
                  </div>
                </div>
                
                <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)] transition">
                  <UserIcon className="w-4 h-4" /> My Profile
                </Link>
                <Link to="/settings" className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)] transition">
                  <Settings className="w-4 h-4" /> Settings
                </Link>
                
                <div className="h-px bg-[var(--border-color)] my-1"></div>
                
                <button 
                  onClick={logout} 
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition text-left"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default UserNavbar;
