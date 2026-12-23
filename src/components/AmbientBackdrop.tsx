interface AmbientBackdropProps {
  isDark: boolean;
  /** Optional z-index class override when mounted inside full-bleed overlays */
  className?: string;
}

/**
 * Clean Solid Surface Canvas Backdrop.
 * Keeps the primary background crisp (White Bone in Light Mode / Deep Obsidian in Dark Mode)
 * with zero mouse-following radial gradient smearing and 0% CPU overhead.
 */
export function AmbientBackdrop({ isDark, className = 'fixed inset-0 z-0' }: AmbientBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden contain-paint ${className}`}
    >
      <div className={`absolute inset-0 ${isDark ? 'bg-[#08090B]' : 'bg-[#F4F1EA]'}`} />
    </div>
  );
}
