import { useState, useEffect, useMemo } from 'react';
import { X, Play, Pause, Check, Trash2, Heart, Search, AlertCircle, Loader } from 'lucide-react';
import { Channel } from '@/lib/types';
import VideoPlayer from './VideoPlayer';

interface M3UPreviewModalProps {
  channels: Channel[];
  onClose: () => void;
  onSaveSelected: (channels: Channel[]) => void;
}

export default function M3UPreviewModal({
  channels,
  onClose,
  onSaveSelected,
}: M3UPreviewModalProps) {
  const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());
  const [currentPreviewChannel, setCurrentPreviewChannel] = useState<Channel | null>(
    channels.length > 0 ? channels[0] : null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [testingStatus, setTestingStatus] = useState<Record<string, 'testing' | 'ok' | 'error'>>({});

  // Filtrar canales según búsqueda
  const filteredChannels = useMemo(() => {
    if (!searchQuery.trim()) return channels;
    const query = searchQuery.toLowerCase();
    return channels.filter(ch => ch.name.toLowerCase().includes(query));
  }, [channels, searchQuery]);

  // Contar canales seleccionados
  const selectedCount = selectedChannels.size;
  const totalCount = channels.length;

  // Marcar/desmarcar canal
  const toggleChannel = (channelId: string) => {
    const newSelected = new Set(selectedChannels);
    if (newSelected.has(channelId)) {
      newSelected.delete(channelId);
    } else {
      newSelected.add(channelId);
    }
    setSelectedChannels(newSelected);
  };

  // Seleccionar/deseleccionar todos
  const toggleAll = () => {
    if (selectedCount === filteredChannels.length) {
      setSelectedChannels(new Set());
    } else {
      const allIds = new Set(filteredChannels.map(ch => ch.id));
      setSelectedChannels(allIds);
    }
  };

  // Guardar canales seleccionados
  const handleSave = () => {
    const selectedChannelsList = channels.filter(ch => selectedChannels.has(ch.id));
    if (selectedChannelsList.length > 0) {
      onSaveSelected(selectedChannelsList);
      onClose();
    }
  };

  // Marcar canal como OK después de prueba exitosa
  const markAsOk = (channelId: string) => {
    setTestingStatus(prev => ({
      ...prev,
      [channelId]: 'ok',
    }));
  };

  // Marcar canal como error
  const markAsError = (channelId: string) => {
    setTestingStatus(prev => ({
      ...prev,
      [channelId]: 'error',
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-6xl h-[90vh] bg-card rounded-lg border border-border flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div>
            <h2 className="text-xl font-bold text-foreground">Vista Previa de Canales</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Prueba los canales y selecciona los que deseas guardar ({selectedCount}/{totalCount})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-foreground" />
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden flex gap-4 p-4">
          {/* Left: Preview Player */}
          <div className="flex-1 flex flex-col bg-background rounded-lg border border-border overflow-hidden">
            {currentPreviewChannel ? (
              <>
                <div className="flex-1 overflow-hidden">
                  <VideoPlayer
                    urls={currentPreviewChannel.urls}
                    title={currentPreviewChannel.name}
                    channelId={currentPreviewChannel.id}
                  />
                </div>
                <div className="bg-card border-t border-border p-3">
                  <p className="text-sm font-semibold text-foreground">
                    {currentPreviewChannel.name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {currentPreviewChannel.category || 'Sin categoría'} • {currentPreviewChannel.urls.length} URLs
                  </p>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-muted-foreground">Selecciona un canal para previsualizar</p>
              </div>
            )}
          </div>

          {/* Right: Channel List */}
          <div className="w-80 flex flex-col bg-background rounded-lg border border-border overflow-hidden">
            {/* Search */}
            <div className="p-3 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar canales..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-muted border border-border rounded text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Select All */}
            <div className="px-3 py-2 border-b border-border flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCount === filteredChannels.length && filteredChannels.length > 0}
                  onChange={toggleAll}
                  className="w-4 h-4 rounded border border-border"
                />
                <span className="text-sm text-foreground font-medium">
                  Seleccionar todo ({filteredChannels.length})
                </span>
              </label>
            </div>

            {/* Channels List */}
            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {filteredChannels.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground text-sm">
                  No se encontraron canales
                </div>
              ) : (
                filteredChannels.map(channel => {
                  const isSelected = selectedChannels.has(channel.id);
                  const status = testingStatus[channel.id];

                  return (
                    <div
                      key={channel.id}
                      className={`p-3 transition-all hover:bg-muted/50 cursor-pointer ${
                        currentPreviewChannel?.id === channel.id ? 'bg-primary/20' : ''
                      }`}
                      onClick={() => setCurrentPreviewChannel(channel)}
                    >
                      <div className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            toggleChannel(channel.id);
                          }}
                          className="w-4 h-4 rounded border border-border mt-0.5"
                        />

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {channel.name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {channel.urls.length} URLs
                          </p>
                        </div>

                        {/* Status Indicator */}
                        {status && (
                          <div className="mt-0.5">
                            {status === 'ok' && (
                              <Check className="w-4 h-4 text-green-500" />
                            )}
                            {status === 'error' && (
                              <AlertCircle className="w-4 h-4 text-red-500" />
                            )}
                            {status === 'testing' && (
                              <Loader className="w-4 h-4 text-primary animate-spin" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border p-4 flex items-center justify-between bg-muted/30">
          <div className="text-sm text-muted-foreground">
            {selectedCount} de {totalCount} canales seleccionados
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={selectedCount === 0}
              className="px-4 py-2 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground rounded-lg transition-colors"
            >
              Guardar {selectedCount > 0 ? `(${selectedCount})` : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
