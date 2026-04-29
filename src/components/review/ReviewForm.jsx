import { useState } from 'react';
import { FiSend, FiX } from 'react-icons/fi';
import StarRating from '../common/StarRating';
import ImageUpload from '../common/ImageUpload';
import { reviewAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { buildFormData } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function ReviewForm({ restaurantId, menuItemId = null, isPost = false, onSuccess, onCancel }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ rating: 0, title: '', comment: '' });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  if (!user) {
    return (
      <div className="card p-6 text-center">
        <p className="text-stone-500 mb-3">Please login to {isPost ? 'post your thoughts' : 'write a review'}</p>
        <a href="/login" className="btn-primary text-sm">Login</a>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isPost && form.rating === 0) { toast.error('Please select a rating'); return; }
    if (form.comment.trim().length < 10) { toast.error('Please write at least 10 characters'); return; }
    setLoading(true);
    try {
      const payload = {
        restaurant: restaurantId,
        menuItem: menuItemId || undefined,
        isPost,
        ...form,
      };
      const fd = buildFormData(payload);
      images.forEach(img => { if (img.file) fd.append('images', img.file); });
      const { data } = await reviewAPI.create(fd);
      toast.success(isPost ? 'Post shared!' : 'Review posted!');
      onSuccess?.(data.data);
      setForm({ rating: 0, title: '', comment: '' });
      setImages([]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-5 animate-scale-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-stone-800">
          {isPost ? '💬 Share your thoughts' : '⭐ Write a Review'}
        </h3>
        {onCancel && <button type="button" onClick={onCancel} className="p-1 hover:bg-stone-100 rounded-lg"><FiX /></button>}
      </div>

      {/* Star rating */}
      {!isPost && (
        <div className="mb-4">
          <label className="block text-sm font-semibold text-stone-700 mb-2">Your Rating</label>
          <StarRating rating={form.rating} size="xl" interactive onChange={r => setForm(p => ({ ...p, rating: r }))} />
        </div>
      )}

      {/* Title */}
      <div className="mb-3">
        <input
          type="text"
          placeholder={isPost ? 'Headline (optional)' : 'Review title (optional)'}
          value={form.title}
          onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
          maxLength={150}
          className="input text-sm"
        />
      </div>

      {/* Comment */}
      <div className="mb-4">
        <textarea
          placeholder={isPost ? 'Share your experience, photos, tips…' : 'Tell others about your experience…'}
          value={form.comment}
          onChange={e => setForm(p => ({ ...p, comment: e.target.value }))}
          rows={4}
          maxLength={1500}
          required
          className="input text-sm resize-none"
        />
        <p className="text-xs text-stone-400 mt-1 text-right">{form.comment.length}/1500</p>
      </div>

      {/* Images */}
      <ImageUpload
        label="Add Photos (optional)"
        maxFiles={4}
        maxMB={3}
        value={images}
        onChange={setImages}
        className="mb-4"
      />

      <div className="flex gap-3">
        <button type="submit" disabled={loading}
          className="btn-primary flex-1 justify-center disabled:opacity-60 disabled:cursor-not-allowed">
          {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <FiSend size={15} />}
          {loading ? 'Posting…' : isPost ? 'Share Post' : 'Submit Review'}
        </button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-ghost">Cancel</button>}
      </div>
    </form>
  );
}