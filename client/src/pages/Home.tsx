import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import VideoPlayer from '@/components/VideoPlayer';
import AddChannelModal from '@/components/AddChannelModal';
import AddVODModal from '@/components/AddVODModal';
import { useM3UParser } from '@/hooks/useM3UParser';
import { useCustomChannels } from '@/hooks/useCustomChannels';
import { useVODContent } from '@/hooks/useVODContent';
import { useCustomVOD } from '@/hooks/useCustomVOD';
import { useFavoritesAndHistory } from '@/hooks/useFavoritesAndHistory';
import { Channel, VODItem } from '@/lib/types';
import Sidebar from '@/components/Sidebar';
import HeroSection from '@/components/HeroSection';
import LiveChannelRow from '@/components/LiveChannelRow';
import ContentRow from '@/components/ContentRow';
import RadioStationsGrid from '@/components/RadioStationsGrid';
import MobileBottomNav from '@/components/MobileBottomNav';
import AnimatedSection from '@/components/AnimatedSection';
import { SkeletonHero, SkeletonChannelRow, SkeletonContentRow, SkeletonRadioGrid } from '@/components/SkeletonLoaders';
import GlobalSearch from '@/components/GlobalSearch';
import { useSportsChannels } from '@/hooks/useSportsChannels';
import MobileTopTabs from '@/components/MobileTopTabs';
import { useContent } from '@/hooks/useContent';

const VITILE_M3U_URL = 'https://gist.githubusercontent.com/frantdse/f6989518c73826ade6734c63c367af4c/raw/';

type TabType = 'vitile' | 'custom' | 'movies' | 'series' | 'radio' | 'search' | 'profile';

