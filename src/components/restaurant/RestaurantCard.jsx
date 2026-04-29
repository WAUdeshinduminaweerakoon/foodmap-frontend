import { Link } from 'react-router-dom';
import { FiMapPin, FiStar, FiClock } from 'react-icons/fi';
import { TYPE_ICONS, PRICE_RANGES } from '../../utils/constants';
import { getImageUrl, getOpenStatus } from '../../utils/helpers';

export default function RestaurantCard({ restaurant }) {
  const { name, slug, type, cuisineTypes, location, bannerImages, averageRating, totalReviews, priceRange, openingHours, isFeatured } = restaurant;
  const cover = bannerImages?.[0]?.url || null;
  const priceLabel = PRICE_RANGES.find(p => p.value === priceRange)?.icon || '₨';
  const { isOpen, label: openLabel } = getOpenStatus(openingHours);

  return (
    <Link to={`/restaurant/${slug}`}
      className="card group hover:shadow-lg hover:-translate-y-1 transition-all duration-300 block">
      {/* Image */}
      <div className="relative h-48 bg-stone-100 overflow-hidden">
        {cover
          ? <img src={getImageUrl(cover)} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-amber-50 to-saffron-100">{TYPE_ICONS[type]}</div>
        }
        {isFeatured && (
          <span className="absolute top-3 left-3 badge-saffron text-[10px] font-bold tracking-wide uppercase shadow-sm">⭐ Featured</span>
        )}
        <span className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full font-medium backdrop-blur-sm">
          {TYPE_ICONS[type]} {type.replace('_', ' ')}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-display font-semibold text-stone-800 text-lg leading-snug group-hover:text-saffron-700 transition-colors line-clamp-1">{name}</h3>
          <span className="text-stone-400 font-medium text-sm shrink-0">{priceLabel}</span>
        </div>

        {/* Cuisines */}
        {cuisineTypes?.length > 0 && (
          <p className="text-xs text-stone-500 mb-2 line-clamp-1">{cuisineTypes.slice(0, 3).join(' · ')}</p>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2">
          <FiStar className="text-saffron-400 fill-saffron-400" size={13} />
          <span className="font-semibold text-sm text-stone-700">{averageRating > 0 ? averageRating.toFixed(1) : 'New'}</span>
          {totalReviews > 0 && <span className="text-xs text-stone-400">({totalReviews})</span>}
        </div>

        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-stone-500 mb-2">
          <FiMapPin size={11} className="shrink-0" />
          <span className="line-clamp-1">{location?.city}, {location?.district}</span>
        </div>

        {/* Open/Closed */}
        <div className="flex items-center gap-1.5">
          <FiClock size={11} className={isOpen ? 'text-green-500' : 'text-red-400'} />
          <span className={`text-xs font-medium ${isOpen ? 'text-green-600' : 'text-red-500'}`}>{openLabel}</span>
        </div>
      </div>
    </Link>
  );
}
