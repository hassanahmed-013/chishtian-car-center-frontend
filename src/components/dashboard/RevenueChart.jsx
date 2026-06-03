import { useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-3 rounded-lg shadow-xl">
        <p className="text-[var(--text-primary)] font-bold mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-semibold flex items-center gap-2" style={{ color: entry.color }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}: PKR {entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const RevenueChart = ({ data, year, onYearChange }) => {
  const [view, setView] = useState('This Year'); // Just for UI toggle, actual data comes from parent

  const hasData = data && data.some(d => d.revenue > 0 || d.expenses > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 lg:col-span-2 flex flex-col h-[400px]"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Revenue Overview</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Monthly revenue vs expenses</p>
        </div>
        <div className="flex bg-[var(--bg-primary)] rounded-lg p-1 border border-[var(--border-color)]">
          <button
            onClick={() => { setView('This Year'); onYearChange(new Date().getFullYear()); }}
            className={`text-xs font-semibold px-3 py-1.5 rounded-md transition ${view === 'This Year' ? 'bg-blue-600/20 text-blue-400' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            This Year
          </button>
          <button
            onClick={() => { setView('Last Year'); onYearChange(new Date().getFullYear() - 1); }}
            className={`text-xs font-semibold px-3 py-1.5 rounded-md transition ${view === 'Last Year' ? 'bg-blue-600/20 text-blue-400' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            Last Year
          </button>
        </div>
      </div>

      <div className="flex-1 relative">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#8b949e" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false}
              />
              <YAxis 
                stroke="#8b949e" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(value) => `PKR ${(value / 1000)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                name="Revenue" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
              <Area 
                type="monotone" 
                dataKey="expenses" 
                name="Expenses" 
                stroke="#f97316" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorExpenses)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--text-secondary)]">
            <p className="text-sm font-semibold">No revenue data yet for {year}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default RevenueChart;
