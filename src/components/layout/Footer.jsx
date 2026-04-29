import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-20">
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🍛</span>
              <div>
                <div className="font-display font-bold text-white text-lg">FoodMap</div>
                <div className="text-[10px] font-semibold text-saffron-400 tracking-widest uppercase -mt-0.5">Sri Lanka</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-stone-400">
              Discover the finest restaurants, juice bars and food trucks across the Pearl of the Indian Ocean.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3 text-sm tracking-wide uppercase">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-saffron-400 transition-colors">Home</Link></li>
              <li><Link to="/search" className="hover:text-saffron-400 transition-colors">Find Food</Link></li>
              <li><Link to="/blogs" className="hover:text-saffron-400 transition-colors">Food Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3 text-sm tracking-wide uppercase">For Business</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register?role=owner" className="hover:text-saffron-400 transition-colors">List Your Restaurant</Link></li>
              <li><Link to="/owner" className="hover:text-saffron-400 transition-colors">Owner Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-3 text-sm tracking-wide uppercase">Provinces</h4>
            <ul className="space-y-1 text-sm text-stone-400 grid grid-cols-2 gap-1">
              {['Western', 'Central', 'Southern', 'Northern', 'Eastern', 'Uva'].map(p => (
                <li key={p}>
                  <Link to={`/search?province=${p} Province`} className="hover:text-saffron-400 transition-colors">{p}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} FoodMap Sri Lanka. All rights reserved.</p>
          <p>Built with 🧡 for Sri Lankan food lovers</p>
        </div>
      </div>
    </footer>
  );
}