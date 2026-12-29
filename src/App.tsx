import { FormEvent, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  History,
  Mail,
  Monitor,
  Moon,
  RotateCcw,
  Send,
  Sun,
  X,
} from 'lucide-react';
import { AsciiHoverText } from './components/AsciiHoverText';
import { AsciiInteractiveField } from './components/AsciiInteractiveField';
import { AsciiSculptureCard } from './components/AsciiSculptureCard';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ScrollReveal } from './components/ScrollReveal';
import type { GraphDataset } from './components/NeuralKnowledgeGraph';
import { DigitalMeishiCard } from './components/DigitalMeishiCard';
import { NotFoundPage } from './components/NotFoundPage';
import { ResumePrintMode, ResumePrintSheet } from './components/ResumePrintSheet';
import { StartProjectModal } from './components/StartProjectModal';
import { PixelDuckEasterEgg } from './components/PixelDuckEasterEgg';
import { GlyphInvertedCursor } from './components/GlyphInvertedCursor';
import { OnboardingConsole } from './components/OnboardingConsole';
import { HeroGlyphMonolith } from './components/HeroGlyphMonolith';
import { OrganicBlobBanner } from './components/OrganicBlobBanner';
import {
  NEGATIVE_SPACE_GLYPHS,
  OffCanvasWireframeOrb,
  TechnicalLeaderCallout,
} from './components/NegativeSpaceGlyphs';
import { Locale, LOCALE_OPTIONS, PageId, TRANSLATIONS } from './i18n/translations';
import {
  buildProjectInquiryEmail,
  LEARNING_NOTES,
  LearningNote,
  SOCIAL_LINKS,
} from './data/portfolioData';
import { SeoRouteId } from './seo/staticRoutes';
import { usePageMeta } from './seo/usePageMeta';
import {
  fadeOutSpaceAmbient,
  playHoverTick,
  playKeyClick,
  stopSpaceAmbient,
  syncSpaceAmbient,
} from './utils/sound';

