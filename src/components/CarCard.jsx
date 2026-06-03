import { useState } from 'react';
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Fuel, Gauge, Calendar, Car as CarIcon, ShieldCheck, MessageCircle } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import LoginRequiredModal from './user/LoginRequiredModal';
import '../styles/cars.css';

const CarCard = ({ car }) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState('');

  const id = car._id || car.id;
  const name = car.title || car.name;
  const image = (car.images && car.images.length > 0) ? car.images[0] : car.image;
  const favKey = String(id);
  const isVerified = !!car.inspectionReport?.url;

  const myPhone = '923045569858';
  
  const handleWhatsApp = (e) => {
    e.preventDefault();
    if (!user) {
      setLoginModalMessage('Please login to contact seller via WhatsApp');
      setShowLoginModal(true);
      return;
    }
    const message = encodeURIComponent(`Hi! I'm interested in ${name} ${car.year || ''} priced at PKR ${car.price?.toLocaleString() || ''}. Is it still available?`);
    window.open(`https://wa.me/${myPhone}?text=${message}`, '_blank');
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!user) {
      setLoginModalMessage('Please login to add cars to cart');
      setShowLoginModal(true);
      return;
    }
    addToCart({ ...car, id: favKey, name, image });
  };

  const handleAddToFavorites = (e) => {
    e.preventDefault();
    if (!user) {
      setLoginModalMessage('Please login to save favorites');
      setShowLoginModal(true);
      return;
    }
    toggleFavorite({ ...car, id: favKey });
  };

  return (
    <>
      <div className="car-card">
        <div className="car-image">
          {image ? (
            <img src={image} alt={name} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <CarIcon className="w-16 h-16 text-[var(--text-primary)]/60" />
            </div>
          )}
          {/* Favorite button */}
          <button
            onClick={handleAddToFavorites}
            className={`btn-favorite ${isFavorite(favKey) ? 'active' : ''}`}
            title={!user ? "Login to save" : "Save Favorite"}
          >
            <Heart className={`w-4 h-4 ${isFavorite(favKey) ? 'fill-current' : ''}`} />
          </button>

          {/* Top-left badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {car.year >= new Date().getFullYear() && (
              <span className="bg-green-500 text-[var(--text-primary)] px-2.5 py-0.5 rounded-full text-xs font-semibold">New</span>
            )}
            {isVerified && (
              <span className="inline-flex items-center gap-1 bg-emerald-600 text-[var(--text-primary)] px-2.5 py-0.5 rounded-full text-xs font-bold shadow">
                <ShieldCheck className="w-3 h-3" /> Verified
              </span>
            )}
          </div>
        </div>

        <div className="card-body">
          <p className="car-brand">{car.brand} {car.model}</p>
          <h3 className="car-name truncate" title={name}>{name}</h3>

          <div className="specs-row">
            <div className="spec-badge">
              <Calendar className="w-3.5 h-3.5 spec-icon" />
              <span className="spec-item">{car.year || '—'}</span>
            </div>
            <div className="spec-badge">
              <Fuel className="w-3.5 h-3.5 spec-icon" />
              <span className="spec-item">{car.fuelType || '—'}</span>
            </div>
            <div className="spec-badge">
              <Gauge className="w-3.5 h-3.5 spec-icon" />
              <span className="spec-item">{car.mileage ? `${car.mileage} km` : '0 km'}</span>
            </div>
          </div>

          <p className="car-price">PKR {car.price?.toLocaleString()}</p>
          
          <div className="action-row">
            <button 
              onClick={handleWhatsApp}
              className="btn-whatsapp" 
              title={!user ? "Login to contact seller" : "WhatsApp Inquiry"}
            >
              <MessageCircle className="w-5 h-5" />
            </button>
            <button 
              onClick={handleAddToCart}
              className="btn-cart" 
              title={!user ? "Login to add to cart" : "Add to Cart"}
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
            <Link to={`/cars/${id}`} className="btn-details">
              Details
            </Link>
          </div>
        </div>
      </div>

      <LoginRequiredModal 
        show={showLoginModal} 
        message={loginModalMessage} 
        onClose={() => setShowLoginModal(false)} 
      />
    </>
  );
};

export default CarCard;
