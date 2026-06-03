import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-primary)]/95 border border-[var(--border-color)] p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-[var(--text-primary)] font-bold mb-2 pb-1 border-b border-[var(--border-color)]">{label}</p>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-purple-500" />
          <span className="text-[var(--text-secondary)] text-sm">New Customers:</span>
          <span className="text-[var(--text-primary)] font-bold font-mono text-base">
            {payload[0].value}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

// Customized dot for AreaChart to act as milestone markers for peaks
const CustomizedDot = (props) => {
  const { cx, cy, value, payload, index, data } = props;
  
  // Find max value in data to show a milestone marker
  const maxValue = Math.max(...data.map(d => d.Customers));
  
  if (value === maxValue && value > 0) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={6} stroke="#a855f7" strokeWidth={2} fill="#0d1117" className="animate-pulse" />
        <text x={cx} y={cy - 15} fill="#a855f7" fontSize={11} fontWeight="bold" textAnchor="middle">
          Peak: {value}
        </text>
      </g>
    );
  }
  
  return null;
};

export default function CustomerGrowthChart({ data, loading, total, year, onYearChange }) {
  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];

  const chartData = MONTHS.map((month, idx) => {
    const found = data?.find(d => d.month === idx + 1);
    return {
      month,
      Customers: found?.newCustomers || 0,
    };
  });

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 relative group hover:border-[#8b949e]/30 transition-colors duration-300">
      
      <div className="flex flex-wrap justify-between items-start mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Customer Growth</h2>
          </div>
          <p className="text-[var(--text-secondary)] text-sm ml-11">
            New registrations <span className="text-purple-400 font-bold ml-2">Total: {total || 0}</span>
          </p>
        </div>

        <select
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg px-4 py-2 text-sm font-semibold outline-none focus:border-purple-500/50 transition-colors cursor-pointer hover:bg-[#30363d]/30"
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
              <div key={i} className="flex-1 bg-[#30363d]/20 rounded-t-md animate-pulse" style={{ height: `${Math.max(10, Math.random() * 80)}%` }} />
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
            <AreaChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCustomers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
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
                dx={-10}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#30363d', strokeWidth: 1, strokeDasharray: '4 4' }} />
              <Area 
                type="monotone" 
                dataKey="Customers" 
                stroke="#a855f7" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorCustomers)" 
                activeDot={{ r: 6, strokeWidth: 0, fill: '#a855f7', className: 'animate-pulse' }}
                dot={(props) => <CustomizedDot {...props} data={chartData} />}
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
