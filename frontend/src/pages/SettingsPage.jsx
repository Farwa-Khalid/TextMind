import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  UserIcon, 
  EnvelopeIcon, 
  KeyIcon, 
  BellIcon,
  ShieldCheckIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const SettingsPage = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Profile form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Notification state
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [analysisReminders, setAnalysisReminders] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(false);
  const [isLoadingPreferences, setIsLoadingPreferences] = useState(true);

  // Load user data when component mounts
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Load notification preferences
  useEffect(() => {
    if (user) {
      fetchNotificationPreferences();
    }
  }, [user]);

  const fetchNotificationPreferences = async () => {
    setIsLoadingPreferences(true);
    try {
      const response = await api.get('/notification-preferences');
      const prefs = response.data;
      
      setEmailNotifications(prefs.email_notifications !== undefined ? prefs.email_notifications : true);
      setAnalysisReminders(prefs.analysis_reminders !== undefined ? prefs.analysis_reminders : true);
      setWeeklyReports(prefs.weekly_reports !== undefined ? prefs.weekly_reports : false);
      
    } catch (error) {
      console.error('Failed to load notification preferences:', error);
      setEmailNotifications(true);
      setAnalysisReminders(true);
      setWeeklyReports(false);
    } finally {
      setIsLoadingPreferences(false);
    }
  };

 


