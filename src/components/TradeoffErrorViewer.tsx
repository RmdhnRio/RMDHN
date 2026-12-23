import { useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { Locale } from '../i18n/translations';
import { ErrorSimState, FEATURED_TRADEOFFS } from '../data/optimizationData';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface TradeoffErrorViewerProps {
  locale: Locale;
  soundEnabled: boolean;
}

interface GraphNodeSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tag: string;
  title: string;
  sub: string;
  tone: 'emerald' | 'amber' | 'neutral';
  detail: string;
}

interface GraphEdgeSpec {
  id: string;
  d: string;
  tone: 'emerald' | 'amber' | 'neutral';
  dashed?: boolean;
  label?: { x: number; y: number; text: string };
}

interface GraphBlueprint {
  code: string;
  caption: string;
  nodes: GraphNodeSpec[];
  edges: GraphEdgeSpec[];
}

function getArchitectureGraph(decisionId: string, approach: 'A' | 'B'): GraphBlueprint {
  if (decisionId === 'seo-prerender-vs-ssr' && approach === 'A') {
    return {
      code: 'FLOW-01A · CHOSEN',
      caption: 'BUILD-TIME STATIC PRERENDER PIPELINE · 0ms COLD START',
      nodes: [
        {
          id: 'spec',
          x: 20,
          y: 26,
          w: 150,
          h: 62,
          tag: '01 · SOURCE',
          title: 'Route Meta Spec',
          sub: 'JSON-LD @graph + OG',
          tone: 'neutral',
          detail: 'Single TypeScript metadata registry shared by build-time prerender & runtime head.',
        },
        {
          id: 'vite',
          x: 224,
          y: 26,
          w: 164,
          h: 62,
          tag: '02 · COMPILE',
          title: 'Vite closeBundle',
          sub: 'Static HTML Emitter',
          tone: 'emerald',
          detail: 'Generates static route HTML with crawler-readable body, sitemap.xml, and llms.txt.',
        },
        {
          id: 'routes',
          x: 20,
          y: 148,
          w: 166,
          h: 68,
          tag: '03 · ARTIFACTS',
          title: 'Per-Route HTML',
          sub: 'index / projects / 404',
          tone: 'emerald',
          detail: 'Every major route serves full SEO tags immediately before JS hydration begins.',
        },
        {
          id: 'cdn',
          x: 236,
          y: 148,
          w: 152,
          h: 68,
          tag: '04 · EDGE',
          title: 'Vercel Edge CDN',
          sub: 'Real HTTP 404 · Fast',
          tone: 'emerald',
          detail: 'Zero server compute cost, instant global edge caching, full WebGL compatibility.',
        },
      ],
      edges: [
        {
          id: 'e1',
          d: 'M 170 57 L 224 57',
          tone: 'emerald',
          label: { x: 197, y: 47, text: 'BUILD' },
        },
        {
          id: 'e2',
          d: 'M 306 88 L 306 118 L 103 118 L 103 148',
          tone: 'emerald',
          label: { x: 205, y: 112, text: 'EMIT 6 ROUTES' },
        },
        {
          id: 'e3',
          d: 'M 186 182 L 236 182',
          tone: 'emerald',
          label: { x: 211, y: 172, text: 'DEPLOY' },
        },
      ],
    };
  }

  if (decisionId === 'seo-prerender-vs-ssr' && approach === 'B') {
    return {
      code: 'FLOW-01B · ALT',
      caption: 'FULL SSR REWRITE TOPOLOGY · HIGH MIGRATION FRICTION',
      nodes: [
        {
          id: 'spa',
          x: 20,
          y: 28,
          w: 152,
          h: 62,
          tag: 'EXISTING',
          title: 'Vite + Three.js',
          sub: 'Lenis + JIS Print CSS',
          tone: 'neutral',
          detail: 'Working client-first interactive architecture with custom Vite build plugins.',
        },
        {
          id: 'ssr',
          x: 226,
          y: 28,
          w: 162,
          h: 62,
          tag: 'REWRITE',
          title: 'Next.js SSR Core',
          sub: 'Server Runtime Layer',
          tone: 'amber',
          detail: 'Requires rewriting router, build hooks, and isolating browser-only WebGL modules.',
        },
        {
          id: 'hydration',
          x: 20,
          y: 150,
          w: 166,
          h: 66,
          tag: 'FRICTION',
          title: 'Client Boundaries',
          sub: 'WebGL / DOM Sync',
          tone: 'amber',
          detail: 'Strict use-client wrappers and hydration guards add complexity without static speed gain.',
        },
        {
          id: 'cost',
          x: 236,
          y: 150,
          w: 152,
          h: 66,
          tag: 'OVERHEAD',
          title: 'Runtime Compute',
          sub: 'Overkill for 5 Routes',
          tone: 'amber',
          detail: 'Server compute overhead unnecessary for known static portfolio routes.',
        },
      ],
      edges: [
        {
          id: 'e1',
          d: 'M 172 59 L 226 59',
          tone: 'amber',
          dashed: true,
          label: { x: 199, y: 49, text: 'REWRITE' },
        },
        {
          id: 'e2',
          d: 'M 307 90 L 307 120 L 103 120 L 103 150',
          tone: 'amber',
          dashed: true,
          label: { x: 205, y: 114, text: 'MIGRATION RISK' },
        },
        {
          id: 'e3',
          d: 'M 186 183 L 236 183',
          tone: 'amber',
          dashed: true,
          label: { x: 211, y: 173, text: 'SSR TAX' },
        },
      ],
    };
  }

  if (decisionId === 'dual-mode-lazy-webgl' && approach === 'A') {
    return {
      code: 'FLOW-02A · CHOSEN',
      caption: 'ADAPTIVE VIEWPORT ROUTING · ZERO MOBILE WEBGL COST',
      nodes: [
        {
          id: 'visitor',
          x: 18,
          y: 88,
          w: 112,
          h: 66,
          tag: 'ENTRY',
          title: 'Visitor',
          sub: 'Viewport Probe',
          tone: 'neutral',
          detail: 'Checks viewport width (<768px) and prefers-reduced-motion before loading WebGL.',
        },
        {
          id: 'brief',
          x: 198,
          y: 22,
          w: 190,
          h: 64,
          tag: '<768PX · MOBILE',
          title: 'Brief Bento Mode',
          sub: '0 KB Three.js · Instant',
          tone: 'emerald',
          detail: 'Recruiters get Digital Meishi, repos, and JIS PDF export in under 1 second.',
        },
        {
          id: 'console',
          x: 198,
          y: 152,
          w: 190,
          h: 64,
          tag: 'DESKTOP · LAZY',
          title: 'Lazy 3D Console',
          sub: 'On-Demand WebGL',
          tone: 'emerald',
          detail: 'Loads Three.js strictly when scrolled into view and pauses automatically off-screen.',
        },
      ],
      edges: [
        {
          id: 'e1',
          d: 'M 130 112 L 164 112 L 164 54 L 198 54',
          tone: 'emerald',
          label: { x: 162, y: 42, text: 'MOBILE' },
        },
        {
          id: 'e2',
          d: 'M 130 130 L 164 130 L 164 184 L 198 184',
          tone: 'emerald',
          label: { x: 162, y: 202, text: 'DESKTOP' },
        },
        {
          id: 'e3',
          d: 'M 293 86 L 293 152',
          tone: 'emerald',
          label: { x: 342, y: 122, text: '1-CLICK SYNC' },
        },
      ],
    };
  }

  // dual-mode-lazy-webgl Approach B
  return {
    code: 'FLOW-02B · ALT',
    caption: 'ALWAYS-ON WEBGL BOTTLENECK · UNGATED MOBILE LOAD',
    nodes: [
      {
        id: 'visitor',
        x: 18,
        y: 88,
        w: 112,
        h: 66,
        tag: 'ALL DEVICES',
        title: 'Visitor',
        sub: 'No Gate Check',
        tone: 'neutral',
        detail: 'Forces every device — including phones — through the full 3D canvas initialization.',
      },
      {
        id: 'bundle',
        x: 170,
        y: 88,
        w: 112,
        h: 66,
        tag: 'FORCED',
        title: 'Eager 3D',
        sub: 'Heavy WebGL',
        tone: 'amber',
        detail: 'Downloads & compiles PBR shaders immediately even for quick 60-second CV scans.',
      },
      {
        id: 'lcp',
        x: 314,
        y: 26,
        w: 84,
        h: 58,
        tag: 'FAULT',
        title: 'Slow LCP',
        sub: 'Blocked',
        tone: 'amber',
        detail: 'Delays first meaningful paint and slows initial interactivity on mobile GPUs.',
      },
      {
        id: 'battery',
        x: 314,
        y: 152,
        w: 84,
        h: 58,
        tag: 'FAULT',
        title: 'GPU Heat',
        sub: 'Drain',
        tone: 'amber',
        detail: 'Sustained 60fps 3D rendering drains battery during simple text browsing.',
      },
    ],
    edges: [
      {
        id: 'e1',
        d: 'M 130 121 L 170 121',
        tone: 'amber',
        dashed: true,
      },
      {
        id: 'e2',
        d: 'M 282 108 L 298 108 L 298 55 L 314 55',
        tone: 'amber',
        dashed: true,
      },
      {
        id: 'e3',
        d: 'M 282 134 L 298 134 L 298 181 L 314 181',
        tone: 'amber',
        dashed: true,
      },
    ],
  };
}

