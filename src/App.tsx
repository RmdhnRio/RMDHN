import { FormEvent, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Mail,
  Monitor,
  Moon,
  RotateCcw,
  Send,
  Sun,
  X,
} from 'lucide-react';
import { AsciiInteractiveField } from './components/AsciiInteractiveField';
import { AsciiHoverText } from './components/AsciiHoverText';
import { HardwareShowcase } from './components/HardwareShowcase';
import { AsciiSculptureCard } from './components/AsciiSculptureCard';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ScrollReveal } from './components/ScrollReveal';
import { ProjectsPage } from './components/ProjectsPage';
import { SocialPage } from './components/SocialPage';
import { NotesPage } from './components/NotesPage';
import { GraphDataset, NeuralKnowledgeGraph } from './components/NeuralKnowledgeGraph';
import { AboutMePage } from './components/AboutMePage';
import { DigitalMeishiCard } from './components/DigitalMeishiCard';
import { BriefModeOverview } from './components/BriefModeOverview';
import { NotFoundPage } from './components/NotFoundPage';
import { ResumePrintMode, ResumePrintSheet } from './components/ResumePrintSheet';
import { StartProjectModal } from './components/StartProjectModal';
import { PixelDuckEasterEgg } from './components/PixelDuckEasterEgg';
import { Locale, LOCALE_OPTIONS, PageId, TRANSLATIONS } from './i18n/translations';
import {
  buildProjectInquiryEmail,
  LEARNING_NOTES,
  LearningNote,
  SOCIAL_LINKS,
} from './data/portfolioData';
import { SeoRouteId } from './seo/staticRoutes';
import { usePageMeta } from './seo/usePageMeta';
import { playHoverTick, playKeyClick } from './utils/sound';

// Lazy-load Three.js WebGL bundles so Brief Mode & mobile devices never download 3D code unnecessarily
const OnboardingConsole = lazy(() =>
  import('./components/OnboardingConsole').then((m) => ({ default: m.OnboardingConsole }))
);
const ConsoleViewport3D = lazy(() =>
  import('./components/ConsoleViewport3D').then((m) => ({ default: m.ConsoleViewport3D }))
);

type ViewMode = 'console' | 'brief';
type GraphTransitionPhase =
  | 'idle'
  | 'dimming'
  | 'holding-dark'
  | 'zooming-in'
  | 'exiting-dark'
  | 'revealing-notes';

const PAGE_IDS: PageId[] = ['overview', 'projects', 'social', 'notes', 'about'];

function pageToPath(page: PageId): string {
  return page === 'overview' ? '/' : `/${page}`;
}

function resolveGraphDatasetFromLocation(): GraphDataset {
  if (typeof window === 'undefined') return 'notion';
  const param = new URLSearchParams(window.location.search).get('dataset');
  return param === 'engineering' ? 'engineering' : 'notion';
}

