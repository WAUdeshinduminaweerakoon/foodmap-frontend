import { useGoogleLogin } from '@react-oauth/google';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function GoogleLoginButton({ role = 'customer', label = 'Continue with Google', redirect = '/' }) {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        // Exchange access token for user info, then get id_token
        const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
        }).then(r => r.json());

        // For backend verification we pass the access_token and handle on backend
        // Alternatively use credential flow below
        const user = await googleLogin(tokenResponse.access_token, role);
        navigate(user.role === 'admin' ? '/admin' : user.role === 'owner' ? '/owner' : redirect);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Google login failed');
      } finally {
        setLoading(false);
      }
    },
    onError: () => toast.error('Google login cancelled'),
    flow: 'implicit',
  });

  return (
    <button
      type="button"
      onClick={() => login()}
      disabled={loading}
      className="w-full flex items-center justify-center gap-3 border-2 border-stone-200 hover:border-stone-300 bg-white hover:bg-stone-50 text-stone-700 font-semibold py-3 px-6 rounded-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
    >
      {loading
        ? <span className="w-5 h-5 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
        : <FcGoogle size={22} />
      }
      {loading ? 'Connecting…' : label}
    </button>
  );
}