import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Car, Heart, ShoppingCart, Home, LogOut, User, Bell, Calendar, Package, Shield } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const getLinkClasses = (path) => {
    const baseClasses = "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors";
    if (isActive(path)) {
      return `${baseClasses} bg-[var(--sidebar-active-bg)] text-[var(--sidebar-text-active)] font-medium`;
    }
    return `${baseClasses} text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--text-primary)]`;
  };

  return (
    <div className="bg-[var(--bg-sidebar)] border-r border-[var(--sidebar-border)] w-64 min-h-screen p-6 flex flex-col">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="overflow-hidden">
            <h3 className="font-bold text-lg text-[var(--text-primary)] truncate">{user?.name}</h3>
            <p className="text-sm text-[var(--text-secondary)] truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        <Link to="/dashboard" className={getLinkClasses("/dashboard")}>
          <LayoutDashboard className="w-5 h-5" />
          <span>Dashboard</span>
        </Link>
        
        <Link to="/cars" className={getLinkClasses("/cars")}>
          <Car className="w-5 h-5" />
          <span>Browse Cars</span>
        </Link>
        
        <Link to="/favorites" className={getLinkClasses("/favorites")}>
          <Heart className="w-5 h-5" />
          <span>Favorites</span>
        </Link>
        
        <Link to="/cart" className={getLinkClasses("/cart")}>
          <ShoppingCart className="w-5 h-5" />
          <span>Cart</span>
        </Link>

        <Link to="/dashboard/price-alerts" className={getLinkClasses("/dashboard/price-alerts")}>
          <Bell className="w-5 h-5 text-blue-400" />
          <span>Price Alerts</span>
        </Link>

        <Link to="/user/bookings" className={getLinkClasses("/user/bookings")}>
          <Calendar className="w-5 h-5 text-orange-400" />
          <span>My Bookings</span>
        </Link>

        <Link to="/user/orders" className={getLinkClasses("/user/orders")}>
          <Package className="w-5 h-5 text-purple-400" />
          <span>My Orders</span>
        </Link>

        <Link to="/user/warranties" className={getLinkClasses("/user/warranties")}>
          <Shield className="w-5 h-5 text-teal-400" />
          <span>My Warranties</span>
        </Link>

        <Link to="/user/parts" className={getLinkClasses("/user/parts")}>
          <Package className="w-5 h-5 text-cyan-400" />
          <span>Buy Parts</span>
        </Link>

        <div className="border-t border-[var(--sidebar-border)] my-6"></div>
        
        <Link to="/" className={getLinkClasses("/")}>
          <Home className="w-5 h-5" />
          <span>Back to Site</span>
        </Link>
        
        <button 
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover-bg)] hover:text-red-500 transition-colors text-left"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
};

export default Sidebar;
