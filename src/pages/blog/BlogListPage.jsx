import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import BlogCard from '../../components/blog/BlogCard';
import Pagination from '../../components/common/Pagination';
import { blogAPI } from '../../utils/api';
import { BLOG_CATEGORIES } from '../../utils/constants';
import { FiSearch } from 'react-icons/fi';

export default function BlogListPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    setLoading(true);
    blogAPI.getAll({ page, limit: 9, category: category || undefined, search: search || undefined })
      .then(({ data }) => { setBlogs(data.data); setPagination(data.pagination || {}); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, category, search]);

  return (
    <>
      <Helmet><title>Food Blog — FoodMap Sri Lanka</title></Helmet>

      {/* Hero */}
      <div className="bg-gradient-to-br from-amber-800 to-saffron-700 text-white py-16">
        <div className="page-container text-center">
          <h1 className="font-display text-5xl font-bold mb-3">📖 Food Blog</h1>
          <p className="text-white/80 text-lg max-w-lg mx-auto">Stories, dish spotlights, recipes and food culture from across Sri Lanka</p>
        </div>
      </div>

      <div className="page-container py-10">
        {/* Filters */}
        <div className="flex gap-3 flex-wrap mb-8">
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={searchInput} onChange={e=>setSearchInput(e.target.value)}
              onKeyDown={e=>{if(e.key==='Enter'){setSearch(searchInput);setPage(1);}}}
              placeholder="Search articles…" className="input pl-9" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={()=>{setCategory('');setPage(1);}}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${!category?'bg-saffron-500 text-white':'bg-white border border-stone-200 text-stone-600 hover:border-saffron-300'}`}>
              All
            </button>
            {BLOG_CATEGORIES.map(c=>(
              <button key={c.value} onClick={()=>{setCategory(c.value);setPage(1);}}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${category===c.value?'bg-saffron-500 text-white':'bg-white border border-stone-200 text-stone-600 hover:border-saffron-300'}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({length:6}).map((_,i)=>(
              <div key={i} className="card overflow-hidden">
                <div className="skeleton h-48" />
                <div className="p-4 space-y-2"><div className="skeleton h-4 rounded w-3/4"/><div className="skeleton h-4 rounded w-full"/></div>
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-20"><p className="text-5xl mb-4">📰</p><p className="text-stone-400 text-lg">No articles found</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.map(b=><BlogCard key={b._id} blog={b}/>)}
          </div>
        )}
        <Pagination page={page} pages={pagination.pages||1} onChange={p=>{setPage(p);window.scrollTo({top:0,behavior:'smooth'});}} />
      </div>
    </>
  );
}