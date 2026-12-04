import { useCallback, useEffect, useRef, useState } from 'react';

const GLYPHS = '^/+_.:#[]';

interface AsciiHoverTextProps {
  text: string;
  className?: string;
}

export function AsciiHoverText({ text, className = '' }: AsciiHoverTextProps) {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const triggerScramble = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    const start = performance.now();
    // Slower, smoother deliberate decode pace so the ASCII ripple is clearly appreciable
    const duration = Math.max(460, Math.min(720, text.length * 36));
    let lastGlyphSwap = 0;
    let seed = 0;

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      // Smooth ease-out progression across characters
      const eased = 1 - Math.pow(1 - progress, 1.6);
      const lockedCount = Math.floor(eased * text.length);

      if (now - lastGlyphSwap >= 64) {
        lastGlyphSwap = now;
        seed += 1;
      }

      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || i < lockedCount || progress >= 1) {
          out += ch;
        } else if (i <= lockedCount + 2) {
          out += GLYPHS[(i * 3 + seed) % GLYPHS.length];
        } else {
          out += ch;
        }
      }

      setDisplay(out);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    frameRef.current = requestAnimationFrame(step);
  }, [text]);

  return (
    <span onMouseEnter={triggerScramble} className={className}>
      {display}
    </span>
  );
}
