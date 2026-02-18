import { useState, useMemo } from 'react';
import { VODItem } from '@/lib/types';
import { Search, Star, Film } from 'lucide-react';

interface ContentRowProps {
    title: string;
    items: VODItem[];
    limit?: number;
    onSelect: (item: VODItem) => void;
}

export default function ContentRow({ title, items, limit, onSelect }: ContentRowProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeGenre, setActiveGenre] = useState<string | null>(null);

    const genres = useMemo(() => {
        const g = new Set<string>();
        items.forEach(item => {
            if (item.genre) g.add(item.genre);
        });
        return Array.from(g).sort();
    }, [items]);

    const filteredItems = useMemo(() => {
        let result = items.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.genre?.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesGenre = !activeGenre || item.genre === activeGenre;
            return matchesSearch && matchesGenre;
        });

        if (limit && !searchQuery && !activeGenre) {
            return result.slice(0, limit);
        }
        return result;
    }, [items, searchQuery, activeGenre, limit]);

    return (
        <section className="space-y-3 md:space-y-4">
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm md:text-base 2xl:text-lg font-black flex items-center gap-1.5 md:gap-2 tracking-tight uppercase opacity-80">
                        <span className="w-1 h-3.5 md:h-4 2xl:h-5 bg-primary rounded-full"></span>
                        {title}
                    </h2>

                    {!limit && (
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 md:px-3 md:py-2">
                            <Search className="w-3.5 h-3.5 md:w-4 md:h-4 text-white/30" />
                            <input
                                type="text"
                                placeholder="Buscar..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-transparent text-xs md:text-sm pl-2 outline-none w-28 md:w-48 2xl:w-64"
                            />
                        </div>
                    )}
                </div>

                <div className="flex gap-1 md:gap-2 overflow-x-auto hide-scrollbar py-0.5">
                    <button
                        onClick={() => setActiveGenre(null)}
                        className={`px-2 py-0.5 md:px-4 md:py-1.5 rounded-md md:rounded-lg text-[8px] md:text-[10px] 2xl:text-xs font-black uppercase tracking-wider transition-all border whitespace-nowrap ${!activeGenre
                            ? 'bg-primary text-background border-primary'
                            : 'bg-white/5 text-white/30 border-white/5 hover:border-white/20'
                            }`}
                    >
                        TODOS
                    </button>
                    {genres.map(g => (
                        <button
                            key={g}
                            onClick={() => setActiveGenre(g)}
                            className={`px-2 py-0.5 md:px-4 md:py-1.5 rounded-md md:rounded-lg text-[8px] md:text-[10px] 2xl:text-xs font-black uppercase tracking-wider transition-all border whitespace-nowrap ${activeGenre === g
                                ? 'bg-primary text-background border-primary'
                                : 'bg-white/5 text-white/30 border-white/5 hover:border-white/20'
                                }`}
                        >
                            {g}
                        </button>
                    ))}
                </div>
            </div>

            {filteredItems.length > 0 ? (
                <div className={limit
                    ? "flex gap-3 md:gap-4 overflow-x-auto hide-scrollbar pb-2 snap-x"
                    : "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-10 gap-3 md:gap-4 pb-20"
                }>
                    {filteredItems.map((item) => (
                        <div
                            key={item.id}
                            className={`${limit ? "min-w-[120px] md:min-w-[150px] 2xl:min-w-[180px] snap-start" : "w-full"} group cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 focus-within:-translate-y-1.5`}
                            onClick={() => onSelect(item)}
                            tabIndex={0}
                            onKeyDown={(e) => e.key === 'Enter' && onSelect(item)}
                            role="button"
                            aria-label={`Ver ${item.name}`}
                        >
                            <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-1 md:mb-1.5 shadow-sm border border-white/5 group-hover:border-primary/30 group-focus-within:border-primary/30 group-hover:shadow-[0_8px_25px_rgba(236,203,19,0.12)] transition-all duration-300">
                                {item.poster ? (
                                    <img
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                                        src={item.poster}
                                        alt={item.name}
                                        loading="lazy"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
                                        <span className="text-3xl md:text-4xl 2xl:text-5xl font-black text-white/8 italic">{item.name.charAt(0)}</span>
                                    </div>
                                )}
                                {/* Rating badge */}
                                <div className="absolute top-1.5 right-1.5 md:top-2 md:right-2 bg-black/60 backdrop-blur-md px-1.5 py-0.5 md:px-2 md:py-1 rounded-md text-[7px] md:text-[8px] 2xl:text-[10px] font-black text-primary flex items-center gap-0.5 border border-white/5">
                                    <Star className="w-2 h-2 md:w-2.5 md:h-2.5 fill-primary text-primary" /> 8.9
                                </div>
                                {/* Play overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-2">
                                    <div className="w-11 h-11 md:w-12 md:h-12 2xl:w-14 2xl:h-14 rounded-full bg-primary/90 flex items-center justify-center transform scale-50 group-hover:scale-100 group-focus-within:scale-100 transition-transform duration-300 shadow-lg shadow-primary/30">
                                        <svg className="w-4 h-4 md:w-5 md:h-5 2xl:w-6 2xl:h-6 text-background ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                    </div>
                                    <span className="text-white text-[8px] md:text-[9px] 2xl:text-[11px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-500 delay-100">Ver Ahora</span>
                                </div>
                            </div>
                            <h3 className="font-bold text-white text-[10px] md:text-xs 2xl:text-sm group-hover:text-primary transition-colors truncate leading-tight uppercase px-0.5">{item.name}</h3>
                            <p className="text-white/20 text-[7px] md:text-[8px] 2xl:text-[10px] font-medium uppercase tracking-tight px-0.5">{item.year || '2024'}</p>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="py-12 md:py-16 text-center glass-panel rounded-xl border border-white/5">
                    <Film className="w-8 h-8 md:w-10 md:h-10 text-white/10 mx-auto mb-3" />
                    <p className="text-white/30 text-xs md:text-sm">Sin resultados</p>
                </div>
            )}
        </section>
    );
}
