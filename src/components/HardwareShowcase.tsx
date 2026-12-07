import { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { playHoverTick, playKeyClick } from '../utils/sound';

type GlyphArtworkId = 'blueprint' | 'boot-matrix' | 'identity-lockup' | 'companions';

interface ConceptItem {
  id: GlyphArtworkId;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  spanClass: string;
}

const CONCEPTS: ConceptItem[] = [
  {
    id: 'blueprint',
    index: '01.',
    title: 'Three-View Industrial Blueprint',
    subtitle: '11° Tilted Bezel · Dual-Side Vents · Rear I/O Bay',
    description:
      'Complete orthographic chassis schematic showing the backward-leaning front bezel, sculpted chin overhang, five lower ventilation louvers on both flanks, and recessed rear switch and power port.',
    spanClass: 'lg:col-span-3',
  },
  {
    id: 'boot-matrix',
    index: '02.',
    title: 'Dynamic Boot Interface',
    subtitle: 'CRT Scanline Aperture · Segmented LCD Progress',
    description:
      'A tactile monochrome grid display that drives the vintage-TV zoom portal before handing control seamlessly to the live spatial workspace.',
    spanClass: 'lg:col-span-2',
  },
  {
    id: 'identity-lockup',
    index: '03.',
    title: 'Identity Hardware Unit',
    subtitle: 'RMDHN Pixel Lockup · Modular Side Vents',
    description:
      'Compact architectural proportions featuring precision micro-perforated side vents and crisp dot-matrix lettering across an anti-glare CRT glass face.',
    spanClass: 'lg:col-span-1',
  },
  {
    id: 'companions',
    index: '04.',
    title: 'Expressive Companion Studies',
    subtitle: 'Pointer-Tracking Eyes · Tactile Caret Switch',
    description:
      'Three form-factor explorations pairing industrial geometry with playful digital personality—from isometric display cubes to cursor-following pixel eyes anchored by the signature black ^ switch.',
    spanClass: 'lg:col-span-3',
  },
];

/** Pads or slices a line to exact column width so every ASCII border stays razor-aligned. */
function fitLine(text: string, width: number): string {
  if (text.length >= width) return text.slice(0, width);
  return text + ' '.repeat(width - text.length);
}

function renderGlyphFrame(id: GlyphArtworkId, tick: number): { lines: string[]; maxCols: number } {
  const pulse = Math.floor(tick / 4);
  const scanRow = tick % 6;

  if (id === 'blueprint') {
    const h1 = pulse % 2 === 0 ? '  ## ##  ' : '  == ==  ';
    const h2 = pulse % 2 === 0 ? ' ####### ' : ' ======= ';
    const h3 = pulse % 2 === 0 ? '  #####  ' : '  =====  ';
    const h4 = pulse % 2 === 0 ? '   ###   ' : '   ===   ';
    const s = (row: number) => (row === scanRow ? '-' : '.');

    const lines = [
      'FRONT 3/4 VIEW           SIDE PROFILE (11 DEG)    REAR I/O BAY',
      '+-------------------+      .---------------.      +-------------------+',
      '| +---------------+ |     /   TILT 11 DEG   \\     | .---------------. |',
      `| |${s(0)}  ${h1}  ${s(0)}| |    /                     \\    | |               | |`,
      `| |${s(1)}  ${h2}  ${s(1)}| |    |   SMOOTH CHASSIS    |    | |   BACK SHELL  | |`,
      `| |${s(2)}  ${h3}  ${s(2)}| |    |                     |    | |   SOFT DOME   | |`,
      `| |${s(3)}  ${h4}  ${s(3)}| |    |  =================  |    | |               | |`,
      '| +---------------+ |    |  =================  |    | |  [PWR]   (O)  | |',
      '| [^]         o === |    |  =================  |    | +---+-------+---+ |',
      '+--+-------------+--+     \\___________________/     | === | [#] o | === |',
      '   +-------------+            +-----------+         +-------------------+',
    ];
    return { lines, maxCols: Math.max(...lines.map((l) => l.length)) };
  }

  if (id === 'boot-matrix') {
    const innerWidth = 36;
    const barSlots = 22;
    const fill = tick % (barSlots + 1);
    const bar = '#'.repeat(fill) + '.'.repeat(barSlots - fill);
    const pct = String(Math.round((fill / barSlots) * 100)).padStart(3, '0');

    const waveTop = Array.from({ length: innerWidth - 4 }, (_, i) => {
      const v = Math.sin(i * 0.42 + tick * 0.35);
      return v > 0.55 ? '^' : v > 0 ? '+' : '.';
    }).join('');
    const waveBot = waveTop.split('').reverse().join('');

    const boxRow = (content: string) => `| ${fitLine(content, innerWidth - 2)} |`;
    const border = `+${'-'.repeat(innerWidth)}+`;

    const lines = [
      border,
      boxRow(` ${waveTop} `),
      boxRow(''),
      boxRow(`    L O A D I N G . . .  ${pct}%`),
      boxRow(`    [${bar}]`),
      boxRow(''),
      boxRow(' CRT APERTURE  ::  PORTAL READY'),
      boxRow(` ${waveBot} `),
      border,
    ];
    return { lines, maxCols: border.length };
  }

  if (id === 'identity-lockup') {
    const caret = pulse % 2 === 0 ? '[^]' : '[A]';
    const innerWidth = 28;
    const border = `+${'-'.repeat(innerWidth)}+`;
    const boxRow = (content: string) => `| ${fitLine(content, innerWidth - 2)} |`;

    const lines = [
      border,
      boxRow('###  #   # ###  # # #  #'),
      boxRow('#  # ## ## #  # # # ## #'),
      boxRow('###  # # # #  # ### # ##'),
      boxRow('#  # #   # ###  # # #  #'),
      boxRow('--------------------------'),
      boxRow(`${caret}  UNIT 01  ::  o ===`),
      border,
    ];
    return { lines, maxCols: border.length };
  }

  // Expressive Companions Trio — pure strict 1-cell ASCII characters
  const blink = tick % 18 === 0;
  const eyeTop = blink ? ' ---  --- ' : ' ###  ### ';
  const eyeMid = blink ? '          ' : ' ###  ### ';
  const smile = pulse % 2 === 0 ? '\\____/' : '\\====/';

  const lines = [
    '  CUBE COMPANION         CRT EYES UNIT           ISOMETRIC NODE',
    '  .------------.       +---------------+          .----------.',
    ' /              \\      | +-----------+ |        / +----------+ \\',
    `|   (o)    (o)   |     | | ${eyeTop}| |       |  |${eyeTop}|  |`,
    `|     ${smile}     | [^] | | ${eyeMid}| |       |  |${eyeMid}| [^]`,
    '|                |     | +-----------+ |       |  +----------+  |',
    ' \\______________/      | [^]     o === |        \\              /',
    '   +---....---+        +--+---------+--+          +----------+',
  ];
  return { lines, maxCols: Math.max(...lines.map((l) => l.length)) };
}

interface GlyphPlateCanvasProps {
  id: GlyphArtworkId;
  useAmber: boolean;
  expanded?: boolean;
}

function GlyphPlateCanvas({ id, useAmber, expanded = false }: GlyphPlateCanvasProps) {
  const [tick, setTick] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let rafId = 0;
    const updateWidth = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setContainerWidth(el.clientWidth);
      });
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const interval = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, 180);
    return () => window.clearInterval(interval);
  }, []);

  const { lines, maxCols } = useMemo(() => renderGlyphFrame(id, tick), [id, tick]);

  // Compute responsive font size so the full ASCII diagram ALWAYS fits cleanly inside its card
  const fontSizePx = useMemo(() => {
    const maxPx = expanded ? 13 : 11.5;
    const minPx = 5.5;
    if (containerWidth <= 0) return expanded ? 11 : 9.5;
    const usable = Math.max(120, containerWidth - 32);
    const computed = usable / (maxCols * 0.625);
    return Math.max(minPx, Math.min(maxPx, Number(computed.toFixed(2))));
  }, [containerWidth, expanded, maxCols]);

  return (
    <div
      ref={containerRef}
      className={`lcd-grid-bg flex w-full items-center justify-center overflow-hidden rounded-[14px] border border-[#141413]/10 bg-[#E7EAE6] px-4 py-5 shadow-[inset_0_2px_12px_rgba(20,20,19,0.08)] dark:border-white/10 dark:bg-[#0B1010] dark:shadow-[inset_0_2px_18px_rgba(0,0,0,0.72)] ${
        expanded ? 'min-h-[280px] sm:min-h-[340px]' : 'h-56 sm:h-64'
      }`}
    >
      <pre
        aria-label={`Live procedural ASCII glyph diagram for ${id}`}
        style={{ fontSize: `${fontSizePx}px` }}
        className={`select-none whitespace-pre font-mono leading-[1.35] transition-transform duration-300 ease-out group-hover:scale-[1.015] ${
          useAmber
            ? 'text-[#9C3F14] dark:text-[#F59E56]'
            : 'text-[#0E5C43] dark:text-[#34F5B5]'
        }`}
      >
        {lines.join('\n')}
      </pre>
    </div>
  );
}

