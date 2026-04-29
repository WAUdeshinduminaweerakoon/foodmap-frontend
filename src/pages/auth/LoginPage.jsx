import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import GoogleLoginButton from '../../components/auth/GoogleLoginButton';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export function LoginPage() {
  const { emailLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await emailLogin(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : user.role === 'owner' ? '/owner' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <>
      <Helmet><title>Login — FoodMap Sri Lanka</title></Helmet>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-amber-50 to-saffron-50 py-12 px-4">
        <div className="w-full max-w-md">
          <div className="card p-8 animate-scale-in">
            <div className="text-center mb-8">
              <span className="text-5xl">🍛</span>
              <h1 className="font-display text-3xl font-bold text-stone-800 mt-3">Welcome back</h1>
              <p className="text-stone-500 mt-1">Sign in to your account</p>
            </div>

            <GoogleLoginButton redirect="/" />

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-200" /></div>
              <div className="relative flex justify-center"><span className="bg-white px-4 text-xs text-stone-400 font-medium">or continue with email</span></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Email</label>
                <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  required className="input" placeholder="you@example.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Password</label>
                <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  required className="input" placeholder="••••••••" />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
                {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-sm text-stone-500 mt-6">
              Don't have an account? <Link to="/register" className="text-saffron-600 font-semibold hover:underline">Sign up</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'owner' ? 'owner' : 'customer';
  const [form, setForm] = useState({ name: '', email: '', password: '', role: defaultRole });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const user = await register(form);
      navigate(user.role === 'owner' ? '/owner/restaurant' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <>
      <Helmet><title>Sign Up — FoodMap Sri Lanka</title></Helmet>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-amber-50 to-saffron-50 py-12 px-4">
        <div className="w-full max-w-md">
          <div className="card p-8 animate-scale-in">
            <div className="text-center mb-8">
              <span className="text-5xl">🍛</span>
              <h1 className="font-display text-3xl font-bold text-stone-800 mt-3">Create account</h1>
              <p className="text-stone-500 mt-1">Join the Sri Lanka food community</p>
            </div>

            {/* Role selector */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[{ v:'customer', icon:'👤', label:'Food Lover' }, { v:'owner', icon:'🏪', label:'Restaurant Owner' }].map(r => (
                <button key={r.v} type="button" onClick={() => setForm(p => ({ ...p, role: r.v }))}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${form.role === r.v ? 'border-saffron-400 bg-saffron-50 text-saffron-700' : 'border-stone-200 hover:border-saffron-200 text-stone-600'}`}>
                  <div className="text-2xl mb-1">{r.icon}</div>
                  <div className="text-xs font-semibold">{r.label}</div>
                </button>
              ))}
            </div>

            <GoogleLoginButton role={form.role} label={`Sign up with Google as ${form.role === 'owner' ? 'Owner' : 'Customer'}`} redirect={form.role === 'owner' ? '/owner/restaurant' : '/'} />

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-200" /></div>
              <div className="relative flex justify-center"><span className="bg-white px-4 text-xs text-stone-400 font-medium">or with email</span></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Full Name</label>
                <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  required className="input" placeholder="Your name" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Email</label>
                <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  required className="input" placeholder="you@example.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Password</label>
                <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  required minLength={6} className="input" placeholder="Min. 6 characters" />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
                {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-sm text-stone-500 mt-6">
              Already have an account? <Link to="/login" className="text-saffron-600 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default LoginPage;
