import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { LoginForm } from './components/LoginForm';
import Registration from './components/Registration';
import HomePage from './components/HomePage';
import Assessment from './components/Assessment';
import About from './components/About';
import Dashboard from './components/Dashboard';
import Contact from './components/Contact';
import ReportHistory from './components/ReportHistory';
import AdminPanel from './components/AdminPanel';
import Profile from './components/Profile';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import './App.css';

function AppContent() {
  const location = useLocation();
  const hideNavAndFooter = location.pathname === '/';

  return (
    <div className="App min-h-screen flex flex-col">
      {!hideNavAndFooter && <Navbar />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/about" element={<About />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/reports" element={<ReportHistory />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<Registration />} />
        </Routes>
      </main>
      {!hideNavAndFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;