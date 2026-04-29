import { FiStar } from 'react-icons/fi';
import { FaStar, FaStarHalfAlt } from 'react-icons/fa';

export default function StarRating({ rating = 0, max = 5, size = 'md', interactive = false, onChange }) {
  const sizes = { sm: 'text-xs', md: 'text-sm', lg: 'text-lg', xl: 'text-2xl' };

  if (interactive) {
    return (
      <div className="flex gap-1">
        {Array.from({ length: max }, (_, i) => (
          <button key={i} type="button" onClick={() => onChange?.(i + 1)}
            className={`${sizes[size]} transition-all hover:scale-110 ${i < rating ? 'text-saffron-400' : 'text-stone-300'}`}>
            <FaStar />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-0.5 ${sizes[size]}`}>
      {Array.from({ length: max }, (_, i) => {
        const filled = rating >= i + 1;
        const half = !filled && rating >= i + 0.5;
        return half
          ? <FaStarHalfAlt key={i} className="text-saffron-400" />
          : filled
            ? <FaStar key={i} className="text-saffron-400" />
            : <FiStar key={i} className="text-stone-300" />;
      })}
    </div>
  );
}