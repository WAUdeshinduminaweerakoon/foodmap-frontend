import { useState } from 'react';
import { FiHeart, FiMessageCircle, FiTrash2, FiEdit2, FiMoreVertical } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import StarRating from '../common/StarRating';
import { formatRelative, getImageUrl } from '../../utils/helpers';
import { reviewAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ReviewCard({ review, onDelete, onUpdate, showOwnerResponse = true }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(review.likes?.includes(user?._id));
  const [likeCount, setLikeCount] = useState(review.likes?.length || 0);
  const [showResponse, setShowResponse] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLike = async () => {
    if (!user) { toast.error('Please login to like reviews'); return; }
    try {
      const { data } = await reviewAPI.like(review._id);
      setLiked(data.liked);
      setLikeCount(data.likes);
    } catch { toast.error('Failed to like review'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this review?')) return;
    try {
      await reviewAPI.delete(review._id);
      onDelete?.(review._id);
      toast.success('Review deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleOwnerResponse = async () => {
    if (!responseText.trim()) return;
    try {
      await reviewAPI.respond(review._id, responseText);
      toast.success('Response posted');
      setShowResponse(false);
    } catch { toast.error('Failed to respond'); }
  };

  const isOwner = user?._id === review.user?._id;
  const canRespond = user?.role === 'owner' || user?.role === 'admin';

  return (
    <div className="card p-4 md:p-5 animate-fade-in">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="shrink-0">
          {review.user?.avatar
            ? <img src={review.user.avatar} alt={review.user.name} className="w-10 h-10 rounded-full object-cover" />
            : <div className="w-10 h-10 rounded-full bg-saffron-100 flex items-center justify-center font-bold text-saffron-700">
                {review.user?.name?.[0]?.toUpperCase()}
              </div>
          }
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-stone-800 text-sm">{review.user?.name}</p>
              <p className="text-xs text-stone-400">{formatRelative(review.createdAt)}</p>
            </div>
            <div className="flex items-center gap-2">
              {!review.isPost && <StarRating rating={review.rating} size="sm" />}
              {(isOwner || user?.role === 'admin') && (
                <div className="relative">
                  <button onClick={() => setMenuOpen(!menuOpen)} className="p-1 hover:bg-stone-100 rounded-lg transition-colors">
                    <FiMoreVertical size={14} className="text-stone-400" />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-stone-100 py-1 z-10 min-w-[130px] animate-slide-down">
                      <button onClick={handleDelete}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors">
                        <FiTrash2 size={12} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Title */}
          {review.title && <p className="font-semibold text-stone-700 mt-1 text-sm">{review.title}</p>}

          {/* Comment */}
          <p className="text-stone-600 text-sm mt-1.5 leading-relaxed">{review.comment}</p>

          {/* Images */}
          {review.images?.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {review.images.map((img, i) => (
                <img key={i} src={getImageUrl(img.url)} alt="" className="w-20 h-20 object-cover rounded-xl border border-stone-100" />
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-4 mt-3">
            <button onClick={handleLike}
              className={`flex items-center gap-1.5 text-xs font-medium transition-all hover:scale-105 ${liked ? 'text-red-500' : 'text-stone-400 hover:text-red-400'}`}>
              {liked ? <FaHeart size={13} /> : <FiHeart size={13} />}
              {likeCount > 0 && <span>{likeCount}</span>}
              <span>Helpful</span>
            </button>
            {canRespond && !review.ownerResponse?.text && (
              <button onClick={() => setShowResponse(!showResponse)}
                className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-saffron-600 font-medium transition-colors">
                <FiMessageCircle size={13} /> Respond
              </button>
            )}
          </div>

          {/* Owner response input */}
          {showResponse && (
            <div className="mt-3 p-3 bg-saffron-50 rounded-xl border border-saffron-100 animate-slide-down">
              <textarea
                value={responseText}
                onChange={e => setResponseText(e.target.value)}
                placeholder="Write your response…"
                rows={2}
                className="input text-sm resize-none mb-2"
              />
              <div className="flex gap-2">
                <button onClick={handleOwnerResponse} className="btn-primary text-xs py-1.5 px-3">Post Response</button>
                <button onClick={() => setShowResponse(false)} className="btn-ghost text-xs py-1.5">Cancel</button>
              </div>
            </div>
          )}

          {/* Owner response display */}
          {showOwnerResponse && review.ownerResponse?.text && (
            <div className="mt-3 p-3 bg-amber-50 rounded-xl border-l-4 border-saffron-400">
              <p className="text-xs font-bold text-saffron-700 mb-1">🏪 Owner Response</p>
              <p className="text-sm text-stone-600">{review.ownerResponse.text}</p>
            </div>
          )}
        </div>
      </div>
      {menuOpen && <div className="fixed inset-0 z-[5]" onClick={() => setMenuOpen(false)} />}
    </div>
  );
}