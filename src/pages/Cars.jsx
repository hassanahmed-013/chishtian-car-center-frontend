import { useState, useEffect, useMemo } from 'react';
import CarCard from '../components/CarCard';
import { carsAPI } from '../services/api';
import { Search, Filter, X, Car as CarIcon } from 'lucide-react';

const Cars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedFuelType, setSelectedFuelType] = useState('');
  const [selectedTransmission, setSelectedTransmission] = useState('');
  const [maxPrice, setMaxPrice] = useState(50000000); // Default to high
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    carsAPI.getAll()
      .then(res => setCars(res.data.filter(c => c.status === 'available')))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, []);

  const brands = [...new Set(cars.map(c => c.brand).filter(Boolean))];
  const fuelTypes = [...new Set(cars.map(c => c.fuelType).filter(Boolean))];

  const filtered = useMemo(() => cars.filter(car => {
    const q = searchTerm.toLowerCase();
    const matchSearch = !q || car.title?.toLowerCase().includes(q) || car.brand?.toLowerCase().includes(q) || car.model?.toLowerCase().includes(q);
    const matchBrand = !selectedBrand || car.brand === selectedBrand;
    const matchFuel = !selectedFuelType || car.fuelType === selectedFuelType;
    const matchTrans = !selectedTransmission || car.transmission === selectedTransmission;
    const matchPrice = (car.price || 0) <= maxPrice;
    return matchSearch && matchBrand && matchFuel && matchTrans && matchPrice;
  }), [cars, searchTerm, selectedBrand, selectedFuelType, selectedTransmission, maxPrice]);

  const clearFilters = () => {
    setSearchTerm(''); setSelectedBrand(''); setSelectedFuelType(''); setSelectedTransmission(''); setMaxPrice(50000000);
  };

  if (loading) return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-2">Browse Our Cars</h1>
          <p className="text-[var(--text-secondary)]">Find your perfect vehicle from our collection</p>
        </div>

        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input type="text" placeholder="Search by name, brand or model..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <button onClick={() => setShowFilters(!showFilters)}
            className="px-6 py-3 bg-blue-600 text-[var(--text-primary)] rounded-lg hover:bg-blue-700 transition flex items-center gap-2">
            <Filter className="w-5 h-5" /> Filters
          </button>
        </div>

        {showFilters && (
          <div className="mb-6 p-6 bg-[var(--bg-card)] rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-[var(--text-primary)]">Filters</h3>
              <button onClick={clearFilters} className="text-blue-600 text-sm flex items-center gap-1">
                <X className="w-4 h-4" /> Clear All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Brand</label>
                <select value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">All Brands</option>
                  {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Fuel Type</label>
                <select value={selectedFuelType} onChange={(e) => setSelectedFuelType(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">All Types</option>
                  {fuelTypes.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Transmission</label>
                <select value={selectedTransmission} onChange={(e) => setSelectedTransmission(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">All</option>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1 flex justify-between">
                  Max Price: <span className="font-bold text-blue-600">PKR {Number(maxPrice).toLocaleString()}</span>
                </label>
                <input 
                  type="range" 
                  min="0" 
                  max="50000000" 
                  step="50000" 
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        <p className="text-[var(--text-secondary)] mb-6">
          Showing <span className="font-semibold">{filtered.length}</span> of <span className="font-semibold">{cars.length}</span> cars
        </p>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(car => <CarCard key={car._id} car={car} />)}
          </div>
        ) : (
          <div className="text-center py-20">
            <CarIcon className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            {cars.length === 0
              ? <p className="text-xl text-[var(--text-secondary)]">No cars available yet. Check back soon!</p>
              : <><p className="text-xl text-[var(--text-secondary)] mb-4">No cars match your filters</p>
                  <button onClick={clearFilters} className="px-6 py-3 bg-blue-600 text-[var(--text-primary)] rounded-lg hover:bg-blue-700 transition">Clear Filters</button></>
            }
          </div>
        )}
      </div>
    </div>
  );
};

export default Cars;
