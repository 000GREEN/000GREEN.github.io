import { useState, useEffect, useRef, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Maximize2,
  Minimize2,
  Menu,
  X,
  Monitor,
  Smartphone,
  Sparkles,
  Mail,
  AlertCircle,
  Sun,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BRAND,
  SERVICES,
  PROJECTS,
  QUOTE_TYPES,
  type ProjectCategory,
  type ProjectItem,
} from './data/portfolioData';
import { AmbientCanvas } from './components/AmbientCanvas';
import { SpecimenStage } from './components/SpecimenStage';
import { ProjectArtwork } from './components/InteractivePreviews';
import {
  Reveal,
  Magnetic,
  KineticHeadline,
  ScrollVelocityMarquee,
} from './components/MotionPrimitives';

export default function App() {
  // Dual-Theme Oscuro / Blanco (defaults to dark mode on entry)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('000green-theme-v2');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#070C09' : '#E6FAEC');
    }
    try {
      localStorage.setItem('000green-theme-v2', theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const toggleTheme = () => {
    triggerLogoReaction();
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Accessibility & animation preference
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Signature 000GREEN Crest Jump & Wave Hop
  const [logoBumping, setLogoBumping] = useState(false);
  const logoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerLogoReaction = () => {
    if (reducedMotion) return;
    setLogoBumping(true);
    if (logoTimerRef.current) clearTimeout(logoTimerRef.current);
    logoTimerRef.current = setTimeout(() => setLogoBumping(false), 620);
  };

  useEffect(() => {
    return () => {
      if (logoTimerRef.current) clearTimeout(logoTimerRef.current);
    };
  }, []);

  // Mobile menu & Fullscreen state (feature-detected for iOS/Safari safety)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);

  useEffect(() => {
    setFullscreenSupported(Boolean(document.documentElement.requestFullscreen));
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    triggerLogoReaction();
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  // Exclusive YouTube Ambient Soundtrack (NFa7KlLyzGY @ 503s) — starts on entry with first-gesture unlock fallback
  const ytPlayerRef = useRef<any>(null);
  const ytReadyRef = useRef(false);
  const ytLoadingRef = useRef(false);
  const ytMountedRef = useRef(true);
  const userManuallyPausedRef = useRef(false);
  const pendingAutoplayRef = useRef(true);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  const attemptAutoPlay = () => {
    if (!ytPlayerRef.current || !ytReadyRef.current || userManuallyPausedRef.current) return false;
    try {
      ytPlayerRef.current.unMute?.();
      ytPlayerRef.current.setVolume?.(75);
      ytPlayerRef.current.playVideo?.();
      return true;
    } catch {
      return false;
    }
  };

  const ensureYouTubeAndPlay = (autoPlay = true) => {
    if (ytPlayerRef.current && ytReadyRef.current) {
      if (autoPlay && !userManuallyPausedRef.current) {
        attemptAutoPlay();
      }
      return;
    }
    if (ytLoadingRef.current) return;
    ytLoadingRef.current = true;

    const initPlayer = (shouldPlay: boolean) => {
      const YT = (window as any).YT;
      if (!YT || !YT.Player || !ytMountedRef.current) {
        ytLoadingRef.current = false;
        return;
      }
      try {
        ytPlayerRef.current = new YT.Player('yt-music-iframe-holder', {
          height: '160',
          width: '160',
          videoId: BRAND.youtubeTrackId,
          playerVars: {
            autoplay: shouldPlay ? 1 : 0,
            mute: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: typeof window !== 'undefined' ? window.location.origin : undefined,
            start: BRAND.youtubeStartSeconds,
            loop: 1,
            playlist: BRAND.youtubeTrackId,
          },
          events: {
            onReady: (event: any) => {
              if (!ytMountedRef.current) return;
              ytReadyRef.current = true;
              ytLoadingRef.current = false;
              event.target.unMute?.();
              event.target.setVolume?.(75);
              event.target.seekTo?.(BRAND.youtubeStartSeconds, true);
              if (shouldPlay && !userManuallyPausedRef.current) {
                event.target.playVideo?.();
                setTimeout(() => {
                  if (!ytMountedRef.current) return;
                  try {
                    const state = ytPlayerRef.current?.getPlayerState?.();
                    if (state === 1) {
                      pendingAutoplayRef.current = false;
                      setIsMusicPlaying(true);
                    }
                  } catch {
                    // Wait for first user gesture if autoplay was blocked
                  }
                }, 650);
              }
            },
            onStateChange: (event: any) => {
              if (!ytMountedRef.current) return;
              if (event.data === 1) {
                pendingAutoplayRef.current = false;
                setIsMusicPlaying(true);
              } else if (event.data === 2) {
                setIsMusicPlaying(false);
              } else if (event.data === 0) {
                event.target.seekTo?.(BRAND.youtubeStartSeconds, true);
                event.target.playVideo?.();
              }
            },
          },
        });
      } catch {
        ytLoadingRef.current = false;
      }
    };

    if ((window as any).YT?.Player) {
      initPlayer(autoPlay);
      return;
    }

    const prevCallback = (window as any).onYouTubeIframeAPIReady;
    (window as any).onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      initPlayer(autoPlay);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytLoadingRef.current = false;
      };
      document.head.appendChild(script);
    }
  };

  useEffect(() => {
    ytMountedRef.current = true;
    ensureYouTubeAndPlay(true);

    const onFirstInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-music-toggle="true"]')) return;
      if (!pendingAutoplayRef.current || userManuallyPausedRef.current) return;

      if (ytPlayerRef.current && ytReadyRef.current) {
        attemptAutoPlay();
      } else {
        ensureYouTubeAndPlay(true);
      }
    };

    window.addEventListener('pointerdown', onFirstInteraction, { passive: true });
    window.addEventListener('keydown', onFirstInteraction, { passive: true });
    window.addEventListener('touchstart', onFirstInteraction, { passive: true });

    return () => {
      ytMountedRef.current = false;
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {
        // Ignore cleanup
      }
    };
  }, []);

  const toggleMusic = () => {
    triggerLogoReaction();
    if (!ytPlayerRef.current || !ytReadyRef.current) {
      userManuallyPausedRef.current = false;
      pendingAutoplayRef.current = true;
      ensureYouTubeAndPlay(true);
      return;
    }
    try {
      if (isMusicPlaying) {
        userManuallyPausedRef.current = true;
        pendingAutoplayRef.current = false;
        ytPlayerRef.current.pauseVideo();
        setIsMusicPlaying(false);
      } else {
        userManuallyPausedRef.current = false;
        pendingAutoplayRef.current = true;
        ytPlayerRef.current.unMute?.();
        ytPlayerRef.current.setVolume?.(75);
        ytPlayerRef.current.playVideo();
      }
    } catch {
      setIsMusicPlaying(false);
    }
  };

  // Editorial Works Gallery & Lightbox Modal
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('todo');
  const [selectedProjectModal, setSelectedProjectModal] = useState<ProjectItem | null>(null);
  const [modalViewport, setModalViewport] = useState<'desktop' | 'mobile'>('desktop');

  const filteredProjects =
    projectFilter === 'todo'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === projectFilter);

  useEffect(() => {
    if (!selectedProjectModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProjectModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProjectModal]);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactChannel, setContactChannel] = useState('');
  const [contactProjectType, setContactProjectType] = useState('Tienda Online');
  const [contactMessage, setContactMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const requestProjectType = (typeLabelOrId: string) => {
    triggerLogoReaction();
    const matched = QUOTE_TYPES.find(
      (q) => q.id === typeLabelOrId || q.label.toLowerCase() === typeLabelOrId.toLowerCase()
    );
    setContactProjectType(matched ? matched.label : typeLabelOrId);
    setFormSubmitted(false);
    setFormError(null);
    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const requestSimilarProject = (project: ProjectItem) => {
    triggerLogoReaction();
    setSelectedProjectModal(null);
    setContactProjectType(project.categoryLabel);
    setContactMessage(
      `Hola 000GREEN, quiero crear un sitio web similar a "${project.title}" (${project.stack}).`
    );
    setFormSubmitted(false);
    setFormError(null);
    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    triggerLogoReaction();

    const cleanName = contactName.trim();
    const cleanChannel = contactChannel.trim();
    const cleanMessage = contactMessage.trim();

    if (cleanName.length < 2) {
      setFormError('Escribe tu nombre o el de tu marca.');
      return;
    }
    const looksLikeEmailOrInstagram =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanChannel) ||
      /^@?[a-zA-Z0-9._]{3,30}$/.test(cleanChannel);
    if (!looksLikeEmailOrInstagram) {
      setFormError('Ingresa un correo electrónico válido o tu usuario de Instagram (ej. @tu_marca).');
      return;
    }
    if (cleanMessage.length < 10) {
      setFormError('Cuéntame brevemente qué sitio web necesitas (mínimo 10 caracteres).');
      return;
    }

    setFormError(null);
    setFormSubmitted(true);
  };

  const buildMailtoHref = () => {
    const subject = `Cotización sitio web · ${contactProjectType} · 000GREEN`;
    const body = `Nombre / Marca: ${contactName || 'Sin especificar'}\nContacto: ${
      contactChannel || 'Sin especificar'
    }\nTipo de sitio: ${contactProjectType}\n\nDetalle del proyecto:\n${
      contactMessage || 'Quiero consultar por la creación de un sitio web.'
    }`;
    return `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="min-h-dvh bg-[#EFFBF2] bg-[radial-gradient(ellipse_at_top_left,#D1FAE5_0%,transparent_48%),radial-gradient(ellipse_at_bottom_right,#DCFCE7_0%,transparent_52%)] dark:bg-none dark:bg-[#070C09] text-[#0D3B1E] dark:text-[#EDF7F0] font-sans-ui selection:bg-[#4ADE80] selection:text-[#052E16] transition-colors duration-200 relative overflow-x-clip">
      {/* Real-time Interactive Particle Constellation Canvas */}
      <AmbientCanvas theme={theme} reducedMotion={reducedMotion} />

      {/* Non-throttled YouTube Player Holder (NFa7KlLyzGY @ 503s) */}
      <div
        className="fixed bottom-0 right-0 w-[160px] h-[160px] opacity-[0.004] pointer-events-none overflow-hidden -z-50"
        aria-hidden="true"
      >
        <div id="yt-music-iframe-holder" />
      </div>

      {/* TOP BAR CONTRACT: 3 ZONES SEPARATED BY GAP-8 */}
      <header className="sticky top-0 z-40 bg-[#E6FAEC]/95 dark:bg-[#070C09]/95 sm:bg-[#E6FAEC]/88 sm:dark:bg-[#070C09]/88 sm:backdrop-blur-md border-b border-[#16A34A]/22 dark:border-[#4ADE80]/15">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => {
              triggerLogoReaction();
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#16A34A] rounded-lg"
            aria-label="Volver arriba — 000GREEN"
          >
            <span
              className={`w-8 h-8 rounded-full border border-[#16A34A]/45 dark:border-[#4ADE80]/40 overflow-hidden flex items-center justify-center bg-white shrink-0 ${
                logoBumping ? 'animate-logo-jump' : 'transition-transform duration-150 group-hover:scale-105'
              }`}
            >
              <img
                src={BRAND.logoSrc}
                alt="Emblema 000GREEN"
                width={32}
                height={32}
                decoding="async"
                fetchPriority="high"
                className="w-full h-full object-cover scale-105"
                referrerPolicy="no-referrer"
              />
            </span>
            <span className="font-display font-semibold text-xl tracking-[0.06em] text-[#0D3B1E] dark:text-[#EDF7F0] group-hover:text-[#16A34A] dark:group-hover:text-[#4ADE80] transition-colors whitespace-nowrap shrink-0">
              {BRAND.name.split('').map((letter, idx) => (
                <span
                  key={idx}
                  className={logoBumping ? 'letter-hop' : 'inline-block'}
                  style={logoBumping ? { animationDelay: `${idx * 40}ms` } : undefined}
                >
                  {letter}
                </span>
              ))}
            </span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Text Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#14532D] dark:text-[#A4CBB1]"
            aria-label="Principal"
          >
            <a
              href="#estudio"
              onClick={triggerLogoReaction}
              className="nav-link-line hover:text-[#16A34A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Estudio
            </a>
            <a
              href="#obras"
              onClick={triggerLogoReaction}
              className="nav-link-line hover:text-[#16A34A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Obras
            </a>
            <a
              href="#servicios"
              onClick={triggerLogoReaction}
              className="nav-link-line hover:text-[#16A34A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Servicios
            </a>
            <a
              href="#contacto"
              onClick={triggerLogoReaction}
              className="nav-link-line hover:text-[#16A34A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Contacto
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <Magnetic reducedMotion={reducedMotion} className="hidden sm:inline-block">
              <a
                href="#contacto"
                onClick={triggerLogoReaction}
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#16A34A] dark:bg-[#4ADE80] hover:bg-[#15803D] dark:hover:bg-[#86EFAC] text-white dark:text-[#071A0E] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Crear mi web
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="md:hidden w-11 h-11 rounded-lg border border-[#22C55E]/35 dark:border-[#4ADE80]/25 bg-[#F2FDF5] dark:bg-[#0E1711] flex items-center justify-center text-[#0D3B1E] dark:text-[#EDF7F0] cursor-pointer"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-[#16A34A]/20 dark:border-[#4ADE80]/15 bg-[#F0FDF4] dark:bg-[#0D1610] px-4 py-4 flex flex-col gap-2"
            aria-label="Navegación móvil"
          >
            {[
              { href: '#estudio', label: 'Estudio' },
              { href: '#obras', label: 'Obras' },
              { href: '#servicios', label: 'Servicios' },
              { href: '#contacto', label: 'Contacto' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  triggerLogoReaction();
                  setMobileMenuOpen(false);
                }}
                className="py-2.5 px-3 rounded-lg text-sm font-medium text-[#0D3B1E] dark:text-[#EDF7F0] hover:bg-[#DCFCE7] dark:hover:bg-[#14251A]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contacto"
              onClick={() => {
                triggerLogoReaction();
                setMobileMenuOpen(false);
              }}
              className="mt-1 py-3 px-4 rounded-lg bg-[#16A34A] dark:bg-[#4ADE80] text-white dark:text-[#071A0E] text-sm font-semibold text-center"
            >
              Crear mi web
            </a>
          </nav>
        )}
      </header>

      <main className="relative z-10">
        {/* ACT I: EDITORIAL LIVING CANVAS OPENING */}
        <section id="estudio" className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-6 pb-14 sm:pt-10 sm:pb-20 scroll-mt-16">
          {/* Editorial Workspace Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 border-b border-[#16A34A]/22 dark:border-[#4ADE80]/15">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#15803D] dark:text-[#98BBA3]">
              <span className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">{BRAND.location}</span>
              <span aria-hidden="true">·</span>
              <span>Diseño y desarrollo de sitios web</span>
            </div>

            {fullscreenSupported && (
              <button
                type="button"
                onClick={toggleFullscreen}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#22C55E]/35 dark:border-[#4ADE80]/20 bg-[#E6FAEC] dark:bg-[#0E1711] text-xs font-medium text-[#14532D] dark:text-[#CBEFD7] hover:border-[#16A34A] dark:hover:border-[#4ADE80] cursor-pointer whitespace-nowrap"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
                    <span>Salir pantalla</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
                    <span>Pantalla completa</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Hero Editorial Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
              <div className="space-y-6">
                <KineticHeadline
                  text="Diseño y programo sitios web que cobran vida al navegar."
                  italicWords={['cobran', 'vida']}
                  reducedMotion={reducedMotion}
                />

                <p className="text-[15px] sm:text-base text-[#1B5130] dark:text-[#B4D3BE] leading-relaxed max-w-xl">
                  Me encargo de construir páginas web completas desde cero: landing pages de
                  presentación, tiendas online conectadas directo a Instagram y correo, y portafolios
                  interactivos ligeros con estética alegre y movimiento fluido.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Magnetic reducedMotion={reducedMotion}>
                    <a
                      href="#contacto"
                      onClick={triggerLogoReaction}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#16A34A] dark:bg-[#4ADE80] hover:bg-[#15803D] dark:hover:bg-[#86EFAC] text-white dark:text-[#071A0E] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
                    >
                      <span>Empezar mi sitio web</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </Magnetic>

                  <a
                    href="#obras"
                    onClick={triggerLogoReaction}
                    className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-xl border border-[#22C55E]/45 dark:border-[#4ADE80]/25 bg-[#DCFCE7] dark:bg-[#0E1711] hover:bg-[#BBF7D0] dark:hover:border-[#4ADE80] text-sm font-medium text-[#14532D] dark:text-[#EDF7F0] transition-colors whitespace-nowrap"
                  >
                    <span>Explorar obras</span>
                  </a>
                </div>
              </div>

              {/* Clean 3-column architectural proof strip */}
              <div className="pt-6 border-t border-[#16A34A]/25 dark:border-[#4ADE80]/15 grid grid-cols-3 gap-4">
                {[
                  { value: '3–8 días', label: 'Entrega directa' },
                  { value: '60 fps', label: 'Movimiento nativo' },
                  { value: '< 200 KB', label: 'Peso optimizado' },
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="font-mono-num text-base sm:text-lg font-bold text-[#16A34A] dark:text-[#4ADE80]">
                      {metric.value}
                    </div>
                    <div className="text-xs text-[#15803D] dark:text-[#98BBA3] mt-0.5">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <SpecimenStage
                reducedMotion={reducedMotion}
                isMusicPlaying={isMusicPlaying}
                onToggleMusic={toggleMusic}
              />
            </div>
          </div>
        </section>

        {/* VELOCITY-REACTIVE MARQUEE DIVIDER */}
        <ScrollVelocityMarquee
          reducedMotion={reducedMotion}
          items={[
            '000GREEN',
            'Sitios Web a Medida',
            'Diseño Editorial & Animado',
            'Tiendas Online',
            'Modo Blanco y Oscuro',
            'Asunción, Paraguay',
          ]}
        />

        {/* ACT II: ALTERNATING EDITORIAL SPREADS (OBRAS SELECCIONADAS) */}
        <section id="obras" className="max-w-[1200px] mx-auto px-4 sm:px-8 py-16 sm:py-24 scroll-mt-16">
          <Reveal reducedMotion={reducedMotion}>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#16A34A]/22 dark:border-[#4ADE80]/15">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-[#16A34A] dark:text-[#4ADE80]">
                  Obras seleccionadas
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0D3B1E] dark:text-[#EDF7F0] text-balance leading-tight">
                  Proyectos pensados como piezas <span className="italic font-normal text-[#16A34A] dark:text-[#4ADE80]">únicas</span>, no clones.
                </h2>
              </div>

              <div
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#DCFCE7] dark:bg-[#0E1711] border border-[#86EFAC] dark:border-[#243E2D] self-start"
                role="tablist"
                aria-label="Filtrar obras"
              >
                {(
                  [
                    { id: 'todo', label: 'Todos' },
                    { id: 'ecommerce', label: 'E-Commerce' },
                    { id: 'interactivo', label: 'Interactivo' },
                    { id: 'landing', label: 'Landing' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={projectFilter === tab.id}
                    onClick={() => {
                      triggerLogoReaction();
                      setProjectFilter(tab.id);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ease-out hover:scale-[1.03] active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                      projectFilter === tab.id
                        ? 'bg-[#16A34A] dark:bg-[#4ADE80] text-white dark:text-[#071A0E]'
                        : 'text-[#14532D] dark:text-[#9FC3AA] hover:text-[#0D3B1E] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="divide-y divide-[#16A34A]/20 dark:divide-[#4ADE80]/15">
            {filteredProjects.map((project, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <Reveal key={project.id} delayMs={idx * 60} reducedMotion={reducedMotion}>
                  <article className="group/obra py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.01] motion-reduce:hover:scale-100">
                    {/* Interactive Preview Frame */}
                    <div
                      className={`lg:col-span-6 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          triggerLogoReaction();
                          setModalViewport('desktop');
                          setSelectedProjectModal(project);
                        }}
                        className="w-full h-64 sm:h-72 rounded-2xl border border-[#22C55E]/40 dark:border-[#4ADE80]/20 overflow-hidden editorial-surface cursor-pointer group block transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:scale-[1.02] hover:border-[#16A34A]/70 dark:hover:border-[#4ADE80]/55 hover:shadow-[0_20px_48px_-16px_rgba(22,163,74,0.28)] dark:hover:shadow-[0_20px_48px_-16px_rgba(74,222,128,0.22)] active:scale-[0.985] motion-reduce:hover:scale-100 motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-[#16A34A]"
                      >
                        <ProjectArtwork project={project} />
                      </button>
                    </div>

                    {/* Editorial Prose Column */}
                    <div
                      className={`lg:col-span-6 space-y-4 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num text-[#15803D] dark:text-[#98BBA3]">
                        <span className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                          0{idx + 1}.
                        </span>
                        <span>{project.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.stack}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.year}</span>
                      </div>

                      <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#0D3B1E] dark:text-[#EDF7F0] leading-tight transition-colors duration-200 group-hover/obra:text-[#16A34A] dark:group-hover/obra:text-[#86EFAC]">
                        {project.title}
                      </h3>

                      <p className="text-sm sm:text-base text-[#1B5130] dark:text-[#B4D3BE] leading-relaxed">
                        {project.description}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xs font-semibold text-[#14532D] dark:text-[#CBEFD7]">
                          {project.impact}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            triggerLogoReaction();
                            setModalViewport('desktop');
                            setSelectedProjectModal(project);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80] hover:underline hover:scale-[1.04] active:scale-95 transition-all duration-200 cursor-pointer"
                        >
                          <span>Inspeccionar obra</span>
                          <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/obra:translate-x-0.5 group-hover/obra:-translate-y-0.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* ACT III: STUDIO CHAPTERS */}
        <section
          id="servicios"
          className="max-w-[1200px] mx-auto px-4 sm:px-8 py-16 sm:py-24 border-t border-[#16A34A]/22 dark:border-[#4ADE80]/15 scroll-mt-16"
        >
          <Reveal reducedMotion={reducedMotion}>
            <div className="space-y-10">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-[#16A34A] dark:text-[#4ADE80]">
                  Qué construyo
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0D3B1E] dark:text-[#EDF7F0] text-balance leading-tight">
                  Especialidades pensadas para hacer crecer tu marca.
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 pt-8 border-t border-[#16A34A]/22 dark:border-[#4ADE80]/15">
                {SERVICES.map((srv) => (
                  <div key={srv.id} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3 text-xs font-mono-num text-[#15803D] dark:text-[#98BBA3]">
                      <span className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                        {srv.index}
                      </span>
                      <span>{srv.timeline}</span>
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#0D3B1E] dark:text-[#EDF7F0]">
                      {srv.title}
                    </h3>
                    <p className="text-sm text-[#1B5130] dark:text-[#B4D3BE] leading-relaxed">
                      {srv.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() => requestProjectType(srv.quoteBaseId)}
                      className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80] hover:underline cursor-pointer"
                    >
                      <span>Solicitar este proyecto</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* ACT IV: DIRECT CONTACT */}
        <section
          id="contacto"
          className="max-w-[1200px] mx-auto px-4 sm:px-8 py-16 sm:py-24 border-t border-[#16A34A]/22 dark:border-[#4ADE80]/15 scroll-mt-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#16A34A] dark:text-[#4ADE80]">
                  Contacto directo
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0D3B1E] dark:text-[#EDF7F0] text-balance leading-tight">
                  Hablemos de tu <span className="italic font-normal text-[#16A34A] dark:text-[#4ADE80]">próximo</span> sitio web.
                </h2>
                <p className="text-sm text-[#1B5130] dark:text-[#B4D3BE] leading-relaxed">
                  Trabajo desde {BRAND.location}. Escríbeme tu idea por el formulario o directo a
                  mis canales oficiales.
                </p>
              </div>

              <div className="divide-y divide-[#16A34A]/20 dark:divide-[#4ADE80]/15 border-y border-[#16A34A]/22 dark:border-[#4ADE80]/15">
                <a
                  href={`mailto:${BRAND.email}`}
                  onClick={triggerLogoReaction}
                  className="flex items-center justify-between py-4 px-2 -mx-2 rounded-xl hover:bg-[#DCFCE7]/65 dark:hover:bg-[#112217]/50 transition-colors group"
                >
                  <span className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                    <span className="text-sm font-semibold text-[#0D3B1E] dark:text-[#EDF7F0]">
                      {BRAND.email}
                    </span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#15803D] dark:text-[#98BBA3] group-hover:text-[#16A34A] dark:group-hover:text-[#4ADE80]" />
                </a>

                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={triggerLogoReaction}
                  className="flex items-center justify-between py-4 px-2 -mx-2 rounded-xl hover:bg-[#DCFCE7]/65 dark:hover:bg-[#112217]/50 transition-colors group"
                >
                  <span className="flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                    <span className="text-sm font-semibold text-[#0D3B1E] dark:text-[#EDF7F0]">
                      {BRAND.instagramHandle}
                    </span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#15803D] dark:text-[#98BBA3] group-hover:text-[#16A34A] dark:group-hover:text-[#4ADE80]" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#22C55E]/35 dark:border-[#4ADE80]/20 bg-[#F4FEF7]/95 dark:bg-[#0D1610]/95 p-6 sm:p-8 editorial-surface">
              {formSubmitted ? (
                <div className="py-8 space-y-5">
                  <div className="w-11 h-11 rounded-full bg-[#DCFCE7] dark:bg-[#163620] border border-[#16A34A] dark:border-[#4ADE80] flex items-center justify-center text-[#16A34A] dark:text-[#4ADE80]">
                    <Check className="w-5 h-5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-3xl font-semibold text-[#0D3B1E] dark:text-[#EDF7F0]">
                      Consulta preparada
                    </h3>
                    <p className="text-sm text-[#1B5130] dark:text-[#B4D3BE]">
                      Tu resumen para <strong>{contactProjectType}</strong> está listo:
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={buildMailtoHref()}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#16A34A] dark:bg-[#4ADE80] text-white dark:text-[#071A0E] text-xs font-semibold"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Abrir en Gmail</span>
                    </a>
                    <a
                      href={BRAND.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#22C55E]/40 dark:border-[#4ADE80]/25 bg-[#ECFDF3] dark:bg-transparent text-[#14532D] dark:text-[#EDF7F0] text-xs font-semibold"
                    >
                      <Sparkles className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                      <span>Escribir por Instagram</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setFormSubmitted(false)}
                      className="px-4 py-3 text-xs font-medium text-[#15803D] dark:text-[#98BBA3] cursor-pointer"
                    >
                      Editar
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#14532D] dark:text-[#EDF7F0]">
                        Tu nombre o marca
                      </span>
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Ej. Estudio Norte / Sofía"
                        className="w-full rounded-xl border border-[#22C55E]/35 dark:border-[#4ADE80]/25 bg-white dark:bg-[#080E0A] px-3.5 py-2.5 text-sm text-[#0D3B1E] dark:text-[#EDF7F0] placeholder-[#5B8E6C] dark:placeholder-[#5D7F68] focus:outline-none focus:border-[#16A34A] dark:focus:border-[#4ADE80]"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#14532D] dark:text-[#EDF7F0]">
                        Correo o Instagram
                      </span>
                      <input
                        type="text"
                        value={contactChannel}
                        onChange={(e) => setContactChannel(e.target.value)}
                        placeholder="Ej. tu@correo.com o @tu_marca"
                        className="w-full rounded-xl border border-[#22C55E]/35 dark:border-[#4ADE80]/25 bg-white dark:bg-[#080E0A] px-3.5 py-2.5 text-sm text-[#0D3B1E] dark:text-[#EDF7F0] placeholder-[#5B8E6C] dark:placeholder-[#5D7F68] focus:outline-none focus:border-[#16A34A] dark:focus:border-[#4ADE80]"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#14532D] dark:text-[#EDF7F0]">
                      Tipo de sitio web
                    </span>
                    <select
                      value={contactProjectType}
                      onChange={(e) => setContactProjectType(e.target.value)}
                      className="w-full rounded-xl border border-[#22C55E]/35 dark:border-[#4ADE80]/25 bg-white dark:bg-[#080E0A] px-3.5 py-2.5 text-sm text-[#0D3B1E] dark:text-[#EDF7F0] focus:outline-none focus:border-[#16A34A] dark:focus:border-[#4ADE80] cursor-pointer"
                    >
                      {QUOTE_TYPES.map((opt) => (
                        <option key={opt.id} value={opt.label}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#14532D] dark:text-[#EDF7F0]">
                      ¿Qué necesitas construir?
                    </span>
                    <textarea
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Cuéntame sobre tu idea, secciones o estilo que buscas..."
                      className="w-full rounded-xl border border-[#22C55E]/35 dark:border-[#4ADE80]/25 bg-white dark:bg-[#080E0A] px-3.5 py-2.5 text-sm text-[#0D3B1E] dark:text-[#EDF7F0] placeholder-[#5B8E6C] dark:placeholder-[#5D7F68] focus:outline-none focus:border-[#16A34A] dark:focus:border-[#4ADE80] resize-y"
                    />
                  </label>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-[#FCA5A5] dark:border-[#F87171]/40 bg-[#FEF2F2] dark:bg-[#2A1212] px-3.5 py-2.5 text-xs font-medium text-[#991B1B] dark:text-[#FECACA]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626] dark:text-[#F87171]" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-[#15803D] dark:text-[#98BBA3]">
                      Sin compromiso · Respuesta directa
                    </span>
                    <Magnetic reducedMotion={reducedMotion}>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#16A34A] dark:bg-[#4ADE80] hover:bg-[#15803D] dark:hover:bg-[#86EFAC] text-white dark:text-[#071A0E] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Preparar consulta</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </Magnetic>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* QUIET EDITORIAL COLOPHON FOOTER */}
      <footer className="border-t border-[#16A34A]/25 dark:border-[#4ADE80]/15 bg-[#D9F8E2] dark:bg-[#0A110C] py-12 px-4 sm:px-8 relative z-10">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                triggerLogoReaction();
                window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
              }}
              className="inline-flex items-center gap-2.5 cursor-pointer"
            >
              <img
                src={BRAND.logoSrc}
                alt="000GREEN"
                width={28}
                height={28}
                loading="lazy"
                decoding="async"
                className="w-7 h-7 rounded-full border border-[#16A34A]/45 dark:border-[#4ADE80]/40 object-cover"
                referrerPolicy="no-referrer"
              />
              <span className="font-display font-semibold text-lg tracking-[0.06em] text-[#0D3B1E] dark:text-[#EDF7F0]">
                {BRAND.name}
              </span>
            </button>
            <p className="text-xs text-[#15803D] dark:text-[#98BBA3]">
              Diseño y desarrollo web · {BRAND.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#14532D] dark:text-[#A4CBB1]">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#16A34A] dark:hover:text-[#4ADE80]"
            >
              {BRAND.instagramHandle}
            </a>
            <a
              href={`mailto:${BRAND.email}`}
              className="hover:text-[#16A34A] dark:hover:text-[#4ADE80]"
            >
              {BRAND.email}
            </a>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto mt-8 pt-6 border-t border-[#16A34A]/20 dark:border-[#4ADE80]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#15803D] dark:text-[#86A991]">
          <span>© 2026 {BRAND.name}. Todos los derechos reservados.</span>
        </div>
      </footer>

      {/* FLOATING MUSIC & THEME CONTROLS (BOTTOM-RIGHT) */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5">
        <button
          type="button"
          data-music-toggle="true"
          onClick={toggleMusic}
          aria-label={isMusicPlaying ? 'Apagar música' : 'Encender música'}
          title={isMusicPlaying ? 'Apagar música' : 'Encender música'}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-2 transition-all duration-200 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] dark:focus-visible:outline-[#4ADE80] ${
            isMusicPlaying
              ? 'border-[#86EFAC] dark:border-[#14532D] bg-[#16A34A] hover:bg-[#15803D] text-white dark:bg-[#4ADE80] dark:hover:bg-[#86EFAC] dark:text-[#062210]'
              : 'border-[#22C55E]/50 dark:border-[#2C4B36] bg-[#ECFDF3] hover:bg-[#DCFCE7] text-[#15803D] dark:bg-[#101C14] dark:hover:bg-[#16291D] dark:text-[#9FC3AA]'
          }`}
        >
          {isMusicPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo blanco'}
          title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo blanco'}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-2 border-[#DCFCE7] dark:border-[#14532D] bg-[#16A34A] hover:bg-[#15803D] text-white dark:bg-[#4ADE80] dark:hover:bg-[#86EFAC] dark:text-[#062210] transition-all duration-200 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] dark:focus-visible:outline-[#4ADE80]"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>
      </div>

      {/* FULLSCREEN CASE MODAL */}
      {selectedProjectModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          className="fixed inset-0 z-50 bg-[#0D3B1E]/60 dark:bg-black/80 sm:backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedProjectModal(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl border border-[#22C55E]/35 dark:border-[#4ADE80]/25 bg-[#F7FEF9] dark:bg-[#0D1610] overflow-hidden shadow-2xl animate-modal-rise max-h-[90dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#16A34A]/20 dark:border-[#4ADE80]/15 bg-[#ECFDF3] dark:bg-[#101C14]">
              <div className="flex items-center gap-2 text-xs font-mono-num text-[#15803D] dark:text-[#98BBA3]">
                <span className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                  {selectedProjectModal.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedProjectModal.year}</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#DCFCE7] dark:bg-[#0A110C] border border-[#86EFAC] dark:border-[#243E2D]">
                  <button
                    type="button"
                    onClick={() => setModalViewport('desktop')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      modalViewport === 'desktop'
                        ? 'bg-[#16A34A] dark:bg-[#4ADE80] text-white dark:text-[#071A0E]'
                        : 'text-[#14532D] dark:text-[#9FC3AA]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Escritorio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalViewport('mobile')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      modalViewport === 'mobile'
                        ? 'bg-[#16A34A] dark:bg-[#4ADE80] text-white dark:text-[#071A0E]'
                        : 'text-[#14532D] dark:text-[#9FC3AA]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Móvil</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProjectModal(null)}
                  className="w-9 h-9 rounded-xl border border-[#22C55E]/35 dark:border-[#4ADE80]/25 bg-white dark:bg-[#0A110C] text-[#0D3B1E] dark:text-[#EDF7F0] flex items-center justify-center cursor-pointer"
                  aria-label="Cerrar ficha"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-6 min-h-[260px] border-b md:border-b-0 md:border-r border-[#16A34A]/20 dark:border-[#4ADE80]/15">
                <ProjectArtwork project={selectedProjectModal} viewport={modalViewport} />
              </div>

              <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h3
                    id="modal-project-title"
                    className="font-display text-3xl font-semibold text-[#0D3B1E] dark:text-[#EDF7F0]"
                  >
                    {selectedProjectModal.title}
                  </h3>
                  <p className="text-xs font-mono-num font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                    {selectedProjectModal.stack}
                  </p>
                  <p className="text-sm text-[#1B5130] dark:text-[#B4D3BE] leading-relaxed">
                    {selectedProjectModal.description}
                  </p>

                  <div className="space-y-2 pt-2">
                    <div className="text-xs font-semibold text-[#0D3B1E] dark:text-[#EDF7F0]">
                      Qué incluye
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#1B5130] dark:text-[#B4D3BE]">
                      {selectedProjectModal.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80] mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#16A34A]/20 dark:border-[#4ADE80]/15 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#15803D] dark:text-[#98BBA3]">
                    {selectedProjectModal.impact}
                  </span>
                  <button
                    type="button"
                    onClick={() => requestSimilarProject(selectedProjectModal)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16A34A] dark:bg-[#4ADE80] text-white dark:text-[#071A0E] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Pedir uno igual</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
