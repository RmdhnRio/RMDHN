import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type CursorVariant = 'default' | 'hover' | 'large';

const VARIANT_SCALE: Record<CursorVariant, number> = {
  default: 0.18, // ~16px visual dot from 88px GPU layer
  hover: 0.58,   // ~51px visual dot
  large: 1.0,    // 88px visual dot
};

/**
 * Ultra-responsive full-viewport inverted dot cursor portaled to document.body.
 * Zero React re-renders during pointer movement, pure GPU transform/opacity compositing,
 * and automatic idle RAF sleep so CPU usage drops to 0% when stationary.
 */
export function GlyphInvertedCursor() {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const pinpointRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);
    document.documentElement.classList.add('glyph-cursor-active');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let x = -120;
    let y = -120;
    let tx = -120;
    let ty = -120;
    let currentScale = VARIANT_SCALE.default;
    let targetScale = VARIANT_SCALE.default;
    let hasMoved = false;
    let visible = false;
    let pressed = false;
    let variant: CursorVariant = 'default';
    let lastTarget: EventTarget | null = null;
    let rafId = 0;
    let running = false;
    let lastTime = 0;

    const applyVisuals = () => {
      const outer = outerRef.current;
      const dot = dotRef.current;
      const pin = pinpointRef.current;
      if (outer) {
        outer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        outer.style.opacity = visible ? '1' : '0';
      }
      if (dot) {
        const s = currentScale * (pressed ? 0.84 : 1);
        dot.style.transform = `translate3d(-50%, -50%, 0) scale(${s})`;
      }
      if (pin) {
        pin.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        pin.style.opacity = visible && variant !== 'default' ? '1' : '0';
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      if (reducedMotion) {
        x = tx;
        y = ty;
        currentScale = targetScale;
        applyVisuals();
        running = false;
        return;
      }

      // Snappy frame-rate-independent exponential follow (crisp, zero mushy delay)
      const posFactor = 1 - Math.exp(-42 * dt);
      const scaleFactor = 1 - Math.exp(-26 * dt);

      const dx = tx - x;
      const dy = ty - y;
      const ds = targetScale - currentScale;

      x += dx * posFactor;
      y += dy * posFactor;
      currentScale += ds * scaleFactor;

      if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08 && Math.abs(ds) < 0.002) {
        x = tx;
        y = ty;
        currentScale = targetScale;
        applyVisuals();
        running = false;
        return;
      }

      applyVisuals();
      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const resolveVariant = (target: EventTarget | null): CursorVariant => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest('[data-cursor="large"]')) return 'large';
      if (
        target.closest(
          'button, a, input, select, textarea, [role="button"], [role="tab"], [data-cursor="hover"]'
        )
      ) {
        return 'hover';
      }
      return 'default';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!hasMoved) {
        x = tx;
        y = ty;
        hasMoved = true;
      }
      visible = true;

      // Only walk the DOM when the hovered element actually changes
      if (e.target !== lastTarget) {
        lastTarget = e.target;
        variant = resolveVariant(e.target);
        targetScale = VARIANT_SCALE[variant];
      }

      // Instant zero-lag update for center pinpoint
      if (pinpointRef.current) {
        pinpointRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        pinpointRef.current.style.opacity = variant !== 'default' ? '1' : '0';
      }

      ensureLoop();
    };

    const onPointerDown = () => {
      pressed = true;
      applyVisuals();
    };

    const onPointerUp = () => {
      pressed = false;
      applyVisuals();
    };

    const onPointerLeave = () => {
      visible = false;
      lastTarget = null;
      applyVisuals();
    };

    const onPointerEnter = () => {
      if (hasMoved) {
        visible = true;
        applyVisuals();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('mouseenter', onPointerEnter);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('mouseenter', onPointerEnter);
      document.documentElement.classList.remove('glyph-cursor-active');
    };
  }, []);

  if (!enabled || typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Main Difference-Blend Inverted Dot Lens — GPU transform-only */}
      <div
        ref={outerRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] mix-blend-difference will-change-transform"
        style={{
          opacity: 0,
          transform: 'translate3d(-120px, -120px, 0)',
          transition: 'opacity 140ms ease-out',
        }}
      >
        <div
          ref={dotRef}
          className="h-[88px] w-[88px] rounded-full bg-white will-change-transform"
          style={{
            transform: `translate3d(-50%, -50%, 0) scale(${VARIANT_SCALE.default})`,
          }}
        />
      </div>

      {/* Zero-Lag Precision Center Pinpoint when expanded over interactive targets */}
      <div
        ref={pinpointRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] mix-blend-difference will-change-transform"
        style={{
          opacity: 0,
          transform: 'translate3d(-120px, -120px, 0)',
          transition: 'opacity 120ms ease-out',
        }}
      >
        <div
          className="h-1.5 w-1.5 rounded-full bg-white"
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        />
      </div>
    </>,
    document.body
  );
}
