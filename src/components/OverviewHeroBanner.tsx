import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, FileText, Layers, Mail, Sparkles } from 'lucide-react';
import { Locale } from '../i18n/translations';
import { V2_GRAIN_PALETTES, V2PaletteId } from '../data/v2Atmospheres';
import { playHoverTick, playKeyClick, playMatrixPulse } from '../utils/sound';
import { AsciiHoverText } from './AsciiHoverText';

interface OverviewHeroBannerProps {
  locale: Locale;
  isDark: boolean;
  soundEnabled: boolean;
  onOpenProjects: () => void;
  onOpenResume: () => void;
  onOpenContact: () => void;
  onOpenStatDetail?: (statId: 'experience' | 'jlpt' | 'toeic' | 'repos') => void;
}

type MatrixMode = 'matrix' | 'glyph' | 'radar';

interface PulseRipple {
  x: number;
  y: number;
  born: number;
  accent: boolean;
}

const ASCII_RAMP = ' .·:-=+*#%@';

// Crisp 5x5 glyph stamps embedded into the interactive matrix
const GLYPH_STAMPS: Record<MatrixMode, number[][]> = {
  matrix: [
    [1, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 0],
    [1, 0, 0, 1, 0],
    [1, 0, 0, 0, 1],
  ],
  glyph: [
    [0, 1, 1, 1, 0],
    [1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1],
    [1, 0, 1, 0, 1],
    [0, 1, 0, 1, 0],
  ],
  radar: [
    [0, 0, 1, 0, 0],
    [0, 1, 0, 1, 0],
    [1, 0, 1, 0, 1],
    [0, 1, 0, 1, 0],
    [0, 0, 1, 0, 0],
  ],
};

const MODE_LABELS: Record<MatrixMode, { code: string; name: string }> = {
  matrix: { code: 'M-01', name: 'ASCII MATRIX' },
  glyph: { code: 'M-02', name: 'GLYPH FIELD' },
  radar: { code: 'M-03', name: 'RADAR WAVE' },
};

const HERO_COPY: Record<
  Locale,
  {
    kicker: string;
    title: string;
    subtitle: string;
    btnProjects: string;
    btnResume: string;
    btnContact: string;
    stats: {
      experience: { value: string; label: string };
      jlpt: { value: string; label: string };
      toeic: { value: string; label: string };
      repos: { value: string; label: string };
    };
  }
> = {
  en: {
    kicker: 'RIO RAMADHAN · BOGOR / JAPAN READY',
    title: 'FULL-STACK & UI ENGINEER',
    subtitle: '.NET 8 · Go · Flutter · Enterprise Systems',
    btnProjects: 'Projects',
    btnResume: 'Resume',
    btnContact: 'Contact',
    stats: {
      experience: { value: '5+ YRS', label: 'Indomobil IT' },
      jlpt: { value: 'JLPT N3', label: 'Jan 2026' },
      toeic: { value: '840', label: 'TOEIC Apr 2026' },
      repos: { value: '08', label: 'Public Repos' },
    },
  },
  id: {
    kicker: 'RIO RAMADHAN · BOGOR / SIAP JEPANG',
    title: 'FULL-STACK & UI ENGINEER',
    subtitle: '.NET 8 · Go · Flutter · Sistem Enterprise',
    btnProjects: 'Proyek',
    btnResume: 'Resume',
    btnContact: 'Kontak',
    stats: {
      experience: { value: '5+ THN', label: 'Indomobil IT' },
      jlpt: { value: 'JLPT N3', label: 'Jan 2026' },
      toeic: { value: '840', label: 'TOEIC Apr 2026' },
      repos: { value: '08', label: 'Repo Publik' },
    },
  },
  jp: {
    kicker: 'リオ・ラマダン · インドネシア / 日本就労可',
    title: 'FULL-STACK & UI ENGINEER',
    subtitle: '.NET 8 · Go · Flutter · 基幹システム開発',
    btnProjects: '制作実績',
    btnResume: '履歴書・経歴',
    btnContact: '連絡する',
    stats: {
      experience: { value: '5年以上', label: 'Indomobil IT' },
      jlpt: { value: 'JLPT N3', label: '2026年1月' },
      toeic: { value: '840点', label: 'TOEIC 2026年4月' },
      repos: { value: '08', label: '公開リポジトリ' },
    },
  },
};

