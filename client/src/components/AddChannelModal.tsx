import { useState } from 'react';
import { X, Plus, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import M3UPreviewModal from './M3UPreviewModal';
import { Channel } from '@/lib/types';

interface AddChannelModalProps {
  onClose: () => void;
  onAddChannel: (name: string, url: string, category?: string) => void;
  onAddFromM3U: (content: string) => void;
}

type TabType = 'single' | 'm3u' | 'api';

export default function AddChannelModal({
  onClose,
  onAddChannel,
  onAddFromM3U,
}: AddChannelModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('single');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('');
  const [m3uContent, setM3uContent] = useState('');
  const [m3uUrl, setM3uUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewChannels, setPreviewChannels] = useState<Channel[] | null>(null);

  // Parsear contenido M3U
  const parseM3U = (content: string): Channel[] => {
    const lines = content.split('\n');
    const channels: Channel[] = [];
    let currentName = '';
    let currentCategory = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (line.startsWith('#EXTINF:')) {
        const match = line.match(/#EXTINF:.*,\s*(.+?)(?:\s*\|(.+))?$/);
        if (match) {
          currentName = match[1].trim();
          currentCategory = match[2]?.trim() || '';
        }
      } else if (line && !line.startsWith('#') && currentName) {
        const channel: Channel = {
          id: `custom_${Date.now()}_${Math.random()}`,
          name: currentName,
          category: currentCategory || 'Personalizados',
          urls: [line],
        };
        channels.push(channel);
        currentName = '';
        currentCategory = '';
      }
    }

    return channels;
  };

  const handleAddSingleChannel = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('El nombre del canal es requerido');
      return;
    }

    if (!url.trim()) {
      setError('La URL del canal es requerida');
      return;
    }

    try {
      new URL(url);
    } catch {
      setError('La URL no es válida');
      return;
    }

    onAddChannel(name, url, category || undefined);
    setName('');
    setUrl('');
    setCategory('');
    onClose();
  };

  const handleAddFromM3UContent = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!m3uContent.trim()) {
      setError('Debes pegar el contenido M3U');
      return;
    }

    try {
      const channels = parseM3U(m3uContent);
      if (channels.length === 0) {
        setError('No se encontraron canales en el contenido M3U');
        return;
      }
      setPreviewChannels(channels);
    } catch (err) {
      setError('Error al procesar el archivo M3U');
    }
  };

  const handleAddFromM3UUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!m3uUrl.trim()) {
      setError('Debes ingresar una URL de lista M3U');
      return;
    }

    try {
      new URL(m3uUrl);
    } catch {
      setError('La URL no es válida');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(m3uUrl);
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const content = await response.text();
      const channels = parseM3U(content);
      if (channels.length === 0) {
        setError('No se encontraron canales en la lista M3U');
        return;
      }
      setPreviewChannels(channels);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al descargar la lista M3U'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    const reader = new FileReader();

    reader.onload = (event) => {
      const content = event.target?.result as string;
      try {
        const channels = parseM3U(content);
        if (channels.length === 0) {
          setError('No se encontraron canales en el archivo M3U');
          return;
        }
        setPreviewChannels(channels);
      } catch (err) {
        setError('Error al procesar el archivo M3U');
      }
    };

    reader.onerror = () => {
      setError('Error al leer el archivo');
    };

    reader.readAsText(file);
  };

  const handleSaveFromPreview = (selectedChannels: Channel[]) => {
    // Convertir canales seleccionados a formato M3U y agregar
    let m3uContent = '#EXTM3U\n';
    selectedChannels.forEach(channel => {
      m3uContent += `#EXTINF:-1,${channel.name}\n`;
      m3uContent += `${channel.urls[0]}\n`;
    });
    onAddFromM3U(m3uContent);
    setPreviewChannels(null);
    setM3uContent('');
    setM3uUrl('');
    onClose();
  };

  // Mostrar modal de vista previa
  if (previewChannels) {
    return (
      <M3UPreviewModal
        channels={previewChannels}
        onClose={() => setPreviewChannels(null)}
        onSaveSelected={handleSaveFromPreview}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card">
          <h2 className="text-lg font-semibold text-foreground">Agregar Canales</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('single')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'single'
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Canal Individual
          </button>
          <button
            onClick={() => setActiveTab('m3u')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'm3u'
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Lista M3U
          </button>
          <button
            onClick={() => setActiveTab('api')}
            className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'api'
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Desde URL
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Single Channel Tab */}
          {activeTab === 'single' && (
            <form onSubmit={handleAddSingleChannel} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Nombre del Canal *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ej: Mi Canal"
                  className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  URL del Stream *
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://ejemplo.com/stream.m3u8"
                  className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Categoría (opcional)
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="ej: Noticias"
                  className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Canal
              </Button>
            </form>
          )}

          {/* M3U Tab */}
          {activeTab === 'm3u' && (
            <div className="space-y-4">
              {/* Paste M3U Content */}
              <form onSubmit={handleAddFromM3UContent} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Pegar contenido M3U
                  </label>
                  <textarea
                    value={m3uContent}
                    onChange={(e) => setM3uContent(e.target.value)}
                    placeholder="#EXTM3U&#10;#EXTINF:-1,Canal 1&#10;https://ejemplo.com/stream1.m3u8&#10;#EXTINF:-1,Canal 2&#10;https://ejemplo.com/stream2.m3u8"
                    className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary h-32 font-mono text-xs"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Vista Previa
                </Button>
              </form>

              {/* File Upload */}
              <div className="border-t border-border pt-4">
                <label className="block text-sm font-medium text-foreground mb-2">
                  O cargar archivo M3U
                </label>
                <label className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-border rounded cursor-pointer hover:border-primary transition-colors">
                  <div className="flex flex-col items-center">
                    <Upload className="w-5 h-5 text-muted-foreground mb-1" />
                    <span className="text-sm text-muted-foreground">
                      Haz clic para seleccionar archivo
                    </span>
                  </div>
                  <input
                    type="file"
                    accept=".m3u,.m3u8"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}

          {/* API/URL Tab */}
          {activeTab === 'api' && (
            <form onSubmit={handleAddFromM3UUrl} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  URL de Lista M3U *
                </label>
                <input
                  type="url"
                  value={m3uUrl}
                  onChange={(e) => setM3uUrl(e.target.value)}
                  placeholder="https://ejemplo.com/lista.m3u"
                  className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Ingresa la URL de una lista M3U o API que devuelva contenido en formato M3U.
              </p>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
              >
                {loading ? 'Descargando...' : 'Descargar y Previsualizar'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
