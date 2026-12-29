import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, FileText, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { Locale, LOCALE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import { OnboardingSkyCanvas } from './OnboardingSkyCanvas';
import { OnboardingDuneParallax, OnboardingExitPhase } from './OnboardingDuneParallax';
import { BlackholePortalTransition } from './BlackholePortalTransition';
import { BlackholeMotionState, SkyBlackholeCanvas } from './SkyBlackholeCanvas';
import {
  fadeOutSpaceAmbient,
  playBootChime,
  playHoverTick,
  playKeyClick,
  playSpaceTransitionSwell,
} from '../utils/sound';

interface OnboardingConsoleProps {
  isDark: boolean;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  onSwitchToBrief?: () => void;
  onExitStart?: () => void;
  onComplete: () => void;
}

/**
 * RMDHN Atmospheric Cosmic Desert Onboarding Portal (Zero-Screenshot Pure 3D Approach):
 *   1. Serene textured twilight sky with cosmic dust, 4-point stars & film grain
 *   2. Raised bold narrow "RMDHN" with its lower edge tucked gently behind grainy sand dunes
 *   3. Full-viewport HD multi-pass Three.js 3D Blackhole suspended high in the zenith sky
 *   4. On Enter / Scroll:
 *        - Beat 1 (0.00s -> 2.15s): The real 3D Blackhole flies linearly toward the screen over the
 *          live DOM (wider than canvas!) with synchronized subtle camera shake until its pitch-black
 *          event horizon engulfs the entire screen
 *        - Beat 2 (2.15s -> 2.65s): Smooth fade-to-black & 500ms dark obsidian bridge delay
 *        - Beat 3 (2.65s -> 4.55s): Smooth fade-in -> 100% seamless 360° swirling vortex warp ->
 *          smooth fade-out back to black
 *        - Beat 4-6 (4.55s -> 6.80s): Slow restrained warm bone-white center light in shadow &
 *          vignette -> slow horizontal horizon reveal of Overview
 *        - Space ambient background SFX fades smoothly out to silence before Overview opens
 */
export function OnboardingConsole({
  isDark,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  locale,
  onChangeLocale,
  onSwitchToBrief,
  onExitStart,
  onComplete,
}: OnboardingConsoleProps) {
  const t = TRANSLATIONS[locale].onboarding;

  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exitPhase, setExitPhase] = useState<OnboardingExitPhase>('idle');
  const [portalActive, setPortalActive] = useState(false);
  const [stageHidden, setStageHidden] = useState(false);
  const [scrollPull, setScrollPull] = useState(0);

  const liveWorldRef = useRef<HTMLDivElement | null>(null);
  const bhMotionStateRef = useRef<BlackholeMotionState>({
    approachProgress: 0,
    engulfProgress: 0,
    swirlProgress: 0,
    bhScreenX: 0.5,
    bhScreenY: 0.858,
    coreRadiusUv: 0.022,
    idleShiftX: 0,
    idleShiftY: 0,
    shakeX: 0,
    shakeY: 0,
  });

  const chimePlayedRef = useRef(false);
  const exitingRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const wheelAccumRef = useRef(0);
  const wheelDecayRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const handleHideUnderlyingStage = useCallback(() => {
    setStageHidden(true);
    setExitPhase('vortex');
  }, []);

  const handleReadyForOverview = useCallback(() => {
    setExitPhase('revealed');
    onExitStart?.();
  }, [onExitStart]);

  const handleEnter = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;

    // Smoothly fade out background space ambient SFX so Overview is completely silent
    fadeOutSpaceAmbient(2.2);
    playSpaceTransitionSwell(soundEnabledRef.current);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setExitPhase('revealed');
      onExitStart?.();
      schedule(() => {
        onComplete();
      }, 220);
      return;
    }

    // Preserve current idle parallax offset on frame 0 so there is zero jump when approach begins
    bhMotionStateRef.current.approachProgress = 0;
    bhMotionStateRef.current.engulfProgress = 0;
    bhMotionStateRef.current.swirlProgress = 0;
    bhMotionStateRef.current.shakeX = 0;
    bhMotionStateRef.current.shakeY = 0;

    setExitPhase('zooming');
    setPortalActive(true);
  }, [onComplete, onExitStart, schedule]);

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      window.clearTimeout(wheelDecayRef.current);
    };
  }, []);

  // Calm, unhurried ~1.65s boot progression
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setProgress(100);
      setReady(true);
      return;
    }

    const startTime = performance.now();
    const totalMs = 1650;
    let rafId = 0;

    const step = (now: number) => {
      const ratio = Math.min(1, (now - startTime) / totalMs);
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setProgress(Math.round(eased * 100));

      if (ratio >= 1) {
        setReady(true);
        if (!chimePlayedRef.current) {
          chimePlayedRef.current = true;
          playBootChime(soundEnabledRef.current);
        }
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Scroll down, swipe up, or press Enter/Space/ArrowDown initiates the 3D Blackhole engulfment
  useEffect(() => {
    const mountedAt = performance.now();

    const onWheel = (e: WheelEvent) => {
      if (exitingRef.current || performance.now() - mountedAt < 400) return;
      if (e.deltaY > 0) {
        wheelAccumRef.current += e.deltaY;
        setScrollPull(Math.min(1, wheelAccumRef.current / 120));
        window.clearTimeout(wheelDecayRef.current);
        wheelDecayRef.current = window.setTimeout(() => {
          if (!exitingRef.current) {
            wheelAccumRef.current = 0;
            setScrollPull(0);
          }
        }, 320);

        if (wheelAccumRef.current > 92) {
          handleEnter();
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (
        touchStartYRef.current === null ||
        exitingRef.current ||
        performance.now() - mountedAt < 400
      ) {
        return;
      }
      const y = e.touches[0]?.clientY ?? touchStartYRef.current;
      const delta = touchStartYRef.current - y;
      if (delta > 0) setScrollPull(Math.min(1, delta / 100));
      if (delta > 58) {
        touchStartYRef.current = null;
        handleEnter();
      }
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
      if (!exitingRef.current) setScrollPull(0);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (performance.now() - mountedAt < 400) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        handleEnter();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleEnter]);

  const currentBootLabel = useMemo(() => {
    const steps = t.bootSteps;
    let label = steps[0]?.label ?? 'Preparing Portfolio';
    for (const s of steps) {
      if (progress >= s.at) label = s.label;
    }
    return label;
  }, [t.bootSteps, progress]);

  const isExiting = exitPhase !== 'idle';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RMDHN Portfolio Horizon Portal"
      className={`fixed inset-0 z-[60] h-dvh w-screen overflow-hidden text-[#FAF8F3] ${
        isExiting ? 'pointer-events-none bg-transparent' : 'bg-[#030407]'
      }`}
    >
      {/* LIVE ONBOARDING WORLD (100% Real DOM & WebGL — NEVER screenshotted; shares subtle camera shake!) */}
      <div
        ref={liveWorldRef}
        className={`relative flex h-dvh w-screen flex-col justify-between will-change-transform ${
          stageHidden ? 'invisible opacity-0' : 'opacity-100'
        }`}
      >
        {/* LAYER 1: Live WebGL Cosmic-Dust Sky */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
          <OnboardingSkyCanvas isDark={isDark} paused={stageHidden} />
        </div>

        {/* LAYER 2: 5-Plane Parallax Desert Stage + Raised Bold Narrow RMDHN Monolith */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <OnboardingDuneParallax
            isDark={isDark}
            exitPhase={exitPhase}
            scrollPull={scrollPull}
            stageHidden={stageHidden}
            bhMotionStateRef={bhMotionStateRef}
          />
        </div>

        {/* Top Minimal Utility Bar */}
        <header className="relative z-20 flex items-center justify-between gap-4 bg-gradient-to-b from-[#05080D]/55 via-[#05080D]/18 to-transparent px-5 py-4 sm:px-8">
          <div className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-none bg-[#34F5B5] font-mono text-xs font-bold text-[#08090B]">
              ^
            </span>
            <span className="font-display text-sm font-extrabold uppercase tracking-tight text-[#FAF8F3]">
              RMDHN
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Language Switcher — Bold-Square V2 Control */}
            <div className="inline-flex items-center gap-1 rounded-none border border-white/22 bg-[#05080D]/45 px-2.5 py-1.5 font-mono text-[10px] backdrop-blur-md">
              {LOCALE_OPTIONS.map((opt, idx) => (
                <span key={opt.code} className="inline-flex items-center gap-1">
                  {idx > 0 && <span className="text-white/30">/</span>}
                  <button
                    type="button"
                    onClick={() => onChangeLocale(opt.code)}
                    className={`cursor-pointer px-0.5 whitespace-nowrap transition-colors ${
                      locale === opt.code
                        ? 'font-bold text-[#34F5B5]'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                </span>
              ))}
            </div>

            {onSwitchToBrief && (
              <button
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  onSwitchToBrief();
                }}
                className="press-scale subtle-neon-ring inline-flex cursor-pointer items-center gap-1.5 rounded-none border border-white/22 bg-[#05080D]/45 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#FAF8F3] backdrop-blur-md transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] whitespace-nowrap"
              >
                <FileText className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                <span className="hidden sm:inline">Brief Mode</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playHoverTick(!soundEnabled);
                onToggleSound();
              }}
              aria-label={soundEnabled ? `${t.muteAudio} (Space Ambient)` : `${t.enableAudio} (Space Ambient)`}
              title={soundEnabled ? 'Space Ambient SFX: On' : 'Space Ambient SFX: Off'}
              className="press-scale subtle-neon-ring inline-flex h-[30px] w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-none border border-white/22 bg-[#05080D]/45 text-[#FAF8F3] backdrop-blur-md transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B]"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#34F5B5]" strokeWidth={1.75} />
              ) : (
                <VolumeX className="h-3.5 w-3.5 opacity-60" strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                onToggleTheme();
              }}
              aria-label={isDark ? t.whiteBone : t.darkMode}
              className="press-scale subtle-neon-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none border border-white/22 bg-[#05080D]/45 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#FAF8F3] backdrop-blur-md transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] whitespace-nowrap"
            >
              {isDark ? (
                <Sun className="h-3 w-3 shrink-0 text-[#F47C3C]" />
              ) : (
                <Moon className="h-3 w-3 shrink-0 text-[#34F5B5]" />
              )}
              <span className="hidden sm:inline">{isDark ? t.whiteBone : t.darkMode}</span>
            </button>
          </div>
        </header>

        {/* Open Unobstructed Center Sky & Desert Horizon Stage */}
        <div className="pointer-events-none relative z-10 flex-1" />

        {/* Bottom Foreground Action Dock */}
        <footer className="relative z-20 flex flex-col items-center gap-4 px-5 pb-6 pt-3 sm:px-8 sm:pb-8">
          <div className="w-full max-w-[360px]">
            <div className="mb-2 flex items-center justify-between gap-4 font-mono text-[11px] text-[#FAF8F3]/75">
              <span className="truncate">{currentBootLabel}</span>
              <span className="shrink-0 tabular-nums text-[#34F5B5]">
                {String(progress).padStart(3, '0')}%
              </span>
            </div>
            <div className="h-[2px] w-full overflow-hidden bg-white/15">
              <div
                className="h-full bg-gradient-to-r from-[#34F5B5] via-[#FAF8F3] to-[#F47C3C] transition-[width] duration-150 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleEnter}
              aria-label={t.enterAria}
              className="press-scale subtle-neon-ring inline-flex cursor-pointer items-center gap-2 rounded-none border border-[#34F5B5] bg-[#34F5B5] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#08090B] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] whitespace-nowrap"
            >
              <span>{ready ? 'Open Portfolio' : 'Enter Now'}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={handleEnter}
              className="press-scale subtle-neon-ring inline-flex cursor-pointer items-center gap-2 rounded-none border border-white/24 bg-[#05080D]/55 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FAF8F3]/90 backdrop-blur-md transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] whitespace-nowrap"
            >
              <span>{t.enterCue}</span>
              <ArrowDown className="h-3.5 w-3.5 shrink-0 text-[#F47C3C]" strokeWidth={1.75} />
            </button>
          </div>
        </footer>
      </div>

      {/* FULL-VIEWPORT REAL 3D BLACKHOLE (Approaches linearly, expands wider than canvas, engulfs screen in black!) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[70] h-dvh w-screen ${
          stageHidden ? 'invisible opacity-0' : 'opacity-100'
        }`}
      >
        <SkyBlackholeCanvas
          motionStateRef={bhMotionStateRef}
          paused={stageHidden}
          className="h-full w-full"
        />
      </div>

      {/* BLACK BRIDGE + SEAMLESS 360° SWIRL VORTEX + SOFT CENTER LIGHT + SLOW HORIZON REVEAL (z-72) */}
      <BlackholePortalTransition
        active={portalActive}
        motionStateRef={bhMotionStateRef}
        liveWorldEl={liveWorldRef.current}
        onHideUnderlyingStage={handleHideUnderlyingStage}
        onReadyForOverview={handleReadyForOverview}
        onComplete={onComplete}
      />
    </div>
  );
}
