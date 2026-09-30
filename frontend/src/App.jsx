import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import AnalyzePage from './pages/AnalyzePage';
import ChatPage from './pages/ChatPage';
import FeaturesPage from './pages/FeaturesPage';
import AboutPage from './pages/AboutPage';
import TeamPage from './pages/TeamPage';
import ContactPage from './pages/ContactPage';
import FAQPage from './pages/FAQPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import SettingsPage from './pages/SettingsPage';
import InsightsPage from './pages/InsightsPage';
import MyAnalysesPage from './pages/MyAnalysesPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import CookiePolicyPage from './pages/CookiePolicyPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

function AppContent() {
  const location = useLocation();

  const noNavbarPages = [
    '/admin/login',
    '/admin/dashboard',
    '/admin/users',
    '/admin/predictions',
    '/analyses',
    '/insights',
    '/settings',
    '/reset-password',
    '/chat',
    '/dashboard'
    
  ];
  const hideNavbar = noNavbarPages.includes(location.pathname) ||
  location.pathname.startsWith('/analyze/');

  const noFooterPages = [
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
    '/dashboard',
    '/chat',
    '/admin/login',
    '/admin/dashboard',
    '/admin/users',
    '/admin/predictions',
    '/analyses',
    '/insights',
    '/settings',
  ];
  const hideFooter =
    noFooterPages.includes(location.pathname) ||
    location.pathname.startsWith('/analyze/');

  // Admin pages get a clean gray background; everything else keeps the brand tint
  const isAdminPage = location.pathname.startsWith('/admin');
  const bgClass = isAdminPage ? 'bg-gray-50' : 'bg-primary-50';

  return (
    <div className={`flex flex-col min-h-screen ${bgClass}`}>

      {!hideNavbar && <Navbar />}

      {/* Only add pt-16 when the public navbar is actually rendered */}
      <main className={`flex-grow ${hideNavbar ? '' : 'pt-16'}`}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/analyze/:module" element={<AnalyzePage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/analyses" element={<MyAnalysesPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />
          <Route path="/cookies" element={<CookiePolicyPage />} />
        </Routes>
      </main>

      {!hideFooter && <Footer />}
    </div>
  );
}

export default App;