import { ReactNode } from 'react';

export interface GeometricGlyphSpec {
  id: string;
  code: string;
  name: string;
  tag: string;
  renderSvg: (className?: string) => ReactNode;
}

// 12 Swiss-Futuristic Geometric Negative-Space Symbols inspired by optical monochrome mark systems
export const NEGATIVE_SPACE_GLYPHS: GeometricGlyphSpec[] = [
  {
    id: 'kinetic-louvers',
    code: 'G-01',
    name: 'Kinetic Louvers',
    tag: 'SYSTEM · GRID',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
        <path d="M6 6h24v4H6zM6 14h24v4H6zM6 22h24v4H6zM6 30h24v2H6z" />
        <path d="M34 6h4v26h-4zM42 6h4v26h-4zM50 6h4v26h-4zM58 6h2v26h-2z" />
        <path d="M6 34h4v24H6zM14 34h4v24h-4zM22 34h4v24h-4zM30 34h2v24h-2z" />
        <path d="M34 34h26v4H34zM34 42h26v4H34zM34 50h26v4H34zM34 58h26v2H34z" />
      </svg>
    ),
  },
  {
    id: 'optical-aperture',
    code: 'G-02',
    name: 'Optical Aperture',
    tag: 'OPTICS · CORE',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M32 6C17.64 6 6 17.64 6 32s11.64 26 26 26 26-11.64 26-26S46.36 6 32 6zm0 11l10.5 15L32 47 21.5 32 32 17z"
        />
        <rect x="29" y="29" width="6" height="6" />
      </svg>
    ),
  },
  {
    id: 'negative-diamond',
    code: 'G-03',
    name: 'Negative Diamond',
    tag: 'SPACE · VOID',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M8 8h48v48H8V8zm24 6L14 32l18 18 18-18-18-18z"
        />
        <polygon points="32,23 41,32 32,41 23,32" />
      </svg>
    ),
  },
  {
    id: 'concentric-arc',
    code: 'G-04',
    name: 'Concentric Arc',
    tag: 'WAVE · SIGNAL',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true" className={className}>
        <circle cx="32" cy="32" r="24" />
        <circle cx="36" cy="32" r="17" />
        <circle cx="40" cy="32" r="10" />
        <circle cx="44" cy="32" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'split-portal',
    code: 'G-05',
    name: 'Split Portal',
    tag: 'VECTOR · FLOW',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
        <path d="M8 10h18v18H8zM38 36h18v18H38z" />
        <path d="M32 10h24v12H44v10H32V10zM8 32h12v10h12v12H8V32z" />
      </svg>
    ),
  },
  {
    id: 'star-cutout',
    code: 'G-06',
    name: 'Star Cutout',
    tag: 'BEACON · NORTH',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M10 10h44v44H10V10zm22 3c0 11.5-7.5 19-19 19 11.5 0 19 7.5 19 19 0-11.5 7.5-19 19-19-11.5 0-19-7.5-19-19z"
        />
      </svg>
    ),
  },
  {
    id: 'radial-burst',
    code: 'G-07',
    name: 'Radial Burst',
    tag: 'PULSE · AUDIO',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x="29.5"
            y="6"
            width="5"
            height="17"
            rx="1"
            transform={`rotate(${i * 30} 32 32)`}
          />
        ))}
      </svg>
    ),
  },
  {
    id: 'meridian-sphere',
    code: 'G-08',
    name: 'Meridian Sphere',
    tag: 'SPATIAL · 3D',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true" className={className}>
        <circle cx="32" cy="32" r="24" />
        <ellipse cx="32" cy="32" rx="13" ry="24" />
        <line x1="8" y1="32" x2="56" y2="32" />
        <line x1="12" y1="20" x2="52" y2="20" />
        <line x1="12" y1="44" x2="52" y2="44" />
      </svg>
    ),
  },
  {
    id: 'rmdhn-monolith',
    code: 'G-09',
    name: 'RMDHN Caret',
    tag: 'IDENTITY · MARK',
    renderSvg: (className = 'h-12 w-12') => (
      <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M8 8h48v48H8V8zm24 10L15 44h10l7-11 7 11h10L32 18z"
        />
      </svg>
    ),
  },
];

// Pixel Dot-Matrix Display Numeral Renderer (Inspired by bold `$500M+` display typography)
const PIXEL_FONT_5X7: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['01110', '10001', '00001', '00110', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
};

