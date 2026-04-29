import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiSave } from 'react-icons/fi';
import ImageUpload from '../../components/common/ImageUpload';
import { restaurantAPI } from '../../utils/api';
import { PROVINCES, DISTRICTS, CUISINE_TYPES, RESTAURANT_TYPES, DAYS_OF_WEEK, PRICE_RANGES } from '../../utils/constants';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'basic',    label: 'Basic Info', icon: '🏪' },
  { id: 'location', label: 'Location',   icon: '📍' },
  { id: 'hours',    label: 'Hours',      icon: '🕐' },
  { id: 'contact',  label: 'Contact',    icon: '📞' },
  { id: 'features', label: 'Features',   icon: '✨' },
];

const DEFAULT_HOURS = DAYS_OF_WEEK.map(day => ({
  day, isOpen: day !== 'Sunday', openTime: '09:00', closeTime: '22:00'
}));

// ─── Isolated input components so they never remount on parent re-render ─────

function TextInput({ label, required, value, onChange, type = 'text', placeholder, ...rest }) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-semibold text-stone-700 mb-1.5">
          {label}{required && <span className="text-red-500 ml-0.5"> *</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="input"
        {...rest}
      />
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function ManageRestaurant() {
  const navigate = useNavigate();
  const [restaurantId, setRestaurantId] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  // Each section has its OWN flat state object.
  // This is the key fix — shallow spreads only touch a single flat object,
  // so React sees minimal diff and inputs never lose focus.
  const [existingBanners, setExistingBanners] = useState([]);
  const [bannerImages,    setBannerImages]     = useState([]);

  const [basic, setBasic] = useState({
    name: '', type: 'restaurant', description: '',
    cuisineTypes: [], priceRange: 'moderate', orderingMethod: ''
  });

  const [loc, setLoc] = useState({
    address: '', street: '', city: '', district: '', province: '',
    postalCode: '', lat: '', lng: '', googleMapsUrl: '',
    seatingCapacity: '', deliveryAvailable: false, deliveryRadius: ''
  });

  const [hours, setHours] = useState(DEFAULT_HOURS);

  const [contact, setContact] = useState({
    phone: '', whatsapp: '', email: '', website: '', facebook: '', instagram: ''
  });

  const [features, setFeatures] = useState({
    wifi: false, parking: false, airConditioned: false,
    outdoorSeating: false, liveMusic: false, kidsFriendly: false,
    petFriendly: false, vegetarianOptions: false, halalCertified: false
  });

  // ── Load existing data ───────────────────────────────────────────────────
  useEffect(() => {
    restaurantAPI.getMine()
      .then(({ data }) => {
        const r = data.data;
        setRestaurantId(r._id);
        setExistingBanners(r.bannerImages || []);
        setBasic({
          name:           r.name          || '',
          type:           r.type          || 'restaurant',
          description:    r.description   || '',
          cuisineTypes:   r.cuisineTypes  || [],
          priceRange:     r.priceRange    || 'moderate',
          orderingMethod: r.orderingMethod || ''
        });
        const l = r.location || {};
        setLoc({
          address:           l.address           || '',
          street:            l.street            || '',
          city:              l.city              || '',
          district:          l.district          || '',
          province:          l.province          || '',
          postalCode:        l.postalCode        || '',
          lat:               l.coordinates?.lat  || '',
          lng:               l.coordinates?.lng  || '',
          googleMapsUrl:     l.googleMapsUrl      || '',
          seatingCapacity:   l.seatingCapacity    || '',
          deliveryAvailable: l.deliveryAvailable  || false,
          deliveryRadius:    l.deliveryRadius     || ''
        });
        if (r.openingHours?.length) setHours(r.openingHours);
        if (r.contact)  setContact({ phone:'',whatsapp:'',email:'',website:'',facebook:'',instagram:'', ...r.contact });
        if (r.features) setFeatures(prev => ({ ...prev, ...r.features }));
      })
      .catch(() => { /* new restaurant */ })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Stable callbacks (avoid recreation on each render) ──────────────────
  const toggleCuisine = useCallback((c) => {
    setBasic(p => ({
      ...p,
      cuisineTypes: p.cuisineTypes.includes(c)
        ? p.cuisineTypes.filter(x => x !== c)
        : [...p.cuisineTypes, c]
    }));
  }, []);

  const updateHour = useCallback((idx, field, value) => {
    setHours(p => { const n = [...p]; n[idx] = { ...n[idx], [field]: value }; return n; });
  }, []);

  const toggleFeature = useCallback((key) => {
    setFeatures(p => ({ ...p, [key]: !p[key] }));
  }, []);

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!contact.phone.trim())  { toast.error('Phone number is required'); setActiveTab('contact'); return; }
    if (!loc.province)          { toast.error('Province is required');      setActiveTab('location'); return; }
    if (!loc.city.trim())       { toast.error('City is required');          setActiveTab('location'); return; }
    if (!loc.lat || !loc.lng)   { toast.error('GPS coordinates required');  setActiveTab('location'); return; }

    setSaving(true);
    try {
      const locationObj = {
        address:           loc.address,
        street:            loc.street,
        city:              loc.city,
        district:          loc.district,
        province:          loc.province,
        postalCode:        loc.postalCode,
        coordinates:       { lat: parseFloat(loc.lat), lng: parseFloat(loc.lng) },
        googleMapsUrl:     loc.googleMapsUrl,
        seatingCapacity:   parseInt(loc.seatingCapacity) || 0,
        deliveryAvailable: loc.deliveryAvailable,
        deliveryRadius:    parseFloat(loc.deliveryRadius) || 0
      };

      const fd = new FormData();
      // Scalar fields
      fd.append('name',           basic.name);
      fd.append('type',           basic.type);
      fd.append('description',    basic.description);
      fd.append('priceRange',     basic.priceRange);
      fd.append('orderingMethod', basic.orderingMethod);
      // Object / array fields serialised as JSON (backend parses them)
      fd.append('cuisineTypes',   JSON.stringify(basic.cuisineTypes));
      fd.append('location',       JSON.stringify(locationObj));
      fd.append('contact',        JSON.stringify(contact));
      fd.append('features',       JSON.stringify(features));
      fd.append('openingHours',   JSON.stringify(hours));
      // New banner image files
      bannerImages.forEach(img => { if (img?.file) fd.append('bannerImages', img.file); });

      if (restaurantId) {
        await restaurantAPI.update(restaurantId, fd);
        toast.success('Restaurant updated!');
      } else {
        await restaurantAPI.create(fd);
        toast.success('Submitted for review! We\'ll notify you upon approval.');
        navigate('/owner');
      }
    } catch (err) {
      console.error('Submit error:', err.response?.data || err);
      toast.error(err.response?.data?.message || 'Save failed. Check all required fields.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-10 h-10 border-4 rounded-full border-saffron-400 border-t-transparent animate-spin" />
    </div>
  );

  const availableDistricts = loc.province ? (DISTRICTS[loc.province] || []) : [];

  return (
    <>
      <Helmet><title>{restaurantId ? 'Edit Restaurant' : 'Create Restaurant'} — FoodMap</title></Helmet>
      <div className="py-10 page-container">
        <div className="max-w-3xl mx-auto">

          <div className="mb-8">
            <h1 className="text-3xl font-bold font-display text-stone-800">
              {restaurantId ? '✏️ Edit Restaurant' : '🏪 Create Restaurant'}
            </h1>
            <p className="mt-1 text-stone-500">
              {restaurantId
                ? 'Update your restaurant details below.'
                : 'Fill in all sections. An admin will review and approve your listing.'}
            </p>
          </div>

          {/* ── Tab bar ── */}
          <div className="flex gap-1 p-1 mb-6 overflow-x-auto bg-stone-100 rounded-xl">
            {TABS.map(t => (
              <button key={t.id} type="button" onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-1.5 flex-1 justify-center py-2 px-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap
                  ${activeTab === t.id ? 'bg-white text-saffron-700 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>

            {/* ══ BASIC INFO ═══════════════════════════════════ */}
            {activeTab === 'basic' && (
              <div className="space-y-6 animate-fade-in">

                {/* Photos */}
                <div className="p-6 card">
                  <h2 className="mb-4 text-xl font-bold font-display text-stone-800">📸 Banner Photos</h2>
                  {existingBanners.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      {existingBanners.map(img => (
                        <div key={img._id} className="relative overflow-hidden group aspect-square rounded-xl bg-stone-100">
                          <img src={img.url} alt="" className="object-cover w-full h-full" />
                          <button type="button"
                            onClick={async () => {
                              try {
                                await restaurantAPI.deleteBannerImg(restaurantId, img._id);
                                setExistingBanners(p => p.filter(x => x._id !== img._id));
                                toast.success('Image removed');
                              } catch { toast.error('Failed to remove'); }
                            }}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow">
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <ImageUpload
                    label={`Add new photos (${existingBanners.length}/6 slots used)`}
                    maxFiles={Math.max(0, 6 - existingBanners.length)}
                    maxMB={3}
                    value={bannerImages}
                    onChange={setBannerImages}
                  />
                  <p className="mt-2 text-xs text-stone-400">Max 6 images · 3 MB each · Auto-converted to WebP · First image = cover photo</p>
                </div>

                {/* Details */}
                <div className="p-6 space-y-4 card">
                  <h2 className="text-xl font-bold font-display text-stone-800">Basic Details</h2>

                  <TextInput
                    label="Restaurant / Shop Name" required
                    value={basic.name}
                    onChange={e => setBasic(p => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. The Coconut Kitchen"
                  />

                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">Type <span className="text-red-500">*</span></label>
                    <select value={basic.type} onChange={e => setBasic(p => ({ ...p, type: e.target.value }))} className="select" required>
                      {RESTAURANT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">Description <span className="text-red-500">*</span></label>
                    <textarea
                      value={basic.description}
                      onChange={e => setBasic(p => ({ ...p, description: e.target.value }))}
                      rows={4} maxLength={2000} required
                      className="resize-none input"
                      placeholder="Describe your restaurant, specialities, atmosphere…"
                    />
                    <p className="text-xs text-right text-stone-400">{basic.description.length}/2000</p>
                  </div>

                  <div>
                    <label className="block mb-2 text-sm font-semibold text-stone-700">Cuisine Types</label>
                    <div className="flex flex-wrap gap-2">
                      {CUISINE_TYPES.map(c => (
                        <button key={c} type="button" onClick={() => toggleCuisine(c)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                            ${basic.cuisineTypes.includes(c)
                              ? 'bg-saffron-500 text-white'
                              : 'bg-stone-100 text-stone-600 hover:bg-saffron-50 hover:text-saffron-700'}`}>
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2 text-sm font-semibold text-stone-700">Price Range</label>
                    <div className="grid grid-cols-2 gap-2">
                      {PRICE_RANGES.map(p => (
                        <button key={p.value} type="button" onClick={() => setBasic(prev => ({ ...prev, priceRange: p.value }))}
                          className={`p-3 rounded-xl border-2 text-left text-sm transition-all
                            ${basic.priceRange === p.value
                              ? 'border-saffron-400 bg-saffron-50 text-saffron-700'
                              : 'border-stone-200 text-stone-600 hover:border-saffron-200'}`}>
                          <span className="font-bold">{p.icon}</span> {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ══ LOCATION ═════════════════════════════════════ */}
            {activeTab === 'location' && (
              <div className="p-6 space-y-4 card animate-fade-in">
                <h2 className="text-xl font-bold font-display text-stone-800">📍 Location</h2>

                <TextInput label="Street / Road" value={loc.street}
                  onChange={e => setLoc(p => ({ ...p, street: e.target.value }))}
                  placeholder="e.g. 42 Galle Road" />

                <TextInput label="Full Address" required value={loc.address}
                  onChange={e => setLoc(p => ({ ...p, address: e.target.value }))}
                  placeholder="Full address including building / landmark" />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">Province <span className="text-red-500">*</span></label>
                    <select value={loc.province}
                      onChange={e => setLoc(p => ({ ...p, province: e.target.value, district: '' }))}
                      className="select" required>
                      <option value="">Select Province</option>
                      {PROVINCES.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">District <span className="text-red-500">*</span></label>
                    <select value={loc.district}
                      onChange={e => setLoc(p => ({ ...p, district: e.target.value }))}
                      className="select" required disabled={!loc.province}>
                      <option value="">Select District</option>
                      {availableDistricts.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <TextInput label="City / Town" required value={loc.city}
                    onChange={e => setLoc(p => ({ ...p, city: e.target.value }))}
                    placeholder="e.g. Colombo 03" />
                  <TextInput label="Postal Code" value={loc.postalCode}
                    onChange={e => setLoc(p => ({ ...p, postalCode: e.target.value }))}
                    placeholder="00300" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <TextInput label="Latitude (GPS)" required type="number"
                    value={loc.lat}
                    onChange={e => setLoc(p => ({ ...p, lat: e.target.value }))}
                    placeholder="6.9271" step="any" />
                  <TextInput label="Longitude (GPS)" required type="number"
                    value={loc.lng}
                    onChange={e => setLoc(p => ({ ...p, lng: e.target.value }))}
                    placeholder="79.8612" step="any" />
                </div>
                <p className="text-xs text-stone-400">
                  Get coordinates: open{' '}
                  <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="text-saffron-600 hover:underline">Google Maps</a>
                  {' '}→ right-click your location → click the numbers to copy lat/lng
                </p>

                <TextInput label="Google Maps Link" type="url" value={loc.googleMapsUrl}
                  onChange={e => setLoc(p => ({ ...p, googleMapsUrl: e.target.value }))}
                  placeholder="https://maps.app.goo.gl/..." />

                <div className="grid grid-cols-2 gap-4">
                  <TextInput label="Seating Capacity" type="number" value={loc.seatingCapacity}
                    onChange={e => setLoc(p => ({ ...p, seatingCapacity: e.target.value }))}
                    placeholder="50" min="0" />
                  <div className="flex flex-col justify-end pb-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input type="checkbox" checked={loc.deliveryAvailable}
                        onChange={e => setLoc(p => ({ ...p, deliveryAvailable: e.target.checked }))}
                        className="w-4 h-4 rounded accent-saffron-500" />
                      <span className="text-sm font-medium text-stone-700">Delivery available</span>
                    </label>
                  </div>
                </div>

                {loc.deliveryAvailable && (
                  <TextInput label="Delivery Radius (km)" type="number" value={loc.deliveryRadius}
                    onChange={e => setLoc(p => ({ ...p, deliveryRadius: e.target.value }))}
                    placeholder="5" min="0" step="0.5" />
                )}
              </div>
            )}

            {/* ══ OPENING HOURS ════════════════════════════════ */}
            {activeTab === 'hours' && (
              <div className="p-6 card animate-fade-in">
                <h2 className="mb-5 text-xl font-bold font-display text-stone-800">🕐 Opening Hours</h2>
                <div className="space-y-2">
                  {hours.map((h, i) => (
                    <div key={h.day}
                      className={`flex items-center gap-4 p-3 rounded-xl transition-colors
                        ${h.isOpen ? 'bg-white border border-stone-100' : 'bg-stone-50'}`}>
                      <div className="w-28 shrink-0">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input type="checkbox" checked={h.isOpen}
                            onChange={e => updateHour(i, 'isOpen', e.target.checked)}
                            className="w-4 h-4 rounded accent-saffron-500" />
                          <span className={`text-sm font-semibold ${h.isOpen ? 'text-stone-800' : 'text-stone-400'}`}>
                            {h.day}
                          </span>
                        </label>
                      </div>
                      {h.isOpen ? (
                        <div className="flex items-center gap-3">
                          <input type="time" value={h.openTime}
                            onChange={e => updateHour(i, 'openTime', e.target.value)}
                            className="w-32 text-sm input" />
                          <span className="text-sm font-medium text-stone-400">to</span>
                          <input type="time" value={h.closeTime}
                            onChange={e => updateHour(i, 'closeTime', e.target.value)}
                            className="w-32 text-sm input" />
                        </div>
                      ) : (
                        <span className="text-sm italic text-stone-400">Closed</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ══ CONTACT ══════════════════════════════════════ */}
            {activeTab === 'contact' && (
              <div className="space-y-6 animate-fade-in">
                <div className="p-6 space-y-4 card">
                  <h2 className="text-xl font-bold font-display text-stone-800">📞 Contact Information</h2>
                  <TextInput label="Phone Number" required type="tel"
                    value={contact.phone}
                    onChange={e => setContact(p => ({ ...p, phone: e.target.value }))}
                    placeholder="+94 77 123 4567" />
                  <TextInput label="WhatsApp Number" type="tel"
                    value={contact.whatsapp}
                    onChange={e => setContact(p => ({ ...p, whatsapp: e.target.value }))}
                    placeholder="+94 77 123 4567" />
                  <TextInput label="Email Address" type="email"
                    value={contact.email}
                    onChange={e => setContact(p => ({ ...p, email: e.target.value }))}
                    placeholder="restaurant@example.com" />
                  <TextInput label="Website URL" type="url"
                    value={contact.website}
                    onChange={e => setContact(p => ({ ...p, website: e.target.value }))}
                    placeholder="https://yourwebsite.com" />
                  <TextInput label="Facebook Page URL" type="url"
                    value={contact.facebook}
                    onChange={e => setContact(p => ({ ...p, facebook: e.target.value }))}
                    placeholder="https://facebook.com/yourpage" />
                  <TextInput label="Instagram URL" type="url"
                    value={contact.instagram}
                    onChange={e => setContact(p => ({ ...p, instagram: e.target.value }))}
                    placeholder="https://instagram.com/yourhandle" />
                </div>

                <div className="p-6 card">
                  <h2 className="mb-3 text-xl font-bold font-display text-stone-800">📦 How to Order</h2>
                  <textarea
                    value={basic.orderingMethod}
                    onChange={e => setBasic(p => ({ ...p, orderingMethod: e.target.value }))}
                    rows={3} maxLength={500}
                    className="resize-none input"
                    placeholder="e.g. Call or WhatsApp us. Walk-ins welcome. We deliver within 5 km. Orders via our Facebook page." />
                  <p className="mt-1 text-xs text-right text-stone-400">{basic.orderingMethod.length}/500</p>
                </div>
              </div>
            )}

            {/* ══ FEATURES ═════════════════════════════════════ */}
            {activeTab === 'features' && (
              <div className="p-6 card animate-fade-in">
                <h2 className="mb-2 text-xl font-bold font-display text-stone-800">✨ Amenities & Features</h2>
                <p className="mb-5 text-sm text-stone-500">Select everything that applies to your establishment</p>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {[
                    ['wifi',             '📶', 'Free WiFi'],
                    ['parking',          '🅿️', 'Parking'],
                    ['airConditioned',   '❄️', 'Air Conditioned'],
                    ['outdoorSeating',   '🌿', 'Outdoor Seating'],
                    ['liveMusic',        '🎵', 'Live Music'],
                    ['kidsFriendly',     '👶', 'Kids Friendly'],
                    ['petFriendly',      '🐾', 'Pet Friendly'],
                    ['vegetarianOptions','🥗', 'Vegetarian Options'],
                    ['halalCertified',   '☪️', 'Halal Certified'],
                  ].map(([key, icon, label]) => (
                    <button key={key} type="button" onClick={() => toggleFeature(key)}
                      className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all text-left
                        ${features[key]
                          ? 'border-saffron-400 bg-saffron-50 text-saffron-700'
                          : 'border-stone-200 hover:border-saffron-200 text-stone-600'}`}>
                      <span className="text-xl">{icon}</span>
                      <span className="flex-1 text-sm font-medium">{label}</span>
                      {features[key] && <span className="font-bold text-saffron-500">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ══ Submit + navigation ═══════════════════════════ */}
            <div className="flex items-center gap-3 pt-4">
              {activeTab !== 'basic' && (
                <button type="button"
                  onClick={() => {
                    const idx = TABS.findIndex(t => t.id === activeTab);
                    if (idx > 0) setActiveTab(TABS[idx - 1].id);
                  }}
                  className="btn-ghost border border-stone-200 py-3.5 px-5">
                  ← Prev
                </button>
              )}

              <button type="submit" disabled={saving}
                className="btn-primary flex-1 justify-center py-3.5 text-base disabled:opacity-60">
                {saving
                  ? <><span className="w-5 h-5 mr-2 border-2 border-white rounded-full border-t-transparent animate-spin" />Saving…</>
                  : <><FiSave className="mr-1.5" />{restaurantId ? 'Save Changes' : 'Submit for Review'}</>}
              </button>

              {activeTab !== 'features' && (
                <button type="button"
                  onClick={() => {
                    const idx = TABS.findIndex(t => t.id === activeTab);
                    if (idx < TABS.length - 1) setActiveTab(TABS[idx + 1].id);
                  }}
                  className="btn-secondary py-3.5 px-5">
                  Next →
                </button>
              )}
            </div>

          </form>
        </div>
      </div>
    </>
  );
}
