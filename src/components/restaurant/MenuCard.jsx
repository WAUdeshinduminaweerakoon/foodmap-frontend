import { useState } from 'react';
import { FiChevronDown, FiChevronUp, FiStar, FiPackage } from 'react-icons/fi';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import StarRating from '../common/StarRating';
import ReviewForm from '../review/ReviewForm';
import ReviewCard from '../review/ReviewCard';
import { reviewAPI } from '../../utils/api';
import { formatCurrency, getImageUrl } from '../../utils/helpers';

const DIETARY_LABELS = {
  isVegetarian: { label: 'Veg', color: 'badge-green' },
  isVegan:      { label: 'Vegan', color: 'badge-green' },
  isGlutenFree: { label: 'GF', color: 'badge-blue' },
  isHalal:      { label: 'Halal', color: 'badge-saffron' },
  isSpicy:      { label: '🌶️ Spicy', color: 'badge-red' },
};

export default function MenuCard({ item, restaurantId }) {
  const [expanded, setExpanded] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [loadedReviews, setLoadedReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const loadReviews = async () => {
    if (loadedReviews) return;
    try {
      const { data } = await reviewAPI.getByMenuItem(item._id);
      setReviews(data.data || []);
      setLoadedReviews(true);
    } catch {}
  };

  const handleExpand = () => {
    const next = !expanded;
    setExpanded(next);
    if (next) loadReviews();
  };

  const dietaryFlags = Object.entries(DIETARY_LABELS).filter(([key]) => item.dietaryInfo?.[key]);

  return (
    <div className="card overflow-visible">
      {/* Images */}
      {item.images?.length > 0 && (
        <div className="h-44 overflow-hidden rounded-t-2xl">
          <Swiper modules={[Navigation, Pagination]} navigation pagination={{ clickable: true }} className="h-full">
            {item.images.map((img, i) => (
              <SwiperSlide key={i}>
                <img src={getImageUrl(img.url)} alt={item.name} className="w-full h-full object-cover" />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-display font-semibold text-stone-800">{item.name}</h4>
              {item.isSpecialPackage && (
                <span className="badge-saffron flex items-center gap-1"><FiPackage size={10} /> Package</span>
              )}
            </div>
            <p className="text-saffron-600 font-bold text-lg mt-0.5">{formatCurrency(item.price)}</p>
          </div>
          {item.averageRating > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              <FiStar className="text-saffron-400 fill-saffron-400" size={13} />
              <span className="font-semibold text-sm">{item.averageRating.toFixed(1)}</span>
              <span className="text-xs text-stone-400">({item.totalReviews})</span>
            </div>
          )}
        </div>

        {/* Description */}
        {item.description && <p className="text-stone-500 text-sm mb-3 leading-relaxed">{item.description}</p>}

        {/* Package items */}
        {item.isSpecialPackage && item.packageItems?.length > 0 && (
          <div className="mb-3 p-3 bg-saffron-50 rounded-xl border border-saffron-100">
            <p className="text-xs font-bold text-saffron-700 mb-1.5">📦 Package Includes:</p>
            <ul className="space-y-0.5">
              {item.packageItems.map((pi, i) => (
                <li key={i} className="text-xs text-stone-600 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-saffron-400 shrink-0" />
                  {pi.quantity && <span className="font-medium">{pi.quantity}×</span>} {pi.name}
                </li>
              ))}
            </ul>
            {item.packageServings && (
              <p className="text-xs text-stone-500 mt-1.5">🍽 Serves {item.packageServings} {item.packageServings === 1 ? 'person' : 'people'}</p>
            )}
          </div>
        )}

        {/* Dietary badges */}
        {dietaryFlags.length > 0 && (
          <div className="flex gap-1.5 flex-wrap mb-3">
            {dietaryFlags.map(([key, { label, color }]) => (
              <span key={key} className={`badge ${color} text-[10px]`}>{label}</span>
            ))}
          </div>
        )}

        {/* Expand button */}
        <button onClick={handleExpand}
          className="flex items-center gap-1.5 text-xs font-medium text-saffron-600 hover:text-saffron-700 transition-colors">
          {expanded ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
          {expanded ? 'Hide' : 'Show'} reviews {item.totalReviews > 0 && `(${item.totalReviews})`}
        </button>

        {/* Reviews section */}
        {expanded && (
          <div className="mt-4 pt-4 border-t border-amber-100 space-y-3 animate-slide-down">
            {showReviewForm
              ? <ReviewForm
                  restaurantId={restaurantId}
                  menuItemId={item._id}
                  onSuccess={r => { setReviews(p => [r, ...p]); setShowReviewForm(false); }}
                  onCancel={() => setShowReviewForm(false)}
                />
              : <button onClick={() => setShowReviewForm(true)} className="btn-secondary text-xs py-2 w-full justify-center">
                  ⭐ Rate this item
                </button>
            }
            {reviews.length === 0 && loadedReviews && (
              <p className="text-center text-stone-400 text-sm py-2">No reviews yet. Be the first!</p>
            )}
            {reviews.map(r => (
              <ReviewCard key={r._id} review={r} onDelete={id => setReviews(p => p.filter(x => x._id !== id))} showOwnerResponse />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}