export function PixelDisplayMetric({
  text,
  pixelSize = 6,
  className = '',
}: {
  text: string;
  pixelSize?: number;
  className?: string;
}) {
  const chars = text.toUpperCase().split('');
  const gap = Math.max(1, Math.round(pixelSize * 0.16));
  const charGap = pixelSize * 1.1;

  let cursorX = 0;
  const rects: Array<{ x: number; y: number; key: string }> = [];

  chars.forEach((ch, ci) => {
    const bmp = PIXEL_FONT_5X7[ch] ?? PIXEL_FONT_5X7[' '];
    const cols = bmp[0].length;
    for (let r = 0; r < bmp.length; r++) {
      for (let c = 0; c < cols; c++) {
        if (bmp[r][c] === '1') {
          rects.push({
            x: cursorX + c * (pixelSize + gap),
            y: r * (pixelSize + gap),
            key: `${ci}-${r}-${c}`,
          });
        }
      }
    }
    cursorX += cols * (pixelSize + gap) + charGap;
  });

  const totalWidth = Math.max(10, cursorX - charGap);
  const totalHeight = 7 * (pixelSize + gap) - gap;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      width={totalWidth}
      height={totalHeight}
      role="img"
      aria-label={text}
      className={`max-w-full h-auto ${className}`}
      fill="currentColor"
    >
      {rects.map((rect) => (
        <rect
          key={rect.key}
          x={rect.x}
          y={rect.y}
          width={pixelSize}
          height={pixelSize}
          rx={0.4}
        />
      ))}
    </svg>
  );
}

/**
 * Off-Canvas Futuristic Wireframe Geodesic Orb & Architectural Line Bleed
 * Deliberately extends beyond viewport margins to evoke spatial poster depth
 */
export function OffCanvasWireframeOrb({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 420 420"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle cx="210" cy="210" r="196" strokeWidth="0.9" />
      <circle cx="210" cy="210" r="154" strokeWidth="0.7" strokeDasharray="4 5" />
      <circle cx="210" cy="210" r="110" strokeWidth="0.65" />
      {/* Latitude & Longitude Ellipses */}
      <ellipse cx="210" cy="210" rx="196" ry="52" strokeWidth="0.75" />
      <ellipse cx="210" cy="210" rx="196" ry="118" strokeWidth="0.75" />
      <ellipse cx="210" cy="210" rx="196" ry="168" strokeWidth="0.65" />
      <ellipse cx="210" cy="210" rx="52" ry="196" strokeWidth="0.75" />
      <ellipse cx="210" cy="210" rx="118" ry="196" strokeWidth="0.75" />
      <ellipse cx="210" cy="210" rx="168" ry="196" strokeWidth="0.65" />
      {/* Precision Diagonal Axis & Registration Square */}
      <line x1="14" y1="210" x2="406" y2="210" strokeWidth="0.8" />
      <line x1="210" y1="14" x2="210" y2="406" strokeWidth="0.8" />
      <rect x="206" y="206" width="8" height="8" fill="currentColor" />
    </svg>
  );
}

/**
 * Diagonal 45-degree technical callout leader line with square anchor node
 * Directly inspired by editorial poster callouts
 */
export function TechnicalLeaderCallout({
  label,
  sublabel,
  direction = 'right',
  className = '',
}: {
  label: string;
  sublabel: string;
  direction?: 'left' | 'right';
  className?: string;
}) {
  return (
    <div
      className={`pointer-events-none inline-flex items-start gap-2.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
        direction === 'left' ? 'flex-row-reverse text-right' : 'flex-row text-left'
      } ${className}`}
    >
      <svg
        viewBox="0 0 46 34"
        fill="none"
        aria-hidden="true"
        className={`mt-1 h-7 w-10 shrink-0 ${direction === 'left' ? '-scale-x-100' : ''}`}
      >
        <line x1="4" y1="30" x2="32" y2="4" stroke="currentColor" strokeWidth="1" />
        <line x1="32" y1="4" x2="44" y2="4" stroke="currentColor" strokeWidth="1" />
        <rect x="1" y="27" width="6" height="6" fill="currentColor" />
      </svg>
      <div className="leading-tight">
        <div className="font-bold">{label}</div>
        <div className="mt-0.5 opacity-65">{sublabel}</div>
      </div>
    </div>
  );
}
