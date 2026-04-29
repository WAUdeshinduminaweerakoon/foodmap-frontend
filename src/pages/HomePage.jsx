import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiArrowRight, FiMapPin, FiStar, FiUsers } from 'react-icons/fi';
import SriLankaMap from '../components/map/SriLankaMap';
import SearchBar from '../components/common/SearchBar';
import RestaurantCard from '../components/restaurant/RestaurantCard';
import BlogCard from '../components/blog/BlogCard';
import { restaurantAPI } from '../utils/api';
import { blogAPI } from '../utils/api';
import { CUISINE_TYPES, TYPE_ICONS } from '../utils/constants';

const STATS = [
  { icon: '🍽️', value: '500+', label: 'Restaurants Listed' },
  { icon: <FiMapPin />, value: '9', label: 'Provinces Covered' },
  { icon: <FiStar />, value: '10k+', label: 'Reviews Posted' },
  { icon: <FiUsers />, value: '50k+', label: 'Food Lovers' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      restaurantAPI.getAll({ featured: true, limit: 6 }),
      restaurantAPI.getAll({ limit: 8, sort: '-createdAt' }),
      blogAPI.getAll({ limit: 3 }),
    ]).then(([f, r, b]) => {
      setFeatured(f.data.data || []);
      setRecent(r.data.data || []);
      setBlogs(b.data.data || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Helmet><title>FoodMap Sri Lanka — Discover Local Flavours</title></Helmet>

      {/* ─── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-900 via-saffron-800 to-spice-700 text-white">
        <div className="absolute inset-0 bg-batik opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-transparent" />

        <div className="relative page-container py-24 md:py-32">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="badge bg-saffron-500/30 text-saffron-200 border border-saffron-400/40 text-xs font-semibold tracking-widest uppercase px-3 py-1">
                🇱🇰 Pearl of the Indian Ocean
              </span>
            </div>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-5 drop-shadow-lg">
              Taste the Heart of <span className="text-saffron-300">Sri Lanka</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-8 max-w-xl leading-relaxed">
              Discover restaurants, juice bars and food trucks across all 9 provinces — from Colombo's vibrant streets to Jaffna's rich flavours.
            </p>

            {/* Search */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
              <SearchBar />
            </div>

            {/* Quick cuisine filters */}
            <div className="flex flex-wrap gap-2 mt-5">
              {['Sri Lankan','Seafood','Vegetarian','Street Food','Beverages'].map(c => (
                <Link key={c} to={`/search?cuisine=${c}`}
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-sm font-medium text-white transition-all border border-white/20 backdrop-blur-sm">
                  {c}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" className="w-full fill-amber-50" preserveAspectRatio="none">
            <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
          </svg>
        </div>
      </section>

      {/* ─── Stats ────────────────────────────────────────────── */}
      <section className="page-container -mt-2 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((s, i) => (
            <div key={i} className="card p-5 text-center hover:shadow-md transition-shadow">
              <div className="text-3xl mb-1">{s.icon}</div>
              <div className="font-display font-bold text-2xl text-stone-800">{s.value}</div>
              <div className="text-sm text-stone-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Interactive Map ──────────────────────────────────── */}
      <section className="page-container mb-20">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="section-title">Explore the Map</h2>
            <p className="text-stone-500 mt-1">Click any pin to discover a restaurant near you</p>
          </div>
        </div>
        <SriLankaMap height="520px" />
      </section>

      {/* ─── Featured ─────────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="page-container mb-20">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="section-title">⭐ Featured Places</h2>
              <p className="text-stone-500 mt-1">Handpicked by our team</p>
            </div>
            <Link to="/search?featured=true" className="btn-ghost text-sm">View all <FiArrowRight /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map(r => <RestaurantCard key={r._id} restaurant={r} />)}
          </div>
        </section>
      )}

      {/* ─── Browse by Type ───────────────────────────────────── */}
      <section className="bg-white py-16 mb-20">
        <div className="page-container">
          <h2 className="section-title text-center mb-2">Browse by Type</h2>
          <p className="text-center text-stone-500 mb-10">Find exactly what you're craving</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {[
              { type: 'restaurant', label: 'Restaurants' },
              { type: 'juice_bar',  label: 'Juice Bars' },
              { type: 'food_truck', label: 'Food Trucks' },
              { type: 'cafe',       label: 'Cafés' },
              { type: 'bakery',     label: 'Bakeries' },
              { type: 'other',      label: 'Others' },
            ].map(({ type, label }) => (
              <Link key={type} to={`/search?type=${type}`}
                className="card p-5 text-center hover:shadow-md hover:-translate-y-1 transition-all group">
                <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{TYPE_ICONS[type]}</div>
                <p className="font-semibold text-stone-700 text-sm">{label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Recently Added ───────────────────────────────────── */}
      <section className="page-container mb-20">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="section-title">🆕 Recently Added</h2>
            <p className="text-stone-500 mt-1">Fresh on the map</p>
          </div>
          <Link to="/search" className="btn-ghost text-sm">Browse all <FiArrowRight /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recent.slice(0, 4).map(r => <RestaurantCard key={r._id} restaurant={r} />)}
        </div>
      </section>

      {/* ─── Blog ─────────────────────────────────────────────── */}
      {blogs.length > 0 && (
        <section className="bg-gradient-to-b from-amber-50 to-white py-16 mb-8">
          <div className="page-container">
            <div className="flex items-end justify-between mb-6">
              <div>
                <h2 className="section-title">📖 From the Blog</h2>
                <p className="text-stone-500 mt-1">Stories, dishes & food culture</p>
              </div>
              <Link to="/blogs" className="btn-ghost text-sm">All articles <FiArrowRight /></Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogs.map(b => <BlogCard key={b._id} blog={b} />)}
            </div>
          </div>
        </section>
      )}

      {/* ─── CTA ──────────────────────────────────────────────── */}
      <section className="page-container mb-20">
        <div className="rounded-3xl bg-gradient-to-br from-saffron-500 to-spice-600 p-10 md:p-16 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-batik opacity-20" />
          <div className="relative">
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">Own a Restaurant?</h2>
            <p className="text-white/85 text-lg mb-8 max-w-lg mx-auto">
              List your restaurant, juice bar or food truck for free and reach thousands of food lovers across Sri Lanka.
            </p>
            <Link to="/register?role=owner" className="inline-flex items-center gap-2 bg-white text-saffron-700 font-bold px-8 py-3.5 rounded-xl hover:bg-amber-50 transition-all text-lg shadow-lg hover:shadow-xl">
              Get Listed Free <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}