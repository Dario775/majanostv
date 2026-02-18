import { useState, useEffect, useCallback } from 'react';

const FAVORITES_KEY = 'vitile_favorites';
const HISTORY_KEY = 'vitile_history';
const MAX_HISTORY = 10;

interface HistoryItem {
  channelId: string;
  channelName: string;
  timestamp: number;
  duration: number; // en segundos
}

export function useFavoritesAndHistory() {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar favoritos e historial del localStorage
  useEffect(() => {
    try {
      const storedFavorites = localStorage.getItem(FAVORITES_KEY);
      if (storedFavorites) {
        setFavorites(new Set(JSON.parse(storedFavorites)));
      }

      const storedHistory = localStorage.getItem(HISTORY_KEY);
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error('Error al cargar favoritos/historial:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Guardar favoritos en localStorage
  const saveFavorites = useCallback((newFavorites: Set<string>) => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(newFavorites)));
      setFavorites(newFavorites);
    } catch (error) {
      console.error('Error al guardar favoritos:', error);
    }
  }, []);

  // Guardar historial en localStorage
  const saveHistory = useCallback((newHistory: HistoryItem[]) => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      setHistory(newHistory);
    } catch (error) {
      console.error('Error al guardar historial:', error);
    }
  }, []);

  // Agregar/quitar favorito
  const toggleFavorite = useCallback(
    (channelId: string) => {
      const newFavorites = new Set(favorites);
      if (newFavorites.has(channelId)) {
        newFavorites.delete(channelId);
      } else {
        newFavorites.add(channelId);
      }
      saveFavorites(newFavorites);
    },
    [favorites, saveFavorites]
  );

  // Agregar a historial
  const addToHistory = useCallback(
    (channelId: string, channelName: string, duration: number = 0) => {
      const newHistory = history.filter(item => item.channelId !== channelId);
      newHistory.unshift({
        channelId,
        channelName,
        timestamp: Date.now(),
        duration,
      });

      // Mantener solo los últimos MAX_HISTORY elementos
      if (newHistory.length > MAX_HISTORY) {
        newHistory.pop();
      }

      saveHistory(newHistory);
    },
    [history, saveHistory]
  );

  // Limpiar historial
  const clearHistory = useCallback(() => {
    saveHistory([]);
  }, [saveHistory]);

  // Obtener últimos canales vistos
  const getRecentChannels = useCallback(() => {
    return history.slice(0, 5).map(item => item.channelId);
  }, [history]);

  // Verificar si un canal es favorito
  const isFavorite = useCallback(
    (channelId: string) => favorites.has(channelId),
    [favorites]
  );

  return {
    favorites,
    history,
    loading,
    toggleFavorite,
    addToHistory,
    clearHistory,
    getRecentChannels,
    isFavorite,
  };
}