// Lazy-load Three.js WebGL and secondary route pages for fast initial load
const ConsoleViewport3D = lazy(() =>
  import('./components/ConsoleViewport3D').then((m) => ({ default: m.ConsoleViewport3D }))
);
const ProjectsPage = lazy(() =>
  import('./components/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const SocialPage = lazy(() =>
  import('./components/SocialPage').then((m) => ({ default: m.SocialPage }))
);
const NotesPage = lazy(() =>
  import('./components/NotesPage').then((m) => ({ default: m.NotesPage }))
);
const AboutMePage = lazy(() =>
  import('./components/AboutMePage').then((m) => ({ default: m.AboutMePage }))
);
const BriefModeOverview = lazy(() =>
  import('./components/BriefModeOverview').then((m) => ({ default: m.BriefModeOverview }))
);
const UiVersionArchivePage = lazy(() =>
  import('./components/UiVersionArchivePage').then((m) => ({ default: m.UiVersionArchivePage }))
);
const NeuralKnowledgeGraph = lazy(() =>
  import('./components/NeuralKnowledgeGraph').then((m) => ({ default: m.NeuralKnowledgeGraph }))
);
const JapaneseTimelineFullscreen = lazy(() =>
  import('./components/JapaneseTimelineFullscreen').then((m) => ({
    default: m.JapaneseTimelineFullscreen,
  }))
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

  // Standalone Fullscreen Horizontal Japanese 0 -> N3 1-Year Timeline
  if (cleanPath === '/notes/timeline') {
    return { route: 'timeline', rawPath: '/notes/timeline' };
  }

  // Footer-only full-page UI Version Archive (V1 preservation)
  if (cleanPath === '/archive') {
    return { route: 'archive', rawPath: '/archive' };
  }

  // Support legacy #hash links seamlessly on root path
  if (cleanPath === '' || cleanPath === '/index') {
    const hashRaw = window.location.hash.replace('#', '').trim().toLowerCase();
    if (hashRaw === 'archive') {
      window.history.replaceState(null, '', '/archive');
      return { route: 'archive', rawPath: '/archive' };
    }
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
  const isMobile = window.innerWidth < 640;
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

  const [isDark, setIsDark] = useState(embedConfig.embedTheme !== 'light');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [locale, setLocale] = useState<Locale>('en');
  const [activeRoute, setActiveRoute] = useState<SeoRouteId>(initialLocation.route);
  const [attemptedPath, setAttemptedPath] = useState<string>(initialLocation.rawPath);
  const [viewMode, setViewMode] = useState<ViewMode>(initialMode);
  // Desktop Console Mode opens lightweight V2 Glyph Boot Portal on root Overview; Mobile Brief, embeds & deep links skip boot
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    !embedConfig.isNotionEmbed && initialMode === 'console' && initialLocation.route === 'overview'
  );
  const [onboardingExiting, setOnboardingExiting] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [printMode, setPrintMode] = useState<ResumePrintMode>('both');
  const [printDate, setPrintDate] = useState<Date>(() => new Date());
  const [graphDataset, setGraphDataset] = useState<GraphDataset>(() =>
    resolveGraphDatasetFromLocation()
  );
  const [graphTopicFilter, setGraphTopicFilter] = useState<string>('all');
  const [graphTransition, setGraphTransition] = useState<GraphTransitionPhase>('idle');
  const [activeGraphNote, setActiveGraphNote] = useState<LearningNote | null>(null);

  // V2 Optical Negative-Space Mark Index & On-Demand Bottom 3D Console Mount Gate
  const [activeNegMarkIdx, setActiveNegMarkIdx] = useState(0);
  const [consoleStageReady, setConsoleStageReady] = useState(false);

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
  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  const scrollPctTextRef = useRef<HTMLDivElement | null>(null);
  const consoleSectionRef = useRef<HTMLElement | null>(null);
  const graphTransitionTimersRef = useRef<number[]>([]);

  const clearGraphTransitionTimers = useCallback(() => {
    for (const id of graphTransitionTimersRef.current) {
      window.clearTimeout(id);
    }
    graphTransitionTimersRef.current = [];
  }, []);

  useEffect(() => () => clearGraphTransitionTimers(), [clearGraphTransitionTimers]);

  const t = TRANSLATIONS[locale];
  const activeNegMark = NEGATIVE_SPACE_GLYPHS[activeNegMarkIdx] ?? NEGATIVE_SPACE_GLYPHS[0];

  // Primary navigation strictly has 5 pages (NO /glyph, NO /archive in navbar)
  const navItems: Array<{ id: PageId; label: string }> = [
    { id: 'overview', label: t.nav.overview },
    { id: 'projects', label: t.nav.projects },
    { id: 'social', label: t.nav.social },
    { id: 'notes', label: t.nav.notes },
    { id: 'about', label: t.nav.about },
  ];

  // Direct DOM scroll indicator updater (ZERO React re-renders while scrolling!)
  const syncScrollVisuals = useCallback((pct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (scrollBarRef.current) {
      scrollBarRef.current.style.transform = `scaleX(${clamped / 100})`;
    }
    if (scrollPctTextRef.current) {
      scrollPctTextRef.current.textContent = `${String(clamped).padStart(2, '0')}%`;
    }
  }, []);

  // Defer mounting Three.js 3D Console until user scrolls near the bottom #console section
  useEffect(() => {
    if (activeRoute !== 'overview' || viewMode !== 'console' || consoleStageReady) return;
    const el = consoleSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setConsoleStageReady(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setConsoleStageReady(true);
          io.disconnect();
        }
      },
      { rootMargin: '360px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [activeRoute, viewMode, consoleStageReady]);

  // Sync <html lang> attribute with active locale
  useEffect(() => {
    const match = LOCALE_OPTIONS.find((opt) => opt.code === locale);
    if (match) {
      document.documentElement.lang = match.htmlLang;
    }
  }, [locale]);

  // Procedural Deep Space Ambient Background SFX strictly on Onboarding, fading out cleanly into Overview
  useEffect(() => {
    if (embedConfig.isNotionEmbed) return;
    const shouldPlayAmbient =
      showOnboarding && viewMode === 'console' && !onboardingExiting && soundEnabled;
    if (shouldPlayAmbient) {
      syncSpaceAmbient(true, 'hero');
    } else {
      fadeOutSpaceAmbient(onboardingExiting ? 1.85 : 0.65);
    }
  }, [soundEnabled, showOnboarding, viewMode, onboardingExiting, embedConfig.isNotionEmbed]);

  useEffect(() => {
    return () => {
      stopSpaceAmbient();
    };
  }, []);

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

  // Initialize Snappy Lenis Smooth Scroll strictly in Console Mode (zero React state updates per tick!)
  useEffect(() => {
    if (viewMode === 'brief' || activeRoute === 'archive' || activeRoute === 'timeline') return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.14,
      duration: 0.85,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (instance: Lenis) => {
      scrollProgressRef.current = instance.progress || 0;
      scrollVelocityRef.current = instance.velocity || 0;
      syncScrollVisuals((instance.progress || 0) * 100);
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
  }, [viewMode, activeRoute, syncScrollVisuals]);

  // Native scroll progress readout when in Brief Mode
  useEffect(() => {
    if (viewMode !== 'brief') return;
    const onNativeScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      syncScrollVisuals((window.scrollY / maxScroll) * 100);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    onNativeScroll();
    return () => window.removeEventListener('scroll', onNativeScroll);
  }, [viewMode, activeRoute, syncScrollVisuals]);

  // Pause Lenis while onboarding, inquiry modal, fullscreen deep-space graph, or horizontal timeline is active
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (
      showOnboarding ||
      inquiryModalOpen ||
      activeRoute === 'graph' ||
      activeRoute === 'timeline' ||
      graphTransition !== 'idle'
    ) {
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

  // 4-beat cinematic transition into Fullscreen Deep-Space Constellation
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

      setGraphTransition('dimming');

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

      const zoomRevealTimer = window.setTimeout(() => {
        setGraphTransition('zooming-in');
      }, 1180);

      const settleTimer = window.setTimeout(() => {
        setGraphTransition('idle');
      }, 2620);

      graphTransitionTimersRef.current = [commitTimer, zoomRevealTimer, settleTimer];
    },
    [soundEnabled, clearGraphTransitionTimers]
  );

  // Smooth reverse cinematic transition back to /notes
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

  // Enter & exit Fullscreen Horizontal Japanese 0 -> N3 Timeline (/notes/timeline)
  const handleOpenFullscreenTimeline = useCallback(() => {
    playKeyClick(soundEnabled);
    clearGraphTransitionTimers();
    setGraphTransition('idle');
    setActiveRoute('timeline');
    setAttemptedPath('/notes/timeline');
    if (window.location.pathname !== '/notes/timeline' || window.location.hash) {
      window.history.pushState(null, '', '/notes/timeline');
    }
    syncScrollVisuals(0);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [soundEnabled, clearGraphTransitionTimers, syncScrollVisuals]);

  const handleExitFullscreenTimeline = useCallback(() => {
    playKeyClick(soundEnabled);
    setActiveRoute('notes');
    setAttemptedPath('/notes');
    if (window.location.pathname !== '/notes' || window.location.hash) {
      window.history.pushState(null, '', '/notes');
    }
    syncScrollVisuals(0);
    window.scrollTo({ top: 0 });
  }, [soundEnabled, syncScrollVisuals]);

  const navigateToPage = useCallback(
    (page: PageId) => {
      playHoverTick(soundEnabled);
      const nextPath = pageToPath(page);
      setActiveRoute(page);
      setAttemptedPath(nextPath);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState(null, '', nextPath);
      }
      syncScrollVisuals(0);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0 });
      }
    },
    [soundEnabled, syncScrollVisuals]
  );

  const navigateToArchive = useCallback(() => {
    playKeyClick(soundEnabled);
    setActiveRoute('archive');
    setAttemptedPath('/archive');
    if (window.location.pathname !== '/archive' || window.location.hash) {
      window.history.pushState(null, '', '/archive');
    }
    syncScrollVisuals(0);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [soundEnabled, syncScrollVisuals]);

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
      if (id === 'console') {
        setConsoleStageReady(true);
      }
      const target = document.getElementById(id);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -84, duration: 0.95 });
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
  const isV2InteractiveSurface =
    !showOnboarding &&
    activeRoute !== 'graph' &&
    activeRoute !== 'timeline' &&
    activeRoute !== 'archive';

  if (embedConfig.isNotionEmbed && activeRoute === 'notes') {
    return (
      <div className="min-h-screen overscroll-contain bg-[#F4F1EA] p-4 text-[#141413] dark:bg-[#08090B] dark:text-[#F4F1EA]">
        <div className="mx-auto max-w-[1100px] rounded-none border border-[#141413]/22 bg-[#FAF8F3] p-4 sm:p-5 dark:border-white/18 dark:bg-[#0B0D12]">
          <div className="mb-3 flex items-center justify-between border-b border-[#141413]/18 pb-3 dark:border-white/15">
            <div className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#008A60] dark:text-[#34F5B5]">
              RMDHN · ~日記毎日 Neural Knowledge Graph
            </div>
            <button
              type="button"
              onClick={handleToggleTheme}
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-none border border-[#141413]/22 px-2.5 py-1 font-mono text-[11px] uppercase dark:border-white/20 cursor-pointer"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-[#F47C3C]" strokeWidth={1.75} />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#008A60]" strokeWidth={1.75} />
              )}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          <Suspense
            fallback={
              <div className="flex min-h-[420px] items-center justify-center font-mono text-xs text-[#6B675E] dark:text-[#9A958B]">
                Loading neural constellation...
              </div>
            }
          >
            <NeuralKnowledgeGraph
              locale={locale}
              isDark={isDark}
              soundEnabled={false}
              selectedTopic="all"
              onOpenNoteById={() => {}}
              embedMode
              embedToken={embedConfig.embedToken}
            />
          </Suspense>
        </div>
      </div>
    );
  }

  // Dedicated Full-Page Preserved V1 UI Version Archive (/archive — Complete Standalone V1 Experience!)
  if (activeRoute === 'archive') {
    return (
      <>
        <ResumePrintSheet mode={printMode} asOfDate={printDate} />
        <StartProjectModal
          isOpen={inquiryModalOpen}
          locale={locale}
          soundEnabled={soundEnabled}
          onClose={() => setInquiryModalOpen(false)}
        />
        <div className="no-print">
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#F4F1EA] font-mono text-xs text-[#6B675E] dark:bg-[#08090B] dark:text-[#9A958B]">
                Restoring RMDHN V1 Archive...
              </div>
            }
          >
            <UiVersionArchivePage
              locale={locale}
              isDark={isDark}
              soundEnabled={soundEnabled}
              onToggleTheme={handleToggleTheme}
              onChangeLocale={handleChangeLocale}
              onNavigate={navigateToPage}
              onExportCv={() => handleExportPdf('rirekisho')}
              onOpenInquiry={() => setInquiryModalOpen(true)}
            />
          </Suspense>
        </div>
      </>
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
        <span className="h-2 w-2 rounded-none bg-[#34F5B5] shadow-[0_0_22px_rgba(52,245,181,0.85)]" />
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
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center font-mono text-xs text-[#9A958B]">
                Initializing constellation...
              </div>
            }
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
          </Suspense>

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
                className="max-h-[85dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-none border border-white/20 bg-[#07090F]/96 p-6 text-[#F4F1EA] shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-8"
              >
                <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase text-[#34F5B5]">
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
                    className="press-scale subtle-neon-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-white/20 text-[#9A9891] transition-colors hover:bg-[#F4F1EA] hover:text-[#08090B] cursor-pointer"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="mt-5 space-y-6">
                  <p className="text-[15px] leading-relaxed text-[#E5E1D8]">
                    {activeGraphNote.body[locale]}
                  </p>

                  <div className="rounded-none border border-white/15 bg-white/[0.04] p-5">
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

  // Dedicated Standalone Fullscreen Horizontal Japanese 0 -> N3 Timeline (/notes/timeline — NO Header / NO Footer)
  if (activeRoute === 'timeline') {
    return (
      <main id="main-content" className="fixed inset-0 z-30 h-dvh w-screen overflow-hidden bg-[#070A10] text-[#F4F1EA]">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#070A10] font-mono text-xs tracking-[0.14em] text-[#9A958B] uppercase">
              Charting 0 → N3 cosmic timeline...
            </div>
          }
        >
          <JapaneseTimelineFullscreen
            locale={locale}
            soundEnabled={soundEnabled}
            onExit={handleExitFullscreenTimeline}
          />
        </Suspense>
      </main>
    );
  }

  return (
    <>
      {transitionVeilOverlay}

      {/* V2 Zero-Lag GPU Inverted-Dot Cursor */}
      {isV2InteractiveSurface && <GlyphInvertedCursor />}

      {/* Official JIS A4 Printable Resume Document */}
      <ResumePrintSheet mode={printMode} asOfDate={printDate} />

      {/* Onboarding Stage: Viewport-Locked Zero-WebGL V2 Glyph Boot Portal (outside any transformed parent!) */}
      {showOnboarding && viewMode === 'console' && (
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
      )}

      {/* Interactive V2 Web Shell (no idle transform/filter so fixed layers stay strictly viewport-anchored!) */}
      <div
        className={`no-print relative min-h-screen overflow-x-clip bg-[#F4F1EA] text-[#141413] transition-[transform,opacity,filter] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#08090B] dark:text-[#F4F1EA] ${
          graphTransition === 'dimming' || graphTransition === 'holding-dark'
            ? 'scale-[0.985] opacity-35 blur-[2px]'
            : 'opacity-100'
        }`}
      >
        {/* Start Project Automated Email Modal */}
        <StartProjectModal
          isOpen={inquiryModalOpen}
          locale={locale}
          soundEnabled={soundEnabled}
          onClose={() => setInquiryModalOpen(false)}
        />

        {/* Clean Solid Surface Canvas Backdrop (Bone / Obsidian) */}
        {viewMode === 'console' && <AmbientBackdrop isDark={isDark} />}

        {/* Signature Mouse-Reactive Generated ASCII Background (Sprite-Atlas 60fps) */}
        {viewMode === 'console' && (
          <div className="pointer-events-none fixed inset-0 z-[1]">
            <AsciiInteractiveField
              isDark={isDark}
              density={30}
              intensity={1}
              paused={showOnboarding || graphTransition !== 'idle'}
            />
          </div>
        )}

        {/* V2 Negative-Space Background Voids & Off-Canvas Futuristic Wireframes */}
        {viewMode === 'console' && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
          >
            <div className="absolute -left-24 top-16 h-[340px] w-[340px] border border-[#141413]/[0.06] dark:border-white/[0.06]" />
            <div className="absolute right-[8%] top-[44%] h-[420px] w-[420px] rounded-full border border-[#141413]/[0.05] dark:border-white/[0.05]" />
            <OffCanvasWireframeOrb className="absolute -right-52 top-24 h-[460px] w-[460px] text-[#141413]/[0.08] dark:text-white/[0.08]" />
            <OffCanvasWireframeOrb className="absolute -left-56 bottom-12 h-[420px] w-[420px] text-[#008A60]/[0.1] dark:text-[#34F5B5]/[0.09]" />
            <div className="absolute inset-y-0 left-3 hidden w-px bg-[#141413]/[0.06] xl:block dark:bg-white/[0.06]" />
            <div className="absolute inset-y-0 right-3 hidden w-px bg-[#141413]/[0.06] xl:block dark:bg-white/[0.06]" />
          </div>
        )}

        {/* Main Index Page Layer (Dimensional Horizon Reveal Landing — Frame 6) */}
        <div
          className="relative z-10 origin-center"
          style={
            isRecessedUnderOnboarding
              ? {
                  transform: 'perspective(1000px) translate3d(0, 14px, -160px) scale(0.955)',
                  opacity: 0,
                  willChange: 'transform, opacity',
                }
              : onboardingExiting
              ? {
                  transform: 'perspective(1000px) translate3d(0, 0, 0) scale(1)',
                  opacity: 1,
                  transition:
                    'transform 1.15s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }
              : undefined
          }
        >
          <a
            href="#main-content"
            className="subtle-neon-ring sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-none focus:bg-[#141413] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#F4F1EA] dark:focus:bg-[#F4F1EA] dark:focus:text-[#08090B]"
          >
            {t.nav.skipToContent}
          </a>

          {/* V2 Bold-Square Sticky Top Navigation Bar */}
          <header className="sticky top-0 z-40 border-b border-[#141413]/20 bg-[#F4F1EA]/92 backdrop-blur-md dark:border-white/16 dark:bg-[#08090B]/90">
            <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 lg:px-10">
              <a
                href="/"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  navigateToPage('overview');
                }}
                className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-[#141413] dark:text-[#F4F1EA] whitespace-nowrap shrink-0"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-none bg-[#141413] font-mono text-xs font-bold text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]">
                  ^
                </span>
                <span>RMDHN</span>
                <span className="hidden border border-[#141413]/22 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#52504A] sm:inline-block dark:border-white/20 dark:text-[#9A9891]">
                  V2
                </span>
              </a>

              {/* Primary Desktop Navigation (5 Core Pages — Archive is strictly Footer-only) */}
              <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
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
                      className={`relative py-1 font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-[#141413] dark:text-[#F4F1EA]'
                          : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                      }`}
                    >
                      <AsciiHoverText text={item.label} />
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 -bottom-1 h-[2px] rounded-none bg-[#008A60] dark:bg-[#34F5B5] transition-transform duration-200 origin-left ${
                          isActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </a>
                  );
                })}
              </nav>

              <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                <div
                  role="group"
                  aria-label={t.nav.languageLabel}
                  className="inline-flex items-center gap-1 font-mono text-[11px]"
                >
                  {LOCALE_OPTIONS.map((opt, idx) => (
                    <span key={opt.code} className="inline-flex items-center gap-1">
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-[#141413]/25 dark:text-white/25">
                          /
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleChangeLocale(opt.code)}
                        aria-pressed={locale === opt.code}
                        title={opt.native}
                        className={`subtle-neon-ring rounded-none px-1 py-0.5 transition-colors cursor-pointer ${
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
                  className="press-scale subtle-neon-ring rounded-none border border-[#141413] bg-[#141413] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F4F1EA] transition-colors hover:bg-[#008A60] hover:border-[#008A60] dark:border-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#08090B] dark:hover:bg-[#34F5B5] dark:hover:border-[#34F5B5] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.nav.startProject}
                </button>
              </div>
            </div>

            {/* Mobile Horizontal Quick Navigation Strip */}
            <nav
              aria-label="Mobile navigation"
              className="flex items-center gap-1 overflow-x-auto border-t border-[#141413]/15 px-4 py-2 md:hidden dark:border-white/12"
            >
              {navItems.map((item) => {
                const isActive = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToPage(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`press-scale rounded-none border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-[#141413] bg-[#141413] text-[#F4F1EA] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B]'
                        : 'border-transparent text-[#52504A] dark:text-[#9A9891]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* GPU Transform-Only Hairline Scroll Progress Bar (Zero React Re-renders) */}
            <div className="h-[2px] w-full overflow-hidden bg-transparent">
              <div
                ref={scrollBarRef}
                className="h-full w-full origin-left bg-gradient-to-r from-[#008A60] via-[#00A876] to-[#C9561E] will-change-transform dark:from-[#34F5B5] dark:via-[#2AD8A5] dark:to-[#F47C3C]"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </header>

          {/* Main Content Router */}
          <main id="main-content" className="relative mx-auto max-w-[1320px] px-5 pb-28 pt-8 sm:px-6 lg:px-10 lg:pt-12">
            {/* Workspace Dual-Mode Bar */}
            <div className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/18 pb-4 dark:border-white/15">
              <div
                role="group"
                aria-label="Display mode switch"
                className="inline-flex items-center border border-[#141413]/22 bg-[#FAF8F3] dark:border-white/18 dark:bg-[#0B0D12]"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'console'}
                  onClick={() => handleSetViewMode('console')}
                  className={`press-scale inline-flex items-center gap-1.5 rounded-none px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] transition-colors whitespace-nowrap cursor-pointer ${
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
                  className={`press-scale inline-flex items-center gap-1.5 rounded-none border-l border-[#141413]/22 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] transition-colors whitespace-nowrap cursor-pointer dark:border-white/18 ${
                    viewMode === 'brief'
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{locale === 'jp' ? 'Briefモード (60秒)' : 'Brief Mode'}</span>
                </button>
              </div>

              <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
                <span className="hidden sm:inline">
                  {viewMode === 'brief'
                    ? locale === 'jp'
                      ? '軽量リーダー表示 · WebGLオフ'
                      : locale === 'id'
                      ? 'Mode Ringkas · Tanpa WebGL Berat'
                      : '60s Scannable Reader · Zero WebGL'
                    : locale === 'jp'
                    ? 'RMDHN V2 · Bold Square システム'
                    : locale === 'id'
                    ? 'RMDHN V2 · Sistem Bold Square'
                    : 'RMDHN V2 · Bold Square System'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    handleToggleTheme();
                  }}
                  className="press-scale inline-flex items-center gap-1.5 border border-[#141413]/20 px-2.5 py-1.5 font-semibold text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/18 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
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
              <Suspense
                fallback={
                  <div className="flex min-h-[360px] items-center justify-center font-mono text-xs text-[#6B675E] dark:text-[#9A958B]">
                    Loading brief view...
                  </div>
                }
              >
                <BriefModeOverview
                  locale={locale}
                  soundEnabled={soundEnabled}
                  onSwitchToConsole={() => handleSetViewMode('console')}
                  onNavigate={navigateToPage}
                  onExportCv={() => handleExportPdf('rirekisho')}
                  onOpenInquiry={() => setInquiryModalOpen(true)}
                />
              </Suspense>
            )}

            {activeRoute === 'overview' && viewMode === 'console' && (
              <>
                {/* SECTION 1: RMDHN V2 Bold-Square Hero + Isolated Grainy-Gradient Glyph Monolith */}
                <section
                  id="overview"
                  className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="flex flex-col justify-between py-2 lg:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141413]/20 pb-4 dark:border-white/16">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
                          {t.overview.eyebrow}
                        </p>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#76736B] dark:text-[#848179]">
                          RMDHN · V2.0
                        </span>
                      </div>

                      <h1
                        data-cursor="large"
                        className="mt-8 font-display text-[clamp(2.65rem,5.4vw,4.9rem)] font-extrabold uppercase leading-[0.96] tracking-[-0.03em] text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]"
                      >
                        {t.overview.headline}
                      </h1>

                      <div className="mt-8 grid grid-cols-1 items-start gap-6 sm:grid-cols-12">
                        <p className="text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] sm:col-span-8 dark:text-[#B9B5AA]">
                          {t.overview.descriptionPrefix}{' '}
                          <span className="font-mono font-bold text-[#C9561E] dark:text-[#F47C3C]">
                            ^
                          </span>{' '}
                          {t.overview.descriptionSuffix}
                        </p>

                        <div className="sm:col-span-4 sm:flex sm:justify-end">
                          <TechnicalLeaderCallout
                            label="GLYPH MATRIX"
                            sublabel="5×5 · REAL-TIME"
                            direction="left"
                            className="text-[#141413]/75 dark:text-[#F4F1EA]/75"
                          />
                        </div>
                      </div>

                      <div className="mt-10 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => navigateToPage('projects')}
                          className="press-scale subtle-neon-ring inline-flex items-center gap-2.5 rounded-none border border-[#141413] bg-[#141413] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F4F1EA] transition-colors hover:bg-[#008A60] hover:border-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#F4F1EA] dark:hover:border-[#F4F1EA] whitespace-nowrap cursor-pointer"
                        >
                          <AsciiHoverText text={t.overview.exploreProjects} />
                          <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                        </button>

                        <button
                          type="button"
                          onClick={() => scrollToOverviewSection('console')}
                          className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-[#141413]/25 bg-transparent px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
                        >
                          <span>{t.overview.exploreHardware}</span>
                          <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>

                    {/* 4-Cell Hairline Specs Matrix */}
                    <div className="mt-12 grid grid-cols-2 gap-px border border-[#141413]/22 bg-[#141413]/22 sm:grid-cols-4 dark:border-white/18 dark:bg-white/18">
                      <div className="bg-[#F4F1EA] p-4 dark:bg-[#0B0D12]">
                        <div className="font-mono text-lg font-bold text-[#141413] tabular-nums dark:text-[#F4F1EA]">
                          5+ YRS
                        </div>
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
                          {t.overview.specs.meshParts}
                        </div>
                      </div>
                      <div className="bg-[#F4F1EA] p-4 dark:bg-[#0B0D12]">
                        <div className="font-mono text-lg font-bold text-[#008A60] tabular-nums dark:text-[#34F5B5]">
                          JLPT N3
                        </div>
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
                          {t.overview.specs.inertia}
                        </div>
                      </div>
                      <div className="bg-[#F4F1EA] p-4 dark:bg-[#0B0D12]">
                        <div className="font-mono text-lg font-bold text-[#008A60] tabular-nums dark:text-[#34F5B5]">
                          TOEIC 840
                        </div>
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
                          {t.overview.specs.toeic}
                        </div>
                      </div>
                      <div className="bg-[#F4F1EA] p-4 dark:bg-[#0B0D12]">
                        <div
                          ref={scrollPctTextRef}
                          className="font-mono text-lg font-bold text-[#C9561E] tabular-nums dark:text-[#F47C3C]"
                        >
                          00%
                        </div>
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
                          {t.overview.specs.scrollDepth}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Focal Column: Isolated Memoized V2 Glyph Monolith */}
                  <div className="lg:col-span-5">
                    <HeroGlyphMonolith
                      locale={locale}
                      soundEnabled={soundEnabled}
                      activeNegMarkIdx={activeNegMarkIdx}
                      paused={showOnboarding}
                    />
                  </div>
                </section>

                {/* SECTION 2: Digital Meishi (名刺) */}
                <section className="mt-16 lg:mt-20">
                  <DigitalMeishiCard
                    locale={locale}
                    soundEnabled={soundEnabled}
                    compact
                    onExportCv={() => handleExportPdf('rirekisho')}
                    onOpenInquiry={() => setInquiryModalOpen(true)}
                    onOpenAbout={() => navigateToPage('about')}
                  />
                </section>

                {/* SECTION 3: Real-Time Glyph Renderer & Optical Negative-Space Matrix */}
                <section id="playground" className="mt-24 lg:mt-32">
                  <ScrollReveal className="mb-10 flex flex-col justify-between gap-4 border-b border-[#141413]/20 pb-6 md:flex-row md:items-end dark:border-white/16">
                    <div className="max-w-2xl">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9561E] dark:text-[#F47C3C]">
                        {t.overview.playgroundEyebrow}
                      </p>
                      <h2 className="mt-2.5 font-display text-[clamp(1.85rem,3.4vw,3rem)] font-extrabold uppercase leading-[1.04] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                        {t.overview.playgroundTitle}
                      </h2>
                    </div>

                    <TechnicalLeaderCallout
                      label="OPTICAL GLYPH ENGINE"
                      sublabel="ASCII 3D + NEGATIVE SPACE"
                      direction="left"
                      className="text-[#141413]/75 dark:text-[#F4F1EA]/75"
                    />
                  </ScrollReveal>

                  <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
                    <ScrollReveal className="lg:col-span-7" delayMs={50}>
                      <AsciiSculptureCard
                        isDark={isDark}
                        soundEnabled={soundEnabled}
                        scrollVelocityRef={scrollVelocityRef}
                      />
                    </ScrollReveal>

                    <ScrollReveal className="flex flex-col gap-6 lg:col-span-5" delayMs={120}>
                      <div className="rounded-none border border-[#141413]/22 bg-[#FAF8F3] p-5 dark:border-white/18 dark:bg-[#0B0D12]">
                        <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em] text-[#76736B] dark:text-[#848179]">
                          <span>NEGATIVE SPACE MARKS</span>
                          <span className="text-[#008A60] dark:text-[#34F5B5]">
                            {activeNegMark.code} · {activeNegMark.name}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/16 dark:bg-white/16">
                          {NEGATIVE_SPACE_GLYPHS.slice(0, 6).map((mark, idx) => {
                            const isSelected = idx === activeNegMarkIdx;
                            return (
                              <button
                                key={mark.id}
                                type="button"
                                onClick={() => {
                                  playKeyClick(soundEnabled);
                                  setActiveNegMarkIdx(idx);
                                }}
                                aria-pressed={isSelected}
                                title={mark.name}
                                className={`press-scale flex flex-col items-center justify-center gap-1.5 py-4 transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#141413] text-[#34F5B5] dark:bg-[#F4F1EA] dark:text-[#08090B]'
                                    : 'bg-[#F4F1EA] text-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#08090B] dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]'
                                }`}
                              >
                                {mark.renderSvg('h-8 w-8')}
                                <span className="font-mono text-[9px] uppercase tracking-[0.12em]">
                                  {mark.code}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between rounded-none border border-[#141413]/22 bg-[#FAF8F3] p-6 dark:border-white/18 dark:bg-[#0B0D12]">
                        <div className="divide-y divide-[#141413]/15 dark:divide-white/12">
                          {t.overview.capabilities.map((cap) => (
                            <div key={cap.num} className="py-4 first:pt-0 last:pb-0">
                              <h3 className="font-display text-base font-extrabold uppercase tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                                <span
                                  className={`mr-2 font-mono text-xs font-bold tabular-nums ${
                                    cap.accent === 'amber'
                                      ? 'text-[#C9561E] dark:text-[#F47C3C]'
                                      : 'text-[#008A60] dark:text-[#34F5B5]'
                                  }`}
                                >
                                  {cap.num}
                                </span>
                                {cap.title}
                              </h3>
                              <p className="mt-1.5 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                                {cap.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </ScrollReveal>
                  </div>

                  {/* Full-Width Sculptural Emerald & Amber-Orange Organic Blob Gradient */}
                  <OrganicBlobBanner isDark={isDark} />
                </section>

                {/* SECTION 4: 3D Spatial Console — Strictly Deferred Until Scrolled Into View */}
                <section id="console" ref={consoleSectionRef} className="mt-24 lg:mt-32">
                  <ScrollReveal className="mb-8 flex flex-col justify-between gap-4 border-b border-[#141413]/20 pb-6 md:flex-row md:items-end dark:border-white/16">
                    <div className="max-w-2xl">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
                        03. INTERACTIVE 3D HARDWARE STAGE · THREE.JS
                      </p>
                      <h2 className="mt-2.5 font-display text-[clamp(1.85rem,3.4vw,3rem)] font-extrabold uppercase leading-[1.04] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                        {t.overview.hardwareTitle}
                      </h2>
                    </div>

                    <p className="max-w-sm text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      {t.overview.hardwareBody}
                    </p>
                  </ScrollReveal>

                  <ScrollReveal delayMs={60}>
                    <div className="rounded-none border border-[#141413]/25 bg-[#FAF8F3] p-2 sm:p-3 dark:border-white/20 dark:bg-[#0B0D12]">
                      {consoleStageReady ? (
                        <Suspense
                          fallback={
                            <div className="flex h-[480px] items-center justify-center rounded-none bg-[#ECE7DC] font-mono text-xs uppercase tracking-[0.14em] text-[#76736B] lg:h-[560px] dark:bg-[#08090B] dark:text-[#848179]">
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
                      ) : (
                        <div className="flex h-[480px] flex-col items-center justify-center gap-3 rounded-none bg-[#ECE7DC] font-mono text-xs uppercase tracking-[0.14em] text-[#76736B] lg:h-[560px] dark:bg-[#08090B] dark:text-[#848179]">
                          <span>3D Spatial Console Standing By · Zero Startup GPU Cost</span>
                          <button
                            type="button"
                            onClick={() => setConsoleStageReady(true)}
                            className="press-scale border border-[#141413]/25 px-4 py-2 font-bold text-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/25 dark:text-[#F4F1EA] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
                          >
                            Load 3D Unit Now
                          </button>
                        </div>
                      )}
                    </div>
                  </ScrollReveal>
                </section>

                {/* SECTION 5: Collaboration · Automated Mail Dispatch */}
                <section id="studio" className="mt-24 lg:mt-32">
                  <ScrollReveal>
                    <div className="grid grid-cols-1 gap-10 rounded-none border border-[#141413]/25 bg-[#FAF8F3] p-7 sm:p-10 lg:grid-cols-12 lg:p-12 dark:border-white/20 dark:bg-[#0B0D12]">
                      <div className="flex flex-col justify-between lg:col-span-5">
                        <div>
                          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
                            {t.overview.studioEyebrow}
                          </p>
                          <h2 className="mt-3 font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold uppercase leading-[1.06] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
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
                            className="press-scale subtle-neon-ring mt-7 inline-flex items-center gap-2 rounded-none border border-[#141413]/25 px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
                          >
                            <Mail className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />
                            <span>{t.overview.openMailAutomation}</span>
                          </button>
                        </div>

                        <div className="mt-8 space-y-1.5 border-t border-[#141413]/18 pt-6 text-xs text-[#76736B] dark:border-white/15 dark:text-[#848179]">
                          <div className="font-mono font-bold text-[#141413] dark:text-[#F4F1EA]">
                            {SOCIAL_LINKS.email}
                          </div>
                          <div>{t.overview.studioMeta}</div>
                        </div>
                      </div>

                      <div className="lg:col-span-7">
                        {formSubmitted ? (
                          <div className="flex h-full min-h-[290px] flex-col items-start justify-between rounded-none border border-[#008A60] bg-[#008A60]/[0.06] p-6 sm:p-8 dark:border-[#34F5B5] dark:bg-[#34F5B5]/[0.07]">
                            <div className="w-full">
                              <CheckCircle2 className="h-7 w-7 text-[#008A60] dark:text-[#34F5B5]" />
                              <h3 className="mt-4 font-display text-2xl font-extrabold uppercase text-[#141413] dark:text-[#F4F1EA]">
                                {t.inquiry.sentTitle} {name}.
                              </h3>
                              <p className="mt-2 max-w-[50ch] text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                                {t.inquiry.sentBody}
                              </p>

                              <pre className="mt-4 max-h-[150px] overflow-y-auto rounded-none border border-[#141413]/20 bg-[#F4F1EA] p-3 font-mono text-[11px] leading-relaxed text-[#141413] whitespace-pre-wrap dark:border-white/18 dark:bg-[#08090B] dark:text-[#D9D5CA]">
                                {`Subject: ${inlineEmailPackage.subject}\n\n${inlineEmailPackage.body}`}
                              </pre>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center gap-2">
                              <a
                                href={inlineEmailPackage.mailtoHref}
                                onClick={() => playKeyClick(soundEnabled)}
                                className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-[#141413] bg-[#141413] px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F4F1EA] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B]"
                              >
                                <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                                <span>{t.inquiry.launchMailApp}</span>
                              </a>

                              <a
                                href={inlineEmailPackage.gmailHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => playKeyClick(soundEnabled)}
                                className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-none border border-[#C9561E] bg-[#C9561E]/10 px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#C9561E] transition-colors hover:bg-[#C9561E] hover:text-[#F4F1EA] dark:border-[#F47C3C] dark:text-[#F47C3C] dark:hover:bg-[#F47C3C] dark:hover:text-[#08090B]"
                              >
                                <span>{t.inquiry.openGmail}</span>
                                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </a>

                              <button
                                type="button"
                                onClick={handleCopyInlineMail}
                                className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-none border border-[#141413]/24 px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413] dark:border-white/22 dark:text-[#F4F1EA] cursor-pointer"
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
                                className="rounded-none px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA] cursor-pointer"
                              >
                                {t.inquiry.sendAnother}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <form onSubmit={handleBriefSubmit} noValidate className="space-y-5">
                            <div>
                              <label className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]">
                                {t.inquiry.focusLabel}
                              </label>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {t.inquiry.focusOptions.map((opt, idx) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      playHoverTick(soundEnabled);
                                      setSelectedFocusIdx(idx);
                                    }}
                                    className={`press-scale rounded-none border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                      selectedFocusIdx === idx
                                        ? 'border-[#141413] bg-[#141413] text-[#F4F1EA] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B]'
                                        : 'border-[#141413]/20 bg-[#F4F1EA] text-[#52504A] hover:border-[#141413] hover:text-[#141413] dark:border-white/18 dark:bg-[#08090B] dark:text-[#9A9891] dark:hover:border-white dark:hover:text-[#F4F1EA]'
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
                                  className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]"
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
                                  className="subtle-neon-ring mt-1.5 w-full rounded-none border border-[#141413]/24 bg-[#F4F1EA] px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/20 dark:bg-[#08090B] dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="brief-email"
                                  className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]"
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
                                  className="subtle-neon-ring mt-1.5 w-full rounded-none border border-[#141413]/24 bg-[#F4F1EA] px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/20 dark:bg-[#08090B] dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                                />
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="brief-details"
                                className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]"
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
                                className="subtle-neon-ring mt-1.5 w-full resize-none rounded-none border border-[#141413]/24 bg-[#F4F1EA] px-4 py-2.5 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/20 dark:bg-[#08090B] dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                              />
                            </div>

                            {formError && (
                              <p
                                id="brief-form-error"
                                role="alert"
                                className="font-mono text-xs font-semibold text-[#B91C1C] dark:text-[#F87171]"
                              >
                                {formError}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                              <span className="font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
                                {t.inquiry.noSpamNote}
                              </span>
                              <button
                                type="submit"
                                className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-[#141413] bg-[#141413] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F4F1EA] transition-colors hover:bg-[#008A60] hover:border-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#F4F1EA] dark:hover:border-[#F4F1EA] whitespace-nowrap cursor-pointer"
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

            <Suspense
              fallback={
                <div className="flex min-h-[420px] items-center justify-center font-mono text-xs tracking-[0.14em] text-[#6B675E] uppercase dark:text-[#9A958B]">
                  Loading module...
                </div>
              }
            >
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
                  onOpenFullscreenTimeline={handleOpenFullscreenTimeline}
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
            </Suspense>

            {activeRoute === 'notFound' && (
              <NotFoundPage
                locale={locale}
                soundEnabled={soundEnabled}
                attemptedPath={attemptedPath}
                onNavigate={navigateToPage}
              />
            )}
          </main>

          {/* V2 Editorial Footer with Sunglasses Pixel Duck + Strictly Footer-Only UI Version Archive Link */}
          <footer className="relative border-t border-[#141413]/20 bg-[#F4F1EA]/92 backdrop-blur-md dark:border-white/16 dark:bg-[#08090B]/92">
            <PixelDuckEasterEgg locale={locale} soundEnabled={soundEnabled} />
            <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-6 py-9 lg:px-10">
              <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-none bg-[#141413] font-mono text-xs font-bold text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]">
                    ^
                  </span>
                  <span className="font-display text-sm font-extrabold tracking-tight">RMDHN V2</span>
                  <span className="text-xs text-[#76736B] dark:text-[#848179]">·</span>
                  <span className="font-mono text-xs text-[#76736B] dark:text-[#848179]">
                    © {new Date().getFullYear()} {t.footer.tagline}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52504A] dark:text-[#9A9891]">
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
                          ? 'text-[#008A60] dark:text-[#34F5B5]'
                          : 'hover:text-[#141413] dark:hover:text-[#F4F1EA]'
                      }`}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-[#141413]/15 pt-5 sm:flex-row sm:items-center dark:border-white/14">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
                    {t.footer.language}:
                  </span>
                  <div className="inline-flex items-center gap-2 font-mono text-xs">
                    {LOCALE_OPTIONS.map((opt, idx) => (
                      <span key={opt.code} className="inline-flex items-center gap-2">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-[#141413]/25 dark:text-white/25">
                            ·
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleChangeLocale(opt.code)}
                          aria-pressed={locale === opt.code}
                          className={`subtle-neon-ring rounded-none px-1 py-0.5 transition-colors cursor-pointer ${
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

                {/* Footer Utility Actions + Strictly Footer-Only UI Version Archive (V1 Full Page) */}
                <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52504A] dark:text-[#9A9891]">
                  <a
                    href="/archive"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      navigateToArchive();
                    }}
                    className="press-scale inline-flex items-center gap-1.5 rounded-none border border-[#141413]/22 px-2.5 py-1 text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{t.footer.archiveLabel}</span>
                    <span className="opacity-70">[V1]</span>
                  </a>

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
