import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiMenu, FiX, FiUser, FiLogOut, FiSettings,
  FiHome, FiSearch, FiBookOpen, FiChevronDown
} from 'react-icons/fi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const navLinks = [
    { to: '/',       label: 'Home',   icon: <FiHome /> },
    { to: '/search', label: 'Explore',icon: <FiSearch /> },
    { to: '/blogs',  label: 'Blog',   icon: <FiBookOpen /> },
  ];

  const handleLogout = () => { logout(); navigate('/'); setDropOpen(false); };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-amber-100 shadow-sm">
      <div className="page-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="text-2xl">🍛</span>
            <div>
              <div className="font-display font-bold text-lg text-stone-800 leading-tight group-hover:text-saffron-600 transition-colors">FoodMap</div>
              <div className="text-[10px] font-semibold text-saffron-500 tracking-widest uppercase -mt-0.5">Sri Lanka</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all
                  ${isActive ? 'text-saffron-600 bg-saffron-50' : 'text-stone-600 hover:text-stone-800 hover:bg-stone-50'}`
                }>
                {l.icon}{l.label}
              </NavLink>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-stone-100 transition-all">
                  {user.avatar
                    ? <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-saffron-200" />
                    : <div className="w-8 h-8 rounded-full bg-saffron-100 flex items-center justify-center text-saffron-700 font-bold text-sm">{user.name?.[0]?.toUpperCase()}</div>
                  }
                  <span className="hidden sm:block font-medium text-sm text-stone-700 max-w-[100px] truncate">{user.name}</span>
                  <FiChevronDown className={`text-stone-400 transition-transform ${dropOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-stone-100 py-2 animate-slide-down">
                    <div className="px-4 py-2 border-b border-stone-100 mb-1">
                      <p className="font-semibold text-stone-800 text-sm truncate">{user.name}</p>
                      <p className="text-xs text-stone-400 truncate">{user.email}</p>
                    </div>
                    {(user.role === 'owner' || user.role === 'admin') && (
                      <Link to={user.role === 'admin' ? '/admin' : '/owner'}
                        onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-saffron-50 text-stone-700 hover:text-saffron-700 transition-colors">
                        <FiSettings size={14} /> Dashboard
                      </Link>
                    )}
                    <Link to="/profile" onClick={() => setDropOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-stone-50 text-stone-700 transition-colors">
                      <FiUser size={14} /> My Profile
                    </Link>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-red-50 text-red-600 transition-colors">
                      <FiLogOut size={14} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm py-2">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2">Sign up</Link>
              </div>
            )}

            {/* Mobile toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 hover:bg-stone-100 rounded-lg">
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden py-3 border-t border-amber-100 animate-slide-down">
            {navLinks.map(l => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-3 rounded-lg font-medium text-sm transition-all mb-1
                  ${isActive ? 'text-saffron-600 bg-saffron-50' : 'text-stone-600'}`
                }>
                {l.icon}{l.label}
              </NavLink>
            ))}
            {user?.role === 'owner' && (
              <Link to="/owner" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-sm text-stone-600">
                <FiSettings /> Dashboard
              </Link>
            )}
          </div>
        )}
      </div>

      {dropOpen && <div className="fixed inset-0 z-[-1]" onClick={() => setDropOpen(false)} />}
    </header>
  );
}