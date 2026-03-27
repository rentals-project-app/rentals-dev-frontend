import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import config from '../config/config';
import { useUser } from './UserContext';
import { useToast } from './ToastContext';

const NotificationContext = createContext();

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const { currentUser } = useUser();
    const { showToast } = useToast();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    // Use a ref so fetchNotifications can compare against previous list
    // without needing `notifications` in its dependency array (which caused infinite loops)
    const notificationsRef = useRef([]);

    const fetchNotifications = useCallback(async () => {
        if (!currentUser) return;
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            const res = await fetch(`${config.API_BASE_URL}/notifications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const list = data.list || [];
                
                // Show toast for new unread notifications (compare against ref, not state)
                const prev = notificationsRef.current;
                if (prev.length > 0) {
                  const newOnes = list.filter(n => !prev.find(p => p.id === n.id));
                  newOnes.forEach(n => {
                      if (!n.is_read && n.actor_id !== currentUser.id) {
                        showToast(`${n.title}: ${n.message}`, n.type || 'info', 5000);
                      }
                  });
                }

                notificationsRef.current = list;
                setNotifications(list);
                setUnreadCount(list.filter(n => !n.is_read).length);
            }
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    }, [currentUser, showToast]); // `notifications` removed — using ref instead

    // Initial fetch and polling every 30 seconds
    useEffect(() => {
        if (currentUser) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000); // 30s polling
            return () => clearInterval(interval);
        } else {
            setNotifications([]);
            setUnreadCount(0);
        }
    }, [currentUser, fetchNotifications]);

    const markAsRead = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${config.API_BASE_URL}/notifications/${id}/read`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
        } catch (error) {
            console.error("Failed to mark as read:", error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${config.API_BASE_URL}/notifications/read-all`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
                setUnreadCount(0);
            }
        } catch (error) {
            console.error("Failed to mark all as read:", error);
        }
    };

    const clearNotifications = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${config.API_BASE_URL}/notifications`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setNotifications([]);
                setUnreadCount(0);
            }
        } catch (error) {
            console.error("Failed to clear notifications:", error);
        }
    };

    const notify = useCallback((message, type = 'info', duration = 5000) => {
        showToast(message, type, duration);
    }, [showToast]);

    return (
        <NotificationContext.Provider value={{ 
            notifications, unreadCount, 
            markAsRead, markAllAsRead, clearNotifications,
            fetchNotifications, notify 
        }}>
            {children}
        </NotificationContext.Provider>
    );
};
