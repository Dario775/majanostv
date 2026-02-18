import { useState, useEffect } from 'react';
import { Channel } from '@/lib/types';

const STORAGE_KEY = 'vitile_custom_channels';

export function useCustomChannels() {
  const [customChannels, setCustomChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar canales personalizados del localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setCustomChannels(parsed);
      }
    } catch (error) {
      console.error('Error al cargar canales personalizados:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Guardar canales en localStorage
  const saveChannels = (channels: Channel[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(channels));
      setCustomChannels(channels);
    } catch (error) {
      console.error('Error al guardar canales:', error);
    }
  };

  // Agregar un canal personalizado
  const addChannel = (channel: Omit<Channel, 'id'>) => {
    const newChannel: Channel = {
      ...channel,
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    const updated = [...customChannels, newChannel];
    saveChannels(updated);
    return newChannel;
  };

  // Agregar múltiples canales desde una lista M3U
  const addChannelsFromM3U = (m3uContent: string) => {
    const lines = m3uContent.split('\n');
    const newChannels: Channel[] = [];
    let currentChannel: Partial<Channel> | null = null;

    for (const line of lines) {
      const trimmed = line.trim();

      if (!trimmed || (trimmed.startsWith('#') && !trimmed.startsWith('#EXTINF'))) {
        continue;
      }

      if (trimmed.startsWith('#EXTINF')) {
        if (currentChannel && currentChannel.urls && currentChannel.urls.length > 0) {
          newChannels.push({
            id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: currentChannel.name || 'Sin nombre',
            urls: currentChannel.urls,
            category: currentChannel.category,
            currentUrlIndex: 0,
          });
        }

        const match = trimmed.match(/,(.+)$/);
        const name = match ? match[1].trim() : 'Sin nombre';

        const groupMatch = trimmed.match(/group-title="([^"]+)"/);
        const category = groupMatch ? groupMatch[1] : undefined;

        currentChannel = {
          name,
          category,
          urls: [],
        };
      } else if (trimmed && !trimmed.startsWith('#') && currentChannel) {
        if (!currentChannel.urls) {
          currentChannel.urls = [];
        }
        currentChannel.urls.push(trimmed);
      }
    }

    if (currentChannel && currentChannel.urls && currentChannel.urls.length > 0) {
      newChannels.push({
        id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: currentChannel.name || 'Sin nombre',
        urls: currentChannel.urls,
        category: currentChannel.category,
        currentUrlIndex: 0,
      });
    }

    const updated = [...customChannels, ...newChannels];
    saveChannels(updated);
    return newChannels;
  };

  // Agregar un canal individual con URL
  const addChannelWithUrl = (name: string, url: string, category?: string) => {
    return addChannel({
      name,
      urls: [url],
      category,
      currentUrlIndex: 0,
    });
  };

  // Eliminar un canal personalizado
  const removeChannel = (channelId: string) => {
    const updated = customChannels.filter(ch => ch.id !== channelId);
    saveChannels(updated);
  };

  // Actualizar un canal
  const updateChannel = (channelId: string, updates: Partial<Channel>) => {
    const updated = customChannels.map(ch =>
      ch.id === channelId ? { ...ch, ...updates } : ch
    );
    saveChannels(updated);
  };

  return {
    customChannels,
    loading,
    addChannel,
    addChannelsFromM3U,
    addChannelWithUrl,
    removeChannel,
    updateChannel,
  };
}
