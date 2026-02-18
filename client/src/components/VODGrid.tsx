import { useState, useMemo } from 'react';
import { Search, Play, Heart, Film, Info, Star, Clock } from 'lucide-react';
import { VODItem } from '@/lib/types';

interface VODGridProps {
  items: VODItem[];
  onSelect: (item: VODItem) => void;
  onAddFavorite?: (item: VODItem) => void;
}

export default function VODGrid({ items, onSelect, onAddFavorite }: VODGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGenre = !selectedGenre || item.genre?.includes(selectedGenre);
      return matchesSearch && matchesGenre;
    });
  }, [items, searchQuery, selectedGenre]);

  const genres = useMemo(() => {
    const allGenres = items.flatMap(item => item.genre?.split(/[/,]/) || []);
    return Array.from(new Set(allGenres.map(g => g.trim()))).filter(Boolean);
  }, [items]);

  // Featured item for the hero section
  const featuredItem = useMemo(() => {
    return items.find(item => item.poster && item.type === 'movie') || items[0];
  }, [items]);

  return (
    <div className="w-full h-full flex flex-col bg-[#0f1115] text-white overflow-hidden">
      {/* Search & Filter Header (Sticky) */}
      <div className="z-20 bg-gradient-to-b from-[#0f1115] to-[#0f1115]/90 backdrop-blur-md border-b border-white/10 p-4 md:px-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">
            EXPLORAR VOD
          </h2>
          <div className="relative w-full md:max-w-md group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="¿Qué quieres ver hoy?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white/10 transition-all placeholder:text-gray-600"
            />
          </div>
        </div>

        {/* Genres Pill Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedGenre(null)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${selectedGenre === null
                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
          >
            Todos
          </button>
          {genres.slice(0, 15).map(genre => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all ${selectedGenre === genre
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {/* Hero Section (only when no search) */}
        {!searchQuery && !selectedGenre && featuredItem && (
          <div className="relative w-full aspect-[21/9] min-h-[300px] md:min-h-[400px] overflow-hidden group">
            <img
              src={featuredItem.poster}
              className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-1000 opacity-60"
              alt="Featured"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f1115] via-[#0f1115]/20 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full max-w-2xl space-y-4">
              <span className="inline-block px-3 py-1 bg-primary text-[10px] font-black uppercase tracking-[0.2em] rounded">
                DESTACADO
              </span>
              <h1 className="text-4xl md:text-6xl font-black">{featuredItem.name}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-300">
                <span className="flex items-center gap-1 text-yellow-500">
                  <Star size={14} className="fill-current" /> 8.5
                </span>
                <span>{featuredItem.year || '2024'}</span>
                <span>{featuredItem.genre}</span>
              </div>
              <p className="text-gray-400 text-sm line-clamp-2 md:line-clamp-3 max-w-lg">
                Sumérgete en esta increíble historia disponible ahora en Lajitas IPV Full.
                Calidad Ultra HD y sonido envolvente cinematográfico.
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onSelect(featuredItem)}
                  className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded-lg font-black hover:bg-primary hover:text-white transition-all transform hover:scale-105"
                >
                  <Play size={20} className="fill-current" /> VER AHORA
                </button>
                {onAddFavorite && (
                  <button
                    onClick={() => onAddFavorite(featuredItem)}
                    className="p-3 bg-white/10 backdrop-blur-md rounded-lg hover:bg-white/20 transition-all"
                  >
                    <Heart size={20} />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Content Grid */}
        <div className="p-4 md:p-8">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Film size={48} className="mb-4 opacity-20" />
              <p className="text-lg font-medium">No encontramos lo que buscas</p>
              <p className="text-sm">Prueba con otra categoría o palabra clave</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-6">
              {filteredItems.map(item => (
                <div
                  key={item.id}
                  className="group relative flex flex-col space-y-2 transition-all duration-300"
                >
                  {/* Poster Card */}
                  <div
                    className="relative aspect-[2/3] bg-[#1a1d23] rounded-xl overflow-hidden cursor-pointer shadow-xl ring-1 ring-white/5 group-hover:ring-primary/50 transition-all"
                    onClick={() => onSelect(item)}
                  >
                    {item.poster ? (
                      <img
                        src={item.poster}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a1d23] to-[#0f1115]">
                        <Film className="w-10 h-10 text-gray-700" />
                      </div>
                    )}

                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-4 text-center">
                      <div className="p-4 bg-primary rounded-full scale-75 group-hover:scale-100 transition-transform duration-300 shadow-lg shadow-primary/50">
                        <Play className="w-8 h-8 text-white fill-white" />
                      </div>
                    </div>

                    {/* Quick Badge */}
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/60 backdrop-blur-md rounded text-[9px] font-black text-white/80 border border-white/10 uppercase tracking-tighter">
                      {item.type === 'movie' ? 'MOVIE' : 'SERIE'}
                    </div>
                  </div>

                  {/* Item Info */}
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-gray-200 truncate group-hover:text-primary transition-colors">
                      {item.name}
                    </h3>
                    <div className="flex items-center justify-between text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <span>{item.year || '2024'}</span>
                        <span className="w-1 h-1 bg-gray-700 rounded-full" />
                        <span className="truncate max-w-[80px]">{item.genre?.split(/[/,]/)[0]}</span>
                      </div>
                      {onAddFavorite && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddFavorite(item);
                          }}
                          className="hover:text-red-500 transition-colors"
                        >
                          <Heart size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