export default function Home() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddVODModal, setShowAddVODModal] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [selectedVOD, setSelectedVOD] = useState<VODItem | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('vitile');
  const [isPlayerVisible, setIsPlayerVisible] = useState(false);

  // Cargar canales de Vitile
  const { channels: vitileChannels, loading: vitileLoading } = useM3UParser(VITILE_M3U_URL);

  // Cargar canales personalizados
  const { customChannels, addChannelWithUrl, addChannelsFromM3U } = useCustomChannels();

  // Cargar contenido VOD
  const { vodContent, loading: vodLoading } = useVODContent();
  const { customVOD, addVODWithUrl, addVODFromM3U } = useCustomVOD();

  // Canales de deportes
  const sportsChannels = useSportsChannels();

  // Favoritos e historial
  const { addToHistory } = useFavoritesAndHistory();

  const handleSelectChannel = (channel: Channel) => {
    setSelectedChannel(channel);
    setSelectedVOD(null);
    addToHistory(channel.id, channel.name);
    // Trigger entrance animation
    setTimeout(() => setIsPlayerVisible(true), 50);
  };

  const handleSelectVOD = (item: VODItem) => {
    setSelectedVOD(item);
    setSelectedChannel(null);
    addToHistory(item.id, item.name);
    setTimeout(() => setIsPlayerVisible(true), 50);
  };

  const handleClosePlayer = () => {
    setIsPlayerVisible(false);
    // Wait for exit animation before unmounting
    setTimeout(() => {
      setSelectedChannel(null);
      setSelectedVOD(null);
    }, 400);
  };

  const handleAddChannel = (name: string, url: string, category?: string) => {
    addChannelWithUrl(name, url, category);
    setShowAddModal(false);
  };

  const handleAddFromM3U = (content: string) => {
    addChannelsFromM3U(content);
    setShowAddModal(false);
  };

  const handleAddVOD = (
    name: string,
    url: string,
    type: 'movie' | 'series',
    options?: any
  ) => {
    addVODWithUrl(name, url, type, options);
    setShowAddVODModal(false);
  };

  const handleAddVODFromM3U = (content: string, type: 'movie' | 'series') => {
    addVODFromM3U(content, type);
    setShowAddVODModal(false);
  };

  // Cargar contenido global de Supabase
  const { channels: globalChannels, movies: globalMovies, series: globalSeries, loading: globalLoading } = useContent();

  const loading = vitileLoading || vodLoading || globalLoading;

  // Combinar canales (Vitile + Global + Deportes + Custom)
  const allChannels = [...sportsChannels, ...globalChannels, ...vitileChannels, ...customChannels];

  // Combinar Películas y Series
  const movies = [...globalMovies, ...vodContent, ...customVOD].filter(item => item.type === 'movie');
  const series = [...globalSeries, ...vodContent, ...customVOD].filter(item => item.type === 'series');

  // Filter radio stations from vitile and global channels
  const radioStations = allChannels.filter(ch =>
    ch.category?.toLowerCase().includes('radio') ||
    ch.name.toLowerCase().includes('radio') ||
    ch.name.toLowerCase().includes('fm') ||
    ch.name.toLowerCase().includes('am')
  );

  const currentPlaying = selectedChannel || selectedVOD;

  return (
    <div className="flex min-h-screen bg-background text-foreground font-display">
      {/* Sidebar fixed */}
      <Sidebar activeTab={activeTab} onTabChange={(tab) => {
        setActiveTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }} />

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-64 overflow-x-hidden min-h-screen pb-28 lg:pb-0 safe-top">
        {/* Mobile Filter Tabs - Only visible on mobile when player is closed */}
        {!(currentPlaying && isPlayerVisible) && (
          <MobileTopTabs activeTab={activeTab} onTabChange={setActiveTab} />
        )}

        {loading ? (
          /* ===== SKELETON LOADING STATE ===== */
          <div className="relative">
            <SkeletonHero />
            <div className="px-3 md:px-8 lg:px-12 2xl:px-20 relative z-10 space-y-8 md:space-y-16 pb-32 -mt-16">
              <SkeletonChannelRow />
              <SkeletonContentRow />
              <SkeletonRadioGrid />
              <SkeletonContentRow />
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* ===== VIDEO PLAYER OVERLAY with animated transition ===== */}
            {currentPlaying && (
              <div
                className="fixed inset-0 z-[60] bg-background transition-all duration-500 ease-out"
                style={{
                  opacity: isPlayerVisible ? 1 : 0,
                  transform: isPlayerVisible ? 'scale(1)' : 'scale(0.95)',
                }}
              >
                <VideoPlayer
                  urls={currentPlaying.urls}
                  title={currentPlaying.name}
                  channelId={currentPlaying.id}
                  embedUrl={(currentPlaying as any).embedUrl}
                />
                <button
                  onClick={handleClosePlayer}
                  className="absolute top-4 left-4 md:top-6 md:left-6 2xl:top-10 2xl:left-10 z-[70] bg-black/40 hover:bg-black/70 backdrop-blur-md text-white p-2.5 md:p-3 2xl:p-4 rounded-full transition-all flex items-center gap-2 group border border-white/10 safe-top"
                >
                  <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 2xl:w-8 2xl:h-8 group-hover:-translate-x-1 transition-transform" />
                  <span className="pr-1 md:pr-2 font-black text-xs md:text-sm 2xl:text-base uppercase tracking-tight hidden md:inline">Volver</span>
                </button>
              </div>
            )}

            {/* ===== HERO CAROUSEL ===== */}
            {(activeTab === 'vitile' || activeTab === 'movies' || activeTab === 'series') && (
              <HeroSection
                movies={movies}
                channels={allChannels}
                onPlayMovie={handleSelectVOD}
                onPlayChannel={handleSelectChannel}
              />
            )}

            {/* ===== CONTENT LAYERS with scroll animations ===== */}
            <div className={`px-3 md:px-8 lg:px-12 2xl:px-20 relative z-10 space-y-6 md:space-y-14 lg:space-y-16 2xl:space-y-20 pb-32 ${(activeTab === 'vitile' || activeTab === 'movies' || activeTab === 'series') ? '-mt-8 md:-mt-16' : 'pt-20 md:pt-24'}`}>

              {/* TV EN VIVO */}
              {(activeTab === 'vitile' || activeTab === 'custom') && (
                <AnimatedSection delay={0}>
                  <LiveChannelRow
                    title={activeTab === 'custom' ? "TODOS LOS CANALES" : "TV EN VIVO"}
                    channels={allChannels}
                    limit={activeTab === 'vitile' ? 12 : undefined}
                    onSelect={handleSelectChannel}
                  />
                </AnimatedSection>
              )}

              {/* PELÍCULAS */}
              {(activeTab === 'vitile' || activeTab === 'movies') && (
                <AnimatedSection delay={100}>
                  <ContentRow
                    title={activeTab === 'movies' ? "CATÁLOGO DE PELÍCULAS" : "PELÍCULAS TENDENCIA"}
                    items={movies}
                    limit={activeTab === 'vitile' ? 12 : undefined}
                    onSelect={handleSelectVOD}
                  />
                </AnimatedSection>
              )}

              {/* RADIO */}
              {(activeTab === 'vitile' || activeTab === 'radio') && (
                <AnimatedSection delay={200}>
                  <RadioStationsGrid
                    stations={radioStations}
                    onSelect={handleSelectChannel}
                  />
                </AnimatedSection>
              )}

              {/* SERIES */}
              {(activeTab === 'vitile' || activeTab === 'series') && (
                <AnimatedSection delay={300}>
                  <ContentRow
                    title={activeTab === 'series' ? "SERIES POPULARES" : "SERIES"}
                    items={series}
                    limit={activeTab === 'vitile' ? 12 : undefined}
                    onSelect={handleSelectVOD}
                  />
                </AnimatedSection>
              )}

              {/* Búsqueda Global */}
              {activeTab === 'search' && (
                <AnimatedSection>
                  <GlobalSearch
                    channels={allChannels}
                    movies={movies}
                    series={series}
                    onSelectChannel={handleSelectChannel}
                    onSelectVOD={handleSelectVOD}
                  />
                </AnimatedSection>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        className={currentPlaying && isPlayerVisible ? 'translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}
      />

      {/* Modales */}
      {showAddModal && (
        <AddChannelModal
          onClose={() => setShowAddModal(false)}
          onAddChannel={handleAddChannel}
          onAddFromM3U={handleAddFromM3U}
        />
      )}
      {showAddVODModal && (
        <AddVODModal
          onClose={() => setShowAddVODModal(false)}
          onAddVOD={handleAddVOD}
          onAddFromM3U={handleAddVODFromM3U}
        />
      )}
    </div>
  );
}
