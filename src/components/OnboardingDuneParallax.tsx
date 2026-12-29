import { memo, RefObject, useEffect, useRef } from 'react';
import type { BlackholeMotionState } from './SkyBlackholeCanvas';

export type OnboardingExitPhase = 'idle' | 'zooming' | 'vortex' | 'revealed';

interface OnboardingDuneParallaxProps {
  isDark: boolean;
  exitPhase: OnboardingExitPhase;
  scrollPull: number;
  stageHidden?: boolean;
  bhMotionStateRef?: RefObject<BlackholeMotionState>;
}

// Pre-encoded crisp fine desert-sand grain tile (rasterized once by the browser for silky 60fps parallax)
const SAND_GRAIN_TILE_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cfilter id='sg'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.18' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='1.55' intercept='-0.26'/%3E%3CfeFuncG type='linear' slope='1.55' intercept='-0.26'/%3E%3CfeFuncB type='linear' slope='1.55' intercept='-0.26'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23sg)'/%3E%3C/svg%3E";

/**
 * 5-Plane Spatial Cosmic Desert Horizon Parallax Stage:
 *   - Bold narrow "RMDHN" raised proudly against the twilight sky with only its lower edge
 *     gently tucked behind the sculpted grainy mid sand dune ridge
 *   - Distant upper-left (Emerald) & upper-right (Amber) volumetric light shafts
 *   - Feeds smooth idle pointer & scroll parallax offsets into the full-viewport 3D Blackhole
 */