export function OverviewHeroBanner({
  locale,
  soundEnabled,
  onOpenProjects,
  onOpenResume,
  onOpenContact,
  onOpenStatDetail,
}: OverviewHeroBannerProps) {
  const copy = HERO_COPY[locale];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.66, y: 0.48, active: false });
  const ripplesRef = useRef<PulseRipple[]>([]);
  const modeRef = useRef<MatrixMode>('matrix');

  const [mode, setMode] = useState<MatrixMode>('matrix');
  const [grainEnabled, setGrainEnabled] = useState(true);
  const [paletteId, setPaletteId] = useState<V2PaletteId>('emerald-obsidian');
  const [pulseCount, setPulseCount] = useState(0);

  modeRef.current = mode;

  const activePalette = useMemo(
    () => V2_GRAIN_PALETTES.find((p) => p.id === paletteId) ?? V2_GRAIN_PALETTES[0],
    [paletteId]
  );

  const cycleMode = () => {
    playKeyClick(soundEnabled);
    setMode((prev) => (prev === 'matrix' ? 'glyph' : prev === 'glyph' ? 'radar' : 'matrix'));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 1280;
    let height = 640;
    let rafId = 0;
    let inViewport = true;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(460, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewport = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const cellW = 18;
    const cellH = 22;

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (!inViewport || document.hidden) return;

      const t = reducedMotion ? 1.2 : now * 0.001;
      const activeMode = modeRef.current;
      const stamp = GLYPH_STAMPS[activeMode];

      // Clear transparently so the luminous Grainy Color Atmosphere beneath shines through
      ctx.clearRect(0, 0, width, height);

      // Subtle skewed architectural diagonal grid lines
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 248, 243, 0.075)';
      ctx.lineWidth = 1;
      const diagStep = 112;
      ctx.beginPath();
      for (let x = -height; x < width + height; x += diagStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height * 0.34, height);
      }
      ctx.stroke();
      ctx.restore();

      // Prune expired ripples
      ripplesRef.current = ripplesRef.current.filter((r) => now - r.born < 1350);

      const cols = Math.ceil(width / cellW);
      const rows = Math.ceil(height / cellH);
      const px = pointerRef.current.x * width;
      const py = pointerRef.current.y * height;
      const pActive = pointerRef.current.active;

      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Right-balanced focal 5x5 LED Glyph Matrix emblem
      const macroScale = width < 640 ? 2 : 3;
      const macroColStart = Math.floor(cols * 0.62);
      const macroRowStart = Math.floor(rows * 0.28);

      for (let row = 0; row < rows; row++) {
        const cy = row * cellH + cellH * 0.5;
        for (let col = 0; col < cols; col++) {
          const cx = col * cellW + cellW * 0.5;

          // Skewed diagonal wave field
          const diagCoord = col * 0.24 - row * 0.14;
          let energy = 0;

          if (activeMode === 'matrix') {
            energy =
              0.32 +
              0.28 * Math.sin(diagCoord + t * 1.35) +
              0.18 * Math.cos(row * 0.32 - t * 0.9 + col * 0.08);
          } else if (activeMode === 'glyph') {
            energy =
              0.28 +
              0.3 * Math.sin((col ^ row) * 0.18 + t * 1.05) +
              0.18 * Math.cos(diagCoord * 1.35 - t * 1.15);
          } else {
            const distCenter = Math.hypot((cx - width * 0.68) / 150, (cy - height * 0.48) / 150);
            energy = 0.3 + 0.42 * Math.sin(distCenter * 3.2 - t * 2.2);
          }

          // Pointer reactive lens
          const dx = cx - px;
          const dy = cy - py;
          const dist = Math.hypot(dx, dy);
          let pointerBoost = 0;
          if (dist < 190) {
            const falloff = 1 - dist / 190;
            pointerBoost = falloff * falloff * (pActive ? 0.95 : 0.42);
          }

          // Click pulse ripples
          let rippleBoost = 0;
          let rippleWarm = false;
          for (let i = 0; i < ripplesRef.current.length; i++) {
            const rp = ripplesRef.current[i];
            const age = (now - rp.born) / 1350;
            const ringR = age * Math.max(width, height) * 0.68;
            const rDist = Math.hypot(cx - rp.x, cy - rp.y);
            const band = Math.abs(rDist - ringR);
            if (band < 52) {
              const strength = (1 - band / 52) * (1 - age);
              if (strength > rippleBoost) {
                rippleBoost = strength;
                rippleWarm = rp.accent;
              }
            }
          }

          const gCol = Math.floor((col - macroColStart) / macroScale);
          const gRow = Math.floor((row - macroRowStart) / macroScale);
          const inMacroGlyph =
            gRow >= 0 && gRow < 5 && gCol >= 0 && gCol < 5 && stamp[gRow][gCol] === 1;

          // Keep left typographic region calmer for crisp editorial whitespace
          const leftCalmMask = cx < width * 0.46 && cy < height * 0.78 ? 0.32 : 1;

          const total = Math.max(
            0,
            Math.min(
              1,
              energy * leftCalmMask +
                pointerBoost * 0.78 +
                rippleBoost * 0.9 +
                (inMacroGlyph ? 0.45 : 0)
            )
          );

          if (total < 0.16 && !inMacroGlyph) continue;

          // Crisp white / mint / amber LED square inside macro emblem or pulse peak
          if (inMacroGlyph || (rippleBoost > 0.44 && (col + row) % 2 === 0)) {
            const cellAlpha = inMacroGlyph
              ? Math.min(0.92, 0.42 + total * 0.5)
              : Math.min(0.88, rippleBoost * 0.88);
            const sq = inMacroGlyph ? 8 : 5;
            ctx.fillStyle = rippleWarm
              ? `rgba(255, 212, 128, ${cellAlpha.toFixed(2)})`
              : `rgba(250, 248, 243, ${cellAlpha.toFixed(2)})`;
            ctx.fillRect(cx - sq * 0.5, cy - sq * 0.5, sq, sq);
            continue;
          }

          const charIdx = Math.min(
            ASCII_RAMP.length - 1,
            Math.max(1, Math.floor(total * (ASCII_RAMP.length - 1)))
          );
          const glyph = ASCII_RAMP[charIdx];

          let alpha = 0.16 + total * 0.52;
          if (rippleBoost > 0.2) {
            ctx.fillStyle = rippleWarm
              ? `rgba(255, 214, 128, ${Math.min(0.96, 0.5 + rippleBoost * 0.5).toFixed(2)})`
              : `rgba(250, 248, 243, ${Math.min(0.96, 0.5 + rippleBoost * 0.5).toFixed(2)})`;
          } else if (pointerBoost > 0.18) {
            ctx.fillStyle = `rgba(250, 248, 243, ${Math.min(0.94, 0.45 + pointerBoost * 0.52).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(250, 248, 243, ${alpha.toFixed(2)})`;
          }

          ctx.fillText(glyph, cx, cy);
        }
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      active: true,
    };
  };

  const handleCanvasPointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleHeroCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const accent = pulseCount % 2 === 1;
    ripplesRef.current.push({ x, y, born: performance.now(), accent });
    setPulseCount((c) => c + 1);
    playMatrixPulse(soundEnabled, x / rect.width, y / rect.height);
  };

  const activeStamp = GLYPH_STAMPS[mode];

  return (
    <section aria-label="Hero" className="relative w-full">
      {/* Full-Bleed Edge-to-Edge Hero Canvas (Zero Outer Container) */}
      <div className="relative w-full">
        <div
          ref={containerRef}
          onPointerMove={handleCanvasPointerMove}
          onPointerLeave={handleCanvasPointerLeave}
          onClick={handleHeroCanvasClick}
          className="hero-cutout-frame contain-paint relative min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] w-full overflow-hidden border-b border-[#141413]/20 text-[#FAF8F3] dark:border-white/14 cursor-crosshair select-none"
          style={{ backgroundImage: activePalette.heroBg }}
        >
          {/* Halftone Dither & Analog Grain Layers (GRAIN: ON Texture) */}
          {grainEnabled && (
            <>
              <div
                aria-hidden="true"
                className="glyph-dither-overlay pointer-events-none absolute inset-0"
                style={{ opacity: activePalette.ditherOpacity }}
              />
              <div
                aria-hidden="true"
                className="glyph-analog-grain pointer-events-none absolute inset-0 opacity-45"
              />
            </>
          )}

          {/* Editorial Left Contrast Wash for Razor-Sharp Typography over Luminous Grain */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,rgba(6,9,12,0.84)_0%,rgba(6,9,12,0.56)_46%,rgba(6,9,12,0.12)_100%)]"
          />

          {/* Full-Bleed Interactive ASCII + Glyph Matrix Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 block h-full w-full"
          />

          {/* Full-Width Aligned Foreground Grid inside Full-Bleed Canvas */}
          <div className="relative z-10 ml-0 flex min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] w-full flex-col justify-between px-6 pt-8 pb-20 sm:px-8 sm:pt-10 sm:pb-28 lg:px-12 lg:pt-12 lg:pb-32">
            {/* Top Utility Row: Kicker Left + GRAIN: ON & Atmosphere Controls Right */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/18 pb-5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#34F5B5]">
                {copy.kicker}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* 5 Compact Grainy Atmosphere Swatches */}
                <div className="inline-flex items-center gap-1 border border-white/22 bg-black/35 p-1 backdrop-blur-xs">
                  {V2_GRAIN_PALETTES.map((pal) => {
                    const selected = pal.id === paletteId;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => {
                          playKeyClick(soundEnabled);
                          setPaletteId(pal.id);
                        }}
                        aria-label={`Switch hero palette to ${pal.label}`}
                        aria-pressed={selected}
                        title={pal.label}
                        className={`press-scale flex h-5 w-5 items-center justify-center transition-colors cursor-pointer ${
                          selected ? 'bg-white/25 ring-1 ring-white' : 'hover:bg-white/15'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5"
                          style={{ backgroundColor: pal.accentHex }}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* GRAIN: ON Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setGrainEnabled((prev) => !prev);
                  }}
                  aria-pressed={grainEnabled}
                  className="press-scale border border-white/30 bg-black/45 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FAF8F3] backdrop-blur-xs transition-colors hover:bg-[#FAF8F3] hover:text-[#08090B] cursor-pointer"
                >
                  GRAIN: {grainEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* Center Minimal Hero Block + Floating Glyph Matrix Mode Switch */}
            <div className="my-auto flex flex-col items-start justify-between gap-10 py-10 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <h1
                  data-cursor="large"
                  className="font-display text-[clamp(2.6rem,6vw,5.4rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.04em] text-[#FAF8F3] [text-wrap:balance]"
                >
                  {copy.title}
                </h1>

                <p className="mt-5 font-mono text-xs sm:text-sm font-medium tracking-[0.06em] text-[#E3E0D6]/88">
                  {copy.subtitle}
                </p>

                {/* 3 Purposeful Skewed CTA Buttons */}
                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick(soundEnabled);
                      onOpenProjects();
                    }}
                    className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-2.5 border border-[#34F5B5] bg-[#34F5B5] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#08090B] transition-[background-color,color,border-color] duration-150 hover:border-[#FAF8F3] hover:bg-[#FAF8F3] whitespace-nowrap cursor-pointer"
                  >
                    <Layers className="h-3.5 w-3.5" strokeWidth={2} />
                    <AsciiHoverText text={copy.btnProjects} />
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick(soundEnabled);
                      onOpenResume();
                    }}
                    className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-2.5 border border-white/35 bg-[#08090B]/65 px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#FAF8F3] backdrop-blur-xs transition-[background-color,color,border-color] duration-150 hover:border-[#FAF8F3] hover:bg-[#FAF8F3] hover:text-[#08090B] whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" strokeWidth={1.9} />
                    <AsciiHoverText text={copy.btnResume} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick(soundEnabled);
                      onOpenContact();
                    }}
                    className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-2.5 border border-[#F47C3C] bg-[#F47C3C] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#08090B] transition-[background-color,color,border-color] duration-150 hover:border-[#FAF8F3] hover:bg-[#FAF8F3] whitespace-nowrap cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" strokeWidth={1.9} />
                    <AsciiHoverText text={copy.btnContact} />
                  </button>
                </div>
              </div>

              {/* Compact Floating 5x5 Glyph Matrix Mode Switcher */}
              <button
                type="button"
                onClick={cycleMode}
                onMouseEnter={() => playHoverTick(soundEnabled)}
                aria-label="Cycle interactive ASCII Glyph Matrix mode"
                className="press-scale subtle-neon-ring hero-float-card group flex items-center gap-4 border border-white/24 bg-[#08090B]/76 px-5 py-4 text-left backdrop-blur-md transition-[border-color,background-color] duration-150 hover:border-[#34F5B5] cursor-pointer"
              >
                <div
                  aria-hidden="true"
                  className="grid grid-cols-5 gap-[3px] border border-white/16 bg-white/[0.05] p-1.5"
                >
                  {activeStamp.flatMap((row, rIdx) =>
                    row.map((cell, cIdx) => (
                      <span
                        key={`${rIdx}-${cIdx}`}
                        className={`h-[5px] w-[5px] transition-colors duration-200 ${
                          cell
                            ? (rIdx + cIdx) % 3 === 0
                              ? 'bg-[#F47C3C]'
                              : 'bg-[#34F5B5]'
                            : 'bg-white/14'
                        }`}
                      />
                    ))
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#34F5B5]">
                    <Sparkles className="h-3 w-3" strokeWidth={2} />
                    <span>{MODE_LABELS[mode].code}</span>
                  </div>
                  <div className="mt-1 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#FAF8F3]">
                    {MODE_LABELS[mode].name}
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom-Left Recessed Diagonal Cutout Telemetry Bar Pinned Flush Left & Up Into Hero */}
        <div className="relative z-20 -mt-px sm:-mt-[78px] lg:-mt-[86px] ml-0 w-full px-0">
          <div className="w-full sm:w-[76%] lg:w-[58%]">
            <div className="hero-cutout-dock grid w-full grid-cols-2 sm:h-[78px] sm:grid-cols-4 lg:h-[86px] border-y border-r border-[#141413]/20 bg-[#FAF8F3] dark:border-white/16 dark:bg-[#0D1014]">
              {(
                [
                  { id: 'experience', accent: 'emerald', ...copy.stats.experience },
                  { id: 'jlpt', accent: 'amber', ...copy.stats.jlpt },
                  { id: 'toeic', accent: 'emerald', ...copy.stats.toeic },
                  { id: 'repos', accent: 'amber', ...copy.stats.repos },
                ] as const
              ).map((stat, idx) => (
                <button
                  key={stat.id}
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    onOpenStatDetail?.(stat.id);
                  }}
                  className={`press-scale group flex flex-col justify-center px-5 py-3.5 sm:px-6 sm:py-0 text-left transition-colors hover:bg-[#141413]/[0.04] dark:hover:bg-white/[0.04] cursor-pointer ${
                    idx > 0
                      ? 'border-t sm:border-t-0 sm:border-l border-[#141413]/14 dark:border-white/12'
                      : ''
                  } ${idx === 1 ? 'border-l border-t-0 border-[#141413]/14 dark:border-white/12' : ''} ${
                    idx === 3
                      ? 'border-l border-[#141413]/14 sm:pr-12 lg:pr-14 dark:border-white/12'
                      : ''
                  }`}
                >
                  <div
                    className={`font-display text-lg sm:text-xl font-extrabold uppercase tracking-[-0.02em] tabular-nums ${
                      stat.accent === 'amber'
                        ? 'text-[#C9561E] dark:text-[#F47C3C]'
                        : 'text-[#141413] dark:text-[#F4F1EA]'
                    }`}
                  >
                    {stat.value}
                  </div>
                  <div className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#76736B] group-hover:text-[#008A60] dark:text-[#848179] dark:group-hover:text-[#34F5B5]">
                    {stat.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
