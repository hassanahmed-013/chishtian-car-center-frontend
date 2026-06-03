import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[var(--bg-primary)]/95 border border-[var(--border-color)] p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-[var(--text-primary)] font-bold mb-2 pb-1 border-b border-[var(--border-color)] line-clamp-1 max-w-[200px]">
          {data.carName}
        </p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[var(--text-secondary)] text-xs">Orders:</span>
            <span className="text-[var(--text-primary)] font-bold text-sm">{data.orders}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[var(--text-secondary)] text-xs">Revenue:</span>
            <span className="text-[var(--text-primary)] font-bold text-sm font-mono">PKR {data.revenue.toLocaleString('en-PK')}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Render custom labels for the bars (showing orders)
const CustomLabel = (props) => {
  const { x, y, width, height, value } = props;
  const isSmall = width < 30;
  return (
    <text
      x={x + width + (isSmall ? 8 : -8)}
      y={y + height / 2}
      fill={isSmall ? '#8b949e' : '#ffffff'}
      textAnchor={isSmall ? 'start' : 'end'}
      dominantBaseline="central"
      className={`text-xs font-bold pointer-events-none ${isSmall ? '' : 'drop-shadow-md'}`}
    >
      {value}
    </text>
  );
};

export default function TopCarsChart({ data, loading }) {
  // Format data for chart
  const chartData = (data || []).map(item => ({
    carName: item.car ? `${item.car.brand} ${item.car.model}` : 'Unknown Car',
    orders: item.orders,
    revenue: item.revenue,
  }));

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 relative group hover:border-[#8b949e]/30 transition-colors duration-300 flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
          <Trophy className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] leading-tight">Top Cars</h2>
          <p className="text-[var(--text-secondary)] text-xs">By completed orders</p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col justify-center gap-4 py-4 relative">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/10 to-transparent z-10" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 w-full">
              <div className="w-20 h-4 bg-[#30363d]/50 rounded animate-pulse" />
              <div 
                className="h-6 bg-[#30363d]/30 rounded-r-lg animate-pulse" 
                style={{ width: `${Math.max(20, Math.random() * 80)}%` }} 
              />
            </div>
          ))}
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-[260px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={chartData} 
              layout="vertical" 
              margin={{ top: 0, right: 30, left: 10, bottom: 0 }}
              barSize={24}
            >
              <defs>
                {COLORS.map((color, idx) => (
                  <linearGradient key={`grad-${idx}`} id={`grad-${idx}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={color} stopOpacity={0.6} />
                    <stop offset="100%" stopColor={color} stopOpacity={1} />
                  </linearGradient>
                ))}
              </defs>
              <XAxis type="number" hide />
              <YAxis 
                type="category" 
                dataKey="carName" 
                axisLine={false} 
                tickLine={false} 
                stroke="#8b949e"
                fontSize={11}
                fontWeight="500"
                width={90}
                tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + '...' : val}
              />
              <Tooltip cursor={{ fill: '#30363d', opacity: 0.2 }} content={<CustomTooltip />} />
              <Bar 
                dataKey="orders" 
                radius={[0, 4, 4, 0]}
                animationDuration={1500}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={`url(#grad-${index % COLORS.length})`} />
                ))}
                <LabelList content={<CustomLabel />} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
