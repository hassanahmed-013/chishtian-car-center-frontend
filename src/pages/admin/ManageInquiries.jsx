import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Search, CheckCircle, AlertCircle, Clock, Trash2, Download, WifiOff, RefreshCw } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import InquiryList from '../../components/inquiries/InquiryList';
import InquiryDetail from '../../components/inquiries/InquiryDetail';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("React Error Boundary Caught:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-10 bg-red-900/20 text-red-400 font-mono text-xs whitespace-pre-wrap">
          <h1 className="text-xl font-bold mb-4">React Component Crashed</h1>
          <p>{this.state.error?.toString()}</p>
          <p className="mt-4">{this.state.error?.stack}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/inquiries`;
const authConfig = () => ({ 
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  withCredentials: true
});

const CountUp = ({ end, duration = 1 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (end === undefined || isNaN(end)) return;
    let startTime = null;
    let animationFrame;
    const startValue = count;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(startValue + (end - startValue) * ease);
      if (progress < 1) animationFrame = requestAnimationFrame(step);
      else setCount(end);
    };
    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);
  return <span>{Math.floor(count) || 0}</span>;
};

const KPICard = ({ title, value, color, icon: Icon }) => {
  const styles = {
    blue: 'from-blue-500/20 text-blue-400 border-blue-500/30 hover:border-blue-400',
    yellow: 'from-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:border-yellow-400',
    orange: 'from-orange-500/20 text-orange-400 border-orange-500/30 hover:border-orange-400',
    green: 'from-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:border-emerald-400',
  };
  const style = styles[color];

  return (
    <div className={`bg-[var(--bg-card)] border rounded-2xl p-5 relative overflow-hidden transition-all duration-300 group ${style}`}>
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${style.split(' ')[0]} to-transparent rounded-full blur-2xl opacity-40`} />
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-[var(--text-secondary)] mb-1">{title}</p>
          <p className="text-3xl font-black text-[var(--text-primary)]"><CountUp end={value || 0} /></p>
        </div>
        <div className={`p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] ${style.split(' ')[1]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {color === 'yellow' && value > 0 && (
        <span className="absolute bottom-4 right-4 w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse" />
      )}
    </div>
  );
};

export default function ManageInquiriesWrapper() {
  return (
    <ErrorBoundary>
      <ManageInquiries />
    </ErrorBoundary>
  );
}

function ManageInquiries() {
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState({ total: 0, new: 0, inProgress: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [live, setLive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(0);
  const [failCount, setFailCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [selectedId, setSelectedId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]); 
  const [isBulkActing, setIsBulkActing] = useState(false);

  const intervalRef = useRef(null);
  const tickRef = useRef(null);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/stats`, authConfig());
      setStats(res.data);
    } catch (err) {
      console.error('Stats fetch error:', err.message);
    }
  };

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [inqRes, statsRes] = await Promise.all([
        axios.get(API_URL, authConfig()),
        axios.get(`${API_URL}/stats`, authConfig())
      ]);
      
      if (silent && (inqRes.data || []).length > inquiries.length) {
        toast('New inquiry received', { icon: '📨', style: { borderRadius: '10px', background: '#161b22', color: '#fff' } });
      }

      let inqData = inqRes.data || [];
      if (!Array.isArray(inqData)) {
        if (inqData && Array.isArray(inqData.inquiries)) inqData = inqData.inquiries;
        else if (inqData && Array.isArray(inqData.data)) inqData = inqData.data;
        else inqData = [];
      }
      setInquiries(inqData);
      setStats(statsRes.data || { total: 0, new: 0, inProgress: 0, resolved: 0 });
      setLastUpdated(0);
      setLive(true);
      setError(null);
      setFailCount(0);
    } catch (err) {
      console.error('Fetch data failed:', err);
      if (err.response?.status === 401) {
        toast.error('Session expired. Redirecting to login.');
        return navigate('/admin/login');
      }
      setLive(false);
      setFailCount(prev => prev + 1);
      if (!silent) setError('Failed to load inquiries. Please try again.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [inquiries.length, navigate]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    clearInterval(intervalRef.current);
    if (failCount >= 3) return; // Stop polling after 3 failures

    intervalRef.current = setInterval(() => {
      fetchData(true);
    }, 30000);
    return () => clearInterval(intervalRef.current);
  }, [fetchData, failCount]);

  useEffect(() => {
    clearInterval(tickRef.current);
    if (live) {
      tickRef.current = setInterval(() => setLastUpdated(s => s + 1), 1000);
    }
    return () => clearInterval(tickRef.current);
  }, [live]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await axios.put(`${API_URL}/${id}/status`, { status }, authConfig());
      setInquiries(prev => prev.map(i => i._id === id ? res.data : i));
      fetchStats();
      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleUpdatePriority = async (id, priority) => {
    try {
      const res = await axios.put(`${API_URL}/${id}/priority`, { priority }, authConfig());
      setInquiries(prev => prev.map(i => i._id === id ? res.data : i));
      toast.success(`Priority updated to ${priority}`);
    } catch {
      toast.error('Failed to update priority');
    }
  };

  const handleReply = async (id, replyText) => {
    try {
      const res = await axios.put(`${API_URL}/${id}/reply`, { replyText }, authConfig());
      setInquiries(prev => prev.map(i => i._id === id ? res.data : i));
      fetchStats();
      toast.success('Reply sent successfully');
    } catch {
      toast.error('Failed to send reply');
      throw new Error('Failed');
    }
  };

  const toggleSelect = (id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleBulkResolve = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkActing(true);
    try {
      await Promise.all(selectedIds.map(id => axios.put(`${API_URL}/${id}/status`, { status: 'resolved' }, authConfig())));
      toast.success(`Resolved ${selectedIds.length} inquiries`);
      setSelectedIds([]);
      fetchData(true);
    } catch {
      toast.error('Some updates failed');
    } finally {
      setIsBulkActing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} inquiries permanently?`)) return;
    setIsBulkActing(true);
    try {
      await Promise.all(selectedIds.map(id => axios.delete(`${API_URL}/${id}`, authConfig())));
      toast.success(`Deleted ${selectedIds.length} inquiries`);
      setSelectedIds([]);
      if (selectedIds.includes(selectedId)) setSelectedId(null);
      fetchData(true);
    } catch {
      toast.error('Some deletions failed');
    } finally {
      setIsBulkActing(false);
    }
  };

  const exportCSV = () => {
    const headers = ['Name,Email,Phone,Subject,Type,Status,Priority,Date'];
    const rows = inquiries.map(i => 
      `"${i.name||''}","${i.email||''}","${i.phone||''}","${(i.subject||'').replace(/"/g, '""')}","${i.inquiryType||''}","${i.status||''}","${i.priority||'medium'}","${new Date(i.createdAt).toISOString()}"`
    );
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `inquiries_export_${new Date().getTime()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const filteredInquiries = inquiries.filter(i => {
    if (!i) return false;
    const q = searchTerm.toLowerCase();
    const matchSearch = !q || (i.name||'').toLowerCase().includes(q) || (i.email||'').toLowerCase().includes(q) || (i.subject||'').toLowerCase().includes(q);
    const matchCat = categoryFilter === 'all' || i.inquiryType === categoryFilter;
    const matchPri = priorityFilter === 'all' || (i.priority || 'medium') === priorityFilter;
    return matchSearch && matchCat && matchPri;
  });

  const selectedInquiry = inquiries.find(i => i._id === selectedId);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] p-6 space-y-8 font-sans">
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-400 font-bold">{error}</span>
          </div>
          <button onClick={() => fetchData()} className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight">Inquiries</h1>
            {live ? (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping absolute" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative" />
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Live</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/30 rounded-full">
                <WifiOff className="w-3.5 h-3.5 text-red-400" />
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                  {failCount >= 3 ? 'Disconnected' : 'Reconnecting...'}
                </span>
                {failCount >= 3 && (
                  <button onClick={() => fetchData()} className="ml-2 text-red-300 hover:text-[var(--text-primary)] transition">
                    <RefreshCw className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2 text-sm text-[var(--text-secondary)]">
            <span>Manage customer messages</span>
            {live && (
              <>
                <span className="text-[#30363d]">•</span>
                <span className="text-[var(--text-secondary)]">Last updated: {lastUpdated}s ago</span>
              </>
            )}
          </div>
        </div>
        
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl text-sm font-semibold hover:bg-[#30363d]/50 hover:text-[var(--text-primary)] transition shadow-lg">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Total Inquiries" value={stats?.total} color="blue" icon={Mail} />
        <KPICard title="New" value={stats?.new} color="yellow" icon={AlertCircle} />
        <KPICard title="In Progress" value={stats?.inProgress} color="orange" icon={Clock} />
        <KPICard title="Resolved" value={stats?.resolved} color="green" icon={CheckCircle} />
      </div>

      {/* Main Layout - Two Columns */}
      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-280px)] min-h-[600px]">
        
        {/* Left Panel - List */}
        <div className="w-full lg:w-[380px] shrink-0 flex flex-col gap-4">
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-3 flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
              <input 
                type="text" 
                placeholder="Search name, email, subject..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg pl-9 pr-4 py-2 text-[var(--text-primary)] placeholder-[#8b949e] focus:outline-none focus:border-blue-500/50 transition text-sm" 
              />
            </div>
            <div className="flex gap-2">
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="flex-1 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-500/50 cursor-pointer">
                <option value="all">All Categories</option>
                <option value="general">General</option>
                <option value="service">Service</option>
                <option value="cars">Cars</option>
                <option value="payment">Payment</option>
              </select>
              <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="flex-1 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-500/50 cursor-pointer">
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>

            <AnimatePresence>
              {selectedIds.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center justify-between bg-blue-600/20 border border-blue-500/30 p-2 rounded-lg"
                >
                  <span className="text-xs font-bold text-blue-400">{selectedIds.length} selected</span>
                  <div className="flex gap-2">
                    <button onClick={handleBulkResolve} disabled={isBulkActing} className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-500/30 transition tooltip" title="Mark Resolved">
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button onClick={handleBulkDelete} disabled={isBulkActing} className="p-1.5 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition tooltip" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <InquiryList 
            inquiries={filteredInquiries} 
            selectedId={selectedId} 
            onSelect={(inq) => setSelectedId(inq._id)} 
            loading={loading && inquiries.length === 0}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
          />
        </div>

        {/* Right Panel - Detail */}
        <div className="flex-1 min-w-0">
          <InquiryDetail 
            inquiry={selectedInquiry}
            onUpdateStatus={handleUpdateStatus}
            onUpdatePriority={handleUpdatePriority}
            onReply={handleReply}
          />
        </div>

      </div>
    </div>
  );
}