export const OnboardingDuneParallax = memo(function OnboardingDuneParallax({
  isDark,
  exitPhase,
  scrollPull,
  stageHidden = false,
  bhMotionStateRef,
}: OnboardingDuneParallaxProps) {
  const lightRayLayerRef = useRef<HTMLDivElement | null>(null);
  const farDuneLayerRef = useRef<HTMLDivElement | null>(null);
  const monolithLayerRef = useRef<HTMLDivElement | null>(null);
  const midDuneLayerRef = useRef<HTMLDivElement | null>(null);
  const frontDuneLayerRef = useRef<HTMLDivElement | null>(null);

  const exitPhaseRef = useRef<OnboardingExitPhase>(exitPhase);
  const scrollPullRef = useRef(scrollPull);
  exitPhaseRef.current = exitPhase;
  scrollPullRef.current = scrollPull;

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    let disposed = false;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let pointerActive = false;
    let lastNow = performance.now();
    let breezePhase = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerActive = true;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      pointerActive = false;
      targetX = 0;
      targetY = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const tick = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.008, (now - lastNow) / 1000));
      lastNow = now;

      if (exitPhaseRef.current === 'idle' && !document.hidden) {
        breezePhase += dt * 0.2;

        const idleX = pointerActive ? 0 : Math.sin(breezePhase) * 0.12;
        const idleY = pointerActive ? 0 : Math.cos(breezePhase * 0.72) * 0.08;

        const tx = targetX + idleX;
        const ty = targetY + idleY;

        const lerp = 1 - Math.exp(-3.0 * dt);
        curX += (tx - curX) * lerp;
        curY += (ty - curY) * lerp;

        const pull = scrollPullRef.current;

        // Sync smooth idle pointer + scroll parallax into the full-viewport 3D Blackhole camera
        if (bhMotionStateRef?.current) {
          bhMotionStateRef.current.idleShiftX = -curX * 8;
          bhMotionStateRef.current.idleShiftY = -curY * 4.5 + pull * 16;
        }

        // Plane 0.5: Distant top-side volumetric light shafts
        if (lightRayLayerRef.current) {
          const x = (-curX * 10).toFixed(2);
          const y = (-curY * 3.5).toFixed(2);
          lightRayLayerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }

        // Plane 1: Far horizon sand dune ridge
        if (farDuneLayerRef.current) {
          const x = (-curX * 13).toFixed(2);
          const y = (-curY * 4.5 + pull * 5).toFixed(2);
          farDuneLayerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }

        // Plane 2: Tall bold narrow RMDHN monolith raised proudly behind mid sand dune
        if (monolithLayerRef.current) {
          const x = (-curX * 20).toFixed(2);
          const y = (-curY * 7.5 - pull * 8).toFixed(2);
          const s = (1 + pull * 0.04).toFixed(4);
          monolithLayerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
        }

        // Plane 3: Mid-distance sculpted sand dune lightly occluding lower edge of RMDHN
        if (midDuneLayerRef.current) {
          const x = (-curX * 32).toFixed(2);
          const y = (-curY * 11 + pull * 14).toFixed(2);
          midDuneLayerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }

        // Plane 4: Foreground dark grainy dune ridge
        if (frontDuneLayerRef.current) {
          const x = (-curX * 46).toFixed(2);
          const y = (-curY * 15 + pull * 22).toFixed(2);
          frontDuneLayerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [bhMotionStateRef]);

  const isVortexOrLater = exitPhase === 'vortex' || exitPhase === 'revealed';

  // Theme-tuned desert palette anchored strictly to RMDHN Emerald, Amber-Orange, Bone, and Obsidian
  const farTop = isDark ? '#183830' : '#214E42';
  const farMid = isDark ? '#0B1719' : '#122423';
  const midRidgeLit = isDark ? '#3B281E' : '#4E3324';
  const midBodyA = isDark ? '#0E1A1D' : '#172525';
  const midBodyB = isDark ? '#070C0F' : '#0B1114';
  const frontTop = isDark ? '#0B1217' : '#11181C';
  const frontBottom = '#040609';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Background landscape layers (hidden cleanly once GPU Vortex canvas takes over) */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          stageHidden || isVortexOrLater ? 'invisible opacity-0' : 'opacity-100'
        }`}
      >
        {/* PLANE 0.5: Distant Volumetric Light Rays Streaming from Both Upper-Side Edges */}
        <div className="pointer-events-none absolute inset-[-6%] z-[2]">
          <div ref={lightRayLayerRef} className="h-full w-full will-change-transform">
            {/* Upper-Left Edge Atmospheric Rim Source (Luminous Emerald-Bone) */}
            <div
              className="dune-light-ray-left absolute -left-[12%] -top-[14%] h-[78vh] w-[62vw] origin-top-left"
              style={{
                background:
                  'radial-gradient(ellipse 56% 52% at 14% 12%, rgba(52,245,181,0.34) 0%, rgba(233,247,241,0.16) 28%, rgba(0,138,96,0.08) 56%, transparent 80%)',
                mixBlendMode: 'screen',
              }}
            />

            {/* Upper-Left Diagonal Crepuscular Light Shafts */}
            <div
              className="dune-light-ray-left absolute -left-[6%] -top-[18%] h-[96vh] w-[54vw] origin-top-left"
              style={{
                transform: 'rotate(-26deg)',
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(52,245,181,0.16) 16%, rgba(250,248,243,0.11) 24%, transparent 36%, rgba(52,245,181,0.13) 48%, rgba(233,247,241,0.08) 56%, transparent 72%, rgba(52,245,181,0.09) 84%, transparent 100%)',
                maskImage:
                  'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.14) 82%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.14) 82%, transparent 100%)',
                filter: 'blur(18px)',
                mixBlendMode: 'screen',
              }}
            />

            {/* Upper-Right Edge Atmospheric Rim Source (Warm Amber-Gold) */}
            <div
              className="dune-light-ray-right absolute -right-[12%] -top-[14%] h-[78vh] w-[62vw] origin-top-right"
              style={{
                background:
                  'radial-gradient(ellipse 56% 52% at 86% 12%, rgba(244,124,60,0.38) 0%, rgba(255,214,170,0.18) 28%, rgba(201,86,30,0.09) 56%, transparent 80%)',
                mixBlendMode: 'screen',
              }}
            />

            {/* Upper-Right Diagonal Crepuscular Light Shafts */}
            <div
              className="dune-light-ray-right absolute -right-[6%] -top-[18%] h-[96vh] w-[54vw] origin-top-right"
              style={{
                transform: 'rotate(26deg)',
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(244,124,60,0.10) 14%, transparent 28%, rgba(255,212,166,0.12) 44%, rgba(244,124,60,0.16) 54%, transparent 68%, rgba(250,248,243,0.11) 78%, rgba(244,124,60,0.17) 86%, transparent 100%)',
                maskImage:
                  'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.14) 82%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.14) 82%, transparent 100%)',
                filter: 'blur(18px)',
                mixBlendMode: 'screen',
              }}
            />

            {/* Top-Side Grazing Rim Glow */}
            <div
              className="absolute inset-x-0 top-0 h-[44vh]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(52,245,181,0.16) 0%, rgba(52,245,181,0.04) 14%, transparent 32%, transparent 68%, rgba(244,124,60,0.05) 86%, rgba(244,124,60,0.18) 100%)',
                maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.9) 0%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.9) 0%, transparent 100%)',
                mixBlendMode: 'screen',
              }}
            />
          </div>
        </div>

        {/* PLANE 1: Distant Far Horizon Sand Dune Ridge */}
        <div className="absolute inset-x-[-10%] bottom-[15.5%] z-[3] h-[29vh] min-h-[155px] max-h-[285px]">
          <div ref={farDuneLayerRef} className="h-full w-full will-change-transform">
            <svg
              viewBox="0 0 1600 320"
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
            >
              <defs>
                <clipPath id="rmdhn-far-dune-clip">
                  <path d="M0,155 C190,118 330,72 520,96 C705,118 860,156 1055,104 C1235,56 1410,82 1600,128 L1600,320 L0,320 Z" />
                </clipPath>
                <pattern
                  id="rmdhn-far-sand-grain"
                  width="110"
                  height="110"
                  patternUnits="userSpaceOnUse"
                >
                  <image href={SAND_GRAIN_TILE_URI} width="110" height="110" />
                </pattern>
                <linearGradient id="rmdhn-far-dune-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={farTop} stopOpacity="0.92" />
                  <stop offset="48%" stopColor={farMid} stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#261712" stopOpacity="0.98" />
                </linearGradient>
                <linearGradient id="rmdhn-far-dune-light-wash" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#34F5B5" stopOpacity="0.34" />
                  <stop offset="28%" stopColor="#34F5B5" stopOpacity="0.10" />
                  <stop offset="50%" stopColor="#FAF8F3" stopOpacity="0.02" />
                  <stop offset="72%" stopColor="#F47C3C" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#F47C3C" stopOpacity="0.36" />
                </linearGradient>
                <linearGradient id="rmdhn-far-dune-rim" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#34F5B5" stopOpacity="0.72" />
                  <stop offset="24%" stopColor="#E9F7F1" stopOpacity="0.62" />
                  <stop offset="50%" stopColor="#FAF8F3" stopOpacity="0.22" />
                  <stop offset="76%" stopColor="#FFD2A6" stopOpacity="0.68" />
                  <stop offset="100%" stopColor="#F47C3C" stopOpacity="0.76" />
                </linearGradient>
              </defs>

              <g clipPath="url(#rmdhn-far-dune-clip)">
                <rect width="1600" height="320" fill="url(#rmdhn-far-dune-fill)" />
                <rect width="1600" height="220" fill="url(#rmdhn-far-dune-light-wash)" />
                <rect
                  width="1600"
                  height="320"
                  fill="url(#rmdhn-far-sand-grain)"
                  opacity="0.22"
                  style={{ mixBlendMode: 'overlay' }}
                />
              </g>

              <path
                d="M0,155 C190,118 330,72 520,96 C705,118 860,156 1055,104 C1235,56 1410,82 1600,128"
                fill="none"
                stroke="url(#rmdhn-far-dune-rim)"
                strokeWidth="5.5"
                opacity="0.24"
              />
              <path
                d="M0,155 C190,118 330,72 520,96 C705,118 860,156 1055,104 C1235,56 1410,82 1600,128"
                fill="none"
                stroke="url(#rmdhn-far-dune-rim)"
                strokeWidth="1.8"
              />
            </svg>
          </div>
        </div>

        {/* PLANE 2: Tall, BOLD, Narrow Upward "RMDHN" Monolith (Raised higher, bottom ~14% gently tucked behind sand) */}
        <div className="absolute inset-x-0 bottom-[21.5%] z-[4] flex items-end justify-center sm:bottom-[19.5%]">
          <div
            ref={monolithLayerRef}
            className="relative flex items-end justify-center will-change-transform"
          >
            <div
              className="pointer-events-none absolute -inset-x-16 bottom-6 h-[56%] opacity-55 blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse 68% 60% at 50% 62%, rgba(52,245,181,0.22) 0%, rgba(244,124,60,0.20) 52%, transparent 80%)',
              }}
            />

            <h1
              className="font-monolith relative m-0 origin-bottom bg-clip-text font-black uppercase leading-[0.76] tracking-[0.055em] text-transparent"
              style={{
                fontSize: 'clamp(7.4rem, 19.5vw, 16.4rem)',
                transform: 'scaleX(0.72) scaleY(1.32)',
                backgroundImage: isDark
                  ? 'linear-gradient(180deg, #FAF8F3 0%, #E9F7F1 36%, rgba(52,245,181,0.84) 70%, rgba(244,124,60,0.56) 100%)'
                  : 'linear-gradient(180deg, #FAF8F3 0%, #FFF3E8 38%, rgba(52,245,181,0.88) 72%, rgba(244,124,60,0.64) 100%)',
                WebkitBackgroundClip: 'text',
                filter: 'drop-shadow(0 18px 34px rgba(4, 8, 12, 0.48))',
              }}
            >
              RMDHN
            </h1>
          </div>
        </div>

        {/* PLANE 3: Mid-Distance Sculpted Grainy Sand Dune Segment (lightly occluding bottom edge of RMDHN) */}
        <div className="absolute inset-x-[-10%] bottom-[3%] z-[6] h-[34vh] min-h-[195px] max-h-[350px]">
          <div ref={midDuneLayerRef} className="h-full w-full will-change-transform">
            <svg
              viewBox="0 0 1600 400"
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
            >
              <defs>
                <clipPath id="rmdhn-mid-dune-clip">
                  <path d="M0,185 C170,136 335,66 545,98 C720,124 855,168 1030,118 C1205,68 1385,78 1600,152 L1600,400 L0,400 Z" />
                </clipPath>
                <pattern
                  id="rmdhn-mid-sand-grain"
                  width="96"
                  height="96"
                  patternUnits="userSpaceOnUse"
                >
                  <image href={SAND_GRAIN_TILE_URI} width="96" height="96" />
                </pattern>
                <linearGradient id="rmdhn-mid-dune-shadow" x1="12%" y1="0%" x2="88%" y2="100%">
                  <stop offset="0%" stopColor={midBodyA} />
                  <stop offset="52%" stopColor={midBodyB} />
                  <stop offset="100%" stopColor="#07090D" />
                </linearGradient>

                <linearGradient id="rmdhn-mid-dune-lit-left" x1="0%" y1="0%" x2="92%" y2="85%">
                  <stop offset="0%" stopColor="#1B6651" stopOpacity="0.92" />
                  <stop offset="32%" stopColor="#114034" stopOpacity="0.80" />
                  <stop offset="68%" stopColor="#0A1E1B" stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#080D11" stopOpacity="0.0" />
                </linearGradient>

                <linearGradient id="rmdhn-mid-dune-lit-right" x1="100%" y1="0%" x2="18%" y2="90%">
                  <stop offset="0%" stopColor="#7C4124" stopOpacity="0.88" />
                  <stop offset="28%" stopColor={midRidgeLit} stopOpacity="0.86" />
                  <stop offset="62%" stopColor="#3B2015" stopOpacity="0.46" />
                  <stop offset="100%" stopColor="#080A0E" stopOpacity="0.0" />
                </linearGradient>

                <linearGradient id="rmdhn-mid-dune-crest" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#34F5B5" stopOpacity="0.86" />
                  <stop offset="22%" stopColor="#E9F7F1" stopOpacity="0.78" />
                  <stop offset="50%" stopColor="#FAF8F3" stopOpacity="0.34" />
                  <stop offset="78%" stopColor="#FFD2A6" stopOpacity="0.84" />
                  <stop offset="100%" stopColor="#F47C3C" stopOpacity="0.90" />
                </linearGradient>
              </defs>

              <g clipPath="url(#rmdhn-mid-dune-clip)">
                <rect width="1600" height="400" fill="url(#rmdhn-mid-dune-shadow)" />

                <path
                  d="M0,185 C170,136 335,66 545,98 C465,168 385,250 265,355 L0,360 Z"
                  fill="url(#rmdhn-mid-dune-lit-left)"
                />

                <path
                  d="M1030,118 C1205,68 1385,78 1600,152 L1600,385 L1120,355 C1090,262 1065,186 1030,118 Z"
                  fill="url(#rmdhn-mid-dune-lit-right)"
                />

                <path
                  d="M40,224 C210,182 365,134 525,152 M95,274 C255,232 390,196 510,208 M1120,174 C1260,132 1410,138 1565,194 M1180,236 C1320,198 1445,204 1580,248"
                  fill="none"
                  stroke="#FAF8F3"
                  strokeOpacity="0.075"
                  strokeWidth="1.4"
                />

                <rect
                  width="1600"
                  height="400"
                  fill="url(#rmdhn-mid-sand-grain)"
                  opacity="0.34"
                  style={{ mixBlendMode: 'soft-light' }}
                />
                <rect
                  width="1600"
                  height="400"
                  fill="url(#rmdhn-mid-sand-grain)"
                  opacity="0.16"
                  style={{ mixBlendMode: 'overlay' }}
                />
              </g>

              <path
                d="M0,185 C170,136 335,66 545,98 C720,124 855,168 1030,118 C1205,68 1385,78 1600,152"
                fill="none"
                stroke="url(#rmdhn-mid-dune-crest)"
                strokeWidth="7"
                opacity="0.24"
              />
              <path
                d="M0,185 C170,136 335,66 545,98 C720,124 855,168 1030,118 C1205,68 1385,78 1600,152"
                fill="none"
                stroke="url(#rmdhn-mid-dune-crest)"
                strokeWidth="2.2"
              />
            </svg>
          </div>
        </div>

        {/* PLANE 4: Foreground Velvety Grainy Obsidian Sand Dune */}
        <div className="absolute inset-x-[-10%] bottom-[-3%] z-[8] h-[27vh] min-h-[168px] max-h-[290px]">
          <div ref={frontDuneLayerRef} className="relative h-full w-full will-change-transform">
            <svg
              viewBox="0 0 1600 320"
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
            >
              <defs>
                <clipPath id="rmdhn-front-dune-clip">
                  <path d="M0,74 C215,112 435,164 740,174 C1045,184 1315,126 1600,66 L1600,320 L0,320 Z" />
                </clipPath>
                <pattern
                  id="rmdhn-front-sand-grain"
                  width="88"
                  height="88"
                  patternUnits="userSpaceOnUse"
                >
                  <image href={SAND_GRAIN_TILE_URI} width="88" height="88" />
                </pattern>
                <linearGradient id="rmdhn-front-dune-fill" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor={frontTop} />
                  <stop offset="45%" stopColor="#06090D" />
                  <stop offset="100%" stopColor={frontBottom} />
                </linearGradient>

                <linearGradient id="rmdhn-front-edge-light" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#34F5B5" stopOpacity="0.24" />
                  <stop offset="22%" stopColor="#34F5B5" stopOpacity="0.06" />
                  <stop offset="50%" stopColor="#000000" stopOpacity="0" />
                  <stop offset="78%" stopColor="#F47C3C" stopOpacity="0.07" />
                  <stop offset="100%" stopColor="#F47C3C" stopOpacity="0.26" />
                </linearGradient>

                <linearGradient id="rmdhn-front-dune-crest" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#34F5B5" stopOpacity="0.88" />
                  <stop offset="20%" stopColor="#E9F7F1" stopOpacity="0.62" />
                  <stop offset="50%" stopColor="#FAF8F3" stopOpacity="0.22" />
                  <stop offset="80%" stopColor="#FFD2A6" stopOpacity="0.68" />
                  <stop offset="100%" stopColor="#F47C3C" stopOpacity="0.90" />
                </linearGradient>
              </defs>

              <g clipPath="url(#rmdhn-front-dune-clip)">
                <rect width="1600" height="320" fill="url(#rmdhn-front-dune-fill)" />
                <rect width="1600" height="210" fill="url(#rmdhn-front-edge-light)" />
                <rect
                  width="1600"
                  height="320"
                  fill="url(#rmdhn-front-sand-grain)"
                  opacity="0.38"
                  style={{ mixBlendMode: 'soft-light' }}
                />
                <rect
                  width="1600"
                  height="320"
                  fill="url(#rmdhn-front-sand-grain)"
                  opacity="0.16"
                  style={{ mixBlendMode: 'overlay' }}
                />
              </g>

              <path
                d="M0,74 C215,112 435,164 740,174 C1045,184 1315,126 1600,66"
                fill="none"
                stroke="url(#rmdhn-front-dune-crest)"
                strokeWidth="6"
                opacity="0.22"
              />
              <path
                d="M0,74 C215,112 435,164 740,174 C1045,184 1315,126 1600,66"
                fill="none"
                stroke="url(#rmdhn-front-dune-crest)"
                strokeWidth="1.9"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
});

