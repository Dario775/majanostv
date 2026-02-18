import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Plus, ChevronLeft, ChevronRight, Volume2, VolumeX, Info } from 'lucide-react';
import { VODItem, Channel } from '@/lib/types';

interface HeroSlide {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    badge: string;
    badgeColor: string;
    image: string;
    gradient: string;
    accentColor: string;
    onPlay: () => void;
}

interface HeroSectionProps {
    movies: VODItem[];
    channels: Channel[];
    onPlayMovie: (item: VODItem) => void;
    onPlayChannel: (channel: Channel) => void;
}

// Slides estáticos de fallback con contenido premium
const STATIC_SLIDES: Omit<HeroSlide, 'onPlay'>[] = [
    {
        id: 'hero-1',
        title: 'GLADIATOR II',
        subtitle: 'Acción • Drama • 2024',
        description: 'La saga continúa. Un nuevo héroe se levanta en la arena mientras el destino invoca el legado de Roma. Ahora en streaming exclusivo.',
        badge: 'ESTRENO EXCLUSIVO',
        badgeColor: 'from-red-600 to-red-800',
        image: 'https://images.unsplash.com/photo-1608346128025-1896b97a6fa7?w=1920&q=80',
        gradient: 'from-amber-900/30',
        accentColor: 'text-amber-400',
    },
    {
        id: 'hero-2',
        title: 'DUNE: PARTE III',
        subtitle: 'Ciencia Ficción • Épica • 2025',
        description: 'El desierto guarda secretos ancestrales. Paul Atreides enfrenta su destino final en una guerra que decidirá el futuro del universo conocido.',
        badge: 'ULTRA HD 4K',
        badgeColor: 'from-blue-600 to-cyan-700',
        image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1920&q=80',
        gradient: 'from-blue-900/30',
        accentColor: 'text-cyan-400',
    },
    {
        id: 'hero-3',
        title: 'THE BRUTALIST',
        subtitle: 'Drama • Arquitectura • 2024',
        description: 'Un visionario arquitecto húngaro emigra a América en busca del sueño americano. Una odisea visual de 3 horas que redefine el cine épico.',
        badge: 'GANADORA DEL OSCAR',
        badgeColor: 'from-yellow-600 to-amber-700',
        image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=80',
        gradient: 'from-stone-900/30',
        accentColor: 'text-yellow-400',
    },
    {
        id: 'hero-4',
        title: 'DEPORTES EN VIVO',
        subtitle: 'ESPN • TyC Sports • Fox Sports',
        description: 'Todos los partidos, todas las ligas, toda la acción. Conectate a la transmisión en vivo de tus canales deportivos favoritos en calidad HD.',
        badge: '🔴 EN VIVO AHORA',
        badgeColor: 'from-green-600 to-emerald-700',
        image: 'https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?w=1920&q=80',
        gradient: 'from-emerald-900/30',
        accentColor: 'text-emerald-400',
    },
    {
        id: 'hero-5',
        title: 'NOSFERATU',
        subtitle: 'Terror • Gótico • 2024',
        description: 'Robert Eggers reimagina el clásico del horror. Una obsesión siniestra entre una joven atormentada y el aterrador Conde Orlok.',
        badge: 'RECOMENDADO',
        badgeColor: 'from-purple-600 to-violet-800',
        image: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1920&q=80',
        gradient: 'from-purple-900/30',
        accentColor: 'text-purple-400',
    },
];

const AUTOPLAY_INTERVAL = 7000; // 7 seconds

