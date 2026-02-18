// TMDB API Integration (The Movie Database)
// Free API for movie information, posters, and metadata

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

export interface TMDBMovie {
    id: number;
    title: string;
    original_title: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date: string;
    vote_average: number;
    genre_ids: number[];
    adult: boolean;
}

export interface TMDBResponse {
    page: number;
    results: TMDBMovie[];
    total_pages: number;
    total_results: number;
}

export async function fetchTMDBTrending(): Promise<TMDBMovie[]> {
    if (!TMDB_API_KEY) {
        console.warn('TMDB API key not configured');
        return [];
    }

    try {
        const response = await fetch(
            `${TMDB_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}&language=es-ES`
        );

        if (!response.ok) {
            throw new Error(`TMDB API error: ${response.status}`);
        }

        const data: TMDBResponse = await response.json();
        return data.results;
    } catch (error) {
        console.error('Error fetching from TMDB:', error);
        return [];
    }
}

export async function fetchTMDBPopular(): Promise<TMDBMovie[]> {
    if (!TMDB_API_KEY) {
        console.warn('TMDB API key not configured');
        return [];
    }

    try {
        const response = await fetch(
            `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&language=es-ES&page=1`
        );

        if (!response.ok) {
            throw new Error(`TMDB API error: ${response.status}`);
        }

        const data: TMDBResponse = await response.json();
        return data.results;
    } catch (error) {
        console.error('Error fetching from TMDB:', error);
        return [];
    }
}

export async function searchTMDBMovies(query: string): Promise<TMDBMovie[]> {
    if (!TMDB_API_KEY) {
        console.warn('TMDB API key not configured');
        return [];
    }

    try {
        const response = await fetch(
            `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&language=es-ES&query=${encodeURIComponent(query)}`
        );

        if (!response.ok) {
            throw new Error(`TMDB API error: ${response.status}`);
        }

        const data: TMDBResponse = await response.json();
        return data.results;
    } catch (error) {
        console.error('Error searching TMDB:', error);
        return [];
    }
}

export async function getTMDBMovieDetails(movieId: number) {
    if (!TMDB_API_KEY) {
        console.warn('TMDB API key not configured');
        return null;
    }

    try {
        const response = await fetch(
            `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=es-ES&append_to_response=external_ids`
        );

        if (!response.ok) {
            throw new Error(`TMDB API error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching movie details:', error);
        return null;
    }
}

export function getTMDBImageUrl(path: string | null): string | undefined {
    if (!path) return undefined;
    return `${TMDB_IMAGE_BASE}${path}`;
}

// Helper to convert TMDB movie to VODItem format
export function tmdbToVODItem(movie: TMDBMovie, imdbId?: string) {
    return {
        id: `tmdb-${movie.id}`,
        name: `${movie.title} (${movie.release_date?.split('-')[0] || 'N/A'})`,
        poster: getTMDBImageUrl(movie.poster_path),
        category: 'Películas Populares',
        urls: [],
        embedUrl: imdbId ? `https://www.2embed.cc/embed/${imdbId}` : undefined,
        type: 'movie' as const,
        genre: 'Película',
        description: movie.overview,
        currentUrlIndex: 0,
    };
}
