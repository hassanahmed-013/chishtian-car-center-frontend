import { Star } from 'lucide-react';

const RatingSummary = ({ stats }) => {
  const { averageRating = 0, totalReviews = 0, ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } } = stats || {};

  const calculatePercentage = (count) => {
    if (totalReviews === 0) return 0;
    return (count / totalReviews) * 100;
  };

  return (
    <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-6 border border-[var(--border-color)] text-white">
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[var(--border-color)]">
        <div className="text-5xl font-black text-yellow-400">{averageRating.toFixed(1)}</div>
        <div>
          <div className="flex text-yellow-400 mb-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-5 h-5 ${star <= Math.round(averageRating) ? 'fill-current' : 'text-gray-600'}`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-400">based on {totalReviews} review{totalReviews !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="space-y-3">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = ratingBreakdown[star] || 0;
          const percentage = calculatePercentage(count);
          
          return (
            <div key={star} className="flex items-center gap-3 text-sm font-medium">
              <div className="flex items-center gap-1 w-10 text-gray-300">
                {star} <Star className="w-3.5 h-3.5 fill-current" />
              </div>
              <div className="flex-1 h-2.5 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-400 rounded-full transition-all duration-1000"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="w-8 text-right text-gray-400">{count}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RatingSummary;
