import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  RefreshCw,
  RotateCcw,
  Sparkles,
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

interface NeuralKnowledgeGraphProps {
  locale: Locale;
  isDark: boolean;
  soundEnabled: boolean;
  selectedTopic: string;
  onSelectTopic?: (topic: string) => void;
  onOpenNoteById: (noteId: string) => void;
  embedMode?: boolean;
  embedToken?: string;
}

type GraphDataset = 'notion' | 'engineering';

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
    engTab: string;
    liveLabel: string;
    pocLabel: string;
    hintNotion: string;
    hintEng: string;
    reset: string;
    refresh: string;
    openNote: string;
    openNotion: string;
    connectedNodes: string;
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
  }
> = {
  en: {
    notionTab: '~日記毎日 · Nikki ↔ Kotoba',
    engTab: 'Engineering Index',
    liveLabel: 'Live Notion',
    pocLabel: 'Notion Snapshot',
    hintNotion: 'Drag nodes to explore · Hover to highlight links · Click any node to inspect backlinks',
    hintEng: 'Drag nodes to explore connections · Hover to inspect · Click any NT-0x note node to read',
    reset: 'Reset',
    refresh: 'Sync',
    openNote: 'Open Note',
    openNotion: 'Open in Notion',
    connectedNodes: 'Linked Nodes',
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
  },
  id: {
    notionTab: '~日記毎日 · Nikki ↔ Kotoba',
    engTab: 'Indeks Engineering',
    liveLabel: 'Notion Live',
    pocLabel: 'Snapshot Notion',
    hintNotion: 'Seret node untuk eksplorasi · Hover untuk sorot relasi · Klik node untuk cek backlink',
    hintEng: 'Seret node untuk menjelajahi koneksi · Hover untuk ringkasan · Klik node NT-0x untuk membaca',
    reset: 'Reset',
    refresh: 'Sinkron',
    openNote: 'Baca Catatan',
    openNotion: 'Buka di Notion',
    connectedNodes: 'Node Terhubung',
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
  },
  jp: {
    notionTab: '~日記毎日 · 日記 ↔ 語彙',
    engTab: '技術ノート',
    liveLabel: 'Notion同期中',
    pocLabel: 'Notionスナップショット',
    hintNotion: 'ノードをドラッグして探索 · ホバーで関連表示 · クリックで詳細とバックリンク確認',
    hintEng: 'ノードをドラッグして関連性を探索 · ホバーで概要表示 · NT-0xクリックで記事を開く',
    reset: 'リセット',
    refresh: '再同期',
    openNote: 'ノートを開く',
    openNotion: 'Notionで開く',
    connectedNodes: '接続ノード',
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
  },
};

