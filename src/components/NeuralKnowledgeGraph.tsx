import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Crosshair,
  Maximize2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Locale } from '../i18n/translations';
import { KNOWLEDGE_GRAPH_POC } from '../data/optimizationData';
import {
  isSafeNotionUrl,
  NOTION_GRAPH_POC_SNAPSHOT,
  NotionGraphEdge,
  NotionGraphNode,
  NotionGraphPayload,
} from '../data/notionGraphPoc';
import { playHoverTick, playKeyClick } from '../utils/sound';

export type GraphDataset = 'notion' | 'engineering';
export type GraphEntranceStage = 'standby' | 'zooming' | 'ready';

interface NeuralKnowledgeGraphProps {
  locale: Locale;
  isDark: boolean;
  soundEnabled: boolean;
  selectedTopic: string;
  onSelectTopic?: (topic: string) => void;
  onOpenNoteById: (noteId: string) => void;
  embedMode?: boolean;
  embedToken?: string;
  fullscreenMode?: boolean;
  initialDataset?: GraphDataset;
  entranceStage?: GraphEntranceStage;
  onEnterFullscreen?: (dataset: GraphDataset) => void;
  onExitFullscreen?: () => void;
}

interface UnifiedNode {
  id: string;
  label: string;
  sublabel?: string;
  group: 'hub' | 'nikki' | 'kotoba' | 'bunpou' | 'core' | 'topic' | 'note' | 'skill';
  topic: string;
  noteId?: string;
  notionUrl?: string;
  meta?: NotionGraphNode['meta'];
  summary: { en: string; id: string; jp: string };
  x: number;
  y: number;
}

interface UnifiedEdge {
  source: string;
  target: string;
}

interface SimNode extends UnifiedNode {
  px: number;
  py: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  driftPhaseX: number;
  driftPhaseY: number;
  driftSpeed: number;
  // Continuous visual states (smoothly eased each frame — zero sudden snaps)
  visualAlpha: number;
  hoverWeight: number;
  focusWeight: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  depth: number; // 0.15 (far star) .. 1.0 (foreground dust)
  tint: 'star' | 'emerald' | 'amber';
}

const ENGINEERING_TOPICS = [
  'all',
  'Go & Microservices',
  '.NET & Architecture',
  'Japanese & Career',
  'Creative 3D & UI',
] as const;

const COPY: Record<
  Locale,
  {
    notionTab: string;
    notionShort: string;
    engTab: string;
    engShort: string;
    liveLabel: string;
    pocLabel: string;
    hintNotion: string;
    hintEng: string;
    hintFullscreen: string;
    reset: string;
    refresh: string;
    fullscreen: string;
    backToNotes: string;
    clearFocus: string;
    openNote: string;
    openNotion: string;
    connectedNodes: string;
    constellationOf: string;
    legendHub: string;
    legendNikki: string;
    legendKotoba: string;
    legendBunpou: string;
    legendBridge: string;
    legendCore: string;
    legendTopic: string;
    legendNote: string;
    legendSkill: string;
    allContexts: string;
    allTopics: string;
    filtersLabel: string;
    controlsLabel: string;
  }
> = {
  en: {
    notionTab: '~日記毎日 · Nikki ↔ Kotoba',
    notionShort: '~日記毎日',
    engTab: 'Engineering Index',
    engShort: 'Engineering',
    liveLabel: 'Live Notion',
    pocLabel: 'Notion Snapshot',
    hintNotion:
      'Float & drag with subtle weight · Hover gently to highlight links · Open Space View for constellation zoom',
    hintEng:
      'Float & drag nodes · Hover gently to inspect · Click any NT-0x note node to read or expand to Space View',
    hintFullscreen:
      'Click any star to zoom into its constellation · Drag gently to pull · Drag empty space to pan · Esc to release',
    reset: 'Reset',
    refresh: 'Sync',
    fullscreen: 'Space View',
    backToNotes: 'Notes',
    clearFocus: 'Clear Focus',
    openNote: 'Open Note',
    openNotion: 'Open in Notion',
    connectedNodes: 'Bound Constellation',
    constellationOf: 'Constellation',
    legendHub: 'Hub',
    legendNikki: 'Nikki Entry',
    legendKotoba: 'Kotoba',
    legendBunpou: 'Bunpou',
    legendBridge: 'Bridge (2+ Nikki)',
    legendCore: 'Core Hub',
    legendTopic: 'Topic Track',
    legendNote: 'Readable Note',
    legendSkill: 'Architecture Node',
    allContexts: 'All Contexts',
    allTopics: 'All Topics',
    filtersLabel: 'Filter',
    controlsLabel: 'Controls',
  },
  id: {
    notionTab: '~日記毎日 · Nikki ↔ Kotoba',
    notionShort: '~日記毎日',
    engTab: 'Indeks Engineering',
    engShort: 'Engineering',
    liveLabel: 'Notion Live',
    pocLabel: 'Snapshot Notion',
    hintNotion:
      'Node mengambang tanpa gravitasi · Hover perlahan untuk sorot relasi · Buka Layar Penuh untuk mode rasi bintang',
    hintEng:
      'Seret node perlahan · Hover untuk ringkasan · Klik NT-0x untuk membaca atau buka Layar Penuh',
    hintFullscreen:
      'Klik satu node untuk zoom ke jalur rasi bintang · Seret node perlahan · Seret ruang kosong untuk geser · Esc untuk lepas fokus',
    reset: 'Reset',
    refresh: 'Sinkron',
    fullscreen: 'Layar Penuh',
    backToNotes: 'Catatan',
    clearFocus: 'Lepas Fokus',
    openNote: 'Baca Catatan',
    openNotion: 'Buka di Notion',
    connectedNodes: 'Jalur Rasi Terhubung',
    constellationOf: 'Rasi Bintang',
    legendHub: 'Hub',
    legendNikki: 'Entri Nikki',
    legendKotoba: 'Kotoba',
    legendBunpou: 'Bunpou',
    legendBridge: 'Bridge (2+ Nikki)',
    legendCore: 'Pusat',
    legendTopic: 'Topik',
    legendNote: 'Catatan (Klik)',
    legendSkill: 'Konsep Teknis',
    allContexts: 'Semua Konteks',
    allTopics: 'Semua Topik',
    filtersLabel: 'Filter',
    controlsLabel: 'Kontrol',
  },
  jp: {
    notionTab: '~日記毎日 · 日記 ↔ 語彙',
    notionShort: '~日記毎日',
    engTab: '技術ノート',
    engShort: '技術ノート',
    liveLabel: 'Notion同期中',
    pocLabel: 'Notionスナップショット',
    hintNotion:
      '無重力のように漂うノード · ホバーで滑らかに関連表示 · 全画面で星座ズームを探索',
    hintEng:
      'ノードをゆったりドラッグ · ホバーで概要表示 · NT-0xクリックまたは全画面で探索',
    hintFullscreen:
      'ノードをクリックで星座ズーム · ゆったりドラッグ · 背景ドラッグで移動 · Escで解除',
    reset: 'リセット',
    refresh: '再同期',
    fullscreen: '全画面探索',
    backToNotes: 'ノートへ戻る',
    clearFocus: 'フォーカス解除',
    openNote: 'ノートを開く',
    openNotion: 'Notionで開く',
    connectedNodes: '星座リンク',
    constellationOf: 'コンステレーション',
    legendHub: 'ハブ',
    legendNikki: '日記エントリ',
    legendKotoba: '語彙 (Kotoba)',
    legendBunpou: '文法 (Bunpou)',
    legendBridge: 'ブリッジ (複数日記)',
    legendCore: '中枢ハブ',
    legendTopic: '学習領域',
    legendNote: '記事ノード',
    legendSkill: '技術概念',
    allContexts: 'すべての文脈',
    allTopics: 'すべて',
    filtersLabel: 'フィルタ',
    controlsLabel: '操作',
  },
};

function createSpaceDust(count: number): DustParticle[] {
  const particles: DustParticle[] = [];
  for (let i = 0; i < count; i++) {
    // Deterministic-ish organic scatter
    const seed = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const r1 = seed - Math.floor(seed);
    const seed2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const r2 = seed2 - Math.floor(seed2);
    const seed3 = Math.sin(i * 419.2 + 97.1) * 43758.5453;
    const r3 = seed3 - Math.floor(seed3);

    const depth = i < count * 0.65 ? 0.16 + r3 * 0.24 : i < count * 0.9 ? 0.45 + r3 * 0.3 : 0.8 + r3 * 0.25;
    const tint: DustParticle['tint'] =
      r3 > 0.86 ? 'emerald' : r3 > 0.74 ? 'amber' : 'star';

    particles.push({
      x: r1,
      y: r2,
      vx: (r2 - 0.5) * 0.00014 * depth,
      vy: (r1 - 0.5) * 0.00012 * depth - 0.00003 * depth,
      size: depth < 0.4 ? 0.65 + r1 * 0.85 : depth < 0.78 ? 1.1 + r2 * 1.1 : 1.7 + r1 * 1.4,
      alpha: depth < 0.4 ? 0.18 + r2 * 0.34 : depth < 0.78 ? 0.16 + r1 * 0.24 : 0.12 + r2 * 0.16,
      twinklePhase: r1 * Math.PI * 2,
      twinkleSpeed: 0.008 + r2 * 0.016,
      depth,
      tint,
    });
  }
  return particles;
}