function resolveRouteFromLocation(): { route: SeoRouteId; rawPath: string } {
  if (typeof window === 'undefined') {
    return { route: 'overview', rawPath: '/' };
  }

  const cleanPath = window.location.pathname
    .replace(/\.html$/i, '')
    .replace(/\/+$/, '')
    .toLowerCase();

  // Standalone unlisted Neural Constellation Graph route (strictly accessed via Notes / Nikki & Engineering Index)
  if (cleanPath === '/notes/graph') {
    return { route: 'graph', rawPath: '/notes/graph' };
  }

  // Support legacy #hash links seamlessly on root path
  if (cleanPath === '' || cleanPath === '/index') {
    const hashRaw = window.location.hash.replace('#', '').trim().toLowerCase();
    if (hashRaw && PAGE_IDS.includes(hashRaw as PageId)) {
      const upgraded = pageToPath(hashRaw as PageId);
      window.history.replaceState(null, '', upgraded);
      return { route: hashRaw as PageId, rawPath: upgraded };
    }
    return { route: 'overview', rawPath: '/' };
  }

  const segment = cleanPath.replace(/^\//, '');
  if (PAGE_IDS.includes(segment as PageId)) {
    return { route: segment as PageId, rawPath: `/${segment}` };
  }

  return { route: 'notFound', rawPath: window.location.pathname };
}

function getInitialViewMode(): ViewMode {
  if (typeof window === 'undefined') return 'console';
  const isMobile = window.innerWidth < 768;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return isMobile || reducedMotion ? 'brief' : 'console';
}

function resolveEmbedConfig(): {
  isNotionEmbed: boolean;
  embedTheme: 'dark' | 'light' | null;
  embedToken: string;
} {
  if (typeof window === 'undefined') {
    return { isNotionEmbed: false, embedTheme: null, embedToken: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const isNotionEmbed = params.get('embed') === 'notion';
  const themeParam = params.get('theme');
  const embedTheme = themeParam === 'dark' || themeParam === 'light' ? themeParam : null;
  const rawToken = params.get('token') ?? '';

  // Always remove any token parameter from browser URL immediately so it never persists in history or Referer headers
  if (params.has('token')) {
    params.delete('token');
    const cleanQuery = params.toString();
    const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', cleanUrl);
  }

  const embedToken =
    isNotionEmbed && rawToken.length > 0 && rawToken.length <= 256 ? rawToken : '';

  return { isNotionEmbed, embedTheme, embedToken };
}

export default function App() {
  const initialLocation = useMemo(() => resolveRouteFromLocation(), []);
  const initialMode = useMemo(() => getInitialViewMode(), []);
  const embedConfig = useMemo(() => resolveEmbedConfig(), []);

  const [isDark, setIsDark] = useState(embedConfig.embedTheme === 'dark');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [locale, setLocale] = useState<Locale>('en');
  const [activeRoute, setActiveRoute] = useState<SeoRouteId>(initialLocation.route);
  const [attemptedPath, setAttemptedPath] = useState<string>(initialLocation.rawPath);
  const [viewMode, setViewMode] = useState<ViewMode>(initialMode);
  // Desktop Console Mode opens CRT boot on root Overview; Mobile Brief Mode, Notion embed & deep-linked routes skip boot
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    !embedConfig.isNotionEmbed && initialMode === 'console' && initialLocation.route === 'overview'
  );
  const [onboardingExiting, setOnboardingExiting] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [printMode, setPrintMode] = useState<ResumePrintMode>('both');
  const [printDate, setPrintDate] = useState<Date>(() => new Date());
  const [scrollPct, setScrollPct] = useState(0);
  const [graphDataset, setGraphDataset] = useState<GraphDataset>(() =>
    resolveGraphDatasetFromLocation()
  );
  const [graphTopicFilter, setGraphTopicFilter] = useState<string>('all');
  const [graphTransition, setGraphTransition] = useState<GraphTransitionPhase>('idle');
  const [activeGraphNote, setActiveGraphNote] = useState<LearningNote | null>(null);

  // Keep <title>, OpenGraph, Twitter Card, canonical URL, and JSON-LD synced per route & locale
  usePageMeta(activeRoute, locale);

  // Overview inline Studio Brief form state (connected to mailrioramadhan@gmail.com automation)
  const [selectedFocusIdx, setSelectedFocusIdx] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brief, setBrief] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [copiedInlineMail, setCopiedInlineMail] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const graphTransitionTimersRef = useRef<number[]>([]);

  const clearGraphTransitionTimers = useCallback(() => {
    for (const id of graphTransitionTimersRef.current) {
      window.clearTimeout(id);
    }
    graphTransitionTimersRef.current = [];
  }, []);

  useEffect(() => () => clearGraphTransitionTimers(), [clearGraphTransitionTimers]);

  const t = TRANSLATIONS[locale];

  const navItems: Array<{ id: PageId; label: string }> = [
    { id: 'overview', label: t.nav.overview },
    { id: 'projects', label: t.nav.projects },
    { id: 'social', label: t.nav.social },
    { id: 'notes', label: t.nav.notes },
    { id: 'about', label: t.nav.about },
  ];

  // Sync <html lang> attribute with active locale
  useEffect(() => {
    const match = LOCALE_OPTIONS.find((opt) => opt.code === locale);
    if (match) {
      document.documentElement.lang = match.htmlLang;
    }
  }, [locale]);

  // Sync browser Back/Forward (popstate) and legacy hash changes with clean URL routing
  useEffect(() => {
    const onRouteChange = () => {
      clearGraphTransitionTimers();
      setGraphTransition('idle');
      setActiveGraphNote(null);
      const resolved = resolveRouteFromLocation();
      setActiveRoute(resolved.route);
      setAttemptedPath(resolved.rawPath);
      if (resolved.route === 'graph') {
        setGraphDataset(resolveGraphDatasetFromLocation());
      }
    };
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, [clearGraphTransitionTimers]);

  // Sync Tailwind v4 dark class on <html> with transition suppression (zero color smearing)
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    void window.getComputedStyle(root).opacity;
    const raf = requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
    });
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('theme-switching');
    };
  }, [isDark]);

  // Initialize Lenis Smooth Scroll strictly in Console Mode (Brief Mode uses zero-overhead native scroll)
  useEffect(() => {
    if (viewMode === 'brief') return;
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
  }, [viewMode]);

  // Native scroll progress readout when in Brief Mode
  useEffect(() => {
    if (viewMode !== 'brief') return;
    const onNativeScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.round((window.scrollY / maxScroll) * 100)));
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    onNativeScroll();
    return () => window.removeEventListener('scroll', onNativeScroll);
  }, [viewMode, activeRoute]);

  // Pause Lenis while onboarding, inquiry modal, or fullscreen deep-space graph is active
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (showOnboarding || inquiryModalOpen || activeRoute === 'graph' || graphTransition !== 'idle') {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [showOnboarding, inquiryModalOpen, activeRoute, graphTransition]);

  // Escape dismissal for standalone Engineering Note Reader modal inside fullscreen graph
  useEffect(() => {
    if (!activeGraphNote) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setActiveGraphNote(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeGraphNote]);

  const handleOpenGraphNoteById = useCallback((noteId: string) => {
    const match = LEARNING_NOTES.find((n) => n.id === noteId);
    if (match) {
      setActiveGraphNote(match);
    }
  }, []);

  // 4-beat cinematic transition: Smooth dim to dark -> quiet anticipation pause -> fade reveal + deep-space camera zoom-in to nodes
  const handleEnterFullscreenGraph = useCallback(
    (dataset: GraphDataset) => {
      playKeyClick(soundEnabled);
      clearGraphTransitionTimers();
      const targetUrl = `/notes/graph?dataset=${dataset}`;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        setGraphDataset(dataset);
        setGraphTopicFilter('all');
        setActiveGraphNote(null);
        setActiveRoute('graph');
        setAttemptedPath('/notes/graph');
        window.history.pushState(null, '', targetUrl);
        setGraphTransition('idle');
        return;
      }

      // Beat 1 (0ms -> 600ms): Dim current Notes screen smoothly into deep obsidian darkness
      setGraphTransition('dimming');

      // Beat 2 (620ms -> 1180ms): Quiet anticipation pause in darkness while Space View mounts in standby (0.36x pulled-back camera)
      const commitTimer = window.setTimeout(() => {
        setGraphDataset(dataset);
        setGraphTopicFilter('all');
        setActiveGraphNote(null);
        setActiveRoute('graph');
        setAttemptedPath('/notes/graph');
        window.history.pushState(null, '', targetUrl);
        setGraphTransition('holding-dark');
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo({ top: 0 });
        }
      }, 620);

      // Beat 3 (1180ms -> 2600ms): Dissolve dark veil slowly while launching 60fps camera zoom-in dive into the node constellation
      const zoomRevealTimer = window.setTimeout(() => {
        setGraphTransition('zooming-in');
      }, 1180);

      // Beat 4 (2620ms): Settle seamlessly into full interactive zero-gravity mode
      const settleTimer = window.setTimeout(() => {
        setGraphTransition('idle');
      }, 2620);

      graphTransitionTimersRef.current = [commitTimer, zoomRevealTimer, settleTimer];
    },
    [soundEnabled, clearGraphTransitionTimers]
  );

  // Smooth reverse cinematic dim -> brief pause -> gentle reveal back to /notes
  const handleExitFullscreenGraph = useCallback(() => {
    playKeyClick(soundEnabled);
    clearGraphTransitionTimers();
    setActiveGraphNote(null);
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setActiveRoute('notes');
      setAttemptedPath('/notes');
      window.history.pushState(null, '', '/notes');
      setGraphTransition('idle');
      return;
    }

    setGraphTransition('exiting-dark');

    const commitTimer = window.setTimeout(() => {
      setActiveRoute('notes');
      setAttemptedPath('/notes');
      window.history.pushState(null, '', '/notes');
    }, 420);

    const revealTimer = window.setTimeout(() => {
      setGraphTransition('revealing-notes');
    }, 560);

    const settleTimer = window.setTimeout(() => {
      setGraphTransition('idle');
    }, 1120);

    graphTransitionTimersRef.current = [commitTimer, revealTimer, settleTimer];
  }, [soundEnabled, clearGraphTransitionTimers]);

  const navigateToPage = useCallback(
    (page: PageId) => {
      playHoverTick(soundEnabled);
      const nextPath = pageToPath(page);
      setActiveRoute(page);
      setAttemptedPath(nextPath);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState(null, '', nextPath);
      }
      setScrollPct(0);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0 });
      }
    },
    [soundEnabled]
  );

  const handleSetViewMode = useCallback(
    (nextMode: ViewMode) => {
      playKeyClick(soundEnabled);
      setViewMode(nextMode);
      if (nextMode === 'brief') {
        setShowOnboarding(false);
        setOnboardingExiting(false);
      }
    },
    [soundEnabled]
  );

  const scrollToOverviewSection = useCallback(
    (id: string) => {
      playHoverTick(soundEnabled);
      const target = document.getElementById(id);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -84, duration: 1.1 });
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

  const handleChangeLocale = useCallback(
    (next: Locale) => {
      playHoverTick(soundEnabled);
      setLocale(next);
    },
    [soundEnabled]
  );

  const handleReplayOnboarding = useCallback(() => {
    setViewMode('console');
    setActiveRoute('overview');
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
    setOnboardingExiting(false);
    setShowOnboarding(true);
  }, []);

  // Export Official JIS A4 PDF via native @media print
  const handleExportPdf = useCallback((mode: ResumePrintMode) => {
    const now = new Date();
    const year = now.getFullYear();
    setPrintDate(now);
    setPrintMode(mode);
    const prevTitle = document.title;
    const pdfTitle =
      mode === 'rirekisho'
        ? `履歴書_リオ・ラマダン_${year}`
        : mode === 'shokumukeirekisho'
        ? `職務経歴書_リオ・ラマダン_${year}`
        : `履歴書・職務経歴書_リオ・ラマダン_${year}`;

    document.title = pdfTitle;

    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
        window.setTimeout(restore, 1500);
      });
    });
  }, []);

  // Formatted email for Overview inline Studio Brief
  const inlineFocusLabel = t.inquiry.focusOptions[selectedFocusIdx] ?? t.inquiry.focusOptions[0];
  const inlineEmailPackage = useMemo(
    () =>
      buildProjectInquiryEmail({
        locale,
        focus: inlineFocusLabel,
        name,
        email,
        timeline: t.inquiry.timelineOptions[0],
        outline: brief,
      }),
    [locale, inlineFocusLabel, name, email, t.inquiry.timelineOptions, brief]
  );

  const handleBriefSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (!name.trim()) {
      setFormError(t.inquiry.errors.name);
      return;
    }
    if (!emailValid) {
      setFormError(t.inquiry.errors.email);
      return;
    }
    if (brief.trim().length < 10) {
      setFormError(t.inquiry.errors.brief);
      return;
    }

    playKeyClick(soundEnabled);
    setFormError(null);
    setFormSubmitted(true);
  };

  const handleCopyInlineMail = async () => {
    playKeyClick(soundEnabled);
    try {
      await navigator.clipboard.writeText(
        `To: ${inlineEmailPackage.to}\nSubject: ${inlineEmailPackage.subject}\n\n${inlineEmailPackage.body}`
      );
      setCopiedInlineMail(true);
      window.setTimeout(() => setCopiedInlineMail(false), 2200);
    } catch {
      setCopiedInlineMail(false);
    }
  };

  const isRecessedUnderOnboarding = showOnboarding && !onboardingExiting;

  if (embedConfig.isNotionEmbed && activeRoute === 'notes') {
    return (
      <div className="min-h-screen overscroll-contain bg-[#F4F1EA] p-4 text-[#141413] dark:bg-[#08090B] dark:text-[#F4F1EA]">
        <div className="frosted-panel mx-auto max-w-[1100px] rounded-[24px] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between border-b border-[#141413]/10 pb-3 dark:border-white/10">
            <div className="font-mono text-xs font-semibold text-[#008A60] dark:text-[#34F5B5]">
              RMDHN · ~日記毎日 Neural Knowledge Graph
            </div>
            <button
              type="button"
              onClick={handleToggleTheme}
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/14 px-2.5 py-1 font-mono text-[11px] dark:border-white/14 cursor-pointer"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-[#F47C3C]" strokeWidth={1.75} />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#008A60]" strokeWidth={1.75} />
              )}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          <NeuralKnowledgeGraph
            locale={locale}
            isDark={isDark}
            soundEnabled={false}
            selectedTopic="all"
            onOpenNoteById={() => {}}
            embedMode
            embedToken={embedConfig.embedToken}
          />
        </div>
      </div>
    );
  }

  const isVeilOpaque =
    graphTransition === 'dimming' ||
    graphTransition === 'holding-dark' ||
    graphTransition === 'exiting-dark';
  const showHoldCaption = graphTransition === 'holding-dark';
  const graphEntranceStage =
    graphTransition === 'dimming' || graphTransition === 'holding-dark'
      ? 'standby'
      : graphTransition === 'zooming-in'
      ? 'zooming'
      : 'ready';
  const veilCaption =
    locale === 'jp'
      ? '無重力・星座空間へ移行中…'
      : locale === 'id'
      ? 'Memasuki ruang rasi bintang…'
      : 'Entering zero-gravity constellation…';

  const transitionVeilOverlay = (
    <div
      key="cosmic-graph-veil"
      aria-hidden="true"
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-[#020307] transition-[opacity] ${
        graphTransition === 'dimming'
          ? 'pointer-events-auto opacity-100 duration-[600ms] ease-[cubic-bezier(0.4,0,0.2,1)]'
          : graphTransition === 'holding-dark'
          ? 'pointer-events-auto opacity-100 duration-[200ms] ease-linear'
          : graphTransition === 'exiting-dark'
          ? 'pointer-events-auto opacity-100 duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)]'
          : graphTransition === 'zooming-in'
          ? 'pointer-events-none opacity-0 duration-[1050ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          : 'pointer-events-none opacity-0 duration-[540ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(52,245,181,0.11)_0%,rgba(244,124,60,0.04)_26%,rgba(2,3,7,0)_62%)] transition-[opacity] duration-[500ms] ease-out ${
          isVeilOpaque ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`relative flex flex-col items-center gap-3.5 transition-[opacity,transform] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showHoldCaption ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-1.5 scale-95 opacity-0'
        }`}
      >
        <span className="h-2 w-2 rounded-full bg-[#34F5B5] shadow-[0_0_22px_rgba(52,245,181,0.85)]" />
        <span className="font-mono text-[11px] tracking-[0.18em] text-[#B9B5AA] uppercase">
          {veilCaption}
        </span>
      </div>
    </div>
  );

  // Dedicated Standalone Fullscreen Deep-Space Constellation Page (/notes/graph — NO Header / NO Footer)
  if (activeRoute === 'graph') {
    return (
      <>
        {transitionVeilOverlay}
        <main
          id="main-content"
          className={`fixed inset-0 z-30 h-dvh w-screen overflow-hidden bg-[#020307] text-[#F4F1EA] transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            graphTransition === 'exiting-dark'
              ? 'scale-[0.96] opacity-50'
              : 'scale-100 opacity-100'
          }`}
        >
          <NeuralKnowledgeGraph
            locale={locale}
            isDark={true}
            soundEnabled={soundEnabled}
            selectedTopic={graphTopicFilter}
            onSelectTopic={setGraphTopicFilter}
            onOpenNoteById={handleOpenGraphNoteById}
            fullscreenMode
            initialDataset={graphDataset}
            entranceStage={graphEntranceStage}
            onExitFullscreen={handleExitFullscreenGraph}
          />

          {/* Dark-Space Note Reader Modal when opening Engineering Index notes inside Fullscreen */}
          {activeGraphNote && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="space-note-reader-title"
              className="fixed inset-0 z-[60] flex items-center justify-center bg-[#020307]/75 p-4 backdrop-blur-md sm:p-6"
              onClick={() => setActiveGraphNote(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="max-h-[85dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[24px] border border-white/12 bg-[#07090F]/95 p-6 text-[#F4F1EA] shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-8"
              >
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#34F5B5]">
                      <span>{activeGraphNote.code}</span>
                      <span>·</span>
                      <span>{activeGraphNote.topic}</span>
                      <span>·</span>
                      <span className="tabular-nums text-[#8B91A0]">
                        {activeGraphNote.updated} · {activeGraphNote.readTime}
                      </span>
                    </div>
                    <h2
                      id="space-note-reader-title"
                      className="mt-2 font-display text-2xl font-bold leading-snug text-[#F4F1EA]"
                    >
                      {activeGraphNote.title[locale]}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playHoverTick(soundEnabled);
                      setActiveGraphNote(null);
                    }}
                    aria-label={t.notes.closeNote}
                    className="press-scale subtle-neon-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/14 text-[#9A9891] transition-colors hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="mt-5 space-y-6">
                  <p className="text-[15px] leading-relaxed text-[#E5E1D8]">
                    {activeGraphNote.body[locale]}
                  </p>

                  <div className="rounded-[18px] border border-white/10 bg-white/[0.04] p-5">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#F47C3C]">
                      {t.notes.keyTakeaways}
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {activeGraphNote.takeaways[locale].map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[#B9B5AA]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#34F5B5]"
                            strokeWidth={1.75}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </>
    );
  }

  return (
    <>
      {transitionVeilOverlay}

      {/* Official JIS A4 Printable Resume Document (Hidden on screen, crisp vector in PDF export) */}
      <ResumePrintSheet mode={printMode} asOfDate={printDate} />

      {/* Interactive Web Shell (Hidden during PDF print export) */}
      <div
        className={`no-print relative min-h-screen bg-[#F4F1EA] text-[#141413] transition-[transform,opacity,filter] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#08090B] dark:text-[#F4F1EA] ${
          graphTransition === 'dimming' || graphTransition === 'holding-dark'
            ? 'scale-[0.985] opacity-35 blur-[2px]'
            : 'scale-100 opacity-100 blur-0'
        }`}
      >
        {/* Onboarding Stage: Lazy-Loaded Full-Bleed Vintage CRT Television Zoom Portal (Console Mode) */}
        {showOnboarding && viewMode === 'console' && (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F4F1EA] font-mono text-xs text-[#52504A] dark:bg-[#08090B] dark:text-[#9A9891]">
                Initializing RMDHN Console…
              </div>
            }
          >
            <OnboardingConsole
              isDark={isDark}
              onToggleTheme={handleToggleTheme}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              locale={locale}
              onChangeLocale={handleChangeLocale}
              onSwitchToBrief={() => handleSetViewMode('brief')}
              onExitStart={() => setOnboardingExiting(true)}
              onComplete={() => {
                setShowOnboarding(false);
                setOnboardingExiting(false);
              }}
            />
          </Suspense>
        )}

        {/* Start Project Automated Email Modal (Target: mailrioramadhan@gmail.com) */}
        <StartProjectModal
          isOpen={inquiryModalOpen}
          locale={locale}
          soundEnabled={soundEnabled}
          onClose={() => setInquiryModalOpen(false)}
        />

        {/* Solid Base Background with Hover-Activated Emerald-to-Amber Glow (Console Mode) */}
        {viewMode === 'console' && <AmbientBackdrop isDark={isDark} />}

        {/* Subtle Ambient Interactive ASCII Layer Behind Content (Console Mode) */}
        {viewMode === 'console' && (
          <div className="pointer-events-none fixed inset-0 z-[1] opacity-75">
            <AsciiInteractiveField isDark={isDark} density={34} intensity={0.85} />
          </div>
        )}

        {/* Main Index Page Layer */}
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
            {t.nav.skipToContent}
          </a>

          {/* Frosted Sticky Top Navigation Bar with Quick Language Text Switcher */}
          <header className="sticky top-0 z-40 border-b border-[#141413]/9 bg-[#F4F1EA]/80 backdrop-blur-xl dark:border-white/9 dark:bg-[#08090B]/76">
            <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 lg:px-10">
              {/* Zone 1: Brand Wordmark */}
              <a
                href="/"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  navigateToPage('overview');
                }}
                className="font-display text-lg font-extrabold tracking-tight text-[#141413] dark:text-[#F4F1EA] whitespace-nowrap shrink-0"
              >
                RMDHN
              </a>

              {/* Zone 2: Clean Desktop Page Navigation */}
              <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
                {navItems.map((item) => {
                  const isActive = activeRoute === item.id;
                  const href = pageToPath(item.id);
                  return (
                    <a
                      key={item.id}
                      href={href}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                        e.preventDefault();
                        navigateToPage(item.id);
                      }}
                      aria-current={isActive ? 'page' : undefined}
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

              {/* Zone 3: Quick Language Text Buttons (EN / ID / JP) + Start Project Email CTA */}
              <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                <div
                  role="group"
                  aria-label={t.nav.languageLabel}
                  className="inline-flex items-center gap-1 font-mono text-[11px]"
                >
                  {LOCALE_OPTIONS.map((opt, idx) => (
                    <span key={opt.code} className="inline-flex items-center gap-1">
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-[#141413]/20 dark:text-white/20">
                          /
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleChangeLocale(opt.code)}
                        aria-pressed={locale === opt.code}
                        title={opt.native}
                        className={`subtle-neon-ring rounded px-1 py-0.5 transition-colors cursor-pointer ${
                          locale === opt.code
                            ? 'font-bold text-[#008A60] dark:text-[#34F5B5]'
                            : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playKeyClick(soundEnabled);
                    setInquiryModalOpen(true);
                  }}
                  className="press-scale subtle-neon-ring rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-[#F4F1EA] hover:bg-[#252523] dark:bg-[#F4F1EA] dark:text-[#08090B] dark:hover:bg-[#E5E1D8] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.nav.startProject}
                </button>
              </div>
            </div>

            {/* Mobile Horizontal Quick Navigation Strip (md:hidden) */}
            <nav
              aria-label="Mobile navigation"
              className="flex items-center gap-1 overflow-x-auto border-t border-[#141413]/8 px-4 py-2 md:hidden dark:border-white/8"
            >
              {navItems.map((item) => {
                const isActive = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToPage(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`press-scale rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                        : 'text-[#52504A] dark:text-[#9A9891]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Hairline Scroll Progress Bar */}
            <div className="h-[2px] w-full bg-transparent">
              <div
                className="h-full bg-gradient-to-r from-[#008A60] via-[#00A876] to-[#C9561E] dark:from-[#34F5B5] dark:via-[#2AD8A5] dark:to-[#F47C3C] transition-[width] duration-75 ease-out"
                style={{ width: `${scrollPct}%` }}
              />
            </div>
          </header>

          {/* Main Content Router */}
          <main id="main-content" className="relative mx-auto max-w-[1280px] px-5 pb-24 pt-7 sm:px-6 lg:px-10 lg:pt-10">
            {/* Workspace Dual-Mode Bar (Console Mode <-> Brief Reader Mode + Theme Quick Toggle) */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/8 pb-4 dark:border-white/8">
              <div
                role="group"
                aria-label="Display mode switch"
                className="inline-flex items-center gap-1 rounded-xl bg-[#E5E0D5]/85 p-1 dark:bg-[#101318]"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'console'}
                  onClick={() => handleSetViewMode('console')}
                  className={`press-scale inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    viewMode === 'console'
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{locale === 'jp' ? 'Consoleモード (3D)' : 'Console Mode'}</span>
                </button>

                <button
                  type="button"
                  aria-pressed={viewMode === 'brief'}
                  onClick={() => handleSetViewMode('brief')}
                  className={`press-scale inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    viewMode === 'brief'
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{locale === 'jp' ? 'Briefモード (60秒)' : 'Brief Mode'}</span>
                </button>
              </div>

              <div className="flex items-center gap-4 font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
                <span className="hidden sm:inline">
                  {viewMode === 'brief'
                    ? locale === 'jp'
                      ? '軽量リーダー表示 · WebGLオフ'
                      : locale === 'id'
                      ? 'Mode Ringkas · Tanpa WebGL Berat'
                      : '60s Scannable Reader · Zero WebGL'
                    : locale === 'jp'
                    ? '3D空間コンソール有効'
                    : locale === 'id'
                    ? 'Konsol 3D Interaktif Aktif'
                    : 'Interactive 3D Spatial Console'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    handleToggleTheme();
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-[#52504A] hover:text-[#141413] dark:text-[#B9B5AA] dark:hover:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
                >
                  {isDark ? (
                    <Sun className="h-3.5 w-3.5 text-[#F47C3C]" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-[#008A60]" />
                  )}
                  <span>{isDark ? t.footer.whiteBoneMode : t.footer.darkObsidianMode}</span>
                </button>
              </div>
            </div>

            {activeRoute === 'overview' && viewMode === 'brief' && (
              <BriefModeOverview
                locale={locale}
                soundEnabled={soundEnabled}
                onSwitchToConsole={() => handleSetViewMode('console')}
                onNavigate={navigateToPage}
                onExportCv={() => handleExportPdf('rirekisho')}
                onOpenInquiry={() => setInquiryModalOpen(true)}
              />
            )}

            {activeRoute === 'overview' && viewMode === 'console' && (
              <>
                {/* SECTION 1: Hero Architectural Split & Live Three.js 3D Console */}
                <section
                  id="overview"
                  className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10"
                >
                  {/* Left Narrative Anchor */}
                  <div className="frosted-panel frosted-panel-interactive flex flex-col justify-between rounded-[26px] p-7 sm:p-10 lg:col-span-5">
                    <div>
                      <p className="text-xs font-medium text-[#52504A] dark:text-[#9A9891]">
                        {t.overview.eyebrow}
                      </p>

                      <h1 className="mt-5 font-display text-[clamp(2.2rem,3.8vw,3.45rem)] font-extrabold leading-[1.06] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                        {t.overview.headline}
                      </h1>

                      <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
                        {t.overview.descriptionPrefix}{' '}
                        <span className="font-mono font-semibold text-[#C9561E] dark:text-[#F47C3C]">^</span>{' '}
                        {t.overview.descriptionSuffix}
                      </p>

                      <div className="mt-8 flex flex-wrap items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => navigateToPage('projects')}
                          className="press-scale subtle-neon-ring inline-flex items-center gap-2.5 rounded-xl bg-[#141413] px-5 py-3 text-sm font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
                        >
                          <AsciiHoverText text={t.overview.exploreProjects} />
                          <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                        </button>

                        <button
                          type="button"
                          onClick={() => scrollToOverviewSection('console')}
                          className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl border border-[#141413]/14 px-4 py-3 text-sm font-medium text-[#141413] hover:border-[#008A60]/45 dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5]/45 whitespace-nowrap cursor-pointer"
                        >
                          <span>{t.overview.exploreHardware}</span>
                          <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>

                    {/* Clean Architectural Specs Strip (JLPT N3 & TOEIC 840 Clarified Separately) */}
                    <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-[#141413]/10 pt-6 sm:grid-cols-4 dark:border-white/10">
                      <div>
                        <div className="font-mono text-base font-semibold text-[#141413] tabular-nums dark:text-[#F4F1EA]">
                          5+ Yrs
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-[#76736B] dark:text-[#848179]">
                          {t.overview.specs.meshParts}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-base font-semibold text-[#008A60] tabular-nums dark:text-[#34F5B5]">
                          JLPT N3
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-[#76736B] dark:text-[#848179]">
                          {t.overview.specs.inertia}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-base font-semibold text-[#008A60] tabular-nums dark:text-[#34F5B5]">
                          TOEIC 840
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-[#76736B] dark:text-[#848179]">
                          {t.overview.specs.toeic}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-base font-semibold text-[#C9561E] tabular-nums dark:text-[#F47C3C]">
                          {String(scrollPct).padStart(2, '0')}%
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-[#76736B] dark:text-[#848179]">
                          {t.overview.specs.scrollDepth}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Focal Lazy-Loaded 3D Three.js Console Stage */}
                  <div className="lg:col-span-7">
                    <Suspense
                      fallback={
                        <div className="frosted-panel flex h-[480px] items-center justify-center rounded-[26px] font-mono text-xs text-[#76736B] lg:h-[580px] dark:text-[#848179]">
                          Loading 3D Spatial Console…
                        </div>
                      }
                    >
                      <ConsoleViewport3D
                        isDark={isDark}
                        onToggleTheme={handleToggleTheme}
                        soundEnabled={soundEnabled}
                        onToggleSound={handleToggleSound}
                        scrollProgressRef={scrollProgressRef}
                        scrollVelocityRef={scrollVelocityRef}
                        onReplayOnboarding={handleReplayOnboarding}
                      />
                    </Suspense>
                  </div>
                </section>

                {/* Digital Meishi (名刺) Identity Block Directly Below Hero for Instant 60-Second Scannability */}
                <section className="mt-8">
                  <DigitalMeishiCard
                    locale={locale}
                    soundEnabled={soundEnabled}
                    compact
                    onExportCv={() => handleExportPdf('rirekisho')}
                    onOpenInquiry={() => setInquiryModalOpen(true)}
                    onOpenAbout={() => navigateToPage('about')}
                  />
                </section>

                {/* Subtle Downward Scroll Hint */}
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => scrollToOverviewSection('console')}
                    className="subtle-neon-ring group inline-flex items-center gap-3 rounded-xl px-4 py-2 text-xs font-mono text-[#76736B] transition-colors hover:text-[#141413] dark:text-[#848179] dark:hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <span className="h-px w-8 bg-[#141413]/15 transition-colors group-hover:bg-[#008A60] dark:bg-white/15 dark:group-hover:bg-[#34F5B5]" />
                    <AsciiHoverText text={t.overview.scrollHint} />
                    <ArrowDownRight className="h-3.5 w-3.5 text-[#C9561E] transition-transform duration-200 group-hover:translate-y-0.5 dark:text-[#F47C3C]" />
                    <span className="h-px w-8 bg-[#141413]/15 transition-colors group-hover:bg-[#C9561E] dark:bg-white/15 dark:group-hover:bg-[#F47C3C]" />
                  </button>
                </div>

                {/* SECTION 2: Hardware & Form Factor Concept Gallery */}
                <section id="console" className="mt-16 lg:mt-24">
                  <ScrollReveal className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                      <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                        {t.overview.hardwareEyebrow}
                      </p>
                      <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-tight tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                        {t.overview.hardwareTitle}
                      </h2>
                    </div>

                    <p className="max-w-sm text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      {t.overview.hardwareBody}
                    </p>
                  </ScrollReveal>

                  <HardwareShowcase soundEnabled={soundEnabled} />
                </section>

                {/* SECTION 3: Playful ASCII Projection & Spatial Architecture */}
                <section id="playground" className="mt-24 lg:mt-32">
                  <ScrollReveal className="mb-10 max-w-2xl">
                    <p className="text-xs font-medium text-[#C9561E] dark:text-[#F47C3C]">
                      {t.overview.playgroundEyebrow}
                    </p>
                    <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-tight tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                      {t.overview.playgroundTitle}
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
                          {t.overview.capabilities.map((cap) => (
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

                {/* SECTION 4: Automated Email Studio Brief (Target: mailrioramadhan@gmail.com) */}
                <section id="studio" className="mt-24 lg:mt-32">
                  <ScrollReveal>
                    <div className="frosted-panel frosted-panel-interactive grid grid-cols-1 gap-10 rounded-[28px] p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
                      <div className="flex flex-col justify-between lg:col-span-5">
                        <div>
                          <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                            {t.overview.studioEyebrow}
                          </p>
                          <h2 className="mt-2.5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-tight tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                            {t.overview.studioTitle}
                          </h2>
                          <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                            {t.overview.studioBody}
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              playKeyClick(soundEnabled);
                              setInquiryModalOpen(true);
                            }}
                            className="press-scale subtle-neon-ring mt-6 inline-flex items-center gap-2 rounded-xl border border-[#141413]/14 px-4 py-2.5 text-xs font-semibold text-[#141413] hover:border-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] cursor-pointer"
                          >
                            <Mail className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />
                            <span>{t.overview.openMailAutomation}</span>
                          </button>
                        </div>

                        <div className="mt-8 space-y-2 border-t border-[#141413]/10 pt-6 text-xs text-[#76736B] dark:border-white/10 dark:text-[#848179]">
                          <div className="font-mono font-semibold text-[#141413] dark:text-[#F4F1EA]">
                            {SOCIAL_LINKS.email}
                          </div>
                          <div>{t.overview.studioMeta}</div>
                        </div>
                      </div>

                      <div className="lg:col-span-7">
                        {formSubmitted ? (
                          <div className="flex h-full min-h-[290px] flex-col items-start justify-between rounded-[20px] border border-[#008A60]/25 bg-[#008A60]/[0.06] p-6 sm:p-8 dark:border-[#34F5B5]/25 dark:bg-[#34F5B5]/[0.07]">
                            <div>
                              <CheckCircle2 className="h-8 w-8 text-[#008A60] dark:text-[#34F5B5]" />
                              <h3 className="mt-4 font-display text-2xl font-bold text-[#141413] dark:text-[#F4F1EA]">
                                {t.inquiry.sentTitle} {name}.
                              </h3>
                              <p className="mt-2 max-w-[50ch] text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                                {t.inquiry.sentBody}
                              </p>

                              <pre className="mt-4 max-h-[140px] overflow-y-auto rounded-xl border border-[#141413]/10 bg-[#FAF8F3]/85 p-3 font-mono text-[11px] leading-relaxed text-[#141413] whitespace-pre-wrap dark:border-white/10 dark:bg-[#0B0E12]/90 dark:text-[#D9D5CA]">
                                {`Subject: ${inlineEmailPackage.subject}\n\n${inlineEmailPackage.body}`}
                              </pre>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center gap-2.5">
                              <a
                                href={inlineEmailPackage.mailtoHref}
                                onClick={() => playKeyClick(soundEnabled)}
                                className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl bg-[#141413] px-4 py-2.5 text-xs font-semibold text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]"
                              >
                                <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                                <span>{t.inquiry.launchMailApp}</span>
                              </a>

                              <a
                                href={inlineEmailPackage.gmailHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => playKeyClick(soundEnabled)}
                                className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl border border-[#C9561E]/35 bg-[#C9561E]/10 px-4 py-2.5 text-xs font-semibold text-[#C9561E] dark:border-[#F47C3C]/40 dark:text-[#F47C3C]"
                              >
                                <span>{t.inquiry.openGmail}</span>
                                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </a>

                              <button
                                type="button"
                                onClick={handleCopyInlineMail}
                                className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl border border-[#141413]/15 px-3.5 py-2.5 text-xs font-semibold text-[#141413] dark:border-white/15 dark:text-[#F4F1EA] cursor-pointer"
                              >
                                {copiedInlineMail ? (
                                  <Check className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                <span>{copiedInlineMail ? t.inquiry.copiedLabel : t.inquiry.copyFormatted}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  playKeyClick(soundEnabled);
                                  setFormSubmitted(false);
                                }}
                                className="rounded-xl px-3 py-2 text-xs font-medium text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA] cursor-pointer"
                              >
                                {t.inquiry.sendAnother}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <form onSubmit={handleBriefSubmit} noValidate className="space-y-5">
                            <div>
                              <label className="block text-xs font-medium text-[#52504A] dark:text-[#B9B5AA]">
                                {t.inquiry.focusLabel}
                              </label>
                              <div className="mt-2 inline-flex flex-wrap gap-1.5 rounded-xl bg-[#E5E0D5] p-1 dark:bg-[#0B0D10]">
                                {t.inquiry.focusOptions.map((opt, idx) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      playHoverTick(soundEnabled);
                                      setSelectedFocusIdx(idx);
                                    }}
                                    className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                      selectedFocusIdx === idx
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
                                <label
                                  htmlFor="brief-name"
                                  className="block text-xs font-medium text-[#52504A] dark:text-[#B9B5AA]"
                                >
                                  {t.inquiry.nameLabel}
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
                                  placeholder={t.inquiry.namePlaceholder}
                                  className="subtle-neon-ring mt-1.5 w-full rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/12 dark:bg-[#0E1014]/90 dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="brief-email"
                                  className="block text-xs font-medium text-[#52504A] dark:text-[#B9B5AA]"
                                >
                                  {t.inquiry.emailLabel}
                                </label>
                                <input
                                  id="brief-email"
                                  name="email"
                                  type="email"
                                  inputMode="email"
                                  autoComplete="email"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  aria-invalid={Boolean(
                                    formError && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
                                  )}
                                  aria-describedby={formError ? 'brief-form-error' : undefined}
                                  placeholder={t.inquiry.emailPlaceholder}
                                  className="subtle-neon-ring mt-1.5 w-full rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/12 dark:bg-[#0E1014]/90 dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                                />
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="brief-details"
                                className="block text-xs font-medium text-[#52504A] dark:text-[#B9B5AA]"
                              >
                                {t.inquiry.outlineLabel}
                              </label>
                              <textarea
                                id="brief-details"
                                name="brief"
                                rows={3}
                                value={brief}
                                onChange={(e) => setBrief(e.target.value)}
                                aria-invalid={Boolean(formError && brief.trim().length < 10)}
                                aria-describedby={formError ? 'brief-form-error' : undefined}
                                placeholder={t.inquiry.outlinePlaceholder}
                                className="subtle-neon-ring mt-1.5 w-full resize-none rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/12 dark:bg-[#0E1014]/90 dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                              />
                            </div>

                            {formError && (
                              <p
                                id="brief-form-error"
                                role="alert"
                                className="text-xs font-medium text-[#B91C1C] dark:text-[#F87171]"
                              >
                                {formError}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                              <span className="text-xs text-[#76736B] dark:text-[#848179]">
                                {t.inquiry.noSpamNote}
                              </span>
                              <button
                                type="submit"
                                className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl bg-[#141413] px-5 py-3 text-sm font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
                              >
                                <AsciiHoverText text={t.inquiry.sendBrief} />
                                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    </div>
                  </ScrollReveal>
                </section>
              </>
            )}

            {activeRoute === 'projects' && <ProjectsPage locale={locale} soundEnabled={soundEnabled} />}

            {activeRoute === 'social' && (
              <SocialPage
                locale={locale}
                soundEnabled={soundEnabled}
                onOpenInquiry={() => setInquiryModalOpen(true)}
              />
            )}

            {activeRoute === 'notes' && (
              <NotesPage
                locale={locale}
                isDark={isDark}
                soundEnabled={soundEnabled}
                onOpenFullscreenGraph={handleEnterFullscreenGraph}
              />
            )}

            {activeRoute === 'about' && (
              <AboutMePage
                locale={locale}
                soundEnabled={soundEnabled}
                onExportPdf={handleExportPdf}
                onOpenInquiry={() => setInquiryModalOpen(true)}
              />
            )}

            {activeRoute === 'notFound' && (
              <NotFoundPage
                locale={locale}
                soundEnabled={soundEnabled}
                attemptedPath={attemptedPath}
                onNavigate={navigateToPage}
              />
            )}
          </main>

          {/* Editorial Footer with Quick Page Nav + Quick Language Switcher + Pixel Duck Easter Egg */}
          <footer className="relative border-t border-[#141413]/9 bg-[#F4F1EA]/74 backdrop-blur-md dark:border-white/9 dark:bg-[#08090B]/78">
            <PixelDuckEasterEgg locale={locale} soundEnabled={soundEnabled} />
            <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-8 lg:px-10">
              <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#141413] font-mono text-xs font-semibold text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#08090B]">
                    ^
                  </span>
                  <span className="font-display text-sm font-bold tracking-tight">RMDHN</span>
                  <span className="text-xs text-[#76736B] dark:text-[#848179]">·</span>
                  <span className="text-xs text-[#76736B] dark:text-[#848179]">
                    © {new Date().getFullYear()} {t.footer.tagline}
                  </span>
                </div>

                {/* Footer Quick Page Links */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#52504A] dark:text-[#9A9891]">
                  {navItems.map((item) => (
                    <a
                      key={item.id}
                      href={pageToPath(item.id)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                        e.preventDefault();
                        navigateToPage(item.id);
                      }}
                      className={`transition-colors cursor-pointer ${
                        activeRoute === item.id
                          ? 'font-semibold text-[#008A60] dark:text-[#34F5B5]'
                          : 'hover:text-[#141413] dark:hover:text-[#F4F1EA]'
                      }`}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-[#141413]/8 pt-5 sm:flex-row sm:items-center dark:border-white/8">
                {/* Bottom Footer Quick Language Switcher Text Buttons */}
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#76736B] dark:text-[#848179]">
                    {t.footer.language}:
                  </span>
                  <div className="inline-flex items-center gap-2 font-mono text-xs">
                    {LOCALE_OPTIONS.map((opt, idx) => (
                      <span key={opt.code} className="inline-flex items-center gap-2">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-[#141413]/20 dark:text-white/20">
                            ·
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleChangeLocale(opt.code)}
                          aria-pressed={locale === opt.code}
                          className={`subtle-neon-ring rounded px-1 py-0.5 transition-colors cursor-pointer ${
                            locale === opt.code
                              ? 'font-bold text-[#008A60] underline underline-offset-4 dark:text-[#34F5B5]'
                              : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                          }`}
                        >
                          {opt.label} ({opt.native})
                        </button>
                      </span>
                    ))}
                  </div>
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
                    {isDark ? (
                      <Sun className="h-3.5 w-3.5 text-[#F47C3C]" />
                    ) : (
                      <Moon className="h-3.5 w-3.5 text-[#008A60]" />
                    )}
                    <span>{isDark ? t.footer.whiteBoneMode : t.footer.darkObsidianMode}</span>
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
                    <span>{t.footer.replayBoot}</span>
                  </button>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}
