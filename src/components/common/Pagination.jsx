import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const nums = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== '...') nums.push('...');
  }
  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button onClick={() => onChange(page - 1)} disabled={page === 1}
        className="p-2 rounded-lg border border-stone-200 hover:bg-saffron-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
        <FiChevronLeft />
      </button>
      {nums.map((n, i) => n === '...'
        ? <span key={i} className="px-2 text-stone-400">…</span>
        : <button key={n} onClick={() => onChange(n)}
            className={`w-9 h-9 rounded-lg font-medium text-sm transition-all
              ${n === page ? 'bg-saffron-500 text-white shadow-sm' : 'border border-stone-200 hover:bg-saffron-50 text-stone-700'}`}>
            {n}
          </button>
      )}
      <button onClick={() => onChange(page + 1)} disabled={page === pages}
        className="p-2 rounded-lg border border-stone-200 hover:bg-saffron-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
        <FiChevronRight />
      </button>
    </div>
  );
}