import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  FiMapPin, FiPhone, FiClock, FiUsers, FiWifi,
  FiExternalLink, FiShare2, FiHeart, FiMessageSquare,
  FiChevronDown, FiChevronUp
} from 'react-icons/fi';
import { FaWhatsapp, FaFacebook, FaInstagram } from 'react-icons/fa';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import BannerSlider from '../components/restaurant/BannerSlider';
import MenuCard from '../components/restaurant/MenuCard';
import ReviewCard from '../components/review/ReviewCard';
import ReviewForm from '../components/review/ReviewForm';
import StarRating from '../components/common/StarRating';
import Pagination from '../components/common/Pagination';
import { restaurantAPI, reviewAPI } from '../utils/api';
import { formatCurrency, getOpenStatus, getImageUrl } from '../utils/helpers';
import { DAYS_OF_WEEK, TYPE_ICONS } from '../utils/constants';
import toast from 'react-hot-toast';

const FEATURE_ICONS = {
  wifi: { icon: <FiWifi />, label: 'Free WiFi' },
  parking: { icon: '🅿️', label: 'Parking' },
  airConditioned: { icon: '❄️', label: 'Air Conditioned' },
  outdoorSeating: { icon: '🌿', label: 'Outdoor Seating' },
  liveMusic: { icon: '🎵', label: 'Live Music' },
  kidsFriendly: { icon: '👶', label: 'Kids Friendly' },
  petFriendly: { icon: '🐾', label: 'Pet Friendly' },
  vegetarianOptions: { icon: '🥗', label: 'Vegetarian Options' },
  halalCertified: { icon: '☪️', label: 'Halal Certified' },
};

