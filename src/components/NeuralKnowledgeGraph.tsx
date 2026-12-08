import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Locale } from '../i18n/translations';
import { KNOWLEDGE_GRAPH_POC, KnowledgeGraphNode } from '../data/optimizationData';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface NeuralKnowledgeGraphProps {
  locale: Locale;
  isDark: boolean;
  soundEnabled: boolean;
  selectedTopic: string;
  onOpenNoteById: (noteId: string) => void;
}

interface SimNode extends KnowledgeGraphNode {
  px: number;
  py: number;
  vx: number;
  vy: number;
  radius: number;
}

const COPY: Record<
  Locale,
  {
    pocLine: string;
    hint: string;
    reset: string;
    openNote: string;
    legendCore: string;
    legendTopic: string;
    legendNote: string;
    legendSkill: string;
    upcomingNote: string;
  }
> = {
  en: {
    pocLine: 'POC Preview · Curated Sample Graph · Upcoming Live Notion Sync',
    hint: 'Drag nodes to explore connections · Hover to inspect · Click any NT-0x note node to read',
    reset: 'Reset Graph',
    openNote: 'Open Note',
    legendCore: 'Core Hub',
    legendTopic: 'Topic Track',
    legendNote: 'Readable Note',
    legendSkill: 'Architecture Node',
    upcomingNote: 'Upcoming release: live serverless sync with Notion Second Brain database.',
  },
  id: {
    pocLine: 'Pratinjau POC · Data Graf Sampel · Sinkronisasi Live Notion (Upcoming)',
    hint: 'Seret node untuk menjelajahi koneksi · Hover untuk ringkasan · Klik node NT-0x untuk membaca',
    reset: 'Reset Graf',
    openNote: 'Baca Catatan',
    legendCore: 'Pusat',
    legendTopic: 'Topik',
    legendNote: 'Catatan (Klik)',
    legendSkill: 'Konsep Teknis',
    upcomingNote: 'Rilis mendatang: sinkronisasi live serverless dengan database Notion Second Brain.',
  },
  jp: {
    pocLine: 'POCプレビュー · サンプルナレッジグラフ · Notion自動同期（次回リリース予定）',
    hint: 'ノードをドラッグして関連性を探索 · ホバーで概要表示 · NT-0xクリックで記事を開く',
    reset: '配置をリセット',
    openNote: 'ノートを開く',
    legendCore: '中枢ハブ',
    legendTopic: '学習領域',
    legendNote: '記事ノード',
    legendSkill: '技術概念',
    upcomingNote: '今後のリリース予定：Notion Second Brainデータベースとのライブ同期。',
  },
};

