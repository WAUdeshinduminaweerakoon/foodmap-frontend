import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiUsers, FiShoppingBag, FiBookOpen, FiStar, FiClock, FiCheckCircle, FiXCircle, FiTrendingUp } from 'react-icons/fi';
import { adminAPI } from '../../utils/api';
import { formatRelative } from '../../utils/helpers';
import { STATUS_COLORS } from '../../utils/constants';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then(({ data }) => setData(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const stats = data?.stats || {};
  const recentRestaurants = data?.recentRestaurants || [];

  const STAT_CARDS = [
    { label: 'Total Restaurants', value: stats.totalRestaurants, icon: <FiShoppingBag />, color: 'bg-blue-50 text-blue-600', href: '/admin/restaurants' },
    { label: 'Pending Approval', value: stats.pendingRestaurants, icon: <FiClock />, color: 'bg-amber-50 text-amber-600', href: '/admin/restaurants?status=pending', alert: stats.pendingRestaurants > 0 },
    { label: 'Approved Listings', value: stats.approvedRestaurants, icon: <FiCheckCircle />, color: 'bg-green-50 text-green-600', href: '/admin/restaurants?status=approved' },
    { label: 'Total Users', value: stats.totalUsers, icon: <FiUsers />, color: 'bg-purple-50 text-purple-600', href: '/admin/users' },
    { label: 'Total Reviews', value: stats.totalReviews, icon: <FiStar />, color: 'bg-saffron-50 text-saffron-600' },
    { label: 'Blog Articles', value: stats.totalBlogs, icon: <FiBookOpen />, color: 'bg-rose-50 text-rose-600', href: '/admin/blogs' },
  ];

  return (
    <>
      <Helmet><title>Admin Dashboard — FoodMap Sri Lanka</title></Helmet>
      <div className="page-container py-10">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-stone-800">🛡️ Admin Dashboard</h1>
          <p className="text-stone-500 mt-1">Manage FoodMap Sri Lanka</p>
        </div>

        {/* Quick nav */}
        <div className="flex flex-wrap gap-3 mb-8">
          {[
            { to: '/admin/restaurants', label: '🏪 Restaurants', badge: stats.pendingRestaurants },
            { to: '/admin/users',       label: '👥 Users' },
            { to: '/admin/blogs',       label: '📖 Blogs' },
            { to: '/admin/blogs/new',   label: '✏️ New Blog' },
          ].map(l => (
            <Link key={l.to} to={l.to} className="btn-secondary text-sm py-2 relative">
              {l.label}
              {l.badge > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse-soft">
                  {l.badge}
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          {STAT_CARDS.map((s, i) => (
            <div key={i} className={`card p-5 ${s.alert ? 'ring-2 ring-amber-400' : ''}`}>
              {s.href
                ? <Link to={s.href} className="block group">
                    <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center text-lg mb-3`}>{s.icon}</div>
                    <div className="font-display font-bold text-3xl text-stone-800 mb-0.5">{s.value ?? '—'}</div>
                    <div className="text-sm text-stone-500 group-hover:text-saffron-600 transition-colors">{s.label}</div>
                  </Link>
                : <>
                    <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center text-lg mb-3`}>{s.icon}</div>
                    <div className="font-display font-bold text-3xl text-stone-800 mb-0.5">{s.value ?? '—'}</div>
                    <div className="text-sm text-stone-500">{s.label}</div>
                  </>
              }
            </div>
          ))}
        </div>

        {/* Pending restaurants */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-xl text-stone-800">
              Pending Approvals
              {stats.pendingRestaurants > 0 && (
                <span className="ml-2 inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                  {stats.pendingRestaurants}
                </span>
              )}
            </h2>
            <Link to="/admin/restaurants?status=pending" className="text-sm text-saffron-600 hover:underline">View all</Link>
          </div>

          {recentRestaurants.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-3xl mb-2">✅</p>
              <p className="text-stone-400">No pending approvals</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentRestaurants.map(r => (
                <div key={r._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-stone-50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-saffron-100 flex items-center justify-center text-xl shrink-0">🏪</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-stone-800 text-sm truncate">{r.name}</p>
                    <p className="text-xs text-stone-400">{r.owner?.name} · {r.owner?.email}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-stone-400">{formatRelative(r.createdAt)}</span>
                    <Link to={`/admin/restaurants?id=${r._id}`} className="btn-primary text-xs py-1.5 px-3">Review</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
