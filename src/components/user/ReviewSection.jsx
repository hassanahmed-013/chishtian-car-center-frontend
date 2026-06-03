import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import RatingSummary from './RatingSummary';
import ReviewCard from './ReviewCard';
import WriteReview from './WriteReview';
import toast from 'react-hot-toast';
import { MessageSquare } from 'lucide-react';

const ReviewSection = ({ carId }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [visibleCount, setVisibleCount] = useState(5);

  const fetchReviewsData = async () => {
    try {
      const [reviewsRes, statsRes] = await Promise.all([
        api.get(`/reviews/car/${carId}`),
        api.get(`/reviews/car/${carId}/stats`)
      ]);
      setReviews(reviewsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error("Error fetching reviews", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (carId) {
      fetchReviewsData();
    }
  }, [carId]);

  const handleAddReview = async (reviewData) => {
    setIsSubmitting(true);
    try {
      await api.post('/reviews', { carId, ...reviewData });
      toast.success('Review submitted successfully!');
      fetchReviewsData(); // Refresh list & stats
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (reviewId) => {
    if (!user) return toast.error('Please login to like reviews');
    try {
      await api.put(`/reviews/${reviewId}/like`);
      // Optimistic update
      setReviews(reviews.map(r => {
        if (r._id === reviewId) {
          const isLiked = r.likes.includes(user._id);
          return {
            ...r,
            likes: isLiked ? r.likes.filter(id => id !== user._id) : [...r.likes, user._id]
          };
        }
        return r;
      }));
    } catch (error) {
      toast.error('Failed to update like');
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete your review?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Review deleted');
      fetchReviewsData(); // Refresh list & stats
    } catch (error) {
      toast.error('Failed to delete review');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const userReview = user ? reviews.find(r => r.userId === user._id) : null;
  const hasReviewed = !!userReview;
  const visibleReviews = reviews.slice(0, visibleCount);

  return (
    <div className="mt-12 bg-[var(--bg-primary)] rounded-xl shadow-lg p-8 border border-[var(--border-color)] review-section">
      <h2 className="review-title mb-8 flex items-center gap-2">
        <MessageSquare className="w-6 h-6 text-blue-500" /> Customer Reviews
      </h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Side - Reviews List */}
        <div className="lg:col-span-2 space-y-6">
          <RatingSummary stats={stats} />
          
          <div className="space-y-4 mt-8">
            {reviews.length === 0 ? (
              <div className="text-center py-12 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)]">
                <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="no-reviews-text text-lg font-medium">No reviews yet.</p>
                <p className="text-gray-500 text-sm mt-1">Be the first to share your experience!</p>
              </div>
            ) : (
              visibleReviews.map(review => (
                <ReviewCard 
                  key={review._id} 
                  review={review} 
                  currentUserId={user?._id}
                  onLike={handleLike}
                  onDelete={handleDelete}
                />
              ))
            )}
            
            {reviews.length > visibleCount && (
              <button 
                onClick={() => setVisibleCount(prev => prev + 5)}
                className="w-full py-3 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-white rounded-xl font-bold transition-colors"
              >
                Load More Reviews
              </button>
            )}
          </div>
        </div>

        {/* Right Side - Write Review */}
        <div className="lg:col-span-1 h-fit sticky top-24">
          <WriteReview 
            user={user}
            hasReviewed={hasReviewed}
            userReview={userReview}
            onSubmit={handleAddReview}
            onDelete={handleDelete}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default ReviewSection;