export function NeuralKnowledgeGraph({
  locale,
  isDark,
  soundEnabled,
  selectedTopic,
  onSelectTopic,
  onOpenNoteById,
  embedMode = false,
  embedToken,
  fullscreenMode = false,
  initialDataset = 'notion',
  entranceStage = 'ready',
  onEnterFullscreen,
  onExitFullscreen,
}: NeuralKnowledgeGraphProps) {
  const c = COPY[locale];
  const effectiveDark = fullscreenMode ? true : isDark;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const dustRef = useRef<DustParticle[]>(createSpaceDust(220));

  // Pointer, weighted drag, and panning refs
  const dragNodeRef = useRef<SimNode | null>(null);
  const dragTargetRef = useRef<{ x: number; y: number } | null>(null);
  const panActiveRef = useRef(false);
  const panLastScreenRef = useRef<{ x: number; y: number } | null>(null);
  const pointerDownScreenRef = useRef<{ x: number; y: number } | null>(null);

  // Delayed & eased hover refs (prevents sudden hover snaps)
  const rawHoverIdRef = useRef<string | null>(null);
  const committedHoverIdRef = useRef<string | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  // Smooth camera state (pan + zoom — eased every frame)
  const cameraRef = useRef({
    x: 0,
    y: 0,
    zoom: 1,
    targetX: 0,
    targetY: 0,
    targetZoom: 1,
  });

  // Edge visual interpolation map (for silky ease-in-out glow & fade)
  const edgeVisualRef = useRef<Map<string, { alpha: number; highlight: number }>>(new Map());

  const [dataset, setDataset] = useState<GraphDataset>(initialDataset);
  const [notionData, setNotionData] = useState<NotionGraphPayload>(NOTION_GRAPH_POC_SNAPSHOT);
  const [syncing, setSyncing] = useState(false);
  const [selectedContext, setSelectedContext] = useState<string>('all');
  const [localEngTopic, setLocalEngTopic] = useState<string>(selectedTopic);
  const [zoomReadout, setZoomReadout] = useState(100);
  const [resetSeed, setResetSeed] = useState(0);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);

  useEffect(() => {
    setDataset(initialDataset);
  }, [initialDataset]);

  const effectiveEngTopic = onSelectTopic && !fullscreenMode ? selectedTopic : localEngTopic;

  const fetchLiveNotionGraph = useCallback(
    async (forceRefresh = false) => {
      setSyncing(true);
      try {
        const headers: Record<string, string> = {};
        if (embedToken) {
          headers['x-graph-embed-token'] = embedToken;
        }
        const endpoint = forceRefresh ? '/api/notion-graph?refresh=1' : '/api/notion-graph';
        const res = await fetch(endpoint, {
          headers,
          cache: forceRefresh ? 'no-store' : 'default',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = (await res.json()) as NotionGraphPayload;
        if (Array.isArray(payload.nodes) && payload.nodes.length > 0) {
          setNotionData(payload);
        }
      } catch {
        // Retain real ~日記毎日 Hub snapshot gracefully when NOTION_TOKEN is unset or offline
      } finally {
        setSyncing(false);
      }
    },
    [embedToken]
  );

  useEffect(() => {
    void fetchLiveNotionGraph(false);
  }, [fetchLiveNotionGraph]);

  const activeGraph = useMemo<{ nodes: UnifiedNode[]; edges: UnifiedEdge[] }>(() => {
    if (dataset === 'notion') {
      return {
        nodes: notionData.nodes,
        edges: notionData.edges.map((e: NotionGraphEdge) => ({
          source: e.source,
          target: e.target,
        })),
      };
    }
    return {
      nodes: KNOWLEDGE_GRAPH_POC.nodes,
      edges: KNOWLEDGE_GRAPH_POC.edges,
    };
  }, [dataset, notionData]);

  // Structural signature so simulation only resets when node identities actually change
  const graphSignature = useMemo(
    () => `${dataset}::${activeGraph.nodes.map((n) => n.id).join('|')}`,
    [activeGraph.nodes, dataset]
  );

  const hasBunpouNodes = useMemo(
    () => dataset === 'notion' && activeGraph.nodes.some((n) => n.group === 'bunpou'),
    [activeGraph.nodes, dataset]
  );

  const [activeNodeId, setActiveNodeId] = useState<string>(
    NOTION_GRAPH_POC_SNAPSHOT.nodes[0].id
  );

  useEffect(() => {
    const stillExists = activeGraph.nodes.some((n) => n.id === activeNodeId);
    if (!stillExists && activeGraph.nodes[0]) {
      setActiveNodeId(activeGraph.nodes[0].id);
    }
    if (focusedNodeId && !activeGraph.nodes.some((n) => n.id === focusedNodeId)) {
      setFocusedNodeId(null);
    }
  }, [activeGraph.nodes, activeNodeId, focusedNodeId]);

  const activeNode = useMemo(() => {
    const targetId = fullscreenMode && focusedNodeId ? focusedNodeId : activeNodeId;
    return activeGraph.nodes.find((n) => n.id === targetId) ?? activeGraph.nodes[0];
  }, [activeGraph.nodes, activeNodeId, focusedNodeId, fullscreenMode]);

  const visibleNodeIds = useMemo(() => {
    if (dataset === 'notion') {
      if (selectedContext === 'all') {
        return new Set(activeGraph.nodes.map((n) => n.id));
      }
      const matched = new Set<string>(['hub-nikki-mainichi']);
      for (const n of activeGraph.nodes) {
        if (n.topic === selectedContext || n.meta?.categories?.includes(selectedContext)) {
          matched.add(n.id);
        }
      }
      for (const edge of activeGraph.edges) {
        if (matched.has(edge.source) && edge.source !== 'hub-nikki-mainichi') {
          matched.add(edge.target);
        }
        if (matched.has(edge.target) && edge.target !== 'hub-nikki-mainichi') {
          matched.add(edge.source);
        }
      }
      return matched;
    }

    if (effectiveEngTopic === 'all') {
      return new Set(activeGraph.nodes.map((n) => n.id));
    }
    return new Set(
      activeGraph.nodes
        .filter((n) => n.group === 'core' || n.topic === effectiveEngTopic)
        .map((n) => n.id)
    );
  }, [activeGraph, dataset, effectiveEngTopic, selectedContext]);

  const adjacencyMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const edge of activeGraph.edges) {
      if (!map.has(edge.source)) map.set(edge.source, new Set());
      if (!map.has(edge.target)) map.set(edge.target, new Set());
      map.get(edge.source)!.add(edge.target);
      map.get(edge.target)!.add(edge.source);
    }
    return map;
  }, [activeGraph.edges]);

  const connectedNeighbors = useMemo(() => {
    if (!activeNode) return [];
    const ids = adjacencyMap.get(activeNode.id);
    if (!ids) return [];
    return activeGraph.nodes.filter((n) => ids.has(n.id));
  }, [activeGraph.nodes, activeNode, adjacencyMap]);

  // Keep reactive props/state in refs so hover/focus/filter/theme NEVER tear down or reset the canvas simulation!
  const activeGraphRef = useRef(activeGraph);
  const visibleNodeIdsRef = useRef(visibleNodeIds);
  const adjacencyMapRef = useRef(adjacencyMap);
  const activeNodeIdRef = useRef(activeNodeId);
  const focusedNodeIdRef = useRef(focusedNodeId);
  const effectiveDarkRef = useRef(effectiveDark);
  const soundEnabledRef = useRef(soundEnabled);
  const fullscreenModeRef = useRef(fullscreenMode);
  const entranceStageRef = useRef<GraphEntranceStage>(entranceStage);
  const onOpenNoteByIdRef = useRef(onOpenNoteById);
  const introAnimRef = useRef({
    active: false,
    startTime: 0,
    duration: 1350,
    alpha: entranceStage === 'standby' && fullscreenMode ? 0 : 1,
    dustReveal: entranceStage === 'standby' && fullscreenMode ? 0 : 1,
  });

  activeGraphRef.current = activeGraph;
  visibleNodeIdsRef.current = visibleNodeIds;
  adjacencyMapRef.current = adjacencyMap;
  activeNodeIdRef.current = activeNodeId;
  focusedNodeIdRef.current = focusedNodeId;
  effectiveDarkRef.current = effectiveDark;
  soundEnabledRef.current = soundEnabled;
  fullscreenModeRef.current = fullscreenMode;
  entranceStageRef.current = entranceStage;
  onOpenNoteByIdRef.current = onOpenNoteById;

  // Orchestrate cinematic deep-space camera dive (standby -> zooming -> ready) without resetting nodes
  useEffect(() => {
    const cam = cameraRef.current;
    if (!fullscreenMode) {
      introAnimRef.current = {
        active: false,
        startTime: 0,
        duration: 1350,
        alpha: 1,
        dustReveal: 1,
      };
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (entranceStage === 'standby') {
      cam.x = 0;
      cam.y = 0;
      cam.targetX = 0;
      cam.targetY = 0;
      cam.zoom = reducedMotion ? 1 : 0.36;
      cam.targetZoom = reducedMotion ? 1 : 0.36;
      introAnimRef.current = {
        active: false,
        startTime: 0,
        duration: 1350,
        alpha: reducedMotion ? 1 : 0,
        dustReveal: reducedMotion ? 1 : 0,
      };
      return;
    }

    if (entranceStage === 'zooming') {
      if (reducedMotion) {
        cam.zoom = 1;
        cam.targetZoom = 1;
        introAnimRef.current = {
          active: false,
          startTime: 0,
          duration: 1350,
          alpha: 1,
          dustReveal: 1,
        };
        setZoomReadout(100);
        return;
      }

      if (cam.zoom > 0.65) {
        cam.zoom = 0.36;
      }
      cam.x = 0;
      cam.y = 0;
      cam.targetX = 0;
      cam.targetY = 0;
      cam.targetZoom = 1;
      introAnimRef.current = {
        active: true,
        startTime: performance.now(),
        duration: 1350,
        alpha: 0,
        dustReveal: 0,
      };
      setZoomReadout(100);
      return;
    }

    // entranceStage === 'ready'
    if (!introAnimRef.current.active) {
      introAnimRef.current.alpha = 1;
      introAnimRef.current.dustReveal = 1;
      if (cam.targetZoom < 0.65) {
        cam.targetZoom = 1;
      }
    }
  }, [fullscreenMode, entranceStage]);

  // Frame camera smoothly onto a focused constellation (Fullscreen mode only)
  const frameConstellation = useCallback((nodeId: string | null) => {
    const container = containerRef.current;
    if (!container) return;
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    const cam = cameraRef.current;

    if (!nodeId) {
      cam.targetX = 0;
      cam.targetY = 0;
      cam.targetZoom = 1;
      setZoomReadout(100);
      return;
    }

    const nodes = nodesRef.current;
    const focusNode = nodes.find((n) => n.id === nodeId);
    if (!focusNode) return;

    const neighborIds = adjacencyMapRef.current.get(nodeId) ?? new Set<string>();
    const cluster = [focusNode, ...nodes.filter((n) => neighborIds.has(n.id))];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of cluster) {
      if (n.px < minX) minX = n.px;
      if (n.px > maxX) maxX = n.px;
      if (n.py < minY) minY = n.py;
      if (n.py > maxY) maxY = n.py;
    }

    // Weight centroid slightly toward the clicked parent star so it feels anchored
    const boxCenterX = (minX + maxX) * 0.5;
    const boxCenterY = (minY + maxY) * 0.5;
    const targetWorldX = focusNode.px * 0.45 + boxCenterX * 0.55;
    const targetWorldY = focusNode.py * 0.45 + boxCenterY * 0.55;

    // Reserve gentle breathing room on the right for the vertical controls rail & bottom-left inspector
    const rightRailReserve = width >= 768 ? 170 : 76;
    const usableW = Math.max(240, width - rightRailReserve - 80);
    const usableH = Math.max(240, height - 170);
    const spanX = Math.max(150, maxX - minX + 130);
    const spanY = Math.max(150, maxY - minY + 130);

    const fitZoom = Math.min(usableW / spanX, usableH / spanY);
    const targetZoom = Math.max(1.38, Math.min(2.15, Number(fitZoom.toFixed(2))));

    // Offset slightly left so the focused constellation stays balanced beside the right vertical controls
    const horizontalBias = width >= 768 ? -rightRailReserve * 0.34 : 0;
    const verticalBias = -24;

    cam.targetZoom = targetZoom;
    cam.targetX = width / 2 + horizontalBias - targetWorldX;
    cam.targetY = height / 2 + verticalBias - targetWorldY;
    setZoomReadout(Math.round(targetZoom * 100));
  }, []);

  const focusStarNode = useCallback(
    (nodeId: string | null) => {
      setFocusedNodeId(nodeId);
      if (nodeId) {
        setActiveNodeId(nodeId);
      }
      if (fullscreenModeRef.current) {
        frameConstellation(nodeId);
      }
    },
    [frameConstellation]
  );

  // Escape key in Fullscreen: first clears star focus, second exits fullscreen back to /notes
  useEffect(() => {
    if (!fullscreenMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (focusedNodeIdRef.current) {
        playHoverTick(soundEnabledRef.current);
        focusStarNode(null);
      } else if (onExitFullscreen) {
        playKeyClick(soundEnabledRef.current);
        onExitFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreenMode, focusStarNode, onExitFullscreen]);

  const handleZoomBy = useCallback((delta: number) => {
    playHoverTick(soundEnabledRef.current);
    const cam = cameraRef.current;
    const minZ = fullscreenModeRef.current ? 0.65 : 0.75;
    const maxZ = fullscreenModeRef.current ? 2.5 : 1.45;
    cam.targetZoom = Math.max(minZ, Math.min(maxZ, Number((cam.targetZoom + delta).toFixed(2))));
    setZoomReadout(Math.round(cam.targetZoom * 100));
  }, []);

  const handleResetView = useCallback(() => {
    playKeyClick(soundEnabledRef.current);
    setFocusedNodeId(null);
    const cam = cameraRef.current;
    cam.targetX = 0;
    cam.targetY = 0;
    cam.targetZoom = 1;
    setZoomReadout(100);
    setResetSeed((s) => s + 1);
  }, []);

  // Main 60fps Zero-Gravity Simulation + Constellation Renderer
  // IMPORTANT: Only restarts node positions when graphSignature, embedMode, fullscreenMode, or resetSeed changes!
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = Math.max(320, container.clientWidth);
    let height = fullscreenMode
      ? Math.max(420, container.clientHeight || window.innerHeight)
      : embedMode
      ? 460
      : 420;

    // Reset camera gently on dataset switch or explicit reset (hold pulled-back deep-space framing during standby)
    const startPulledBack = fullscreenMode && !reducedMotion && entranceStageRef.current === 'standby';
    const initialZoom = startPulledBack ? 0.36 : 1;
    cameraRef.current = {
      x: 0,
      y: 0,
      zoom: initialZoom,
      targetX: 0,
      targetY: 0,
      targetZoom: initialZoom,
    };
    setZoomReadout(100);
    edgeVisualRef.current.clear();

    const initNodes = (w: number, h: number) => {
      const usableW = fullscreenMode && w >= 768 ? w - 150 : w;
      const offsetX = fullscreenMode && w >= 768 ? 16 : 0;

      nodesRef.current = activeGraphRef.current.nodes.map((node, idx) => {
        const isBridge =
          (node.group === 'kotoba' || node.group === 'bunpou') &&
          (node.meta?.connectionCount ?? 0) >= 2;
        const radius =
          node.group === 'hub' || node.group === 'core'
            ? fullscreenMode
              ? 13.5
              : 13
            : node.group === 'nikki' || node.group === 'topic'
            ? fullscreenMode
              ? 10.5
              : 10
            : isBridge
            ? 9.5
            : node.group === 'note'
            ? 8.5
            : 7;

        const mass =
          node.group === 'hub' || node.group === 'core'
            ? 2.4
            : node.group === 'nikki' || node.group === 'topic'
            ? 1.75
            : isBridge
            ? 1.45
            : 1.15;

        return {
          ...node,
          px: offsetX + node.x * usableW,
          py: node.y * h,
          vx: 0,
          vy: 0,
          radius,
          mass,
          driftPhaseX: idx * 1.93 + 0.4,
          driftPhaseY: idx * 2.47 + 1.1,
          driftSpeed: 0.0055 + (idx % 5) * 0.0009,
          visualAlpha: 1,
          hoverWeight: 0,
          focusWeight: 0,
        };
      });
    };

    const resize = () => {
      const prevW = width;
      const prevH = height;
      width = Math.max(320, container.clientWidth);
      height = fullscreenMode
        ? Math.max(420, container.clientHeight || window.innerHeight)
        : embedMode
        ? Math.max(380, Math.min(540, window.innerHeight - 210))
        : width < 640
        ? 360
        : 440;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (nodesRef.current.length === 0) {
        initNodes(width, height);
      } else if (prevW > 0 && prevH > 0) {
        const sx = width / prevW;
        const sy = height / prevH;
        for (const n of nodesRef.current) {
          n.px = Math.max(44, Math.min(width - 44, n.px * sx));
          n.py = Math.max(40, Math.min(height - 40, n.py * sy));
        }
      }
    };

    initNodes(width, height);
    resize();

    let resizeRaf = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    });
    observer.observe(container);

    const toWorld = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const cam = cameraRef.current;
      return {
        x: (sx - width / 2) / cam.zoom + width / 2 - cam.x,
        y: (sy - height / 2) / cam.zoom + height / 2 - cam.y,
        sx,
        sy,
      };
    };

    const findNodeAt = (wx: number, wy: number): SimNode | null => {
      const visible = visibleNodeIdsRef.current;
      const hitPad = fullscreenMode ? 14 : 11;
      for (let i = nodesRef.current.length - 1; i >= 0; i--) {
        const n = nodesRef.current[i];
        if (!visible.has(n.id)) continue;
        const dx = wx - n.px;
        const dy = wy - n.py;
        if (dx * dx + dy * dy <= (n.radius + hitPad) * (n.radius + hitPad)) {
          return n;
        }
      }
      return null;
    };

    // Delayed smooth hover commitment (no sudden flash when gliding cursor across nodes)
    const scheduleHoverCommit = (nextId: string | null) => {
      if (nextId === rawHoverIdRef.current) return;
      rawHoverIdRef.current = nextId;

      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }

      const delayMs = nextId ? 85 : 75;
      hoverTimerRef.current = window.setTimeout(() => {
        hoverTimerRef.current = null;
        if (committedHoverIdRef.current !== nextId) {
          committedHoverIdRef.current = nextId;
          if (nextId) {
            playHoverTick(soundEnabledRef.current);
            // Update inline inspector gently without disturbing node physics
            if (!fullscreenModeRef.current || !focusedNodeIdRef.current) {
              setActiveNodeId(nextId);
            }
          }
        }
      }, delayMs);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (introAnimRef.current.active) {
        introAnimRef.current.active = false;
        introAnimRef.current.alpha = 1;
        introAnimRef.current.dustReveal = 1;
      }
      const pt = toWorld(e.clientX, e.clientY);
      pointerDownScreenRef.current = { x: pt.sx, y: pt.sy };
      const hit = findNodeAt(pt.x, pt.y);

      if (hit) {
        dragNodeRef.current = hit;
        dragTargetRef.current = { x: pt.x, y: pt.y };
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      } else if (fullscreenModeRef.current) {
        panActiveRef.current = true;
        panLastScreenRef.current = { x: pt.sx, y: pt.sy };
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pt = toWorld(e.clientX, e.clientY);

      if (dragNodeRef.current) {
        dragTargetRef.current = { x: pt.x, y: pt.y };
        canvas.style.cursor = 'grabbing';
        return;
      }

      if (panActiveRef.current && panLastScreenRef.current) {
        const cam = cameraRef.current;
        const dx = (pt.sx - panLastScreenRef.current.x) / cam.zoom;
        const dy = (pt.sy - panLastScreenRef.current.y) / cam.zoom;
        cam.targetX += dx;
        cam.targetY += dy;
        panLastScreenRef.current = { x: pt.sx, y: pt.sy };
        canvas.style.cursor = 'grabbing';
        return;
      }

      const hit = findNodeAt(pt.x, pt.y);
      scheduleHoverCommit(hit ? hit.id : null);
      canvas.style.cursor = hit
        ? 'pointer'
        : fullscreenModeRef.current
        ? 'grab'
        : 'default';
    };

    const onPointerUp = (e: PointerEvent) => {
      const pt = toWorld(e.clientX, e.clientY);
      const down = pointerDownScreenRef.current;
      const dragged = dragNodeRef.current;
      const dist = down ? Math.hypot(pt.sx - down.x, pt.sy - down.y) : 99;

      if (dragged && dist < 6) {
        playKeyClick(soundEnabledRef.current);
        if (fullscreenModeRef.current) {
          // Fullscreen constellation click: toggle focus & zoom in on clicked star + bound neighbors
          const nextFocus = focusedNodeIdRef.current === dragged.id ? null : dragged.id;
          focusStarNode(nextFocus);
        } else {
          setActiveNodeId(dragged.id);
          if (dragged.noteId) {
            onOpenNoteByIdRef.current(dragged.noteId);
          }
        }
      } else if (!dragged && fullscreenModeRef.current && dist < 6 && focusedNodeIdRef.current) {
        // Clicking empty space in fullscreen releases constellation focus smoothly
        playHoverTick(soundEnabledRef.current);
        focusStarNode(null);
      }

      dragNodeRef.current = null;
      dragTargetRef.current = null;
      panActiveRef.current = false;
      panLastScreenRef.current = null;
      pointerDownScreenRef.current = null;

      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      canvas.style.cursor = fullscreenModeRef.current ? 'grab' : 'default';
    };

    const onPointerLeave = () => {
      if (!dragNodeRef.current) {
        scheduleHoverCommit(null);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!fullscreenModeRef.current) return;
      e.preventDefault();
      if (introAnimRef.current.active) {
        introAnimRef.current.active = false;
        introAnimRef.current.alpha = 1;
        introAnimRef.current.dustReveal = 1;
      }
      const cam = cameraRef.current;
      const delta = -Math.sign(e.deltaY) * 0.12;
      cam.targetZoom = Math.max(0.65, Math.min(2.5, Number((cam.targetZoom + delta).toFixed(2))));
      setZoomReadout(Math.round(cam.targetZoom * 100));
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    let rafId = 0;
    let step = 0;

    const tick = () => {
      step += 1;
      const nodes = nodesRef.current;
      const byId = new Map(nodes.map((n) => [n.id, n]));
      const edges = activeGraphRef.current.edges;
      const visible = visibleNodeIdsRef.current;
      const adj = adjacencyMapRef.current;
      const dark = effectiveDarkRef.current;
      const isFull = fullscreenModeRef.current;
      const focusId = isFull ? focusedNodeIdRef.current : null;
      const hoverId = committedHoverIdRef.current;
      const cam = cameraRef.current;

      // Cinematic deep-space camera zoom-in dive or normal ease-out camera glide
      let introAlpha = 1;
      let dustReveal = 1;
      const intro = introAnimRef.current;

      if (isFull && !reducedMotion && entranceStageRef.current === 'standby') {
        cam.x = 0;
        cam.y = 0;
        cam.zoom = 0.36;
        cam.targetZoom = 0.36;
        introAlpha = 0;
        dustReveal = 0;
      } else if (isFull && !reducedMotion && intro.active) {
        const elapsed = performance.now() - intro.startTime;
        const rawT = Math.max(0, Math.min(1, elapsed / intro.duration));
        // Silky quartic ease-out dive: swift glide in from deep space, weightless deceleration into constellation
        const zoomEase = 1 - Math.pow(1 - rawT, 4);
        cam.x += (cam.targetX - cam.x) * 0.08;
        cam.y += (cam.targetY - cam.y) * 0.08;
        cam.zoom = 0.36 + (1.0 - 0.36) * zoomEase;
        cam.targetZoom = 1.0;

        dustReveal = Math.min(1, rawT * 1.75);
        const nodeT = Math.max(0, Math.min(1, (rawT - 0.05) / 0.72));
        // Smoothstep fade-in so nodes bloom organically during the zoom dive
        introAlpha = nodeT * nodeT * (3 - 2 * nodeT);
        intro.alpha = introAlpha;
        intro.dustReveal = dustReveal;

        if (rawT >= 1) {
          intro.active = false;
          intro.alpha = 1;
          intro.dustReveal = 1;
          cam.zoom = 1;
          cam.targetZoom = 1;
          introAlpha = 1;
          dustReveal = 1;
        }
      } else {
        const camEase = reducedMotion ? 0.35 : 0.068;
        cam.x += (cam.targetX - cam.x) * camEase;
        cam.y += (cam.targetY - cam.y) * camEase;
        cam.zoom += (cam.targetZoom - cam.zoom) * camEase;
      }

      const usableW = isFull && width >= 768 ? width - 150 : width;
      const offsetX = isFull && width >= 768 ? 16 : 0;

      // 1. Zero-Gravity Floating Physics + Weighted Anti-Stretchy Drag
      if (!reducedMotion) {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          const homeX = offsetX + a.x * usableW;
          const homeY = a.y * height;

          if (dragNodeRef.current === a && dragTargetRef.current) {
            // Weighted viscous pull toward pointer with nonlinear resistance leash (feels heavy, not stretchy!)
            const rawDx = dragTargetRef.current.x - homeX;
            const rawDy = dragTargetRef.current.y - homeY;
            const rawDist = Math.hypot(rawDx, rawDy) || 1;
            const maxLeash = (isFull ? 165 : 115) / Math.sqrt(a.mass);
            const leashedDist = maxLeash * Math.tanh(rawDist / maxLeash);
            const constrainedX = homeX + (rawDx / rawDist) * leashedDist;
            const constrainedY = homeY + (rawDy / rawDist) * leashedDist;

            // Mass-weighted inertia: heavier nodes lag smoothly behind cursor
            const followGain = 0.16 / a.mass;
            const pullX = (constrainedX - a.px) * followGain;
            const pullY = (constrainedY - a.py) * followGain;
            a.vx = a.vx * 0.72 + pullX;
            a.vy = a.vy * 0.72 + pullY;
            a.px += a.vx;
            a.py += a.vy;
            continue;
          }

          // Ultra-gentle zero-gravity home drift (never snaps or resets simultaneously)
          const driftX = Math.sin(step * a.driftSpeed + a.driftPhaseX) * (isFull ? 14 : 9);
          const driftY = Math.cos(step * a.driftSpeed * 0.88 + a.driftPhaseY) * (isFull ? 12 : 8);

          // Gentle restoring pull divided by mass so release glides serenely back in vacuum
          a.vx += ((homeX + driftX - a.px) * 0.0022) / a.mass;
          a.vy += ((homeY + driftY - a.py) * 0.0022) / a.mass;

          // Soft personal-space repulsion so stars never crowd each other
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dx = a.px - b.px;
            const dy = a.py - b.py;
            const distSq = dx * dx + dy * dy + 0.25;
            const minDist = isFull ? 96 : 74;
            if (distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq);
              const force = ((minDist - dist) / minDist) * 0.16;
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;
              if (dragNodeRef.current !== a) {
                a.vx += fx / a.mass;
                a.vy += fy / a.mass;
              }
              if (dragNodeRef.current !== b) {
                b.vx -= fx / b.mass;
                b.vy -= fy / b.mass;
              }
            }
          }
        }

        // Subtle weighted gravitational tethers along edges (when pulling a star, bound stars gently sway with weight)
        for (const edge of edges) {
          const s = byId.get(edge.source);
          const t = byId.get(edge.target);
          if (!s || !t) continue;
          const dx = t.px - s.px;
          const dy = t.py - s.py;
          const dist = Math.hypot(dx, dy) || 1;
          const targetLen =
            s.group === 'hub' || t.group === 'hub' || s.group === 'core' || t.group === 'core'
              ? isFull
                ? 156
                : 118
              : isFull
              ? 122
              : 92;

          const pull = (dist - targetLen) * 0.0014;
          const fx = (dx / dist) * pull;
          const fy = (dy / dist) * pull;

          if (dragNodeRef.current !== s) {
            s.vx += fx / s.mass;
            s.vy += fy / s.mass;
          }
          if (dragNodeRef.current !== t) {
            t.vx -= fx / t.mass;
            t.vy -= fy / t.mass;
          }
        }

        // High zero-gravity vacuum damping (silky inertial glide, zero jitter)
        for (const n of nodes) {
          if (dragNodeRef.current === n) continue;
          n.vx *= 0.935;
          n.vy *= 0.935;
          n.px += n.vx;
          n.py += n.vy;
          if (!isFull) {
            n.px = Math.max(38, Math.min(width - 38, n.px));
            n.py = Math.max(30, Math.min(height - 34, n.py));
          }
        }
      }

      // 2. Render Background & Space Dust (Fullscreen Dark Space Environment)
      ctx.clearRect(0, 0, width, height);

      if (isFull) {
        // Deep cosmic obsidian void with subtle emerald-amber nebula glow
        const bgGrad = ctx.createRadialGradient(
          width * 0.44 + cam.x * 0.15,
          height * 0.46 + cam.y * 0.15,
          20,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.82
        );
        bgGrad.addColorStop(0, '#0A131C');
        bgGrad.addColorStop(0.45, '#05080F');
        bgGrad.addColorStop(1, '#020307');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // Subtle emerald & amber nebula wisps
        const emeraldNebula = ctx.createRadialGradient(
          width * 0.28 + cam.x * 0.12,
          height * 0.34 + cam.y * 0.12,
          0,
          width * 0.28 + cam.x * 0.12,
          height * 0.34 + cam.y * 0.12,
          width * 0.38
        );
        emeraldNebula.addColorStop(0, 'rgba(52, 245, 181, 0.055)');
        emeraldNebula.addColorStop(1, 'rgba(52, 245, 181, 0)');
        ctx.fillStyle = emeraldNebula;
        ctx.fillRect(0, 0, width, height);

        const amberNebula = ctx.createRadialGradient(
          width * 0.72 + cam.x * 0.1,
          height * 0.68 + cam.y * 0.1,
          0,
          width * 0.72 + cam.x * 0.1,
          height * 0.68 + cam.y * 0.1,
          width * 0.34
        );
        amberNebula.addColorStop(0, 'rgba(244, 124, 60, 0.045)');
        amberNebula.addColorStop(1, 'rgba(244, 124, 60, 0)');
        ctx.fillStyle = amberNebula;
        ctx.fillRect(0, 0, width, height);

        // Multi-layer Space Dust & Starfield with camera pan + radial depth zoom parallax
        const dust = dustRef.current;
        for (let i = 0; i < dust.length; i++) {
          const p = dust[i];
          if (!reducedMotion) {
            p.x = (p.x + p.vx + 1) % 1;
            p.y = (p.y + p.vy + 1) % 1;
          }

          const parallax = p.depth * 0.22;
          const baseX = ((p.x * width + cam.x * parallax) % width + width) % width;
          const baseY = ((p.y * height + cam.y * parallax) % height + height) % height;
          const depthZoom = 1 + (cam.zoom - 1) * p.depth * 0.55;
          const sx = width * 0.5 + (baseX - width * 0.5) * depthZoom;
          const sy = height * 0.5 + (baseY - height * 0.5) * depthZoom;
          const twinkle = reducedMotion
            ? 1
            : 0.65 + 0.35 * Math.sin(step * p.twinkleSpeed + p.twinklePhase);
          const alpha = p.alpha * twinkle * (focusId ? 0.78 : 1) * dustReveal;

          if (alpha <= 0.004 || sx < -8 || sx > width + 8 || sy < -8 || sy > height + 8) continue;

          ctx.beginPath();
          ctx.arc(sx, sy, p.size * (0.85 + Math.min(0.45, Math.max(0, cam.zoom - 0.36) * 0.28)), 0, Math.PI * 2);
          ctx.fillStyle =
            p.tint === 'emerald'
              ? `rgba(110, 247, 200, ${alpha})`
              : p.tint === 'amber'
              ? `rgba(248, 169, 120, ${alpha})`
              : `rgba(232, 236, 245, ${alpha})`;
          ctx.fill();
        }
      }

      // 3. Apply Smooth World Camera Transform
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-width / 2 + cam.x, -height / 2 + cam.y);

      const activeContextId = focusId ?? hoverId;
      const connectedToActive = activeContextId ? adj.get(activeContextId) : null;
      const easeRate = reducedMotion ? 0.45 : 0.078; // Smooth ~300ms ease-in-out visual blend

      // 4. Draw Edges (Constellation Paths when focused, soft eased highlight on hover)
      for (const edge of edges) {
        const s = byId.get(edge.source);
        const t = byId.get(edge.target);
        if (!s || !t) continue;

        const edgeKey = `${edge.source}->${edge.target}`;
        let ev = edgeVisualRef.current.get(edgeKey);
        if (!ev) {
          ev = { alpha: 0.2, highlight: 0 };
          edgeVisualRef.current.set(edgeKey, ev);
        }

        const bothVisible = visible.has(s.id) && visible.has(t.id);
        const isBoundToFocus =
          focusId !== null && (edge.source === focusId || edge.target === focusId);
        const isBoundToHover =
          !focusId && hoverId !== null && (edge.source === hoverId || edge.target === hoverId);
        const isHighlighted = isBoundToFocus || isBoundToHover;

        const targetHighlight = bothVisible && isHighlighted ? 1 : 0;
        const targetAlpha = !bothVisible
          ? 0.03
          : focusId !== null
          ? isBoundToFocus
            ? 0.92
            : 0.055
          : hoverId !== null
          ? isBoundToHover
            ? 0.85
            : 0.075
          : isFull
          ? 0.24
          : dark
          ? 0.17
          : 0.15;

        ev.highlight += (targetHighlight - ev.highlight) * easeRate;
        ev.alpha += (targetAlpha - ev.alpha) * easeRate;

        const effectiveEdgeAlpha = ev.alpha * introAlpha;
        if (effectiveEdgeAlpha <= 0.004) continue;

        // Constellation outer luminous halo when focused in fullscreen
        if (isFull && ev.highlight > 0.08 && focusId !== null) {
          ctx.beginPath();
          ctx.moveTo(s.px, s.py);
          ctx.lineTo(t.px, t.py);
          ctx.lineWidth = (3.4 * ev.highlight) / Math.sqrt(cam.zoom);
          ctx.strokeStyle = `rgba(52, 245, 181, ${0.18 * ev.highlight * introAlpha})`;
          ctx.stroke();
        }

        // Primary tether line
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(t.px, t.py);
        ctx.lineWidth = (1 + ev.highlight * 0.95) / Math.sqrt(cam.zoom);
        if (ev.highlight > 0.05) {
          const r = dark ? Math.round(244 + (52 - 244) * ev.highlight) : Math.round(20 + (0 - 20) * ev.highlight);
          const g = dark ? Math.round(241 + (245 - 241) * ev.highlight) : Math.round(20 + (138 - 20) * ev.highlight);
          const b = dark ? Math.round(234 + (181 - 234) * ev.highlight) : Math.round(19 + (96 - 19) * ev.highlight);
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${effectiveEdgeAlpha})`;
        } else {
          ctx.strokeStyle = dark
            ? `rgba(244, 241, 234, ${effectiveEdgeAlpha})`
            : `rgba(20, 20, 19, ${effectiveEdgeAlpha})`;
        }
        ctx.stroke();

        // Travelling starlight pulse along bound constellation lines in fullscreen
        if (isFull && isBoundToFocus && !reducedMotion && ev.highlight > 0.35 && introAlpha > 0.2) {
          const from = edge.source === focusId ? s : t;
          const to = edge.source === focusId ? t : s;
          const phase = ((step * 0.011 + (s.driftPhaseX + t.driftPhaseY) * 0.17) % 1 + 1) % 1;
          const pulseX = from.px + (to.px - from.px) * phase;
          const pulseY = from.py + (to.py - from.py) * phase;
          const pulseAlpha = Math.sin(phase * Math.PI) * 0.9 * ev.highlight * introAlpha;

          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 2.2 / Math.sqrt(cam.zoom), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(186, 255, 231, ${pulseAlpha})`;
          ctx.fill();
        }
      }

      // 5. Draw Nodes & Labels with Smooth Per-Node Easing
      for (const n of nodes) {
        const isVisible = visible.has(n.id);
        const isFocusedStar = focusId === n.id;
        const isBoundNeighbor = activeContextId !== null && Boolean(connectedToActive?.has(n.id));
        const isHoveredStar = !focusId && hoverId === n.id;
        const isPartOfActiveCluster = isFocusedStar || isHoveredStar || isBoundNeighbor;

        const targetAlpha = !isVisible
          ? 0.08
          : focusId !== null
          ? isPartOfActiveCluster
            ? 1
            : 0.11
          : hoverId !== null
          ? isPartOfActiveCluster
            ? 1
            : 0.24
          : 1;

        const targetHover = isVisible && (isHoveredStar || (hoverId === n.id && isPartOfActiveCluster)) ? 1 : 0;
        const targetFocus = isVisible && isFocusedStar ? 1 : 0;

        n.visualAlpha += (targetAlpha - n.visualAlpha) * easeRate;
        n.hoverWeight += (targetHover - n.hoverWeight) * easeRate;
        n.focusWeight += (targetFocus - n.focusWeight) * easeRate;

        const isBridge =
          (n.group === 'kotoba' || n.group === 'bunpou') && (n.meta?.connectionCount ?? 0) >= 2;

        const fill =
          n.group === 'hub' || n.group === 'core'
            ? dark
              ? '#F4F1EA'
              : '#141413'
            : n.group === 'nikki' || n.group === 'note'
            ? dark
              ? '#34F5B5'
              : '#008A60'
            : n.group === 'kotoba' || n.group === 'topic'
            ? dark
              ? '#F47C3C'
              : '#C9561E'
            : n.group === 'bunpou'
            ? dark
              ? '#38BDF8'
              : '#0284C7'
            : dark
            ? '#7C8594'
            : '#6E6B64';

        const effectiveNodeAlpha = n.visualAlpha * introAlpha;
        if (effectiveNodeAlpha <= 0.004) continue;
        ctx.globalAlpha = effectiveNodeAlpha;

        // Soft starlight corona in Fullscreen or on eased Hover/Focus
        const glowBoost = Math.max(n.hoverWeight, n.focusWeight);
        if (isFull || glowBoost > 0.05) {
          const glowRadius = n.radius * (2.2 + glowBoost * 1.4);
          const glow = ctx.createRadialGradient(n.px, n.py, n.radius * 0.2, n.px, n.py, glowRadius);
          const glowColor =
            n.group === 'nikki' || n.group === 'note'
              ? '52, 245, 181'
              : n.group === 'kotoba' || n.group === 'topic'
              ? '244, 124, 60'
              : n.group === 'bunpou'
              ? '56, 189, 248'
              : '244, 241, 234';
          glow.addColorStop(0, `rgba(${glowColor}, ${(isFull ? 0.22 : 0.08) + glowBoost * 0.24})`);
          glow.addColorStop(1, `rgba(${glowColor}, 0)`);
          ctx.beginPath();
          ctx.arc(n.px, n.py, glowRadius, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }

        // Focused constellation celestial double-ring
        if (n.focusWeight > 0.05 && isFull) {
          const breath = reducedMotion ? 0 : Math.sin(step * 0.04) * 1.6;
          ctx.beginPath();
          ctx.arc(n.px, n.py, n.radius + 9 + breath, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(52, 245, 181, ${0.42 * n.focusWeight})`;
          ctx.lineWidth = 1.25 / Math.sqrt(cam.zoom);
          ctx.stroke();

          ctx.beginPath();
          ctx.setLineDash([3, 4]);
          ctx.arc(n.px, n.py, n.radius + 16, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(244, 241, 234, ${0.28 * n.focusWeight})`;
          ctx.lineWidth = 0.9 / Math.sqrt(cam.zoom);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Subtle structural ring for Bridges, Nikki, or hovered/active nodes
        if (
          isBridge ||
          n.id === activeNodeIdRef.current ||
          n.group === 'nikki' ||
          n.group === 'note' ||
          n.hoverWeight > 0.08
        ) {
          const ringExtra = isBridge ? 5.2 : 3.8 + n.hoverWeight * 2.2;
          ctx.beginPath();
          ctx.arc(n.px, n.py, n.radius + ringExtra, 0, Math.PI * 2);
          ctx.strokeStyle = isBridge
            ? dark
              ? 'rgba(52,245,181,0.78)'
              : 'rgba(0,138,96,0.72)'
            : n.group === 'nikki' || n.group === 'note'
            ? dark
              ? `rgba(52,245,181,${0.32 + n.hoverWeight * 0.35})`
              : `rgba(0,138,96,${0.3 + n.hoverWeight * 0.35})`
            : dark
            ? `rgba(244,124,60,${0.36 + n.hoverWeight * 0.35})`
            : `rgba(201,86,30,${0.34 + n.hoverWeight * 0.35})`;
          ctx.lineWidth = (isBridge ? 1.55 : 1.15) / Math.sqrt(cam.zoom);
          ctx.stroke();
        }

        // Core star body (slight smooth expansion on hover/focus)
        const drawRadius = n.radius * (1 + n.hoverWeight * 0.14 + n.focusWeight * 0.18);
        ctx.beginPath();
        ctx.arc(n.px, n.py, drawRadius, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();

        // Crisp center pinpoint starlight in fullscreen
        if (isFull) {
          ctx.beginPath();
          ctx.arc(n.px, n.py, Math.max(1.8, drawRadius * 0.32), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.fill();
        }

        // Label (fades smoothly with node alpha; keeps crisp readability at all zooms)
        const labelAlpha =
          (focusId && !isPartOfActiveCluster ? n.visualAlpha * 0.35 : n.visualAlpha) * introAlpha;
        if (labelAlpha > 0.06) {
          ctx.globalAlpha = labelAlpha;
          const fontSize = Math.max(9.5, Math.min(12.5, 11 / Math.pow(cam.zoom, 0.35)));
          ctx.font = `${
            n.group === 'hub' ||
            n.group === 'core' ||
            n.group === 'nikki' ||
            isBridge ||
            isFocusedStar
              ? '600'
              : '500'
          } ${fontSize.toFixed(1)}px "JetBrains Mono", "Noto Sans JP", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillStyle = dark ? '#EAE6DD' : '#141413';
          ctx.fillText(n.label, n.px, n.py + drawRadius + 7);
        }
      }

      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [embedMode, focusStarNode, fullscreenMode, graphSignature, resetSeed]);

  const safeNotionHref = isSafeNotionUrl(activeNode?.notionUrl) ? activeNode.notionUrl : undefined;

  // ============================================================================
  // FULLSCREEN DEEP-SPACE CONSTELLATION STAGE (/notes/graph)
  // ============================================================================
  if (fullscreenMode) {
    const hudHidden = entranceStage === 'standby';
    const hudRevealClass = hudHidden
      ? 'opacity-0 translate-y-2 pointer-events-none'
      : entranceStage === 'zooming'
      ? 'opacity-100 translate-y-0 transition-[opacity,transform] duration-[720ms] delay-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
      : 'opacity-100 translate-y-0 transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]';

    return (
      <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#020307] text-[#F4F1EA] select-none">
        {/* Full-bleed Space Constellation Canvas */}
        <div ref={containerRef} className="absolute inset-0 h-full w-full">
          <canvas
            ref={canvasRef}
            aria-label="Fullscreen Deep-Space Neural Constellation Graph"
            className="block h-full w-full touch-none"
          />
        </div>

        {/* Top-Left Minimal Navigation & Live Context */}
        <div
          className={`pointer-events-none fixed left-4 top-4 z-20 flex flex-wrap items-center gap-2.5 sm:left-6 sm:top-5 ${hudRevealClass}`}
        >
          {onExitFullscreen && (
            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onExitFullscreen();
              }}
              className="pointer-events-auto press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#070B12]/80 px-3.5 py-2 font-mono text-xs font-semibold text-[#F4F1EA] backdrop-blur-xl transition-colors hover:border-[#34F5B5]/55 hover:text-[#34F5B5] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{c.backToNotes}</span>
            </button>
          )}

          <div className="pointer-events-auto hidden items-center gap-2 rounded-xl border border-white/10 bg-[#070B12]/72 px-3.5 py-2 font-mono text-[11px] text-[#9A9891] backdrop-blur-xl sm:inline-flex">
            <span className="font-semibold text-[#34F5B5]">
              {dataset === 'notion'
                ? notionData.source === 'notion-live'
                  ? c.liveLabel
                  : c.pocLabel
                : c.engTab}
            </span>
            {dataset === 'notion' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {notionData.stats.nikkiCount} Nikki / {notionData.stats.kotobaCount} Kotoba
                  {(notionData.stats.bunpouCount ?? 0) > 0
                    ? ` / ${notionData.stats.bunpouCount} Bunpou`
                    : ''}
                </span>
              </>
            )}
          </div>

          {focusedNodeId && (
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                focusStarNode(null);
              }}
              className="pointer-events-auto press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl border border-[#34F5B5]/35 bg-[#34F5B5]/12 px-3 py-2 font-mono text-[11px] font-semibold text-[#34F5B5] backdrop-blur-xl transition-colors hover:bg-[#34F5B5]/20 whitespace-nowrap cursor-pointer"
            >
              <Crosshair className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{c.clearFocus}</span>
              <span className="text-[10px] opacity-70">(Esc)</span>
            </button>
          )}
        </div>

        {/* Right-Side Vertical Control Dock (Dataset + Filters + Sync + Zoom + Reset) */}
        <aside
          aria-label="Graph filters and controls"
          className={`fixed right-3 top-1/2 z-20 flex max-h-[calc(100dvh-5rem)] w-[138px] -translate-y-1/2 flex-col gap-2 overflow-y-auto overscroll-contain rounded-[20px] border border-white/10 bg-[#070B12]/78 p-2 backdrop-blur-xl sm:right-5 sm:w-[162px] ${
            hudHidden
              ? 'opacity-0 translate-x-3 pointer-events-none'
              : entranceStage === 'zooming'
              ? 'opacity-100 translate-x-0 transition-[opacity,transform] duration-[720ms] delay-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
              : 'opacity-100 translate-x-0 transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
        >
          {/* Vertical Dataset Switcher (Restricted to Nikki & Engineering Index) */}
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                setFocusedNodeId(null);
                setDataset('notion');
              }}
              className={`press-scale rounded-[12px] px-2.5 py-2 text-left font-mono text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                dataset === 'notion'
                  ? 'bg-[#34F5B5] text-[#05080D]'
                  : 'text-[#9A9891] hover:bg-white/[0.06] hover:text-[#F4F1EA]'
              }`}
            >
              {c.notionShort}
            </button>
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                setFocusedNodeId(null);
                setDataset('engineering');
              }}
              className={`press-scale rounded-[12px] px-2.5 py-2 text-left font-mono text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                dataset === 'engineering'
                  ? 'bg-[#34F5B5] text-[#05080D]'
                  : 'text-[#9A9891] hover:bg-white/[0.06] hover:text-[#F4F1EA]'
              }`}
            >
              {c.engShort}
            </button>
          </div>

          <div className="h-px w-full bg-white/10" />

          {/* Vertical Filter Buttons */}
          <div className="flex flex-col gap-1">
            <span className="px-2 pt-0.5 font-mono text-[10px] font-medium text-[#767A84]">
              {c.filtersLabel}
            </span>
            {dataset === 'notion'
              ? ['all', ...notionData.categories].map((ctxName) => {
                  const active = selectedContext === ctxName;
                  return (
                    <button
                      key={ctxName}
                      type="button"
                      onClick={() => {
                        playHoverTick(soundEnabled);
                        setSelectedContext(ctxName);
                      }}
                      title={ctxName === 'all' ? c.allContexts : ctxName}
                      className={`press-scale rounded-[10px] px-2.5 py-1.5 text-left font-mono text-[11px] font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                        active
                          ? 'bg-white/14 text-[#34F5B5]'
                          : 'text-[#9A9891] hover:bg-white/[0.05] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {ctxName === 'all' ? c.allContexts : ctxName}
                    </button>
                  );
                })
              : ENGINEERING_TOPICS.map((topic) => {
                  const active = effectiveEngTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        playHoverTick(soundEnabled);
                        setLocalEngTopic(topic);
                      }}
                      title={topic === 'all' ? c.allTopics : topic}
                      className={`press-scale rounded-[10px] px-2.5 py-1.5 text-left font-mono text-[11px] font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                        active
                          ? 'bg-white/14 text-[#34F5B5]'
                          : 'text-[#9A9891] hover:bg-white/[0.05] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {topic === 'all' ? c.allTopics : topic}
                    </button>
                  );
                })}
          </div>

          <div className="h-px w-full bg-white/10" />

          {/* Vertical Action Controls: Sync, Zoom In, Zoom %, Zoom Out, Reset */}
          <div className="flex flex-col gap-1">
            <span className="px-2 pt-0.5 font-mono text-[10px] font-medium text-[#767A84]">
              {c.controlsLabel}
            </span>

            {dataset === 'notion' && (
              <button
                type="button"
                disabled={syncing}
                onClick={() => {
                  playKeyClick(soundEnabled);
                  void fetchLiveNotionGraph(true);
                }}
                className="press-scale subtle-neon-ring inline-flex items-center justify-between rounded-[11px] border border-white/10 bg-white/[0.03] px-2.5 py-2 font-mono text-[11px] font-medium text-[#F4F1EA] transition-colors hover:border-[#34F5B5]/50 hover:text-[#34F5B5] disabled:opacity-50 cursor-pointer"
              >
                <span>{c.refresh}</span>
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
                  strokeWidth={1.75}
                />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleZoomBy(0.2)}
              aria-label="Zoom in constellation"
              className="press-scale subtle-neon-ring inline-flex items-center justify-between rounded-[11px] border border-white/10 bg-white/[0.03] px-2.5 py-2 font-mono text-[11px] font-medium text-[#F4F1EA] transition-colors hover:border-[#34F5B5]/50 hover:text-[#34F5B5] cursor-pointer"
            >
              <span>Zoom +</span>
              <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>

            <div className="px-2 py-0.5 text-center font-mono text-[10.5px] tabular-nums text-[#8B909C]">
              {zoomReadout}%
            </div>

            <button
              type="button"
              onClick={() => handleZoomBy(-0.2)}
              aria-label="Zoom out constellation"
              className="press-scale subtle-neon-ring inline-flex items-center justify-between rounded-[11px] border border-white/10 bg-white/[0.03] px-2.5 py-2 font-mono text-[11px] font-medium text-[#F4F1EA] transition-colors hover:border-[#34F5B5]/50 hover:text-[#34F5B5] cursor-pointer"
            >
              <span>Zoom -</span>
              <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={handleResetView}
              className="press-scale subtle-neon-ring inline-flex items-center justify-between rounded-[11px] border border-white/10 bg-white/[0.03] px-2.5 py-2 font-mono text-[11px] font-medium text-[#F4F1EA] transition-colors hover:border-[#F47C3C]/50 hover:text-[#F47C3C] cursor-pointer"
            >
              <span>{c.reset}</span>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </aside>

        {/* Bottom-Left Focused Star / Constellation Inspector */}
        {activeNode && (
          <div
            className={`fixed bottom-4 left-4 z-20 max-w-[calc(100vw-11rem)] rounded-[20px] border border-white/10 bg-[#070B12]/80 p-4 backdrop-blur-xl sm:bottom-5 sm:left-6 sm:max-w-[440px] ${
              hudHidden
                ? 'pointer-events-none opacity-0 translate-y-3'
                : entranceStage === 'zooming'
                ? 'pointer-events-auto opacity-100 translate-y-0 transition-[opacity,transform] duration-[720ms] delay-[580ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                : 'pointer-events-auto opacity-100 translate-y-0 transition-[opacity,transform] duration-300 ease-out'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="font-semibold text-[#34F5B5]">{activeNode.label}</span>
                  {activeNode.meta?.hiragana && (
                    <span className="text-[#B9B5AA]">
                      ({activeNode.meta.hiragana}
                      {activeNode.meta.romaji ? ` · ${activeNode.meta.romaji}` : ''})
                    </span>
                  )}
                  {activeNode.meta?.jlpt && (
                    <span className="font-semibold text-[#F47C3C]">{activeNode.meta.jlpt}</span>
                  )}
                  {(activeNode.group === 'kotoba' || activeNode.group === 'bunpou') &&
                    (activeNode.meta?.connectionCount ?? 0) >= 2 && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#34F5B5]">
                        <Sparkles className="h-3 w-3" strokeWidth={1.75} />
                        Bridge
                      </span>
                    )}
                </div>

                <p className="text-xs leading-relaxed text-[#B9B5AA]">
                  {activeNode.summary[locale]}
                </p>
              </div>

              {focusedNodeId && (
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    focusStarNode(null);
                  }}
                  aria-label={c.clearFocus}
                  className="press-scale shrink-0 rounded-lg p-1 text-[#8B909C] transition-colors hover:bg-white/10 hover:text-[#F4F1EA] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            {connectedNeighbors.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2.5">
                <span className="font-mono text-[10px] text-[#7E8490]">{c.connectedNodes}:</span>
                {connectedNeighbors.slice(0, 10).map((neighbor) => (
                  <button
                    key={neighbor.id}
                    type="button"
                    onClick={() => {
                      playHoverTick(soundEnabled);
                      focusStarNode(neighbor.id);
                    }}
                    className="press-scale rounded-lg border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono text-[10.5px] text-[#EAE6DD] transition-colors hover:border-[#34F5B5]/60 hover:text-[#34F5B5] cursor-pointer"
                  >
                    {neighbor.label}
                  </button>
                ))}
              </div>
            )}

            {(activeNode.noteId || safeNotionHref) && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {activeNode.noteId && (
                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick(soundEnabled);
                      onOpenNoteById(activeNode.noteId!);
                    }}
                    className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl bg-[#34F5B5] px-3 py-1.5 text-xs font-semibold text-[#05080D] transition-colors hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{c.openNote}</span>
                  </button>
                )}

                {safeNotionHref && (
                  <a
                    href={safeNotionHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playHoverTick(soundEnabled)}
                    className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl border border-white/16 px-3 py-1.5 text-xs font-semibold text-[#F4F1EA] transition-colors hover:border-[#34F5B5] hover:text-[#34F5B5] whitespace-nowrap"
                  >
                    <span>{c.openNotion}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                )}
              </div>
            )}

            <p className="mt-2.5 hidden font-mono text-[10px] text-[#6B717D] sm:block">
              {c.hintFullscreen}
            </p>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // INLINE MODE (Inside /notes & Notion Embed)
  // ============================================================================
  return (
    <div className="space-y-4">
      {/* Top Dataset Switcher + Graph Controls */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            {!embedMode && (
              <div className="inline-flex gap-1 rounded-lg bg-[#E5E0D5]/85 p-0.5 dark:bg-[#0D1015]">
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setDataset('notion');
                  }}
                  className={`press-scale rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    dataset === 'notion'
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {c.notionTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setDataset('engineering');
                  }}
                  className={`press-scale rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    dataset === 'engineering'
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {c.engTab}
                </button>
              </div>
            )}

            {dataset === 'notion' && (
              <span className="font-mono text-[11px] font-medium tabular-nums text-[#52504A] dark:text-[#9A9891]">
                <span className="font-semibold text-[#008A60] dark:text-[#34F5B5]">
                  {notionData.source === 'notion-live' ? c.liveLabel : c.pocLabel}
                </span>
                {' · '}
                {notionData.stats.nikkiCount} Nikki / {notionData.stats.kotobaCount} Kotoba
                {(notionData.stats.bunpouCount ?? 0) > 0
                  ? ` / ${notionData.stats.bunpouCount} Bunpou`
                  : ''}
              </span>
            )}
          </div>
          <p className="text-xs text-[#52504A] dark:text-[#9A9891]">
            {dataset === 'notion' ? c.hintNotion : c.hintEng}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {dataset === 'notion' && (
            <button
              type="button"
              disabled={syncing}
              onClick={() => {
                playKeyClick(soundEnabled);
                void fetchLiveNotionGraph(true);
              }}
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/14 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#141413] transition-colors hover:border-[#008A60] disabled:opacity-50 dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] cursor-pointer"
            >
              <RefreshCw
                className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`}
                strokeWidth={1.75}
              />
              <span>{c.refresh}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleZoomBy(0.15)}
            aria-label="Zoom in knowledge graph"
            className="press-scale subtle-neon-ring inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#141413]/14 text-[#141413] transition-colors hover:border-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => handleZoomBy(-0.15)}
            aria-label="Zoom out knowledge graph"
            className="press-scale subtle-neon-ring inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#141413]/14 text-[#141413] transition-colors hover:border-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={handleResetView}
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/14 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#141413] transition-colors hover:border-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
            <span>{c.reset}</span>
          </button>

          {!embedMode && onEnterFullscreen && (
            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onEnterFullscreen(dataset);
              }}
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#F4F1EA] transition-colors hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" strokeWidth={1.75} />
              <span>{c.fullscreen}</span>
            </button>
          )}
        </div>
      </div>

      {/* Dataset-Specific Filter Bar */}
      {dataset === 'notion' && notionData.categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {['all', ...notionData.categories].map((ctxName) => {
            const active = selectedContext === ctxName;
            return (
              <button
                key={ctxName}
                type="button"
                onClick={() => {
                  playHoverTick(soundEnabled);
                  setSelectedContext(ctxName);
                }}
                className={`press-scale rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                    : 'border border-[#141413]/12 text-[#52504A] hover:text-[#141413] dark:border-white/12 dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                }`}
              >
                {ctxName === 'all' ? c.allContexts : ctxName}
              </button>
            );
          })}
        </div>
      )}

      {dataset === 'engineering' && (
        <div className="flex flex-wrap gap-1.5">
          {ENGINEERING_TOPICS.map((topic) => {
            const active = effectiveEngTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => {
                  playHoverTick(soundEnabled);
                  if (onSelectTopic) {
                    onSelectTopic(topic);
                  } else {
                    setLocalEngTopic(topic);
                  }
                }}
                className={`press-scale rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                    : 'border border-[#141413]/12 text-[#52504A] hover:text-[#141413] dark:border-white/12 dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                }`}
              >
                {topic === 'all' ? c.allTopics : topic}
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive 2D Force Graph Viewport */}
      <div
        ref={containerRef}
        className="lcd-grid-bg relative overflow-hidden rounded-[20px] border border-[#141413]/12 bg-[#ECE7DC]/70 dark:border-white/10 dark:bg-[#0A0D12]/90"
      >
        <canvas
          ref={canvasRef}
          aria-label="Interactive 2D Notion Neural Knowledge Graph"
          className="block w-full touch-none"
        />

        {/* Inline Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#141413]/10 bg-[#FAF8F3]/80 px-4 py-2.5 font-mono text-[10.5px] text-[#52504A] dark:border-white/10 dark:bg-[#0D1015]/85 dark:text-[#9A9891]">
          {dataset === 'notion' ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#141413] dark:bg-[#F4F1EA]" />
                {c.legendHub}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#008A60] dark:bg-[#34F5B5]" />
                {c.legendNikki}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C9561E] dark:bg-[#F47C3C]" />
                {c.legendKotoba}
              </span>
              {hasBunpouNodes && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0284C7] dark:bg-[#38BDF8]" />
                  {c.legendBunpou}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-[#008A60] bg-[#C9561E] dark:border-[#34F5B5] dark:bg-[#F47C3C]" />
                {c.legendBridge}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#141413] dark:bg-[#F4F1EA]" />
                {c.legendCore}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C9561E] dark:bg-[#F47C3C]" />
                {c.legendTopic}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#008A60] dark:bg-[#34F5B5]" />
                {c.legendNote}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#6E6B64] dark:bg-[#7C8594]" />
                {c.legendSkill}
              </span>
            </div>
          )}
          <span className="tabular-nums">Zoom {zoomReadout}%</span>
        </div>
      </div>

      {/* Selected Node Inspector + Direct Backlink Navigation */}
      {activeNode && (
        <div className="flex flex-col justify-between gap-4 rounded-[18px] border border-[#141413]/10 bg-[#FAF8F3]/75 p-4 sm:flex-row sm:items-start dark:border-white/10 dark:bg-[#0D1015]/85">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="font-semibold text-[#008A60] dark:text-[#34F5B5]">
                {activeNode.label}
              </span>
              {activeNode.meta?.hiragana && (
                <span className="text-[#52504A] dark:text-[#B9B5AA]">
                  ({activeNode.meta.hiragana}
                  {activeNode.meta.romaji ? ` · ${activeNode.meta.romaji}` : ''})
                </span>
              )}
              {activeNode.meta?.jlpt && (
                <span className="font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                  {activeNode.meta.jlpt}
                </span>
              )}
              {(activeNode.group === 'kotoba' || activeNode.group === 'bunpou') &&
                (activeNode.meta?.connectionCount ?? 0) >= 2 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#008A60] dark:text-[#34F5B5]">
                    <Sparkles className="h-3 w-3" strokeWidth={1.75} />
                    Bridge
                  </span>
                )}
            </div>

            <p className="text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
              {activeNode.summary[locale]}
            </p>

            {connectedNeighbors.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-mono text-[10px] text-[#76736B] dark:text-[#848179]">
                  {c.connectedNodes}:
                </span>
                {connectedNeighbors.map((neighbor) => (
                  <button
                    key={neighbor.id}
                    type="button"
                    onClick={() => {
                      playHoverTick(soundEnabled);
                      setActiveNodeId(neighbor.id);
                    }}
                    className="press-scale rounded-md border border-[#141413]/12 px-2 py-0.5 font-mono text-[10.5px] text-[#141413] transition-colors hover:border-[#008A60] dark:border-white/12 dark:text-[#EAE6DD] dark:hover:border-[#34F5B5] cursor-pointer"
                  >
                    {neighbor.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 self-start">
            {activeNode.noteId && (
              <button
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  onOpenNoteById(activeNode.noteId!);
                }}
                className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-[#F4F1EA] transition-colors hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{c.openNote}</span>
              </button>
            )}

            {safeNotionHref && (
              <a
                href={safeNotionHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playHoverTick(soundEnabled)}
                className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl border border-[#141413]/16 px-3.5 py-2 text-xs font-semibold text-[#141413] transition-colors hover:border-[#008A60] hover:text-[#008A60] dark:border-white/16 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:text-[#34F5B5] whitespace-nowrap"
              >
                <span>{c.openNotion}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
