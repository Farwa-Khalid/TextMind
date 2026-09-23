import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load logged-in user's profile when app starts
  useEffect(() => {
    const token = localStorage.getItem('token');

    if (token) {
      api.get('/profile')
        .then(response => {
          setUser(response.data);
        })
        .catch(() => {
          localStorage.removeItem('token');
          setUser(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  // Login
  const login = async (email, password) => {
    const response = await api.post('/login', {
      email,
      password
    });

    const { access_token } = response.data;

    localStorage.setItem('token', access_token);

    const profileResponse = await api.get('/profile');

    setUser(profileResponse.data);

    return profileResponse.data;
  };

  // Signup
  const signup = async (userData) => {
    await api.post('/signup', userData);

    const loginResponse = await api.post('/login', {
      email: userData.email,
      password: userData.password,
    });

    const { access_token } = loginResponse.data;

    localStorage.setItem('token', access_token);

    const profileResponse = await api.get('/profile');

    setUser(profileResponse.data);

    return profileResponse.data;
  };

  // ✅ NEW: Google login
  const googleLogin = async (credential) => {
    const response = await api.post('/auth/google', { credential });
    const { access_token } = response.data;

    localStorage.setItem('token', access_token);

    const profileResponse = await api.get('/profile');
    setUser(profileResponse.data);
    return profileResponse.data;
  };

  // Update user information in AuthContext
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
  value={{
    user,
    loading,
    login,
    signup,
    googleLogin,
    logout,
    updateUser
  }}
>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);