import { useEffect, useRef, useState, useMemo } from 'react';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, AlertCircle,
  Settings, Languages, Captions, Check, FastForward, Rewind, Cast, RefreshCw
} from 'lucide-react';
import Hls from 'hls.js';


declare global {
  interface Window {
    chrome: any;
    cast: any;
    __onGCastApiAvailable: (isAvailable: boolean) => void;
  }
}

interface VideoPlayerProps {
  urls: string[];
  title: string;
  channelId?: string;
  embedUrl?: string;
}

interface Track {
  id: number;
  name: string;
  lang?: string;
}

export default function VideoPlayer({ urls, title, channelId, embedUrl }: VideoPlayerProps) {
  // --- IFRAME MODE: use embedded player for sports channels (sandbox blocks ads) ---
  if (embedUrl) {
    return <IframePlayer embedUrl={embedUrl} title={title} />;
  }

  // --- HLS MODE: native player ---
  return <HlsPlayer urls={urls} title={title} channelId={channelId} />;
}

function IframePlayer({ embedUrl, title }: { embedUrl: string; title: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.() || (containerRef.current as any).webkitRequestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.() || (document as any).webkitExitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const reloadIframe = () => setIframeKey(prev => prev + 1);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    document.addEventListener('webkitfullscreenchange', handler);
    return () => {
      document.removeEventListener('fullscreenchange', handler);
      document.removeEventListener('webkitfullscreenchange', handler);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full bg-black flex flex-col overflow-hidden">
      {/* Top bar with more controls */}
      <div className="absolute top-0 left-0 right-0 z-[80] bg-gradient-to-b from-black/90 via-black/40 to-transparent p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.8)]" />
          <div className="flex flex-col">
            <span className="text-white font-black text-xs uppercase tracking-tight">{title}</span>
            <span className="text-primary text-[8px] font-black uppercase tracking-widest">Señal Alternativa</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={reloadIframe}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg backdrop-blur-md border border-white/10 transition-all active:scale-95"
            title="Recargar señal"
          >
            <RefreshCw size={14} className="text-white" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg backdrop-blur-md border border-white/10 transition-all"
          >
            {isFullscreen ? <Minimize size={14} className="text-white" /> : <Maximize size={14} className="text-white" />}
          </button>
        </div>
      </div>

      <div className="flex-1 w-full h-full relative overflow-hidden">
        <iframe
          key={iframeKey}
          src={embedUrl}
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-forms allow-modals"
        />
      </div>

      {/* Overlay for mobile touch protection (optional, depends on if user wants interaction with iframe) */}
      <div className="absolute bottom-4 right-4 z-[80] lg:hidden pointer-events-none opacity-50">
        <p className="text-white/20 text-[8px] font-black uppercase">Modo Iframe</p>
      </div>
    </div>
  );
}

function HlsPlayer({ urls, title, channelId }: { urls: string[]; title: string; channelId?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUrlIndex, setCurrentUrlIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());


  // Timeline State
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLive, setIsLive] = useState(false);

  // Audio/Subtitle State
  const [audioTracks, setAudioTracks] = useState<Track[]>([]);
  const [subtitleTracks, setSubtitleTracks] = useState<Track[]>([]);
  const [currentAudioTrack, setCurrentAudioTrack] = useState(-1);
  const [currentSubtitleTrack, setCurrentSubtitleTrack] = useState(-1);
  const [showSettings, setShowSettings] = useState<'none' | 'audio' | 'subtitles'>('none');

  // Cast State
  const [isCastAvailable, setIsCastAvailable] = useState(false);
  const [isCasting, setIsCasting] = useState(false);

  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const urlAttemptRef = useRef(0);

  const allAvailableUrls = urls;

  const currentUrl = useMemo(() => {
    let urlToTry = currentUrlIndex;
    while (urlToTry < allAvailableUrls.length && failedUrls.has(allAvailableUrls[urlToTry])) {
      urlToTry++;
    }
    return allAvailableUrls[urlToTry] || allAvailableUrls[0];
  }, [allAvailableUrls, currentUrlIndex, failedUrls]);

  // Handle Chromecast Availability
  useEffect(() => {
    window.__onGCastApiAvailable = (isAvailable: boolean) => {
      if (isAvailable) {
        setIsCastAvailable(true);
        const sessionContext = window.cast.framework.CastContext.getInstance();
        sessionContext.setOptions({
          receiverApplicationId: window.chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
          autoJoinPolicy: window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED
        });
      }
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || urls.length === 0) return;

    setError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioTracks([]);
    setSubtitleTracks([]);

    // Cleanup previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const urlToLoad = currentUrl;

    const handleStreamError = () => {
      const newFailedUrls = new Set(failedUrls);
      newFailedUrls.add(urlToLoad);
      setFailedUrls(newFailedUrls);
      setIsPlaying(false);

      if (newFailedUrls.size < allAvailableUrls.length) {
        setCurrentUrlIndex((prev) => (prev + 1) % allAvailableUrls.length);
      } else {
        setError('Todas las señales han fallado. Intenta de nuevo más tarde.');
      }
    };

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 60
      });

      hlsRef.current = hls;
      hls.loadSource(urlToLoad);
      hls.attachMedia(video);

      const updateTracks = () => {
        if (!hlsRef.current) return;

        const audio = hlsRef.current.audioTracks.map((t, i) => ({
          id: i,
          name: t.name || t.lang || `Audio ${i + 1}`,
          lang: t.lang
        }));
        setAudioTracks(audio);
        setCurrentAudioTrack(hlsRef.current.audioTrack);

        const subs = hlsRef.current.subtitleTracks.map((t, i) => ({
          id: i,
          name: t.name || t.lang || `Subtítulo ${i + 1}`,
          lang: t.lang
        }));
        setSubtitleTracks(subs);
        setCurrentSubtitleTrack(hlsRef.current.subtitleTrack);
      };

      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        video.play().catch(() => setIsPlaying(false));
        setIsPlaying(true);
        setError(null);
        updateTracks();
      });

      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, updateTracks);
      hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, updateTracks);

      hls.on(Hls.Events.LEVEL_LOADED, (event, data) => {
        setIsLive(data.details.live);
        setDuration(data.details.totalduration);
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              handleStreamError();
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = urlToLoad;
      video.addEventListener('loadedmetadata', () => {
        setDuration(video.duration);
        setIsLive(video.duration === Infinity);
        video.play();
        setIsPlaying(true);
      });
      video.addEventListener('error', handleStreamError);
    }

    const timeUpdate = () => setCurrentTime(video.currentTime);
    const durationChange = () => setDuration(video.duration);

    video.addEventListener('timeupdate', timeUpdate);
    video.addEventListener('durationchange', durationChange);

    return () => {
      video.removeEventListener('timeupdate', timeUpdate);
      video.removeEventListener('durationchange', durationChange);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [urls, currentUrl]);

  const togglePlay = async () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await videoRef.current.play();
        setIsPlaying(true);
      } catch { }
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
      containerRef.current.requestFullscreen?.() || (containerRef.current as any).webkitRequestFullscreen?.();
    } else {
      document.exitFullscreen?.() || (document as any).webkitExitFullscreen?.();
    }
    setIsFullscreen(!isFullscreen);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds === Infinity) return '00:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const parts = [mins.toString().padStart(2, '0'), secs.toString().padStart(2, '0')];
    if (hrs > 0) parts.unshift(hrs.toString().padStart(2, '0'));
    return parts.join(':');
  };

  const changeAudioTrack = (index: number) => {
    if (hlsRef.current) {
      hlsRef.current.audioTrack = index;
      setCurrentAudioTrack(index);
    }
    setShowSettings('none');
  };

  const changeSubtitleTrack = (index: number) => {
    if (hlsRef.current) {
      hlsRef.current.subtitleTrack = index;
      setCurrentSubtitleTrack(index);
    }
    setShowSettings('none');
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
    }
  };

  const handleCast = () => {
    if (!isCastAvailable) {
      // Intento remoto genérico si el navegador lo soporta (ej: Safari Remote Playback)
      if (videoRef.current && (videoRef.current as any).remote) {
        (videoRef.current as any).remote.prompt();
      }
      return;
    }

    const castContext = window.cast.framework.CastContext.getInstance();
    castContext.requestSession().then(() => {
      const session = castContext.getCurrentSession();
      if (session) {
        setIsCasting(true);
        setIsPlaying(false);
        videoRef.current?.pause();

        const mediaInfo = new window.chrome.cast.media.MediaInfo(currentUrl, 'application/x-mpegurl');
        mediaInfo.metadata = new window.chrome.cast.media.GenericMediaMetadata();
        mediaInfo.metadata.title = title;
        mediaInfo.streamType = isLive ? window.chrome.cast.media.StreamType.LIVE : window.chrome.cast.media.StreamType.BUFFERED;

        const request = new window.chrome.cast.media.LoadRequest(mediaInfo);
        session.loadMedia(request).then(
          () => console.log('Cast Success'),
          (err: any) => {
            console.error('Cast Error', err);
            setIsCasting(false);
          }
        );
      }
    }).catch((err: any) => {
      console.error('Cast Provider Error', err);
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-black group overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video ref={videoRef} className="w-full h-full object-contain" crossOrigin="anonymous" />


      {/* Timeline overlay */}
      <div className={`absolute bottom-0 left-0 right-0 p-4 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        {!isLive && duration > 0 && !isCasting && (
          <div className="group/timeline relative w-full h-6 flex items-center mb-2">
            <input
              type="range"
              min="0"
              max={duration}
              value={currentTime}
              onChange={handleSeek}
              className="absolute w-full h-1 bg-white/30 rounded-full appearance-none cursor-pointer accent-primary group-hover/timeline:h-2 transition-all"
            />
            <div
              className="absolute h-1 bg-primary rounded-full pointer-events-none group-hover/timeline:h-2 transition-all"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={togglePlay} className="text-white hover:text-primary transition-colors">
              {isPlaying ? <Pause size={24} /> : <Play size={24} className="fill-current" />}
            </button>
            <div className="flex items-center gap-2">
              <button onClick={toggleMute} className="text-white hover:text-primary transition-colors">
                {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
              </button>
              <div className="text-white text-xs font-medium">
                {isLive ? (
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse" /> EN VIVO
                  </span>
                ) : (
                  <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
                )}
              </div>
            </div>
            <span className="text-white text-sm font-semibold truncate max-w-[200px] md:max-w-md hidden sm:block">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Cast Button */}
            <button
              onClick={handleCast}
              className={`p-2 rounded-full transition-colors ${isCasting ? 'text-primary' : 'text-white hover:bg-white/10'}`}
              title="Transmitir a TV"
            >
              <Cast size={20} />
            </button>

            {/* Audio Tracks Menu */}
            {audioTracks.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowSettings(showSettings === 'audio' ? 'none' : 'audio')}
                  className={`p-2 rounded-full transition-colors ${showSettings === 'audio' ? 'bg-primary text-white' : 'text-white hover:bg-white/10'}`}
                  title="Idioma"
                >
                  <Languages size={20} />
                </button>
                {showSettings === 'audio' && (
                  <div className="absolute bottom-12 right-0 bg-black/90 backdrop-blur-md border border-white/20 rounded-lg py-2 min-w-[150px] shadow-2xl z-50">
                    <div className="px-3 py-1 text-[10px] text-white/50 uppercase font-bold border-b border-white/10 mb-1">Idioma de Audio</div>
                    {audioTracks.map((track) => (
                      <button
                        key={track.id}
                        onClick={() => changeAudioTrack(track.id)}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm text-white hover:bg-primary/20 transition-colors"
                      >
                        {track.name}
                        {currentAudioTrack === track.id && <Check size={14} className="text-primary" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Subtitles Menu */}
            {subtitleTracks.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowSettings(showSettings === 'subtitles' ? 'none' : 'subtitles')}
                  className={`p-2 rounded-full transition-colors ${showSettings === 'subtitles' ? 'bg-primary text-white' : 'text-white hover:bg-white/10'}`}
                  title="Subtítulos"
                >
                  <Captions size={20} />
                </button>
                {showSettings === 'subtitles' && (
                  <div className="absolute bottom-12 right-0 bg-black/90 backdrop-blur-md border border-white/20 rounded-lg py-2 min-w-[150px] shadow-2xl z-50">
                    <div className="px-3 py-1 text-[10px] text-white/50 uppercase font-bold border-b border-white/10 mb-1">Subtítulos</div>
                    <button
                      onClick={() => changeSubtitleTrack(-1)}
                      className="w-full flex items-center justify-between px-4 py-2 text-sm text-white hover:bg-primary/20 transition-colors"
                    >
                      Desactivados
                      {currentSubtitleTrack === -1 && <Check size={14} className="text-primary" />}
                    </button>
                    {subtitleTracks.map((track) => (
                      <button
                        key={track.id}
                        onClick={() => changeSubtitleTrack(track.id)}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm text-white hover:bg-primary/20 transition-colors"
                      >
                        {track.name}
                        {currentSubtitleTrack === track.id && <Check size={14} className="text-primary" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button onClick={toggleFullscreen} className="text-white hover:text-primary transition-colors p-1">
              {isFullscreen ? <Minimize size={24} /> : <Maximize size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Big Center Play Button Overlay */}
      {!isPlaying && !error && !isCasting && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer" onClick={togglePlay}>
          <div className="p-6 rounded-full bg-primary/80 backdrop-blur-sm text-white transform hover:scale-110 transition-transform shadow-2xl">
            <Play size={48} className="fill-current" />
          </div>
        </div>
      )}

      {/* Casting Overlay */}
      {isCasting && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 p-6 text-center">
          <div className="p-8 rounded-full bg-primary/20 animate-pulse mb-6">
            <Cast size={64} className="text-primary" />
          </div>
          <h3 className="text-white text-2xl font-black mb-2 uppercase tracking-tighter">Transmitiendo a tu TV</h3>
          <p className="text-white/60 text-sm max-w-sm">
            Controla la reproducción directamente desde este dispositivo mientras disfrutas del contenido en la pantalla grande.
          </p>
          <button
            onClick={() => {
              const castContext = window.cast.framework.CastContext.getInstance();
              castContext.getCurrentSession()?.endSession(true);
              setIsCasting(false);
            }}
            className="mt-8 bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full text-xs font-bold uppercase transition-all"
          >
            Detener Transmisión
          </button>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-6 text-center">
          <AlertCircle size={48} className="text-red-500 mb-4" />
          <h3 className="text-white text-xl font-bold mb-2">Error de Reproducción</h3>
          <p className="text-white/60 text-sm mb-6 max-w-sm">{error}</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => {
                setCurrentUrlIndex(prev => (prev + 1) % allAvailableUrls.length);
                setError(null);
              }}
              className="bg-primary text-white px-6 py-2 rounded-full font-semibold hover:bg-primary/80 transition-colors"
            >
              Probar otra fuente
            </button>
            <button
              onClick={() => window.location.reload()}
              className="bg-white/10 text-white px-6 py-2 rounded-full font-semibold hover:bg-white/20 transition-colors"
            >
              Recargar App
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
