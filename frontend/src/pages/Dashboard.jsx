import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion } from 'framer-motion'; // <--- Naya Import
import {
  HomeIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [predictions, setPredictions] = useState([]);
  const [predictionsLoading, setPredictionsLoading] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Fetch prediction history
  useEffect(() => {
    if (!user) return;

    const fetchPredictions = async () => {
      try {
        const res = await api.get('/predictions');
        setPredictions(res.data || []);
      } catch (err) {
        console.error('Failed to load predictions:', err);
      } finally {
        setPredictionsLoading(false);
      }
    };

    fetchPredictions();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = () => {
    if (!user) return 'U';
    return user.name ? user.name.charAt(0).toUpperCase() : 'U';
  };

  // Active link based on URL, not state
  const isActive = (path) => location.pathname === path;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  const getModuleColor = (module) => {
    const colors = {
      emotion: 'bg-red-100 text-red-700',
      sentiment: 'bg-blue-100 text-blue-700',
      toxicity: 'bg-purple-100 text-purple-700',
      neuroticism: 'bg-primary-100 text-primary-700'
    };
    return colors[module] || 'bg-gray-100 text-gray-700';
  };

  // NAYA FUNCTION: Module ke hisaab se Level ka color
  const getLevelColor = (module, level) => {
    // Agar Toxicity hai, toh High matlab khatra (Red)
    if (module === 'toxicity') {
      if (level === 'High') return 'bg-red-100 text-red-700';
      if (level === 'Moderate') return 'bg-yellow-100 text-yellow-700';
      return 'bg-green-100 text-green-700'; // Low toxicity achi baat hai
    }
    
    // Baqi modules (Emotion/Sentiment) ke liye High matlab intense/positive (Blue)
    if (level === 'High') return 'bg-blue-100 text-blue-700';
    if (level === 'Moderate') return 'bg-yellow-100 text-yellow-700';
    return 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="flex min-h-[80vh] bg-gray-50">

      {/* ===== SIDEBAR ===== */}
      <div className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col fixed top-0 bottom-0">
        {/* Logo */}
        <div className="flex items-center gap-2 px-2 py-4 mb-6">
          <span className="text-xl font-bold text-primary-600">TextMind</span>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 flex-1">
          <Link
            to="/dashboard"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive('/dashboard')
                ? 'bg-primary-50 text-primary-600 font-medium'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <HomeIcon className="w-5 h-5" />
            Dashboard
          </Link>

          <Link
            to="/analyses"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive('/analyses')
                ? 'bg-primary-50 text-primary-600 font-medium'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <DocumentTextIcon className="w-5 h-5" />
            My Analyses
          </Link>

          <Link
            to="/insights"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive('/insights')
                ? 'bg-primary-50 text-primary-600 font-medium'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <ChartBarIcon className="w-5 h-5" />
            Insights
          </Link>

          <Link
            to="/settings"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive('/settings')
                ? 'bg-primary-50 text-primary-600 font-medium'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Cog6ToothIcon className="w-5 h-5" />
            Settings
          </Link>
        </nav>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition-all mt-auto"
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5" />
          Logout
        </button>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="ml-64 flex-1 p-8 pt-4">

        {/* Top Bar */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500 text-sm">
              Welcome back, <span className="font-semibold text-gray-700">{user.name}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
              {getInitials()}
            </div>
          </div>
        </div>

        {/* ===== MODULE CARDS (4) ===== */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Emotion Analysis */}
          <Link
            to="/analyze/emotion"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-xl transition-all duration-300 hover:border-primary-200 hover:scale-105 text-center" // <-- Yahan hover:scale-105 add kiya
          >
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-red-200 transition-colors">
              <span className="text-4xl">😊</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Emotion</h3>
            <p className="text-sm text-gray-500 mt-1">Analyze emotional patterns</p>
            <span className="mt-4 inline-block text-sm text-primary-600 font-medium group-hover:underline">
              Start Analysis →
            </span>
          </Link>

          {/* Sentiment Analysis */}
          <Link
            to="/analyze/sentiment"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-xl transition-all duration-300 hover:border-primary-200 hover:scale-105 text-center" // <-- Yahan hover:scale-105 add kiya
          >
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
              <span className="text-4xl">👍</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Sentiment</h3>
            <p className="text-sm text-gray-500 mt-1">Measure positive/negative tone</p>
            <span className="mt-4 inline-block text-sm text-primary-600 font-medium group-hover:underline">
              Start Analysis →
            </span>
          </Link>

          {/* Toxicity Analysis */}
          <Link
            to="/analyze/toxicity"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-xl transition-all duration-300 hover:border-primary-200 hover:scale-105 text-center" // <-- Yahan hover:scale-105 add kiya
          >
            <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-200 transition-colors">
              <span className="text-4xl">⚠️</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Toxicity</h3>
            <p className="text-sm text-gray-500 mt-1">Detect harmful language</p>
            <span className="mt-4 inline-block text-sm text-primary-600 font-medium group-hover:underline">
              Start Analysis →
            </span>
          </Link>

          {/* Neuroticism Analysis */}
          <Link
            to="/analyze/neuroticism"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-xl transition-all duration-300 hover:border-primary-200 hover:scale-105 text-center" // <-- Yahan hover:scale-105 add kiya
          >
            <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-200 transition-colors">
              <span className="text-4xl">🧠</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Neuroticism</h3>
            <p className="text-sm text-gray-500 mt-1">Analyze personality trait</p>
            <span className="mt-4 inline-block text-sm text-primary-600 font-medium group-hover:underline">
              Start Analysis →
            </span>
          </Link>
        </div>

        {/* ===== HISTORY SECTION ===== */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Prediction History</h2>
            <div className="flex gap-2">
              
            </div>
          </div>

          {/* Table Headers (Updated to 5 columns) */}
          <div className="grid grid-cols-5 gap-4 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 pb-2">
            <span>Date</span>
            <span>Module</span>
            <span>Text Preview</span>
            <span>Score</span>
            <span>Level</span>
          </div>

          {/* Loading */}
          {predictionsLoading ? (
            <div className="py-12 text-center">
              <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Loading history...</p>
            </div>
          ) : predictions.length === 0 ? (
            /* Empty State */
            <div className="py-12 text-center">
              <DocumentTextIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No predictions yet</p>
              <p className="text-sm text-gray-400">
                Select a module above to start your first analysis
              </p>
            </div>
          ) : (
            /* Rows (Updated to 5 columns and animated) */
            <div className="divide-y divide-gray-100">
              {predictions.map((pred, index) => (
                <motion.div
                  key={pred.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="grid grid-cols-5 gap-4 py-3 items-center text-sm hover:bg-gray-50 transition-colors px-2 rounded-lg"
                >
                  <span className="text-gray-500">
                    {new Date(pred.created_at).toLocaleDateString()}
                  </span>

                  {/* NEW MODULE BADGE */}
                  <span>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getModuleColor(pred.module)}`}>
                      {pred.module}
                    </span>
                  </span>

                  <span className="text-gray-700 truncate pr-2" title={pred.text}>
                    {pred.text.length > 60 ? pred.text.slice(0, 60) + '…' : pred.text}
                  </span>
                  <span className="font-semibold text-gray-900">{pred.score}%</span>
                  <span>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${getLevelColor(pred.module, pred.level)}`}
                    >
                      {pred.level}
                    </span>
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;