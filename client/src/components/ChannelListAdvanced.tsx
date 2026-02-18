import { useState, useMemo } from 'react';
import { Search, X, Heart, Trash2, ChevronDown } from 'lucide-react';
import { Channel } from '@/lib/types';
import { useChannelFilters, FilterType } from '@/hooks/useChannelFilters';
import { useFavoritesAndHistory } from '@/hooks/useFavoritesAndHistory';

interface ChannelListAdvancedProps {
  channels: Channel[];
  selectedChannelId: string | null;
  onSelectChannel: (channel: Channel) => void;
  onRemoveChannel?: (channelId: string) => void;
  customChannelIds?: Set<string>;
  onClose?: () => void;
}

const FILTER_BUTTONS: { type: FilterType; label: string; color: string }[] = [
  { type: 'all', label: 'Todos', color: 'bg-muted' },
  { type: 'noticias', label: '📰 Noticias', color: 'bg-blue-500/20 text-blue-400' },
  { type: 'abiertos', label: '📺 Abiertos', color: 'bg-purple-500/20 text-purple-400' },
  { type: 'deportes', label: '⚽ Deportes', color: 'bg-green-500/20 text-green-400' },
  { type: 'entretenimiento', label: '🎬 Entretenimiento', color: 'bg-pink-500/20 text-pink-400' },
  { type: 'premium', label: '⭐ Premium', color: 'bg-yellow-500/20 text-yellow-400' },
];

export default function ChannelListAdvanced({
  channels,
  selectedChannelId,
  onSelectChannel,
  onRemoveChannel,
  customChannelIds,
  onClose,
}: ChannelListAdvancedProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['Noticias']));
  const {
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    filteredChannels,
    categoryCounts,
    clearFilters,
    hasActiveFilters,
  } = useChannelFilters(channels, customChannelIds);

  const { favorites, isFavorite, toggleFavorite } = useFavoritesAndHistory();

  // Agrupar canales por categoría
  const groupedChannels = useMemo(() => {
    const groups: Record<string, Channel[]> = {};

    filteredChannels.forEach(channel => {
      const category = channel.category || 'Sin categoría';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(channel);
    });

    return groups;
  }, [filteredChannels]);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <div className="w-full h-full flex flex-col bg-card">
      {/* Search Bar */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar canales..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-border rounded transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          {FILTER_BUTTONS.map(filter => (
            <button
              key={filter.type}
              onClick={() => setActiveFilter(filter.type)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                activeFilter === filter.type
                  ? 'bg-primary text-primary-foreground ring-2 ring-primary/50'
                  : `${filter.color} hover:opacity-80`
              }`}
            >
              {filter.label}
              <span className="ml-1 text-xs opacity-75">({categoryCounts[filter.type]})</span>
            </button>
          ))}
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-primary hover:text-primary/80 transition-colors"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Channels List */}
      <div className="flex-1 overflow-y-auto">
        {filteredChannels.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            <p>No se encontraron canales</p>
            <button
              onClick={clearFilters}
              className="mt-3 text-sm text-primary hover:text-primary/80 transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {Object.entries(groupedChannels).map(([category, categoryChannels]) => (
              <div key={category}>
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border/50"
                >
                  <span className="font-semibold text-foreground text-sm">
                    {category} ({categoryChannels.length})
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-foreground transition-transform ${
                      expandedCategories.has(category) ? '' : '-rotate-90'
                    }`}
                  />
                </button>

                {/* Category Channels */}
                {expandedCategories.has(category) && (
                  <div className="divide-y divide-border/50">
                    {categoryChannels.map(channel => (
                      <div
                        key={channel.id}
                        className={`p-3 transition-all duration-200 hover:bg-muted/50 cursor-pointer ${
                          selectedChannelId === channel.id ? 'bg-primary/20 border-l-2 border-primary' : ''
                        }`}
                        onClick={() => {
                          onSelectChannel(channel);
                          onClose?.();
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-foreground truncate text-sm">
                              {channel.name}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                              {channel.urls.length > 1 && (
                                <span className="bg-primary/20 text-primary px-2 py-0.5 rounded">
                                  {channel.urls.length} URLs
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(channel.id);
                              }}
                              className="p-1.5 hover:bg-muted rounded transition-colors"
                              title={isFavorite(channel.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                            >
                              <Heart
                                className={`w-4 h-4 ${
                                  isFavorite(channel.id)
                                    ? 'fill-red-500 text-red-500'
                                    : 'text-muted-foreground'
                                }`}
                              />
                            </button>

                            {customChannelIds?.has(channel.id) && onRemoveChannel && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveChannel(channel.id);
                                }}
                                className="p-1.5 hover:bg-destructive/20 rounded transition-colors"
                                title="Eliminar canal"
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="border-t border-border px-4 py-2 text-xs text-muted-foreground bg-muted/30">
        <p>
          {filteredChannels.length} de {channels.length} canales
          {hasActiveFilters && ' (filtrados)'}
        </p>
      </div>
    </div>
  );
}
