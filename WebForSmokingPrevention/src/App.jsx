import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { LoginForm } from './pages/Auth/LoginForm';
import Registration from './pages/Auth/Registration';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import Home from './pages/Home/Home';
import LandingPage from './pages/LandingPage/LandingPage';
import WellnessHub from './pages/WellnessHub/WellnessHub';
import GamesHub from './pages/WellnessHub/games/GamesHub';
import MobileRecoveryApp from './components/MobileRecoveryApp';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ContactUs from './pages/ContactUs';
import ReportHistory from './components/ReportHistory';
import AdminLayout from './pages/Admin/AdminLayout';
import AdminDashboard from './pages/Admin/sections/AdminDashboard';
import AdminAnalytics from './pages/Admin/sections/AdminAnalytics';
import AdminUsers from './pages/Admin/sections/AdminUsers';
import AdminContacts from './pages/Admin/sections/AdminContacts';
import AdminBlogs from './pages/Admin/sections/AdminBlogs';
import AdminReports from './pages/Admin/sections/AdminReports';
import AdminQuotes from './pages/Admin/sections/AdminQuotes';
import AdminBroadcast from './pages/Admin/sections/AdminBroadcast';
import BlogList from './pages/Blog/BlogList';
import BlogPost from './pages/Blog/BlogPost';
import { useFirebase } from './contexts/FirebaseContext';
import './App.css';

function ProtectedRoute({ children }) {
  const { currentUser } = useFirebase();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function GuestRoute({ children }) {
  const { currentUser } = useFirebase();
  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function AdminRoute({ children }) {
  const { currentUser } = useFirebase();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [pathname]);
  return null;
}

function AppLayout() {
  const location = useLocation();
  const hideChrome = location.pathname === '/dashboard' || location.pathname === '/dashboard-classic' || location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      {!hideChrome && <Navbar />}
      <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/dashboard-classic" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/login" element={<GuestRoute><LoginForm /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Registration /></GuestRoute>} />
            <Route path="/register-preview" element={<Registration />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/wellness" element={<ProtectedRoute><WellnessHub /></ProtectedRoute>} />
            <Route path="/wellness/games" element={<ProtectedRoute><GamesHub /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><ReportHistory /></ProtectedRoute>} />
            <Route path="/blog" element={<BlogList />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="contacts" element={<AdminContacts />} />
              <Route path="blogs" element={<AdminBlogs />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="quotes" element={<AdminQuotes />} />
              <Route path="broadcast" element={<AdminBroadcast />} />
            </Route>
          </Routes>
      </main>
      {!hideChrome && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;