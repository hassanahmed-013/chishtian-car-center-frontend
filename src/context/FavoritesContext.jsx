import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { favoritesAPI } from '../services/api';

const FavoritesContext = createContext();

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used within FavoritesProvider');
  return context;
};

const getCarKey = (car) => String(car._id || car.id || '');

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const { user } = useAuth();

  // Load favorites from the DB whenever the user logs in
  useEffect(() => {
    if (user) {
      favoritesAPI.getAll()
        .then(res => {
          // The interceptor unwraps { success, favorites } → favorites array
          const data = res.data;
          const cars = Array.isArray(data) ? data : (data?.favorites || []);
          setFavorites(cars.filter(Boolean));
        })
        .catch(() => {
          // Fallback to localStorage if the API call fails (e.g. offline)
          try {
            const stored = localStorage.getItem(`favorites_${user._id}`);
            if (stored) {
              const parsed = JSON.parse(stored);
              const valid = parsed.filter(c => {
                const key = getCarKey(c);
                return key.length > 10;
              });
              setFavorites(valid);
            }
          } catch {
            setFavorites([]);
          }
        });
    } else {
      setFavorites([]);
    }
  }, [user]);

  // Keep localStorage in sync as a local cache
  useEffect(() => {
    if (user) {
      localStorage.setItem(`favorites_${user._id}`, JSON.stringify(favorites));
    }
  }, [favorites, user]);

  const toggleFavorite = async (car) => {
    if (!user) { toast.error('Please login to add favorites'); return; }

    const key = getCarKey(car);
    const carId = car._id || car.id || key;
    const exists = favorites.find(item => getCarKey(item) === key);

    if (exists) {
      // Optimistic remove
      setFavorites(prev => prev.filter(item => getCarKey(item) !== key));
      toast.success('Removed from favorites');
      try {
        await favoritesAPI.remove(carId);
      } catch {
        // Rollback on failure
        setFavorites(prev => [...prev, car]);
        toast.error('Failed to remove favorite');
      }
    } else {
      // Optimistic add
      setFavorites(prev => [...prev, car]);
      toast.success('Added to favorites');
      try {
        await favoritesAPI.add(carId);
      } catch {
        // Rollback on failure
        setFavorites(prev => prev.filter(item => getCarKey(item) !== key));
        toast.error('Failed to save favorite');
      }
    }
  };

  const isFavorite = (carId) => {
    const key = String(carId);
    return favorites.some(item => getCarKey(item) === key);
  };

  const clearFavorites = () => {
    setFavorites([]);
    if (user) localStorage.removeItem(`favorites_${user._id}`);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite, clearFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
};
