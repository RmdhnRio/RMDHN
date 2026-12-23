import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, FileText, Moon, Sun, Tv, Volume2, VolumeX } from 'lucide-react';
import { Locale, LOCALE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import { GLYPH_CATALOG, LedLevel } from '../utils/glyphEngine';
import { OrganicBlobShaderCanvas } from './OrganicBlobShaderCanvas';
import { AsciiInteractiveField } from './AsciiInteractiveField';
import { playBootChime, playHoverTick, playKeyClick } from '../utils/sound';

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

const TV_CHANNELS = [
  { id: 'CH-01', label: 'GLYPH PULSE', glyphIdx: 0 },
  { id: 'CH-02', label: 'ORBITAL SYNC', glyphIdx: 1 },
  { id: 'CH-03', label: 'SIGNAL WAVE', glyphIdx: 2 },
  { id: 'CH-04', label: 'MATRIX LOCK', glyphIdx: 3 },
];

function getLedVisual(level: LedLevel, accent: 'emerald' | 'amber') {
  const peak = accent === 'amber' ? '#F47C3C' : '#34F5B5';
  if (level === 3) {
    return {
      backgroundColor: '#FAF8F3',
      boxShadow: `0 0 16px ${peak}, 0 0 4px #FFFFFF`,
      opacity: 1,
    };
  }
  if (level === 2) {
    return {
      backgroundColor: peak,
      boxShadow: `0 0 10px ${peak}99`,
      opacity: 0.92,
    };
  }
  if (level === 1) {
    return {
      backgroundColor: 'rgba(244,241,234,0.28)',
      opacity: 1,
    };
  }
  return {
    backgroundColor: 'rgba(244,241,234,0.08)',
    opacity: 1,
  };
}

/**
 * RMDHN V2 Liquid-Glass Frosted Glyph TV Loading Screen.
 * Layered architecture:
 *   1. Full-coverage fluid moving Emerald & Amber-Orange gradient with STATIC analog grain
 *   2. Interactive mouse-reactive generated ASCII field rippling across the fluid gradient
 *   3. Floating Liquid-Glass Frosted TV Console housing a curved CRT Glyph Display
 * All controls strictly match RMDHN V2 primary bold-square button styling.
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
  const [exiting, setExiting] = useState(false);
  const [tick, setTick] = useState(0);
  const [channelIdx, setChannelIdx] = useState(0);
  const [scrollPull, setScrollPull] = useState(0);

  const chimePlayedRef = useRef(false);
  const exitingRef = useRef(false);
  const exitStartTimerRef = useRef<number>(0);
  const completeTimerRef = useRef<number>(0);
  const wheelAccumRef = useRef(0);
  const wheelDecayRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const handleEnter = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    playKeyClick(soundEnabledRef.current);
    setExiting(true);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      onExitStart?.();
      completeTimerRef.current = window.setTimeout(() => {
        onComplete();
      }, 90);
      return;
    }

    // Trigger Overview emergence right at the TV speed-bump crest (240ms) for a seamless continuous plunge
    exitStartTimerRef.current = window.setTimeout(() => {
      onExitStart?.();
    }, 240);

    completeTimerRef.current = window.setTimeout(() => {
      onComplete();
    }, 740);
  }, [onComplete, onExitStart]);

  const handleCycleChannel = useCallback(() => {
    playKeyClick(soundEnabledRef.current);
    setChannelIdx((prev) => (prev + 1) % TV_CHANNELS.length);
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(exitStartTimerRef.current);
      window.clearTimeout(completeTimerRef.current);
      window.clearTimeout(wheelDecayRef.current);
    };
  }, []);

  // Fast ~1.1s smooth boot counter
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setProgress(100);
      setReady(true);
      return;
    }

    const startTime = performance.now();
    const totalMs = 1100;
    let rafId = 0;

    const step = (now: number) => {
      const ratio = Math.min(1, (now - startTime) / totalMs);
      const eased = 1 - Math.pow(1 - ratio, 2.3);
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

  // 5x5 Glyph LED cadence
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setTick((prev) => (prev + 1) % 120);
    }, 150);
    return () => window.clearInterval(id);
  }, []);

  // Gentle scroll down / swipe / keyboard enter triggers TV speed-bump zoom plunge
  useEffect(() => {
    const mountedAt = performance.now();

    const onWheel = (e: WheelEvent) => {
      if (exitingRef.current || performance.now() - mountedAt < 350) return;
      if (e.deltaY > 0) {
        wheelAccumRef.current += e.deltaY;
        setScrollPull(Math.min(1, wheelAccumRef.current / 120));
        window.clearTimeout(wheelDecayRef.current);
        wheelDecayRef.current = window.setTimeout(() => {
          if (!exitingRef.current) {
            wheelAccumRef.current = 0;
            setScrollPull(0);
          }
        }, 280);

        if (wheelAccumRef.current > 92) {
          handleEnter();
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null || exitingRef.current || performance.now() - mountedAt < 350) return;
      const y = e.touches[0]?.clientY ?? touchStartYRef.current;
      const delta = touchStartYRef.current - y;
      if (delta > 0) setScrollPull(Math.min(1, delta / 100));
      if (delta > 60) {
        touchStartYRef.current = null;
        handleEnter();
      }
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
      if (!exitingRef.current) setScrollPull(0);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (performance.now() - mountedAt < 350) return;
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

  const activeChannel = TV_CHANNELS[channelIdx] ?? TV_CHANNELS[0];
  const activeGlyph = useMemo(() => {
    const idx = ready ? activeChannel.glyphIdx : 1;
    return GLYPH_CATALOG[idx % GLYPH_CATALOG.length] ?? GLYPH_CATALOG[0];
  }, [activeChannel.glyphIdx, ready]);

  const grid5x5 = useMemo(() => activeGlyph.getFrame5x5(tick), [activeGlyph, tick]);
  const bar7 = useMemo(() => {
    if (!ready) {
      const lit = Math.ceil((progress / 100) * 7);
      return Array.from({ length: 7 }, (_, idx) => {
        const fromBottom = 6 - idx;
        if (fromBottom < lit - 1) return 3 as LedLevel;
        if (fromBottom === lit - 1) return 2 as LedLevel;
        return 0 as LedLevel;
      });
    }
    return activeGlyph.getBar7(tick);
  }, [activeGlyph, tick, ready, progress]);

  const currentBootLabel = useMemo(() => {
    const steps = t.bootSteps;
    let label = steps[0]?.label ?? 'Tuning Glyph Signal';
    for (const s of steps) {
      if (progress >= s.at) label = s.label;
    }
    return label;
  }, [t.bootSteps, progress]);

  const ledAccent: 'emerald' | 'amber' = channelIdx % 2 === 1 ? 'amber' : 'emerald';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RMDHN Liquid Glass Glyph TV Portal"
      className={`fixed inset-0 z-[60] flex h-dvh w-screen flex-col justify-between overflow-hidden text-[#FAF8F3] ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Inline SVG Optical CRT Barrel/Wave Displacement Filter (mounted only during warp burst) */}
      {exiting && (
        <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
          <defs>
            <filter id="rmdhn-tv-crt-distort" x="-15%" y="-15%" width="130%" height="130%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.014 0.16"
                numOctaves="1"
                seed="4"
                result="warpNoise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="warpNoise"
                scale="26"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* LAYER 1 & 2: Full-Coverage Fluid Static-Grain Gradient + Mouse-Reactive ASCII (warps into vortex on exit) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 origin-center ${
          isDark ? 'bg-[#08090B]' : 'bg-[#0D1A15]'
        } ${exiting ? 'tv-bg-vortex-warp' : ''}`}
      >
        <div className="absolute inset-0">
          <OrganicBlobShaderCanvas isDark={isDark} variant="hero" interactive paused={exiting} />
        </div>
        <div className="absolute inset-0">
          <AsciiInteractiveField isDark={true} density={28} intensity={1.2} paused={exiting} />
        </div>
      </div>

      {/* Hyperspeed Radial Speed-Blur Tunnel Burst Overlay (Active strictly during TV plunge) */}
      {exiting && (
        <div
          aria-hidden="true"
          className="tv-radial-speed-burst pointer-events-none absolute inset-0 z-[15] origin-center"
          style={{
            background:
              'repeating-conic-gradient(from 0deg at 50% 50%, rgba(52,245,181,0.18) 0deg 2deg, transparent 2deg 11deg, rgba(244,124,60,0.16) 11deg 13deg, transparent 13deg 24deg), radial-gradient(circle at 50% 50%, transparent 18%, rgba(8,9,11,0.58) 68%, rgba(8,9,11,0.92) 100%)',
            filter: 'blur(3px)',
          }}
        />
      )}

      {/* Top Bold-Square V2 Utility Bar */}
      <header
        className={`relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/20 bg-[#08090B]/30 px-5 py-3.5 backdrop-blur-xl transition-[transform,opacity,filter] duration-300 ease-out sm:px-8 ${
          exiting ? '-translate-y-6 opacity-0 blur-sm' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="inline-flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-none bg-[#34F5B5] font-mono text-xs font-bold text-[#08090B]">
            ^
          </span>
          <span className="font-display text-sm font-extrabold uppercase tracking-tight text-[#FAF8F3]">
            RMDHN
          </span>
          <span className="border border-white/25 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#FAF8F3]/85">
            GLYPH TV · V2
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Language Switcher — Bold-Square V2 Control */}
          <div className="inline-flex items-center gap-1 rounded-none border border-white/25 bg-[#08090B]/35 px-2.5 py-1.5 font-mono text-[10px]">
            {LOCALE_OPTIONS.map((opt, idx) => (
              <span key={opt.code} className="inline-flex items-center gap-1">
                {idx > 0 && <span className="text-white/30">/</span>}
                <button
                  type="button"
                  onClick={() => onChangeLocale(opt.code)}
                  className={`px-0.5 cursor-pointer transition-colors ${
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
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-none border border-white/28 bg-[#08090B]/35 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#FAF8F3] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] cursor-pointer"
            >
              <FileText className="h-3 w-3" strokeWidth={1.75} />
              <span className="hidden sm:inline">Brief Mode</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playHoverTick(!soundEnabled);
              onToggleSound();
            }}
            aria-label={soundEnabled ? t.muteAudio : t.enableAudio}
            className="press-scale subtle-neon-ring inline-flex h-[30px] w-[30px] items-center justify-center rounded-none border border-white/28 bg-[#08090B]/35 text-[#FAF8F3] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] cursor-pointer"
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
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-none border border-white/28 bg-[#08090B]/35 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#FAF8F3] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-3 w-3 text-[#F47C3C]" />
            ) : (
              <Moon className="h-3 w-3 text-[#34F5B5]" />
            )}
            <span className="hidden sm:inline">{isDark ? t.whiteBone : t.darkMode}</span>
          </button>
        </div>
      </header>

      {/* LAYER 3: Floating Liquid-Glass Frosted Glyph TV Console with Speed-Bump Zoom & Chromatic Distortion */}
      <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-5 py-4">
        <div className="relative w-full max-w-[650px]">
          {/* Chromatic RGB Lens Split Ghost Layers (Emerald & Amber-Orange) During Warp */}
          {exiting && (
            <>
              <div
                aria-hidden="true"
                className="tv-chromatic-emerald pointer-events-none absolute inset-0 rounded-[28px] border-2 border-[#34F5B5]/80 mix-blend-screen"
                style={{ boxShadow: '0 0 42px rgba(52,245,181,0.55)' }}
              />
              <div
                aria-hidden="true"
                className="tv-chromatic-amber pointer-events-none absolute inset-0 rounded-[28px] border-2 border-[#F47C3C]/80 mix-blend-screen"
                style={{ boxShadow: '0 0 42px rgba(244,124,60,0.55)' }}
              />
            </>
          )}

          {/* Main Sculptural Liquid-Glass TV Wrapper */}
          <div
            className={`relative origin-center ${
              exiting
                ? 'tv-portal-zoom-warp'
                : 'transition-[transform] duration-200 ease-out'
            }`}
            style={
              !exiting && scrollPull > 0
                ? { transform: `scale3d(${(1 + scrollPull * 0.06).toFixed(3)}, ${(1 + scrollPull * 0.06).toFixed(3)}, 1)` }
                : undefined
            }
          >
            {/* Outer Sculptural Liquid-Glass Frosted TV Bezel */}
            <div
              className="relative overflow-hidden rounded-[28px] border border-white/45 bg-white/[0.15] p-4 backdrop-blur-[28px] backdrop-saturate-[175%] sm:p-5"
              style={{
                boxShadow:
                  'inset 0 1.5px 1px rgba(255,255,255,0.52), inset 0 -2px 6px rgba(0,0,0,0.35), 0 32px 84px rgba(0,0,0,0.42)',
              }}
            >
              {/* Diagonal Liquid-Glass Optical Specular Sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[28px]"
                style={{
                  background:
                    'linear-gradient(132deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.06) 36%, rgba(255,255,255,0.0) 58%, rgba(255,255,255,0.16) 100%)',
                }}
              />

              {/* Top TV Bezel Trim: Speaker Slots + Channel Readout + Essential Red Power LED */}
              <div className="relative z-10 mb-3 flex items-center justify-between px-2 text-[#FAF8F3]">
                <div className="flex items-center gap-2.5">
                  <div aria-hidden="true" className="flex items-center gap-1 opacity-65">
                    <span className="h-2.5 w-[2px] bg-current" />
                    <span className="h-2.5 w-[2px] bg-current" />
                    <span className="h-2.5 w-[2px] bg-current" />
                    <span className="h-2.5 w-[2px] bg-current" />
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
                    {activeChannel.id} · {activeChannel.label}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] tabular-nums text-white/85">
                    {String(progress).padStart(3, '0')}%
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-none"
                    style={{
                      backgroundColor: '#E52521',
                      boxShadow: '0 0 10px rgba(229,37,33,0.92)',
                    }}
                  />
                </div>
              </div>

              {/* Inner Curved CRT / Frosted Glass TV Screen Viewport (receives optical SVG displacement distortion during warp!) */}
              <div
                className="relative overflow-hidden rounded-[18px] border border-white/22 bg-[#07090D]/[0.76] p-6 text-[#FAF8F3] backdrop-blur-md sm:p-8"
                style={{
                  boxShadow:
                    'inset 0 2px 18px rgba(0,0,0,0.72), inset 0 1px 0 rgba(255,255,255,0.14)',
                  filter: exiting ? 'url(#rmdhn-tv-crt-distort)' : undefined,
                }}
              >
                {/* Curved Glass CRT Top Reflection Arc */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-45"
                  style={{
                    background:
                      'radial-gradient(ellipse 90% 60% at 50% 0%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 75%)',
                  }}
                />

                {/* Subtle Horizontal TV Phosphor Scanlines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 4px)',
                  }}
                />

                {/* CRT Sync-Tear & Phosphor Surge Band on Warp Exit */}
                {exiting && (
                  <div
                    aria-hidden="true"
                    className="tv-crt-distort-flash pointer-events-none absolute inset-x-0 top-1/2 z-20 h-16 -translate-y-1/2"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(52,245,181,0.38) 38%, rgba(250,248,243,0.72) 50%, rgba(244,124,60,0.38) 62%, transparent 100%)',
                      mixBlendMode: 'screen',
                    }}
                  />
                )}

                {/* Main TV Glyph Content */}
                <div className="relative z-10 flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:justify-between">
                  {/* Left: 5x5 Mini-LED Glyph Matrix + 7-Segment Phosphor Bar */}
                  <div className="flex items-center gap-4 rounded-none border border-white/18 bg-white/[0.04] p-4 sm:p-5">
                    <div className="grid grid-cols-5 gap-2.5">
                      {grid5x5.flatMap((row, r) =>
                        row.map((lvl, c) => (
                          <span
                            key={`${r}-${c}`}
                            className="block h-5 w-5 rounded-none transition-[opacity,background-color] duration-100 sm:h-6 sm:w-6"
                            style={getLedVisual(lvl, ledAccent)}
                          />
                        ))
                      )}
                    </div>

                    <div className="flex flex-col items-center gap-1.5 border-l border-white/15 pl-3.5">
                      {bar7.map((lvl, i) => (
                        <span
                          key={i}
                          className="block h-2 w-5 rounded-none transition-[opacity,background-color] duration-100"
                          style={getLedVisual(lvl, ledAccent === 'emerald' ? 'amber' : 'emerald')}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Right: Crisp Display Title + Signal Readout + Primary V2 Bold-Square Buttons */}
                  <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#34F5B5]">
                      RIO RAMADHAN · SPATIAL EDITION
                    </span>
                    <h1 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-white sm:text-[42px]">
                      RMDHN
                    </h1>
                    <p className="mt-2.5 max-w-[240px] font-mono text-[11px] leading-relaxed text-white/75">
                      {currentBootLabel}
                    </p>

                    {/* Primary & Secondary Buttons Strictly Matching Current V2 Bold-Square Style */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                      <button
                        type="button"
                        onClick={handleEnter}
                        aria-label={t.enterAria}
                        className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-[#34F5B5] bg-[#34F5B5] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#08090B] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] whitespace-nowrap cursor-pointer"
                      >
                        <span>{ready ? 'Open Portfolio' : 'Enter Now'}</span>
                        <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                      </button>

                      <button
                        type="button"
                        onClick={handleCycleChannel}
                        aria-label="Switch Glyph TV Channel"
                        className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-none border border-white/28 bg-transparent px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF8F3] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] whitespace-nowrap cursor-pointer"
                      >
                        <Tv className="h-3.5 w-3.5 text-[#F47C3C]" strokeWidth={1.75} />
                        <span>CH +</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inner Screen Bottom Phosphor Progress Hairline */}
                <div className="relative z-10 mt-6 h-[3px] w-full overflow-hidden rounded-none bg-white/15">
                  <div
                    className="h-full bg-gradient-to-r from-[#34F5B5] via-[#FAF8F3] to-[#F47C3C] transition-[width] duration-75 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Bottom Liquid-Glass TV Chin Hardware Strip */}
              <div className="relative z-10 mt-3 flex items-center justify-between px-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FAF8F3]/85">
                <span>LIQUID GLASS // GLYPH CRT</span>
                <span className="hidden sm:inline">MOVE POINTER FOR ASCII WAVE</span>
              </div>
            </div>

            {/* Subtle Frosted Glass TV Pedestal Shadow Line */}
            <div
              aria-hidden="true"
              className="mx-auto mt-3 h-2 w-48 bg-black/35 blur-md"
            />
          </div>
        </div>
      </div>

      {/* Bottom V2 Bold-Square Scroll / Enter Control */}
      <footer
        className={`relative z-10 flex items-center justify-center border-t border-white/20 bg-[#08090B]/30 px-5 py-3.5 backdrop-blur-xl transition-[transform,opacity,filter] duration-300 ease-out ${
          exiting ? 'translate-y-6 opacity-0 blur-sm' : 'translate-y-0 opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={handleEnter}
          className="press-scale subtle-neon-ring inline-flex items-center gap-2.5 rounded-none border border-white/28 bg-transparent px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F3] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#08090B] cursor-pointer"
        >
          <span>{t.enterCue}</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#F47C3C]" strokeWidth={1.75} />
        </button>
      </footer>
    </div>
  );
}
