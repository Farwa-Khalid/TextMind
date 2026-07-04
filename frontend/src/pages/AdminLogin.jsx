import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EnvelopeIcon, KeyIcon } from '@heroicons/react/24/outline';
import adminIllustration from '../assets/admin-login.svg'; // ← Your new SVG

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('adminToken', data.access_token);
        navigate('/admin/dashboard');
      } else {
        setError(data.detail || 'Invalid admin credentials');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 bg-gradient-to-br from-primary-50 via-white to-secondary-50/30">
      <div className="max-w-5xl w-full flex flex-col md:flex-row bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        
        {/* ===== LEFT CONTAINER: ADMIN ILLUSTRATION ===== */}

        <div className="md:w-2/5 bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 p-8 md:p-12 flex flex-col justify-center items-center min-h-[300px] md:min-h-[500px]">
          <div className="w-full max-w-sm">
            <img 
              src={adminIllustration}
              alt="Admin Login illustration" 
              className="w-full h-auto object-contain"
            />
          </div>
          
          <div className="text-center mt-4">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 justify-center">
                             Admin Access
            </h2>
            
          </div>
          
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-primary-200/80 text-xs">
            <span className="flex items-center gap-1">
                        🔒 Secure</span>
            <span className="w-px h-4 bg-primary-400/30"></span>
            <span className="flex items-center gap-1">
                        🛡️ Protected</span>
            <span className="w-px h-4 bg-primary-400/30"></span>
            <span className="flex items-center gap-1">
                        ⚡ Restricted</span>
          </div>
        </div>

        {/* ===== RIGHT CONTAINER: ADMIN LOGIN FORM ===== */}
        
        <div className="md:w-3/5 p-8 md:p-12 flex items-center">
          <div className="w-full max-w-md mx-auto">
            <div className="text-center mb-8">
              
              <h1 className="text-2xl font-bold text-gray-900">
                           Welcome Back, Admin</h1>
              <p className="text-gray-500 text-sm mt-1">
                          Enter your credentials to access the dashboard</p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email Address
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                    placeholder="admin@neuropredict.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                   Password
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                    placeholder="Enter your admin password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>👑</span>
                              Login as Admin
                  </>
                )}
              </button>
            </form>

            
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;