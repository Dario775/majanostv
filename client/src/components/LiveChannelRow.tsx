import { useState, useMemo } from 'react';
import { Channel } from '@/lib/types';
import { Search, Tv } from 'lucide-react';

interface LiveChannelRowProps {
    title?: string;
    channels: Channel[];
    limit?: number;
    onSelect: (channel: Channel) => void;
}

export default function LiveChannelRow({ title = "TV EN VIVO", channels, limit, onSelect }: LiveChannelRowProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState<string | null>(null);

    const categories = useMemo(() => {
        const cats = new Set<string>();
        channels.forEach(ch => {
            if (ch.category) cats.add(ch.category);
        });
        return Array.from(cats).sort();
    }, [channels]);

    const filteredChannels = useMemo(() => {
        let result = channels.filter(ch => {
            const matchesSearch = ch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                ch.category?.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = !activeCategory || ch.category === activeCategory;
            return matchesSearch && matchesCategory;
        });

        if (limit && !searchQuery && !activeCategory) {
            return result.slice(0, limit);
        }
        return result;
    }, [channels, searchQuery, activeCategory, limit]);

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
                        onClick={() => setActiveCategory(null)}
                        className={`px-2 py-0.5 md:px-4 md:py-1.5 rounded-md md:rounded-lg text-[8px] md:text-[10px] 2xl:text-xs font-black uppercase tracking-wider transition-all border whitespace-nowrap ${!activeCategory
                            ? 'bg-primary text-background border-primary'
                            : 'bg-white/5 text-white/30 border-white/5 hover:border-white/20'
                            }`}
                    >
                        TODOS
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-2 py-0.5 md:px-4 md:py-1.5 rounded-md md:rounded-lg text-[8px] md:text-[10px] 2xl:text-xs font-black uppercase tracking-wider transition-all border whitespace-nowrap ${activeCategory === cat
                                ? 'bg-primary text-background border-primary'
                                : 'bg-white/5 text-white/30 border-white/5 hover:border-white/20'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {filteredChannels.length > 0 ? (
                <div className={limit
                    ? "flex gap-3 md:gap-4 overflow-x-auto hide-scrollbar pb-2 snap-x"
                    : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 md:gap-4 pb-20"
                }>
                    {filteredChannels.map((channel) => (
                        <div
                            key={channel.id}
                            className={`${limit ? "min-w-[160px] md:min-w-[200px] 2xl:min-w-[240px] snap-start" : "w-full"} group cursor-pointer transition-transform duration-300 hover:-translate-y-1 focus-within:-translate-y-1`}
                            onClick={() => onSelect(channel)}
                            tabIndex={0}
                            onKeyDown={(e) => e.key === 'Enter' && onSelect(channel)}
                            role="button"
                            aria-label={`Ver ${channel.name}`}
                        >
                            <div className="relative aspect-video rounded-xl overflow-hidden mb-1.5 md:mb-2 shadow-sm border border-white/5 group-hover:border-primary/30 group-focus-within:border-primary/30 group-hover:shadow-[0_4px_20px_rgba(236,203,19,0.15)] transition-all duration-300">
                                {channel.logo ? (
                                    <img
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                                        src={channel.logo}
                                        alt={channel.name}
                                        loading="lazy"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
                                        <span className="text-3xl md:text-4xl 2xl:text-5xl font-black text-white/8 italic">{channel.name.charAt(0)}</span>
                                    </div>
                                )}
                                {/* Live badge */}
                                <div className="absolute top-1.5 left-1.5 md:top-2 md:left-2 bg-red-600/90 backdrop-blur-sm text-white text-[7px] md:text-[8px] 2xl:text-[10px] font-black px-1.5 md:px-2 py-0.5 md:py-1 rounded-md flex items-center gap-1">
                                    <span className="w-1 h-1 md:w-1.5 md:h-1.5 bg-white rounded-full animate-pulse" />
                                    LIVE
                                </div>
                                {/* Play overlay */}
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300">
                                    <div className="w-10 h-10 md:w-12 md:h-12 2xl:w-14 2xl:h-14 rounded-full bg-primary/90 flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300 shadow-lg shadow-primary/20">
                                        <svg className="w-4 h-4 md:w-5 md:h-5 2xl:w-6 2xl:h-6 text-background ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                    </div>
                                </div>
                                {/* Progress bar */}
                                <div className="absolute inset-x-0 bottom-0 h-0.5 md:h-1 bg-white/5">
                                    <div className="h-full bg-primary/70 w-[35%]"></div>
                                </div>
                            </div>
                            <div className="px-0.5 md:px-1">
                                <h3 className="font-bold text-white text-[11px] md:text-xs 2xl:text-sm group-hover:text-primary transition-colors truncate leading-tight uppercase">{channel.name}</h3>
                                <p className="text-white/20 text-[8px] md:text-[9px] 2xl:text-[11px] font-medium uppercase tracking-tighter mt-0.5">{channel.category || 'CANAL'}</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="py-12 md:py-16 text-center glass-panel rounded-xl border border-white/5">
                    <Tv className="w-8 h-8 md:w-10 md:h-10 text-white/10 mx-auto mb-3" />
                    <p className="text-white/30 text-xs md:text-sm">Sin resultados</p>
                </div>
            )}
        </section>
    );
}
