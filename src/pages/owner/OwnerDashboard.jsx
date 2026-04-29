// PATH: frontend/src/pages/owner/OwnerDashboard.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  FiEdit, FiBook, FiStar, FiEye,
  FiAlertCircle, FiCheckCircle, FiClock
} from 'react-icons/fi';
import { restaurantAPI, reviewAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatRelative } from '../../utils/helpers';
import StarRating from '../../components/common/StarRating';
import QRCodeCard from '../../components/restaurant/QRCodeCard';

const STATUS_INFO = {
  pending: {
    icon: <FiClock />,
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
    msg: 'Your restaurant is under review. We\'ll notify you once approved — usually within 24 hours.'
  },
  approved: {
    icon: <FiCheckCircle />,
    color: 'text-green-600',
    bg: 'bg-green-50 border-green-200',
    msg: 'Your restaurant is live and visible to customers across Sri Lanka!'
  },
  rejected: {
    icon: <FiAlertCircle />,
    color: 'text-red-600',
    bg: 'bg-red-50 border-red-200',
    msg: 'Your submission was rejected. Please review the admin notes below, make the necessary changes, and resubmit.'
  },
  suspended: {
    icon: <FiAlertCircle />,
    color: 'text-orange-600',
    bg: 'bg-orange-50 border-orange-200',
    msg: 'Your restaurant has been temporarily suspended. Please contact our support team.'
  },
};

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [reviews, setReviews]       = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    restaurantAPI.getMine()
      .then(({ data }) => {
        setRestaurant(data.data);
        if (data.data?._id) {
          reviewAPI.getByRestaurant(data.data._id, { limit: 5 })
            .then(({ data: rd }) => setReviews(rd.data || []))
            .catch(() => {});
        }
      })
      .catch(() => setRestaurant(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-12 h-12 border-4 rounded-full border-saffron-400 border-t-transparent animate-spin" />
    </div>
  );

  return (
    <>
      <Helmet><title>Owner Dashboard — FoodMap Sri Lanka</title></Helmet>
      <div className="py-10 page-container">

        {/* Greeting */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-display text-stone-800">
            👋 Welcome, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-stone-500">Manage your restaurant listing on FoodMap Sri Lanka</p>
        </div>

        {/* ── No restaurant yet ── */}
        {!restaurant ? (
          <div className="max-w-lg p-12 mx-auto text-center card animate-fade-in">
            <span className="block mb-4 text-6xl">🏪</span>
            <h2 className="mb-2 text-2xl font-bold font-display text-stone-800">List your restaurant</h2>
            <p className="mb-6 leading-relaxed text-stone-500">
              Create your restaurant page and start reaching thousands of food lovers across Sri Lanka. It's free!
            </p>
            <Link to="/owner/restaurant" className="px-8 py-3 text-base btn-primary">
              Create Restaurant Page
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

            {/* ── Main column ── */}
            <div className="space-y-5 lg:col-span-2">

              {/* Status banner */}
              {(() => {
                const s = STATUS_INFO[restaurant.status] || STATUS_INFO.pending;
                return (
                  <div className={`${s.bg} border rounded-2xl p-4 flex items-start gap-3`}>
                    <span className={`${s.color} text-2xl mt-0.5 shrink-0`}>{s.icon}</span>
                    <div className="flex-1">
                      <p className={`font-bold ${s.color} capitalize`}>
                        Status: {restaurant.status}
                      </p>
                      <p className="text-stone-600 text-sm mt-0.5">{s.msg}</p>
                      {restaurant.adminNotes && (
                        <div className="p-3 mt-3 border bg-white/70 rounded-xl border-current/10">
                          <p className="text-xs font-bold text-stone-600 mb-0.5">Admin Note:</p>
                          <p className="text-sm text-stone-700">{restaurant.adminNotes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Total Views',  value: restaurant.totalViews || 0,  icon: <FiEye />,  color: 'text-blue-600',    bg: 'bg-blue-50' },
                  { label: 'Avg Rating',   value: restaurant.averageRating > 0 ? restaurant.averageRating.toFixed(1) : '—', icon: <FiStar />, color: 'text-saffron-600', bg: 'bg-saffron-50' },
                  { label: 'Reviews',      value: restaurant.totalReviews || 0, icon: <FiBook />, color: 'text-green-600',   bg: 'bg-green-50' },
                ].map(s => (
                  <div key={s.label} className="p-4 text-center transition-shadow card hover:shadow-md">
                    <div className={`w-10 h-10 ${s.bg} ${s.color} rounded-xl flex items-center justify-center text-lg mx-auto mb-2`}>{s.icon}</div>
                    <div className="text-2xl font-bold font-display text-stone-800">{s.value}</div>
                    <div className="text-xs text-stone-500 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Recent reviews */}
              <div className="p-5 card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold font-display text-stone-800">Recent Reviews</h3>
                  {restaurant.status === 'approved' && (
                    <Link to={`/restaurant/${restaurant.slug}`}
                      className="text-xs font-medium text-saffron-600 hover:underline">
                      View all on page →
                    </Link>
                  )}
                </div>
                {reviews.length === 0 ? (
                  <div className="py-8 text-center text-stone-400">
                    <p className="mb-2 text-3xl">💬</p>
                    <p className="text-sm">No reviews yet. Once your restaurant is approved, customers can start reviewing!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map(r => (
                      <div key={r._id}
                        className="flex items-start gap-3 pb-3 border-b border-stone-50 last:border-0">
                        {r.user?.avatar
                          ? <img src={r.user.avatar} alt="" className="object-cover w-8 h-8 rounded-full shrink-0" />
                          : <div className="flex items-center justify-center w-8 h-8 text-sm font-bold rounded-full bg-saffron-100 text-saffron-700 shrink-0">
                              {r.user?.name?.[0]?.toUpperCase()}
                            </div>
                        }
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-stone-700">{r.user?.name}</p>
                            <StarRating rating={r.rating} size="sm" />
                          </div>
                          <p className="text-xs text-stone-500 line-clamp-2 mt-0.5">{r.comment}</p>
                        </div>
                        <span className="text-xs text-stone-400 shrink-0 whitespace-nowrap">
                          {formatRelative(r.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ── Sidebar ── */}
            <div className="space-y-4">

              {/* Restaurant card */}
              <div className="p-5 card">
                {restaurant.bannerImages?.[0]?.url && (
                  <img
                    src={restaurant.bannerImages[0].url}
                    alt={restaurant.name}
                    className="object-cover w-full mb-3 h-28 rounded-xl"
                  />
                )}
                <h3 className="font-bold leading-snug font-display text-stone-800">{restaurant.name}</h3>
                <p className="mb-4 text-xs capitalize text-stone-400">
                  {restaurant.type?.replace('_',' ')} · {restaurant.location?.city}, {restaurant.location?.province?.replace(' Province','')}
                </p>
                <div className="space-y-2">
                  <Link to="/owner/restaurant" className="btn-secondary w-full justify-center text-sm py-2.5">
                    <FiEdit size={14} /> Edit Details
                  </Link>
                  <Link to="/owner/menu" className="btn-primary w-full justify-center text-sm py-2.5">
                    <FiBook size={14} /> Manage Menu
                  </Link>
                  {restaurant.status === 'approved' && (
                    <Link to={`/restaurant/${restaurant.slug}`} target="_blank"
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-stone-600 border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors">
                      <FiEye size={14} /> View Live Page
                    </Link>
                  )}
                </div>
              </div>

              {/* QR Code card — show once approved */}
              {restaurant.status === 'approved' && (
                <QRCodeCard restaurant={restaurant} />
              )}

              {/* QR pending message */}
              {restaurant.status !== 'approved' && (
                <div className="p-5 text-center border-2 border-dashed card border-stone-200">
                  <span className="block mb-2 text-3xl">📲</span>
                  <p className="mb-1 text-sm font-semibold text-stone-600">QR Code</p>
                  <p className="text-xs text-stone-400">
                    Your unique QR code will appear here once your restaurant is approved.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
