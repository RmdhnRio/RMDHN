import { useEffect, useRef } from 'react';

interface AmbientBackdropProps {
  isDark: boolean;
  scrollPct: number;
}

export function AmbientBackdrop({ isDark, scrollPct }: AmbientBackdropProps) {
  const grainCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Generate crisp procedural analog film grain tile once (zero external files)
  useEffect(() => {
    const canvas = grainCanvasRef.current;
    if (!canvas) return;
    const size = 180;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 28;
    }
    ctx.putImageData(img, 0, 0);
  }, []);

  // Gentle scroll-linked vertical shift for aurora blobs
  const shiftY = (scrollPct - 50) * 0.45;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {isDark ? (
        /* Dark Theme: Kova-i inspired Emerald Green -> Warm Burnt Orange -> Deep Obsidian Studio Aurora */
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(0, ${-shiftY}px, 0)` }}
        >
          {/* Base deep obsidian canvas */}
          <div className="absolute inset-0 bg-[#08090B]" />

          {/* Blob 1: Deep Emerald / Phosphor Teal Studio Wash (Top-Left to Center) */}
          <div
            className="animate-aurora-a absolute -left-[12%] -top-[10%] h-[68vh] w-[62vw] rounded-full blur-[110px]"
            style={{
              background:
                'radial-gradient(circle at 42% 45%, rgba(16, 168, 126, 0.36) 0%, rgba(13, 108, 92, 0.24) 44%, rgba(8, 9, 11, 0) 76%)',
            }}
          />

          {/* Blob 2: Warm Sunset Orange / Burnt Amber Studio Light (Top-Right sweeping diagonally) */}
          <div
            className="animate-aurora-b absolute -right-[10%] top-[6%] h-[66vh] w-[58vw] rounded-full blur-[118px]"
            style={{
              background:
                'radial-gradient(circle at 55% 42%, rgba(244, 124, 60, 0.34) 0%, rgba(201, 86, 30, 0.22) 42%, rgba(8, 9, 11, 0) 75%)',
            }}
          />

          {/* Blob 3: Lower Mid Emerald-to-Amber Harmonized Ribbon */}
          <div
            className="animate-aurora-a absolute left-[18%] top-[54%] h-[58vh] w-[66vw] rounded-full blur-[130px]"
            style={{
              background:
                'linear-gradient(125deg, rgba(16, 152, 118, 0.22) 0%, rgba(232, 106, 44, 0.2) 52%, rgba(8, 9, 11, 0) 82%)',
            }}
          />

          {/* Studio Vignette Anchoring Edges into Matte Obsidian Black */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 78% at 50% 42%, rgba(8, 9, 11, 0) 30%, rgba(7, 8, 10, 0.84) 100%)',
            }}
          />
        </div>
      ) : (
        /* Light Theme: Warm White Bone Canvas with Ultra-Subtle Harmonized Mint & Soft Apricot Daylight Wash */
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(0, ${-shiftY * 0.6}px, 0)` }}
        >
          <div className="absolute inset-0 bg-[#F4F1EA]" />

          <div
            className="animate-aurora-a absolute -left-[8%] -top-[12%] h-[62vh] w-[56vw] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(0, 168, 118, 0.1) 0%, rgba(244, 241, 234, 0) 74%)',
            }}
          />

          <div
            className="animate-aurora-b absolute -right-[8%] top-[18%] h-[60vh] w-[54vw] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle at 52% 48%, rgba(232, 118, 56, 0.11) 0%, rgba(244, 241, 234, 0) 74%)',
            }}
          />
        </div>
      )}

      {/* Procedural Film Grain Noise Layer Overlaid On Top of the Gradient */}
      <canvas
        ref={grainCanvasRef}
        className={`absolute inset-0 h-full w-full [image-rendering:pixelated] ${
          isDark ? 'opacity-[0.55] mix-blend-overlay' : 'opacity-[0.28] mix-blend-multiply'
        }`}
        style={{
          backgroundRepeat: 'repeat',
          objectFit: 'cover',
        }}
      />
      {/* SVG micro-noise layer for razor-sharp retina stipple texture matching Lumeo/Kova-i */}
      <svg
        className={`absolute inset-0 h-full w-full ${
          isDark ? 'opacity-[0.14] mix-blend-soft-light' : 'opacity-[0.065] mix-blend-multiply'
        }`}
      >
        <filter id="rmdhn-grain-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#rmdhn-grain-noise)" />
      </svg>
    </div>
  );
}
