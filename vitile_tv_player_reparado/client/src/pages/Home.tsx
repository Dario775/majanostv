import { useState, useEffect } from 'react';
import { Menu, AlertCircle, Loader, Plus, ChevronLeft, ChevronRight, HelpCircle, Film } from 'lucide-react';
import VideoPlayer from '@/components/VideoPlayer';
import ChannelListAdvanced from '@/components/ChannelListAdvanced';
import AddChannelModal from '@/components/AddChannelModal';
import AddVODModal from '@/components/AddVODModal';
import VODGrid from '@/components/VODGrid';
import { useM3UParser } from '@/hooks/useM3UParser';
import { useCustomChannels } from '@/hooks/useCustomChannels';
import { useVODContent, VODItem } from '@/hooks/useVODContent';
import { useCustomVOD } from '@/hooks/useCustomVOD';
import { useKeyboardShortcuts, KEYBOARD_SHORTCUTS } from '@/hooks/useKeyboardShortcuts';
import { useFavoritesAndHistory } from '@/hooks/useFavoritesAndHistory';
import { Channel } from '@/lib/types';

const VITILE_M3U_URL = 'https://gist.githubusercontent.com/frantdse/f6989518c73826ade6734c63c367af4c/raw/';

type ViewMode = 'tv' | 'vod';
type TabType = 'vitile' | 'custom' | 'vod';

