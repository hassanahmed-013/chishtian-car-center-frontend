import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ArrowRight, BarChart2, Check, X, Car as CarIcon, ShieldCheck } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCompare } from '../context/CompareContext';

// ── Inline car card with compare toggle ──────────────────────────────────────
const FavoriteCard = ({ car }) => {
  const { toggleFavorite } = useFavorites();
  const { addToCompare, removeFromCompare, isInCompare, compareList, MAX } = useCompare();

  const id = String(car._id || car.id);
  const name = car.title || car.name;
  const image = car.images?.[0] || car.image;
  const inCompare = isInCompare(id);
  const compareFull = !inCompare && compareList.length >= MAX;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="bg-[var(--bg-card)] rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100">
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-gray-100 overflow-hidden">
        {image
          ? <img src={image} alt={name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center"><CarIcon className="w-14 h-14 text-gray-300" /></div>
        }
        {/* Verified badge */}
        {car.inspectionReport?.url && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-emerald-600 text-[var(--text-primary)] px-2.5 py-0.5 rounded-full text-xs font-bold shadow">
            <ShieldCheck className="w-3 h-3" /> Verified
          </span>
        )}
        {/* Remove from favorites */}
        <button onClick={() => toggleFavorite(car)}
          className="absolute top-3 right-3 w-8 h-8 bg-[var(--bg-card)]/90 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-full flex items-center justify-center shadow transition"
          title="Remove from favorites">
          <Heart className="w-4 h-4 fill-current" />
        </button>
        {/* Status */}
        <span className={`absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
          car.status === 'available' ? 'bg-green-100 text-green-700' :
          car.status === 'sold' ? 'bg-red-100 text-red-700' :
          'bg-yellow-100 text-yellow-700'
        }`}>{car.status || 'available'}</span>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-bold text-gray-900 truncate">{name}</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-1">{car.brand} {car.model} {car.year && `· ${car.year}`}</p>
        <p className="text-lg font-bold text-blue-600 mb-4">PKR {Number(car.price || 0).toLocaleString()}</p>

        <div className="flex gap-2">
          {/* Compare toggle */}
          <button
            onClick={() => inCompare ? removeFromCompare(id) : addToCompare(car)}
            disabled={compareFull}
            title={compareFull ? `Max ${MAX} cars` : inCompare ? 'Remove from comparison' : 'Add to comparison'}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition ${
              inCompare
                ? 'bg-blue-600 border-blue-600 text-[var(--text-primary)] hover:bg-blue-700'
                : compareFull
                ? 'bg-[var(--bg-primary)] border-[var(--border-color)] text-gray-300 cursor-not-allowed'
                : 'bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100'
            }`}>
            {inCompare ? <><Check className="w-3.5 h-3.5" /> In Compare</> : <><BarChart2 className="w-3.5 h-3.5" /> Compare</>}
          </button>
          {/* View details */}
          <Link to={`/cars/${id}`}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-gray-800 hover:bg-gray-900 text-[var(--text-primary)] rounded-xl text-xs font-bold transition">
            Details <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

// ── Compare bar (sticky bottom) ───────────────────────────────────────────────
const CompareBar = () => {
  const { compareList, removeFromCompare, clearCompare, MAX } = useCompare();
  if (compareList.length === 0) return null;

  return (
    <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }}
      className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--bg-card)] border-t border-[var(--border-color)] shadow-2xl px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2 shrink-0">
          <BarChart2 className="w-5 h-5 text-blue-600" />
          <span className="font-bold text-gray-900 text-sm">Comparing {compareList.length}/{MAX}</span>
        </div>

        <div className="flex items-center gap-3 flex-1 flex-wrap">
          {compareList.map(car => {
            const image = car.images?.[0] || car.image;
            return (
              <div key={String(car._id || car.id)} className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-3 py-1.5">
                {image && <img src={image} alt="" className="w-8 h-6 object-cover rounded" />}
                <span className="text-xs font-semibold text-blue-800 max-w-[100px] truncate">{car.title || car.name}</span>
                <button onClick={() => removeFromCompare(car._id || car.id)}
                  className="text-blue-400 hover:text-red-500 transition ml-1">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
          {/* Empty slots */}
          {Array.from({ length: MAX - compareList.length }).map((_, i) => (
            <div key={i} className="flex items-center gap-2 border-2 border-dashed border-[var(--border-color)] rounded-xl px-3 py-1.5">
              <span className="text-xs text-gray-300">+ Add car</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button onClick={clearCompare}
            className="px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-red-500 transition">
            Clear
          </button>
          <Link to="/compare"
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-[var(--text-primary)] transition ${
              compareList.length >= 2 ? 'bg-blue-600 hover:bg-blue-700 shadow-lg' : 'bg-gray-300 cursor-not-allowed pointer-events-none'
            }`}>
            <BarChart2 className="w-4 h-4" />
            Compare Now
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

// ── Main Favorites page ───────────────────────────────────────────────────────
const Favorites = () => {
  const { favorites } = useFavorites();
  const { compareList } = useCompare();

  if (favorites.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <Heart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">No favorites yet</h2>
          <p className="text-[var(--text-secondary)] mb-8">Start adding cars to your favorites to compare them!</p>
          <Link to="/cars" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-[var(--text-primary)] rounded-xl font-semibold hover:bg-blue-700 transition">
            Browse Cars <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[var(--bg-primary)] py-12 ${compareList.length > 0 ? 'pb-28' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">My Favorites</h1>
            <p className="text-[var(--text-secondary)] mt-1">{favorites.length} saved car{favorites.length !== 1 ? 's' : ''}</p>
          </div>
          <Link to="/compare"
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-[var(--text-primary)] rounded-xl font-semibold text-sm transition shadow-md">
            <BarChart2 className="w-4 h-4" /> Compare Cars
          </Link>
        </div>

        {/* Hint */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3">
          <BarChart2 className="w-5 h-5 text-blue-500 shrink-0" />
          <p className="text-sm text-blue-700">
            Click <strong>Compare</strong> on up to 3 cars, then hit <strong>Compare Now</strong> in the bar below to see a side-by-side breakdown.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map(car => (
            <FavoriteCard key={String(car._id || car.id)} car={car} />
          ))}
        </div>
      </div>

      {/* Sticky compare bar */}
      <CompareBar />
    </div>
  );
};

export default Favorites;
