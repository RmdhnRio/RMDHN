import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  ListChecks,
  MessageSquareQuote,
  PlayCircle,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { Locale } from '../i18n/translations';
import {
  FIGMA_TIMELINE_BOARD_URL,
  JAPANESE_ROADMAP_STATS,
  JAPANESE_TIMELINE_MILESTONES,
  JapaneseMilestone,
} from '../data/japaneseTimelineData';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface JapaneseTimelineFullscreenProps {
  locale: Locale;
  soundEnabled: boolean;
  onExit: () => void;
}

type CardLaneTab = 'tasks' | 'stepsAndStrategies' | 'results';
type DrawerTab = 'swimlanes' | 'links' | 'archive';

interface GalaxyStar {
  x: number;
  y: number;
  depth: number;
  size: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  tint: 'white' | 'emerald' | 'amber';
}

// Authentic Sagittarius ("Teapot" + Bow) asterism normalized inside the dedicated unobstructed Upper Sky Band
const SAGITTARIUS_STARS: Array<{ name: string; x: number; y: number; mag: number }> = [
  { name: 'Alnasl', x: 0.08, y: 0.60, mag: 1.05 },        // 0: Spout tip (γ2 Sgr)
  { name: 'Kaus Media', x: 0.27, y: 0.46, mag: 1.15 },    // 1: Bow center (δ Sgr)
  { name: 'Kaus Australis', x: 0.31, y: 0.84, mag: 1.45 }, // 2: Brightest bow base (ε Sgr)
  { name: 'Kaus Borealis', x: 0.44, y: 0.17, mag: 1.25 },  // 3: Lid apex (λ Sgr)
  { name: 'Phi Sgr', x: 0.55, y: 0.45, mag: 1.0 },         // 4: Upper body (φ Sgr)
  { name: 'Ascella', x: 0.61, y: 0.77, mag: 1.2 },         // 5: Lower body (ζ Sgr)
  { name: 'Nunki', x: 0.79, y: 0.36, mag: 1.4 },           // 6: Upper handle (σ Sgr)
  { name: 'Tau Sgr', x: 0.87, y: 0.64, mag: 1.0 },         // 7: Lower handle (τ Sgr)
  { name: 'Polis', x: 0.24, y: 0.12, mag: 0.92 },          // 8: Upper bow crown (μ Sgr)
];

// Ordered segments so the reveal animation traces Sagittarius sequentially node-to-node
const SAGITTARIUS_EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 0],
  [1, 3],
  [3, 8],
  [3, 4],
  [1, 4],
  [4, 5],
  [2, 5],
  [4, 6],
  [6, 7],
  [7, 5],
];

function createGalaxyDust(count: number): GalaxyStar[] {
  const stars: GalaxyStar[] = [];
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 419.2 + 97.1) * 43758.5453;
    const r3 = s3 - Math.floor(s3);

    const depth =
      i < count * 0.56 ? 0.18 + r3 * 0.25 : i < count * 0.86 ? 0.48 + r3 * 0.3 : 0.82 + r3 * 0.18;
    const tint: GalaxyStar['tint'] =
      r3 > 0.85 ? 'emerald' : r3 > 0.71 ? 'amber' : 'white';

    stars.push({
      x: r1,
      y: r2,
      depth,
      size: depth < 0.45 ? 0.9 + r1 * 0.7 : depth < 0.8 ? 1.3 + r2 * 0.9 : 1.7 + r1 * 1.0,
      alpha: depth < 0.45 ? 0.22 + r2 * 0.3 : depth < 0.8 ? 0.26 + r1 * 0.28 : 0.3 + r2 * 0.26,
      twinklePhase: r1 * Math.PI * 2,
      twinkleSpeed: 0.012 + r2 * 0.018,
      vx: -0.000042 * depth,
      vy: (r2 - 0.5) * 0.000022 * depth,
      tint,
    });
  }
  return stars;
}

function createCosmicBackdrop(): HTMLCanvasElement {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return c;

  // Slightly dark obsidian night-sky base harmonized with V2 primary aesthetic
  const base = g.createLinearGradient(0, 0, 0, size);
  base.addColorStop(0, '#05080F');
  base.addColorStop(0.36, '#080C14');
  base.addColorStop(1, '#07090F');
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);

  // Subtle upper-sky Emerald nebula mist
  const emerald = g.createRadialGradient(
    size * 0.72,
    size * 0.18,
    0,
    size * 0.72,
    size * 0.18,
    size * 0.38
  );
  emerald.addColorStop(0, 'rgba(52, 245, 181, 0.075)');
  emerald.addColorStop(1, 'rgba(52, 245, 181, 0)');
  g.fillStyle = emerald;
  g.fillRect(0, 0, size, size);

  // Subtle lower-left Amber ambient glow
  const amber = g.createRadialGradient(
    size * 0.18,
    size * 0.68,
    0,
    size * 0.18,
    size * 0.68,
    size * 0.42
  );
  amber.addColorStop(0, 'rgba(244, 124, 60, 0.06)');
  amber.addColorStop(1, 'rgba(244, 124, 60, 0)');
  g.fillStyle = amber;
  g.fillRect(0, 0, size, size);

  return c;
}

interface SagittariusSkyClusterProps {
  found: boolean;
  showBanner: boolean;
  constellationSub: string;
  replayLabel: string;
  hiddenSkyHint: string;
  playCount: number;
  onTrigger: () => void;
  onCloseBanner: () => void;
}

