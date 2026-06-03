import React, { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Testimonials = () => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ averageRating: 0, totalReviews: 0, satisfiedPercent: 0 });
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/reviews/featured?limit=9`, {
          withCredentials: true
        });
        setReviews(res.data.reviews || []);
        setStats(res.data.stats || { averageRating: 0, totalReviews: 0, satisfiedPercent: 0 });
      } catch (error) {
        console.error("Error fetching featured reviews:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  useEffect(() => {
    if (reviews.length <= 3 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 3 >= reviews.length ? 0 : prev + 3));
    }, 5000);
    return () => clearInterval(interval);
  }, [reviews.length, isHovered]);

  const nextSlide = () => {
    setCurrentIndex(prev => (prev + 3 >= reviews.length ? 0 : prev + 3));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => (prev - 3 < 0 ? Math.max(0, reviews.length - (reviews.length % 3 || 3)) : prev - 3));
  };

  const getInitialsColor = (name) => {
    if (!name) return '#3b82f6';
    const colors = ['#3b82f6','#8b5cf6','#ec4899','#f59e0b','#10b981'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) return diffDays === 0 ? 'Today' : `${diffDays} days ago`;
    if (diffDays < 60) return '1 month ago';
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const visibleReviews = reviews.slice(currentIndex, currentIndex + 3);

  return (
    <section className="py-20 bg-[var(--bg-card)]">
      <style>{`
        .testimonial-card {
          background: #161b22;
          border: 1px solid #21262d;
          border-radius: 16px;
          padding: 24px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .testimonial-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #388bfd, #8b5cf6);
        }
        
        .testimonial-card:hover {
          transform: translateY(-4px);
          border-color: #388bfd;
          box-shadow: 0 8px 30px rgba(56,139,253,0.1);
        }
        
        .quote-icon {
          position: absolute;
          top: 20px;
          right: 20px;
          font-size: 60px;
          color: rgba(56,139,253,0.15);
          font-family: Georgia, serif;
          line-height: 1;
        }
        
        .reviewer-avatar {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          border: 2px solid #30363d;
          object-fit: cover;
        }
        
        .avatar-initials {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 18px;
          color: white;
          flex-shrink: 0;
        }
        
        .reviewer-name {
          color: #ffffff;
          font-weight: 600;
          font-size: 15px;
        }
        
        .verified-badge {
          background: rgba(34,197,94,0.15);
          color: #22c55e;
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 20px;
          border: 1px solid rgba(34,197,94,0.3);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .unverified-badge {
          background: rgba(139,148,158,0.15);
          color: #8b949e;
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 20px;
          border: 1px solid rgba(139,148,158,0.3);
          display: inline-flex;
          align-items: center;
        }
        
        .reviewed-car {
          color: #58a6ff;
          font-size: 12px;
          margin-top: 2px;
        }
        
        .stars {
          color: #f59e0b;
          font-size: 14px;
          margin: 12px 0 8px;
          display: flex;
        }
        
        .review-text {
          color: #8b949e;
          font-size: 14px;
          line-height: 1.6;
          font-style: italic;
          flex-grow: 1;
        }
        
        .review-date {
          color: #484f58;
          font-size: 12px;
          margin-top: 12px;
        }

        .skeleton-card {
          background: #161b22;
          border: 1px solid #21262d;
          border-radius: 16px;
          padding: 24px;
          height: 250px;
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-4">What Our Customers Say</h2>
          
          {!loading && (
            <div className="flex flex-wrap justify-center items-center gap-4 text-sm md:text-base font-medium">
              <span className="flex items-center text-yellow-400 bg-yellow-400/10 px-4 py-1.5 rounded-full border border-yellow-400/20">
                <Star className="w-4 h-4 mr-1.5 fill-current" />
                {stats.averageRating} Average Rating
              </span>
              <span className="text-[var(--text-secondary)] px-4 py-1.5 rounded-full bg-[var(--bg-primary)] border border-[var(--border-color)]">
                {stats.totalReviews}+ Reviews
              </span>
              <span className="text-green-400 bg-green-400/10 px-4 py-1.5 rounded-full border border-green-400/20">
                {stats.satisfiedPercent}% Satisfied Customers
              </span>
            </div>
          )}
        </div>

        <div 
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="flex items-center mb-6">
                    <div className="w-[52px] h-[52px] rounded-full bg-[#21262d] mr-4"></div>
                    <div className="space-y-2">
                      <div className="h-4 w-24 bg-[#21262d] rounded"></div>
                      <div className="h-3 w-16 bg-[#21262d] rounded"></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="h-3 w-full bg-[#21262d] rounded"></div>
                    <div className="h-3 w-4/5 bg-[#21262d] rounded"></div>
                    <div className="h-3 w-3/4 bg-[#21262d] rounded"></div>
                  </div>
                </div>
              ))
            ) : reviews.length === 0 ? (
              [...Array(3)].map((_, i) => (
                <div key={`empty-${i}`} className="testimonial-card flex flex-col items-center justify-center text-center">
                  <div className="avatar-initials bg-[#30363d] mb-4">?</div>
                  <h3 className="reviewer-name mb-2">Be the first to review!</h3>
                  <Link to="/cars" className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium">
                    Browse Cars
                  </Link>
                </div>
              ))
            ) : (
              visibleReviews.map((review) => (
                <div key={review._id} className="testimonial-card">
                  <span className="quote-icon">"</span>
                  
                  <div className="flex items-start mb-4">
                    {review.userAvatar ? (
                      <img 
                        src={review.userAvatar} 
                        alt={review.userName}
                        className="reviewer-avatar mr-4"
                      />
                    ) : (
                      <div 
                        className="avatar-initials mr-4"
                        style={{ backgroundColor: getInitialsColor(review.userName) }}
                      >
                        {getInitials(review.userName)}
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0 pt-1">
                      <h3 className="reviewer-name truncate">{review.userName || 'Anonymous'}</h3>
                      <div className="mt-1">
                        {review.isVerifiedBuyer ? (
                          <span className="verified-badge">✅ Verified Buyer</span>
                        ) : (
                          <span className="unverified-badge">Customer</span>
                        )}
                      </div>
                      <p className="reviewed-car truncate">Reviewed: {review.carTitle}</p>
                    </div>
                  </div>

                  <div className="stars">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-[#30363d]'}`} 
                      />
                    ))}
                  </div>

                  <p className="review-text">"{review.comment}"</p>
                  
                  <div className="review-date">
                    {formatDate(review.createdAt)}
                  </div>
                </div>
              ))
            )}
          </div>

          {!loading && reviews.length > 3 && (
            <>
              <button 
                onClick={prevSlide}
                className="absolute left-0 top-1/2 -translate-y-1/2 -ml-4 md:-ml-12 p-2 bg-[#21262d] hover:bg-[#30363d] rounded-full text-white transition-colors z-10"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button 
                onClick={nextSlide}
                className="absolute right-0 top-1/2 -translate-y-1/2 -mr-4 md:-mr-12 p-2 bg-[#21262d] hover:bg-[#30363d] rounded-full text-white transition-colors z-10"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              
              <div className="flex justify-center mt-8 space-x-2">
                {Array.from({ length: Math.ceil(reviews.length / 3) }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx * 3)}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                      Math.floor(currentIndex / 3) === idx 
                        ? 'bg-blue-500 w-8' 
                        : 'bg-[#30363d] hover:bg-[#484f58]'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="mt-16 text-center border-t border-[var(--border-color)] pt-12">
          <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4">Have you bought from us?</h3>
          <Link 
            to="/cars" 
            className="inline-flex items-center px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors group"
          >
            Write a Review 
            <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
