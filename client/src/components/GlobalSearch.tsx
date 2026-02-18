import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Search, X, Tv, Film, Radio, Zap, TrendingUp, Clock, Star, Play } from 'lucide-react';
import { Channel, VODItem } from '@/lib/types';

interface GlobalSearchProps {
    channels: Channel[];
    movies: VODItem[];
    series: VODItem[];
    onSelectChannel: (channel: Channel) => void;
    onSelectVOD: (item: VODItem) => void;
}

interface QuickCategory {
    id: string;
    label: string;
    icon: typeof Tv;
    query: string;
    color: string;
}

const QUICK_CATEGORIES: QuickCategory[] = [
    { id: 'deportes', label: 'Deportes', icon: Zap, query: 'deportes', color: 'from-emerald-500 to-green-600' },
    { id: 'noticias', label: 'Noticias', icon: TrendingUp, query: 'noticias', color: 'from-blue-500 to-cyan-600' },
    { id: 'cine', label: 'Cine', icon: Film, query: 'cine', color: 'from-purple-500 to-violet-600' },
    { id: 'infantil', label: 'Infantil', icon: Star, query: 'infantil', color: 'from-pink-500 to-rose-600' },
    { id: 'musica', label: 'Música', icon: Radio, query: 'music', color: 'from-orange-500 to-amber-600' },
    { id: 'series', label: 'Series', icon: Play, query: 'series', color: 'from-red-500 to-rose-600' },
];

const STORAGE_KEY = 'vitile_recent_searches';

function getRecentSearches(): string[] {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

function saveRecentSearch(query: string) {
    try {
        const recent = getRecentSearches().filter(s => s !== query);
        recent.unshift(query);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recent.slice(0, 8)));
    } catch { }
}

function clearRecentSearches() {
    try { localStorage.removeItem(STORAGE_KEY); } catch { }
}

