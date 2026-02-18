import { useState, useMemo } from 'react';
import { Channel } from '@/lib/types';

export type FilterType = 'all' | 'noticias' | 'abiertos' | 'deportes' | 'entretenimiento' | 'premium' | 'personalizados';

const CATEGORY_MAPPING: Record<FilterType, string[]> = {
  all: [],
  noticias: ['Noticias', 'News'],
  abiertos: ['Abiertos', 'Open'],
  deportes: ['Deportes', 'Sports'],
  entretenimiento: ['Entretenimiento', 'Entertainment', 'Películas', 'Movies'],
  premium: ['Premium', 'HBO', 'Cinemax', 'TNT', 'Warner', 'Sony', 'FX'],
  personalizados: [],
};

export function useChannelFilters(channels: Channel[], customChannelIds?: Set<string>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<'name' | 'category' | 'urls'>('name');

  const filteredChannels = useMemo(() => {
    let result = [...channels];

    // Aplicar filtro de tipo
    if (activeFilter !== 'all') {
      if (activeFilter === 'personalizados') {
        result = result.filter(ch => customChannelIds?.has(ch.id));
      } else {
        const categoryKeywords = CATEGORY_MAPPING[activeFilter];
        result = result.filter(ch => {
          if (!ch.category) return false;
          return categoryKeywords.some(keyword =>
            ch.category?.toLowerCase().includes(keyword.toLowerCase())
          );
        });
      }
    }

    // Aplicar búsqueda
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(ch =>
        ch.name.toLowerCase().includes(query) ||
        ch.category?.toLowerCase().includes(query)
      );
    }

    // Aplicar ordenamiento
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'category':
          return (a.category || '').localeCompare(b.category || '');
        case 'urls':
          return b.urls.length - a.urls.length;
        default:
          return 0;
      }
    });

    return result;
  }, [channels, searchQuery, activeFilter, sortBy, customChannelIds]);

  // Contar canales por categoría
  const categoryCounts = useMemo(() => {
    const counts: Record<FilterType, number> = {
      all: channels.length,
      noticias: 0,
      abiertos: 0,
      deportes: 0,
      entretenimiento: 0,
      premium: 0,
      personalizados: customChannelIds?.size || 0,
    };

    channels.forEach(ch => {
      if (!ch.category) return;
      const categoryLower = ch.category.toLowerCase();

      if (CATEGORY_MAPPING.noticias.some(k => categoryLower.includes(k.toLowerCase()))) {
        counts.noticias++;
      } else if (CATEGORY_MAPPING.abiertos.some(k => categoryLower.includes(k.toLowerCase()))) {
        counts.abiertos++;
      } else if (CATEGORY_MAPPING.deportes.some(k => categoryLower.includes(k.toLowerCase()))) {
        counts.deportes++;
      } else if (CATEGORY_MAPPING.entretenimiento.some(k => categoryLower.includes(k.toLowerCase()))) {
        counts.entretenimiento++;
      } else if (CATEGORY_MAPPING.premium.some(k => categoryLower.includes(k.toLowerCase()))) {
        counts.premium++;
      }
    });

    return counts;
  }, [channels, customChannelIds]);

  const clearFilters = () => {
    setSearchQuery('');
    setActiveFilter('all');
  };

  return {
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortBy,
    setSortBy,
    filteredChannels,
    categoryCounts,
    clearFilters,
    hasActiveFilters: searchQuery.trim() !== '' || activeFilter !== 'all',
  };
}
