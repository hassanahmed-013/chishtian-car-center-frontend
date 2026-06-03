import { motion } from 'framer-motion';
import { Heart, ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../context/FavoritesContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const FavoritesPreview = () => {
  const { favorites, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();

  const handleAddToCart = (car) => {
    addToCart(car, 1);
    toast.success('Added to cart!');
  };

  const handleRemove = (car) => {
    toggleFavorite(car);
    toast.success('Removed from favorites');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.55 }}
      className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-6 mb-8"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Heart className="w-4 h-4 text-pink-500" /> My Favorites
        </h2>
        {favorites.length > 0 && (
          <Link to="/favorites" className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1">
            View All <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>

      {favorites.length > 0 ? (
        <div className="flex overflow-x-auto gap-4 pb-4 snap-x hide-scrollbar">
          {favorites.map(car => {
            const hasPriceDrop = car.oldPrice && car.oldPrice > car.price;
            const dropAmount = hasPriceDrop ? car.oldPrice - car.price : 0;
            
            return (
            <div key={car._id || car.id} className="min-w-[260px] max-w-[260px] bg-[var(--bg-card)]/5 border border-[var(--border-color)] rounded-xl overflow-hidden shrink-0 snap-start group hover:border-pink-500/30 transition">
              <div className="relative h-36 bg-slate-800">
                <img 
                  src={(car.images && car.images[0]) || car.image || 'https://via.placeholder.com/400x300?text=No+Image'} 
                  alt={car.title || car.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <button 
                  onClick={(e) => { e.preventDefault(); handleRemove(car); }}
                  className="absolute top-2 right-2 w-8 h-8 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-red-500/80 transition"
                  title="Remove from favorites"
                >
                  <Trash2 className="w-4 h-4 text-white" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="text-[var(--text-primary)] font-bold text-sm truncate mb-1">{car.title || car.name}</h3>
                
                {hasPriceDrop ? (
                  <div className="mb-2">
                    <p className="text-emerald-400 text-xs font-semibold mb-0.5">✅ Price dropped PKR {dropAmount.toLocaleString()}!</p>
                    <p className="text-blue-400 font-black text-sm">PKR {car.price?.toLocaleString()} <span className="line-through text-slate-500 text-xs font-normal ml-1">PKR {car.oldPrice.toLocaleString()}</span></p>
                  </div>
                ) : (
                  <p className="text-blue-400 font-black text-sm mb-3">PKR {car.price?.toLocaleString()}</p>
                )}

                <div className="flex gap-2 mt-3">
                  <button 
                    onClick={() => handleAddToCart(car)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 border border-emerald-500/20 rounded-lg text-xs font-bold transition"
                  >
                    <ShoppingCart className="w-3 h-3" /> Cart
                  </button>
                  <Link 
                    to={`/cars/${car._id || car.id}`}
                    className="flex-1 flex items-center justify-center py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-bold transition"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          )})}
        </div>
      ) : (
        <div className="text-center py-10 bg-[var(--bg-card)]/5 rounded-xl border border-[var(--border-color)] border-dashed">
          <Heart className="w-10 h-10 text-slate-600 mx-auto mb-3 opacity-50" />
          <p className="text-[var(--text-primary)] font-medium mb-1">No favorites yet</p>
          <p className="text-[var(--text-secondary)] text-sm mb-4">Save cars you like to easily find them later.</p>
          <Link to="/cars" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-blue-500/25">
            Browse Cars
          </Link>
        </div>
      )}
    </motion.div>
  );
};

export default FavoritesPreview;
