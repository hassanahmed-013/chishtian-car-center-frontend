import { useState } from 'react';
import { Star } from 'lucide-react';

const labels = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent'
};

const StarRating = ({ rating, setRating }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className="focus:outline-none transition-transform hover:scale-110"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            <Star
              className={`w-8 h-8 transition-colors duration-200 ${
                star <= (hover || rating)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-500'
              }`}
            />
          </button>
        ))}
      </div>
      <span className="text-sm font-semibold w-20 text-[var(--text-secondary)]">
        {labels[hover || rating] || ''}
      </span>
    </div>
  );
};

export default StarRating;
