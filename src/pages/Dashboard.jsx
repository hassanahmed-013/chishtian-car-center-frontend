import { useState, useEffect, useRef } from 'react';
import ErrorBoundary from '../ErrorBoundary';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Car, User, Mail, Phone, MapPin, Edit3, Save, X, LogOut, Camera, Calendar, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { authAPI, appointmentsAPI, carsAPI, ordersAPI, userAPI, partsAPI } from '../services/api';
import toast from 'react-hot-toast';

// New Modular Components
import UserNavbar from '../components/user/UserNavbar';
import WelcomeBanner from '../components/user/WelcomeBanner';
import UserStatsRow from '../components/user/UserStatsRow';
import RecentActivity from '../components/user/RecentActivity';
import QuickActions from '../components/user/QuickActions';
import BookingCards from '../components/user/BookingCards';
import MyOrdersPreview from '../components/user/MyOrdersPreview';
import ProfileCard from '../components/user/ProfileCard';
import UpcomingBookingBanner from '../components/user/UpcomingBookingBanner';
import FavoritesPreview from '../components/user/FavoritesPreview';
import MyInquiries from '../components/user/MyInquiries';
import TodaySummary from '../components/user/TodaySummary';

const Dashboard = () => {
  const { user, updateProfile, logout, syncUser } = useAuth();
  const { cart, getTotal } = useCart();
  const { favorites } = useFavorites();
  
  const [bookings, setBookings] = useState([]);
  const [liveCars, setLiveCars] = useState([]);
  const [priceDrops, setPriceDrops] = useState([]);
  const [myGarage, setMyGarage] = useState([]);
  
  // Real-time Dashboard state
  const [stats, setStats] = useState({});
  const [activities, setActivities] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  
  const fetchDashboardData = async () => {
    try {
      if (!user) return;
      setStatsLoading(true);
      const statsRes = await userAPI.getDashboardStats();
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
        setLastUpdated(new Date());
      } else {
        // Fallback for older format if necessary
        setStats(statsRes.data);
      }
      
      const activityRes = await userAPI.getActivityTimeline(5);
      setActivities(activityRes.data);
      
      const bookingsRes = await appointmentsAPI.getMy();
      setBookings(bookingsRes.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      
      const [ordersRes, partOrdersRes] = await Promise.all([
        ordersAPI.getMy(),
        partsAPI.getMyOrders(),
      ]);
      const carOrders  = (ordersRes.data || [])
        .filter(o => o.status === 'completed')
        .map(o => ({ ...o, _type: 'car' }));
      const partOrders = (partOrdersRes.data?.orders || partOrdersRes.data || [])
        .filter(o => o.status === 'completed')
        .map(o => ({ ...o, _type: 'part' }));
      // Merge completed orders sorted by date for the preview
      const allOrders = [...carOrders, ...partOrders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setMyGarage(allOrders);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Poll every 30s as requested
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, [user, favorites.length, cart.length]);

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await appointmentsAPI.cancel(id);
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking cancelled');
    } catch (err) {
      toast.error('Failed to cancel booking');
    }
  };

  useEffect(() => {
    if (user && (cart.length > 0 || favorites.length > 0)) {
      carsAPI.getAll().then(res => {
        const activeCars = res.data;
        setLiveCars(activeCars);
        
        const notifiedKey = `priceDrops_${user._id}`;
        let notified = [];
        try { notified = JSON.parse(localStorage.getItem(notifiedKey)) || []; } catch(e) {}
        
        let newDrops = [];
        let allDrops = [];
        
        const trackItems = [...cart, ...favorites];
        
        trackItems.forEach(item => {
          const liveCar = activeCars.find(c => String(c._id) === String(item._id || item.id));
          if (liveCar && liveCar.price < item.price) {
            allDrops.push(liveCar._id);
            const dropId = `${liveCar._id}_${liveCar.price}`;
            if (!notified.includes(dropId)) {
              newDrops.push(liveCar);
              notified.push(dropId);
            }
          }
        });
        
        if (newDrops.length > 0) {
          localStorage.setItem(notifiedKey, JSON.stringify(notified));
          newDrops.forEach(car => {
            toast.success(`Price dropped for ${car.title}! Now PKR ${car.price.toLocaleString()}`, { duration: 6000, icon: '🔥' });
          });
        }
        
        setPriceDrops([...new Set(allDrops)]);
      }).catch(err => console.error("Failed to check price drops", err));
    }
  }, [user, cart.length, favorites.length]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] user-layout">
      {/* Top bar */}
      <UserNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome Banner */}
        <WelcomeBanner userName={user?.name} />
        
        <TodaySummary />
        
        <UpcomingBookingBanner bookings={bookings} setBookings={setBookings} />
        
        {/* Stats Row */}
        <UserStatsRow 
          stats={stats} 
          loading={statsLoading} 
          lastUpdated={lastUpdated} 
          onRefresh={fetchDashboardData} 
        />

        {/* Main Content - 3 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Column 1: Profile Card */}
          <div className="lg:col-span-1">
            <ProfileCard />
          </div>

          {/* Column 2: Recent Activity */}
          <div className="lg:col-span-1">
            <RecentActivity activities={activities} />
          </div>

          {/* Column 3: Quick Actions */}
          <div className="lg:col-span-1">
            <QuickActions />
          </div>

        </div>

        {/* Bottom Section - Bookings & Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <BookingCards bookings={bookings} onCancelBooking={handleCancelBooking} onBookingAdded={fetchDashboardData} />
          <MyOrdersPreview orders={myGarage} />
        </div>

        <FavoritesPreview />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <MyInquiries />
        </div>

      </div>
    </div>
  );
};

const DashboardWithErrorBoundary = () => (
  <ErrorBoundary>
    <Dashboard />
  </ErrorBoundary>
);

export default DashboardWithErrorBoundary;