export default function HeroSection({ movies, channels, onPlayMovie, onPlayChannel }: HeroSectionProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [progress, setProgress] = useState(0);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Build slides: merge some real data with the static slides
    const slides: HeroSlide[] = STATIC_SLIDES.map((slide, i) => {
        // For the sports slide, link it to the first sports channel
        if (slide.id === 'hero-4' && channels.length > 0) {
            const sportsChannel = channels.find(ch => ch.category === 'Deportes') || channels[0];
            return { ...slide, onPlay: () => onPlayChannel(sportsChannel) };
        }
        // For movie slides, link to a real movie if available
        if (movies[i]) {
            return { ...slide, onPlay: () => onPlayMovie(movies[i]) };
        }
        // Fallback: play first available movie or do nothing
        return { ...slide, onPlay: () => { if (movies[0]) onPlayMovie(movies[0]); } };
    });

    const totalSlides = slides.length;

    const goToSlide = useCallback((index: number) => {
        if (isTransitioning) return;
        setIsTransitioning(true);
        setProgress(0);
        setCurrentIndex(index);
        setTimeout(() => setIsTransitioning(false), 800);
    }, [isTransitioning]);

    const nextSlide = useCallback(() => {
        goToSlide((currentIndex + 1) % totalSlides);
    }, [currentIndex, totalSlides, goToSlide]);

    const prevSlide = useCallback(() => {
        goToSlide((currentIndex - 1 + totalSlides) % totalSlides);
    }, [currentIndex, totalSlides, goToSlide]);

    // Autoplay timer
    useEffect(() => {
        if (isPaused) return;

        // Progress bar tick
        progressRef.current = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) return 100;
                return prev + (100 / (AUTOPLAY_INTERVAL / 50));
            });
        }, 50);

        // Slide advance
        timerRef.current = setInterval(nextSlide, AUTOPLAY_INTERVAL);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (progressRef.current) clearInterval(progressRef.current);
        };
    }, [isPaused, nextSlide]);

    // Reset progress when slide changes
    useEffect(() => {
        setProgress(0);
    }, [currentIndex]);

    const currentSlide = slides[currentIndex];

    return (
        <section
            className="relative h-[55vh] md:h-[70vh] lg:h-[80vh] 2xl:h-[85vh] w-full overflow-hidden select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Background images - all preloaded, only active one visible */}
            {slides.map((slide, i) => (
                <div
                    key={slide.id}
                    className="absolute inset-0 transition-all duration-[1200ms] ease-out"
                    style={{
                        opacity: i === currentIndex ? 1 : 0,
                        transform: i === currentIndex ? 'scale(1.0)' : 'scale(1.08)',
                    }}
                >
                    <div
                        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                        style={{ backgroundImage: `url('${slide.image}')` }}
                    />
                    {/* Multi-layer gradients for cinematic effect */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient} to-transparent opacity-60`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/30 to-transparent" />
                    {/* Film grain overlay */}
                    <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
                        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'1\'/%3E%3C/svg%3E")' }}
                    />
                </div>
            ))}

            {/* Content layer */}
            <div className="relative h-full flex flex-col justify-end px-4 md:px-10 lg:px-16 2xl:px-24 pb-14 md:pb-20 2xl:pb-28 max-w-4xl 2xl:max-w-5xl z-10">
                {/* Badge */}
                <div
                    className="inline-flex items-center gap-2 mb-4 transition-all duration-700"
                    style={{
                        opacity: isTransitioning ? 0 : 1,
                        transform: isTransitioning ? 'translateY(20px)' : 'translateY(0)',
                    }}
                >
                    <span className={`bg-gradient-to-r ${currentSlide.badgeColor} text-white text-[8px] md:text-[10px] 2xl:text-xs font-black px-2 md:px-2.5 2xl:px-3 py-1 2xl:py-1.5 rounded-md uppercase tracking-wider shadow-lg`}>
                        {currentSlide.badge}
                    </span>
                    <span className="text-white/30 text-[10px] 2xl:text-xs font-black uppercase tracking-[0.2em] hidden md:inline">
                        {currentSlide.subtitle}
                    </span>
                </div>

                {/* Title */}
                <h1
                    className="text-white text-3xl md:text-6xl lg:text-7xl xl:text-8xl 2xl:text-9xl font-black mb-2 md:mb-4 tracking-tighter leading-[0.85] uppercase transition-all duration-700"
                    style={{
                        opacity: isTransitioning ? 0 : 1,
                        transform: isTransitioning ? 'translateY(30px)' : 'translateY(0)',
                        transitionDelay: '100ms',
                    }}
                >
                    {currentSlide.title.split(' ').map((word, i) => (
                        <span key={i}>
                            {i === currentSlide.title.split(' ').length - 1 ? (
                                <span className={`${currentSlide.accentColor} italic`}>{word}</span>
                            ) : (
                                <>{word} </>
                            )}
                        </span>
                    ))}
                </h1>

                {/* Subtitle on mobile */}
                <p
                    className="md:hidden text-white/40 text-[9px] font-black uppercase tracking-[0.15em] mb-2 transition-all duration-700"
                    style={{
                        opacity: isTransitioning ? 0 : 1,
                        transform: isTransitioning ? 'translateY(20px)' : 'translateY(0)',
                        transitionDelay: '150ms',
                    }}
                >
                    {currentSlide.subtitle}
                </p>

                {/* Description */}
                <p
                    className="text-white/50 text-xs md:text-base 2xl:text-lg max-w-xl 2xl:max-w-2xl mb-4 md:mb-8 2xl:mb-10 leading-relaxed font-medium line-clamp-2 md:line-clamp-3 transition-all duration-700"
                    style={{
                        opacity: isTransitioning ? 0 : 1,
                        transform: isTransitioning ? 'translateY(20px)' : 'translateY(0)',
                        transitionDelay: '200ms',
                    }}
                >
                    {currentSlide.description}
                </p>

                {/* Buttons */}
                <div
                    className="flex gap-2.5 md:gap-3 transition-all duration-700"
                    style={{
                        opacity: isTransitioning ? 0 : 1,
                        transform: isTransitioning ? 'translateY(20px)' : 'translateY(0)',
                        transitionDelay: '300ms',
                    }}
                >
                    <button
                        onClick={currentSlide.onPlay}
                        className="group bg-primary text-background px-4 md:px-8 2xl:px-10 py-2.5 md:py-3.5 2xl:py-4 rounded-xl font-black text-[11px] md:text-sm 2xl:text-base flex items-center gap-2 md:gap-2.5 hover:scale-105 hover:shadow-[0_0_30px_rgba(236,203,19,0.3)] active:scale-95 transition-all uppercase tracking-tight"
                    >
                        <Play className="w-4 h-4 md:w-5 md:h-5 2xl:w-6 2xl:h-6 fill-current group-hover:animate-pulse" />
                        REPRODUCIR
                    </button>
                    <button className="group bg-white/5 backdrop-blur-xl border border-white/10 text-white px-4 md:px-8 2xl:px-10 py-2.5 md:py-3.5 2xl:py-4 rounded-xl font-black text-[11px] md:text-sm 2xl:text-base flex items-center gap-2 md:gap-2.5 hover:bg-white/10 hover:border-white/20 active:scale-95 transition-all uppercase tracking-tight">
                        <Info className="w-4 h-4 md:w-5 md:h-5 2xl:w-6 2xl:h-6" />
                        <span className="hidden md:inline">MÁS INFO</span>
                        <span className="md:hidden">INFO</span>
                    </button>
                </div>
            </div>

            {/* Navigation Arrows (Desktop only) */}
            <div className="absolute inset-y-0 left-0 right-0 z-20 hidden lg:flex items-center justify-between px-4 2xl:px-8 pointer-events-none">
                <button
                    onClick={prevSlide}
                    className="pointer-events-auto p-3 2xl:p-4 rounded-full bg-black/20 backdrop-blur-md border border-white/5 text-white/40 hover:text-white hover:bg-black/40 hover:border-white/10 transition-all active:scale-90"
                >
                    <ChevronLeft className="w-5 h-5 2xl:w-7 2xl:h-7" />
                </button>
                <button
                    onClick={nextSlide}
                    className="pointer-events-auto p-3 2xl:p-4 rounded-full bg-black/20 backdrop-blur-md border border-white/5 text-white/40 hover:text-white hover:bg-black/40 hover:border-white/10 transition-all active:scale-90"
                >
                    <ChevronRight className="w-5 h-5 2xl:w-7 2xl:h-7" />
                </button>
            </div>

            {/* Slide Indicators + Progress */}
            <div className="absolute bottom-4 md:bottom-6 2xl:bottom-10 right-6 md:right-10 lg:right-16 2xl:right-24 z-20 flex items-center gap-2 2xl:gap-3">
                {/* Slide counter */}
                <span className="text-white/20 text-[9px] font-black tracking-widest mr-2 hidden md:block">
                    {String(currentIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
                </span>

                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => goToSlide(i)}
                        className="relative group flex items-center"
                    >
                        <div className={`h-1 2xl:h-1.5 rounded-full transition-all duration-500 overflow-hidden ${i === currentIndex ? 'w-8 md:w-12 2xl:w-16 bg-white/20' : 'w-2 md:w-3 2xl:w-4 bg-white/10 hover:bg-white/20'
                            }`}>
                            {i === currentIndex && (
                                <div
                                    className="h-full bg-primary rounded-full transition-all duration-100 ease-linear"
                                    style={{ width: `${progress}%` }}
                                />
                            )}
                        </div>
                    </button>
                ))}

                {/* Pause indicator */}
                <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="ml-2 text-white/20 hover:text-white/50 transition-colors hidden md:block"
                >
                    {isPaused ? (
                        <Play className="w-3 h-3 fill-current" />
                    ) : (
                        <div className="flex gap-0.5">
                            <div className="w-[3px] h-3 bg-current rounded-full" />
                            <div className="w-[3px] h-3 bg-current rounded-full" />
                        </div>
                    )}
                </button>
            </div>

            {/* Mobile swipe indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 md:hidden">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => goToSlide(i)}
                        className={`rounded-full transition-all duration-300 ${i === currentIndex
                            ? 'w-7 h-2 bg-primary'
                            : 'w-2 h-2 bg-white/20'
                            }`}
                    />
                ))}
            </div>
        </section>
    );
}
