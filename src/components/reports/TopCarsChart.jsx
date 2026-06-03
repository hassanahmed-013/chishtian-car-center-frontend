import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#3b82f6','#8b5cf6','#10b981','#f97316','#06b6d4'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-3 shadow-2xl text-xs">
      <p className="font-bold text-[var(--text-primary)] mb-1">{d.name}</p>
      <p className="text-[var(--text-secondary)]">Revenue: <span className="text-[var(--text-primary)] font-bold">PKR {Number(d.revenue).toLocaleString('en-PK')}</span></p>
      <p className="text-[var(--text-secondary)]">Orders: <span className="text-[var(--text-primary)] font-bold">{d.orders}</span></p>
    </div>
  );
};

const TopCarsChart = ({ data, loading }) => {
  const chartData = (data || []).map(d => ({
    name: d.car?.title || `${d.car?.brand} ${d.car?.model}` || 'Unknown',
    revenue: d.revenue,
    orders: d.orders,
  }));

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5">
      <div className="mb-5">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">Top 5 Cars by Revenue</h2>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">Best performing inventory</p>
      </div>

      {loading ? (
        <div className="h-52 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-slate-600 text-sm">No sales data yet</div>
      ) : (
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tickFormatter={v => `${(v/1000).toFixed(0)}K`} stroke="#30363d" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis type="category" dataKey="name" width={110} tick={{ fill: '#94a3b8', fontSize: 10 }} stroke="#30363d" />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="revenue" radius={[0,4,4,0]}>
                {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default TopCarsChart;
