import { useState, useEffect } from 'react';
import { VODItem } from './useVODContent';

const STORAGE_KEY = 'vitile_custom_vod';

export function useCustomVOD() {
  const [customVOD, setCustomVOD] = useState<VODItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar contenido VOD personalizado del localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setCustomVOD(parsed);
      }
    } catch (error) {
      console.error('Error al cargar contenido VOD personalizado:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Guardar contenido VOD en localStorage
  const saveVOD = (items: VODItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setCustomVOD(items);
    } catch (error) {
      console.error('Error al guardar contenido VOD:', error);
    }
  };

  // Agregar un item VOD personalizado
  const addVODItem = (item: Omit<VODItem, 'id'>) => {
    const newItem: VODItem = {
      ...item,
      id: `vod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    const updated = [...customVOD, newItem];
    saveVOD(updated);
    return newItem;
  };

  // Agregar múltiples items VOD desde una lista M3U
  const addVODFromM3U = (m3uContent: string, defaultType: 'movie' | 'series' = 'movie') => {
    const lines = m3uContent.split('\n');
    const newItems: VODItem[] = [];
    let currentItem: Partial<VODItem> | null = null;

    for (const line of lines) {
      const trimmed = line.trim();

      if (!trimmed || (trimmed.startsWith('#') && !trimmed.startsWith('#EXTINF'))) {
        continue;
      }

      if (trimmed.startsWith('#EXTINF')) {
        if (currentItem && currentItem.urls && currentItem.urls.length > 0) {
          newItems.push({
            id: `vod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: currentItem.name || 'Sin título',
            urls: currentItem.urls,
            category: currentItem.category || 'VOD',
            type: currentItem.type || defaultType,
            year: currentItem.year,
            genre: currentItem.genre,
            description: currentItem.description,
            duration: currentItem.duration,
            currentUrlIndex: 0,
          });
        }

        const match = trimmed.match(/,(.+)$/);
        const name = match ? match[1].trim() : 'Sin título';

        const groupMatch = trimmed.match(/group-title="([^"]+)"/);
        const category = groupMatch ? groupMatch[1] : undefined;

        // Intentar extraer año del nombre
        const yearMatch = name.match(/\((\d{4})\)/);
        const year = yearMatch ? parseInt(yearMatch[1]) : undefined;

        currentItem = {
          name,
          category,
          type: defaultType,
          year,
          urls: [],
        };
      } else if (trimmed && !trimmed.startsWith('#') && currentItem) {
        if (!currentItem.urls) {
          currentItem.urls = [];
        }
        currentItem.urls.push(trimmed);
      }
    }

    if (currentItem && currentItem.urls && currentItem.urls.length > 0) {
      newItems.push({
        id: `vod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: currentItem.name || 'Sin título',
        urls: currentItem.urls,
        category: currentItem.category || 'VOD',
        type: currentItem.type || defaultType,
        year: currentItem.year,
        genre: currentItem.genre,
        description: currentItem.description,
        duration: currentItem.duration,
        currentUrlIndex: 0,
      });
    }

    const updated = [...customVOD, ...newItems];
    saveVOD(updated);
    return newItems;
  };

  // Agregar un item VOD individual con URL
  const addVODWithUrl = (
    name: string,
    url: string,
    type: 'movie' | 'series',
    options?: {
      year?: number;
      genre?: string;
      description?: string;
      duration?: string;
      category?: string;
    }
  ) => {
    return addVODItem({
      name,
      urls: [url],
      type,
      category: options?.category || 'VOD',
      year: options?.year,
      genre: options?.genre,
      description: options?.description,
      duration: options?.duration,
      currentUrlIndex: 0,
    });
  };

  // Eliminar un item VOD personalizado
  const removeVODItem = (itemId: string) => {
    const updated = customVOD.filter(item => item.id !== itemId);
    saveVOD(updated);
  };

  // Actualizar un item VOD
  const updateVODItem = (itemId: string, updates: Partial<VODItem>) => {
    const updated = customVOD.map(item =>
      item.id === itemId ? { ...item, ...updates } : item
    );
    saveVOD(updated);
  };

  return {
    customVOD,
    loading,
    addVODItem,
    addVODFromM3U,
    addVODWithUrl,
    removeVODItem,
    updateVODItem,
  };
}
