import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, AlertCircle, Trash2 } from 'lucide-react';
import StarRating from './StarRating';

const WriteReview = ({ user, hasReviewed, userReview, onSubmit, onDelete, isSubmitting }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  
  const charCount = comment.length;
  const maxChars = 500;
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (charCount < 10) return;
    onSubmit({ rating, comment });
    // Note: We don't clear state here immediately because if it's successful, 
    // the parent will update hasReviewed, and this form will be hidden anyway.
  };

  if (!user) {
    return (
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-8 text-center shadow-lg">
        <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
          <Lock className="w-8 h-8 text-blue-400" />
        </div>
        <h3 className="write-review-title mb-2">Login to Write a Review</h3>
        <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
          Share your experience with this car to help other buyers make informed decisions.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/login" className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition">
            Login
          </Link>
          <Link to="/register" className="px-6 py-2.5 bg-[#21262d] text-white font-bold rounded-lg border border-[#30363d] hover:bg-[#30363d] transition">
            Register
          </Link>
        </div>
      </div>
    );
  }

  if (hasReviewed && userReview) {
    return (
      <div className="bg-[#161b22] border border-blue-500/30 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
        <div className="flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-white font-bold mb-1">You reviewed this car</h3>
            <p className="text-gray-400 text-sm mb-4">You have already submitted a review. Thank you for your feedback!</p>
            <button 
              onClick={() => onDelete(userReview._id)}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg text-sm font-semibold transition border border-red-500/20"
            >
              <Trash2 className="w-4 h-4" /> Delete and Re-review
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 shadow-lg review-section">
      <h3 className="write-review-title border-b border-[#30363d] pb-4 mb-6">Write a Review</h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold mb-2">Overall Rating</label>
          <StarRating rating={rating} setRating={setRating} />
        </div>
        
        <div>
          <div className="flex justify-between mb-2">
            <label className="block text-sm font-semibold">Your Comment</label>
            <span className={`text-xs ${charCount > maxChars ? 'text-red-400' : 'text-gray-500'}`}>
              {charCount}/{maxChars}
            </span>
          </div>
          <textarea 
            rows="4" 
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-lg px-4 py-3 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition" 
            placeholder="Share your experience with this car..."
            maxLength={maxChars}
          />
          {charCount > 0 && charCount < 10 && (
            <p className="text-red-400 text-xs mt-1">Review must be at least 10 characters.</p>
          )}
        </div>
        
        <button 
          type="submit" 
          disabled={isSubmitting || charCount < 10 || charCount > maxChars}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Submitting...</>
          ) : 'Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default WriteReview;
