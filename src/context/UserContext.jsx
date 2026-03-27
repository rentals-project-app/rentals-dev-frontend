import React, { createContext, useContext, useState, useEffect } from 'react';
import config from '../config/config';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserPermissions = async (userId, token) => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/permissions/user/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        return data.list || [];
      }
      return [];
    } catch (error) {
      console.error('Error fetching user permissions:', error);
      return [];
    }
  };

  const fetchUserData = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      setCurrentUser(null);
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
        const fetchedPermissions = await fetchUserPermissions(data.user.id, token);
        setPermissions(fetchedPermissions);
        setCurrentUser(data.user);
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
        const fetchedPermissions = await fetchUserPermissions(data.user.id, data.token);
        setPermissions(fetchedPermissions);
        setCurrentUser(data.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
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
        const fetchedPermissions = await fetchUserPermissions(data.user.id, data.token);
        setPermissions(fetchedPermissions);
        setCurrentUser(data.user);
        return { success: true };
      }
      return { success: false, message: data.message || 'Google authentication failed' };
    } catch (error) {
      console.error('Google login error:', error);
      return { success: false, message: 'Server error during Google authentication' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setPermissions([]);
    window.location.href = '/login';
  };

  return (
    <UserContext.Provider value={{ currentUser, permissions, loading, login, googleLogin, logout, refreshUser: fetchUserData }}>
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