interface HardwareShowcaseProps {
  soundEnabled: boolean;
}

export function HardwareShowcase({ soundEnabled }: HardwareShowcaseProps) {
  const [selected, setSelected] = useState<ConceptItem | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSelected(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const closeModal = () => {
    setSelected(null);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {CONCEPTS.map((item, idx) => {
          const useAmberHover = idx % 2 === 1;
          return (
            <ScrollReveal
              key={item.id}
              delayMs={idx * 100}
              className={`flex ${item.spanClass}`}
            >
              <button
                type="button"
                onClick={(e) => {
                  triggerRef.current = e.currentTarget;
                  playKeyClick(soundEnabled);
                  setSelected(item);
                }}
                onMouseEnter={() => playHoverTick(soundEnabled)}
                className={`frosted-panel frosted-panel-interactive subtle-neon-ring ${
                  useAmberHover ? 'frosted-amber-hover' : ''
                } group flex w-full cursor-pointer flex-col overflow-hidden rounded-[24px] p-5 text-start sm:p-6`}
              >
                <div className="relative w-full">
                  <GlyphPlateCanvas id={item.id} useAmber={useAmberHover} />

                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#141413]/10 bg-[#F4F1EA]/90 text-[#141413] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 dark:border-white/15 dark:bg-[#14161A]/90 dark:text-[#F4F1EA]"
                  >
                    <Maximize2 className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                </div>

                <div className="mt-5 flex flex-1 flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#76736B] dark:text-[#9A9891]">
                      {item.subtitle}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                      <span
                        className={`mr-2 font-mono text-sm font-medium tabular-nums ${
                          useAmberHover
                            ? 'text-[#C9561E] dark:text-[#F47C3C]'
                            : 'text-[#008A60] dark:text-[#34F5B5]'
                        }`}
                      >
                        {item.index}
                      </span>
                      {item.title}
                    </h3>
                    <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </button>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Inspection Lightbox Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-[#141413]/65 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="frosted-panel relative w-full max-w-4xl overflow-hidden rounded-[26px] bg-[#F4F1EA]/95 p-5 shadow-2xl dark:bg-[#101317]/95 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#76736B] dark:text-[#9A9891]">
                  {selected.subtitle}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                  {selected.index} {selected.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  closeModal();
                }}
                aria-label="Close schematic preview"
                className="press-scale subtle-neon-ring inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#141413]/12 bg-[#ECE7DC] text-[#141413] hover:bg-[#E2DCD0] dark:border-white/12 dark:bg-[#1C1F26] dark:text-[#F4F1EA] dark:hover:bg-[#262A33] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="mt-5">
              <GlyphPlateCanvas
                id={selected.id}
                useAmber={selected.id === 'boot-matrix' || selected.id === 'companions'}
                expanded
              />
            </div>

            <p className="mt-4 max-w-[70ch] text-sm leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
              {selected.description}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
