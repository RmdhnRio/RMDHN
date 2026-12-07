import { useEffect, useMemo, useRef } from 'react';

interface AmbientBackdropProps {
  isDark: boolean;
  /** Optional z-index class override when mounted inside full-bleed overlays */
  className?: string;
}

/**
 * Generates a crisp 1:1 repeating micro-grain PNG tile (never stretched/pixelated)
 * so every speck renders at native sub-pixel / 1px density.
 */
function createMicroGrainDataUrl(isDark: boolean): string {
  if (typeof document === 'undefined') return '';
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic PRNG for clean, balanced stipple distribution
  let seed = isDark ? 13379 : 42071;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < data.length; i += 4) {
    const r = rand();
    // Sparse fine grain (~48% active micro-specks) for delicate aesthetic dithering
    if (r < 0.52) {
      data[i + 3] = 0;
      continue;
    }

    const intensity = rand();
    if (isDark) {
      // Crisp light-tinted micro-specks with faint emerald/amber warmth on obsidian
      const tint = rand();
      if (tint < 0.35) {
        data[i] = 110;
        data[i + 1] = 248;
        data[i + 2] = 205;
      } else if (tint < 0.65) {
        data[i] = 250;
        data[i + 1] = 158;
        data[i + 2] = 104;
      } else {
        data[i] = 244;
        data[i + 1] = 241;
        data[i + 2] = 234;
      }
      data[i + 3] = Math.floor(38 + intensity * 125);
    } else {
      // Delicate fine mineral grain on White Bone paper
      const tint = rand();
      if (tint < 0.34) {
        data[i] = 0;
        data[i + 1] = 138;
        data[i + 2] = 96;
      } else if (tint < 0.64) {
        data[i] = 201;
        data[i + 1] = 86;
        data[i + 2] = 30;
      } else {
        data[i] = 28;
        data[i + 1] = 27;
        data[i + 2] = 25;
      }
      data[i + 3] = Math.floor(24 + intensity * 82);
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export function AmbientBackdrop({ isDark, className = 'fixed inset-0 z-0' }: AmbientBackdropProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const grainUrl = useMemo(() => createMicroGrainDataUrl(isDark), [isDark]);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    // Only activate hover glow on devices that support fine pointer hover
    const canHover = window.matchMedia('(hover: hover)').matches;
    if (!canHover) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.45;
    let currentX = targetX;
    let currentY = targetY;
    let targetOpacity = 0;
    let currentOpacity = 0;
    let rafId = 0;
    let running = false;

    const applyVars = () => {
      el.style.setProperty('--glow-x', `${currentX.toFixed(1)}px`);
      el.style.setProperty('--glow-y', `${currentY.toFixed(1)}px`);
      el.style.setProperty('--glow-opacity', currentOpacity.toFixed(3));
    };

    const tick = () => {
      if (reducedMotion) {
        currentX = targetX;
        currentY = targetY;
        currentOpacity = targetOpacity;
        applyVars();
        running = false;
        return;
      }

      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const dO = targetOpacity - currentOpacity;

      currentX += dx * 0.12;
      currentY += dy * 0.12;
      currentOpacity += dO * 0.1;
      applyVars();

      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35 || Math.abs(dO) > 0.004) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        currentOpacity = targetOpacity;
        applyVars();
        running = false;
      }
    };

    const ensureLoop = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (currentOpacity < 0.01) {
        // Snap initial entry coordinate so glow blooms directly under the cursor
        currentX = targetX;
        currentY = targetY;
      }
      targetOpacity = 1;
      ensureLoop();
    };

    const onPointerOut = (e: MouseEvent) => {
      if (e.relatedTarget === null) {
        targetOpacity = 0;
        ensureLoop();
      }
    };

    const onBlur = () => {
      targetOpacity = 0;
      ensureLoop();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseout', onPointerOut, { passive: true });
    window.addEventListener('blur', onBlur, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseout', onPointerOut);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Harmonized reference palette (Emerald Green <-> Warm Sunset Orange) for both Light & Dark themes
  const glowGradient = isDark
    ? [
        'radial-gradient(circle 340px at calc(var(--glow-x, 50vw) - 72px) calc(var(--glow-y, 50vh) - 42px), rgba(16, 185, 134, 0.34) 0%, rgba(13, 128, 102, 0.18) 38%, rgba(8, 9, 11, 0) 74%)',
        'radial-gradient(circle 360px at calc(var(--glow-x, 50vw) + 78px) calc(var(--glow-y, 50vh) + 46px), rgba(244, 124, 60, 0.32) 0%, rgba(201, 86, 30, 0.16) 40%, rgba(8, 9, 11, 0) 76%)',
        'radial-gradient(circle 220px at var(--glow-x, 50vw) var(--glow-y, 50vh), rgba(52, 245, 181, 0.16) 0%, rgba(244, 124, 60, 0.08) 46%, rgba(8, 9, 11, 0) 78%)',
      ].join(', ')
    : [
        'radial-gradient(circle 350px at calc(var(--glow-x, 50vw) - 72px) calc(var(--glow-y, 50vh) - 42px), rgba(0, 168, 118, 0.24) 0%, rgba(0, 138, 96, 0.12) 40%, rgba(244, 241, 234, 0) 74%)',
        'radial-gradient(circle 370px at calc(var(--glow-x, 50vw) + 78px) calc(var(--glow-y, 50vh) + 46px), rgba(232, 112, 48, 0.24) 0%, rgba(201, 86, 30, 0.12) 42%, rgba(244, 241, 234, 0) 76%)',
        'radial-gradient(circle 220px at var(--glow-x, 50vw) var(--glow-y, 50vh), rgba(52, 211, 153, 0.14) 0%, rgba(244, 146, 86, 0.1) 46%, rgba(244, 241, 234, 0) 78%)',
      ].join(', ');

  // Outer-halo ring mask: silky smooth core (0%–18%), fine aesthetic micro-grain around outer rim (26%–78%), clean fade into solid background
  const outerRingMask =
    'radial-gradient(circle 460px at var(--glow-x, 50vw) var(--glow-y, 50vh), transparent 0%, transparent 18%, rgba(0, 0, 0, 0.92) 44%, rgba(0, 0, 0, 0.56) 68%, transparent 100%)';

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden ${className}`}
      style={
        {
          '--glow-x': '50vw',
          '--glow-y': '45vh',
          '--glow-opacity': 0,
        } as React.CSSProperties
      }
    >
      {/* Pure Solid Base Background (White Bone in Light Mode / Deep Obsidian in Dark Mode) */}
      <div className={`absolute inset-0 ${isDark ? 'bg-[#08090B]' : 'bg-[#F4F1EA]'}`} />

      {/* Hover-Activated Smooth Dual-Lobe Emerald <-> Warm Amber Glowing Gradient */}
      <div
        className="absolute inset-0 will-change-[opacity]"
        style={{
          opacity: 'var(--glow-opacity)',
          backgroundImage: glowGradient,
        }}
      />

      {/* Ultra-Fine 1:1 Micro-Grain Noise Concentrated Strictly Around the Outer Halo of the Glow */}
      {grainUrl && (
        <div
          className={`absolute inset-0 will-change-[opacity] ${
            isDark ? 'mix-blend-screen' : 'mix-blend-multiply'
          }`}
          style={{
            opacity: `calc(var(--glow-opacity) * ${isDark ? 0.58 : 0.42})`,
            backgroundImage: `url(${grainUrl})`,
            backgroundRepeat: 'repeat',
            backgroundSize: '96px 96px',
            maskImage: outerRingMask,
            WebkitMaskImage: outerRingMask,
          }}
        />
      )}
    </div>
  );
}
