import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign, TrendingUp, ShoppingCart, XCircle,
  Receipt, Banknote, Activity, WifiOff
} from 'lucide-react';
import { reportsAPI } from '../../services/api';
import KPICard      from '../../components/reports/KPICard';
import MonthlyChart from '../../components/reports/MonthlyChart';
import TopCarsChart from '../../components/reports/TopCarsChart';
import OrdersPieChart from '../../components/reports/OrdersPieChart';
import ExportSection  from '../../components/reports/ExportSection';
import OrdersTable    from '../../components/reports/OrdersTable';

const PERIODS = [
  { key: '7d', label: '7D' },
  { key: '1m', label: '1M' },
  { key: '1y', label: '1Y' },
  { key: 'all', label: 'All' },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

export default function Reports() {
  const [period, setPeriod]       = useState('1m');
  const [year, setYear]           = useState(new Date().getFullYear());
  const [summary, setSummary]     = useState(null);
  const [monthly, setMonthly]     = useState([]);
  const [topCars, setTopCars]     = useState([]);
  const [loadingS, setLoadingS]   = useState(true);
  const [loadingM, setLoadingM]   = useState(true);
  const [loadingT, setLoadingT]   = useState(true);
  const [live, setLive]           = useState(true);   // true=Live, false=Reconnecting
  const [lastUpdated, setLastUpdated] = useState(0);  // seconds ago
  const intervalRef = useRef(null);
  const tickRef     = useRef(null);

  // ── Fetch summary ───────────────────────────────────────────────────────────
  const fetchSummary = useCallback(async (silent = false) => {
    if (!silent) setLoadingS(true);
    try {
      const res = await reportsAPI.getSummary(period);
      setSummary(res.data);
      setLastUpdated(0);
      setLive(true);
    } catch {
      setLive(false);
    } finally {
      if (!silent) setLoadingS(false);
    }
  }, [period]);

  // ── Fetch monthly chart ─────────────────────────────────────────────────────
  const fetchMonthly = useCallback(async () => {
    setLoadingM(true);
    try {
      const res = await reportsAPI.getMonthly(year);
      setMonthly(res.data.months || []);
    } catch { /* silent */ }
    finally { setLoadingM(false); }
  }, [year]);

  // ── Fetch top cars ──────────────────────────────────────────────────────────
  const fetchTopCars = useCallback(async () => {
    setLoadingT(true);
    try {
      const res = await reportsAPI.getTopCars(period);
      setTopCars(res.data || []);
    } catch { /* silent */ }
    finally { setLoadingT(false); }
  }, [period]);

  // ── Initial + period change ─────────────────────────────────────────────────
  useEffect(() => {
    fetchSummary();
    fetchTopCars();
  }, [fetchSummary, fetchTopCars]);

  useEffect(() => { fetchMonthly(); }, [fetchMonthly]);

  // ── Auto-refresh every 30s + socket ─────────────────────────────────────────
  useEffect(() => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      fetchSummary(true);
      fetchTopCars();
    }, 30000);

    let socket = null;
    import('socket.io-client').then(({ io }) => {
      const socketUrl =
        import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
      socket = io(socketUrl, { withCredentials: true });
      const refresh = () => {
        fetchSummary(true);
        fetchTopCars();
        fetchMonthly();
      };
      socket.on('dashboardUpdate', refresh);
      socket.on('analytics_update', refresh);
      socket.on('new_payment_processed', refresh);
    });

    return () => {
      clearInterval(intervalRef.current);
      if (socket) socket.disconnect();
    };
  }, [fetchSummary, fetchTopCars, fetchMonthly]);

  // ── "Last updated X seconds ago" ticker ────────────────────────────────────
  useEffect(() => {
    clearInterval(tickRef.current);
    tickRef.current = setInterval(() => setLastUpdated(s => s + 1), 1000);
    return () => clearInterval(tickRef.current);
  }, []);

  const kpis = [
    { icon: DollarSign, label: 'Total Revenue',       value: summary?.totalRevenue     || 0, color: 'green',  prefix: 'PKR ', growth: summary?.revenueGrowth, sub: `Cars PKR ${(summary?.carRevenue||0).toLocaleString()} + Parts PKR ${(summary?.partRevenue||0).toLocaleString()}` },
    { icon: TrendingUp, label: 'Total Profit',         value: summary?.totalProfit      || 0, color: 'blue',   prefix: 'PKR ', sub: 'Revenue − Car Costs − Part Costs − Expenses − Salaries' },
    { icon: ShoppingCart,label:'Total Orders',         value: summary?.totalOrders      || 0, color: 'purple', sub: `${summary?.completedOrders||0} completed · ${summary?.pendingOrders||0} pending` },
    { icon: XCircle,    label: 'Cancelled Orders',     value: summary?.cancelledOrders  || 0, color: 'red',    sub: 'Orders cancelled in period' },
    { icon: Receipt,    label: 'Total Expenses',       value: summary?.totalExpenses    || 0, color: 'orange', prefix: 'PKR ', sub: 'All expense categories' },
    { icon: Banknote,   label: 'Salaries Paid',        value: summary?.totalSalariesPaid|| 0, color: 'teal',   prefix: 'PKR ', sub: 'Paid salaries only' },
    { icon: Activity,   label: 'Total Car Cost Price', value: summary?.totalCarCosts    || 0, color: 'red',    prefix: 'PKR ', sub: 'Purchase cost of sold cars' },
    { icon: Activity,   label: 'Total Part Cost Price',value: summary?.totalPartCosts   || 0, color: 'red',    prefix: 'PKR ', sub: 'Purchase cost of sold parts' },
  ];

  return (
    <div className="p-6 min-h-screen bg-[var(--bg-primary)] space-y-6">

      {/* ── Header ── */}
      <motion.div {...fadeUp(0)} className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-[var(--text-primary)]">Reports</h1>
            {/* Live / Reconnecting badge */}
            {live ? (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-bold text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-red-500/10 border border-red-500/20 rounded-full text-xs font-bold text-red-400">
                <WifiOff className="w-3 h-3" />
                Reconnecting...
              </span>
            )}
          </div>
          <p className="text-[var(--text-secondary)] text-xs mt-1">
            Sales, profit/loss and business reports
            {live && <span className="ml-2 text-slate-600">· Updated {lastUpdated}s ago</span>}
          </p>
        </div>

        {/* Period filter */}
        <div className="flex items-center gap-2 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-1">
          {PERIODS.map(p => (
            <button key={p.key} onClick={() => setPeriod(p.key)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition active:scale-95 ${
                period === p.key ? 'bg-blue-600 text-[var(--text-primary)] shadow-[0_0_12px_rgba(59,130,246,0.4)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}>
              {p.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── KPI Cards ── */}
      <motion.div {...fadeUp(0.05)} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.slice(0, 4).map((k) => (
          <KPICard key={k.label} {...k} loading={loadingS} />
        ))}
      </motion.div>
      <motion.div {...fadeUp(0.07)} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.slice(4).map((k) => (
          <KPICard key={k.label} {...k} loading={loadingS} />
        ))}
      </motion.div>

      {/* ── Charts row ── */}
      <motion.div {...fadeUp(0.1)} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <MonthlyChart data={monthly} loading={loadingM} year={year} onYearChange={setYear} />
        <div className="grid grid-cols-1 gap-4">
          <TopCarsChart data={topCars} loading={loadingT} />
          <OrdersPieChart summary={summary} loading={loadingS} />
        </div>
      </motion.div>

      {/* ── Export section ── */}
      <motion.div {...fadeUp(0.15)}>
        <ExportSection period={period} year={year} summary={summary} />
      </motion.div>

      {/* ── Orders table ── */}
      <motion.div {...fadeUp(0.2)}>
        <OrdersTable period={period} />
      </motion.div>
    </div>
  );
}
