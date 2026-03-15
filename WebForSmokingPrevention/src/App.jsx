import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LoginForm } from './components/LoginForm';
import Registration from './components/Registration';
import Home from './components/Home';
import LandingPage from './components/LandingPage';
import WellnessHub from './components/WellnessHub';
import MobileRecoveryApp from './components/MobileRecoveryApp';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ContactUs from './components/ContactUs';
import ReportHistory from './components/ReportHistory';
import AdminPanel from './components/AdminPanel';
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

function AppLayout() {
  const location = useLocation();
  const hideChrome = location.pathname === '/dashboard';

  return (
    <>
        {!hideChrome && <Navbar />}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><MobileRecoveryApp /></ProtectedRoute>} />
            <Route path="/dashboard-classic" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/login" element={<GuestRoute><LoginForm /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Registration /></GuestRoute>} />
            <Route path="/register-preview" element={<Registration />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/wellness" element={<ProtectedRoute><WellnessHub /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><ReportHistory /></ProtectedRoute>} />
            <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
          </Routes>
        </main>
        {!hideChrome && <Footer />}
    </>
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