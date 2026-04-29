import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiCalendar, FiEye, FiArrowLeft, FiTag } from 'react-icons/fi';
import { blogAPI } from '../../utils/api';
import { formatDate, getImageUrl } from '../../utils/helpers';
import { BLOG_CATEGORIES } from '../../utils/constants';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    blogAPI.getBySlug(slug)
      .then(({ data }) => setBlog(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (!blog) return <div className="min-h-screen flex items-center justify-center flex-col gap-4"><p className="text-5xl">📰</p><h2 className="font-display text-2xl text-stone-500">Article not found</h2><Link to="/blogs" className="btn-primary">Back to Blog</Link></div>;

  const categoryLabel = BLOG_CATEGORIES.find(c => c.value === blog.category)?.label;

  return (
    <>
      <Helmet>
        <title>{blog.title} — FoodMap Sri Lanka</title>
        <meta name="description" content={blog.excerpt || blog.title} />
      </Helmet>

      {/* Cover */}
      {blog.coverImage && (
        <div className="h-[400px] md:h-[520px] overflow-hidden">
          <img src={getImageUrl(blog.coverImage)} alt={blog.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="page-container py-10">
        <div className="max-w-3xl mx-auto">
          {/* Back */}
          <Link to="/blogs" className="inline-flex items-center gap-2 text-stone-500 hover:text-saffron-600 mb-6 text-sm font-medium transition-colors">
            <FiArrowLeft /> Back to Blog
          </Link>

          {/* Meta */}
          <div className="flex items-center gap-3 flex-wrap mb-4">
            {categoryLabel && <span className="badge-saffron text-[10px] font-bold tracking-widest uppercase">{categoryLabel}</span>}
          </div>

          {/* Title */}
          <h1 className="font-display text-4xl md:text-5xl font-bold text-stone-800 leading-tight mb-4">{blog.title}</h1>
          {blog.excerpt && <p className="text-xl text-stone-500 leading-relaxed mb-6">{blog.excerpt}</p>}

          {/* Author / date */}
          <div className="flex items-center gap-4 pb-6 border-b border-amber-100 mb-8">
            {blog.author?.avatar
              ? <img src={blog.author.avatar} alt={blog.author.name} className="w-10 h-10 rounded-full object-cover" />
              : <div className="w-10 h-10 rounded-full bg-saffron-100 flex items-center justify-center font-bold text-saffron-700">{blog.author?.name?.[0]}</div>
            }
            <div>
              <p className="font-semibold text-stone-700 text-sm">{blog.author?.name}</p>
              <div className="flex items-center gap-3 text-xs text-stone-400">
                <span className="flex items-center gap-1"><FiCalendar size={10} />{formatDate(blog.publishedAt || blog.createdAt)}</span>
                {blog.totalViews > 0 && <span className="flex items-center gap-1"><FiEye size={10} />{blog.totalViews} views</span>}
              </div>
            </div>
          </div>

          {/* Content */}
          <div
            className="prose prose-stone prose-lg max-w-none prose-headings:font-display prose-a:text-saffron-600 prose-img:rounded-2xl prose-img:shadow-md mb-10"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />

          {/* Additional images */}
          {blog.images?.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-10">
              {blog.images.map((img, i) => (
                <div key={i} className="aspect-square rounded-2xl overflow-hidden">
                  <img src={getImageUrl(img.url)} alt={img.alt || `Image ${i+1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                </div>
              ))}
            </div>
          )}

          {/* Tags */}
          {blog.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {blog.tags.map(t => (
                <span key={t} className="flex items-center gap-1 px-3 py-1.5 bg-stone-100 text-stone-600 rounded-full text-xs font-medium">
                  <FiTag size={10} />{t}
                </span>
              ))}
            </div>
          )}

          {/* Related restaurant */}
          {blog.relatedRestaurant && (
            <div className="card p-4 flex items-center gap-4 bg-saffron-50 border-saffron-200">
              <span className="text-3xl">🍽️</span>
              <div className="flex-1">
                <p className="text-xs font-bold text-saffron-700 uppercase tracking-wide mb-0.5">Featured Restaurant</p>
                <p className="font-semibold text-stone-800">{blog.relatedRestaurant.name}</p>
              </div>
              <Link to={`/restaurant/${blog.relatedRestaurant.slug}`} className="btn-primary text-sm py-2">View</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}