export default function Home() {
  const [showChannelList, setShowChannelList] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddVODModal, setShowAddVODModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [selectedVOD, setSelectedVOD] = useState<VODItem | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('vitile');
  const [viewMode, setViewMode] = useState<ViewMode>('tv');
  const [displayChannels, setDisplayChannels] = useState<Channel[]>([]);
  const [displayVOD, setDisplayVOD] = useState<VODItem[]>([]);
  
  // Cargar canales de Vitile
  const { channels: vitileChannels, loading: vitileLoading, error: vitileError } = useM3UParser(VITILE_M3U_URL);
  
  // Cargar canales personalizados
  const { customChannels, addChannelWithUrl, addChannelsFromM3U, removeChannel } = useCustomChannels();

  // Cargar contenido VOD
  const { vodContent, loading: vodLoading } = useVODContent();
  const { customVOD, addVODWithUrl, addVODFromM3U, removeVODItem } = useCustomVOD();

  // Favoritos e historial
  const { addToHistory, toggleFavorite, isFavorite } = useFavoritesAndHistory();

  // Actualizar canales a mostrar
  useEffect(() => {
    if (activeTab === 'vitile') {
      setDisplayChannels(vitileChannels);
      setViewMode('tv');
    } else if (activeTab === 'custom') {
      setDisplayChannels(customChannels);
      setViewMode('tv');
    } else if (activeTab === 'vod') {
      setDisplayVOD([...vodContent, ...customVOD]);
      setViewMode('vod');
    }
  }, [vitileChannels, customChannels, vodContent, customVOD, activeTab]);

  // Seleccionar el primer canal cuando se carguen
  useEffect(() => {
    if (viewMode === 'tv' && displayChannels.length > 0 && !selectedChannel) {
      setSelectedChannel(displayChannels[0]);
    }
  }, [displayChannels, selectedChannel, viewMode]);

  const loading = activeTab === 'vitile' ? vitileLoading : activeTab === 'vod' ? vodLoading : false;
  const error = activeTab === 'vitile' ? vitileError : null;

  const handleSelectChannel = (channel: Channel) => {
    setSelectedChannel(channel);
    setSelectedVOD(null);
    addToHistory(channel.id, channel.name);
  };

  const handleSelectVOD = (item: VODItem) => {
    setSelectedVOD(item);
    setSelectedChannel(null);
    addToHistory(item.id, item.name);
    setShowChannelList(false);
  };

  const handleAddChannel = (name: string, url: string, category?: string) => {
    addChannelWithUrl(name, url, category);
  };

  const handleAddFromM3U = (content: string) => {
    const newChannels = addChannelsFromM3U(content);
    if (newChannels.length > 0) {
      setSelectedChannel(newChannels[0]);
      setActiveTab('custom');
    }
  };

  const handleAddVOD = (
    name: string,
    url: string,
    type: 'movie' | 'series',
    options?: {
      year?: number;
      genre?: string;
      description?: string;
      duration?: string;
    }
  ) => {
    const newItem = addVODWithUrl(name, url, type, options);
    setSelectedVOD(newItem);
    setActiveTab('vod');
  };

  const handleAddVODFromM3U = (content: string, type: 'movie' | 'series') => {
    const newItems = addVODFromM3U(content, type);
    if (newItems.length > 0) {
      setSelectedVOD(newItems[0]);
      setActiveTab('vod');
    }
  };

  const handleRemoveChannel = (channelId: string) => {
    removeChannel(channelId);
    if (selectedChannel?.id === channelId) {
      setSelectedChannel(displayChannels.find(ch => ch.id !== channelId) || null);
    }
  };

  const handleRemoveVOD = (itemId: string) => {
    removeVODItem(itemId);
    if (selectedVOD?.id === itemId) {
      setSelectedVOD(displayVOD.find(item => item.id !== itemId) || null);
    }
  };

  // Navegar entre canales
  const handleNextChannel = () => {
    if (!selectedChannel) return;
    const currentIndex = displayChannels.findIndex(ch => ch.id === selectedChannel.id);
    if (currentIndex < displayChannels.length - 1) {
      handleSelectChannel(displayChannels[currentIndex + 1]);
    }
  };

  const handlePrevChannel = () => {
    if (!selectedChannel) return;
    const currentIndex = displayChannels.findIndex(ch => ch.id === selectedChannel.id);
    if (currentIndex > 0) {
      handleSelectChannel(displayChannels[currentIndex - 1]);
    }
  };

  const handleSelectByNumber = (index: number) => {
    if (viewMode === 'tv' && index < displayChannels.length) {
      handleSelectChannel(displayChannels[index]);
      setShowChannelList(false);
    }
  };

  // Atajos de teclado
  useKeyboardShortcuts({
    onNextChannel: handleNextChannel,
    onPrevChannel: handlePrevChannel,
    onToggleChannelList: () => setShowChannelList(!showChannelList),
    onOpenAddChannel: () => setShowAddModal(true),
    onToggleFavorite: () => {
      if (selectedChannel) toggleFavorite(selectedChannel.id);
      if (selectedVOD) toggleFavorite(selectedVOD.id);
    },
    onSelectChannelByNumber: handleSelectByNumber,
  });

  const customChannelIds = new Set(customChannels.map(ch => ch.id));
  const customVODIds = new Set(customVOD.map(item => item.id));

  const currentItem = selectedChannel || selectedVOD;

  return (
    <div className="w-full h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between z-40">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-foreground">Vitile TV Player</h1>
          <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
            Argentina
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
            title="Mostrar atajos de teclado"
          >
            <HelpCircle className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => viewMode === 'tv' ? setShowAddModal(true) : setShowAddVODModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors"
            title="Agregar contenido (A)"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline text-sm">Agregar</span>
          </button>

          <button
            onClick={() => setShowChannelList(!showChannelList)}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-colors"
            title="Panel de contenido (M)"
          >
            <Menu className="w-5 h-5" />
            <span className="hidden sm:inline">Contenido</span>
          </button>
        </div>
      </header>

      {/* Help Panel */}
      {showHelp && (
        <div className="bg-muted border-b border-border px-4 py-3 max-h-32 overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
            {KEYBOARD_SHORTCUTS.map(shortcut => (
              <div key={shortcut.key} className="flex items-start gap-2">
                <kbd className="px-2 py-1 bg-background border border-border rounded font-mono text-primary font-semibold">
                  {shortcut.key}
                </kbd>
                <span className="text-muted-foreground">{shortcut.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {loading && (
          <div className="flex-1 flex items-center justify-center bg-background">
            <div className="text-center">
              <Loader className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <p className="text-foreground">Cargando contenido...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex-1 flex items-center justify-center bg-background">
            <div className="text-center max-w-md">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <p className="text-foreground font-semibold mb-2">Error al cargar</p>
              <p className="text-muted-foreground text-sm">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && viewMode === 'tv' && displayChannels.length === 0 && (
          <div className="flex-1 flex items-center justify-center bg-background">
            <div className="text-center">
              <p className="text-foreground mb-4">No hay canales disponibles</p>
              {activeTab === 'custom' && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded transition-colors"
                >
                  Agregar canales
                </button>
              )}
            </div>
          </div>
        )}

        {!loading && !error && viewMode === 'vod' && displayVOD.length === 0 && (
          <div className="flex-1 flex items-center justify-center bg-background">
            <div className="text-center">
              <Film className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-foreground mb-4">No hay películas o series disponibles</p>
              <button
                onClick={() => setShowAddVODModal(true)}
                className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded transition-colors"
              >
                Agregar contenido VOD
              </button>
            </div>
          </div>
        )}

        {!loading && !error && viewMode === 'tv' && displayChannels.length > 0 && selectedChannel && (
          <div className="flex-1 overflow-hidden relative">
            <VideoPlayer
              urls={selectedChannel.urls}
              title={selectedChannel.name}
              channelId={selectedChannel.id}
            />

            {/* Navigation Buttons */}
            <div className="absolute bottom-24 left-4 right-4 flex justify-between pointer-events-none">
              <button
                onClick={handlePrevChannel}
                className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors pointer-events-auto"
                title="Canal anterior (↑)"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleNextChannel}
                className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors pointer-events-auto"
                title="Siguiente canal (↓)"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        {!loading && !error && viewMode === 'vod' && displayVOD.length > 0 && !selectedVOD && (
          <div className="flex-1 overflow-hidden">
            <VODGrid
              items={displayVOD}
              onSelect={handleSelectVOD}
              onAddFavorite={(item) => toggleFavorite(item.id)}
            />
          </div>
        )}

        {!loading && !error && viewMode === 'vod' && selectedVOD && (
          <div className="flex-1 overflow-hidden relative">
            <VideoPlayer
              urls={selectedVOD.urls}
              title={selectedVOD.name}
              channelId={selectedVOD.id}
            />

            {/* Back to Grid Button */}
            <div className="absolute top-4 left-4 pointer-events-none">
              <button
                onClick={() => setSelectedVOD(null)}
                className="px-4 py-2 bg-black/50 hover:bg-black/70 text-white rounded-lg transition-colors pointer-events-auto flex items-center gap-2"
              >
                <ChevronLeft className="w-5 h-5" />
                Volver
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Channel List Sidebar */}
      {showChannelList && (
        <div className="fixed inset-0 z-50 flex">
          {/* Overlay */}
          <div
            className="flex-1 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowChannelList(false)}
          />

          {/* Sidebar */}
          <div className="w-80 bg-card border-l border-border flex flex-col max-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground">Contenido</h2>
              <button
                onClick={() => setShowChannelList(false)}
                className="p-1 hover:bg-muted rounded transition-colors"
              >
                <Menu className="w-5 h-5 text-foreground" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border">
              <button
                onClick={() => setActiveTab('vitile')}
                className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'vitile'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Vitile ({vitileChannels.length})
              </button>
              <button
                onClick={() => setActiveTab('custom')}
                className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'custom'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Canales ({customChannels.length})
              </button>
              <button
                onClick={() => setActiveTab('vod')}
                className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'vod'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                VOD ({vodContent.length + customVOD.length})
              </button>
            </div>

            {/* Content */}
            {viewMode === 'tv' && (
              <ChannelListAdvanced
                channels={displayChannels}
                selectedChannelId={selectedChannel?.id || null}
                onSelectChannel={handleSelectChannel}
                onRemoveChannel={activeTab === 'custom' ? handleRemoveChannel : undefined}
                customChannelIds={customChannelIds}
                onClose={() => setShowChannelList(false)}
              />
            )}

            {viewMode === 'vod' && (
              <div className="flex-1 overflow-hidden">
                <VODGrid
                  items={displayVOD}
                  onSelect={handleSelectVOD}
                  onAddFavorite={(item) => toggleFavorite(item.id)}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Channel Modal */}
      {showAddModal && (
        <AddChannelModal
          onClose={() => setShowAddModal(false)}
          onAddChannel={handleAddChannel}
          onAddFromM3U={handleAddFromM3U}
        />
      )}

      {/* Add VOD Modal */}
      {showAddVODModal && (
        <AddVODModal
          onClose={() => setShowAddVODModal(false)}
          onAddVOD={handleAddVOD}
          onAddFromM3U={handleAddVODFromM3U}
        />
      )}

      {/* Footer Info */}
      {currentItem && !loading && (
        <footer className="bg-card border-t border-border px-4 py-2 text-xs text-muted-foreground flex items-center justify-between">
          <p>
            Reproduciendo: <span className="text-foreground font-semibold">{currentItem.name}</span>
            {currentItem.category && (
              <> • {currentItem.category}</>
            )}
            {'type' in currentItem && (
              <> • {currentItem.type === 'movie' ? 'Película' : 'Serie'}</>
            )}
            {'year' in currentItem && currentItem.year && (
              <> • {currentItem.year}</>
            )}
            {currentItem.urls.length > 1 && (
              <> • {currentItem.urls.length} URLs</>
            )}
          </p>
          <button
            onClick={() => currentItem && toggleFavorite(currentItem.id)}
            className={`px-3 py-1 rounded transition-colors ${
              currentItem && isFavorite(currentItem.id)
                ? 'bg-red-500/20 text-red-400'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            }`}
            title="Marcar como favorito (F)"
          >
            {currentItem && isFavorite(currentItem.id) ? '❤️ Favorito' : '🤍 Agregar a favoritos'}
          </button>
        </footer>
      )}
    </div>
  );
}
