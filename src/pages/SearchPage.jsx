import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SearchBar from '../components/common/SearchBar';
import RestaurantCard from '../components/restaurant/RestaurantCard';
import SriLankaMap from '../components/map/SriLankaMap';
import Pagination from '../components/common/Pagination';
import { restaurantAPI } from '../utils/api';
import { FiGrid, FiMap } from 'react-icons/fi';

export default function SearchPage() {
  const [params] = useSearchParams();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [view, setView] = useState('grid');

  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    try {
      const filters = Object.fromEntries(params.entries());
      const { data } = await restaurantAPI.getAll({ ...filters, page, limit: 12 });
      setRestaurants(data.data || []);
      setPagination(data.pagination || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [params, page]);

  useEffect(() => { setPage(1); }, [params.toString()]);
  useEffect(() => { fetchRestaurants(); }, [fetchRestaurants]);

  const searchSummary = () => {
    const parts = [];
    if (params.get('search')) parts.push(`"${params.get('search')}"`);
    if (params.get('cuisine')) parts.push(params.get('cuisine'));
    if (params.get('type')) parts.push(params.get('type').replace('_', ' '));
    if (params.get('city')) parts.push(`in ${params.get('city')}`);
    else if (params.get('district')) parts.push(`in ${params.get('district')}`);
    else if (params.get('province')) parts.push(`in ${params.get('province')}`);
    return parts.length ? parts.join(' · ') : 'All restaurants';
  };

  return (
    <>
      <Helmet><title>Search — FoodMap Sri Lanka</title></Helmet>

      {/* Header */}
      <div className="bg-white border-b border-amber-100 py-6">
        <div className="page-container">
          <SearchBar compact />
        </div>
      </div>

      <div className="page-container py-8">
        {/* Results header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-stone-800">{searchSummary()}</h1>
            {!loading && (
              <p className="text-stone-500 text-sm mt-0.5">
                {pagination.total ?? restaurants.length} result{pagination.total !== 1 ? 's' : ''} found
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setView('grid')}
              className={`p-2.5 rounded-xl border transition-all ${view === 'grid' ? 'bg-saffron-500 text-white border-saffron-500' : 'border-stone-200 text-stone-500 hover:border-saffron-300'}`}>
              <FiGrid size={18} />
            </button>
            <button onClick={() => setView('map')}
              className={`p-2.5 rounded-xl border transition-all ${view === 'map' ? 'bg-saffron-500 text-white border-saffron-500' : 'border-stone-200 text-stone-500 hover:border-saffron-300'}`}>
              <FiMap size={18} />
            </button>
          </div>
        </div>

        {/* Map view */}
        {view === 'map' && (
          <div className="mb-8">
            <SriLankaMap height="480px" filterRestaurants={restaurants} />
          </div>
        )}

        {/* Grid view */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton h-48" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-5 rounded-lg w-3/4" />
                  <div className="skeleton h-4 rounded-lg w-1/2" />
                  <div className="skeleton h-4 rounded-lg w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-6xl mb-4">🔍</p>
            <h3 className="font-display text-2xl text-stone-600 mb-2">No restaurants found</h3>
            <p className="text-stone-400">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map(r => <RestaurantCard key={r._id} restaurant={r} />)}
          </div>
        )}

        <Pagination page={page} pages={pagination.pages || 1} onChange={p => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
      </div>
    </>
  );
}