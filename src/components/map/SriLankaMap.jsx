// PATH: frontend/src/components/map/SriLankaMap.jsx
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { restaurantAPI } from '../../utils/api';
import { SL_CENTER, TYPE_ICONS } from '../../utils/constants';
import { getOpenStatus } from '../../utils/helpers';
import { FiExternalLink, FiStar, FiMapPin } from 'react-icons/fi';

// Fix Leaflet default icon paths (Vite build issue)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom pin icon per type
const makeIcon = (type, hovered = false) => {
  const emoji = TYPE_ICONS[type] || '🍽️';
  const size  = hovered ? 46 : 38;
  return L.divIcon({
    className: '',
    html: `<div style="
      width:${size}px; height:${size}px;
      background:${hovered ? '#d97706' : '#f59e0b'};
      border: 3px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 4px 14px rgba(0,0,0,0.28);
      display:flex; align-items:center; justify-content:center;
      transition: all 0.15s ease;
    ">
      <span style="transform:rotate(45deg); font-size:${hovered ? 19 : 16}px; line-height:1;">${emoji}</span>
    </div>`,
    iconSize:   [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor:[0, -(size + 4)],
  });
};

// Auto-fit map bounds to displayed markers
function FitBounds({ restaurants }) {
  const map = useMap();
  useEffect(() => {
    if (!restaurants.length) return;
    const pts = restaurants
      .map(r => [r.location?.coordinates?.lat, r.location?.coordinates?.lng])
      .filter(([a, b]) => a && b);
    if (pts.length === 0) return;
    if (pts.length === 1) { map.setView(pts[0], 14); return; }
    try { map.fitBounds(pts, { padding: [48, 48], maxZoom: 13 }); } catch { /* ignore */ }
  }, [restaurants, map]);
  return null;
}

// Popup card shown on marker click
function MapPopupCard({ restaurant, onOpen }) {
  const { isOpen, label: openLabel } = getOpenStatus(restaurant.openingHours);
  const cover = restaurant.bannerImages?.[0]?.url;

  return (
    <div className="w-60 font-body" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      {cover && (
        <div className="relative h-32 overflow-hidden">
          <img src={cover} alt={restaurant.name} className="object-cover w-full h-full" />
          {/* Open / Closed badge inside image */}
          <span className={`absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-[11px] font-bold shadow
            ${isOpen ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            ● {isOpen ? 'Open' : 'Closed'}
          </span>
        </div>
      )}
      <div className="p-3">
        <h3 className="mb-1 text-sm font-bold leading-snug truncate text-stone-800">
          {TYPE_ICONS[restaurant.type] || '🍽️'} {restaurant.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-1">
          <FiStar className="text-saffron-400 fill-saffron-400" size={11} />
          <span className="text-xs font-semibold text-stone-700">
            {restaurant.averageRating > 0 ? restaurant.averageRating.toFixed(1) : 'New'}
          </span>
          {restaurant.totalReviews > 0 && (
            <span className="text-[10px] text-stone-400">({restaurant.totalReviews})</span>
          )}
        </div>

        {/* Location */}
        <div className="flex items-center gap-1 text-[11px] text-stone-500 mb-1">
          <FiMapPin size={10} className="shrink-0" />
          <span className="truncate">{restaurant.location?.city}</span>
        </div>

        {/* Open/Closed (text below image if no image) */}
        {!cover && (
          <p className={`text-[11px] font-bold mb-2 ${isOpen ? 'text-green-600' : 'text-red-500'}`}>
            ● {openLabel}
          </p>
        )}

        <button onClick={onOpen}
          className="w-full bg-saffron-500 hover:bg-saffron-600 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 transition-colors mt-2">
          <FiExternalLink size={11} /> Open Restaurant Page
        </button>
      </div>
    </div>
  );
}

// Legend — rendered as a React portal-style overlay OUTSIDE Leaflet
// so it's always visible and not clipped by the map container
function MapLegend() {
  const types = [
    ['restaurant', 'Restaurant'],
    ['juice_bar',  'Juice Bar'],
    ['food_truck', 'Food Truck'],
    ['cafe',       'Café'],
    ['bakery',     'Bakery'],
  ];
  return (
    <div
      className="absolute bottom-12 left-3 z-[1000] bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-amber-100 p-3 pointer-events-none"
      style={{ zIndex: 1000 }}
    >
      <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest mb-2">Legend</p>
      {types.map(([type, label]) => (
        <div key={type} className="flex items-center gap-1.5 mb-1 last:mb-0">
          <span className="text-base leading-none">{TYPE_ICONS[type]}</span>
          <span className="text-xs font-medium text-stone-600">{label}</span>
        </div>
      ))}
      <div className="mt-2 pt-2 border-t border-stone-100 space-y-0.5">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block"></span>
          <span className="text-[10px] text-stone-500">Open now</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span>
          <span className="text-[10px] text-stone-500">Closed</span>
        </div>
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function SriLankaMap({ height = '520px', filterRestaurants = null }) {
  const navigate = useNavigate();
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [loading, setLoading]               = useState(true);
  const [hoveredId, setHoveredId]           = useState(null);

  useEffect(() => {
    restaurantAPI.getMap()
      .then(({ data }) => setAllRestaurants(data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const displayed = filterRestaurants ?? allRestaurants;

  return (
    <div
      className="relative overflow-hidden border shadow-lg rounded-2xl border-amber-100"
      style={{ height }}
    >
      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-amber-50">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 rounded-full border-saffron-400 border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-stone-500">Loading map…</p>
          </div>
        </div>
      )}

      {/* Count badge */}
      <div className="absolute top-3 left-3 z-[999] bg-saffron-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow pointer-events-none">
        📍 {displayed.length} location{displayed.length !== 1 ? 's' : ''}
      </div>

      {/* LEGEND — rendered outside MapContainer so it's never clipped */}
      <MapLegend />

      <MapContainer
        center={SL_CENTER}
        zoom={7}
        minZoom={6}
        maxZoom={17}
        maxBounds={[[4.5, 78.5], [10.5, 82.5]]}
        zoomControl={false}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
      >
        <TileLayer
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomright" />

        {/* Auto-fit when filtered results change */}
        {filterRestaurants && filterRestaurants.length > 0 && (
          <FitBounds restaurants={filterRestaurants} />
        )}

        {displayed.map(r => {
          const { lat, lng } = r.location?.coordinates || {};
          if (!lat || !lng) return null;
          const hovered = hoveredId === r._id;

          return (
            <Marker
              key={r._id}
              position={[lat, lng]}
              icon={makeIcon(r.type, hovered)}
              eventHandlers={{
                mouseover: () => setHoveredId(r._id),
                mouseout:  () => setHoveredId(null),
              }}
            >
              <Popup closeButton={false} className="restaurant-popup">
                <MapPopupCard
                  restaurant={r}
                  onOpen={() => navigate(`/restaurant/${r.slug}`)}
                />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
