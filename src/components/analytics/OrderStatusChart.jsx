import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { motion } from 'framer-motion';
import { ListChecks } from 'lucide-react';

const STATUS_COLORS = {
  pending: '#f59e0b',    // yellow
  confirmed: '#3b82f6',  // blue
  completed: '#10b981',  // green
  cancelled: '#ef4444',  // red
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[var(--bg-primary)]/95 border border-[var(--border-color)] p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[data.status.toLowerCase()] }} />
          <p className="text-[var(--text-primary)] font-bold capitalize">{data.status}</p>
        </div>
        <p className="text-[var(--text-secondary)] text-sm ml-5">
          <span className="font-bold text-[var(--text-primary)] text-base">{data.count}</span> orders
        </p>
        <p className="text-[var(--text-secondary)] text-xs ml-5">{data.pct}% of total</p>
      </div>
    );
  }
  return null;
};

// Custom Label to display Count + Percentage inside/end of bar
const CustomLabel = (props) => {
  const { x, y, width, height, value, index, data } = props;
  const isSmall = width < 60;
  return (
    <text
      x={x + width + (isSmall ? 10 : -10)}
      y={y + height / 2}
      fill={isSmall ? '#8b949e' : '#ffffff'}
      textAnchor={isSmall ? 'start' : 'end'}
      dominantBaseline="central"
      className={`text-xs font-bold pointer-events-none ${isSmall ? '' : 'drop-shadow-md'}`}
    >
      {`${value} (${data[index].pct}%)`}
    </text>
  );
};

export default function OrderStatusChart({ data, loading }) {
  // Format data for chart
  const chartData = (data || []).map(item => ({
    ...item,
    label: item.status.charAt(0).toUpperCase() + item.status.slice(1),
  }));

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 relative group hover:border-[#8b949e]/30 transition-colors duration-300 flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
          <ListChecks className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] leading-tight">Order Status</h2>
          <p className="text-[var(--text-secondary)] text-xs">Breakdown by current state</p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col justify-center gap-4 py-4 relative">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/10 to-transparent z-10" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 w-full">
              <div className="w-16 h-4 bg-[#30363d]/50 rounded animate-pulse" />
              <div 
                className="h-8 bg-[#30363d]/30 rounded-r-lg animate-pulse" 
                style={{ width: `${Math.max(20, Math.random() * 80)}%` }} 
              />
            </div>
          ))}
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-[260px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={chartData} 
              layout="vertical" 
              margin={{ top: 0, right: 40, left: 10, bottom: 0 }}
              barSize={32}
            >
              <XAxis type="number" hide />
              <YAxis 
                type="category" 
                dataKey="label" 
                axisLine={false} 
                tickLine={false} 
                stroke="#8b949e"
                fontSize={12}
                fontWeight="500"
                width={80}
              />
              <Tooltip cursor={{ fill: '#30363d', opacity: 0.2 }} content={<CustomTooltip />} />
              <Bar 
                dataKey="count" 
                radius={[0, 4, 4, 0]}
                animationDuration={1500}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status.toLowerCase()]} />
                ))}
                <LabelList content={(props) => <CustomLabel {...props} data={chartData} />} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