export default function RestaurantPage() {
  const { slug } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('menu');
  const [reviews, setReviews] = useState([]);
  const [posts, setPosts] = useState([]);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewPagination, setReviewPagination] = useState({});
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [menuCategory, setMenuCategory] = useState('all');
  const [hoursExpanded, setHoursExpanded] = useState(false);

  useEffect(() => {
    setLoading(true);
    restaurantAPI.getBySlug(slug)
      .then(({ data }) => setRestaurant(data.data))
      .catch(() => toast.error('Restaurant not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!restaurant) return;
    reviewAPI.getByRestaurant(restaurant._id, { page: reviewPage, limit: 6 })
      .then(({ data }) => { setReviews(data.data); setReviewPagination(data.pagination); });
    reviewAPI.getByRestaurant(restaurant._id, { type: 'post', limit: 20 })
      .then(({ data }) => setPosts(data.data));
  }, [restaurant, reviewPage]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!restaurant) return (
    <div className="min-h-screen flex items-center justify-center flex-col gap-4">
      <p className="text-5xl">🍽️</p>
      <h2 className="font-display text-2xl text-stone-600">Restaurant not found</h2>
      <Link to="/" className="btn-primary">Go Home</Link>
    </div>
  );

  const { isOpen, label: openLabel } = getOpenStatus(restaurant.openingHours);
  const menu = restaurant.menu || [];
  const categories = ['all', ...new Set(menu.map(i => i.category).filter(Boolean))];
  const filteredMenu = menuCategory === 'all' ? menu : menu.filter(i => i.category === menuCategory);
  const activeFeatures = Object.entries(restaurant.features || {}).filter(([, v]) => v);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: restaurant.name, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  return (
    <>
      <Helmet>
        <title>{restaurant.name} — FoodMap Sri Lanka</title>
        <meta name="description" content={restaurant.description?.slice(0, 160)} />
      </Helmet>

      {/* ─── Banner Slider ─────────────────────────── */}
      <div className="relative">
        <BannerSlider images={restaurant.bannerImages} name={restaurant.name} type={restaurant.type} />
        <div className="absolute bottom-4 left-4 z-10">
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${isOpen ? 'bg-green-500' : 'bg-red-500'} text-white`}>
            ● {openLabel}
          </span>
        </div>
      </div>

      <div className="page-container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ─── Main Content ────────────────────────── */}
          <div className="lg:col-span-2">

            {/* Header */}
            <div className="mb-6">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-2xl">{TYPE_ICONS[restaurant.type]}</span>
                    <span className="badge-gray capitalize">{restaurant.type.replace('_', ' ')}</span>
                    {restaurant.isFeatured && <span className="badge-saffron">⭐ Featured</span>}
                  </div>
                  <h1 className="font-display text-3xl md:text-4xl font-bold text-stone-800 mb-1">{restaurant.name}</h1>
                  {restaurant.cuisineTypes?.length > 0 && (
                    <p className="text-stone-500 text-sm">{restaurant.cuisineTypes.join(' · ')}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={handleShare} className="p-2.5 border border-stone-200 rounded-xl hover:bg-stone-50 transition-all" title="Share">
                    <FiShare2 size={18} className="text-stone-600" />
                  </button>
                </div>
              </div>

              {/* Rating summary */}
              <div className="flex items-center gap-3 mt-3">
                <StarRating rating={restaurant.averageRating} size="lg" />
                <span className="font-bold text-lg text-stone-700">{restaurant.averageRating > 0 ? restaurant.averageRating.toFixed(1) : 'No ratings yet'}</span>
                {restaurant.totalReviews > 0 && (
                  <span className="text-stone-400 text-sm">({restaurant.totalReviews} reviews)</span>
                )}
              </div>

              {/* Description */}
              <p className="mt-4 text-stone-600 leading-relaxed">{restaurant.description}</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-stone-100 p-1 rounded-xl mb-6 overflow-x-auto">
              {[
                { id: 'menu',    label: `🍽 Menu (${menu.length})` },
                { id: 'reviews', label: `⭐ Reviews (${restaurant.totalReviews})` },
                { id: 'posts',   label: `💬 Posts (${posts.length})` },
                { id: 'info',    label: '📍 Info' },
              ].map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap
                    ${activeTab === t.id ? 'bg-white text-saffron-700 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* ── Menu Tab ── */}
            {activeTab === 'menu' && (
              <div className="animate-fade-in">
                {categories.length > 2 && (
                  <div className="flex gap-2 flex-wrap mb-5">
                    {categories.map(c => (
                      <button key={c} onClick={() => setMenuCategory(c)}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize
                          ${menuCategory === c ? 'bg-saffron-500 text-white shadow-sm' : 'bg-white border border-stone-200 text-stone-600 hover:border-saffron-300'}`}>
                        {c}
                      </button>
                    ))}
                  </div>
                )}
                {filteredMenu.length === 0
                  ? <p className="text-center text-stone-400 py-12">No menu items yet</p>
                  : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredMenu.map(item => (
                        <MenuCard key={item._id} item={item} restaurantId={restaurant._id} />
                      ))}
                    </div>
                }
              </div>
            )}

            {/* ── Reviews Tab ── */}
            {activeTab === 'reviews' && (
              <div className="animate-fade-in space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-stone-700">Customer Reviews</h3>
                  <button onClick={() => setShowReviewForm(!showReviewForm)} className="btn-primary text-sm py-2">
                    {showReviewForm ? 'Cancel' : '+ Write Review'}
                  </button>
                </div>
                {showReviewForm && (
                  <ReviewForm
                    restaurantId={restaurant._id}
                    onSuccess={r => { setReviews(p => [r, ...p]); setShowReviewForm(false); }}
                    onCancel={() => setShowReviewForm(false)}
                  />
                )}
                {reviews.length === 0 && <p className="text-center text-stone-400 py-10">No reviews yet. Be the first!</p>}
                {reviews.map(r => (
                  <ReviewCard key={r._id} review={r} onDelete={id => setReviews(p => p.filter(x => x._id !== id))} />
                ))}
                <Pagination page={reviewPage} pages={reviewPagination.pages || 1} onChange={setReviewPage} />
              </div>
            )}

            {/* ── Posts Tab ── */}
            {activeTab === 'posts' && (
              <div className="animate-fade-in space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-stone-700">Community Posts</h3>
                </div>
                <ReviewForm restaurantId={restaurant._id} isPost onSuccess={r => setPosts(p => [r, ...p])} />
                {posts.length === 0 && <p className="text-center text-stone-400 py-6">No posts yet. Share your experience!</p>}
                {posts.map(p => <ReviewCard key={p._id} review={p} showOwnerResponse={false} onDelete={id => setPosts(prev => prev.filter(x => x._id !== id))} />)}
              </div>
            )}

            {/* ── Info Tab ── */}
            {activeTab === 'info' && (
              <div className="animate-fade-in space-y-6">
                {/* Features */}
                {activeFeatures.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-stone-700 mb-3">Amenities & Features</h3>
                    <div className="flex flex-wrap gap-2">
                      {activeFeatures.map(([key]) => {
                        const f = FEATURE_ICONS[key];
                        return f ? (
                          <span key={key} className="flex items-center gap-1.5 px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm text-stone-700">
                            <span>{f.icon}</span>{f.label}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                {/* How to Order */}
                {restaurant.orderingMethod && (
                  <div className="card p-4 bg-saffron-50 border-saffron-200">
                    <h3 className="font-semibold text-saffron-800 mb-2">📦 How to Order</h3>
                    <p className="text-stone-600 text-sm leading-relaxed">{restaurant.orderingMethod}</p>
                  </div>
                )}

                {/* Map mini */}
                {restaurant.location?.coordinates && (
                  <div>
                    <h3 className="font-semibold text-stone-700 mb-3">Location on Map</h3>
                    <div className="rounded-2xl overflow-hidden border border-amber-100 h-64">
                      <MapContainer
                        center={[restaurant.location.coordinates.lat, restaurant.location.coordinates.lng]}
                        zoom={14} zoomControl style={{ height: '100%', width: '100%' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[restaurant.location.coordinates.lat, restaurant.location.coordinates.lng]}>
                          <Popup>{restaurant.name}</Popup>
                        </Marker>
                      </MapContainer>
                    </div>
                    {restaurant.location.googleMapsUrl && (
                      <a href={restaurant.location.googleMapsUrl} target="_blank" rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
                        <FiExternalLink size={13} /> Open in Google Maps
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ─── Sidebar ─────────────────────────────── */}
          <aside className="space-y-5">

            {/* Contact Card */}
            <div className="card p-5">
              <h3 className="font-display font-bold text-stone-800 mb-4">Contact</h3>
              <div className="space-y-3">
                {restaurant.contact?.phone && (
                  <a href={`tel:${restaurant.contact.phone}`}
                    className="flex items-center gap-3 text-stone-700 hover:text-saffron-600 transition-colors group">
                    <span className="w-9 h-9 rounded-xl bg-saffron-50 group-hover:bg-saffron-100 flex items-center justify-center transition-colors">
                      <FiPhone className="text-saffron-600" />
                    </span>
                    <div>
                      <p className="text-xs text-stone-400">Phone</p>
                      <p className="font-medium text-sm">{restaurant.contact.phone}</p>
                    </div>
                  </a>
                )}
                {restaurant.contact?.whatsapp && (
                  <a href={`https://wa.me/${restaurant.contact.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 text-stone-700 hover:text-green-600 transition-colors group">
                    <span className="w-9 h-9 rounded-xl bg-green-50 group-hover:bg-green-100 flex items-center justify-center transition-colors">
                      <FaWhatsapp className="text-green-600" size={16} />
                    </span>
                    <div>
                      <p className="text-xs text-stone-400">WhatsApp</p>
                      <p className="font-medium text-sm">{restaurant.contact.whatsapp}</p>
                    </div>
                  </a>
                )}
                {restaurant.contact?.facebook && (
                  <a href={restaurant.contact.facebook} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 text-stone-700 hover:text-blue-600 transition-colors group">
                    <span className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center"><FaFacebook className="text-blue-600" /></span>
                    <div><p className="text-xs text-stone-400">Facebook</p><p className="font-medium text-sm">Visit Page</p></div>
                  </a>
                )}
                {restaurant.contact?.instagram && (
                  <a href={restaurant.contact.instagram} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 text-stone-700 hover:text-pink-600 transition-colors group">
                    <span className="w-9 h-9 rounded-xl bg-pink-50 flex items-center justify-center"><FaInstagram className="text-pink-600" /></span>
                    <div><p className="text-xs text-stone-400">Instagram</p><p className="font-medium text-sm">Follow Us</p></div>
                  </a>
                )}
              </div>

              {/* WhatsApp order button */}
              {restaurant.contact?.whatsapp && (
                <a href={`https://wa.me/${restaurant.contact.whatsapp.replace(/\D/g,'')}?text=Hi! I'd like to place an order from ${encodeURIComponent(restaurant.name)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="mt-4 w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 rounded-xl transition-all">
                  <FaWhatsapp size={18} /> Order via WhatsApp
                </a>
              )}
            </div>

            {/* Location Card */}
            <div className="card p-5">
              <h3 className="font-display font-bold text-stone-800 mb-3">Location</h3>
              <div className="flex items-start gap-2 text-stone-600 text-sm mb-3">
                <FiMapPin className="text-saffron-500 mt-0.5 shrink-0" />
                <div>
                  {restaurant.location?.street && <p>{restaurant.location.street}</p>}
                  <p>{restaurant.location?.city}, {restaurant.location?.district}</p>
                  <p>{restaurant.location?.province}</p>
                  {restaurant.location?.postalCode && <p>📮 {restaurant.location.postalCode}</p>}
                </div>
              </div>
              {restaurant.location?.seatingCapacity > 0 && (
                <div className="flex items-center gap-2 text-sm text-stone-500">
                  <FiUsers size={14} />
                  <span>Seats {restaurant.location.seatingCapacity} people</span>
                </div>
              )}
              {restaurant.location?.deliveryAvailable && (
                <div className="mt-2 flex items-center gap-2 text-sm text-green-600 font-medium">
                  <span>🛵</span> Delivery available
                  {restaurant.location?.deliveryRadius > 0 && <span className="text-stone-400 font-normal">· {restaurant.location.deliveryRadius}km radius</span>}
                </div>
              )}
            </div>

            {/* Opening Hours */}
            <div className="card p-5">
              <button className="w-full flex items-center justify-between" onClick={() => setHoursExpanded(!hoursExpanded)}>
                <h3 className="font-display font-bold text-stone-800">Opening Hours</h3>
                {hoursExpanded ? <FiChevronUp /> : <FiChevronDown />}
              </button>
              <div className={`mt-3 space-y-1.5 transition-all ${hoursExpanded ? '' : 'max-h-0 overflow-hidden'}`}
                style={{ maxHeight: hoursExpanded ? '400px' : '0', overflow: 'hidden', transition: 'max-height 0.3s ease' }}>
                {restaurant.openingHours?.map(h => {
                  const today = new Date().toLocaleDateString('en-US',{weekday:'long'}) === h.day;
                  return (
                    <div key={h.day} className={`flex items-center justify-between text-sm py-1 border-b border-stone-50 last:border-0 ${today ? 'font-semibold text-saffron-700' : 'text-stone-600'}`}>
                      <span>{h.day}{today && ' (Today)'}</span>
                      <span>{h.isOpen ? `${h.openTime} – ${h.closeTime}` : 'Closed'}</span>
                    </div>
                  );
                })}
              </div>
              {!hoursExpanded && (
                <p className={`mt-2 text-sm font-semibold ${isOpen ? 'text-green-600' : 'text-red-500'}`}>{openLabel}</p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}