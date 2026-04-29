import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FiSearch, FiMapPin, FiSliders, FiX } from 'react-icons/fi';
import { PROVINCES, DISTRICTS, CUISINE_TYPES, RESTAURANT_TYPES } from '../../utils/constants';

export default function SearchBar({ compact = false }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [form, setForm] = useState({
    search: params.get('search') || '',
    province: params.get('province') || '',
    district: params.get('district') || '',
    city: params.get('city') || '',
    street: params.get('street') || '',
    type: params.get('type') || '',
    cuisine: params.get('cuisine') || '',
  });

  const districts = form.province ? DISTRICTS[form.province] || [] : [];

  const set = (k, v) => setForm(p => ({ ...p, [k]: v, ...(k === 'province' ? { district: '' } : {}) }));

  const handleSubmit = (e) => {
    e?.preventDefault();
    const q = new URLSearchParams();
    Object.entries(form).forEach(([k, v]) => { if (v) q.set(k, v); });
    navigate(`/search?${q.toString()}`);
  };

  const clearAll = () => {
    setForm({ search: '', province: '', district: '', city: '', street: '', type: '', cuisine: '' });
  };

  const hasFilters = Object.values(form).some(Boolean);

  return (
    <form onSubmit={handleSubmit} className={`${compact ? '' : 'bg-white rounded-2xl shadow-lg border border-amber-100 p-4 md:p-6'}`}>
      {/* Main search row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={form.search}
            onChange={e => set('search', e.target.value)}
            placeholder="Search restaurants, juice bars, food trucks…"
            className="input pl-10"
          />
        </div>
        <button type="button" onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 font-medium text-sm transition-all
            ${showFilters || hasFilters ? 'border-saffron-400 text-saffron-700 bg-saffron-50' : 'border-stone-200 text-stone-600 hover:border-saffron-300'}`}>
          <FiSliders /> Filters {hasFilters && <span className="w-5 h-5 rounded-full bg-saffron-500 text-white text-xs flex items-center justify-center">{Object.values(form).filter(Boolean).length}</span>}
        </button>
        <button type="submit" className="btn-primary px-6">Search</button>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="mt-4 pt-4 border-t border-amber-100 animate-slide-down">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* Province */}
            <select value={form.province} onChange={e => set('province', e.target.value)} className="select text-sm">
              <option value="">Province</option>
              {PROVINCES.map(p => <option key={p}>{p}</option>)}
            </select>

            {/* District */}
            <select value={form.district} onChange={e => set('district', e.target.value)} className="select text-sm" disabled={!form.province}>
              <option value="">District</option>
              {districts.map(d => <option key={d}>{d}</option>)}
            </select>

            {/* City */}
            <div className="relative">
              <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm" />
              <input value={form.city} onChange={e => set('city', e.target.value)}
                placeholder="City" className="input pl-8 text-sm" />
            </div>

            {/* Street */}
            <input value={form.street} onChange={e => set('street', e.target.value)}
              placeholder="Street" className="input text-sm" />

            {/* Type */}
            <select value={form.type} onChange={e => set('type', e.target.value)} className="select text-sm">
              <option value="">All Types</option>
              {RESTAURANT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>

            {/* Cuisine */}
            <select value={form.cuisine} onChange={e => set('cuisine', e.target.value)} className="select text-sm">
              <option value="">Cuisine</option>
              {CUISINE_TYPES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {hasFilters && (
            <button type="button" onClick={clearAll}
              className="mt-3 flex items-center gap-1.5 text-sm text-stone-500 hover:text-red-500 transition-colors">
              <FiX /> Clear all filters
            </button>
          )}
        </div>
      )}
    </form>
  );
}