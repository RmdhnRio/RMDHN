import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Moon, RotateCcw, Sun } from 'lucide-react';
import { OnboardingConsole } from './components/OnboardingConsole';
import { ConsoleViewport3D } from './components/ConsoleViewport3D';
import { AsciiInteractiveField } from './components/AsciiInteractiveField';
import { AsciiHoverText } from './components/AsciiHoverText';
import { HardwareShowcase } from './components/HardwareShowcase';
import { AsciiSculptureCard } from './components/AsciiSculptureCard';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ScrollReveal } from './components/ScrollReveal';
import { playHoverTick, playKeyClick } from './utils/sound';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'console', label: 'Console' },
  { id: 'playground', label: 'Playground' },
  { id: 'studio', label: 'Studio' },
] as const;

const CAPABILITIES = [
  {
    num: '01.',
    accent: 'emerald' as const,
    title: 'Inertia Smooth Scrolling',
    detail:
      'Powered by Lenis with calibrated damping and velocity propagation that links page cadence directly to 3D console rotation and ASCII kinetics.',
  },
  {
    num: '02.',
    accent: 'amber' as const,
    title: 'Procedural Three.js Hardware',
    detail:
      'Constructed from multi-part beveled PBR geometries with studio environment reflections, live CanvasTexture screens, and raycasted switch interaction.',
  },
  {
    num: '03.',
    accent: 'emerald' as const,
    title: 'Playful ASCII Micro-Interactions',
    detail:
      'Cursor-reactive glyph fields, deliberate hover character decoding, and real-time 3D ASCII projections of a Möbius strip and high-detail skull.',
  },
  {
    num: '04.',
    accent: 'amber' as const,
    title: 'Adaptive Bone & Obsidian Surfaces',
    detail:
      'Hover-activated frosted glass panels over warm bone-white or grain-textured emerald-to-amber obsidian lighting with full WCAG contrast.',
  },
];

