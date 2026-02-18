import { useState } from 'react';
import { X, Plus, Upload, Film, Tv } from 'lucide-react';
import { Button } from '@/components/ui/button';
import M3UPreviewModal from './M3UPreviewModal';
import { Channel } from '@/lib/types';
import { VODItem } from '@/hooks/useVODContent';

interface AddVODModalProps {
  onClose: () => void;
  onAddVOD: (
    name: string,
    url: string,
    type: 'movie' | 'series',
    options?: {
      year?: number;
      genre?: string;
      description?: string;
      duration?: string;
    }
  ) => void;
  onAddFromM3U: (content: string, type: 'movie' | 'series') => void;
}

type TabType = 'single' | 'm3u' | 'api';

export default function AddVODModal({
  onClose,
  onAddVOD,
  onAddFromM3U,
}: AddVODModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('single');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState<'movie' | 'series'>('movie');
  const [year, setYear] = useState('');
  const [genre, setGenre] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [m3uContent, setM3uContent] = useState('');
  const [m3uUrl, setM3uUrl] = useState('');
  const [m3uType, setM3uType] = useState<'movie' | 'series'>('movie');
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
          id: `vod_${Date.now()}_${Math.random()}`,
          name: currentName,
          category: currentCategory || 'VOD',
          urls: [line],
        };
        channels.push(channel);
        currentName = '';
        currentCategory = '';
      }
    }

    return channels;
  };

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('El nombre es requerido');
      return;
    }

    if (!url.trim()) {
      setError('La URL es requerida');
      return;
    }

    try {
      new URL(url);
    } catch {
      setError('La URL no es válida');
      return;
    }

    const options: any = {};
    if (year) options.year = parseInt(year);
    if (genre) options.genre = genre;
    if (description) options.description = description;
    if (duration) options.duration = duration;

    onAddVOD(name, url, type, options);
    setName('');
    setUrl('');
    setYear('');
    setGenre('');
    setDescription('');
    setDuration('');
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
        setError('No se encontraron items en el contenido M3U');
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
        setError('No se encontraron items en la lista M3U');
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
          setError('No se encontraron items en el archivo M3U');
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
    onAddFromM3U(m3uContent, m3uType);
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
          <h2 className="text-lg font-semibold text-foreground">Agregar Películas y Series</h2>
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
            Individual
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

          {/* Single Item Tab */}
          {activeTab === 'single' && (
            <form onSubmit={handleAddSingle} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Tipo *
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setType('movie')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded border transition-colors ${
                      type === 'movie'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                    }`}
                  >
                    <Film className="w-4 h-4" />
                    Película
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('series')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded border transition-colors ${
                      type === 'series'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                    }`}
                  >
                    <Tv className="w-4 h-4" />
                    Serie
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ej: Matrix (1999)"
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
                  placeholder="https://ejemplo.com/movie.m3u8"
                  className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Año
                  </label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2023"
                    className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Duración
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="120 min"
                    className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Género
                </label>
                <input
                  type="text"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  placeholder="ej: Acción, Drama"
                  className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Descripción
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Breve descripción..."
                  className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary h-20"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar {type === 'movie' ? 'Película' : 'Serie'}
              </Button>
            </form>
          )}

          {/* M3U Tab */}
          {activeTab === 'm3u' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Tipo de contenido
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setM3uType('movie')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded border transition-colors ${
                      m3uType === 'movie'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                    }`}
                  >
                    <Film className="w-4 h-4" />
                    Películas
                  </button>
                  <button
                    type="button"
                    onClick={() => setM3uType('series')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded border transition-colors ${
                      m3uType === 'series'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                    }`}
                  >
                    <Tv className="w-4 h-4" />
                    Series
                  </button>
                </div>
              </div>

              <form onSubmit={handleAddFromM3UContent} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Pegar contenido M3U
                  </label>
                  <textarea
                    value={m3uContent}
                    onChange={(e) => setM3uContent(e.target.value)}
                    placeholder="#EXTM3U&#10;#EXTINF:-1,Película 1&#10;https://ejemplo.com/movie1.m3u8"
                    className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary h-32 font-mono text-xs"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Vista Previa
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">o</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Subir archivo M3U
                </label>
                <input
                  type="file"
                  accept=".m3u,.m3u8"
                  onChange={handleFileUpload}
                  className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
              </div>
            </div>
          )}

          {/* URL Tab */}
          {activeTab === 'api' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Tipo de contenido
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setM3uType('movie')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded border transition-colors ${
                      m3uType === 'movie'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                    }`}
                  >
                    <Film className="w-4 h-4" />
                    Películas
                  </button>
                  <button
                    type="button"
                    onClick={() => setM3uType('series')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded border transition-colors ${
                      m3uType === 'series'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                    }`}
                  >
                    <Tv className="w-4 h-4" />
                    Series
                  </button>
                </div>
              </div>

              <form onSubmit={handleAddFromM3UUrl} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    URL de lista M3U
                  </label>
                  <input
                    type="url"
                    value={m3uUrl}
                    onChange={(e) => setM3uUrl(e.target.value)}
                    placeholder="https://ejemplo.com/movies.m3u"
                    className="w-full px-3 py-2 bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {loading ? 'Descargando...' : 'Descargar y Vista Previa'}
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
