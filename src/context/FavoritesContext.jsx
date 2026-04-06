import React, { createContext, useContext, useState, useEffect } from 'react';
import config from '../config/config';
import { useUser } from './UserContext';
import { useNotification } from './NotificationContext';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const { currentUser } = useUser();
  const { notify } = useNotification();

  const fetchFavorites = async () => {
    if (!currentUser) {
      setFavorites([]);
      setFavoriteIds(new Set());
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/favorites`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setFavorites(data);
        setFavoriteIds(new Set(data.map(room => room.id)));
      }
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [currentUser]);

  const toggleFavorite = async (roomId) => {
    if (!currentUser) {
      notify('Please login to favorite rooms', 'warning');
      return;
    }

    try {
      const res = await fetch(`${config.API_BASE_URL}/favorites/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ roomId })
      });

      if (res.ok) {
        const data = await res.json();
        const newIds = new Set(favoriteIds);
        if (data.isFavorite) {
          newIds.add(roomId);
          notify('Added to favorites', 'success');
        } else {
          newIds.delete(roomId);
          notify('Removed from favorites', 'info');
        }
        setFavoriteIds(newIds);
        // Refresh full list if necessary (or just update local state if we want to be more efficient)
        fetchFavorites(); 
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      notify('Failed to update favorites', 'error');
    }
  };

  const isFavorite = (roomId) => favoriteIds.has(Number(roomId));

  return (
    <FavoritesContext.Provider value={{ favorites, loading, toggleFavorite, isFavorite, refreshFavorites: fetchFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
