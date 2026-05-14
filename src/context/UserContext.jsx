import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      setCurrentUser(null);
      setPermissions([]);
      return;
    }

    try {
      setLoading(true);
      const res = await api.get('/auth/me');
      
      if (res.status === 200) {
        setCurrentUser(res.data.user);
        setPermissions(res.data.permissions || []);
      }
    } catch (error) {
      console.error('Error fetching current user:', error);
      setCurrentUser(null);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // Inactivity Auto-Logout (30 minutes)
  useEffect(() => {
    if (!currentUser) return;

    let timeoutId;
    const INACTIVITY_TIME = 30 * 60 * 1000; // 30 minutes

    const handleActivity = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        console.log('Inactivity detected. Logging out...');
        logout();
      }, INACTIVITY_TIME);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => window.addEventListener(event, handleActivity));

    // Initialize timer
    handleActivity();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach(event => window.removeEventListener(event, handleActivity));
    };
  }, [currentUser]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      
      if (res.status === 200 && res.data.token) {
        localStorage.setItem('token', res.data.token);
        setCurrentUser(res.data.user);
        setPermissions(res.data.permissions || []);
        return { success: true, user: res.data.user };
      }
      return { success: false };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const googleLogin = async (credential) => {
    try {
      const res = await api.post('/auth/google', { credential });
      
      if (res.status === 200 && res.data.token) {
        localStorage.setItem('token', res.data.token);
        setCurrentUser(res.data.user);
        setPermissions(res.data.permissions || []);
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data?.message || 'Google authentication failed' };
    } catch (error) {
      console.error('Google login error:', error);
      return { success: false, message: 'Server error during Google authentication' };
    }
  };

  const hasPermission = (permissionName) => {
    if (!currentUser) return false;
    // Admin bypass
    if (currentUser.roles?.some(r => r.toLowerCase() === 'admin')) return true;
    return permissions.some(p => p.name === permissionName);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // Ignore errors, proceed with logout
    }
    localStorage.removeItem('token');
    setCurrentUser(null);
    setPermissions([]);
    window.location.href = '/login';
  };

  return (
    <UserContext.Provider value={{ currentUser, permissions, loading, login, googleLogin, logout, hasPermission, refreshUser: fetchUserData }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
