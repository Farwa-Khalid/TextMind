import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  HomeIcon, 
  ChartBarIcon, 
  Cog6ToothIcon, 
  ArrowRightOnRectangleIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // If no user, redirect to login
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get user initials for avatar
  const getInitials = () => {
    if (!user) return 'U';
    return user.name ? user.name.charAt(0).toUpperCase() : 'U';
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500">
                           Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[80vh] bg-gray-50">

      {/* ===== SIDEBAR ===== */}
      
      <div className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col fixed top-16 bottom-0">
        {/* Logo */}
        <div className="flex items-center gap-2 px-2 py-4 mb-6">
          <span className="text-xl font-bold text-primary-600">
                                   TextMind</span>
        </div>

        {/* Navigation */}

        <nav className="space-y-1 flex-1">
          <Link
            to="/dashboard"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'dashboard'
                ? 'bg-primary-50 text-primary-600 font-medium'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            onClick={() => setActiveTab('dashboard')}
          >
            <HomeIcon className="w-5 h-5" />
                                Dashboard
          </Link>
          
          <Link
  to="/analyses"
  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
    activeTab === 'analyses'
      ? 'bg-primary-50 text-primary-600 font-medium'
      : 'text-gray-600 hover:bg-gray-50'
  }`}
  onClick={() => setActiveTab('analyses')}
>
  <DocumentTextIcon className="w-5 h-5" />
  My Analyses
</Link>
          
         <Link
  to="/insights"
  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
    activeTab === 'insights'
      ? 'bg-primary-50 text-primary-600 font-medium'
      : 'text-gray-600 hover:bg-gray-50'
  }`}
  onClick={() => setActiveTab('insights')}
>
  <ChartBarIcon className="w-5 h-5" />
  Insights
</Link>
          
          <Link
  to="/settings"
  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
    activeTab === 'settings'
      ? 'bg-primary-50 text-primary-600 font-medium'
      : 'text-gray-600 hover:bg-gray-50'
  }`}
  onClick={() => setActiveTab('settings')}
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
            <h1 className="text-2xl font-bold text-gray-900">
                                              Dashboard</h1>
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
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-lg transition-all hover:border-primary-200 text-center"
          >
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-red-200 transition-colors">
              <span className="text-4xl">😊</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
                                         Emotion</h3>
            <p className="text-sm text-gray-500 mt-1">
                                     Analyze emotional patterns</p>
            <span className="mt-4 inline-block text-sm text-primary-600 font-medium group-hover:underline">
                                        Start Analysis →
            </span>
          </Link>

          {/* Sentiment Analysis */}

          <Link
            to="/analyze/sentiment"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-lg transition-all hover:border-primary-200 text-center"
          >
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
              <span className="text-4xl">👍</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
                                                    Sentiment</h3>
            <p className="text-sm text-gray-500 mt-1">
                                           Measure positive/negative tone</p>
            <span className="mt-4 inline-block text-sm text-primary-600 font-medium group-hover:underline">
                                               Start Analysis →
            </span>
          </Link>

          {/* Toxicity Analysis */}

          <Link
            to="/analyze/toxicity"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-lg transition-all hover:border-primary-200 text-center"
          >
            <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-200 transition-colors">
              <span className="text-4xl">⚠️</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
                                         Toxicity</h3>
            <p className="text-sm text-gray-500 mt-1">
                                      Detect harmful language</p>
            <span className="mt-4 inline-block text-sm text-primary-600 font-medium group-hover:underline">
                                         Start Analysis →
            </span>
          </Link>

          {/* Neuroticism Analysis */}

          <Link
            to="/analyze/neuroticism"
            className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-lg transition-all hover:border-primary-200 text-center"
          >
            <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-200 transition-colors">
              <span className="text-4xl">🧠</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
                                              Neuroticism</h3>
            <p className="text-sm text-gray-500 mt-1">
                                         Analyze personality trait</p>
            <span className="mt-4 inline-block text-sm text-primary-600 font-medium group-hover:underline">
                                          Start Analysis →
            </span>
          </Link>
        </div>

        {/* ===== HISTORY SECTION ===== */}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
                                            Prediction History</h2>
            <div className="flex gap-2">
              <button className="px-3 py-1 text-sm bg-primary-50 text-primary-600 rounded-lg font-medium">
                                                    Recent
              </button>
              <button className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700 rounded-lg">
                                                     All Time
              </button>
            </div>
          </div>
          
          {/* Table Headers */}

          <div className="grid grid-cols-4 gap-4 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 pb-2">
            <span>
                         Date</span>
            <span>
                        Text Preview</span>
            <span>
                         Score</span>
            <span>
                        Actions</span>
          </div>
          
          {/* Empty State */}

          <div className="py-12 text-center">
            <DocumentTextIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">
                                    No predictions yet</p>
            <p className="text-sm text-gray-400">
                             Select a module above to start your first analysis</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;