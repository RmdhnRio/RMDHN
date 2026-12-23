import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Locale } from '../i18n/translations';
import { V2_GRAIN_PALETTES, V2PaletteId } from '../data/v2Atmospheres';
import { GLYPH_CATALOG, LedLevel } from '../utils/glyphEngine';
import { NEGATIVE_SPACE_GLYPHS } from './NegativeSpaceGlyphs';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface HeroGlyphMonolithProps {
  locale: Locale;
  soundEnabled: boolean;
  activeNegMarkIdx: number;
  paused?: boolean;
}

function ledCellStyle(level: LedLevel, accentHex: string) {
  if (level === 3) {
    return {
      backgroundColor: '#FAF8F3',
      boxShadow: `0 0 12px ${accentHex}AA`,
      opacity: 1,
    };
  }
  if (level === 2) {
    return {
      backgroundColor: accentHex,
      boxShadow: `0 0 8px ${accentHex}66`,
      opacity: 0.92,
    };
  }
  if (level === 1) {
    return {
      backgroundColor: '#FAF8F3',
      opacity: 0.28,
    };
  }
  return {
    backgroundColor: 'rgba(244,241,234,0.08)',
    opacity: 1,
  };
}

/**
 * Isolated Memoized Hero V2 Glyph Monolith.
 * Owns its own 5x5 LED cadence timer and pauses automatically via IntersectionObserver
 * when scrolled off-screen so root <App /> never re-renders on every LED tick.
 */
export const HeroGlyphMonolith = memo(function HeroGlyphMonolith({
  locale,
  soundEnabled,
  activeNegMarkIdx,
  paused = false,
}: HeroGlyphMonolithProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [heroPaletteId, setHeroPaletteId] = useState<V2PaletteId>('emerald-obsidian');
  const [grainEnabled, setGrainEnabled] = useState(true);
  const [activeGlyphIdx, setActiveGlyphIdx] = useState(0);
  const [glyphTick, setGlyphTick] = useState(0);
  const [inView, setInView] = useState(true);

  const activeHeroPalette = useMemo(
    () => V2_GRAIN_PALETTES.find((p) => p.id === heroPaletteId) ?? V2_GRAIN_PALETTES[0],
    [heroPaletteId]
  );

  const activeGlyphItem = GLYPH_CATALOG[activeGlyphIdx] ?? GLYPH_CATALOG[0];
  const activeNegMark = NEGATIVE_SPACE_GLYPHS[activeNegMarkIdx] ?? NEGATIVE_SPACE_GLYPHS[0];

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin: '80px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !inView) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setGlyphTick((prev) => (prev + 1) % 120);
    }, activeGlyphItem.cadenceMs);
    return () => window.clearInterval(timer);
  }, [paused, inView, activeGlyphItem.cadenceMs]);

  const liveGrid5x5 = useMemo(() => activeGlyphItem.getFrame5x5(glyphTick), [activeGlyphItem, glyphTick]);
  const liveBar7 = useMemo(() => activeGlyphItem.getBar7(glyphTick), [activeGlyphItem, glyphTick]);

  return (
    <div
      ref={containerRef}
      className="contain-paint relative flex h-full min-h-[470px] flex-col justify-between overflow-hidden rounded-none border border-[#141413]/25 p-6 text-[#FAF8F3] sm:p-7 dark:border-white/22"
      style={{ backgroundImage: activeHeroPalette.heroBg }}
    >
      {/* Halftone Dither & Lightweight 1-Octave Grain Layers */}
      {grainEnabled && (
        <>
          <div
            aria-hidden="true"
            className="glyph-dither-overlay pointer-events-none absolute inset-0"
            style={{ opacity: activeHeroPalette.ditherOpacity }}
          />
          <div
            aria-hidden="true"
            className="glyph-analog-grain pointer-events-none absolute inset-0 opacity-40"
          />
        </>
      )}

      {/* Oversized Background Negative-Space Geometric Mark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-10 text-white/[0.11]"
      >
        {activeNegMark.renderSvg('h-64 w-64')}
      </div>

      {/* Top Plate Telemetry & Grain Switch */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/20 pb-3.5 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-none"
            style={{
              backgroundColor: activeGlyphItem.redLatch ? '#E52521' : activeHeroPalette.accentHex,
            }}
          />
          <span>
            GLYPH · {activeGlyphItem.code} · {activeGlyphItem.name[locale]}
          </span>
        </span>
        <button
          type="button"
          onClick={() => {
            playHoverTick(soundEnabled);
            setGrainEnabled((prev) => !prev);
          }}
          className="press-scale border border-white/30 bg-black/35 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-[#08090B] cursor-pointer"
        >
          GRAIN: {grainEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Center Interactive Live 5×5 Mini-LED Matrix + 7-Segment Glyph Bar */}
      <div className="relative z-10 my-6 flex items-center justify-between gap-5">
        <button
          type="button"
          data-cursor="large"
          onClick={() => {
            playKeyClick(soundEnabled);
            setActiveGlyphIdx((prev) => (prev + 1) % GLYPH_CATALOG.length);
          }}
          aria-label="Cycle live 5x5 glyph matrix pattern"
          className="press-scale group relative border border-white/25 bg-[#08090B]/84 p-5 transition-colors hover:border-white cursor-pointer"
        >
          <div className="grid grid-cols-5 gap-2">
            {liveGrid5x5.flatMap((row, rIdx) =>
              row.map((lvl, cIdx) => (
                <span
                  key={`${rIdx}-${cIdx}`}
                  className="block h-5 w-5 rounded-none sm:h-6 sm:w-6"
                  style={ledCellStyle(lvl, activeHeroPalette.accentHex)}
                />
              ))
            )}
          </div>
          <div className="mt-3.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/70 group-hover:text-white">
            <span>CLICK TO CYCLE</span>
            <span className="tabular-nums">
              {String(activeGlyphIdx + 1).padStart(2, '0')}/
              {String(GLYPH_CATALOG.length).padStart(2, '0')}
            </span>
          </div>
        </button>

        {/* Vertical 7-Segment Glyph Bar + Essential Red Cue */}
        <div className="flex flex-col items-center gap-2 border border-white/25 bg-[#08090B]/80 px-3 py-4">
          {liveBar7.map((lvl, idx) => (
            <span
              key={idx}
              className="block h-2.5 w-6 rounded-none"
              style={ledCellStyle(lvl, activeHeroPalette.accentHex)}
            />
          ))}
          <span
            className="mt-1.5 block h-2.5 w-2.5 rounded-none"
            style={{
              backgroundColor: '#E52521',
              boxShadow: '0 0 10px rgba(229,37,33,0.85)',
            }}
          />
        </div>
      </div>

      {/* Bottom Switchable Atmosphere Palette Strip */}
      <div className="relative z-10 border-t border-white/20 pt-3.5">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-white/75">
          <span>ATMOSPHERE · {activeHeroPalette.label}</span>
          <span>{activeNegMark.code}</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {V2_GRAIN_PALETTES.map((pal) => {
            const selected = pal.id === heroPaletteId;
            return (
              <button
                key={pal.id}
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  setHeroPaletteId(pal.id);
                }}
                aria-pressed={selected}
                title={pal.label}
                className={`press-scale flex items-center justify-center gap-1.5 border py-1.5 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                  selected
                    ? 'border-white bg-white text-[#08090B]'
                    : 'border-white/25 bg-black/40 text-white/85 hover:border-white hover:bg-black/65'
                }`}
              >
                <span className="h-2 w-2 rounded-none" style={{ backgroundColor: pal.accentHex }} />
                <span>{pal.code}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});