export function NeuralKnowledgeGraph({
  locale,
  isDark,
  soundEnabled,
  selectedTopic,
  onSelectTopic,
  onOpenNoteById,
  embedMode = false,
  embedToken,
}: NeuralKnowledgeGraphProps) {
  const c = COPY[locale];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const dragNodeRef = useRef<SimNode | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const zoomRef = useRef(1);

  const [dataset, setDataset] = useState<GraphDataset>('notion');
  const [notionData, setNotionData] = useState<NotionGraphPayload>(NOTION_GRAPH_POC_SNAPSHOT);
  const [syncing, setSyncing] = useState(false);
  const [selectedContext, setSelectedContext] = useState<string>('all');
  const [localEngTopic, setLocalEngTopic] = useState<string>(selectedTopic);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [resetSeed, setResetSeed] = useState(0);

  const effectiveEngTopic = onSelectTopic ? selectedTopic : localEngTopic;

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
  }, [activeGraph.nodes, activeNodeId]);

  const activeNode = useMemo(
    () => activeGraph.nodes.find((n) => n.id === activeNodeId) ?? activeGraph.nodes[0],
    [activeGraph.nodes, activeNodeId]
  );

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

  zoomRef.current = zoomLevel;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = Math.max(320, container.clientWidth);
    let height = embedMode ? 460 : 420;

    const initNodes = (w: number, h: number) => {
      nodesRef.current = activeGraph.nodes.map((node) => {
        const isBridge =
          (node.group === 'kotoba' || node.group === 'bunpou') &&
          (node.meta?.connectionCount ?? 0) >= 2;
        return {
          ...node,
          px: node.x * w,
          py: node.y * h,
          vx: 0,
          vy: 0,
          radius:
            node.group === 'hub' || node.group === 'core'
              ? 14
              : node.group === 'nikki' || node.group === 'topic'
              ? 10.5
              : isBridge
              ? 10
              : node.group === 'note'
              ? 8.5
              : 7.5,
        };
      });
    };

    const resize = () => {
      width = Math.max(320, container.clientWidth);
      height = embedMode
        ? Math.max(380, Math.min(540, window.innerHeight - 210))
        : width < 640
        ? 350
        : 430;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodesRef.current.length === 0) {
        initNodes(width, height);
      } else {
        for (const n of nodesRef.current) {
          n.px = Math.max(40, Math.min(width - 40, n.px));
          n.py = Math.max(36, Math.min(height - 36, n.py));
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
      const z = zoomRef.current;
      return {
        x: (sx - width / 2) / z + width / 2,
        y: (sy - height / 2) / z + height / 2,
      };
    };

    const findNodeAt = (wx: number, wy: number): SimNode | null => {
      for (let i = nodesRef.current.length - 1; i >= 0; i--) {
        const n = nodesRef.current[i];
        if (!visibleNodeIds.has(n.id)) continue;
        const dx = wx - n.px;
        const dy = wy - n.py;
        if (dx * dx + dy * dy <= (n.radius + 11) * (n.radius + 11)) {
          return n;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      const pt = toWorld(e.clientX, e.clientY);
      pointerDownPosRef.current = pt;
      const hit = findNodeAt(pt.x, pt.y);
      if (hit) {
        dragNodeRef.current = hit;
        setActiveNodeId(hit.id);
        canvas.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pt = toWorld(e.clientX, e.clientY);
      if (dragNodeRef.current) {
        dragNodeRef.current.px = Math.max(36, Math.min(width - 36, pt.x));
        dragNodeRef.current.py = Math.max(36, Math.min(height - 36, pt.y));
        dragNodeRef.current.vx = 0;
        dragNodeRef.current.vy = 0;
        canvas.style.cursor = 'grabbing';
        return;
      }

      const hit = findNodeAt(pt.x, pt.y);
      const nextId = hit ? hit.id : null;
      if (nextId !== hoveredIdRef.current) {
        hoveredIdRef.current = nextId;
        if (hit) {
          playHoverTick(soundEnabled);
          setActiveNodeId(hit.id);
        }
      }
      canvas.style.cursor = hit ? 'pointer' : 'default';
    };

    const onPointerUp = (e: PointerEvent) => {
      const pt = toWorld(e.clientX, e.clientY);
      const down = pointerDownPosRef.current;
      const dragged = dragNodeRef.current;

      if (dragged && down) {
        const dist = Math.hypot(pt.x - down.x, pt.y - down.y);
        if (dist < 6 && dragged.noteId) {
          playKeyClick(soundEnabled);
          onOpenNoteById(dragged.noteId);
        }
      }

      dragNodeRef.current = null;
      pointerDownPosRef.current = null;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    let rafId = 0;
    let step = 0;

    const tick = () => {
      step += 1;
      const nodes = nodesRef.current;
      const byId = new Map(nodes.map((n) => [n.id, n]));

      if (!reducedMotion) {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          if (dragNodeRef.current === a) continue;

          const homeX = a.x * width;
          const homeY = a.y * height;
          a.vx += (homeX - a.px) * 0.012;
          a.vy += (homeY - a.py) * 0.012;

          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dx = a.px - b.px;
            const dy = a.py - b.py;
            const distSq = dx * dx + dy * dy + 0.1;
            const minDist = 76;
            if (distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq);
              const force = ((minDist - dist) / minDist) * 0.44;
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;
              if (dragNodeRef.current !== a) {
                a.vx += fx;
                a.vy += fy;
              }
              if (dragNodeRef.current !== b) {
                b.vx -= fx;
                b.vy -= fy;
              }
            }
          }

          a.vx += Math.sin(step * 0.016 + i * 1.6) * 0.014;
          a.vy += Math.cos(step * 0.015 + i * 1.2) * 0.014;
        }

        for (const edge of activeGraph.edges) {
          const s = byId.get(edge.source);
          const t = byId.get(edge.target);
          if (!s || !t) continue;
          const dx = t.px - s.px;
          const dy = t.py - s.py;
          const dist = Math.hypot(dx, dy) || 1;
          const targetLen =
            s.group === 'hub' || t.group === 'hub' || s.group === 'core' || t.group === 'core'
              ? 122
              : 94;
          const pull = (dist - targetLen) * 0.0055;
          const fx = (dx / dist) * pull;
          const fy = (dy / dist) * pull;
          if (dragNodeRef.current !== s) {
            s.vx += fx;
            s.vy += fy;
          }
          if (dragNodeRef.current !== t) {
            t.vx -= fx;
            t.vy -= fy;
          }
        }

        for (const n of nodes) {
          if (dragNodeRef.current === n) continue;
          n.vx *= 0.84;
          n.vy *= 0.84;
          n.px = Math.max(40, Math.min(width - 40, n.px + n.vx));
          n.py = Math.max(32, Math.min(height - 34, n.py + n.vy));
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      const z = zoomRef.current;
      ctx.translate(width / 2, height / 2);
      ctx.scale(z, z);
      ctx.translate(-width / 2, -height / 2);

      const hoveredId = hoveredIdRef.current;
      const connectedToHover = hoveredId ? adjacencyMap.get(hoveredId) : null;

      // Draw Edges
      for (const edge of activeGraph.edges) {
        const s = byId.get(edge.source);
        const t = byId.get(edge.target);
        if (!s || !t) continue;

        const bothVisible = visibleNodeIds.has(s.id) && visibleNodeIds.has(t.id);
        const isHighlighted =
          hoveredId !== null && (edge.source === hoveredId || edge.target === hoveredId);

        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(t.px, t.py);
        ctx.lineWidth = isHighlighted ? 1.85 : 1;
        ctx.strokeStyle = !bothVisible
          ? isDark
            ? 'rgba(255,255,255,0.04)'
            : 'rgba(20,20,19,0.05)'
          : isHighlighted
          ? isDark
            ? 'rgba(52,245,181,0.82)'
            : 'rgba(0,138,96,0.8)'
          : isDark
          ? 'rgba(244,241,234,0.16)'
          : 'rgba(20,20,19,0.14)';
        ctx.stroke();
      }

      // Draw Nodes & Labels (Noto Sans JP fallback for sharp Kanji/Kana)
      for (const n of nodes) {
        const visible = visibleNodeIds.has(n.id);
        const isFocus =
          hoveredId === n.id || (hoveredId !== null && Boolean(connectedToHover?.has(n.id)));
        const dimmed = !visible || (hoveredId !== null && !isFocus);
        const isBridge =
          (n.group === 'kotoba' || n.group === 'bunpou') && (n.meta?.connectionCount ?? 0) >= 2;

        const fill =
          n.group === 'hub' || n.group === 'core'
            ? isDark
              ? '#F4F1EA'
              : '#141413'
            : n.group === 'nikki' || n.group === 'note'
            ? isDark
              ? '#34F5B5'
              : '#008A60'
            : n.group === 'kotoba' || n.group === 'topic'
            ? isDark
              ? '#F47C3C'
              : '#C9561E'
            : n.group === 'bunpou'
            ? isDark
              ? '#38BDF8'
              : '#0284C7'
            : isDark
            ? '#7C8594'
            : '#6E6B64';

        ctx.globalAlpha = dimmed ? 0.22 : 1;

        if (isBridge || n.id === activeNodeId || n.group === 'nikki' || n.group === 'note') {
          ctx.beginPath();
          ctx.arc(n.px, n.py, n.radius + (isBridge ? 5.5 : 4), 0, Math.PI * 2);
          ctx.strokeStyle = isBridge
            ? isDark
              ? 'rgba(52,245,181,0.78)'
              : 'rgba(0,138,96,0.72)'
            : n.group === 'nikki' || n.group === 'note'
            ? isDark
              ? 'rgba(52,245,181,0.34)'
              : 'rgba(0,138,96,0.32)'
            : isDark
            ? 'rgba(244,124,60,0.45)'
            : 'rgba(201,86,30,0.4)';
          ctx.lineWidth = isBridge ? 1.65 : 1.2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(n.px, n.py, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();

        ctx.font = `${
          n.group === 'hub' || n.group === 'core' || n.group === 'nikki' || isBridge ? '600' : '500'
        } 11px "JetBrains Mono", "Noto Sans JP", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = isDark ? '#EAE6DD' : '#141413';
        ctx.fillText(n.label, n.px, n.py + n.radius + 7);
      }

      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
  }, [
    activeGraph,
    activeNodeId,
    adjacencyMap,
    embedMode,
    isDark,
    onOpenNoteById,
    resetSeed,
    soundEnabled,
    visibleNodeIds,
  ]);

  const safeNotionHref = isSafeNotionUrl(activeNode?.notionUrl) ? activeNode.notionUrl : undefined;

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
                  className={`press-scale rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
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
                  className={`press-scale rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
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
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/14 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#141413] hover:border-[#008A60] disabled:opacity-50 dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] cursor-pointer"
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
            onClick={() => {
              playHoverTick(soundEnabled);
              setZoomLevel((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))));
            }}
            aria-label="Zoom in knowledge graph"
            className="press-scale subtle-neon-ring inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#141413]/14 text-[#141413] hover:border-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              setZoomLevel((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))));
            }}
            aria-label="Zoom out knowledge graph"
            className="press-scale subtle-neon-ring inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#141413]/14 text-[#141413] hover:border-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              setZoomLevel(1);
              setResetSeed((s) => s + 1);
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/14 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#141413] hover:border-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
            <span>{c.reset}</span>
          </button>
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
                className={`press-scale rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap cursor-pointer ${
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
                className={`press-scale rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap cursor-pointer ${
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
          <span className="tabular-nums">Zoom {Math.round(zoomLevel * 100)}%</span>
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
                <span className="rounded bg-[#C9561E]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[#C9561E] dark:bg-[#F47C3C]/18 dark:text-[#F47C3C]">
                  {activeNode.meta.jlpt}
                </span>
              )}
              {(activeNode.group === 'kotoba' || activeNode.group === 'bunpou') &&
                (activeNode.meta?.connectionCount ?? 0) >= 2 && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#008A60]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[#008A60] dark:bg-[#34F5B5]/15 dark:text-[#34F5B5]">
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
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#76736B] dark:text-[#848179]">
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
                    className="press-scale rounded-md border border-[#141413]/12 px-2 py-0.5 font-mono text-[10.5px] text-[#141413] hover:border-[#008A60] dark:border-white/12 dark:text-[#EAE6DD] dark:hover:border-[#34F5B5] cursor-pointer"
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
                className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] whitespace-nowrap cursor-pointer"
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
                className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-xl border border-[#141413]/16 px-3.5 py-2 text-xs font-semibold text-[#141413] hover:border-[#008A60] hover:text-[#008A60] dark:border-white/16 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:text-[#34F5B5] whitespace-nowrap"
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
