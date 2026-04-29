import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FiPlus, FiEdit2, FiTrash2, FiPackage, FiX, FiSave } from 'react-icons/fi';
import ImageUpload from '../../components/common/ImageUpload';
import { restaurantAPI, menuAPI } from '../../utils/api';
import { buildFormData, formatCurrency } from '../../utils/helpers';
import { CUISINE_TYPES } from '../../utils/constants';
import toast from 'react-hot-toast';

const EMPTY_ITEM = {
  name: '', description: '', category: '', price: '', isSpecialPackage: false,
  packageItems: [], packageServings: '',
  dietaryInfo: { isVegetarian: false, isVegan: false, isGlutenFree: false, isHalal: false, isSpicy: false, spicyLevel: 0 },
  isAvailable: true, isFeatured: false
};

export default function ManageMenu() {
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    restaurantAPI.getMine().then(({ data }) => {
      setRestaurant(data.data);
      setMenuItems(data.data.menu || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const categories = ['all', ...new Set(menuItems.map(i => i.category).filter(Boolean))];
  const filtered = activeCategory === 'all' ? menuItems : menuItems.filter(i => i.category === activeCategory);

  const openForm = (item = null) => {
    if (item) {
      setEditingId(item._id);
      setForm({ ...EMPTY_ITEM, ...item, price: item.price?.toString() || '' });
      setImages(item.images?.map(img => img.url) || []);
    } else {
      setEditingId(null);
      setForm(EMPTY_ITEM);
      setImages([]);
    }
    setShowForm(true);
    setTimeout(() => document.getElementById('menu-form')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setDiet = (k, v) => setForm(p => ({ ...p, dietaryInfo: { ...p.dietaryInfo, [k]: v } }));

  const addPackageItem = () => setForm(p => ({ ...p, packageItems: [...p.packageItems, { name: '', quantity: '' }] }));
  const updatePackageItem = (i, field, val) => setForm(p => {
    const items = [...p.packageItems]; items[i] = { ...items[i], [field]: val }; return { ...p, packageItems: items };
  });
  const removePackageItem = (i) => setForm(p => ({ ...p, packageItems: p.packageItems.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.price) { toast.error('Name, category and price are required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price) };
      const fd = buildFormData(payload);
      images.forEach(img => { if (img?.file) fd.append('images', img.file); });

      if (editingId) {
        const { data } = await menuAPI.update(editingId, fd);
        setMenuItems(p => p.map(i => i._id === editingId ? data.data : i));
        toast.success('Menu item updated!');
      } else {
        const { data } = await menuAPI.create(fd);
        setMenuItems(p => [...p, data.data]);
        toast.success('Menu item added!');
      }
      setShowForm(false);
      setForm(EMPTY_ITEM);
      setImages([]);
      setEditingId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this menu item?')) return;
    try {
      await menuAPI.delete(id);
      setMenuItems(p => p.filter(i => i._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (!restaurant) return <div className="page-container py-20 text-center"><p className="text-stone-400">No restaurant found. <a href="/owner/restaurant" className="text-saffron-600">Create one first.</a></p></div>;

  return (
    <>
      <Helmet><title>Manage Menu — FoodMap Sri Lanka</title></Helmet>
      <div className="page-container py-10">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-stone-800">🍽 Menu Manager</h1>
            <p className="text-stone-500 mt-1">{restaurant.name} · {menuItems.length} item{menuItems.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => openForm()} className="btn-primary"><FiPlus /> Add Item</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Menu list */}
          <div className="lg:col-span-2">
            {/* Category tabs */}
            {categories.length > 1 && (
              <div className="flex gap-2 flex-wrap mb-5 overflow-x-auto pb-1">
                {categories.map(c => (
                  <button key={c} onClick={() => setActiveCategory(c)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize whitespace-nowrap
                      ${activeCategory === c ? 'bg-saffron-500 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:border-saffron-300'}`}>
                    {c} {c !== 'all' && `(${menuItems.filter(i => i.category === c).length})`}
                  </button>
                ))}
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="card p-12 text-center text-stone-400">
                <p className="text-4xl mb-3">🍽️</p>
                <p>No menu items yet. Add your first item!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(item => (
                  <div key={item._id} className={`card p-4 flex gap-4 items-start ${!item.isAvailable ? 'opacity-60' : ''}`}>
                    {item.images?.[0]?.url && (
                      <img src={item.images[0].url} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-stone-800">{item.name}</p>
                          <p className="text-xs text-stone-500 capitalize">{item.category}{item.isSpecialPackage && ' · Package'}</p>
                        </div>
                        <p className="font-bold text-saffron-600 shrink-0">{formatCurrency(item.price)}</p>
                      </div>
                      {item.description && <p className="text-xs text-stone-400 mt-1 line-clamp-1">{item.description}</p>}
                      <div className="flex items-center gap-2 mt-2">
                        {!item.isAvailable && <span className="badge-gray text-[10px]">Unavailable</span>}
                        {item.isFeatured && <span className="badge-saffron text-[10px]">Featured</span>}
                        {item.dietaryInfo?.isHalal && <span className="badge-green text-[10px]">Halal</span>}
                        {item.dietaryInfo?.isVegetarian && <span className="badge-green text-[10px]">Veg</span>}
                      </div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button onClick={() => openForm(item)} className="p-2 rounded-lg hover:bg-saffron-50 text-stone-500 hover:text-saffron-600 transition-colors"><FiEdit2 size={15} /></button>
                      <button onClick={() => handleDelete(item._id)} className="p-2 rounded-lg hover:bg-red-50 text-stone-400 hover:text-red-500 transition-colors"><FiTrash2 size={15} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add/Edit form */}
          {showForm && (
            <div id="menu-form" className="lg:col-span-1">
              <div className="card p-5 sticky top-20">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-bold text-stone-800">{editingId ? 'Edit Item' : 'Add Item'}</h2>
                  <button onClick={() => { setShowForm(false); setEditingId(null); }} className="p-1 hover:bg-stone-100 rounded-lg"><FiX /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <ImageUpload label="Photos (max 3)" maxFiles={3} maxMB={3} value={images} onChange={setImages} />

                  <input value={form.name} onChange={e=>set('name',e.target.value)} required placeholder="Item name *" className="input text-sm" />
                  <input value={form.category} onChange={e=>set('category',e.target.value)} required placeholder="Category (e.g. Mains, Drinks) *" className="input text-sm" list="categories-list" />
                  <datalist id="categories-list">{[...new Set(menuItems.map(i=>i.category))].map(c=><option key={c} value={c}/>)}</datalist>
                  <input type="number" value={form.price} onChange={e=>set('price',e.target.value)} required min="0" step="0.01" placeholder="Price (LKR) *" className="input text-sm" />
                  <textarea value={form.description} onChange={e=>set('description',e.target.value)} rows={2} maxLength={500} placeholder="Description (optional)" className="input text-sm resize-none" />

                  {/* Special package */}
                  <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border-2 border-stone-200 hover:border-saffron-300 transition-all">
                    <input type="checkbox" checked={form.isSpecialPackage} onChange={e=>set('isSpecialPackage',e.target.checked)} className="rounded" />
                    <span className="text-sm font-medium flex items-center gap-1.5"><FiPackage size={14}/> Special Package</span>
                  </label>

                  {form.isSpecialPackage && (
                    <div className="p-3 bg-saffron-50 rounded-xl border border-saffron-100 space-y-2">
                      {form.packageItems.map((pi, i) => (
                        <div key={i} className="flex gap-2">
                          <input value={pi.quantity} onChange={e=>updatePackageItem(i,'quantity',e.target.value)} placeholder="Qty" className="input text-xs w-16" />
                          <input value={pi.name} onChange={e=>updatePackageItem(i,'name',e.target.value)} placeholder="Item name" className="input text-xs flex-1" />
                          <button type="button" onClick={()=>removePackageItem(i)} className="p-1.5 text-red-400 hover:text-red-600"><FiX size={13}/></button>
                        </div>
                      ))}
                      <button type="button" onClick={addPackageItem} className="text-xs text-saffron-600 hover:underline flex items-center gap-1"><FiPlus size={11}/>Add item</button>
                      <input type="number" min="1" value={form.packageServings} onChange={e=>set('packageServings',e.target.value)} placeholder="Serves how many?" className="input text-xs" />
                    </div>
                  )}

                  {/* Dietary */}
                  <div className="grid grid-cols-2 gap-2">
                    {[['isVegetarian','Vegetarian'],['isVegan','Vegan'],['isGlutenFree','Gluten Free'],['isHalal','Halal'],['isSpicy','Spicy']].map(([k,l])=>(
                      <label key={k} className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-stone-600">
                        <input type="checkbox" checked={form.dietaryInfo[k]} onChange={e=>setDiet(k,e.target.checked)} className="rounded" /> {l}
                      </label>
                    ))}
                  </div>

                  {/* Availability */}
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1.5 text-xs text-stone-600 cursor-pointer">
                      <input type="checkbox" checked={form.isAvailable} onChange={e=>set('isAvailable',e.target.checked)} className="rounded"/> Available
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-stone-600 cursor-pointer">
                      <input type="checkbox" checked={form.isFeatured} onChange={e=>set('isFeatured',e.target.checked)} className="rounded"/> Featured
                    </label>
                  </div>

                  <button type="submit" disabled={saving} className="btn-primary w-full justify-center text-sm disabled:opacity-60">
                    {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : <FiSave size={14}/>}
                    {saving ? 'Saving…' : editingId ? 'Update' : 'Add Item'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}