const FOCUS_OPTIONS = ['Interactive Web', '3D Product Stage', 'Design System'] as const;

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [onboardingExiting, setOnboardingExiting] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [scrollPct, setScrollPct] = useState(0);

  // Brief form state
  const [selectedFocus, setSelectedFocus] = useState<(typeof FOCUS_OPTIONS)[number]>('Interactive Web');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brief, setBrief] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);

  // Sync Tailwind v4 dark class on <html> with better-motion transition suppression (zero color smearing)
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    // Force style flush then restore transitions on next animation frame
    void window.getComputedStyle(root).opacity;
    const raf = requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
    });
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('theme-switching');
    };
  }, [isDark]);

  // Initialize Lenis Smooth Scroll
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.085,
      duration: 1.2,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (instance: Lenis) => {
      scrollProgressRef.current = instance.progress || 0;
      scrollVelocityRef.current = instance.velocity || 0;
      setScrollPct(Math.round((instance.progress || 0) * 100));
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis while onboarding floating layer is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (showOnboarding) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [showOnboarding]);

  // Responsive active section observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: 0.05 }
    );

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      playHoverTick(soundEnabled);
      const target = document.getElementById(id);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -84, duration: 1.15 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [soundEnabled]
  );

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const handleReplayOnboarding = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
    setOnboardingExiting(false);
    setShowOnboarding(true);
  }, []);

  const handleBriefSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (!name.trim()) {
      setFormError('Enter your name so we know how to address you.');
      return;
    }
    if (!emailValid) {
      setFormError('Enter a valid email address, such as name@company.com.');
      return;
    }
    if (brief.trim().length < 10) {
      setFormError('Add at least 10 characters describing what you want to build.');
      return;
    }

    playKeyClick(soundEnabled);
    setFormError(null);
    setFormSubmitted(true);
  };

  // Underlying index page rests slightly recessed underneath the floating onboarding deck,
  // then smoothly scales to 1.0 as the floating deck lifts upward!
  const isRecessedUnderOnboarding = showOnboarding && !onboardingExiting;

  return (
    <div className="relative min-h-screen bg-[#F4F1EA] text-[#141413] dark:bg-[#08090B] dark:text-[#F4F1EA]">
      {/* Onboarding Stage: Floating Second Layer Suspended Over the Main Index Page */}
      {showOnboarding && (
        <OnboardingConsole
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onExitStart={() => setOnboardingExiting(true)}
          onComplete={() => {
            setShowOnboarding(false);
            setOnboardingExiting(false);
          }}
        />
      )}

      {/* Ambient Aurora Studio Lighting (Emerald -> Warm Orange -> Obsidian in Dark Mode) + Film Grain */}
      <AmbientBackdrop isDark={isDark} scrollPct={scrollPct} />

      {/* Subtle Ambient Interactive ASCII Layer Behind Content */}
      <div className="pointer-events-none fixed inset-0 z-[1] opacity-75">
        <AsciiInteractiveField isDark={isDark} density={34} intensity={0.85} />
      </div>

      {/* Main Index Page Layer (Emerges smoothly out of the Vintage TV CRT screen portal) */}
      <div
        className="relative z-10 origin-center transition-[transform,opacity,filter] duration-[520ms] ease-[cubic-bezier(0.2,0,0,1)]"
        style={{
          transform: isRecessedUnderOnboarding ? 'scale(0.95)' : 'scale(1)',
          opacity: isRecessedUnderOnboarding ? 0 : 1,
          filter: isRecessedUnderOnboarding ? 'blur(6px)' : 'blur(0px)',
        }}
      >
        <a
          href="#main-content"
          className="subtle-neon-ring sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#141413] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#F4F1EA] dark:focus:bg-[#F4F1EA] dark:focus:text-[#08090B]"
        >
          Skip to content
        </a>

        {/* Strict 3-Zone Frosted Top Navigation Bar */}
        <header className="sticky top-0 z-40 border-b border-[#141413]/9 bg-[#F4F1EA]/78 backdrop-blur-xl dark:border-white/9 dark:bg-[#08090B]/74">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
            {/* Zone 1: Single text element wordmark */}
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('overview');
              }}
              className="font-display text-lg font-extrabold tracking-tight text-[#141413] dark:text-[#F4F1EA] whitespace-nowrap shrink-0"
            >
              RMDHN
            </a>

            {/* Zone 2: 4 clean single-line navigation links */}
            <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-[#141413] dark:text-[#F4F1EA]'
                        : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                    }`}
                  >
                    <AsciiHoverText text={item.label} />
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#008A60] to-[#C9561E] dark:from-[#34F5B5] dark:to-[#F47C3C] transition-transform duration-200 origin-left ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </a>
                );
              })}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <button
              type="button"
              onClick={() => scrollToSection('studio')}
              className="subtle-neon-ring rounded-xl bg-[#141413] px-4 py-2 text-xs font-semibold text-[#F4F1EA] transition-colors hover:bg-[#252523] dark:bg-[#F4F1EA] dark:text-[#08090B] dark:hover:bg-[#E5E1D8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Project
            </button>
          </div>

          {/* Hairline Lenis Scroll Progress Bar (Harmonized Emerald -> Warm Amber Gradient) */}
          <div className="h-[2px] w-full bg-transparent">
            <div
              className="h-full bg-gradient-to-r from-[#008A60] via-[#00A876] to-[#C9561E] dark:from-[#34F5B5] dark:via-[#2AD8A5] dark:to-[#F47C3C] transition-[width] duration-75 ease-out"
              style={{ width: `${scrollPct}%` }}
            />
          </div>
        </header>

        {/* Main Content Flow */}
        <main id="main-content" className="relative mx-auto max-w-[1280px] px-6 pb-24 pt-10 lg:px-10 lg:pt-14">
          {/* SECTION 1: Hero Architectural Split & Live Three.js 3D Console */}
          <section
            id="overview"
            className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10"
          >
            {/* Left Narrative Anchor (Hover-Activated Lifted Frosted Glass) */}
            <div className="frosted-panel frosted-panel-interactive flex flex-col justify-between rounded-[26px] p-7 sm:p-10 lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-[#52504A] dark:text-[#9A9891]">
                  Lenis Smooth Scroll · Three.js PBR · Dual Theme
                </p>

                <h1 className="mt-5 font-display text-[clamp(2.25rem,3.9vw,3.55rem)] font-extrabold leading-[1.06] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                  Tactile hardware craft meets kinetic web space.
                </h1>

                <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
                  RMDHN blends warm bone-white industrial computing with real-time WebGL geometry,
                  playful ASCII micro-interactions, and fluid inertia scrolling. Orbit the live unit
                  or tap its physical <span className="font-mono font-semibold text-[#C9561E] dark:text-[#F47C3C]">^</span> switch
                  to cycle display modes.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection('console')}
                    className="press-scale subtle-neon-ring inline-flex items-center gap-2.5 rounded-xl bg-[#141413] px-5 py-3 text-sm font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
                  >
                    <AsciiHoverText text="Explore Hardware" />
                    <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick(soundEnabled);
                      handleReplayOnboarding();
                    }}
                    className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl px-3.5 py-3 text-sm font-medium text-[#52504A] hover:text-[#141413] dark:text-[#B9B5AA] dark:hover:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Replay Onboarding</span>
                  </button>
                </div>
              </div>

              {/* Clean Architectural Specs Strip (Unboxed Metadata, Tabular Numerals) */}
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#141413]/10 pt-6 dark:border-white/10">
                <div>
                  <div className="font-mono text-lg font-semibold text-[#141413] tabular-nums dark:text-[#F4F1EA]">
                    12+
                  </div>
                  <div className="mt-0.5 text-xs text-[#76736B] dark:text-[#848179]">
                    3D Mesh Parts
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold text-[#008A60] tabular-nums dark:text-[#34F5B5]">
                    60fps
                  </div>
                  <div className="mt-0.5 text-xs text-[#76736B] dark:text-[#848179]">
                    Lenis Inertia
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold text-[#C9561E] tabular-nums dark:text-[#F47C3C]">
                    {String(scrollPct).padStart(2, '0')}%
                  </div>
                  <div className="mt-0.5 text-xs text-[#76736B] dark:text-[#848179]">
                    Scroll Depth
                  </div>
                </div>
              </div>
            </div>

            {/* Right Focal 3D Three.js Console Stage */}
            <div className="lg:col-span-7">
              <ConsoleViewport3D
                isDark={isDark}
                onToggleTheme={handleToggleTheme}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
                scrollProgressRef={scrollProgressRef}
                scrollVelocityRef={scrollVelocityRef}
                onReplayOnboarding={handleReplayOnboarding}
              />
            </div>
          </section>

          {/* Subtle Downward Scroll Hint */}
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => scrollToSection('console')}
              className="subtle-neon-ring group inline-flex items-center gap-3 rounded-xl px-4 py-2 text-xs font-mono text-[#76736B] transition-colors hover:text-[#141413] dark:text-[#848179] dark:hover:text-[#F4F1EA] cursor-pointer"
            >
              <span className="h-px w-8 bg-[#141413]/15 transition-colors group-hover:bg-[#008A60] dark:bg-white/15 dark:group-hover:bg-[#34F5B5]" />
              <AsciiHoverText text="Scroll down to explore" />
              <ArrowDownRight className="h-3.5 w-3.5 text-[#C9561E] transition-transform duration-200 group-hover:translate-y-0.5 dark:text-[#F47C3C]" />
              <span className="h-px w-8 bg-[#141413]/15 transition-colors group-hover:bg-[#C9561E] dark:bg-white/15 dark:group-hover:bg-[#F47C3C]" />
            </button>
          </div>

          {/* SECTION 2: Hardware & Form Factor Concept Gallery */}
          <section id="console" className="mt-16 lg:mt-24">
            <ScrollReveal className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                  Industrial Studies · White Bone Prototype Archive
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-tight tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                  From monochrome desktop silhouette to living 3D artifact.
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                Select any hardware plate below to inspect the surface finish, grid display proportions, and signature caret keycap in detail.
              </p>
            </ScrollReveal>

            <HardwareShowcase soundEnabled={soundEnabled} />
          </section>

          {/* SECTION 3: Playful ASCII Projection & Spatial Architecture */}
          <section id="playground" className="mt-24 lg:mt-32">
            <ScrollReveal className="mb-10 max-w-2xl">
              <p className="text-xs font-medium text-[#C9561E] dark:text-[#F47C3C]">
                Interactive System · ASCII & Spatial Motion
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-tight tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                Engineered for smooth motion and effortless accessibility.
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <ScrollReveal className="lg:col-span-7" delayMs={60}>
                <AsciiSculptureCard
                  isDark={isDark}
                  soundEnabled={soundEnabled}
                  scrollVelocityRef={scrollVelocityRef}
                />
              </ScrollReveal>

              <ScrollReveal className="lg:col-span-5" delayMs={150}>
                <div className="frosted-panel frosted-panel-interactive frosted-amber-hover flex h-full flex-col justify-between rounded-[24px] p-6 sm:p-8">
                  <div className="divide-y divide-[#141413]/9 dark:divide-white/9">
                    {CAPABILITIES.map((cap) => (
                      <div key={cap.num} className="py-5 first:pt-0 last:pb-0">
                        <h3 className="font-display text-lg font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                          <span
                            className={`mr-2 font-mono text-xs font-semibold tabular-nums ${
                              cap.accent === 'amber'
                                ? 'text-[#C9561E] dark:text-[#F47C3C]'
                                : 'text-[#008A60] dark:text-[#34F5B5]'
                            }`}
                          >
                            {cap.num}
                          </span>
                          {cap.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                          {cap.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </section>

          {/* SECTION 4: Interactive Studio Brief & Theme Showcase */}
          <section id="studio" className="mt-24 lg:mt-32">
            <ScrollReveal>
              <div className="frosted-panel frosted-panel-interactive grid grid-cols-1 gap-10 rounded-[28px] p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                      Collaboration · Custom Interactive Builds
                    </p>
                    <h2 className="mt-2.5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-tight tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                      Ready to craft your next spatial web experience?
                    </h2>
                    <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      Whether you are launching a hardware flagship, an interactive 3D showcase, or a
                      tactile ASCII design system, send a quick brief and we will map the architecture.
                    </p>
                  </div>

                  <div className="mt-8 space-y-2 border-t border-[#141413]/10 pt-6 text-xs text-[#76736B] dark:border-white/10 dark:text-[#848179]">
                    <div className="font-mono text-[#141413] dark:text-[#F4F1EA]">studio@rmdhn.space</div>
                    <div>Jakarta · Worldwide Remote · Response within 24h</div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  {formSubmitted ? (
                    <div className="flex h-full min-h-[280px] flex-col items-start justify-center rounded-[20px] border border-[#008A60]/25 bg-[#008A60]/[0.06] p-8 dark:border-[#34F5B5]/25 dark:bg-[#34F5B5]/[0.07]">
                      <CheckCircle2 className="h-8 w-8 text-[#008A60] dark:text-[#34F5B5]" />
                      <h3 className="mt-4 font-display text-2xl font-bold text-[#141413] dark:text-[#F4F1EA]">
                        Brief received, {name}.
                      </h3>
                      <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                        We logged your <span className="font-medium text-[#141413] dark:text-[#F4F1EA]">{selectedFocus}</span> inquiry
                        and will follow up at <span className="font-mono">{email}</span>.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          playKeyClick(soundEnabled);
                          setFormSubmitted(false);
                          setName('');
                          setEmail('');
                          setBrief('');
                        }}
                        className="mt-6 rounded-xl border border-[#141413]/15 px-4 py-2 text-xs font-semibold text-[#141413] transition-colors hover:bg-[#141413]/5 dark:border-white/15 dark:text-[#F4F1EA] dark:hover:bg-white/10 cursor-pointer"
                      >
                        Send Another Note
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleBriefSubmit} noValidate className="space-y-5">
                      <div>
                        <label className="block text-xs font-medium text-[#52504A] dark:text-[#B9B5AA]">
                          Project Focus
                        </label>
                        <div className="mt-2 inline-flex flex-wrap gap-1.5 rounded-xl bg-[#E5E0D5] p-1 dark:bg-[#0B0D10]">
                          {FOCUS_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                playHoverTick(soundEnabled);
                                setSelectedFocus(opt);
                              }}
                              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                selectedFocus === opt
                                  ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]'
                                  : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="brief-name" className="block text-xs font-medium text-[#52504A] dark:text-[#B9B5AA]">
                            Your Name
                          </label>
                          <input
                            id="brief-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            aria-invalid={Boolean(formError && !name.trim())}
                            aria-describedby={formError ? 'brief-form-error' : undefined}
                            placeholder="Rio Ramadhan"
                            className="subtle-neon-ring mt-1.5 w-full rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/12 dark:bg-[#0E1014]/90 dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                          />
                        </div>

                        <div>
                          <label htmlFor="brief-email" className="block text-xs font-medium text-[#52504A] dark:text-[#B9B5AA]">
                            Email Address
                          </label>
                          <input
                            id="brief-email"
                            name="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            aria-invalid={Boolean(formError && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))}
                            aria-describedby={formError ? 'brief-form-error' : undefined}
                            placeholder="name@company.com"
                            className="subtle-neon-ring mt-1.5 w-full rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/12 dark:bg-[#0E1014]/90 dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="brief-details" className="block text-xs font-medium text-[#52504A] dark:text-[#B9B5AA]">
                          Project Outline
                        </label>
                        <textarea
                          id="brief-details"
                          name="brief"
                          rows={3}
                          value={brief}
                          onChange={(e) => setBrief(e.target.value)}
                          aria-invalid={Boolean(formError && brief.trim().length < 10)}
                          aria-describedby={formError ? 'brief-form-error' : undefined}
                          placeholder="3D product stage launch in Q3, targeting interactive desktop and mobile…"
                          className="subtle-neon-ring mt-1.5 w-full resize-none rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/12 dark:bg-[#0E1014]/90 dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                        />
                      </div>

                      {formError && (
                        <p id="brief-form-error" role="alert" className="text-xs font-medium text-[#B91C1C] dark:text-[#F87171]">
                          {formError}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-4 pt-1">
                        <span className="text-xs text-[#76736B] dark:text-[#848179]">
                          No spam · Direct designer reply
                        </span>
                        <button
                          type="submit"
                          className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl bg-[#141413] px-5 py-3 text-sm font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
                        >
                          <AsciiHoverText text="Send Project Brief" />
                          <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </ScrollReveal>
          </section>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="relative border-t border-[#141413]/9 bg-[#F4F1EA]/70 backdrop-blur-md dark:border-white/9 dark:bg-[#08090B]/74">
          <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-6 py-8 sm:flex-row sm:items-center lg:px-10">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#141413] font-mono text-xs font-semibold text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#08090B]">
                ^
              </span>
              <span className="font-display text-sm font-bold tracking-tight">RMDHN</span>
              <span className="text-xs text-[#76736B] dark:text-[#848179]">·</span>
              <span className="text-xs text-[#76736B] dark:text-[#848179]">
                © {new Date().getFullYear()} Spatial Hardware & Web Craft
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#52504A] dark:text-[#9A9891]">
              <button
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  handleToggleTheme();
                }}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#141413] dark:hover:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
              >
                {isDark ? <Sun className="h-3.5 w-3.5 text-[#F47C3C]" /> : <Moon className="h-3.5 w-3.5 text-[#008A60]" />}
                <span>{isDark ? 'White Bone Mode' : 'Dark Obsidian Mode'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  handleReplayOnboarding();
                }}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#141413] dark:hover:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Boot Console</span>
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
