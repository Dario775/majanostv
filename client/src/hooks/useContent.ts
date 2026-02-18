
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Channel, VODItem } from '@/lib/types';
import { toast } from 'sonner';

export function useContent() {
    const [channels, setChannels] = useState<Channel[]>([]);
    const [movies, setMovies] = useState<VODItem[]>([]);
    const [series, setSeries] = useState<VODItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchGlobalContent();
    }, []);

    const fetchGlobalContent = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('content')
                .select('*')
                .eq('is_active', true);

            if (error) throw error;

            const fetchedChannels: Channel[] = [];
            const fetchedMovies: VODItem[] = [];
            const fetchedSeries: VODItem[] = [];

            data?.forEach(item => {
                const baseItem = {
                    id: item.id,
                    name: item.name,
                    urls: item.urls,
                    category: item.category,
                    logo: item.logo,
                };

                if (item.type === 'channel') {
                    fetchedChannels.push(baseItem);
                } else {
                    const vodItem: VODItem = {
                        ...baseItem,
                        type: item.type as 'movie' | 'series',
                        poster: item.poster,
                        description: item.description,
                        genre: item.genre,
                        year: item.year,
                        duration: item.duration,
                    };
                    if (item.type === 'movie') fetchedMovies.push(vodItem);
                    else fetchedSeries.push(vodItem);
                }
            });

            setChannels(fetchedChannels);
            setMovies(fetchedMovies);
            setSeries(fetchedSeries);
        } catch (error) {
            console.error('Error loading global content:', error);
            toast.error('Error al cargar contenido global');
        } finally {
            setLoading(false);
        }
    };

    return { channels, movies, series, loading, refresh: fetchGlobalContent };
}
