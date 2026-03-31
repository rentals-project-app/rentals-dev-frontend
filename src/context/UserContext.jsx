import React, { createContext, useContext, useState, useEffect } from 'react';
import config from '../config/config';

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
      const res = await fetch(`${config.API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setPermissions(data.permissions || []);
      } else {
        localStorage.removeItem('token');
        setCurrentUser(null);
        setPermissions([]);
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

  const login = async (email, password) => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);
        setCurrentUser(data.user);
        setPermissions(data.permissions || []);
        return { success: true, user: data.user };
      }
      return { success: false };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false };
    }
  };

  const googleLogin = async (credential) => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      });
      
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);
        setCurrentUser(data.user);
        setPermissions(data.permissions || []);
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message || 'Google authentication failed' };
    } catch (error) {
      console.error('Google login error:', error);
      return { success: false, message: 'Server error during Google authentication' };
    }
  };

  const hasPermission = (permissionName) => {
    if (!currentUser) return false;
    return permissions.some(p => p.name === permissionName);
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await fetch(`${config.API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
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
