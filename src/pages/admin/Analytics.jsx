import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { WifiOff, Activity } from 'lucide-react';
import { analyticsAPI } from '../../services/api';
import KPICards from '../../components/analytics/KPICards';
import RevenueChart from '../../components/analytics/RevenueChart';
import PaymentMethodsChart from '../../components/analytics/PaymentMethodsChart';
import OrderStatusChart from '../../components/analytics/OrderStatusChart';
import CustomerGrowthChart from '../../components/analytics/CustomerGrowthChart';
import TopCarsChart from '../../components/analytics/TopCarsChart';
import PerformanceSummary from '../../components/analytics/PerformanceSummary';
import SalesFunnel from '../../components/analytics/SalesFunnel';
import RecentActivity from '../../components/analytics/RecentActivity';

const PERIODS = [
  { key: '7d', label: '7D' },
  { key: '1m', label: '1M' },
  { key: '1y', label: '1Y' },
  { key: 'all', label: 'All' },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.25, 0.1, 0.25, 1] },
});

export default function Analytics() {
  const [period, setPeriod] = useState('1m');
  const [year, setYear] = useState(new Date().getFullYear());
  const [live, setLive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(0);

  // Data states
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [payMethods, setPayMethods] = useState([]);
  const [orderStatus, setOrderStatus] = useState([]);
  const [custGrowth, setCustGrowth] = useState({ months: [], total: 0 });
  const [topCars, setTopCars] = useState([]);
  const [perfSummary, setPerfSummary] = useState(null);
  const [funnel, setFunnel] = useState([]);
  const [activity, setActivity] = useState([]);

  // Loading states
  const [loadS, setLoadS] = useState(true);
  const [loadM, setLoadM] = useState(true);
  const [loadP, setLoadP] = useState(true);
  const [loadO, setLoadO] = useState(true);
  const [loadC, setLoadC] = useState(true);
  const [loadT, setLoadT] = useState(true);
  const [loadF, setLoadF] = useState(true);
  const [loadAct, setLoadAct] = useState(true);
  const [refreshingAct, setRefreshingAct] = useState(false);

  const intervalRef = useRef(null);
  const tickRef = useRef(null);

  // ── Fetch all data ──────────────────────────────────────────────────────────
  const fetchSummary = useCallback(async (silent = false) => {
    if (!silent) setLoadS(true);
    try {
      const res = await analyticsAPI.getSummary(period);
      setSummary(res.data);
      setLastUpdated(0);
      setLive(true);
    } catch {
      setLive(false);
    } finally {
      if (!silent) setLoadS(false);
    }
  }, [period]);

  const fetchMonthly = useCallback(async () => {
    setLoadM(true);
    try {
      const r = await analyticsAPI.getMonthlyRevenue(year);
      setMonthly(r.data.months || []);
    } catch {} finally {
      setLoadM(false);
    }
  }, [year]);

  const fetchPayMethods = useCallback(async () => {
    setLoadP(true);
    try {
      const r = await analyticsAPI.getPaymentMethods(period);
      setPayMethods(r.data.data || []);
    } catch {} finally {
      setLoadP(false);
    }
  }, [period]);

  const fetchOrderStatus = useCallback(async () => {
    setLoadO(true);
    try {
      const r = await analyticsAPI.getOrderStatus(period);
      setOrderStatus(r.data.data || []);
    } catch {} finally {
      setLoadO(false);
    }
  }, [period]);

  const fetchCustGrowth = useCallback(async () => {
    setLoadC(true);
    try {
      const r = await analyticsAPI.getCustomerGrowth(year);
      setCustGrowth({ months: r.data.months || [], total: r.data.total || 0 });
    } catch {} finally {
      setLoadC(false);
    }
  }, [year]);

  const fetchTopCars = useCallback(async () => {
    setLoadT(true);
    try {
      const r = await analyticsAPI.getTopCars(period);
      setTopCars(r.data || []);
    } catch {} finally {
      setLoadT(false);
    }
  }, [period]);

  const fetchPerf = useCallback(async () => {
    setLoadF(true);
    try {
      const r = await analyticsAPI.getPerformanceSummary(period);
      setPerfSummary(r.data);
    } catch {} finally {
      setLoadF(false);
    }
  }, [period]);

  const fetchFunnel = useCallback(async () => {
    try {
      const r = await analyticsAPI.getSalesFunnel(period);
      setFunnel(r.data || []);
    } catch {}
  }, [period]);

  const fetchActivity = useCallback(async (silent = false) => {
    if (!silent) setLoadAct(true);
    else setRefreshingAct(true);
    try {
      const r = await analyticsAPI.getRecentActivity(10);
      setActivity(r.data || []);
    } catch {} finally {
      setLoadAct(false);
      setRefreshingAct(false);
    }
  }, []);

  // ── Initial load on period change ───────────────────────────────────────────
  useEffect(() => {
    fetchSummary();
    fetchPayMethods();
    fetchOrderStatus();
    fetchTopCars();
    fetchPerf();
    fetchFunnel();
  }, [fetchSummary, fetchPayMethods, fetchOrderStatus, fetchTopCars, fetchPerf, fetchFunnel]);

  useEffect(() => {
    fetchMonthly();
    fetchCustGrowth();
  }, [fetchMonthly, fetchCustGrowth]);

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity]);

  // ── Auto-refresh every 30s ──────────────────────────────────────────────────
  useEffect(() => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      fetchSummary(true);
      fetchActivity(true);
    }, 30000);
    return () => clearInterval(intervalRef.current);
  }, [fetchSummary, fetchActivity]);

  // ── Seconds ticker ──────────────────────────────────────────────────────────
  useEffect(() => {
    clearInterval(tickRef.current);
    tickRef.current = setInterval(() => setLastUpdated(s => s + 1), 1000);
    return () => clearInterval(tickRef.current);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] p-6 space-y-8 font-sans">
      
      {/* ── Header ── */}
      <motion.div {...fadeUp(0)} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight">Analytics</h1>
            {live ? (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping absolute" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative" />
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Live</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 border border-red-500/30 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                <WifiOff className="w-3.5 h-3.5 text-red-400" />
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Reconnecting...</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2 text-sm text-[var(--text-secondary)]">
            <Activity className="w-4 h-4" />
            <span>Business performance overview</span>
            {live && (
              <>
                <span className="text-[#30363d]">•</span>
                <span className="text-[var(--text-secondary)]">Last updated: {lastUpdated}s ago</span>
              </>
            )}
          </div>
        </div>

        {/* Period filter */}
        <div className="flex items-center bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-1 shadow-lg">
          {PERIODS.map(p => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ease-in-out ${
                period === p.key
                  ? 'bg-blue-600 text-[var(--text-primary)] shadow-[0_0_15px_rgba(37,99,235,0.5)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#30363d]/50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── KPI Cards ── */}
      <motion.div {...fadeUp(0.1)}>
        <KPICards data={summary} loading={loadS} />
      </motion.div>

      {/* ── Main Charts Row ── */}
      <motion.div {...fadeUp(0.2)} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart data={monthly} loading={loadM} year={year} onYearChange={setYear} />
        <CustomerGrowthChart data={custGrowth.months} loading={loadC} total={custGrowth.total} year={year} onYearChange={setYear} />
      </motion.div>

      {/* ── Secondary Charts Row ── */}
      <motion.div {...fadeUp(0.3)} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <PaymentMethodsChart data={payMethods} loading={loadP} />
        <OrderStatusChart data={orderStatus} loading={loadO} />
        <TopCarsChart data={topCars} loading={loadT} />
      </motion.div>

      {/* ── Performance Summary ── */}
      <motion.div {...fadeUp(0.4)}>
        <PerformanceSummary data={perfSummary} loading={loadF} />
      </motion.div>

      {/* ── Funnel & Activity Row ── */}
      <motion.div {...fadeUp(0.5)} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesFunnel data={funnel} loading={!funnel.length && loadF} />
        </div>
        <div className="lg:col-span-1">
          <RecentActivity data={activity} loading={loadAct} onRefresh={() => fetchActivity(true)} refreshing={refreshingAct} />
        </div>
      </motion.div>

    </div>
  );
}
