import { useState } from 'react';
import { Search, Play, Heart } from 'lucide-react';
import { VODItem } from '@/hooks/useVODContent';

interface VODGridProps {
  items: VODItem[];
  onSelect: (item: VODItem) => void;
  onAddFavorite?: (item: VODItem) => void;
}

export default function VODGrid({ items, onSelect, onAddFavorite }: VODGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = !selectedGenre || item.genre?.includes(selectedGenre);
    return matchesSearch && matchesGenre;
  });

  const genres = Array.from(new Set(items.flatMap(item => item.genre?.split('/') || [])));

  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card">
        <h2 className="text-xl font-bold text-foreground mb-4">Películas y Series</h2>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar película o serie..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Genre Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedGenre(null)}
            className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              selectedGenre === null
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Todos
          </button>
          {genres.map(genre => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedGenre === genre
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredItems.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">No se encontraron resultados</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredItems.map(item => (
              <div
                key={item.id}
                className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-primary transition-colors cursor-pointer"
              >
                {/* Poster/Thumbnail */}
                <div
                  className="aspect-video bg-muted flex items-center justify-center relative overflow-hidden"
                  onClick={() => onSelect(item)}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Play className="w-8 h-8 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Info */}
                <div className="p-3">
                  <h3 className="font-semibold text-foreground text-sm truncate">
                    {item.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.type === 'movie' ? 'Película' : 'Serie'} • {item.year}
                  </p>
                  {item.genre && (
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {item.genre}
                    </p>
                  )}
                  {item.duration && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.duration}
                    </p>
                  )}

                  {/* Favorite Button */}
                  {onAddFavorite && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddFavorite(item);
                      }}
                      className="mt-2 w-full flex items-center justify-center gap-2 px-2 py-1 bg-muted hover:bg-muted/80 rounded text-xs text-foreground transition-colors"
                    >
                      <Heart className="w-3 h-3" />
                      Favorito
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
