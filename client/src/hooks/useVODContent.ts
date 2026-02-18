import { useState, useEffect } from 'react';
import { Channel, VODItem } from '@/lib/types';

export function useVODContent() {
  const [vodContent, setVodContent] = useState<VODItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // URLs de fuentes VOD funcionales
  const VOD_SOURCES = [
    {
      name: 'Pluto TV Movies & Series (ES)',
      url: 'https://raw.githubusercontent.com/HelmerLuzo/PlutoTV_HL/main/vod/m3u/PlutoTV_vod_ES.m3u',
      defaultType: 'movie' as const,
    },
    {
      name: 'IPTV-Org Cinema',
      url: 'https://iptv-org.github.io/iptv/categories/cinema.m3u',
      defaultType: 'movie' as const,
    },
    {
      name: 'Free TV Global',
      url: 'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8',
      defaultType: 'movie' as const,
    },
    {
      name: 'Samsung TV Plus VOD',
      url: 'https://raw.githubusercontent.com/Lucky-S/Samsung-TV-Plus-M3U/main/SamsungTVPlus_all_countries.m3u',
      defaultType: 'movie' as const,
    },
    {
      name: 'Documentales & Cultura',
      url: 'https://iptv-org.github.io/iptv/categories/documentary.m3u',
      defaultType: 'movie' as const,
    },
    {
      name: 'Kids & Animation',
      url: 'https://iptv-org.github.io/iptv/categories/animation.m3u',
      defaultType: 'movie' as const,
    }
  ];

  const parseM3UVOD = (content: string, defaultType: 'movie' | 'series'): VODItem[] => {
    const lines = content.split('\n');
    const items: VODItem[] = [];
    let currentItem: Partial<VODItem> | null = null;

    for (const line of lines) {
      const trimmed = line.trim();

      if (!trimmed || (trimmed.startsWith('#') && !trimmed.startsWith('#EXTINF'))) {
        continue;
      }

      if (trimmed.startsWith('#EXTINF')) {
        // Guardar el item anterior si existe
        if (currentItem && currentItem.urls && currentItem.urls.length > 0) {
          items.push(currentItem as VODItem);
        }

        // Parsear metadatos de #EXTINF
        const logoMatch = trimmed.match(/tvg-logo="([^"]+)"/);
        const poster = logoMatch ? logoMatch[1] : undefined;

        const groupMatch = trimmed.match(/group-title="([^"]+)"/);
        const category = groupMatch ? groupMatch[1] : undefined;

        const nameMatch = trimmed.match(/,(.+)$/);
        const name = nameMatch ? nameMatch[1].trim() : 'Sin nombre';

        // Detectar si es serie basado en la categoría
        let type = defaultType;
        if (category?.toLowerCase().includes('serie') || category?.toLowerCase().includes('temporada')) {
          type = 'series';
        }

        currentItem = {
          id: `vod-${items.length}-${name.replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').toLowerCase()}`,
          name,
          poster,
          category,
          urls: [],
          type,
          genre: category,
          currentUrlIndex: 0,
        };
      } else if (trimmed && !trimmed.startsWith('#') && currentItem) {
        if (!currentItem.urls) {
          currentItem.urls = [];
        }
        currentItem.urls.push(trimmed);
      }
    }

    // Añadir el último item
    if (currentItem && currentItem.urls && currentItem.urls.length > 0) {
      items.push(currentItem as VODItem);
    }

    return items;
  };

  const loadVODContent = async () => {
    setLoading(true);
    setError(null);

    try {
      const allContent: VODItem[] = [];

      // Cargar solo desde fuentes M3U verificadas que funcionan

      for (const source of VOD_SOURCES) {
        try {
          const response = await fetch(source.url);
          if (response.ok) {
            const text = await response.text();
            const parsed = parseM3UVOD(text, source.defaultType);
            // Limitamos a 1000 por cada fuente para balancear
            allContent.push(...parsed.slice(0, 1000));
          }
        } catch (sourceErr) {
          console.error(`Error cargando fuente ${source.name}:`, sourceErr);
        }
      }

      if (allContent.length === 0) {
        throw new Error('No se pudo cargar contenido de ninguna fuente');
      }

      setVodContent(allContent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar contenido VOD');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVODContent();
  }, []);

  const getMovies = () => vodContent.filter((item: VODItem) => item.type === 'movie');
  const getSeries = () => vodContent.filter((item: VODItem) => item.type === 'series');
  const getByGenre = (genre: string) => vodContent.filter((item: VODItem) => item.genre?.includes(genre));
  const searchVOD = (query: string) => {
    const q = query.toLowerCase();
    return vodContent.filter((item: VODItem) =>
      item.name.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q)
    );
  };

  return {
    vodContent,
    loading,
    error,
    loadVODContent,
    getMovies,
    getSeries,
    getByGenre,
    searchVOD,
  };
}
