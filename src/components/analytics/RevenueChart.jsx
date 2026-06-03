import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-primary)]/95 border border-[var(--border-color)] p-4 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-[var(--text-primary)] font-bold mb-3 pb-2 border-b border-[var(--border-color)]">{label}</p>
        <div className="space-y-2">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-[var(--text-secondary)] text-sm">{entry.name}:</span>
              <span className="text-[var(--text-primary)] font-bold font-mono">
                PKR {entry.value.toLocaleString('en-PK')}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function RevenueChart({ data, loading, year, onYearChange }) {
  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];

  const chartData = MONTHS.map((month, idx) => {
    const found = data?.find(d => d.month === idx + 1);
    return {
      month,
      Revenue: found?.revenue || 0,
      Payments: found?.payments || 0,
    };
  });

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 relative group hover:border-[#8b949e]/30 transition-colors duration-300">
      
      <div className="flex flex-wrap justify-between items-start mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Revenue Overview</h2>
          </div>
          <p className="text-[var(--text-secondary)] text-sm ml-11">Monthly revenue vs collected payments</p>
        </div>

        <select
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg px-4 py-2 text-sm font-semibold outline-none focus:border-blue-500/50 transition-colors cursor-pointer hover:bg-[#30363d]/30"
        >
          {years.map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="h-[350px] w-full flex items-center justify-center relative overflow-hidden rounded-xl">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/10 to-transparent z-10" />
          <div className="w-full h-full border-b border-l border-[var(--border-color)]/50 flex items-end px-4 gap-2">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="flex-1 bg-[#30363d]/20 rounded-t-md animate-pulse" style={{ height: `${Math.max(20, Math.random() * 100)}%` }} />
            ))}
          </div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-[350px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPayments" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
              <XAxis 
                dataKey="month" 
                stroke="#8b949e" 
                fontSize={12} 
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#8b949e" 
                fontSize={12} 
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `PKR ${(value / 1000).toFixed(0)}k`}
                dx={-10}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#30363d', strokeWidth: 1, strokeDasharray: '4 4' }} />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '13px', color: '#8b949e' }} />
              <Area 
                type="monotone" 
                dataKey="Revenue" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
                activeDot={{ r: 6, strokeWidth: 0, fill: '#3b82f6', className: 'animate-pulse' }}
                animationDuration={1500}
              />
              <Area 
                type="monotone" 
                dataKey="Payments" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorPayments)" 
                activeDot={{ r: 6, strokeWidth: 0, fill: '#10b981', className: 'animate-pulse' }}
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
