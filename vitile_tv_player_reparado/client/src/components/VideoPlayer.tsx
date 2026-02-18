import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, AlertCircle } from 'lucide-react';

interface VideoPlayerProps {
  urls: string[];
  title: string;
  channelId?: string;
}

export default function VideoPlayer({ urls, title, channelId }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUrlIndex, setCurrentUrlIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const [attemptCount, setAttemptCount] = useState(0);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const urlAttemptRef = useRef(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || urls.length === 0) return;

    setError(null);
    setIsPlaying(false);
    
    // Encontrar la primera URL que no ha fallado
    let urlToTry = currentUrlIndex;
    while (urlToTry < urls.length && failedUrls.has(urls[urlToTry])) {
      urlToTry++;
    }

    // Si todas las URLs han fallado, reintentar desde el principio
    if (urlToTry >= urls.length) {
      if (failedUrls.size === urls.length) {
        setError('Todas las URLs de este canal no están disponibles');
        return;
      }
      urlToTry = 0;
      setFailedUrls(new Set());
    }

    setCurrentUrlIndex(urlToTry);
    const urlToLoad = urls[urlToTry];
    
    // Cargar el stream
    video.src = urlToLoad;
    video.load();
    
    // Manejadores de eventos
    const handleCanPlay = async () => {
      try {
        await video.play();
        setIsPlaying(true);
        setError(null);
        setAttemptCount(0);
        urlAttemptRef.current = 0;
      } catch (err) {
        handleStreamError();
      }
    };

    const handleError = () => {
      handleStreamError();
    };

    const handleStreamError = () => {
      const newFailedUrls = new Set(failedUrls);
      newFailedUrls.add(urlToLoad);
      setFailedUrls(newFailedUrls);
      setIsPlaying(false);
      setAttemptCount(prev => prev + 1);

      if (newFailedUrls.size < urls.length) {
        urlAttemptRef.current++;
        if (urlAttemptRef.current < urls.length) {
          const nextIndex = (currentUrlIndex + 1) % urls.length;
          setCurrentUrlIndex(nextIndex);
          const nextUrl = urls[nextIndex];
          if (!newFailedUrls.has(nextUrl)) {
            setTimeout(() => {
              video.src = nextUrl;
              video.load();
            }, 500);
          }
        }
      } else {
        setError('Todas las URLs no estan disponibles. Intenta otro canal.');
      }
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    
    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
    };
  }, [urls, currentUrlIndex, failedUrls]);

  const togglePlay = async () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await videoRef.current.play();
        setIsPlaying(true);
      } catch {
        // Error al reproducir
      }
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  const handleMouseLeave = () => {
    if (isPlaying) {
      setShowControls(false);
    }
  };

  const tryNextUrl = () => {
    const nextIndex = (currentUrlIndex + 1) % urls.length;
    setCurrentUrlIndex(nextIndex);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-black group"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        crossOrigin="anonymous"
      />

      {/* Center Play Button (when paused) */}
      {!isPlaying && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 group cursor-pointer" onClick={togglePlay}>
          <button
            className="p-6 rounded-full bg-primary hover:bg-primary/90 transition-all duration-200 transform hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/50"
          >
            <Play className="w-12 h-12 text-white fill-white" />
          </button>
        </div>
      )}

      {/* Loading State */}
      {!isPlaying && !error && (
        <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/50 px-3 py-2 rounded-lg">
          <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          <span className="text-xs text-white">Cargando...</span>
        </div>
      )}

      {/* Error Message with Retry */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-3" />
            <p className="text-white text-lg font-semibold mb-2">Error</p>
            <p className="text-white/70 text-sm mb-4">{error}</p>
            {failedUrls.size < urls.length && (
              <button
                onClick={tryNextUrl}
                className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded transition-colors text-sm"
              >
                Intentar siguiente URL
              </button>
            )}
          </div>
        </div>
      )}

      {/* URL Status Badge */}
      {urls.length > 1 && !error && (
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 px-3 py-2 rounded-lg">
          <span className="text-xs text-white">
            URL {currentUrlIndex + 1}/{urls.length}
          </span>
        </div>
      )}

      {/* Control Bar */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="p-4 flex items-center justify-between">
          {/* Left Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="p-2 hover:bg-white/20 rounded transition-colors"
              title={isPlaying ? 'Pausar' : 'Reproducir'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white fill-white" />
              )}
            </button>

            <button
              onClick={toggleMute}
              className="p-2 hover:bg-white/20 rounded transition-colors"
              title={isMuted ? 'Activar sonido' : 'Silenciar'}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-white" />
              ) : (
                <Volume2 className="w-5 h-5 text-white" />
              )}
            </button>

            <span className="text-white text-sm ml-2 truncate max-w-xs">
              {title}
            </span>
          </div>

          {/* Right Controls */}
          <button
            onClick={toggleFullscreen}
            className="p-2 hover:bg-white/20 rounded transition-colors"
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {isFullscreen ? (
              <Minimize className="w-5 h-5 text-white" />
            ) : (
              <Maximize className="w-5 h-5 text-white" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
