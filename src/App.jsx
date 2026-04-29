import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import RestaurantPage from './pages/RestaurantPage';
import BlogListPage from './pages/blog/BlogListPage';
import BlogDetailPage from './pages/blog/BlogDetailPage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Owner pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import ManageRestaurant from './pages/owner/ManageRestaurant';
import ManageMenu from './pages/owner/ManageMenu';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRestaurants from './pages/admin/AdminRestaurants';
import AdminUsers from './pages/admin/AdminUsers';
import AdminBlogs from './pages/admin/AdminBlogs';
import BlogEditor from './pages/admin/BlogEditor';

// // API
// import { api } from './utils/api';  

// Layout
import Navbar  from './components/layout/Navbar';
import Footer  from './components/layout/Footer';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const AppRoutes = () => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1">
      <Routes>
        <Route path="/"           element={<HomePage />} />
        <Route path="/search"     element={<SearchPage />} />
        <Route path="/restaurant/:slug" element={<RestaurantPage />} />
        <Route path="/blogs"      element={<BlogListPage />} />
        <Route path="/blogs/:slug" element={<BlogDetailPage />} />
        <Route path="/login"      element={<LoginPage />} />
        <Route path="/register"   element={<RegisterPage />} />

        {/* Owner routes */}
        <Route path="/owner" element={<ProtectedRoute roles={['owner','admin']}><OwnerDashboard /></ProtectedRoute>} />
        <Route path="/owner/restaurant" element={<ProtectedRoute roles={['owner','admin']}><ManageRestaurant /></ProtectedRoute>} />
        <Route path="/owner/menu" element={<ProtectedRoute roles={['owner','admin']}><ManageMenu /></ProtectedRoute>} />

        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/restaurants" element={<ProtectedRoute roles={['admin']}><AdminRestaurants /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/blogs" element={<ProtectedRoute roles={['admin']}><AdminBlogs /></ProtectedRoute>} />
        <Route path="/admin/blogs/new" element={<ProtectedRoute roles={['admin']}><BlogEditor /></ProtectedRoute>} />
        <Route path="/admin/blogs/:id/edit" element={<ProtectedRoute roles={['admin']}><BlogEditor /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <Footer />
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: 'DM Sans, sans-serif', borderRadius: '12px', fontSize: '0.9rem' },
            success: { iconTheme: { primary: '#f59e0b', secondary: '#fff' } }
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}