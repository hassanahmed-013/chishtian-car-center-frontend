import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CarCard from '../CarCard';
import { carsAPI } from '../../services/api';
import { ArrowRight, Car as CarIcon } from 'lucide-react';

const FeaturedCars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carsAPI.getAll()
      .then(res => setCars(res.data.filter(c => c.status === 'available').slice(0, 6)))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-20 bg-[var(--bg-card)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-4">Featured Cars</h2>
          <p className="text-xl text-[var(--text-secondary)]">Explore our handpicked selection of premium vehicles</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
          </div>
        ) : cars.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {cars.map(car => <CarCard key={car._id} car={car} />)}
            </div>
            <div className="text-center">
              <Link to="/cars" className="inline-flex items-center px-8 py-4 bg-blue-600 text-[var(--text-primary)] rounded-lg hover:bg-blue-700 transition text-lg font-semibold">
                View All Cars <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <CarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-[var(--text-secondary)] text-lg">No cars available yet. Check back soon!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedCars;