export default function GlobalSearch({ channels, movies, series, onSelectChannel, onSelectVOD }: GlobalSearchProps) {
    const [query, setQuery] = useState('');
    const [recentSearches, setRecentSearches] = useState<string[]>(getRecentSearches());
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Auto-focus on mount
    useEffect(() => {
        const timer = setTimeout(() => inputRef.current?.focus(), 300);
        return () => clearTimeout(timer);
    }, []);

    const normalizedQuery = query.toLowerCase().trim();
    const isSearching = normalizedQuery.length >= 2;

    // Search results
    const results = useMemo(() => {
        if (!isSearching) return { channels: [], movies: [], series: [] };

        const matchingChannels = channels.filter(ch =>
            ch.name.toLowerCase().includes(normalizedQuery) ||
            ch.category?.toLowerCase().includes(normalizedQuery)
        ).slice(0, 12);

        const matchingMovies = movies.filter(m =>
            m.name.toLowerCase().includes(normalizedQuery) ||
            m.genre?.toLowerCase().includes(normalizedQuery)
        ).slice(0, 8);

        const matchingSeries = series.filter(s =>
            s.name.toLowerCase().includes(normalizedQuery) ||
            s.genre?.toLowerCase().includes(normalizedQuery)
        ).slice(0, 8);

        return { channels: matchingChannels, movies: matchingMovies, series: matchingSeries };
    }, [normalizedQuery, channels, movies, series, isSearching]);

    const totalResults = results.channels.length + results.movies.length + results.series.length;

    const handleSearch = useCallback((searchQuery: string) => {
        setQuery(searchQuery);
        if (searchQuery.trim().length >= 2) {
            saveRecentSearch(searchQuery.trim());
            setRecentSearches(getRecentSearches());
        }
    }, []);

    const handleSelectChannel = (channel: Channel) => {
        saveRecentSearch(query.trim() || channel.name);
        setRecentSearches(getRecentSearches());
        onSelectChannel(channel);
    };

    const handleSelectVOD = (item: VODItem) => {
        saveRecentSearch(query.trim() || item.name);
        setRecentSearches(getRecentSearches());
        onSelectVOD(item);
    };

    const handleClearRecents = () => {
        clearRecentSearches();
        setRecentSearches([]);
    };

    return (
        <div className="max-w-4xl 2xl:max-w-5xl mx-auto space-y-6 md:space-y-8">
            {/* ===== SEARCH INPUT ===== */}
            <div className="relative group">
                <div className={`relative flex items-center bg-white/5 border rounded-2xl px-5 py-4 transition-all duration-300 ${isFocused
                    ? 'border-primary/40 shadow-[0_0_30px_rgba(236,203,19,0.1)] bg-white/8'
                    : 'border-white/10 hover:border-white/20'
                    }`}>
                    <Search className={`w-5 h-5 2xl:w-6 2xl:h-6 mr-3 transition-colors duration-300 ${isFocused ? 'text-primary' : 'text-white/30'}`} />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => handleSearch(e.target.value)}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder="Buscar canales, películas, series..."
                        className="bg-transparent flex-1 text-white text-sm md:text-base 2xl:text-lg font-medium outline-none placeholder:text-white/20"
                    />
                    {query && (
                        <button
                            onClick={() => setQuery('')}
                            className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
                        >
                            <X className="w-4 h-4 text-white/40" />
                        </button>
                    )}
                </div>

                {/* Results counter */}
                {isSearching && (
                    <div className="absolute -bottom-5 left-5 text-[9px] font-black text-white/20 uppercase tracking-widest">
                        {totalResults} resultado{totalResults !== 1 ? 's' : ''} encontrado{totalResults !== 1 ? 's' : ''}
                    </div>
                )}
            </div>

            {/* ===== EMPTY STATE: Quick Categories + Recent ===== */}
            {!isSearching && (
                <div className="space-y-8 pt-4">
                    {/* Quick Categories */}
                    <div>
                        <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 px-1">
                            Explorar por categoría
                        </h3>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5 md:gap-3 2xl:gap-4">
                            {QUICK_CATEGORIES.map((cat) => {
                                const Icon = cat.icon;
                                return (
                                    <button
                                        key={cat.id}
                                        onClick={() => handleSearch(cat.query)}
                                        className="group flex flex-col items-center gap-2 p-4 rounded-xl bg-white/3 border border-white/5 hover:border-white/15 hover:bg-white/5 transition-all duration-300 hover:-translate-y-0.5"
                                    >
                                        <div className={`w-10 h-10 md:w-12 md:h-12 2xl:w-14 2xl:h-14 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                            <Icon className="w-5 h-5 md:w-6 md:h-6 2xl:w-7 2xl:h-7 text-white" />
                                        </div>
                                        <span className="text-[9px] md:text-[10px] 2xl:text-xs font-black text-white/50 uppercase tracking-wider group-hover:text-white/80 transition-colors">
                                            {cat.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Recent Searches */}
                    {recentSearches.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between mb-3 px-1">
                                <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] flex items-center gap-1.5">
                                    <Clock className="w-3 h-3" />
                                    Búsquedas recientes
                                </h3>
                                <button
                                    onClick={handleClearRecents}
                                    className="text-[9px] font-bold text-primary/50 hover:text-primary uppercase tracking-wider transition-colors"
                                >
                                    Limpiar
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {recentSearches.map((search, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleSearch(search)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-white/40 text-[10px] font-bold hover:text-white hover:border-white/15 hover:bg-white/8 transition-all"
                                    >
                                        <Clock className="w-2.5 h-2.5 opacity-40" />
                                        {search}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Trending hint */}
                    <div className="text-center pt-8">
                        <Search className="w-12 h-12 text-white/5 mx-auto mb-3" />
                        <p className="text-white/15 text-xs font-bold uppercase tracking-widest">
                            Escribí para buscar en todo el catálogo
                        </p>
                    </div>
                </div>
            )}

            {/* ===== SEARCH RESULTS ===== */}
            {isSearching && (
                <div className="space-y-8 pt-2">
                    {/* Channels Results */}
                    {results.channels.length > 0 && (
                        <div>
                            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 px-1 flex items-center gap-1.5">
                                <Tv className="w-3 h-3 text-primary/50" />
                                Canales en vivo
                                <span className="text-primary/30 ml-1">({results.channels.length})</span>
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
                                {results.channels.map((channel) => (
                                    <div
                                        key={channel.id}
                                        className="group cursor-pointer transition-transform duration-300 hover:-translate-y-1 focus-within:-translate-y-1"
                                        onClick={() => handleSelectChannel(channel)}
                                        tabIndex={0}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSelectChannel(channel)}
                                        role="button"
                                    >
                                        <div className="relative aspect-video rounded-xl overflow-hidden border border-white/5 group-hover:border-primary/30 group-focus-within:border-primary/30 group-hover:shadow-[0_4px_20px_rgba(236,203,19,0.12)] transition-all duration-300">
                                            {channel.logo ? (
                                                <img
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                    src={channel.logo}
                                                    alt={channel.name}
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
                                                    <span className="text-2xl font-black text-white/8 italic">{channel.name.charAt(0)}</span>
                                                </div>
                                            )}
                                            <div className="absolute top-1.5 left-1.5 bg-red-600/90 backdrop-blur-sm text-white text-[7px] font-black px-1.5 py-0.5 rounded flex items-center gap-1">
                                                <span className="w-1 h-1 bg-white rounded-full animate-pulse" />
                                                LIVE
                                            </div>
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                <div className="w-8 h-8 rounded-full bg-primary/90 flex items-center justify-center">
                                                    <svg className="w-3.5 h-3.5 text-background ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="px-0.5 mt-1.5">
                                            <HighlightedText text={channel.name} highlight={normalizedQuery} className="font-bold text-white text-[10px] md:text-xs 2xl:text-sm group-hover:text-primary transition-colors truncate leading-tight uppercase block" />
                                            <p className="text-white/20 text-[8px] md:text-[9px] 2xl:text-[11px] font-medium uppercase tracking-tighter">{channel.category || 'CANAL'}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Movies Results */}
                    {results.movies.length > 0 && (
                        <div>
                            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 px-1 flex items-center gap-1.5">
                                <Film className="w-3 h-3 text-primary/50" />
                                Películas
                                <span className="text-primary/30 ml-1">({results.movies.length})</span>
                            </h3>
                            <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
                                {results.movies.map((item) => (
                                    <div
                                        key={item.id}
                                        className="min-w-[120px] md:min-w-[150px] 2xl:min-w-[180px] group cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 focus-within:-translate-y-1.5"
                                        onClick={() => handleSelectVOD(item)}
                                        tabIndex={0}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSelectVOD(item)}
                                        role="button"
                                    >
                                        <div className="relative aspect-[2/3] rounded-lg overflow-hidden border border-white/5 group-hover:border-primary/30 group-hover:shadow-[0_8px_25px_rgba(236,203,19,0.12)] transition-all duration-300">
                                            {item.poster ? (
                                                <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" src={item.poster} alt={item.name} />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
                                                    <span className="text-3xl font-black text-white/8 italic">{item.name.charAt(0)}</span>
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                                                <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center shadow-lg">
                                                    <svg className="w-4 h-4 text-background ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                                </div>
                                            </div>
                                        </div>
                                        <HighlightedText text={item.name} highlight={normalizedQuery} className="font-bold text-white text-[9px] group-hover:text-primary transition-colors truncate leading-tight uppercase px-0.5 block mt-1" />
                                        <p className="text-white/20 text-[7px] font-medium uppercase tracking-tight px-0.5">{item.genre || 'Película'} • {item.year || '2024'}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Series Results */}
                    {results.series.length > 0 && (
                        <div>
                            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 px-1 flex items-center gap-1.5">
                                <Play className="w-3 h-3 text-primary/50" />
                                Series
                                <span className="text-primary/30 ml-1">({results.series.length})</span>
                            </h3>
                            <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
                                {results.series.map((item) => (
                                    <div
                                        key={item.id}
                                        className="min-w-[120px] md:min-w-[150px] 2xl:min-w-[180px] group cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 focus-within:-translate-y-1.5"
                                        onClick={() => handleSelectVOD(item)}
                                        tabIndex={0}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSelectVOD(item)}
                                        role="button"
                                    >
                                        <div className="relative aspect-[2/3] rounded-lg overflow-hidden border border-white/5 group-hover:border-primary/30 group-hover:shadow-[0_8px_25px_rgba(236,203,19,0.12)] transition-all duration-300">
                                            {item.poster ? (
                                                <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" src={item.poster} alt={item.name} />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
                                                    <span className="text-3xl font-black text-white/8 italic">{item.name.charAt(0)}</span>
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                                                <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center shadow-lg">
                                                    <svg className="w-4 h-4 text-background ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                                </div>
                                            </div>
                                        </div>
                                        <HighlightedText text={item.name} highlight={normalizedQuery} className="font-bold text-white text-[9px] group-hover:text-primary transition-colors truncate leading-tight uppercase px-0.5 block mt-1" />
                                        <p className="text-white/20 text-[7px] font-medium uppercase tracking-tight px-0.5">{item.genre || 'Serie'} • {item.year || '2024'}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* No results */}
                    {totalResults === 0 && (
                        <div className="text-center py-16">
                            <Search className="w-16 h-16 text-white/5 mx-auto mb-4" />
                            <p className="text-white/30 text-sm font-black uppercase tracking-widest mb-1">Sin resultados</p>
                            <p className="text-white/15 text-xs font-medium">
                                No se encontró nada para "<span className="text-primary/50">{query}</span>". Intentá con otro término.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/**
 * Component that highlights matching text in search results
 */
function HighlightedText({ text, highlight, className }: { text: string; highlight: string; className?: string }) {
    if (!highlight || highlight.length < 2) {
        return <span className={className}>{text}</span>;
    }

    const lowerText = text.toLowerCase();
    const index = lowerText.indexOf(highlight);

    if (index === -1) {
        return <span className={className}>{text}</span>;
    }

    return (
        <span className={className}>
            {text.slice(0, index)}
            <span className="text-primary">{text.slice(index, index + highlight.length)}</span>
            {text.slice(index + highlight.length)}
        </span>
    );
}
