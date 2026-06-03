import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Download, Loader2 } from 'lucide-react';
import { reportsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-3 shadow-2xl text-xs">
      <p className="font-bold text-[var(--text-primary)] mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
          <span className="text-[var(--text-secondary)]">{p.name}:</span>
          <span className="font-bold text-[var(--text-primary)]">PKR {Number(p.value).toLocaleString('en-PK')}</span>
        </div>
      ))}
    </div>
  );
};

const MonthlyChart = ({ data, loading, year, onYearChange }) => {
  const [exporting, setExporting] = useState(false);

  const chartData = (data || []).map((m, i) => ({
    name:           MONTHS[i],
    'Car Revenue':  m.carRevenue  || m.revenue || 0,
    'Part Revenue': m.partRevenue || 0,
    'Car Costs':    m.carCosts    || 0,
    'Part Costs':   m.partCosts   || 0,
    Expenses:       m.expenses    || 0,
    Profit:         m.profit      || 0,
  }));

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await reportsAPI.exportCSV('profit-loss', { year });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url; a.download = `profit-loss-${year}.csv`; a.click();
      URL.revokeObjectURL(url);
      toast.success('Exported!');
    } catch { toast.error('Export failed'); }
    finally { setExporting(false); }
  };

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)]">Monthly Revenue / Expenses / Profit</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Full year breakdown</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={year} onChange={e => onYearChange(Number(e.target.value))}
            className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-[var(--text-primary)] text-xs focus:outline-none focus:border-blue-500/50">
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button onClick={handleExport} disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 rounded-lg text-xs font-semibold transition disabled:opacity-50">
            {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            Export
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
        </div>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={2} barCategoryGap="25%">
              <XAxis dataKey="name" stroke="#30363d" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tickFormatter={v => `${(v/1000).toFixed(0)}K`} stroke="#30363d" tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              <Bar dataKey="Car Revenue"  fill="#3b82f6" radius={[3,3,0,0]} />
              <Bar dataKey="Part Revenue" fill="#06b6d4" radius={[3,3,0,0]} />
              <Bar dataKey="Car Costs"    fill="#f97316" radius={[3,3,0,0]} />
              <Bar dataKey="Part Costs"   fill="#fb923c" radius={[3,3,0,0]} />
              <Bar dataKey="Expenses"     fill="#a855f7" radius={[3,3,0,0]} />
              <Bar dataKey="Profit" radius={[3,3,0,0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.Profit >= 0 ? '#10b981' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default MonthlyChart;
