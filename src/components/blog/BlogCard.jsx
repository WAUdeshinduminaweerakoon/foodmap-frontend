import { Link } from 'react-router-dom';
import { FiClock, FiEye, FiTag } from 'react-icons/fi';
import { formatDate, getImageUrl, truncate } from '../../utils/helpers';
import { BLOG_CATEGORIES } from '../../utils/constants';

export default function BlogCard({ blog }) {
  const categoryLabel = BLOG_CATEGORIES.find(c => c.value === blog.category)?.label || blog.category;

  return (
    <Link to={`/blogs/${blog.slug}`}
      className="card group hover:shadow-lg hover:-translate-y-1 transition-all duration-300 block">
      {/* Cover */}
      <div className="h-48 bg-stone-100 overflow-hidden">
        {blog.coverImage
          ? <img src={getImageUrl(blog.coverImage)} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-amber-50 to-orange-100">📰</div>
        }
      </div>

      <div className="p-4">
        {/* Category */}
        <span className="badge-saffron text-[10px] font-bold tracking-wide uppercase mb-2 inline-block">{categoryLabel}</span>

        {/* Title */}
        <h3 className="font-display font-bold text-stone-800 text-lg leading-snug mb-2 group-hover:text-saffron-700 transition-colors line-clamp-2">
          {blog.title}
        </h3>

        {/* Excerpt */}
        {blog.excerpt && <p className="text-stone-500 text-sm leading-relaxed mb-3 line-clamp-2">{blog.excerpt}</p>}

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-stone-400 border-t border-stone-100 pt-3 mt-auto">
          {blog.author?.avatar
            ? <img src={blog.author.avatar} alt={blog.author.name} className="w-6 h-6 rounded-full object-cover" />
            : <div className="w-6 h-6 rounded-full bg-saffron-100 flex items-center justify-center text-saffron-700 font-bold text-[10px]">{blog.author?.name?.[0]}</div>
          }
          <span className="font-medium text-stone-600">{blog.author?.name}</span>
          <span>·</span>
          <span>{formatDate(blog.publishedAt || blog.createdAt)}</span>
          {blog.totalViews > 0 && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1"><FiEye size={10} />{blog.totalViews}</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}