import { motion } from 'framer-motion';
import { AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react';

const CartPriceChange = ({ addedPrice, currentPrice }) => {
  if (!addedPrice || addedPrice === currentPrice) return null;

  const diff = currentPrice - addedPrice;
  const isDrop = diff < 0;
  const absDiff = Math.abs(diff);

  return (
    <motion.div 
      initial={{ opacity: 0, height: 0, marginTop: 0 }} 
      animate={{ opacity: 1, height: 'auto', marginTop: '12px' }} 
      className={`p-3 rounded-lg border text-sm flex items-start gap-3 mt-3 shadow-sm ${
        isDrop 
          ? 'bg-green-500/10 border-green-500/30 text-green-400' 
          : 'bg-red-500/10 border-red-500/30 text-red-400'
      }`}
    >
      {isDrop ? (
        <TrendingDown className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
      ) : (
        <TrendingUp className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
      )}
      
      <div className="flex-1">
        <p className="font-bold flex items-center gap-2 mb-1">
          {isDrop ? '✅ Price dropped!' : '⚠️ Price increased!'}
        </p>
        <p className="opacity-90">
          Was PKR {addedPrice.toLocaleString()} → Now <span className="font-bold">PKR {currentPrice.toLocaleString()}</span>
        </p>
        {isDrop && (
          <p className="mt-1 font-bold text-green-300">
            You save PKR {absDiff.toLocaleString()}! 🎉
          </p>
        )}
      </div>
    </motion.div>
  );
};

export default CartPriceChange;
