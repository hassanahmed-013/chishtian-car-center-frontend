import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const CarStatusCards = ({ carStatus }) => {
  const navigate = useNavigate();

  if (!carStatus) return null;

  const { counts } = carStatus;

  const cards = [
    { label: 'Available', value: counts.available, color: 'bg-emerald-500', hoverColor: 'hover:bg-emerald-500/10' },
    { label: 'Sold', value: counts.sold, color: 'bg-blue-500', hoverColor: 'hover:bg-blue-500/10' },
    { label: 'Reserved', value: counts.reserved, color: 'bg-yellow-500', hoverColor: 'hover:bg-yellow-500/10' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.35 }}
      className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5"
    >
      <h2 className="text-sm font-bold text-[var(--text-primary)] mb-4">Car Status</h2>
      <div className="flex flex-col gap-3">
        {cards.map((item, i) => (
          <button
            key={item.label}
            onClick={() => navigate(`/admin/cars?status=${item.label.toLowerCase()}`)}
            className={`w-full text-left p-3 rounded-xl border border-transparent transition-all duration-300 ${item.hoverColor} hover:border-[var(--border-color)] group`}
          >
            <div className="flex justify-between text-xs mb-2">
              <span className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">{item.label}</span>
              <span className="text-[var(--text-primary)] font-bold">{item.value} <span className="text-[var(--text-secondary)] font-normal">/ {counts.total}</span></span>
            </div>
            <div className="h-1.5 bg-[var(--bg-primary)] rounded-full overflow-hidden border border-[var(--border-color)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(item.value / (counts.total || 1)) * 100}%` }}
                transition={{ duration: 0.8, delay: 0.4 + i * 0.1 }}
                className={`h-full rounded-full ${item.color}`}
              />
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  );
};

export default CarStatusCards;
