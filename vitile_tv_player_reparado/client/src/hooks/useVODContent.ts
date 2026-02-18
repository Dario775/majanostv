import { useState, useEffect } from 'react';
import { Channel } from '@/lib/types';

export interface VODItem extends Channel {
  type: 'movie' | 'series';
  year?: number;
  genre?: string;
  description?: string;
  duration?: string;
  poster?: string;
}

export function useVODContent() {
  const [vodContent, setVodContent] = useState<VODItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // URLs de fuentes VOD
  const VOD_SOURCES = [
    {
      name: 'jromero88 Movies',
      url: 'https://raw.githubusercontent.com/jromero88/iptv/master/categories/movies.m3u',
      type: 'movie' as const,
    },
    {
      name: 'jromero88 Entertainment',
      url: 'https://raw.githubusercontent.com/jromero88/iptv/master/categories/entertainment.m3u',
      type: 'movie' as const,
    },
  ];

  // Películas y series de ejemplo para demostración
  const DEMO_VOD: VODItem[] = [
    {
      id: 'movie_1',
      name: 'The Matrix',
      category: 'Películas',
      type: 'movie',
      year: 1999,
      genre: 'Ciencia Ficción',
      duration: '136 min',
      urls: ['https://example.com/matrix.m3u8'],
      description: 'Un hacker descubre la verdadera naturaleza de su realidad.',
    },
    {
      id: 'movie_2',
      name: 'Inception',
      category: 'Películas',
      type: 'movie',
      year: 2010,
      genre: 'Ciencia Ficción',
      duration: '148 min',
      urls: ['https://example.com/inception.m3u8'],
      description: 'Un ladrón que roba secretos corporativos en los sueños.',
    },
    {
      id: 'movie_3',
      name: 'Interstellar',
      category: 'Películas',
      type: 'movie',
      year: 2014,
      genre: 'Ciencia Ficción',
      duration: '169 min',
      urls: ['https://example.com/interstellar.m3u8'],
      description: 'Un equipo de astronautas viaja a través de un agujero de gusano.',
    },
    {
      id: 'series_1',
      name: 'Breaking Bad',
      category: 'Series',
      type: 'series',
      year: 2008,
      genre: 'Drama',
      duration: '5 temporadas',
      urls: ['https://example.com/breakingbad.m3u8'],
      description: 'Un profesor de química se convierte en traficante de drogas.',
    },
    {
      id: 'series_2',
      name: 'Game of Thrones',
      category: 'Series',
      type: 'series',
      year: 2011,
      genre: 'Drama/Fantasía',
      duration: '8 temporadas',
      urls: ['https://example.com/gameofthrones.m3u8'],
      description: 'Batalla por el Trono de Hierro en un mundo medieval fantástico.',
    },
    {
      id: 'series_3',
      name: 'Stranger Things',
      category: 'Series',
      type: 'series',
      year: 2016,
      genre: 'Ciencia Ficción/Misterio',
      duration: '4 temporadas',
      urls: ['https://example.com/strangerthings.m3u8'],
      description: 'Desapariciones misteriosas en un pueblo de los 80.',
    },
  ];

  const loadVODContent = async () => {
    setLoading(true);
    setError(null);

    try {
      // Por ahora usamos contenido de demostración
      // En producción, se cargarían desde las URLs reales
      setVodContent(DEMO_VOD);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar contenido VOD');
      // Fallback a contenido de demostración
      setVodContent(DEMO_VOD);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVODContent();
  }, []);

  const getMovies = () => vodContent.filter(item => item.type === 'movie');
  const getSeries = () => vodContent.filter(item => item.type === 'series');
  const getByGenre = (genre: string) => vodContent.filter(item => item.genre?.includes(genre));
  const searchVOD = (query: string) => {
    const q = query.toLowerCase();
    return vodContent.filter(item => 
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
