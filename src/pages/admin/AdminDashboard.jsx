import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

// Components
import KPICards from '../../components/dashboard/KPICards';
import RevenueChart from '../../components/dashboard/RevenueChart';
import CarStatusCards from '../../components/dashboard/CarStatusCards';
import QuickActions from '../../components/dashboard/QuickActions';
import RecentOrders from '../../components/dashboard/RecentOrders';
import RecentCustomers from '../../components/dashboard/RecentCustomers';
import TodaySummary from '../../components/dashboard/TodaySummary';
import DashboardSkeleton from '../../components/dashboard/DashboardSkeleton';
import RecentActivity from '../../components/dashboard/RecentActivity';
import LowStockAlert from '../../components/dashboard/LowStockAlert';

const getGreeting = (name) => {
  const hour = new Date().getHours();
  const firstName = name ? name.split(' ')[0] : 'Admin';
  if (hour < 12) return `Good Morning, ${firstName}`;
  if (hour < 18) return `Good Afternoon, ${firstName}`;
  return `Good Evening, ${firstName}`;
};

const AdminDashboard = () => {
  const { user } = useAuth();
  
  // State
  const [loading, setLoading] = useState(true);
  const [liveStatus, setLiveStatus] = useState('connecting'); // 'live', 'connecting', 'error'
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [timeSinceUpdate, setTimeSinceUpdate] = useState(0);
  
  // Data State
  const [stats, setStats] = useState(null);
  const [todaySummary, setTodaySummary] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [chartYear, setChartYear] = useState(new Date().getFullYear());
  const [carStatus, setCarStatus] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentCustomers, setRecentCustomers] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  const fetchFastData = async (isInitial = false) => {
    try {
      if (isInitial) setLiveStatus('connecting');
      const [statsRes, todayRes, statusRes, activityRes] = await Promise.all([
        dashboardAPI.getStats().catch(() => ({ data: null })),
        dashboardAPI.getTodaySummary().catch(() => ({ data: null })),
        dashboardAPI.getCarStatus().catch(() => ({ data: null })),
        dashboardAPI.getRecentActivity().catch(() => ({ data: [] }))
      ]);
      setStats(statsRes.data);
      setTodaySummary(todayRes.data);
      setCarStatus(statusRes.data);
      setRecentActivity(activityRes.data || []);
      setLiveStatus('live');
      setLastUpdated(new Date());
      setTimeSinceUpdate(0);
    } catch (error) {
      console.error('Failed to fetch fast data', error);
      setLiveStatus('error');
      if (!isInitial) toast.error('Failed to refresh data', { id: 'dash-err-fast' });
    }
  };

  // Fetch slow-changing lists & charts
  const fetchSlowData = async () => {
    try {
      const [ordersRes, customersRes, revenueRes] = await Promise.all([
        dashboardAPI.getRecentOrders().catch(() => ({ data: [] })),
        dashboardAPI.getRecentCustomers().catch(() => ({ data: [] })),
        dashboardAPI.getRevenueChart(chartYear).catch(() => ({ data: [] }))
      ]);
      setRecentOrders(ordersRes.data || []);
      setRecentCustomers(customersRes.data || []);
      setRevenueData(revenueRes.data || []);
    } catch (error) {
      console.error('Failed to fetch slow data', error);
      toast.error('Failed to refresh lists', { id: 'dash-err-slow' });
    }
  };

  // Handle Chart year change manually
  useEffect(() => {
    if (!loading) {
      dashboardAPI.getRevenueChart(chartYear)
        .then(res => setRevenueData(res.data))
        .catch(err => toast.error('Failed to load chart data'));
    }
  }, [chartYear]);

  // Initial Load & Polling
  useEffect(() => {
    let isMounted = true;
    let newSocket = null;
    
    const init = async () => {
      setLoading(true);
      await fetchFastData(true);
      await fetchSlowData();
      if (isMounted) setLoading(false);
    };

    init();

    // Setup polling for critical fast-changing data
    const fastInterval = setInterval(() => {
      fetchFastData(false);
      fetchSlowData();
    }, 30000);

    // Setup Socket.io for Real-time Activity Feed
    import('socket.io-client').then(({ io }) => {
      const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
      newSocket = io(socketUrl, {
        withCredentials: true,
      });

      newSocket.on("new_activity", (activity) => {
        setRecentActivity(prev => {
          const updated = [activity, ...prev];
          return updated.slice(0, 8);
        });
        fetchFastData(false);
        fetchSlowData();
      });

      const refreshAll = () => {
        fetchFastData(false);
        fetchSlowData();
        setLastUpdated(new Date());
        setTimeSinceUpdate(0);
      };

      newSocket.on("dashboardUpdate", refreshAll);
      newSocket.on("analytics_update", refreshAll);
      newSocket.on("new_payment_processed", refreshAll);
    });

    // Update 'time since' counter every minute
    const timerInterval = setInterval(() => {
      setTimeSinceUpdate(prev => prev + 1);
    }, 60000);

    return () => {
      isMounted = false;
      clearInterval(fastInterval);
      clearInterval(timerInterval);
      if (newSocket) newSocket.disconnect();
    };
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">{getGreeting(user?.name)}</h1>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Here is what's happening at Chishtian Car Center today.</p>
        </div>
        <div className="flex items-center gap-4 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl px-4 py-2">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Status</span>
            <span className="text-xs text-[var(--text-secondary)]">Updated {timeSinceUpdate}s ago</span>
          </div>
          <div className="h-6 w-px bg-[#30363d]" />
          <div className="flex items-center gap-2">
            {liveStatus === 'live' && (
              <>
                <div className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </div>
                <span className="text-xs text-emerald-400 font-bold tracking-widest uppercase">Live</span>
              </>
            )}
            {liveStatus === 'connecting' && (
              <>
                <Activity className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
                <span className="text-xs text-yellow-500 font-bold tracking-widest uppercase">Connecting</span>
              </>
            )}
            {liveStatus === 'error' && (
              <>
                <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-xs text-red-500 font-bold tracking-widest uppercase">Offline</span>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Alert */}
      <LowStockAlert lowStockCars={carStatus?.lowStock} />

      {/* Top Strip */}
      <TodaySummary summary={todaySummary} />

      {/* KPIs Grid */}
      <KPICards stats={stats} />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-6 flex flex-col h-full">
          <RevenueChart data={revenueData} year={chartYear} onYearChange={setChartYear} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
            <CarStatusCards carStatus={carStatus} />
            <QuickActions />
          </div>
        </div>

        {/* Right Column (Span 1) */}
        <div className="lg:col-span-1 flex flex-col h-full">
          <RecentActivity activities={recentActivity} />
        </div>
      </div>

      {/* Bottom Grids */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <RecentOrders orders={recentOrders} />
        <RecentCustomers customers={recentCustomers} />
      </div>

    </div>
  );
};

export default AdminDashboard;
