import { createContext, useContext, useState } from 'react';
import toast from 'react-hot-toast';

const CompareContext = createContext();

export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
};

const MAX = 3;

export const CompareProvider = ({ children }) => {
  const [compareList, setCompareList] = useState([]);

  const addToCompare = (car) => {
    const id = String(car._id || car.id);
    if (compareList.find(c => String(c._id || c.id) === id)) {
      toast.error('Already in comparison');
      return;
    }
    if (compareList.length >= MAX) {
      toast.error(`Max ${MAX} cars can be compared at once`);
      return;
    }
    setCompareList(prev => [...prev, car]);
    toast.success('Added to comparison');
  };

  const removeFromCompare = (carId) => {
    const id = String(carId);
    setCompareList(prev => prev.filter(c => String(c._id || c.id) !== id));
  };

  const isInCompare = (carId) => {
    const id = String(carId);
    return compareList.some(c => String(c._id || c.id) === id);
  };

  const clearCompare = () => setCompareList([]);

  return (
    <CompareContext.Provider value={{ compareList, addToCompare, removeFromCompare, isInCompare, clearCompare, MAX }}>
      {children}
    </CompareContext.Provider>
  );
};
