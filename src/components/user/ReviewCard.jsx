import { ThumbsUp, Trash2, CheckCircle, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

const ReviewCard = ({ review, currentUserId, onLike, onDelete }) => {
  const isOwner = currentUserId && review.userId === currentUserId;
  const isLiked = currentUserId && review.likes?.includes(currentUserId);
  const timeAgo = formatDistanceToNow(new Date(review.createdAt), { addSuffix: true });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="bg-[var(--bg-card)] rounded-xl p-5 border border-[var(--border-color)] shadow-sm"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          {review.userAvatar ? (
            <img src={review.userAvatar} alt={review.userName} className="w-10 h-10 rounded-full object-cover border border-gray-700" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold text-sm shadow-md">
              {review.userName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-white">{review.userName || 'User'}</h4>
              {review.isVerifiedBuyer && (
                <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full border border-green-400/20">
                  <CheckCircle className="w-3 h-3" /> Verified Buyer
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'text-gray-700'}`} />
                ))}
              </div>
              <span className="text-xs text-gray-500">• {timeAgo}</span>
            </div>
          </div>
        </div>
        
        {isOwner && (
          <button 
            onClick={() => onDelete(review._id)}
            className="text-gray-500 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-500/10"
            title="Delete Review"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      
      <p className="text-gray-300 text-sm leading-relaxed mb-4 ml-13">
        {review.comment}
      </p>
      
      <div className="ml-13 flex items-center gap-4">
        <button 
          onClick={() => onLike(review._id)}
          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all ${
            isLiked 
              ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30' 
              : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 hover:text-white'
          }`}
        >
          <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} /> 
          {isLiked ? 'Liked' : 'Like'} ({review.likes?.length || 0})
        </button>
      </div>
    </motion.div>
  );
};

export default ReviewCard;
