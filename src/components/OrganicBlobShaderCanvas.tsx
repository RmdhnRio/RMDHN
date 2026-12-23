import { memo, useEffect, useRef } from 'react';

interface OrganicBlobShaderCanvasProps {
  isDark: boolean;
  /** 'hero' for full-viewport loading screen; 'banner' for wide full-bleed section strip */
  variant?: 'hero' | 'banner';
  /** Enables subtle pointer parallax on the fluid gradient */
  interactive?: boolean;
  paused?: boolean;
  className?: string;
}

const VERTEX_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Lush, Edge-to-Edge Fluid Moving Mesh/Blob Gradient with STATIC (non-animated) Analog Grain.
// Uses RMDHN Primary Palette: Emerald (#008A60 / #34F5B5) + Amber-Orange (#C9561E / #F47C3C) + Warm Bone Highlights.
const FRAGMENT_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_dark;
uniform float u_banner;

// Purely spatial hash (STATIC grain — zero flicker/animation over time)
float staticHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(staticHash(i), staticHash(i + vec2(1.0, 0.0)), u.x),
    mix(staticHash(i + vec2(0.0, 1.0)), staticHash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * valueNoise(p);
    p = rot * p * 1.95 + vec2(7.3, 4.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 m = (u_mouse - 0.5) * 0.22;

  // Fluid coordinate space stretched cleanly for full-width coverage (never sparse!)
  vec2 p = vec2((uv.x - 0.5) * mix(aspect * 0.95, aspect * 0.65, u_banner), uv.y - 0.5) * 2.1;
  float t = u_time * 0.34;

  // Layered fluid domain warping so gradient fields flow like liquid silk across the entire canvas
  vec2 warp1 = vec2(
    fbm(p * 0.85 + vec2(t * 0.55, -t * 0.35) + m),
    fbm(p * 0.85 + vec2(-t * 0.42 + 3.4, t * 0.48 + 1.7) - m)
  );
  vec2 warp2 = vec2(
    fbm(p * 1.15 + warp1 * 1.85 + vec2(t * 0.38, 2.2)),
    fbm(p * 1.15 + warp1 * 1.75 + vec2(-t * 0.46, 5.1))
  );

  vec2 q = p + (warp1 - 0.5) * 1.15 + (warp2 - 0.5) * 0.85;

  // 7 overlapping rich moving fluid gradient anchors covering 100% of the frame
  float b1 = exp(-1.15 * dot(q - vec2(-0.85 + sin(t * 0.72) * 0.55, 0.35 + cos(t * 0.58) * 0.42), q - vec2(-0.85 + sin(t * 0.72) * 0.55, 0.35 + cos(t * 0.58) * 0.42)));
  float b2 = exp(-1.05 * dot(q - vec2(0.82 + cos(t * 0.64) * 0.58, -0.28 + sin(t * 0.52) * 0.44), q - vec2(0.82 + cos(t * 0.64) * 0.58, -0.28 + sin(t * 0.52) * 0.44)));
  float b3 = exp(-1.30 * dot(q - vec2(0.05 + sin(t * 0.85 + 1.4) * 0.68, 0.42 + cos(t * 0.66 + 0.8) * 0.38), q - vec2(0.05 + sin(t * 0.85 + 1.4) * 0.68, 0.42 + cos(t * 0.66 + 0.8) * 0.38)));
  float b4 = exp(-1.25 * dot(q - vec2(-0.35 + cos(t * 0.54 + 2.6) * 0.72, -0.45 + sin(t * 0.70 + 1.9) * 0.40), q - vec2(-0.35 + cos(t * 0.54 + 2.6) * 0.72, -0.45 + sin(t * 0.70 + 1.9) * 0.40)));
  float b5 = exp(-1.35 * dot(q - vec2(0.55 + sin(t * 0.48 + 4.0) * 0.62, 0.32 + cos(t * 0.61 + 3.1) * 0.42), q - vec2(0.55 + sin(t * 0.48 + 4.0) * 0.62, 0.32 + cos(t * 0.61 + 3.1) * 0.42)));
  float b6 = exp(-1.10 * dot(q - vec2(-0.95 + cos(t * 0.44 + 5.2) * 0.48, -0.20 + sin(t * 0.59 + 4.4) * 0.45), q - vec2(-0.95 + cos(t * 0.44 + 5.2) * 0.48, -0.20 + sin(t * 0.59 + 4.4) * 0.45)));
  float b7 = exp(-1.45 * dot(q - vec2(0.0 + cos(t * 0.62) * 0.42, 0.0 + sin(t * 0.74) * 0.36), q - vec2(0.0 + cos(t * 0.62) * 0.42, 0.0 + sin(t * 0.74) * 0.36)));

  // Continuous fluid diagonal silk wave field ensuring lush color everywhere
  float flowWave = 0.5 + 0.5 * sin(q.x * 1.55 - q.y * 1.25 + warp2.x * 3.4 - t * 0.75);
  float silkCrest = smoothstep(0.32, 0.88, fbm(q * 1.25 + vec2(t * 0.25, -t * 0.2)));

  // RMDHN Primary Palette — Deep Forest, Emerald, Luminous Mint, Warm Terracotta, Amber-Orange, Champagne Bone
  vec3 deepForest = mix(vec3(0.02, 0.32, 0.24), vec3(0.025, 0.14, 0.115), u_dark);
  vec3 emeraldMid = vec3(0.0, 0.54, 0.38);
  vec3 emeraldBright = vec3(0.20, 0.96, 0.71);
  vec3 amberDeep = mix(vec3(0.78, 0.34, 0.12), vec3(0.52, 0.19, 0.07), u_dark);
  vec3 amberBright = vec3(0.96, 0.49, 0.24);
  vec3 warmCream = mix(vec3(0.957, 0.945, 0.918), vec3(0.98, 0.86, 0.72), u_dark);
  vec3 deepObsidian = vec3(0.035, 0.042, 0.052);

  // Full-coverage normalized weighted blend (no empty void!)
  float totalW = b1 + b2 + b3 + b4 + b5 + b6 + b7 + 0.55;
  vec3 col = (
    deepForest * (b6 + 0.35 * (1.0 - flowWave)) +
    emeraldMid * (b1 * 1.15 + 0.32 * (1.0 - flowWave)) +
    emeraldBright * (b3 * 0.95 + silkCrest * (1.0 - flowWave) * 0.38) +
    amberDeep * (b4 * 1.15 + 0.30 * flowWave) +
    amberBright * (b2 * 1.18 + b5 * 0.85 + silkCrest * flowWave * 0.32) +
    warmCream * (b7 * mix(0.95, 0.42, u_dark)) +
    deepObsidian * (0.28 * u_dark)
  ) / totalW;

  // Sculptural fluid highlight ribbon along warp ridges
  float ridge = pow(smoothstep(0.42, 0.92, 1.0 - abs(warp2.x - warp2.y) * 2.2), 2.0);
  vec3 ridgeTint = mix(emeraldBright, amberBright, flowWave);
  col = mix(col, mix(ridgeTint, warmCream, 0.35), ridge * mix(0.32, 0.40, u_dark));

  // Harmonize overall exposure between Light (luminous airy bone-emerald-amber) & Dark (deep moody emerald-amber)
  if (u_dark < 0.5) {
    col = mix(col, warmCream, 0.14);
  } else {
    col = mix(deepObsidian, col, 0.86);
  }

  // STATIC Fine Tactile Grain (ZERO time animation — stays crisp & printed like analog paper while gradient glides!)
  float gFine = staticHash(gl_FragCoord.xy);
  float gCoarse = staticHash(floor(gl_FragCoord.xy * 0.5));
  float staticGrain = ((gFine * 0.68 + gCoarse * 0.32) - 0.5) * 0.145;
  col += staticGrain;

  // Gentle edge framing vignette
  float vig = smoothstep(1.45, 0.25, length((uv - 0.5) * vec2(1.08, 1.0)));
  col = mix(col * mix(0.92, 0.78, u_dark), col, vig);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

/**
 * Reusable Full-Coverage Fluid Organic Blob Gradient Shader with Static Analog Grain.
 * The emerald & amber-orange gradient currents glide fluidly across 100% of the canvas
 * while the fine grain texture stays completely stationary (non-flickering).
 */
export const OrganicBlobShaderCanvas = memo(function OrganicBlobShaderCanvas({
  isDark,
  variant = 'hero',
  interactive = false,
  paused = false,
  className = '',
}: OrganicBlobShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDarkRef = useRef(isDark);
  const pausedRef = useRef(paused);

  isDarkRef.current = isDark;
  pausedRef.current = paused;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let isVisible = true;
    let rafId = 0;

    let targetMx = 0.5;
    let targetMy = 0.5;
    let curMx = 0.5;
    let curMy = 0.5;

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || e.pointerType === 'touch') return;
      targetMx = Math.min(1, Math.max(0, e.clientX / Math.max(1, window.innerWidth)));
      targetMy = 1 - Math.min(1, Math.max(0, e.clientY / Math.max(1, window.innerHeight)));
    };

    if (interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });

    if (gl) {
      const compile = (type: number, src: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vs = compile(gl.VERTEX_SHADER, VERTEX_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
      const program = vs && fs ? gl.createProgram() : null;

      if (vs && fs && program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );

          const posLoc = gl.getAttribLocation(program, 'a_pos');
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          const uTime = gl.getUniformLocation(program, 'u_time');
          const uRes = gl.getUniformLocation(program, 'u_res');
          const uMouse = gl.getUniformLocation(program, 'u_mouse');
          const uDark = gl.getUniformLocation(program, 'u_dark');
          const uBanner = gl.getUniformLocation(program, 'u_banner');

          const resize = () => {
            const rect = container.getBoundingClientRect();
            const scale = Math.min(window.devicePixelRatio || 1, 1.0) * 0.9;
            const w = Math.max(200, Math.floor(rect.width * scale));
            const h = Math.max(110, Math.floor(rect.height * scale));
            if (canvas.width !== w || canvas.height !== h) {
              canvas.width = w;
              canvas.height = h;
              gl.viewport(0, 0, w, h);
            }
          };

          resize();
          const ro = new ResizeObserver(resize);
          ro.observe(container);

          let elapsed = 3.4;
          let lastNow = performance.now();

          const render = (now: number) => {
            rafId = 0;
            if (disposed) return;

            const dt = Math.min(0.05, Math.max(0.008, (now - lastNow) / 1000));
            lastNow = now;

            if (!pausedRef.current && !document.hidden) {
              if (!reducedMotion) {
                elapsed += dt;
              }
              const ease = 1 - Math.exp(-4.5 * dt);
              curMx += (targetMx - curMx) * ease;
              curMy += (targetMy - curMy) * ease;

              gl.uniform1f(uTime, elapsed);
              gl.uniform2f(uRes, canvas.width, canvas.height);
              gl.uniform2f(uMouse, curMx, curMy);
              gl.uniform1f(uDark, isDarkRef.current ? 1.0 : 0.0);
              gl.uniform1f(uBanner, variant === 'banner' ? 1.0 : 0.0);
              gl.drawArrays(gl.TRIANGLES, 0, 6);
            }

            if (!reducedMotion && isVisible) {
              rafId = requestAnimationFrame(render);
            }
          };

          let io: IntersectionObserver | null = null;
          if (typeof IntersectionObserver !== 'undefined') {
            io = new IntersectionObserver(
              (entries) => {
                const vis = entries[0]?.isIntersecting ?? true;
                isVisible = vis;
                if (vis && !disposed && !rafId && !reducedMotion) {
                  lastNow = performance.now();
                  rafId = requestAnimationFrame(render);
                }
              },
              { rootMargin: '140px' }
            );
            io.observe(container);
          }

          rafId = requestAnimationFrame(render);

          return () => {
            disposed = true;
            cancelAnimationFrame(rafId);
            io?.disconnect();
            ro.disconnect();
            if (interactive) window.removeEventListener('pointermove', onPointerMove);
            gl.deleteBuffer(buf);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
          };
        }
      }
    }

    // Graceful Canvas 2D fluid-gradient fallback
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const resize2d = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(240, Math.floor(rect.width * 0.5));
      canvas.height = Math.max(120, Math.floor(rect.height * 0.5));
    };
    resize2d();
    const ro2d = new ResizeObserver(resize2d);
    ro2d.observe(container);

    let t2d = 2.0;
    let last2d = performance.now();
    const render2d = (now: number) => {
      rafId = 0;
      if (disposed) return;
      const dt = Math.min(0.05, (now - last2d) / 1000);
      last2d = now;
      if (!pausedRef.current && !document.hidden) {
        t2d += dt * 0.45;
        const w = canvas.width;
        const h = canvas.height;
        const base = ctx2d.createLinearGradient(0, 0, w, h);
        base.addColorStop(0, '#006B4B');
        base.addColorStop(0.5, '#0F261E');
        base.addColorStop(1, '#C9561E');
        ctx2d.fillStyle = base;
        ctx2d.fillRect(0, 0, w, h);

        const orbs = [
          { x: w * (0.25 + Math.sin(t2d * 0.7) * 0.2), y: h * (0.4 + Math.cos(t2d * 0.55) * 0.25), r: Math.max(w, h) * 0.55, c: 'rgba(52, 245, 181, 0.62)' },
          { x: w * (0.75 + Math.cos(t2d * 0.6) * 0.2), y: h * (0.55 + Math.sin(t2d * 0.5) * 0.25), r: Math.max(w, h) * 0.55, c: 'rgba(244, 124, 60, 0.65)' },
          { x: w * (0.5 + Math.sin(t2d * 0.45 + 1.5) * 0.22), y: h * (0.48 + Math.cos(t2d * 0.62) * 0.22), r: Math.max(w, h) * 0.42, c: 'rgba(244, 241, 234, 0.34)' },
        ];
        for (const o of orbs) {
          const g = ctx2d.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
          g.addColorStop(0, o.c);
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx2d.fillStyle = g;
          ctx2d.fillRect(0, 0, w, h);
        }
      }
      if (!reducedMotion && isVisible) {
        rafId = requestAnimationFrame(render2d);
      }
    };

    rafId = requestAnimationFrame(render2d);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro2d.disconnect();
      if (interactive) window.removeEventListener('pointermove', onPointerMove);
    };
  }, [interactive, variant]);

  return (
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
    </div>
  );
});
