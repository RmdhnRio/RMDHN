import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type CursorVariant = 'default' | 'hover' | 'large';

/**
 * Custom full-viewport dot cursor portaled to document.body with `mix-blend-mode: difference`.
 * Portaling to body avoids parent transform/filter stacking-context isolation so the dot
 * truly inverts every background, grainy gradient, typography, and shape beneath it.
 */
export function GlyphInvertedCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const pinpointRef = useRef<HTMLDivElement | null>(null);
  const hasMovedRef = useRef(false);
  const posRef = useRef({ x: -120, y: -120, tx: -120, ty: -120 });

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);
    document.documentElement.classList.add('glyph-cursor-active');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const updateHoverVariant = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setVariant('default');
        return;
      }
      if (target.closest('[data-cursor="large"]')) {
        setVariant('large');
        return;
      }
      if (
        target.closest(
          'button, a, input, select, textarea, [role="button"], [role="tab"], [data-cursor="hover"]'
        )
      ) {
        setVariant('hover');
        return;
      }
      setVariant('default');
    };

    const onPointerMove = (e: PointerEvent) => {
      posRef.current.tx = e.clientX;
      posRef.current.ty = e.clientY;
      if (!hasMovedRef.current) {
        posRef.current.x = e.clientX;
        posRef.current.y = e.clientY;
        hasMovedRef.current = true;
      }
      setVisible(true);
      updateHoverVariant(e.target);
    };

    const onPointerDown = () => setPressed(true);
    const onPointerUp = () => setPressed(false);
    const onPointerLeave = () => setVisible(false);
    const onPointerEnter = () => {
      if (hasMovedRef.current) setVisible(true);
    };

    const animate = () => {
      const p = posRef.current;
      const lerp = reducedMotion ? 1 : 0.24;
      p.x += (p.tx - p.x) * lerp;
      p.y += (p.ty - p.y) * lerp;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
      }
      if (pinpointRef.current) {
        pinpointRef.current.style.transform = `translate3d(${p.tx}px, ${p.ty}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('mouseenter', onPointerEnter);
    rafId = requestAnimationFrame(animate);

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

  const sizePx = variant === 'large' ? 88 : variant === 'hover' ? 52 : 16;
  const scaleFactor = pressed ? 0.82 : 1;

  return createPortal(
    <>
      {/* Main Difference-Blend Inverted Dot Lens */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] mix-blend-difference"
        style={{
          opacity: visible ? 1 : 0,
          transition: 'opacity 180ms ease-out',
        }}
      >
        <div
          className="rounded-full bg-white"
          style={{
            width: `${sizePx}px`,
            height: `${sizePx}px`,
            transform: `scale(${scaleFactor})`,
            transition:
              'width 260ms cubic-bezier(0.22, 1, 0.36, 1), height 260ms cubic-bezier(0.22, 1, 0.36, 1), transform 140ms ease-out',
          }}
        />
      </div>

      {/* Zero-Lag Precision Center Pinpoint when expanded over interactive targets */}
      <div
        ref={pinpointRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] mix-blend-difference"
        style={{
          opacity: visible && variant !== 'default' ? 1 : 0,
          transition: 'opacity 160ms ease-out',
        }}
      >
        <div className="h-1.5 w-1.5 rounded-full bg-white" />
      </div>
    </>,
    document.body
  );
}
