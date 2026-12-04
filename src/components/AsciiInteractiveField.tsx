import { useEffect, useRef } from 'react';

interface AsciiInteractiveFieldProps {
  isDark: boolean;
  className?: string;
  density?: number;
  intensity?: number;
}

const CHAR_RAMP = ['·', ':', '+', '^', '*', '░', '▒'];

export function AsciiInteractiveField({
  isDark,
  className = '',
  density = 30,
  intensity = 1,
}: AsciiInteractiveFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: -9999, y: -9999, vx: 0, vy: 0, active: false });
  const themeRef = useRef(isDark);
  themeRef.current = isDark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    let resizeRafId = 0;
    const resize = () => {
      const target = canvas.parentElement ?? canvas;
      const rect = target.getBoundingClientRect();
      const nextW = Math.max(1, Math.floor(rect.width));
      const nextH = Math.max(1, Math.floor(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.floor(nextW * nextDpr);
      const pixelH = Math.floor(nextH * nextDpr);
      if (nextW === width && nextH === height && nextDpr === dpr && canvas.width === pixelW && canvas.height === pixelH) {
        return;
      }
      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = pixelW;
      canvas.height = pixelH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(resize);
    });
    resizeObserver.observe(canvas.parentElement ?? canvas);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      pointerRef.current.vx = nx - pointerRef.current.x;
      pointerRef.current.vy = ny - pointerRef.current.y;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
      pointerRef.current.active = nx >= 0 && ny >= 0 && nx <= rect.width && ny <= rect.height;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let smoothX = -9999;
    let smoothY = -9999;
    let time = 0;

    const draw = () => {
      time += 0.016;
      const dark = themeRef.current;
      ctx.clearRect(0, 0, width, height);

      const p = pointerRef.current;
      if (p.active) {
        if (smoothX < -1000) {
          smoothX = p.x;
          smoothY = p.y;
        } else {
          smoothX += (p.x - smoothX) * 0.16;
          smoothY += (p.y - smoothY) * 0.16;
        }
      } else {
        smoothX += (-9999 - smoothX) * 0.05;
        smoothY += (-9999 - smoothY) * 0.05;
      }

      const cell = density;
      const cols = Math.ceil(width / cell) + 1;
      const rows = Math.ceil(height / cell) + 1;
      const radius = 170;

      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const baseColor = dark ? 'rgba(244, 241, 234, 0.085)' : 'rgba(20, 20, 19, 0.085)';

      for (let r = 0; r < rows; r++) {
        const y = r * cell + cell * 0.5;
        for (let c = 0; c < cols; c++) {
          const x = c * cell + cell * 0.5;
          const dx = x - smoothX;
          const dy = y - smoothY;
          const dist = Math.hypot(dx, dy);

          const wave = reducedMotion
            ? 0
            : Math.sin(c * 0.32 + time * 1.1) * Math.cos(r * 0.28 - time * 0.8);

          if (dist < radius && p.active) {
            const influence = Math.pow(1 - dist / radius, 1.65) * intensity;
            const charIdx = Math.min(
              CHAR_RAMP.length - 1,
              Math.max(1, Math.floor(influence * CHAR_RAMP.length))
            );
            const alpha = Math.min(0.9, 0.2 + influence * 0.72);
            ctx.fillStyle = dark
              ? `rgba(52, 245, 181, ${alpha.toFixed(3)})`
              : `rgba(0, 138, 96, ${alpha.toFixed(3)})`;

            const pushX = (dx / (dist + 1)) * influence * 5;
            const pushY = (dy / (dist + 1)) * influence * 5;
            ctx.fillText(CHAR_RAMP[charIdx], x + pushX, y + pushY);
          } else {
            ctx.fillStyle = baseColor;
            const glyph = wave > 0.62 ? '+' : '·';
            ctx.fillText(glyph, x, y);
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [density, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
