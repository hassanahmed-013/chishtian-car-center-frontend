import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { CreditCard } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[var(--bg-primary)]/95 border border-[var(--border-color)] p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.fill }} />
          <p className="text-[var(--text-primary)] font-bold">{data.label}</p>
        </div>
        <p className="text-[var(--text-secondary)] text-sm ml-5">
          <span className="font-mono text-[var(--text-primary)] font-medium">PKR {data.amount.toLocaleString('en-PK')}</span>
        </p>
        <p className="text-[var(--text-secondary)] text-xs ml-5 mt-0.5">{data.count} transactions</p>
      </div>
    );
  }
  return null;
};

// Custom customized label for Donut Chart
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
  if (percent < 0.05) return null; // Don't show label for very small slices
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
  const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-bold pointer-events-none drop-shadow-md">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function PaymentMethodsChart({ data, loading }) {
  // Sort data so largest slices are first, helps with Donut visual
  const chartData = [...(data || [])].sort((a, b) => b.amount - a.amount);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 relative group hover:border-[#8b949e]/30 transition-colors duration-300 flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
          <CreditCard className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] leading-tight">Payment Methods</h2>
          <p className="text-[var(--text-secondary)] text-xs">Revenue distribution</p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center relative py-8">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-[#30363d]/10 to-transparent z-10" />
          <div className="w-48 h-48 rounded-full border-[24px] border-[var(--border-color)]/30 animate-pulse" />
        </div>
      ) : (
        <>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "backOut" }}
            className="h-[220px] w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="amount"
                  stroke="none"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  animationDuration={1500}
                  animationBegin={200}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="mt-6 space-y-3"
          >
            {chartData.map((entry, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-[#30363d]/30 transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-sm font-medium text-[#e6edf3]">{entry.label}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[var(--text-primary)]">PKR {entry.amount.toLocaleString('en-PK')}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{entry.pct}%</div>
                </div>
              </div>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}
