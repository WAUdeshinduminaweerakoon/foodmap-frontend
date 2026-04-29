import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiSave, FiEye, FiArrowLeft, FiImage, FiPlus, FiX } from 'react-icons/fi';
import { blogAPI, restaurantAPI } from '../../utils/api';
import { BLOG_CATEGORIES } from '../../utils/constants';
import { buildFormData, getImageUrl } from '../../utils/helpers';
import ImageUpload from '../../components/common/ImageUpload';
import toast from 'react-hot-toast';

export default function BlogEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'dish_spotlight',
    tags: '',
    relatedRestaurant: '',
    seoTitle: '',
    seoDescription: '',
    isPublished: false,
  });

  // Simple rich text via contentEditable
  const editorRef = useRef(null);

  useEffect(() => {
    // Load restaurants for linking
    restaurantAPI.getAll({ limit: 100 })
      .then(({ data }) => setRestaurants(data.data || []))
      .catch(() => {});

    if (isEdit) {
      blogAPI.getAllAdmin({ limit: 100 })
        .then(({ data }) => {
          // Find by id from list
          const found = data.data?.find(b => b._id === id);
          if (found) {
            // Fetch full blog
            return blogAPI.getBySlug(found.slug);
          }
        })
        .then(res => {
          if (!res) return;
          const b = res.data.data;
          setForm({
            title: b.title || '',
            excerpt: b.excerpt || '',
            content: b.content || '',
            category: b.category || 'dish_spotlight',
            tags: b.tags?.join(', ') || '',
            relatedRestaurant: b.relatedRestaurant?._id || '',
            seoTitle: b.seoTitle || '',
            seoDescription: b.seoDescription || '',
            isPublished: b.isPublished || false,
          });
          setExistingImages(b.images || []);
          if (editorRef.current) editorRef.current.innerHTML = b.content || '';
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const execCmd = (cmd, value = null) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
  };

  const handleSave = async (publish = null) => {
    const content = editorRef.current?.innerHTML || '';
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    if (!content.trim() || content === '<br>') { toast.error('Content is required'); return; }
    setSaving(true);
    try {
      const tagsArr = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      const payload = {
        ...form,
        content,
        tags: tagsArr,
        isPublished: publish !== null ? publish : form.isPublished,
      };
      const fd = buildFormData(payload);
      images.forEach(img => { if (img?.file) fd.append('images', img.file); });

      if (isEdit) {
        await blogAPI.update(id, fd);
        toast.success('Blog updated!');
      } else {
        await blogAPI.create(fd);
        toast.success('Blog created!');
        navigate('/admin/blogs');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <>
      <Helmet><title>{isEdit ? 'Edit Article' : 'New Article'} — Admin</title></Helmet>
      <div className="page-container py-8">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin/blogs')} className="btn-ghost py-2">
              <FiArrowLeft size={16} /> Back
            </button>
            <h1 className="font-display text-2xl font-bold text-stone-800">
              {isEdit ? '✏️ Edit Article' : '✏️ New Article'}
            </h1>
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleSave(false)} disabled={saving} className="btn-secondary text-sm py-2">
              Save Draft
            </button>
            <button onClick={() => handleSave(true)} disabled={saving} className="btn-primary text-sm py-2">
              {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <FiEye size={14} />}
              Publish
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main editor */}
          <div className="lg:col-span-2 space-y-5">
            {/* Title */}
            <div className="card p-5">
              <input
                value={form.title}
                onChange={e => set('title', e.target.value)}
                placeholder="Article title…"
                className="w-full text-3xl font-display font-bold text-stone-800 placeholder-stone-300 outline-none border-0 bg-transparent"
              />
              <div className="mt-3 border-t border-stone-100 pt-3">
                <input
                  value={form.excerpt}
                  onChange={e => set('excerpt', e.target.value)}
                  placeholder="Brief excerpt / subtitle (shown in blog card)…"
                  maxLength={500}
                  className="w-full text-stone-500 placeholder-stone-300 outline-none border-0 bg-transparent text-base"
                />
              </div>
            </div>

            {/* Toolbar */}
            <div className="card p-3">
              <div className="flex flex-wrap gap-1 mb-3 pb-3 border-b border-stone-100">
                {[
                  { cmd: 'bold', label: <strong>B</strong> },
                  { cmd: 'italic', label: <em>I</em> },
                  { cmd: 'underline', label: <u>U</u> },
                  { cmd: 'insertUnorderedList', label: '• List' },
                  { cmd: 'insertOrderedList', label: '1. List' },
                  { cmd: 'formatBlock', value: 'h2', label: 'H2' },
                  { cmd: 'formatBlock', value: 'h3', label: 'H3' },
                  { cmd: 'formatBlock', value: 'p', label: '¶' },
                ].map(({ cmd, value, label }) => (
                  <button key={cmd + (value || '')} type="button"
                    onMouseDown={e => { e.preventDefault(); execCmd(cmd, value); }}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-saffron-100 hover:text-saffron-700 text-stone-600 text-sm font-medium transition-colors min-w-[36px] text-center">
                    {label}
                  </button>
                ))}
              </div>

              {/* Editable area */}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={() => {}}
                className="min-h-[400px] outline-none text-stone-700 leading-relaxed prose prose-stone max-w-none focus:outline-none"
                style={{ fontFamily: 'DM Sans, sans-serif' }}
                data-placeholder="Start writing your article…"
              />
            </div>

            {/* Image gallery upload */}
            <div className="card p-5">
              <h3 className="font-semibold text-stone-700 mb-3">📷 Article Images</h3>
              {existingImages.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {existingImages.map((img, i) => (
                    <div key={i} className="relative group aspect-video rounded-xl overflow-hidden">
                      <img src={getImageUrl(img.url)} alt={img.alt} className="w-full h-full object-cover" />
                      {img.caption && <p className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-xs px-2 py-1 truncate">{img.caption}</p>}
                    </div>
                  ))}
                </div>
              )}
              <ImageUpload label="Add more images" maxFiles={6} maxMB={3} value={images} onChange={setImages} />
              <p className="text-xs text-stone-400 mt-2">Images will be displayed in a gallery below the article. Max 3MB each.</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Publish settings */}
            <div className="card p-5">
              <h3 className="font-semibold text-stone-700 mb-4">Publish Settings</h3>
              <label className="flex items-center gap-2 cursor-pointer mb-3">
                <input type="checkbox" checked={form.isPublished} onChange={e => set('isPublished', e.target.checked)} className="rounded" />
                <span className="text-sm font-medium text-stone-700">Published</span>
              </label>
              <p className="text-xs text-stone-400">{form.isPublished ? 'Article is live and visible to all users.' : 'Article is saved as draft — not visible to users.'}</p>
            </div>

            {/* Category & tags */}
            <div className="card p-5 space-y-4">
              <h3 className="font-semibold text-stone-700">Organisation</h3>
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Category</label>
                <select value={form.category} onChange={e => set('category', e.target.value)} className="select text-sm">
                  {BLOG_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Tags</label>
                <input value={form.tags} onChange={e => set('tags', e.target.value)}
                  placeholder="e.g. rice, curry, colombo" className="input text-sm" />
                <p className="text-xs text-stone-400 mt-1">Separate with commas</p>
              </div>
            </div>

            {/* Related restaurant */}
            <div className="card p-5">
              <h3 className="font-semibold text-stone-700 mb-3">Related Restaurant</h3>
              <select value={form.relatedRestaurant} onChange={e => set('relatedRestaurant', e.target.value)} className="select text-sm">
                <option value="">None</option>
                {restaurants.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
              </select>
              <p className="text-xs text-stone-400 mt-1">Links the article to a restaurant page</p>
            </div>

            {/* SEO */}
            <div className="card p-5 space-y-3">
              <h3 className="font-semibold text-stone-700">SEO</h3>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Meta Title</label>
                <input value={form.seoTitle} onChange={e => set('seoTitle', e.target.value)} maxLength={60}
                  className="input text-xs" placeholder="SEO title (60 chars max)" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Meta Description</label>
                <textarea value={form.seoDescription} onChange={e => set('seoDescription', e.target.value)} rows={2}
                  maxLength={160} className="input text-xs resize-none" placeholder="SEO description (160 chars max)" />
              </div>
            </div>

            {/* Save button */}
            <button onClick={() => handleSave(null)} disabled={saving}
              className="btn-primary w-full justify-center py-3 disabled:opacity-60">
              {saving
                ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <FiSave size={15} />
              }
              {saving ? 'Saving…' : 'Save Article'}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #a8a29e;
          pointer-events: none;
        }
        [contenteditable] h2 { font-size: 1.5rem; font-weight: 700; margin: 1rem 0 0.5rem; font-family: 'Playfair Display', serif; }
        [contenteditable] h3 { font-size: 1.25rem; font-weight: 600; margin: 0.75rem 0 0.5rem; }
        [contenteditable] p { margin-bottom: 0.75rem; }
        [contenteditable] ul, [contenteditable] ol { padding-left: 1.5rem; margin-bottom: 0.75rem; }
        [contenteditable] li { margin-bottom: 0.25rem; }
        [contenteditable] strong { font-weight: 700; }
        [contenteditable] em { font-style: italic; }
      `}</style>
    </>
  );
}
