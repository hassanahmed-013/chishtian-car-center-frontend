import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SLICES = [
  { key: 'completed', label: 'Completed', color: '#10b981' },
  { key: 'pending',   label: 'Pending',   color: '#f59e0b' },
  { key: 'cancelled', label: 'Cancelled', color: '#ef4444' },
  { key: 'confirmed', label: 'Confirmed', color: '#3b82f6' },
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-3 shadow-2xl text-xs">
      <p className="font-bold" style={{ color: payload[0].payload.color }}>{payload[0].name}</p>
      <p className="text-[var(--text-primary)]">{payload[0].value} orders ({payload[0].payload.pct}%)</p>
    </div>
  );
};

const OrdersPieChart = ({ summary, loading }) => {
  const total = (summary?.totalOrders || 0);
  const data = SLICES.map(s => ({
    name: s.label,
    value: summary?.[`${s.key}Orders`] || 0,
    color: s.color,
    pct: total > 0 ? (((summary?.[`${s.key}Orders`] || 0) / total) * 100).toFixed(0) : 0,
  })).filter(d => d.value > 0);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5">
      <div className="mb-5">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">Order Status Breakdown</h2>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">Distribution by status</p>
      </div>

      {loading ? (
        <div className="h-52 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500" />
        </div>
      ) : data.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-slate-600 text-sm">No order data yet</div>
      ) : (
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                paddingAngle={3} dataKey="value" animationBegin={0} animationDuration={800}>
                {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default OrdersPieChart;
