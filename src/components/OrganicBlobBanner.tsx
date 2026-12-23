import { memo } from 'react';
import { OrganicBlobShaderCanvas } from './OrganicBlobShaderCanvas';

interface OrganicBlobBannerProps {
  isDark: boolean;
}

/**
 * Full-Width Fluid Grainy Gradient Banner (Static Grain + Fluid Moving Emerald/Amber Gradient).
 * Positioned edge-to-edge beneath the Real-Time Glyph Renderer section with a sharp V2 frosted glass plate.
 */
export const OrganicBlobBanner = memo(function OrganicBlobBanner({
  isDark,
}: OrganicBlobBannerProps) {
  return (
    <div className="relative left-1/2 mt-12 h-[240px] w-screen -translate-x-1/2 overflow-hidden border-y border-[#141413]/22 sm:h-[280px] lg:h-[320px] dark:border-white/18 contain-paint">
      {/* Full-Coverage Fluid Emerald & Amber-Orange Gradient with Static Grain */}
      <OrganicBlobShaderCanvas isDark={isDark} variant="banner" interactive />

      {/* Center Bold-Square Liquid-Glass Frosted Refraction Plate (Matches V2 Primary Geometry) */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6">
        <div
          className="flex items-center gap-4 rounded-none border border-white/45 bg-white/[0.14] px-7 py-3.5 text-[#FAF8F3] backdrop-blur-2xl sm:px-10 sm:py-4"
          style={{
            boxShadow:
              'inset 0 1px 1px rgba(255,255,255,0.52), inset 0 -1px 2px rgba(0,0,0,0.22), 0 18px 42px rgba(0,0,0,0.26)',
          }}
        >
          <span className="inline-block h-2.5 w-2.5 rounded-none bg-[#34F5B5] shadow-[0_0_10px_#34F5B5]" />
          <span className="font-display text-sm font-bold uppercase tracking-[0.14em] sm:text-base">
            RMDHN · FLUID GRAIN FIELD
          </span>
          <span className="inline-block h-2.5 w-2.5 rounded-none bg-[#F47C3C] shadow-[0_0_10px_#F47C3C]" />
        </div>
      </div>

      {/* Minimal Architectural Corner Annotations */}
      <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1320px] flex-col justify-between px-6 py-4 lg:px-10">
        <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#FAF8F3]/90">
          <span>FLUID GRADIENT // STATIC GRAIN</span>
          <span className="hidden sm:inline">LIQUID GLASS REFRACTION</span>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#FAF8F3]/85">
          <span>#008A60 ⇄ #F47C3C</span>
          <span>PRIMARY SPECTRUM</span>
        </div>
      </div>
    </div>
  );
});
