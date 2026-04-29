import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiEyeOff } from 'react-icons/fi';
import { blogAPI } from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import { BLOG_CATEGORIES } from '../../utils/constants';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  const fetchBlogs = async (p = page) => {
    setLoading(true);
    try {
      const { data } = await blogAPI.getAllAdmin({ page: p, limit: 20 });
      setBlogs(data.data || []);
      setPagination(data.pagination || {});
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBlogs(); }, [page]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this blog article?')) return;
    try {
      await blogAPI.delete(id);
      setBlogs(p => p.filter(b => b._id !== id));
      toast.success('Blog deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleTogglePublish = async (id) => {
    try {
      const { data } = await blogAPI.togglePublish(id);
      setBlogs(p => p.map(b => b._id === id ? { ...b, isPublished: data.data.isPublished } : b));
      toast.success(data.data.isPublished ? 'Blog published!' : 'Blog unpublished');
    } catch { toast.error('Failed'); }
  };

  const CATEGORY_LABEL = Object.fromEntries(BLOG_CATEGORIES.map(c => [c.value, c.label]));

  return (
    <>
      <Helmet><title>Manage Blogs — Admin</title></Helmet>
      <div className="page-container py-10">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-stone-800">📖 Blog Articles</h1>
            <p className="text-stone-500 mt-1">Create and manage food blog content</p>
          </div>
          <Link to="/admin/blogs/new" className="btn-primary"><FiPlus /> New Article</Link>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-10 text-center"><div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : blogs.length === 0 ? (
            <div className="p-12 text-center text-stone-400">
              <p className="text-4xl mb-3">📰</p>
              <p className="mb-4">No blog articles yet</p>
              <Link to="/admin/blogs/new" className="btn-primary text-sm">Write First Article</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200">
                    {['Title', 'Category', 'Author', 'Published', 'Views', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-semibold text-stone-600 text-xs uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {blogs.map(b => (
                    <tr key={b._id} className="hover:bg-amber-50/30 transition-colors">
                      <td className="px-4 py-3 max-w-[240px]">
                        <p className="font-semibold text-stone-800 line-clamp-1">{b.title}</p>
                        <p className="text-xs text-stone-400 mt-0.5">{formatDate(b.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge-saffron text-[10px]">{CATEGORY_LABEL[b.category] || b.category}</span>
                      </td>
                      <td className="px-4 py-3 text-stone-500">{b.author?.name}</td>
                      <td className="px-4 py-3 text-stone-400 whitespace-nowrap">
                        {b.isPublished ? formatDate(b.publishedAt || b.createdAt) : '—'}
                      </td>
                      <td className="px-4 py-3 text-stone-500">{b.totalViews || 0}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${b.isPublished ? 'badge-green' : 'badge-gray'}`}>
                          {b.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => handleTogglePublish(b._id)}
                            className={`p-1.5 rounded-lg transition-colors ${b.isPublished ? 'bg-stone-100 hover:bg-stone-200 text-stone-500' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}
                            title={b.isPublished ? 'Unpublish' : 'Publish'}>
                            {b.isPublished ? <FiEyeOff size={13} /> : <FiEye size={13} />}
                          </button>
                          <Link to={`/admin/blogs/${b._id}/edit`}
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors" title="Edit">
                            <FiEdit2 size={13} />
                          </Link>
                          {b.isPublished && (
                            <a href={`/blogs/${b.slug}`} target="_blank" rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-saffron-50 hover:bg-saffron-100 text-saffron-600 transition-colors" title="View live">
                              <FiEye size={13} />
                            </a>
                          )}
                          <button onClick={() => handleDelete(b._id)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors" title="Delete">
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <Pagination page={page} pages={pagination.pages || 1} onChange={p => { setPage(p); window.scrollTo({ top: 0 }); }} />
      </div>
    </>
  );
}