export function NeuralKnowledgeGraph({
  locale,
  isDark,
  soundEnabled,
  selectedTopic,
  onOpenNoteById,
}: NeuralKnowledgeGraphProps) {
  const c = COPY[locale];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const dragNodeRef = useRef<SimNode | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const zoomRef = useRef(1);

  const [zoomLevel, setZoomLevel] = useState(1);
  const [activeNode, setActiveNode] = useState<KnowledgeGraphNode>(KNOWLEDGE_GRAPH_POC.nodes[0]);
  const [resetSeed, setResetSeed] = useState(0);

  const visibleNodeIds = useMemo(() => {
    if (selectedTopic === 'all') {
      return new Set(KNOWLEDGE_GRAPH_POC.nodes.map((n) => n.id));
    }
    return new Set(
      KNOWLEDGE_GRAPH_POC.nodes
        .filter((n) => n.group === 'core' || n.topic === selectedTopic)
        .map((n) => n.id)
    );
  }, [selectedTopic]);

  const adjacencyMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const edge of KNOWLEDGE_GRAPH_POC.edges) {
      if (!map.has(edge.source)) map.set(edge.source, new Set());
      if (!map.has(edge.target)) map.set(edge.target, new Set());
      map.get(edge.source)!.add(edge.target);
      map.get(edge.target)!.add(edge.source);
    }
    return map;
  }, []);

  zoomRef.current = zoomLevel;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = Math.max(320, container.clientWidth);
    let height = 400;

    const initNodes = (w: number, h: number) => {
      nodesRef.current = KNOWLEDGE_GRAPH_POC.nodes.map((node) => ({
        ...node,
        px: node.x * w,
        py: node.y * h,
        vx: 0,
        vy: 0,
        radius:
          node.group === 'core'
            ? 14
            : node.group === 'topic'
            ? 10
            : node.group === 'note'
            ? 8.5
            : 7,
      }));
    };

    const resize = () => {
      width = Math.max(320, container.clientWidth);
      height = width < 640 ? 340 : 410;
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
          n.px = Math.max(36, Math.min(width - 36, n.px));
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
        if (dx * dx + dy * dy <= (n.radius + 10) * (n.radius + 10)) {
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
        setActiveNode(hit);
        canvas.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pt = toWorld(e.clientX, e.clientY);
      if (dragNodeRef.current) {
        dragNodeRef.current.px = Math.max(34, Math.min(width - 34, pt.x));
        dragNodeRef.current.py = Math.max(34, Math.min(height - 34, pt.y));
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
          setActiveNode(hit);
        }
      }
      canvas.style.cursor = hit ? (hit.noteId ? 'pointer' : 'grab') : 'default';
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

      // Gentle force-directed layout physics (calms quickly to steady readable equilibrium)
      if (!reducedMotion) {
        const centerX = width / 2;
        const centerY = height / 2;

        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          if (dragNodeRef.current === a) continue;

          // Subtle pull toward anchor home coordinate so labels never overlap chaotically
          const homeX = a.x * width;
          const homeY = a.y * height;
          a.vx += (homeX - a.px) * 0.012;
          a.vy += (homeY - a.py) * 0.012;

          // Pairwise repulsion
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dx = a.px - b.px;
            const dy = a.py - b.py;
            const distSq = dx * dx + dy * dy + 0.1;
            const minDist = 78;
            if (distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq);
              const force = ((minDist - dist) / minDist) * 0.45;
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

          // Micro ambient drift
          a.vx += Math.sin(step * 0.018 + i * 1.7) * 0.015;
          a.vy += Math.cos(step * 0.016 + i * 1.3) * 0.015;
          a.vx += (centerX - a.px) * 0.0004;
          a.vy += (centerY - a.py) * 0.0004;
        }

        // Edge springs
        for (const edge of KNOWLEDGE_GRAPH_POC.edges) {
          const s = byId.get(edge.source);
          const t = byId.get(edge.target);
          if (!s || !t) continue;
          const dx = t.px - s.px;
          const dy = t.py - s.py;
          const dist = Math.hypot(dx, dy) || 1;
          const targetLen = s.group === 'core' || t.group === 'core' ? 128 : 96;
          const pull = (dist - targetLen) * 0.006;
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
          n.px = Math.max(36, Math.min(width - 36, n.px + n.vx));
          n.py = Math.max(32, Math.min(height - 32, n.py + n.vy));
        }
      }

      // Draw scene
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      const z = zoomRef.current;
      ctx.translate(width / 2, height / 2);
      ctx.scale(z, z);
      ctx.translate(-width / 2, -height / 2);

      const hoveredId = hoveredIdRef.current;
      const connectedToHover = hoveredId ? adjacencyMap.get(hoveredId) : null;

      // Draw Edges
      for (const edge of KNOWLEDGE_GRAPH_POC.edges) {
        const s = byId.get(edge.source);
        const t = byId.get(edge.target);
        if (!s || !t) continue;

        const bothVisible = visibleNodeIds.has(s.id) && visibleNodeIds.has(t.id);
        const isHighlighted =
          hoveredId && (edge.source === hoveredId || edge.target === hoveredId);

        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(t.px, t.py);
        ctx.lineWidth = isHighlighted ? 1.8 : 1;
        ctx.strokeStyle = !bothVisible
          ? isDark
            ? 'rgba(255,255,255,0.04)'
            : 'rgba(20,20,19,0.05)'
          : isHighlighted
          ? isDark
            ? 'rgba(52,245,181,0.75)'
            : 'rgba(0,138,96,0.75)'
          : isDark
          ? 'rgba(244,241,234,0.16)'
          : 'rgba(20,20,19,0.14)';
        ctx.stroke();
      }

      // Draw Nodes & Crisp Labels
      for (const n of nodes) {
        const visible = visibleNodeIds.has(n.id);
        const isFocus =
          hoveredId === n.id ||
          (connectedToHover && connectedToHover.has(n.id));
        const dimmed = !visible || (hoveredId !== null && !isFocus);

        const fill =
          n.group === 'core'
            ? isDark
              ? '#F4F1EA'
              : '#141413'
            : n.group === 'note'
            ? isDark
              ? '#34F5B5'
              : '#008A60'
            : n.group === 'topic'
            ? isDark
              ? '#F47C3C'
              : '#C9561E'
            : isDark
            ? '#7C8594'
            : '#6E6B64';

        ctx.globalAlpha = dimmed ? 0.24 : 1;

        // Soft ring on readable notes & hovered node
        if (n.group === 'note' || hoveredId === n.id) {
          ctx.beginPath();
          ctx.arc(n.px, n.py, n.radius + 4.5, 0, Math.PI * 2);
          ctx.strokeStyle =
            n.group === 'note'
              ? isDark
                ? 'rgba(52,245,181,0.35)'
                : 'rgba(0,138,96,0.32)'
              : isDark
              ? 'rgba(244,124,60,0.4)'
              : 'rgba(201,86,30,0.35)';
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(n.px, n.py, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();

        // Label
        ctx.font = `${n.group === 'core' || n.group === 'note' ? '600' : '500'} 11px "JetBrains Mono", monospace`;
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
  }, [adjacencyMap, isDark, onOpenNoteById, resetSeed, soundEnabled, visibleNodeIds]);

  return (
    <div className="space-y-4">
      {/* Header Controls & Honest POC Metadata */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[11px] font-medium text-[#C9561E] dark:text-[#F47C3C]">
            {c.pocLine}
          </p>
          <p className="mt-0.5 text-xs text-[#52504A] dark:text-[#9A9891]">{c.hint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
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

      {/* Interactive 2D Force Graph Viewport */}
      <div
        ref={containerRef}
        className="lcd-grid-bg relative overflow-hidden rounded-[20px] border border-[#141413]/12 bg-[#ECE7DC]/70 dark:border-white/10 dark:bg-[#0A0D12]/90"
      >
        <canvas
          ref={canvasRef}
          aria-label="Interactive 2D Neural Knowledge Graph Proof of Concept"
          className="block w-full touch-none"
        />

        {/* Quiet Inline Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#141413]/10 bg-[#FAF8F3]/80 px-4 py-2.5 font-mono text-[10.5px] text-[#52504A] dark:border-white/10 dark:bg-[#0D1015]/85 dark:text-[#9A9891]">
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
          <span className="tabular-nums">Zoom {Math.round(zoomLevel * 100)}%</span>
        </div>
      </div>

      {/* Selected Node Inspector + Direct Action */}
      <div className="flex flex-col justify-between gap-4 rounded-[18px] border border-[#141413]/10 bg-[#FAF8F3]/75 p-4 sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#0D1015]/85">
        <div className="min-w-0">
          <div className="font-mono text-[11px] text-[#008A60] dark:text-[#34F5B5]">
            {activeNode.label} · {activeNode.topic}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
            {activeNode.summary[locale]}
          </p>
          <p className="mt-1 font-mono text-[10.5px] text-[#76736B] dark:text-[#848179]">
            {c.upcomingNote}
          </p>
        </div>

        {activeNode.noteId && (
          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onOpenNoteById(activeNode.noteId!);
            }}
            className="press-scale subtle-neon-ring inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-[#141413] px-4 py-2 text-xs font-semibold text-[#F4F1EA] hover:bg-[#232321] sm:self-center dark:bg-[#34F5B5] dark:text-[#08090B] whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{c.openNote}</span>
          </button>
        )}
      </div>
    </div>
  );
}