//  the delete account handler
const handleDeleteAccount = async () => {
  if (deleteConfirmation !== 'DELETE') return;
  
  setIsDeleting(true);
  setShowError('');
  
  try {
    await api.delete('/profile');
    
    // Logout user
    logout();
    navigate('/');
    
  } catch (error) {
    const message = error.response?.data?.detail || 'Failed to delete account';
    setShowError(message);
    setIsDeleting(false);
  }
};

  // ===== HANDLE PROFILE UPDATE =====
  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    setIsSaving(true);
    setShowError('');
    setShowSuccess(false);

    try {
      const response = await api.put('/profile', {
        name: name.trim(),
        email: email.trim()
      });

      // Update AuthContext
      updateUser(response.data);

      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);

    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to update profile';
      setShowError(message);
      console.error('Profile update error:', error.response?.data || error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // ===== HANDLE PASSWORD CHANGE =====
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setShowError('');
    setShowSuccess(false);
    
    if (newPassword !== confirmPassword) {
      setShowError('Passwords do not match');
      setIsSaving(false);
      return;
    }
    
    if (newPassword.length < 6) {
      setShowError('Password must be at least 6 characters');
      setIsSaving(false);
      return;
    }
    
    try {
      const response = await api.post('/change-password', {
        current_password: currentPassword,
        new_password: newPassword
      });
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
      
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to change password';
      setShowError(message);
    } finally {
      setIsSaving(false);
    }
  };

  // ===== HANDLE SAVE NOTIFICATIONS =====
  const handleSavePreferences = async () => {
    setIsSaving(true);
    setShowError('');
    setShowSuccess(false);

    try {
      const response = await api.put('/notification-preferences', {
        email_notifications: emailNotifications,
        analysis_reminders: analysisReminders,
        weekly_reports: weeklyReports
      });

      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);

    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to save preferences';
      setShowError(message);
      console.error('Error saving preferences:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // ===== HANDLE LOGOUT =====
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Loading state while fetching user
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500 font-medium">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50/20">

      {/* Navbar */}

      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 px-6 py-4 fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-gray-600 hover:text-primary-600 transition-colors p-2 rounded-lg hover:bg-gray-100">
              <ArrowLeftIcon className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center">
                <img 
    src="/src/assets/logo.png" 
    alt="TextMind Logo" 
    className="w-24 h-auto object-contain"
  />
              </div>
             <div>
    <h1 className="text-2xl font-extrabold text-primary-600">
      TextMind
    </h1>

    <p className="text-lg font-bold text-gray-500">
      Settings
    </p>
  </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition-all"
          >
            Logout
          </button>
        </div>
        
      </nav>
      

      {/* Main Content */}
      <div className="pt-32 max-w-4xl mx-auto px-6 py-8">
        {/* Success Message */}
        {showSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 text-green-700 animate-in fade-in slide-in-from-top-2">
            <CheckCircleIcon className="w-5 h-5" />
            <span>Changes saved successfully!</span>
          </div>
        )}
        
        {/* Error Message */}
        {showError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-600 animate-in fade-in slide-in-from-top-2">
            <ExclamationTriangleIcon className="w-5 h-5" />
            <span>{showError}</span>
          </div>
        )}
        {/* Page Heading */}
  <div className="mb-8">
    <h1 className="text-3xl font-bold text-gray-900">
      Settings
    </h1>

    <p className="mt-2 text-gray-500">
      Manage your account, security, and notification preferences.
    </p>
  </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'profile'
                ? 'bg-primary-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <UserIcon className="w-4 h-4" />
              Profile
            </span>
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'security'
                ? 'bg-primary-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <ShieldCheckIcon className="w-4 h-4" />
              Security
            </span>
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'notifications'
                ? 'bg-primary-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <BellIcon className="w-4 h-4" />
              Notifications
            </span>
          </button>
          <button
  onClick={() => setActiveTab('danger')}
  className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
    activeTab === 'danger'
      ? 'bg-red-600 text-white shadow-md'
      : 'text-gray-600 hover:bg-gray-50'
  }`}
>
  <span className="flex items-center justify-center gap-2">
    <ExclamationTriangleIcon className="w-4 h-4" />
    Danger
  </span>
</button>

        </div>

        {/* ===== PROFILE TAB ===== */}
        {activeTab === 'profile' && (

          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Profile Settings</h2>
              

            <form onSubmit={handleProfileUpdate} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                    placeholder="Enter your name"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <EnvelopeIcon className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
          
        )}

        {/* ===== SECURITY TAB ===== */}
        {activeTab === 'security' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Change Password</h2>
            <form onSubmit={handlePasswordChange} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Current Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyIcon className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                    placeholder="Enter current password"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">New Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyIcon className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                    placeholder="Enter new password (min 6 characters)"
                    required
                    minLength={6}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Minimum 6 characters</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm New Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyIcon className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`pl-10 w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none ${
                      confirmPassword && newPassword !== confirmPassword
                        ? 'border-red-500'
                        : 'border-gray-300'
                    }`}
                    placeholder="Confirm new password"
                    required
                  />
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
              >
                {isSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        )}

        {/* ===== NOTIFICATIONS TAB ===== */}
        {activeTab === 'notifications' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Notification Preferences</h2>
            
            {isLoadingPreferences ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {/* Email Notifications */}
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div>
                      <p className="font-semibold text-gray-900">Email Notifications</p>
                      <p className="text-sm text-gray-500">Receive analysis results via email</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEmailNotifications(!emailNotifications)}
                      className={`w-11 h-6 flex-shrink-0 rounded-full p-0.5 flex items-center transition-colors duration-200 ${
                        emailNotifications ? 'bg-primary-600 justify-end' : 'bg-gray-200 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 bg-white rounded-full shadow-sm border border-gray-300"></span>
                    </button>
                  </div>

                  {/* Analysis Reminders */}
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div>
                      <p className="font-semibold text-gray-900">Analysis Reminders</p>
                      <p className="text-sm text-gray-500">Get reminded to analyze your text</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAnalysisReminders(!analysisReminders)}
                      className={`w-11 h-6 flex-shrink-0 rounded-full p-0.5 flex items-center transition-colors duration-200 ${
                        analysisReminders ? 'bg-primary-600 justify-end' : 'bg-gray-200 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 bg-white rounded-full shadow-sm border border-gray-300"></span>
                    </button>
                  </div>

                  {/* Weekly Reports */}
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-semibold text-gray-900">Weekly Reports</p>
                      <p className="text-sm text-gray-500">Get a weekly summary of your analysis</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWeeklyReports(!weeklyReports)}
                      className={`w-11 h-6 flex-shrink-0 rounded-full p-0.5 flex items-center transition-colors duration-200 ${
                        weeklyReports ? 'bg-primary-600 justify-end' : 'bg-gray-200 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 bg-white rounded-full shadow-sm border border-gray-300"></span>
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSavePreferences}
                  disabled={isSaving}
                  className="w-full mt-6 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
                >
                  {isSaving ? 'Saving...' : 'Save Preferences'}
                </button>
              </>
            )}
          </div>

        )}

        {/* ===== DANGER TAB ===== */}
{activeTab === 'danger' && (
  <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-8">
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 bg-red-100 rounded-lg">
        <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
      </div>
      <h2 className="text-xl font-bold text-gray-900">Danger Zone</h2>
    </div>
    <p className="text-gray-600 mb-6">
      Permanently delete your account and all associated data. This action cannot be undone.
    </p>
    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
      <p className="text-red-600 font-semibold mb-2">⚠️ Warning</p>
      <p className="text-sm text-gray-600 mb-4">
        Deleting your account will remove all your data including:
      </p>
      <ul className="text-sm text-gray-600 list-disc list-inside space-y-1 mb-4">
        <li>Your profile information</li>
        <li>All prediction history</li>
        <li>Notification preferences</li>
      </ul>
      <button
        onClick={() => setShowDeleteModal(true)}
        className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
      >
        Delete Account
      </button>
    </div>
  </div>
)}

      </div>
      {/* Delete Confirmation Modal */}
{showDeleteModal && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-red-100 rounded-lg">
          <TrashIcon className="w-6 h-6 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Delete Account</h2>
      </div>
      
      <p className="text-gray-600 mb-4">
        This action cannot be undone. All your data will be permanently deleted.
      </p>
      
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
        <p className="text-sm text-red-600 font-medium">
          Please type <span className="font-bold">DELETE</span> to confirm.
        </p>
      </div>
      
      <input
        type="text"
        value={deleteConfirmation}
        onChange={(e) => setDeleteConfirmation(e.target.value)}
        placeholder="Type DELETE here"
        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none mb-4"
        autoFocus
      />
      
      <div className="flex gap-3">
        <button
          onClick={() => {
            setShowDeleteModal(false);
            setDeleteConfirmation('');
          }}
          className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-all"
        >
          Cancel
        </button>
        <button
          onClick={handleDeleteAccount}
          disabled={deleteConfirmation !== 'DELETE' || isDeleting}
          className={`flex-1 py-2.5 font-medium rounded-lg transition-all ${
            deleteConfirmation === 'DELETE' && !isDeleting
              ? 'bg-red-600 hover:bg-red-700 text-white shadow-md'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isDeleting ? 'Deleting...' : 'Delete Account'}
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default SettingsPage;