function SagittariusSkyCluster({
  found,
  showBanner,
  constellationSub,
  replayLabel,
  hiddenSkyHint,
  playCount,
  onTrigger,
  onCloseBanner,
}: SagittariusSkyClusterProps) {
  const [hovered, setHovered] = useState(false);
  const [drawProgress, setDrawProgress] = useState(0);

  // Run lightweight 2.0s sequential node-to-node animation ONLY when triggered (0% CPU at rest!)
  useEffect(() => {
    if (playCount === 0) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setDrawProgress(1);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const totalMs = 2050;
    setDrawProgress(0);

    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / totalMs));
      setDrawProgress(t);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playCount]);

  // Compact delicate constellation dimensions (168 x 92)
  const W = 168;
  const H = 92;
  const padX = 14;
  const padY = 12;
  const innerW = W - padX * 2;
  const innerH = H - padY * 2;

  const pts = SAGITTARIUS_STARS.map((st) => ({
    x: padX + st.x * innerW,
    y: padY + st.y * innerH,
    name: st.name,
    mag: st.mag,
  }));

  const isActive = playCount > 0;
  const segCount = SAGITTARIUS_EDGES.length;
  const scaled = drawProgress * segCount;

  return (
    <div className="pointer-events-auto absolute bottom-[calc(100%+44px)] left-1/2 z-20 -translate-x-1/2">
      <div className="relative flex items-center">
        <button
          type="button"
          onClick={onTrigger}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label={hiddenSkyHint}
          title={found ? 'Sagittarius ♐ — Click to replay' : undefined}
          className="group relative block h-[92px] w-[168px] cursor-pointer bg-transparent focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#34F5B5]/70"
        >
          <span className="sr-only">{hiddenSkyHint}</span>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Soft compact celestial glow strictly around the Sagittarius asterism */}
            <circle
              cx={W * 0.48}
              cy={H * 0.5}
              r={46}
              fill="#34F5B5"
              opacity={isActive ? 0.08 + drawProgress * 0.04 : hovered ? 0.085 : 0.035}
            />

            {/* Faint dashed hover whisper teasing the constellation before clicking */}
            {hovered && !isActive &&
              SAGITTARIUS_EDGES.map(([aIdx, bIdx], eIdx) => (
                <line
                  key={`hint-${eIdx}`}
                  x1={pts[aIdx].x}
                  y1={pts[aIdx].y}
                  x2={pts[bIdx].x}
                  y2={pts[bIdx].y}
                  stroke="#34F5B5"
                  strokeOpacity={0.28}
                  strokeWidth={0.85}
                  strokeDasharray="2 3.5"
                />
              ))}

            {/* Sequential animated node-to-node constellation lines on click */}
            {isActive &&
              drawProgress > 0 &&
              SAGITTARIUS_EDGES.map(([aIdx, bIdx], eIdx) => {
                const segT = Math.max(0, Math.min(1, scaled - eIdx));
                if (segT <= 0) return null;
                const pA = pts[aIdx];
                const pB = pts[bIdx];
                const curX = pA.x + (pB.x - pA.x) * segT;
                const curY = pA.y + (pB.y - pA.y) * segT;
                return (
                  <g key={`edge-${eIdx}`}>
                    <line
                      x1={pA.x}
                      y1={pA.y}
                      x2={curX}
                      y2={curY}
                      stroke="#34F5B5"
                      strokeOpacity={0.28}
                      strokeWidth={2.4}
                      strokeLinecap="round"
                    />
                    <line
                      x1={pA.x}
                      y1={pA.y}
                      x2={curX}
                      y2={curY}
                      stroke="#D8FFF1"
                      strokeOpacity={0.92}
                      strokeWidth={0.95}
                      strokeLinecap="round"
                    />
                    {segT > 0.02 && segT < 0.98 && (
                      <circle cx={curX} cy={curY} r={1.8} fill="#FFFFFF" />
                    )}
                  </g>
                );
              })}

            {/* Delicate compact Sagittarius star nodes */}
            {pts.map((pt, i) => {
              const starOrder = i / Math.max(1, pts.length - 1);
              const lit = isActive
                ? Math.max(0, Math.min(1, (drawProgress - starOrder * 0.62) / 0.28))
                : 0;
              const baseR = (1.15 + pt.mag * 0.72) * (hovered ? 1.14 : 1) * (1 + lit * 0.2);
              const haloColor =
                lit > 0.2 ? '#34F5B5' : i === 2 || i === 6 ? '#F47C3C' : '#F4F1EA';

              return (
                <g key={pt.name}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={baseR * 2.8}
                    fill={haloColor}
                    opacity={isActive ? 0.26 + lit * 0.3 : hovered ? 0.36 : 0.22}
                  />
                  {(pt.mag >= 1.2 || isActive || hovered) && (
                    <g
                      stroke={lit > 0.3 ? '#8FFFD8' : '#F4F1EA'}
                      strokeWidth={0.7}
                      opacity={isActive ? 0.6 : hovered ? 0.5 : 0.32}
                    >
                      <line
                        x1={pt.x - baseR * 2.9}
                        y1={pt.y}
                        x2={pt.x + baseR * 2.9}
                        y2={pt.y}
                      />
                      <line
                        x1={pt.x}
                        y1={pt.y - baseR * 2.9}
                        x2={pt.x}
                        y2={pt.y + baseR * 2.9}
                      />
                    </g>
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={baseR}
                    fill={lit > 0.4 ? '#ECFFF8' : '#FFFFFF'}
                    opacity={isActive ? 0.9 + lit * 0.1 : hovered ? 1 : 0.85}
                  />
                  {lit > 0.06 && lit < 0.98 && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={baseR + lit * 8}
                      fill="none"
                      stroke="#34F5B5"
                      strokeWidth={0.85}
                      opacity={(1 - lit) * 0.8}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Subtle Astronomical Coordinate Tag once revealed */}
          {isActive && drawProgress >= 0.82 && (
            <span className="pointer-events-none absolute -bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#34F5B5]/90">
              SAGITTARIUS // ♐ DEC SKY
            </span>
          )}
        </button>

        {/* Discovery Message — Anchored right beside Sagittarius in December 2025's Sky */}
        {showBanner && (
          <div
            role="status"
            aria-live="polite"
            className="absolute left-[calc(100%+12px)] top-1/2 z-30 w-[250px] -translate-y-1/2 border border-[#34F5B5]/60 bg-[#080E17]/95 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
          >
            <span aria-hidden="true" className="absolute left-0 top-0 h-2 w-2 bg-[#34F5B5]" />
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1 font-mono text-[8.5px] font-bold uppercase tracking-[0.15em] text-[#34F5B5]">
                  <Sparkles className="h-2.5 w-2.5" strokeWidth={1.75} />
                  <span>{constellationSub}</span>
                </div>
                <p className="font-display text-xs font-extrabold tracking-tight text-[#F4F1EA] sm:text-[13px]">
                  You found my constellation
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onTrigger}
                  title={replayLabel}
                  aria-label={replayLabel}
                  className="press-scale inline-flex h-6 w-6 items-center justify-center border border-white/15 text-[#9A9891] transition-colors hover:border-[#34F5B5] hover:text-[#34F5B5] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={onCloseBanner}
                  aria-label="Close constellation message"
                  className="press-scale inline-flex h-6 w-6 items-center justify-center border border-white/15 text-[#9A9891] transition-colors hover:border-white/40 hover:text-[#F4F1EA] cursor-pointer"
                >
                  <X className="h-3 w-3" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const COPY: Record<
  Locale,
  {
    backToNotes: string;
    openFigJam: string;
    openingEyebrow: string;
    openingTitle: string;
    openingBody: string;
    scrollCue: string;
    jumpN4: string;
    jumpN3: string;
    jumpQ1: string;
    inspectMonth: string;
    aiArchiveBtn: string;
    tabTasks: string;
    tabSteps: string;
    tabResults: string;
    drawerSwimlanes: string;
    drawerLinks: string;
    drawerArchive: string;
    closeDrawer: string;
    year2026GateTitle: string;
    year2026GateSub: string;
    endCapEyebrow: string;
    endCapTitle: string;
    endCapBody: string;
    backToStart: string;
    keyboardHint: string;
    constellationSub: string;
    replayConstellation: string;
    hiddenSkyHint: string;
    skyLabel: string;
  }
> = {
  en: {
    backToNotes: 'Back to Notes',
    openFigJam: 'FigJam Board',
    openingEyebrow: '2025 // KITA BIKIN MILESTONES PRIBADI',
    openingTitle: 'Kita Bikin Milestones (Rencana Kita).',
    openingBody:
      '15 personal monthly chapters from zero Kana (Jan 2025) through JLPT N4 (Jul/Aug 2025), JLPT N3 (Dec 2025 / Jan 2026), and Q1 2026 Mensetsu fluency—mapped straight from the FigJam board.',
    scrollCue: 'Scroll down or right to glide across 15 months',
    jumpN4: 'M08 · N4 Passed',
    jumpN3: 'M13 · N3 Passed',
    jumpQ1: 'M15 · Q1 Finish',
    inspectMonth: 'Inspect Chapter',
    aiArchiveBtn: 'Kata Chat GPT',
    tabTasks: 'Tasks',
    tabSteps: 'Steps & Strategy',
    tabResults: 'Results',
    drawerSwimlanes: '4 Swimlanes',
    drawerLinks: 'Checklist & Links',
    drawerArchive: 'Kata Chat GPT',
    closeDrawer: 'Close chapter drawer',
    year2026GateTitle: 'New Milestones · The Big League',
    year2026GateSub: 'DEC 2025 EXAM ───► JAN 2026 JLPT N3 REVEAL',
    endCapEyebrow: 'BEYOND MARCH 2026',
    endCapTitle: 'From Zero Kana to Real Fluency & Confidence.',
    endCapBody:
      '15 consecutive months of honest wins, detours, AI study pipelines, and Japanese career preparation—continuing onward into TOEIC 840 (Apr 2026) and JLPT N2.',
    backToStart: 'Return to M01 Jan 2025',
    keyboardHint: 'Scroll · Drag · ← → Keys · Esc to exit',
    constellationSub: 'SAGITTARIUS ♐ · CONSTELLATION LINKED',
    replayConstellation: 'Replay',
    hiddenSkyHint: 'Click the Sagittarius star cluster in the open sky',
    skyLabel: 'SECTOR SGR // OBSERVE THE SKY',
  },
  id: {
    backToNotes: 'Kembali ke Notes',
    openFigJam: 'Board FigJam',
    openingEyebrow: '2025 // KITA BIKIN MILESTONES PRIBADI',
    openingTitle: 'Kita Bikin Milestones (Rencana Kita).',
    openingBody:
      '15 bab perjalanan pribadi dari nol Kana (Jan 2025), JLPT N4 (Jul/Agu 2025), JLPT N3 (Des 2025 / Jan 2026), hingga kesiapan Mensetsu Q1 2026—langsung dari board FigJam asli.',
    scrollCue: 'Gulir ke bawah atau kanan untuk menelusuri 15 bulan',
    jumpN4: 'M08 · Lulus N4',
    jumpN3: 'M13 · Lulus N3',
    jumpQ1: 'M15 · Akhir Q1',
    inspectMonth: 'Detail Bab',
    aiArchiveBtn: 'Kata Chat GPT',
    tabTasks: 'Tasks',
    tabSteps: 'Steps & Strategi',
    tabResults: 'Results',
    drawerSwimlanes: '4 Swimlane',
    drawerLinks: 'Checklist & Tautan',
    drawerArchive: 'Kata Chat GPT',
    closeDrawer: 'Tutup detail bab',
    year2026GateTitle: 'New Milestones · The Big League',
    year2026GateSub: 'UJIAN DES 2025 ───► HASIL JLPT N3 JAN 2026',
    endCapEyebrow: 'SETELAH MARET 2026',
    endCapTitle: 'Dari Nol Kana Menuju Fluency & Kepercayaan Diri.',
    endCapBody:
      '15 bulan penuh catatan jujur, evaluasi saat keteteran, alur belajar AI + Notion, dan persiapan karier Jepang—berlanjut menuju TOEIC 840 (Apr 2026) dan JLPT N2.',
    backToStart: 'Kembali ke M01 Jan 2025',
    keyboardHint: 'Scroll · Geser · Panah ← → · Esc keluar',
    constellationSub: 'SAGITTARIUS ♐ · RASI BINTANG TERHUBUNG',
    replayConstellation: 'Putar Ulang',
    hiddenSkyHint: 'Klik gugus bintang Sagittarius di langit atas',
    skyLabel: 'SECTOR SGR // AMATI LANGIT ATAS',
  },
  jp: {
    backToNotes: 'ノートへ戻る',
    openFigJam: 'FigJam ボード',
    openingEyebrow: '2025 // KITA BIKIN MILESTONES PRIBADI',
    openingTitle: 'Kita Bikin Milestones（15ヶ月の実録）',
    openingBody:
      '2025年1月の仮名暗記からJLPT N4・N3合格、そして2026年Q1の面接実践力まで—FigJamボードに記録した15ヶ月間のリアルな歩み。',
    scrollCue: '下または右へスクロールして15ヶ月を探索',
    jumpN4: 'M08 · N4合格',
    jumpN3: 'M13 · N3合格',
    jumpQ1: 'M15 · Q1総括',
    inspectMonth: '詳細を開く',
    aiArchiveBtn: 'Kata Chat GPT',
    tabTasks: 'Tasks',
    tabSteps: 'Steps & Strategy',
    tabResults: 'Results',
    drawerSwimlanes: '4レーン詳細',
    drawerLinks: 'チェック＆リンク',
    drawerArchive: 'Kata Chat GPT',
    closeDrawer: '詳細を閉じる',
    year2026GateTitle: 'New Milestones · The Big League',
    year2026GateSub: '2025年12月受験 ───► 2026年1月 JLPT N3合格発表',
    endCapEyebrow: '2026年3月以降',
    endCapTitle: 'ゼロから実戦の流暢さと自信へ。',
    endCapBody:
      '挫折と工夫、AI×Notion学習フロー、そして日本キャリアへの挑戦を刻んだ15ヶ月。TOEIC 840（2026年4月）とJLPT N2へさらに前進。',
    backToStart: 'M01 2025年1月へ戻る',
    keyboardHint: 'スクロール · ドラッグ · ← → キー · Escで終了',
    constellationSub: 'SAGITTARIUS ♐ · いて座コンステレーション',
    replayConstellation: '再生',
    hiddenSkyHint: '夜空のいて座星群をクリック',
    skyLabel: 'SECTOR SGR // 夜空を探索',
  },
};

export function JapaneseTimelineFullscreen({
  locale,
  soundEnabled,
  onExit,
}: JapaneseTimelineFullscreenProps) {
  const c = COPY[locale];
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const warpReadoutRef = useRef<HTMLSpanElement | null>(null);

  // Ref-driven animation telemetry (ZERO React re-renders during 60fps scroll!)
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const scrollStreakRef = useRef(0);
  const lastWheelTsRef = useRef(0);
  const warpStrengthRef = useRef(0);
  const warpDirRef = useRef(1);

  const [activeStationIdx, setActiveStationIdx] = useState(0);
  const [globalLaneTab, setGlobalLaneTab] = useState<CardLaneTab>('results');
  const [cardTabOverrides, setCardTabOverrides] = useState<Record<string, CardLaneTab>>({});
  const [drawerMonth, setDrawerMonth] = useState<JapaneseMilestone | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('swimlanes');

  // Non-fixed Sagittarius Easter Egg state (anchored above M12 December 2025!)
  const [constellationFound, setConstellationFound] = useState(false);
  const [showFoundBanner, setShowFoundBanner] = useState(false);
  const [sagPlayCount, setSagPlayCount] = useState(0);

  const drawerOpenRef = useRef(false);
  useEffect(() => {
    drawerOpenRef.current = drawerMonth !== null;
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (drawerMonth) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [drawerMonth]);

  const openMonthDrawer = useCallback(
    (month: JapaneseMilestone, tab: DrawerTab = 'swimlanes') => {
      playKeyClick(soundEnabled);
      setDrawerMonth(month);
      setDrawerTab(tab);
    },
    [soundEnabled]
  );

  // Trigger or replay Sagittarius constellation line-drawing animation above December 2025
  const triggerSagittariusReveal = useCallback(() => {
    playKeyClick(soundEnabled);
    setSagPlayCount((n) => n + 1);
    setConstellationFound(true);
    setShowFoundBanner(true);
  }, [soundEnabled]);

  const scrollToStation = useCallback(
    (stationId: string) => {
      playHoverTick(soundEnabled);
      const target = document.getElementById(stationId);
      const lenis = lenisRef.current;
      if (target && lenis) {
        lenis.scrollTo(target, { offset: -72, duration: 1.05 });
      } else if (target) {
        target.scrollIntoView({ behavior: 'smooth', inline: 'start' });
      }
    },
    [soundEnabled]
  );

  // Horizontal Lenis Smooth Scroll + Frequent-Scroll Inertial Delay + Keyboard Navigation
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      wrapper,
      content,
      eventsTarget: window,
      orientation: 'horizontal',
      gestureOrientation: 'both',
      smoothWheel: !reducedMotion,
      wheelMultiplier: 0.96,
      touchMultiplier: 1.35,
      lerp: reducedMotion ? 1 : 0.105,
    });
    lenisRef.current = lenis;

    const onWheelPulse = (e: WheelEvent) => {
      if (drawerOpenRef.current) return;
      const now = performance.now();
      const dt = now - lastWheelTsRef.current;
      lastWheelTsRef.current = now;
      if (dt < 260) {
        scrollStreakRef.current = Math.min(1, scrollStreakRef.current + 0.16);
      } else {
        scrollStreakRef.current = Math.min(1, scrollStreakRef.current + 0.05);
      }
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta !== 0) {
        warpDirRef.current = delta > 0 ? 1 : -1;
      }
    };
    window.addEventListener('wheel', onWheelPulse, { passive: true });

    let lastStationReported = 0;
    lenis.on('scroll', (instance: Lenis) => {
      const p = Math.max(0, Math.min(1, instance.progress || 0));
      const v = instance.velocity || 0;
      scrollProgressRef.current = p;
      scrollVelocityRef.current = v;
      if (Math.abs(v) > 0.25) {
        warpDirRef.current = v > 0 ? 1 : -1;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }

      const idx = Math.min(
        JAPANESE_TIMELINE_MILESTONES.length - 1,
        Math.max(0, Math.floor(p * JAPANESE_TIMELINE_MILESTONES.length))
      );
      if (idx !== lastStationReported) {
        lastStationReported = idx;
        setActiveStationIdx(idx);
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (drawerOpenRef.current) {
          playHoverTick(soundEnabled);
          setDrawerMonth(null);
          return;
        }
        playKeyClick(soundEnabled);
        onExit();
        return;
      }
      if (drawerOpenRef.current) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollStreakRef.current = Math.min(1, scrollStreakRef.current + 0.18);
        warpDirRef.current = 1;
        lenis.scrollTo(lenis.scroll + 440, { duration: 0.85 });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollStreakRef.current = Math.min(1, scrollStreakRef.current + 0.18);
        warpDirRef.current = -1;
        lenis.scrollTo(Math.max(0, lenis.scroll - 440), { duration: 0.85 });
      }
    };
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let isVisible = !document.hidden;

    const raf = (time: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const sinceWheel = time - lastWheelTsRef.current;
      if (sinceWheel > 140) {
        scrollStreakRef.current *= 0.94;
        if (scrollStreakRef.current < 0.005) scrollStreakRef.current = 0;
      }

      // Progressive Lenis inertia delay when scrolling becomes frequent/sustained
      if (!reducedMotion) {
        const dynamicLerp = 0.108 - scrollStreakRef.current * 0.048; // 0.108 -> 0.060
        lenis.options.lerp = dynamicLerp;
      }

      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    const onVisChange = () => {
      isVisible = !document.hidden;
      if (isVisible && rafId === 0) {
        rafId = requestAnimationFrame(raf);
      } else if (!isVisible && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheelPulse);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisChange);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [onExit, soundEnabled]);

  // Lightweight 60fps 2D Canvas: Galaxy Dust + Delayed Star Warp + Clearly Visible Sagittarius in Open Upper Sky
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stars = createGalaxyDust(145);
    const bgCache = createCosmicBackdrop();

    let width = window.innerWidth;
    let height = window.innerHeight;
    let disposed = false;
    let rafId = 0;
    let frame = 0;
    let isDocVisible = !document.hidden;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const tick = () => {
      if (disposed || !isDocVisible) {
        rafId = 0;
        return;
      }
      frame += 1;

      const rawSpeed = Math.min(1, Math.abs(scrollVelocityRef.current) / 38);
      const streakGate = Math.max(0, (scrollStreakRef.current - 0.16) / 0.84);
      const targetWarp = reducedMotion ? 0 : Math.min(1, rawSpeed * (0.28 + streakGate * 0.72));
      const warpEase = targetWarp > warpStrengthRef.current ? 0.055 : 0.085;
      warpStrengthRef.current += (targetWarp - warpStrengthRef.current) * warpEase;

      const warp = warpStrengthRef.current;
      const dir = warpDirRef.current;
      const scrollP = scrollProgressRef.current;

      if (frame % 4 === 0 && warpReadoutRef.current) {
        const displayWarp = (1 + warp * 0.85).toFixed(2);
        warpReadoutRef.current.textContent = `${displayWarp}x`;
      }

      // 1. Pre-baked cosmic backdrop
      const bgShift = -scrollP * 32;
      ctx.drawImage(bgCache, bgShift, 0, width + 40, height);

      // Subtle architectural sky horizon divider
      const skyHorizonY = Math.round(Math.max(190, Math.min(270, height * 0.31)));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, skyHorizonY);
      ctx.lineTo(width, skyHorizonY);
      ctx.stroke();

      // 2. Galaxy Dust & Subtle Star Warp Streaks
      const speedShift = reducedMotion ? 0 : scrollVelocityRef.current * 0.00018;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!reducedMotion) {
          s.x = (s.x + s.vx - speedShift * s.depth + 2) % 1;
          s.y = (s.y + s.vy + 1) % 1;
        }

        const sx = s.x * width;
        const sy = s.y * height;
        const twinkle = reducedMotion
          ? 1
          : 0.68 + 0.32 * Math.sin(frame * s.twinkleSpeed + s.twinklePhase);
        const alpha = s.alpha * twinkle * (1 + warp * 0.35);

        ctx.globalAlpha = Math.min(0.95, alpha);
        const color =
          s.tint === 'emerald' ? '#34F5B5' : s.tint === 'amber' ? '#F47C3C' : '#EAE6DD';

        const streakLen = warp * s.depth * 24;
        if (streakLen > 1.8) {
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(0.8, s.size * 0.62);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - dir * streakLen, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.fillRect(sx - s.size * 0.5, sy - s.size * 0.5, s.size, s.size);
        }
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      isDocVisible = !document.hidden;
      if (isDocVisible && rafId === 0) {
        rafId = requestAnimationFrame(tick);
      } else if (!isDocVisible && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      bgCache.width = 0;
      bgCache.height = 0;
    };
  }, []);

  const activeMonth = JAPANESE_TIMELINE_MILESTONES[activeStationIdx] ?? JAPANESE_TIMELINE_MILESTONES[0];

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#06090F] text-[#F4F1EA] select-none">
      {/* Lightweight 60fps Galaxy Dust + Delayed Star Warp + Unobstructed Sagittarius Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      {/* Left Upper-Sky Astronomical Chapter Readout (Stays completely inside the Open Sky Band!) */}
      <div className="pointer-events-none fixed left-4 top-[68px] z-20 hidden max-w-md flex-col gap-1 sm:left-7 md:flex">
        <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#7D8596]">
          <span
            className="h-2 w-2 shrink-0"
            style={{ backgroundColor: activeMonth.themeHex }}
          />
          <span>
            {activeMonth.year} // {activeMonth.yearBanner}
          </span>
        </div>
        <div className="font-display text-xl font-extrabold uppercase tracking-[-0.025em] text-[#F4F1EA] lg:text-2xl">
          {activeMonth.code} — “{activeMonth.milestoneTitle}”
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E95A4]">
          {activeMonth.monthLabel[locale]} · {activeMonth.phaseTag}
        </div>
      </div>

      {/* Top Bold-Square Navigation HUD */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/12 bg-[#06090F]/92">
        <div className="flex h-13 items-center justify-between gap-3 px-4 sm:px-7">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onExit();
              }}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-white/18 bg-[#0C1018] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-colors hover:border-[#34F5B5] hover:text-[#34F5B5] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{c.backToNotes}</span>
            </button>

            <div className="hidden items-center gap-1 border border-white/14 bg-white/14 lg:flex">
              {(['tasks', 'stepsAndStrategies', 'results'] as CardLaneTab[]).map((tab) => {
                const active = globalLaneTab === tab;
                const label =
                  tab === 'tasks' ? c.tabTasks : tab === 'stepsAndStrategies' ? c.tabSteps : c.tabResults;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      playHoverTick(soundEnabled);
                      setGlobalLaneTab(tab);
                      setCardTabOverrides({});
                    }}
                    className={`px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#34F5B5] text-[#06090F]'
                        : 'bg-[#0B0F17] text-[#8B909C] hover:text-[#F4F1EA]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden items-center gap-2 border border-white/12 bg-[#0C1018] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#9A9891] sm:inline-flex">
              <span>WARP</span>
              <span ref={warpReadoutRef} className="font-bold tabular-nums text-[#34F5B5]">
                1.00x
              </span>
            </div>

            <a
              href={FIGMA_TIMELINE_BOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-[#F47C3C]/55 bg-[#F47C3C]/12 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F47C3C] transition-colors hover:bg-[#F47C3C] hover:text-[#06090F] whitespace-nowrap"
            >
              <span>{c.openFigJam}</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>
          </div>
        </div>

        {/* Horizontal Progress Hairline */}
        <div className="h-[2px] w-full bg-white/8">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#34F5B5] via-[#2AD8A5] to-[#F47C3C] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      {/* Full Chapter & "Kata Chat GPT" Archive Slide-Over Drawer */}
      {drawerMonth && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="chapter-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-[#04060A]/76 backdrop-blur-sm"
          onClick={() => setDrawerMonth(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-white/18 bg-[#090D15] text-[#F4F1EA] shadow-[-24px_0_64px_rgba(0,0,0,0.75)] select-text"
          >
            {/* Top Color Signature Bar */}
            <div className="h-1.5 w-full" style={{ backgroundColor: drawerMonth.themeHex }} />

            <div className="flex items-start justify-between gap-4 border-b border-white/14 px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em]">
                  <span style={{ color: drawerMonth.themeHex }}>{drawerMonth.code}</span>
                  <span className="text-white/25">//</span>
                  <span className="text-[#9A9891]">{drawerMonth.monthLabel[locale]}</span>
                  <span className="text-white/25">·</span>
                  <span className="text-[#34F5B5]">{drawerMonth.phaseTag}</span>
                </div>
                <h2
                  id="chapter-drawer-title"
                  className="mt-2 font-display text-2xl font-extrabold uppercase leading-tight tracking-[-0.025em] text-[#F4F1EA]"
                >
                  “{drawerMonth.milestoneTitle}”
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  playHoverTick(soundEnabled);
                  setDrawerMonth(null);
                }}
                aria-label={c.closeDrawer}
                className="press-scale inline-flex h-8 w-8 shrink-0 items-center justify-center border border-white/18 text-[#9A9891] transition-colors hover:border-[#34F5B5] hover:text-[#34F5B5] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Drawer Mode Tabs */}
            <div className="flex border-b border-white/12 bg-[#070A10] px-6 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em]">
              <button
                type="button"
                onClick={() => {
                  playHoverTick(soundEnabled);
                  setDrawerTab('swimlanes');
                }}
                className={`border-b-2 px-3 py-3 transition-colors cursor-pointer ${
                  drawerTab === 'swimlanes'
                    ? 'border-[#34F5B5] text-[#34F5B5]'
                    : 'border-transparent text-[#848A96] hover:text-[#F4F1EA]'
                }`}
              >
                {c.drawerSwimlanes}
              </button>
              {(drawerMonth.checklist || drawerMonth.links) && (
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setDrawerTab('links');
                  }}
                  className={`border-b-2 px-3 py-3 transition-colors cursor-pointer ${
                    drawerTab === 'links'
                      ? 'border-[#34F5B5] text-[#34F5B5]'
                      : 'border-transparent text-[#848A96] hover:text-[#F4F1EA]'
                  }`}
                >
                  {c.drawerLinks}
                </button>
              )}
              {drawerMonth.aiArchive && (
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setDrawerTab('archive');
                  }}
                  className={`border-b-2 px-3 py-3 transition-colors cursor-pointer ${
                    drawerTab === 'archive'
                      ? 'border-[#F47C3C] text-[#F47C3C]'
                      : 'border-transparent text-[#848A96] hover:text-[#F4F1EA]'
                  }`}
                >
                  {c.drawerArchive}
                </button>
              )}
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-6">
              {drawerMonth.personalQuote && (
                <blockquote
                  className="border-l-2 bg-[#0D121C] p-4 text-sm italic leading-relaxed text-[#EAE6DD]"
                  style={{ borderColor: drawerMonth.themeHex }}
                >
                  {drawerMonth.personalQuote}
                </blockquote>
              )}

              {drawerTab === 'swimlanes' && (
                <div className="space-y-4">
                  {/* Week Grid */}
                  <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                    {drawerMonth.weeks.map((wk) => (
                      <span
                        key={wk}
                        className="border border-white/12 bg-[#0D111A] px-2 py-0.5 tabular-nums text-[#8E95A4]"
                      >
                        {wk}
                      </span>
                    ))}
                  </div>

                  {(
                    [
                      ['Milestones', drawerMonth.swimlanes.milestones, '#34F5B5'],
                      ['Tasks', drawerMonth.swimlanes.tasks, '#EAE6DD'],
                      ['Steps & Strategies', drawerMonth.swimlanes.stepsAndStrategies, '#F47C3C'],
                      ['Results', drawerMonth.swimlanes.results, drawerMonth.themeHex],
                    ] as Array<[string, string[], string]>
                  ).map(([heading, lines, barColor]) => (
                    <div
                      key={heading}
                      className="border border-white/12 bg-[#070A10] p-4"
                      style={{ borderLeftWidth: '3px', borderLeftColor: barColor }}
                    >
                      <div
                        className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                        style={{ color: barColor }}
                      >
                        {heading}
                      </div>
                      <ul className="mt-2.5 space-y-2">
                        {lines.map((line) => (
                          <li key={line} className="text-xs leading-relaxed text-[#D7D3CA]">
                            {line}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {drawerTab === 'links' && (
                <div className="space-y-5">
                  {drawerMonth.checklist && (
                    <div className="border border-white/14 bg-[#070A10] p-4">
                      <div className="flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#34F5B5]">
                        <ListChecks className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>{drawerMonth.checklist.title}</span>
                      </div>
                      <ul className="mt-3 divide-y divide-white/8">
                        {drawerMonth.checklist.items.map((item) => (
                          <li
                            key={item.label}
                            className="flex items-center justify-between gap-3 py-2 text-xs"
                          >
                            <span className="flex items-center gap-2 text-[#EAE6DD]">
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0 text-[#34F5B5]"
                                strokeWidth={1.75}
                              />
                              <span>{item.label}</span>
                            </span>
                            {item.date && (
                              <span className="font-mono text-[10px] tabular-nums text-[#848A96]">
                                {item.date}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {drawerMonth.links && (
                    <div className="space-y-2.5">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E95A4]">
                        Extracted FigJam Resources & Videos
                      </div>
                      {drawerMonth.links.map((lk) => (
                        <a
                          key={lk.url}
                          href={lk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 border border-white/14 bg-[#0B1018] px-4 py-3 text-xs font-medium text-[#EAE6DD] transition-colors hover:border-[#34F5B5] hover:text-[#34F5B5]"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            {lk.kind === 'youtube' ? (
                              <PlayCircle className="h-4 w-4 shrink-0 text-[#F47C3C]" strokeWidth={1.75} />
                            ) : (
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#34F5B5]" strokeWidth={1.75} />
                            )}
                            <span className="truncate">{lk.label}</span>
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {drawerTab === 'archive' && drawerMonth.aiArchive && (
                <div className="space-y-4">
                  <div className="border border-[#F47C3C]/40 bg-[#0D1018] p-5">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#F47C3C]">
                      {drawerMonth.aiArchive.badge}
                    </div>
                    <h3 className="mt-2 font-display text-lg font-extrabold uppercase text-[#F4F1EA]">
                      {drawerMonth.aiArchive.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#B9B5AA]">
                      {drawerMonth.aiArchive.summary}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-white/10 pt-3">
                      {drawerMonth.aiArchive.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-xs leading-relaxed text-[#EAE6DD]">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#F47C3C]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/12 bg-[#070A10] px-6 py-3.5 font-mono text-[10px] text-[#848A96]">
              <span>{JAPANESE_ROADMAP_STATS.boardName}</span>
              <a
                href={FIGMA_TIMELINE_BOARD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold uppercase text-[#34F5B5] hover:underline"
              >
                <span>{c.openFigJam}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Horizontal Lenis Scroll Stage — Strictly Anchored in the Lower Exhibit Band So Upper Sky + Sagittarius Stay 100% Unobstructed! */}
      <div
        ref={wrapperRef}
        className="relative z-10 h-full w-full overflow-x-auto overflow-y-hidden"
        style={{ scrollbarWidth: 'none' }}
      >
        <div
          ref={contentRef}
          className="relative flex h-full w-max items-end gap-7 px-6 pb-[62px] pt-[33vh] sm:gap-9 sm:px-10 sm:pb-[66px]"
        >
          {/* Opening Monolith: 2025 Kita Bikin Milestones Pribadi */}
          <section
            id="timeline-start"
            className="relative flex h-[min(55vh,415px)] w-[330px] shrink-0 flex-col justify-between border border-white/16 bg-[#090D16]/94 p-6 sm:w-[430px] sm:p-7"
          >
            <span aria-hidden="true" className="absolute left-0 top-0 h-3 w-3 bg-[#34F5B5]" />
            <span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 bg-[#F47C3C]" />

            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#34F5B5]">
                {c.openingEyebrow}
              </p>
              <h1 className="mt-3 font-display text-2xl font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-[#F4F1EA] sm:text-3xl [text-wrap:balance]">
                {c.openingTitle}
              </h1>
              <p className="mt-3 text-xs leading-relaxed text-[#B9B5AA] sm:text-[13px]">
                {c.openingBody}
              </p>
            </div>

            <div className="space-y-3">
              {/* Quick-Jump Major Checkpoints */}
              <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => scrollToStation('m08-aug-2025')}
                  className="press-scale border border-[#BD1563]/65 bg-[#BD1563]/14 px-2 py-2 text-left font-bold uppercase text-[#FFA8DB] transition-colors hover:bg-[#BD1563] hover:text-white cursor-pointer"
                >
                  {c.jumpN4}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToStation('m13-jan-2026')}
                  className="press-scale border border-[#F849C1]/65 bg-[#F849C1]/14 px-2 py-2 text-left font-bold uppercase text-[#FFC2EC] transition-colors hover:bg-[#F849C1] hover:text-white cursor-pointer"
                >
                  {c.jumpN3}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToStation('m15-mar-2026')}
                  className="press-scale border border-[#66D575]/65 bg-[#66D575]/14 px-2 py-2 text-left font-bold uppercase text-[#B3EFBD] transition-colors hover:bg-[#66D575] hover:text-[#06090F] cursor-pointer"
                >
                  {c.jumpQ1}
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#34F5B5]">
                <span className="inline-flex items-center gap-2">
                  <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{c.scrollCue}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </div>
            </div>
          </section>

          {/* 15 Authentic Monthly Chapter Plates Along the Architectural Rail */}
          <div className="relative flex items-end gap-6 sm:gap-8">
            {/* Continuous Architectural Spine Rail Right Above Cards */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 left-0 right-0 h-px bg-gradient-to-r from-[#DCCCFF]/60 via-[#34F5B5]/70 to-[#66D575]/75"
            />

            {JAPANESE_TIMELINE_MILESTONES.map((item, idx) => {
              const isMajor = Boolean(item.isMajorCheckpoint);
              const isYearBoundary =
                idx > 0 && item.year !== JAPANESE_TIMELINE_MILESTONES[idx - 1].year;
              const activeCardTab = cardTabOverrides[item.id] ?? globalLaneTab;
              const laneItems = item.swimlanes[activeCardTab];

              return (
                <div key={item.id} className="flex items-end gap-6 sm:gap-8">
                  {/* Dramatic 2025 -> 2026 Cross-Year Threshold Gate */}
                  {isYearBoundary && (
                    <div
                      aria-label="2026 New Milestones Threshold"
                      className="relative flex h-[min(55vh,415px)] w-[176px] shrink-0 flex-col justify-between border border-[#34F5B5]/55 bg-gradient-to-b from-[#0E1826]/95 to-[#080C14]/95 p-5"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -top-[30px] left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border border-[#34F5B5] bg-[#34F5B5] shadow-[0_0_16px_rgba(52,245,181,0.9)]"
                      />
                      <div>
                        <span className="inline-block border border-[#C2E5FF]/50 bg-[#C2E5FF]/14 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#C2E5FF]">
                          2025 → 2026
                        </span>
                        <h3 className="mt-4 font-display text-xl font-extrabold uppercase leading-tight tracking-[-0.02em] text-[#F4F1EA]">
                          {c.year2026GateTitle}
                        </h3>
                      </div>

                      <div className="space-y-2 border-t border-white/12 pt-3 font-mono text-[9.5px] leading-relaxed text-[#34F5B5]">
                        <div className="font-bold tracking-[0.12em]">{c.year2026GateSub}</div>
                        <div className="h-[2px] w-full bg-gradient-to-r from-white via-[#F849C1] to-[#34F5B5]" />
                      </div>
                    </div>
                  )}

                  {/* Redesigned Compact Architectural Chapter Plate */}
                  <article
                    id={item.id}
                    className={`relative flex h-[min(55vh,415px)] w-[355px] shrink-0 flex-col justify-between border bg-[#0A0E16]/94 transition-colors sm:w-[445px] ${
                      isMajor
                        ? 'border-white/35 shadow-[0_14px_40px_rgba(0,0,0,0.55)]'
                        : 'border-white/14 hover:border-white/28'
                    }`}
                  >
                    {/* Non-fixed, Compact Sagittarius Constellation Easter Egg — Anchored in December 2025's Open Night Sky! */}
                    {item.id === 'm12-dec-2025' && (
                      <SagittariusSkyCluster
                        found={constellationFound}
                        showBanner={showFoundBanner}
                        constellationSub={c.constellationSub}
                        replayLabel={c.replayConstellation}
                        hiddenSkyHint={c.hiddenSkyHint}
                        playCount={sagPlayCount}
                        onTrigger={triggerSagittariusReveal}
                        onCloseBanner={() => {
                          playHoverTick(soundEnabled);
                          setShowFoundBanner(false);
                        }}
                      />
                    )}

                    {/* Rail Pin Node & Signature Month Color Cap */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-[29px] left-6 flex flex-col items-center"
                    >
                      <span
                        className="h-2.5 w-2.5 border"
                        style={{
                          borderColor: item.themeHex,
                          backgroundColor: isMajor ? item.themeHex : '#06090F',
                          boxShadow: isMajor ? `0 0 14px ${item.themeHex}` : undefined,
                        }}
                      />
                      <span className="h-[19px] w-px bg-white/22" />
                    </div>

                    <div
                      className="h-1 w-full shrink-0"
                      style={{ backgroundColor: item.themeHex }}
                    />

                    {/* Card Main Content */}
                    <div className="flex flex-1 flex-col justify-between overflow-hidden p-5 sm:p-6">
                      <div>
                        {/* Header Row */}
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                          <span
                            className="font-bold uppercase tracking-[0.14em]"
                            style={{ color: item.themeHex }}
                          >
                            {item.code} // {item.monthLabel[locale]}
                          </span>
                          <span className="truncate uppercase tracking-[0.1em] text-[#848A96]">
                            {item.phaseTag}
                          </span>
                        </div>

                        {/* Exact Personal Milestone Title */}
                        <h2 className="mt-2 font-display text-lg font-extrabold uppercase leading-snug tracking-[-0.02em] text-[#F4F1EA] sm:text-[21px]">
                          “{item.milestoneTitle}”
                        </h2>

                        {/* Authentic Highlights Pills */}
                        <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[9.5px]">
                          {item.highlights.map((hl) => (
                            <span
                              key={hl}
                              className="border border-white/14 bg-[#06090F] px-2 py-0.5 font-semibold text-[#DCD8CE]"
                            >
                              {hl}
                            </span>
                          ))}
                        </div>

                        {/* Personal Quote Strip */}
                        {item.personalQuote && (
                          <div
                            className="mt-3 flex items-start gap-2 border-l-2 bg-white/[0.025] px-2.5 py-2 text-[11px] italic leading-snug text-[#D3CFC5] line-clamp-2"
                            style={{ borderColor: item.themeHex }}
                          >
                            <MessageSquareQuote
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75"
                              style={{ color: item.themeHex }}
                              strokeWidth={1.75}
                            />
                            <span className="line-clamp-2">{item.personalQuote}</span>
                          </div>
                        )}
                      </div>

                      {/* Compact Interactive Inline Swimlane Viewer */}
                      <div className="mt-3 flex flex-1 flex-col justify-end overflow-hidden">
                        <div className="flex items-center gap-1 border-b border-white/10 pb-1.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.12em]">
                          {(['tasks', 'stepsAndStrategies', 'results'] as CardLaneTab[]).map(
                            (tab) => {
                              const selected = activeCardTab === tab;
                              const label =
                                tab === 'tasks'
                                  ? c.tabTasks
                                  : tab === 'stepsAndStrategies'
                                  ? c.tabSteps
                                  : c.tabResults;
                              return (
                                <button
                                  key={tab}
                                  type="button"
                                  onClick={() => {
                                    playHoverTick(soundEnabled);
                                    setCardTabOverrides((prev) => ({ ...prev, [item.id]: tab }));
                                  }}
                                  className={`px-2 py-0.5 transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-white/12 text-[#F4F1EA]'
                                      : 'text-[#7A808D] hover:text-[#D4D0C7]'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            }
                          )}
                        </div>

                        <ul className="mt-2 space-y-1.5 overflow-hidden">
                          {laneItems.slice(0, 2).map((line) => (
                            <li
                              key={line}
                              className="flex items-start gap-2 text-[11.5px] leading-snug text-[#C9C5BB]"
                            >
                              <span
                                className="mt-1.5 h-1.5 w-1.5 shrink-0"
                                style={{ backgroundColor: item.themeHex }}
                              />
                              <span className="line-clamp-2">{line}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Footer Action Bar */}
                    <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#070A10] px-5 py-2.5 font-mono text-[10px]">
                      <button
                        type="button"
                        onClick={() => openMonthDrawer(item, 'swimlanes')}
                        className="press-scale inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.12em] text-[#34F5B5] transition-colors hover:text-[#F4F1EA] cursor-pointer"
                      >
                        <span>{c.inspectMonth}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>

                      <div className="flex items-center gap-1.5">
                        {item.links && item.links.length > 0 && (
                          <button
                            type="button"
                            onClick={() => openMonthDrawer(item, 'links')}
                            className="press-scale inline-flex items-center gap-1 border border-white/14 px-2 py-0.5 text-[9.5px] font-bold uppercase text-[#B9B5AA] transition-colors hover:border-[#34F5B5] hover:text-[#34F5B5] cursor-pointer"
                          >
                            <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                            <span>{item.links.length}</span>
                          </button>
                        )}
                        {item.aiArchive && (
                          <button
                            type="button"
                            onClick={() => openMonthDrawer(item, 'archive')}
                            className="press-scale inline-flex items-center gap-1 border border-[#F47C3C]/45 bg-[#F47C3C]/10 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#F47C3C] transition-colors hover:bg-[#F47C3C] hover:text-[#06090F] cursor-pointer"
                          >
                            <BookOpen className="h-3 w-3" strokeWidth={1.75} />
                            <span>{c.aiArchiveBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          {/* Closing End Cap */}
          <section className="relative flex h-[min(55vh,415px)] w-[330px] shrink-0 flex-col justify-between border border-[#F47C3C]/45 bg-[#090D16]/94 p-6 sm:w-[390px] sm:p-7">
            <span aria-hidden="true" className="absolute right-0 top-0 h-3 w-3 bg-[#F47C3C]" />
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#F47C3C]">
                {c.endCapEyebrow}
              </p>
              <h2 className="mt-3 font-display text-2xl font-extrabold uppercase leading-tight tracking-[-0.025em] text-[#F4F1EA]">
                {c.endCapTitle}
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#B9B5AA] sm:text-[13px]">
                {c.endCapBody}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <a
                href={FIGMA_TIMELINE_BOARD_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playKeyClick(soundEnabled)}
                className="press-scale subtle-neon-ring inline-flex items-center justify-between border border-[#34F5B5] bg-[#34F5B5] px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#06090F] transition-colors hover:bg-[#5CF9C7]"
              >
                <span>{c.openFigJam}</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>

              <button
                type="button"
                onClick={() => scrollToStation('timeline-start')}
                className="press-scale subtle-neon-ring inline-flex items-center justify-between border border-white/18 bg-[#06090F] px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F4F1EA] transition-colors hover:border-[#34F5B5] hover:text-[#34F5B5] cursor-pointer"
              >
                <span>{c.backToStart}</span>
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom 15-Month Scrubber Dock */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-[#06090F]/95 px-4 py-2 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto">
            {JAPANESE_TIMELINE_MILESTONES.map((item, idx) => {
              const active = idx === activeStationIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToStation(item.id)}
                  title={`${item.code} · ${item.monthLabel[locale]} — ${item.milestoneTitle}`}
                  className={`press-scale flex items-center gap-1 px-2 py-1 font-mono text-[10px] font-bold tabular-nums uppercase transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border border-[#34F5B5] bg-[#34F5B5] text-[#06090F]'
                      : item.isMajorCheckpoint
                      ? 'border border-white/28 text-[#F4F1EA] hover:border-[#34F5B5]'
                      : 'border border-white/10 text-[#848A96] hover:border-white/35 hover:text-[#F4F1EA]'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0"
                    style={{ backgroundColor: active ? '#06090F' : item.themeHex }}
                  />
                  <span>{item.code}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7D8596] xl:flex">
            <span>{c.keyboardHint}</span>
            {constellationFound && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => {
                    scrollToStation('m12-dec-2025');
                    triggerSagittariusReveal();
                  }}
                  className="text-[#34F5B5] hover:underline cursor-pointer"
                >
                  ♐ SAGITTARIUS (DEC)
                </button>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