function ArchitectureFlowGraph({
  decisionId,
  approach,
  title,
  soundEnabled,
}: {
  decisionId: string;
  approach: 'A' | 'B';
  title: string;
  soundEnabled: boolean;
}) {
  const graph = getArchitectureGraph(decisionId, approach);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const activeNode =
    graph.nodes.find((n) => n.id === selectedNodeId) ?? graph.nodes[1] ?? graph.nodes[0];

  const isChosen = approach === 'A';

  return (
    <div className="contain-paint relative flex flex-col justify-between overflow-hidden border border-[#141413]/25 bg-[#090B0E] p-4 text-[#F4F1EA] sm:p-5 dark:border-white/18">
      {/* Subtle Blueprint Dot Grid + Top Radial Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(244,241,234,0.22) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: isChosen
            ? 'radial-gradient(circle at 84% 14%, rgba(52,245,181,0.22) 0%, rgba(9,11,14,0) 56%)'
            : 'radial-gradient(circle at 84% 14%, rgba(244,124,60,0.24) 0%, rgba(9,11,14,0) 56%)',
        }}
      />

      {/* Graph Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/14 pb-2.5 font-mono text-[10px] uppercase tracking-[0.14em]">
        <span className="truncate text-[#B9B5AA]">{title}</span>
        <span
          className={`shrink-0 font-bold ${
            isChosen ? 'text-[#34F5B5]' : 'text-[#F47C3C]'
          }`}
        >
          {graph.code}
        </span>
      </div>

      {/* Futuristic Orthogonal Node-Edge Vector Graph */}
      <div className="relative z-10 my-3 w-full">
        <svg
          viewBox="0 0 412 238"
          role="img"
          aria-label={`${title} architecture graph`}
          className="h-auto w-full select-none"
        >
          <defs>
            <marker
              id={`arrow-emerald-${decisionId}-${approach}`}
              viewBox="0 0 8 8"
              refX="6"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#34F5B5" />
            </marker>
            <marker
              id={`arrow-amber-${decisionId}-${approach}`}
              viewBox="0 0 8 8"
              refX="6"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#F47C3C" />
            </marker>
          </defs>

          {/* Circuit Edges */}
          {graph.edges.map((edge) => {
            const stroke =
              edge.tone === 'emerald'
                ? '#34F5B5'
                : edge.tone === 'amber'
                ? '#F47C3C'
                : 'rgba(244,241,234,0.45)';
            const marker =
              edge.tone === 'emerald'
                ? `url(#arrow-emerald-${decisionId}-${approach})`
                : `url(#arrow-amber-${decisionId}-${approach})`;

            return (
              <g key={edge.id}>
                {/* Base trace */}
                <path
                  d={edge.d}
                  fill="none"
                  stroke={stroke}
                  strokeOpacity="0.28"
                  strokeWidth="1.5"
                />
                {/* Animated futuristic data pulse trace */}
                <path
                  d={edge.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth="1.6"
                  strokeDasharray={edge.dashed ? '4 4' : '6 6'}
                  markerEnd={marker}
                  className="graph-trace-flow"
                />
                {edge.label && (
                  <text
                    x={edge.label.x}
                    y={edge.label.y}
                    textAnchor="middle"
                    fill={stroke}
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    letterSpacing="0.1em"
                  >
                    {edge.label.text}
                  </text>
                )}
              </g>
            );
          })}

          {/* Interactive Bold-Square Architectural Nodes */}
          {graph.nodes.map((node) => {
            const isSelected = activeNode?.id === node.id;
            const accent =
              node.tone === 'emerald'
                ? '#34F5B5'
                : node.tone === 'amber'
                ? '#F47C3C'
                : '#F4F1EA';
            const borderOpacity = isSelected ? 1 : 0.42;

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  playHoverTick(soundEnabled);
                  setSelectedNodeId(node.id);
                }}
                onMouseEnter={() => setSelectedNodeId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNodeId(node.id);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                {/* Node Box (0px Bold Square) */}
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  fill={isSelected ? 'rgba(20,25,32,0.98)' : 'rgba(12,15,20,0.92)'}
                  stroke={accent}
                  strokeOpacity={borderOpacity}
                  strokeWidth={isSelected ? 1.8 : 1.1}
                />

                {/* Top Corner Accent Square */}
                <rect
                  x={node.x + node.w - 8}
                  y={node.y + 5}
                  width="4"
                  height="4"
                  fill={accent}
                  opacity={isSelected ? 1 : 0.65}
                />

                {/* Tag */}
                <text
                  x={node.x + 10}
                  y={node.y + 16}
                  fill={accent}
                  fontSize="8"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  letterSpacing="0.12em"
                >
                  {node.tag}
                </text>

                {/* Title */}
                <text
                  x={node.x + 10}
                  y={node.y + 35}
                  fill="#FAF8F3"
                  fontSize="11.5"
                  fontFamily="Bricolage Grotesque, Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                >
                  {node.title}
                </text>

                {/* Subtitle */}
                <text
                  x={node.x + 10}
                  y={node.y + 51}
                  fill="#9A9891"
                  fontSize="8.8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Node Inspection Footer */}
      <div className="relative z-10 border-t border-white/14 pt-3">
        <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#848179]">
          <span>{graph.caption}</span>
          <span className={isChosen ? 'text-[#34F5B5]' : 'text-[#F47C3C]'}>
            NODE: {activeNode?.title}
          </span>
        </div>
        {activeNode && (
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#D9D5CA]">
            {activeNode.detail}
          </p>
        )}
      </div>
    </div>
  );
}

const COPY: Record<
  Locale,
  {
    sectionLabel: string;
    sectionTitle: string;
    contextLabel: string;
    ownerLabel: string;
    prosLabel: string;
    constraintsLabel: string;
    approachA: string;
    approachB: string;
    errorTitle: string;
    errorHint: string;
    btnHealthy: string;
    btnWebgl: string;
    btnApi: string;
    recoverBtn: string;
    states: Record<
      ErrorSimState,
      {
        statusText: string;
        headline: string;
        detail: string;
        fallbackLine: string;
      }
    >;
  }
> = {
  en: {
    sectionLabel: 'Architecture & UI Tradeoff · Featured Repo Deep-Dive',
    sectionTitle: 'Decision Matrix & Error-State Simulator',
    contextLabel: 'Problem & Context',
    ownerLabel: 'Personal Responsibility',
    prosLabel: 'Why It Works',
    constraintsLabel: 'Tradeoffs & Constraints',
    approachA: 'Approach A (Chosen)',
    approachB: 'Approach B (Alternative)',
    errorTitle: 'Interactive Error-State Resilience',
    errorHint: 'Simulate runtime failures to inspect how RMDHN degrades gracefully without blank screens.',
    btnHealthy: 'Healthy State',
    btnWebgl: 'Simulate WebGL Lost',
    btnApi: 'Simulate API Timeout',
    recoverBtn: 'Recover & Retry',
    states: {
      healthy: {
        statusText: 'NOMINAL · ALL SYSTEMS READY',
        headline: 'Primary viewport and prerendered routes operating normally.',
        detail: 'Desktop WebGL context active with lazy chunking; Brief Mode & static HTML fallbacks standing by.',
        fallbackLine: 'State: 200 OK · Zero unhandled exceptions',
      },
      'webgl-lost': {
        statusText: 'SIMULATED FAULT · WEBGL CONTEXT LOST',
        headline: 'GPU context interrupted — switched cleanly to static Glyph + Brief layout.',
        detail: 'webglcontextlost event intercepted; canvas pauses rendering while preserving 100% access to Meishi, projects, and Resume PDF.',
        fallbackLine: 'Recovery: Auto-bind webglcontextrestored or continue seamlessly in Brief Mode',
      },
      'api-timeout': {
        statusText: 'SIMULATED FAULT · UPSTREAM 504 TIMEOUT',
        headline: 'External data source timed out — serving verified local archive automatically.',
        detail: 'AbortController cancels stalled fetch after 4.5s and hydrates UI from static curated notes without blocking interaction.',
        fallbackLine: 'Recovery: Non-destructive banner shown with manual Retry trigger',
      },
    },
  },
  id: {
    sectionLabel: 'Tradeoff Arsitektur & UI · Bedah Repo Utama',
    sectionTitle: 'Matriks Keputusan & Simulator Error-State',
    contextLabel: 'Masalah & Konteks',
    ownerLabel: 'Tanggung Jawab Pribadi',
    prosLabel: 'Alasan & Kelebihan',
    constraintsLabel: 'Tradeoff & Batasan',
    approachA: 'Pendekatan A (Dipilih)',
    approachB: 'Pendekatan B (Alternatif)',
    errorTitle: 'Simulasi Ketahanan Error-State',
    errorHint: 'Uji skenario kegagalan runtime untuk melihat bagaimana UI RMDHN tetap fungsional tanpa layar kosong.',
    btnHealthy: 'Kondisi Normal',
    btnWebgl: 'Simulasi WebGL Lost',
    btnApi: 'Simulasi API Timeout',
    recoverBtn: 'Pulihkan & Coba Lagi',
    states: {
      healthy: {
        statusText: 'NORMAL · SEMUA MODUL SIAP',
        headline: 'Viewport utama dan rute prerender berjalan lancar.',
        detail: 'Konteks WebGL desktop aktif via lazy loading; Brief Mode dan HTML statis siap sebagai cadangan.',
        fallbackLine: 'Status: 200 OK · Tidak ada exception tak tertangani',
      },
      'webgl-lost': {
        statusText: 'SIMULASI GANGGUAN · WEBGL CONTEXT LOST',
        headline: 'Konteks GPU terputus — beralih otomatis ke tata letak statis & Brief Mode.',
        detail: 'Event webglcontextlost ditangkap; kanvas berhenti tanpa crash sambil menjaga akses penuh ke Meishi, proyek, dan ekspor PDF.',
        fallbackLine: 'Pemulihan: Pasang ulang webglcontextrestored atau lanjut nyaman di Brief Mode',
      },
      'api-timeout': {
        statusText: 'SIMULASI GANGGUAN · UPSTREAM 504 TIMEOUT',
        headline: 'Sumber data eksternal timeout — menyajikan arsip lokal terkurasi secara otomatis.',
        detail: 'AbortController membatalkan request macet setelah 4,5 detik lalu menampilkan data lokal tanpa menghalangi interaksi pengguna.',
        fallbackLine: 'Pemulihan: Pemberitahuan non-destruktif disertai tombol Coba Lagi',
      },
    },
  },
  jp: {
    sectionLabel: '設計トレードオフ & UI · 代表リポジトリ詳細',
    sectionTitle: '意思決定比較 & エラー状態シミュレーター',
    contextLabel: '課題と背景',
    ownerLabel: '個人の担当範囲',
    prosLabel: '採用メリット',
    constraintsLabel: 'トレードオフ・制約',
    approachA: 'アプローチ A（採用）',
    approachB: 'アプローチ B（代替案）',
    errorTitle: 'インタラクティブ異常系・フォールバック検証',
    errorHint: '実行時障害を擬似発生させ、白画面にせず安全に縮退動作するUI設計を確認できます。',
    btnHealthy: '正常状態',
    btnWebgl: 'WebGL喪失を模擬',
    btnApi: 'APIタイムアウト模擬',
    recoverBtn: '復旧・再試行',
    states: {
      healthy: {
        statusText: '正常稼働 · 全モジュール準備完了',
        headline: 'メイン表示およびプリレンダールートは正常に動作しています。',
        detail: 'デスクトップWebGLは遅延読み込みで動作し、Briefモードと静的HTMLフォールバックを常時保持。',
        fallbackLine: 'ステータス: 200 OK · 未処理例外ゼロ',
      },
      'webgl-lost': {
        statusText: '擬似障害 · WEBGL コンテキスト喪失',
        headline: 'GPUコンテキスト中断を検知 — 静的Glyph＋Briefレイアウトへ安全切替。',
        detail: 'webglcontextlostを捕捉して描画を停止しつつ、名刺・プロジェクト・履歴書PDF操作を100%維持します。',
        fallbackLine: '復旧処理: webglcontextrestored待機 または Briefモードで継続閲覧',
      },
      'api-timeout': {
        statusText: '擬似障害 · 外部API 504タイムアウト',
        headline: '外部データ取得がタイムアウト — 検証済みローカルアーカイブへ自動切替。',
        detail: 'AbortControllerで4.5秒後に中断し、操作を妨げずにローカル検証データを安全に描画します。',
        fallbackLine: '復旧処理: 非破壊ステータス表示＋手動リトライボタンを提供',
      },
    },
  },
};

export function TradeoffErrorViewer({ locale, soundEnabled }: TradeoffErrorViewerProps) {
  const c = COPY[locale];
  const [decisionIdx, setDecisionIdx] = useState(0);
  const [selectedApproach, setSelectedApproach] = useState<'A' | 'B'>('A');
  const [simState, setSimState] = useState<ErrorSimState>('healthy');

  const decision = FEATURED_TRADEOFFS[decisionIdx] ?? FEATURED_TRADEOFFS[0];
  const activeOption = selectedApproach === 'A' ? decision.optionA : decision.optionB;
  const activeSim = c.states[simState];
  const isErrorSim = simState !== 'healthy';

  return (
    <div className="mt-8 space-y-6 border-t border-[#141413]/18 pt-7 dark:border-white/14">
      {/* Header + Decision Tabs */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
            {c.sectionLabel}
          </p>
          <h4 className="mt-1.5 flex items-center gap-2 font-display text-lg font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
            <SlidersHorizontal className="h-4 w-4 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
            <span>{c.sectionTitle}</span>
          </h4>
        </div>

        <div className="inline-flex flex-wrap gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/18 dark:bg-white/18">
          {FEATURED_TRADEOFFS.map((item, idx) => {
            const active = idx === decisionIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playHoverTick(soundEnabled);
                  setDecisionIdx(idx);
                  setSelectedApproach('A');
                }}
                className={`press-scale px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                    : 'bg-[#FAF8F3] text-[#52504A] hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]'
                }`}
              >
                0{idx + 1}. {item.id === 'seo-prerender-vs-ssr' ? 'SEO Prerender' : 'Dual-Mode 3D'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Context & Honest Ownership Strip */}
      <div className="grid grid-cols-1 gap-px border border-[#141413]/15 bg-[#141413]/15 text-xs sm:grid-cols-2 dark:border-white/14 dark:bg-white/14">
        <div className="bg-[#FAF8F3] p-4 dark:bg-[#0D1014]">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
            {c.contextLabel}
          </span>
          <p className="mt-1.5 leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
            {decision.context[locale]}
          </p>
        </div>
        <div className="bg-[#FAF8F3] p-4 dark:bg-[#0D1014]">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
            {c.ownerLabel}
          </span>
          <p className="mt-1.5 leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
            {decision.responsibility[locale]}
          </p>
        </div>
      </div>

      {/* Approach A vs. Approach B Interactive Toggle + Futuristic Vector Flow Graph */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="inline-flex flex-wrap gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/18 dark:bg-white/18">
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                setSelectedApproach('A');
              }}
              className={`press-scale px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                selectedApproach === 'A'
                  ? 'bg-[#008A60] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                  : 'bg-[#FAF8F3] text-[#52504A] hover:text-[#141413] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
              }`}
            >
              {c.approachA}
            </button>
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                setSelectedApproach('B');
              }}
              className={`press-scale px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                selectedApproach === 'B'
                  ? 'bg-[#C9561E] text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]'
                  : 'bg-[#FAF8F3] text-[#52504A] hover:text-[#141413] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
              }`}
            >
              {c.approachB}
            </button>
          </div>

          <div>
            <div className="font-display text-base font-extrabold text-[#141413] dark:text-[#F4F1EA]">
              {activeOption.label[locale]}
            </div>
            <p className="mt-1 font-mono text-[11px] font-semibold text-[#008A60] dark:text-[#34F5B5]">
              {activeOption.verdict[locale]}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
              {activeOption.summary[locale]}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#008A60] dark:text-[#34F5B5]">
                {c.prosLabel}
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                {activeOption.pros[locale].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008A60] dark:text-[#34F5B5]"
                      strokeWidth={1.75}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9561E] dark:text-[#F47C3C]">
                {c.constraintsLabel}
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                {activeOption.constraints[locale].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9561E] dark:text-[#F47C3C]"
                      strokeWidth={1.75}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Futuristic Interactive Architecture Graph (Replaces Legacy ASCII Diagram) */}
        <div className="lg:col-span-6">
          <ArchitectureFlowGraph
            key={`${decision.id}-${selectedApproach}`}
            decisionId={decision.id}
            approach={selectedApproach}
            title={decision.title[locale]}
            soundEnabled={soundEnabled}
          />
        </div>
      </div>

      {/* Interactive Error-State Simulator */}
      <div className="border border-[#141413]/20 bg-[#ECE7DC]/45 p-4 sm:p-5 dark:border-white/15 dark:bg-[#0B0E12]">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[-0.01em] text-[#141413] dark:text-[#F4F1EA]">
              <ShieldAlert className="h-4 w-4 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
              <span>{c.errorTitle}</span>
            </div>
            <p className="mt-0.5 text-xs text-[#52504A] dark:text-[#9A9891]">{c.errorHint}</p>
          </div>

          <div className="inline-flex flex-wrap gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/18 dark:bg-white/18">
            {(
              [
                { id: 'healthy', label: c.btnHealthy },
                { id: 'webgl-lost', label: c.btnWebgl },
                { id: 'api-timeout', label: c.btnApi },
              ] as const
            ).map((btn) => {
              const active = simState === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    playKeyClick(soundEnabled);
                    setSimState(btn.id);
                  }}
                  className={`press-scale px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                    active
                      ? btn.id === 'healthy'
                        ? 'bg-[#008A60] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                        : 'bg-[#C9561E] text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]'
                      : 'bg-[#FAF8F3] text-[#52504A] hover:text-[#141413] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Simulated Fault Response Box */}
        <div
          role="status"
          aria-live="polite"
          className={`mt-4 flex flex-col justify-between gap-4 border p-4 sm:flex-row sm:items-center ${
            isErrorSim
              ? 'border-[#C9561E]/45 bg-[#C9561E]/[0.07] dark:border-[#F47C3C]/45 dark:bg-[#F47C3C]/[0.09]'
              : 'border-[#008A60]/35 bg-[#008A60]/[0.06] dark:border-[#34F5B5]/35 dark:bg-[#34F5B5]/[0.07]'
          }`}
        >
          <div className="space-y-1">
            <div
              className={`font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] ${
                isErrorSim
                  ? 'text-[#C9561E] dark:text-[#F47C3C]'
                  : 'text-[#008A60] dark:text-[#34F5B5]'
              }`}
            >
              {activeSim.statusText}
            </div>
            <div className="font-display text-sm font-bold text-[#141413] dark:text-[#F4F1EA]">
              {activeSim.headline}
            </div>
            <p className="text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
              {activeSim.detail}
            </p>
            <div className="font-mono text-[11px] text-[#76736B] dark:text-[#9A9891]">
              {activeSim.fallbackLine}
            </div>
          </div>

          {isErrorSim && (
            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                setSimState('healthy');
              }}
              className="press-scale subtle-neon-ring inline-flex shrink-0 items-center gap-1.5 self-start border border-[#141413] bg-[#141413] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F4F1EA] hover:bg-[#008A60] hover:border-[#008A60] sm:self-center dark:border-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#08090B] dark:hover:bg-[#34F5B5] dark:hover:border-[#34F5B5] whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{c.recoverBtn}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
