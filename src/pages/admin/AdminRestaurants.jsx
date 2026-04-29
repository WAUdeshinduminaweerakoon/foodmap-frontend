// PATH: frontend/src/pages/admin/AdminRestaurants.jsx
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  FiCheck, FiX, FiStar, FiEye, FiExternalLink,
  FiSearch, FiAlertTriangle, FiMapPin, FiPhone,
  FiClock, FiUsers, FiChevronDown, FiChevronUp, FiInfo
} from 'react-icons/fi';
import { adminAPI } from '../../utils/api';
import { formatDate, getOpenStatus } from '../../utils/helpers';
import { TYPE_ICONS } from '../../utils/constants';
import Pagination from '../../components/common/Pagination';
import StarRating from '../../components/common/StarRating';
import toast from 'react-hot-toast';

const STATUS_TABS = [
  { value: '',          label: 'All' },
  { value: 'pending',   label: '⏳ Pending' },
  { value: 'approved',  label: '✅ Approved' },
  { value: 'rejected',  label: '❌ Rejected' },
  { value: 'suspended', label: '🚫 Suspended' },
];

const STATUS_BADGE = {
  pending:   'badge-saffron',
  approved:  'badge-green',
  rejected:  'badge-red',
  suspended: 'badge-gray',
};

/* ── Full restaurant detail modal ────────────────────────────────────────── */
function RestaurantDetailModal({ restaurant: r, onClose, onStatusUpdate }) {
  const [notes, setNotes]           = useState(r.adminNotes || '');
  const [confirmAction, setConfirm] = useState(null);
  const [hoursOpen, setHoursOpen]   = useState(false);

  if (!r) return null;
  const { isOpen, label: openLabel } = getOpenStatus(r.openingHours);

  const doAction = async (action) => {
    await onStatusUpdate(r._id, action, notes);
    setConfirm(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-6 overflow-y-auto bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl mb-8 bg-white shadow-2xl rounded-2xl animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Banner */}
        <div className="relative overflow-hidden h-52 rounded-t-2xl bg-stone-100">
          {r.bannerImages?.[0]?.url
            ? <img src={r.bannerImages[0].url} alt={r.name} className="object-cover w-full h-full" />
            : <div className="flex items-center justify-center w-full h-full text-7xl bg-gradient-to-br from-amber-50 to-saffron-100">{TYPE_ICONS[r.type] || '🍽️'}</div>
          }
          {/* Open / Closed pill */}
          <span className={`absolute bottom-3 left-3 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg backdrop-blur-sm
            ${isOpen ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            ● {isOpen ? 'Open Now' : 'Currently Closed'}
          </span>
          {/* Close button */}
          <button onClick={onClose}
            className="absolute flex items-center justify-center text-white transition-colors rounded-full top-3 right-3 w-9 h-9 bg-black/50 hover:bg-black/70">
            <FiX size={16} />
          </button>
          {/* Extra banners row */}
          {r.bannerImages?.length > 1 && (
            <div className="absolute bottom-3 right-3 flex gap-1.5">
              {r.bannerImages.slice(1, 5).map((img, i) => (
                <img key={i} src={img.url} alt="" className="object-cover border-2 border-white rounded-lg shadow w-11 h-11" />
              ))}
              {r.bannerImages.length > 5 && (
                <div className="flex items-center justify-center text-xs font-bold text-white border-2 border-white rounded-lg w-11 h-11 bg-black/60">
                  +{r.bannerImages.length - 4}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-6">
          {/* Name + status */}
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-2xl">{TYPE_ICONS[r.type] || '🍽️'}</span>
                <span className="text-xs capitalize badge-gray">{r.type?.replace('_', ' ')}</span>
                {r.isFeatured && <span className="text-xs badge-saffron">⭐ Featured</span>}
                <span className={`badge ${STATUS_BADGE[r.status] || 'badge-gray'} capitalize`}>{r.status}</span>
              </div>
              <h2 className="text-2xl font-bold font-display text-stone-800">{r.name}</h2>
              {r.cuisineTypes?.length > 0 && (
                <p className="text-sm text-stone-500">{r.cuisineTypes.join(' · ')}</p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <StarRating rating={r.averageRating || 0} size="sm" />
                <span className="text-sm text-stone-500">
                  {r.averageRating > 0 ? `${r.averageRating.toFixed(1)} · ${r.totalReviews} reviews` : 'No reviews yet'}
                </span>
              </div>
            </div>
            <div className="text-sm text-right">
              <p className="text-xs text-stone-400">Submitted</p>
              <p className="font-medium text-stone-600">{formatDate(r.createdAt)}</p>
              <p className="mt-1 text-xs text-stone-400">{r.totalViews || 0} views</p>
            </div>
          </div>

          {/* Description */}
          <div className="p-4 mb-5 border bg-amber-50 border-amber-100 rounded-xl">
            <p className="mb-1 text-xs font-bold text-saffron-700">About</p>
            <p className="text-sm leading-relaxed text-stone-700">{r.description}</p>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-1 gap-4 mb-5 sm:grid-cols-2">
            {/* Owner */}
            <div className="p-4 border rounded-xl border-stone-200">
              <h3 className="font-semibold text-stone-700 text-xs uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <FiInfo size={12}/> Owner
              </h3>
              <div className="flex items-center gap-3">
                {r.owner?.avatar
                  ? <img src={r.owner.avatar} alt="" className="object-cover w-10 h-10 rounded-full" />
                  : <div className="flex items-center justify-center w-10 h-10 text-sm font-bold rounded-full bg-saffron-100 text-saffron-700">
                      {r.owner?.name?.[0]?.toUpperCase()}
                    </div>
                }
                <div>
                  <p className="text-sm font-semibold text-stone-800">{r.owner?.name}</p>
                  <p className="text-xs text-stone-500">{r.owner?.email}</p>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="p-4 border rounded-xl border-stone-200">
              <h3 className="font-semibold text-stone-700 text-xs uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <FiPhone size={12}/> Contact
              </h3>
              {r.contact?.phone    && <p className="mb-1 text-sm text-stone-700">📞 {r.contact.phone}</p>}
              {r.contact?.whatsapp && <p className="mb-1 text-sm text-stone-700">💬 {r.contact.whatsapp}</p>}
              {r.contact?.email    && <p className="mb-1 text-sm text-stone-700">✉️ {r.contact.email}</p>}
              {r.contact?.facebook && (
                <a href={r.contact.facebook} target="_blank" rel="noopener noreferrer"
                  className="block text-xs text-blue-600 hover:underline">Facebook page</a>
              )}
              {!r.contact?.phone && !r.contact?.whatsapp && (
                <p className="text-xs italic text-stone-400">No contact info provided</p>
              )}
            </div>

            {/* Location */}
            <div className="p-4 border rounded-xl border-stone-200">
              <h3 className="font-semibold text-stone-700 text-xs uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <FiMapPin size={12}/> Location
              </h3>
              {r.location?.street  && <p className="text-xs text-stone-500">{r.location.street}</p>}
              <p className="text-sm text-stone-700">{r.location?.address}</p>
              <p className="text-sm text-stone-600">{r.location?.city}, {r.location?.district}</p>
              <p className="text-sm text-stone-600">{r.location?.province}</p>
              {r.location?.coordinates?.lat && (
                <a
                  href={`https://www.google.com/maps?q=${r.location.coordinates.lat},${r.location.coordinates.lng}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-block mt-1 text-xs text-blue-600 hover:underline">
                  📍 Open in Google Maps
                </a>
              )}
              {r.location?.seatingCapacity > 0 && (
                <p className="flex items-center gap-1 mt-1 text-xs text-stone-500">
                  <FiUsers size={10}/> Seats {r.location.seatingCapacity} people
                </p>
              )}
              {r.location?.deliveryAvailable && (
                <p className="text-xs text-green-600 mt-0.5">🛵 Delivery available</p>
              )}
            </div>

            {/* Features */}
            <div className="p-4 border rounded-xl border-stone-200">
              <h3 className="mb-3 text-xs font-semibold tracking-wide uppercase text-stone-700">✨ Features</h3>
              <div className="flex flex-wrap gap-1.5">
                {r.features && Object.entries(r.features).filter(([, v]) => v).map(([k]) => {
                  const map = { wifi:'WiFi', parking:'Parking', airConditioned:'AC', outdoorSeating:'Outdoor', liveMusic:'Live Music', kidsFriendly:'Kids OK', petFriendly:'Pets OK', vegetarianOptions:'Vegetarian', halalCertified:'Halal ☪️' };
                  return <span key={k} className="badge-green text-[10px] font-semibold">{map[k] || k}</span>;
                })}
                {(!r.features || !Object.values(r.features).some(Boolean)) && (
                  <p className="text-xs italic text-stone-400">None listed</p>
                )}
              </div>
            </div>
          </div>

          {/* Opening hours */}
          {r.openingHours?.length > 0 && (
            <div className="mb-4 overflow-hidden border rounded-xl border-stone-200">
              <button type="button"
                className="flex items-center justify-between w-full px-4 py-3 transition-colors hover:bg-stone-50"
                onClick={() => setHoursOpen(!hoursOpen)}>
                <span className="font-semibold text-stone-700 text-sm flex items-center gap-1.5">
                  <FiClock size={13}/> Opening Hours
                </span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${isOpen ? 'text-green-600' : 'text-red-500'}`}>{openLabel}</span>
                  {hoursOpen ? <FiChevronUp size={14}/> : <FiChevronDown size={14}/>}
                </div>
              </button>
              {hoursOpen && (
                <div className="grid grid-cols-2 px-4 pt-3 pb-3 border-t border-stone-100 gap-x-6">
                  {r.openingHours.map(h => (
                    <div key={h.day} className="flex justify-between text-xs text-stone-600 py-0.5">
                      <span className="font-medium">{h.day.slice(0,3)}</span>
                      <span>{h.isOpen ? `${h.openTime}–${h.closeTime}` : <span className="text-red-400">Closed</span>}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* How to order */}
          {r.orderingMethod && (
            <div className="p-4 mb-4 border bg-saffron-50 border-saffron-100 rounded-xl">
              <p className="mb-1 text-xs font-bold text-saffron-700">📦 How to Order</p>
              <p className="text-sm text-stone-600">{r.orderingMethod}</p>
            </div>
          )}

          {/* Existing admin notes */}
          {r.adminNotes && !confirmAction && (
            <div className="p-4 mb-4 border border-red-100 bg-red-50 rounded-xl">
              <p className="mb-1 text-xs font-bold text-red-700">Previous Admin Note</p>
              <p className="text-sm text-stone-600">{r.adminNotes}</p>
            </div>
          )}

          {/* Action bar */}
          {!confirmAction ? (
            <div className="flex flex-wrap gap-3 pt-4 mt-2 border-t border-stone-100">
              {r.status === 'pending' && (
                <>
                  <button onClick={() => setConfirm('approved')}
                    className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-green-500 hover:bg-green-600 transition-all flex items-center justify-center gap-2">
                    <FiCheck /> Approve
                  </button>
                  <button onClick={() => setConfirm('rejected')}
                    className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-red-500 hover:bg-red-600 transition-all flex items-center justify-center gap-2">
                    <FiX /> Reject
                  </button>
                </>
              )}
              {r.status === 'approved' && (
                <>
                  <a href={`/restaurant/${r.slug}`} target="_blank" rel="noopener noreferrer"
                    className="flex-1 py-2.5 rounded-xl font-semibold bg-blue-500 hover:bg-blue-600 text-white transition-all flex items-center justify-center gap-2">
                    <FiExternalLink /> View Live Page
                  </a>
                  <button onClick={() => setConfirm('suspended')}
                    className="py-2.5 px-5 rounded-xl font-semibold text-white bg-orange-500 hover:bg-orange-600 transition-all flex items-center gap-2">
                    <FiAlertTriangle /> Suspend
                  </button>
                </>
              )}
              {(r.status === 'rejected' || r.status === 'suspended') && (
                <button onClick={() => setConfirm('approved')}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-green-500 hover:bg-green-600 transition-all flex items-center justify-center gap-2">
                  <FiCheck /> Re-approve
                </button>
              )}
              <button onClick={onClose} className="px-5 btn-ghost">Close</button>
            </div>
          ) : (
            <div className="pt-4 mt-2 border-t border-stone-100 animate-slide-down">
              <p className="mb-2 text-sm font-semibold text-stone-700">
                {confirmAction === 'approved' ? '✅' : confirmAction === 'rejected' ? '❌' : '🚫'}
                {' '}Confirm {confirmAction} — <span className="text-saffron-600">"{r.name}"</span>
              </p>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                className="mb-3 text-sm resize-none input"
                placeholder={confirmAction === 'rejected' ? 'Reason for rejection (shown to owner)…' : 'Optional note for the owner…'}
              />
              <div className="flex gap-3">
                <button onClick={() => doAction(confirmAction)}
                  className={`flex-1 py-2.5 rounded-xl font-semibold text-white transition-all
                    ${confirmAction === 'approved' ? 'bg-green-500 hover:bg-green-600'
                      : confirmAction === 'rejected' ? 'bg-red-500 hover:bg-red-600'
                      : 'bg-orange-500 hover:bg-orange-600'}`}>
                  Confirm
                </button>
                <button onClick={() => setConfirm(null)} className="px-5 btn-ghost">Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Main page ───────────────────────────────────────────────────────────── */
export default function AdminRestaurants() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [restaurants, setRestaurants]   = useState([]);
  const [loading, setLoading]           = useState(true);
  const [pagination, setPagination]     = useState({});
  const [page, setPage]                 = useState(1);
  const [search, setSearch]             = useState('');
  const [detailRestaurant, setDetail]   = useState(null);

  const status = searchParams.get('status') || '';

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getRestaurants({
        status: status || undefined, page, limit: 15,
        search: search || undefined
      });
      setRestaurants(data.data || []);
      setPagination(data.pagination || {});
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [status, page, search]);

  useEffect(() => { setPage(1); }, [status, search]);
  useEffect(() => { fetchList(); }, [fetchList]);

  const handleStatusUpdate = async (restaurantId, newStatus, adminNotes = '') => {
    try {
      await adminAPI.updateRestaurantStatus(restaurantId, { status: newStatus, adminNotes });
      setRestaurants(p => p.map(r => r._id === restaurantId ? { ...r, status: newStatus, adminNotes } : r));
      setDetail(prev => prev?._id === restaurantId ? { ...prev, status: newStatus, adminNotes } : prev);
      toast.success(`Restaurant ${newStatus}!`);
    } catch { toast.error('Failed to update status'); }
  };

  const handleToggleFeatured = async (id, current) => {
    try {
      await adminAPI.toggleFeatured(id);
      setRestaurants(p => p.map(r => r._id === id ? { ...r, isFeatured: !current } : r));
      toast.success(current ? 'Removed from featured' : 'Added to featured!');
    } catch { toast.error('Failed'); }
  };

  return (
    <>
      <Helmet><title>Manage Restaurants — Admin</title></Helmet>
      <div className="py-10 page-container">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-display text-stone-800">🏪 Restaurants</h1>
          <p className="mt-1 text-stone-500">Review, approve and manage all restaurant listings</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {STATUS_TABS.map(t => (
            <button key={t.value}
              onClick={() => setSearchParams(t.value ? { status: t.value } : {})}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all
                ${status === t.value ? 'bg-saffron-500 text-white shadow-sm' : 'bg-white border border-stone-200 text-stone-600 hover:border-saffron-300'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-sm mb-5">
          <FiSearch className="absolute -translate-y-1/2 left-3 top-1/2 text-stone-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search restaurants…" className="text-sm input pl-9" />
        </div>

        <div className="overflow-hidden card">
          {loading ? (
            <div className="p-10 text-center">
              <div className="w-8 h-8 mx-auto border-4 rounded-full border-saffron-400 border-t-transparent animate-spin" />
            </div>
          ) : restaurants.length === 0 ? (
            <div className="p-12 text-center text-stone-400">
              <p className="mb-3 text-4xl">🏪</p><p>No restaurants found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-stone-50 border-stone-200">
                    {['Restaurant','Owner','Location','Status','Rating','Featured','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold tracking-wide text-left uppercase text-stone-600 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {restaurants.map(r => {
                    const { isOpen } = getOpenStatus(r.openingHours);
                    return (
                      <tr key={r._id} className="transition-colors hover:bg-amber-50/30">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {r.bannerImages?.[0]?.url
                              ? <img src={r.bannerImages[0].url} alt="" className="object-cover rounded-lg w-9 h-9 shrink-0"/>
                              : <span className="text-xl shrink-0">{TYPE_ICONS[r.type] || '🍽️'}</span>
                            }
                            <div>
                              <p className="font-semibold leading-tight text-stone-800">{r.name}</p>
                              <p className="text-xs text-stone-400">{formatDate(r.createdAt)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-stone-700">{r.owner?.name}</p>
                          <p className="text-xs text-stone-400 truncate max-w-[140px]">{r.owner?.email}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p className="text-stone-700">{r.location?.city}</p>
                          <p className="text-stone-400">{r.location?.province?.replace(' Province','')}</p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-1">
                            <span className={`badge ${STATUS_BADGE[r.status] || 'badge-gray'} capitalize`}>{r.status}</span>
                            <span className={`text-[10px] font-semibold ${isOpen ? 'text-green-600' : 'text-red-500'}`}>
                              ● {isOpen ? 'Open' : 'Closed'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">
                          {r.averageRating > 0 ? `⭐ ${r.averageRating.toFixed(1)} (${r.totalReviews})` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => handleToggleFeatured(r._id, r.isFeatured)}
                            className={`p-1.5 rounded-lg transition-all ${r.isFeatured ? 'bg-saffron-100 text-saffron-600' : 'bg-stone-100 text-stone-400 hover:bg-saffron-50 hover:text-saffron-500'}`}
                            title={r.isFeatured ? 'Remove featured' : 'Set featured'}>
                            <FiStar size={14}/>
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            {/* View full details — works for ALL statuses */}
                            <button onClick={() => setDetail(r)}
                              className="p-1.5 bg-saffron-50 hover:bg-saffron-100 text-saffron-600 rounded-lg transition-colors"
                              title="View full details & take action">
                              <FiEye size={14}/>
                            </button>
                            {/* Quick approve for pending */}
                            {r.status === 'pending' && (
                              <button onClick={() => setDetail(r)}
                                className="p-1.5 bg-green-50 hover:bg-green-100 text-green-600 rounded-lg transition-colors"
                                title="Review & Approve">
                                <FiCheck size={14}/>
                              </button>
                            )}
                            {/* View live page for approved */}
                            {r.status === 'approved' && (
                              <a href={`/restaurant/${r.slug}`} target="_blank" rel="noopener noreferrer"
                                className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-500 rounded-lg transition-colors"
                                title="View live page">
                                <FiExternalLink size={14}/>
                              </a>
                            )}
                            {/* Quick re-approve */}
                            {(r.status === 'rejected' || r.status === 'suspended') && (
                              <button onClick={() => handleStatusUpdate(r._id, 'approved')}
                                className="p-1.5 bg-green-50 hover:bg-green-100 text-green-600 rounded-lg transition-colors"
                                title="Re-approve">
                                <FiCheck size={14}/>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <Pagination page={page} pages={pagination.pages || 1}
          onChange={p => { setPage(p); window.scrollTo({ top: 0 }); }} />
      </div>

      {detailRestaurant && (
        <RestaurantDetailModal
          restaurant={detailRestaurant}
          onClose={() => setDetail(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </>
  );
}
