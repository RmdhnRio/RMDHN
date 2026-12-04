import { ReactNode, useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  yOffset?: number;
}

export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  yOffset = 14,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(isReduced);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Jakub Krehel better-motion: 4px blur + 12-14px translateY + opacity under full motion;
  // pure opacity cross-fade under prefers-reduced-motion
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: reduced || visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${yOffset}px, 0)`,
        filter: reduced || visible ? 'blur(0px)' : 'blur(4px)',
        transitionProperty: reduced ? 'opacity' : 'opacity, transform, filter',
        transitionDuration: reduced ? '180ms' : '420ms',
        transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
        transitionDelay: `${reduced ? 0 : delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
}
