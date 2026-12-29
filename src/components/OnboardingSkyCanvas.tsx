import { memo, useEffect, useRef } from 'react';

interface OnboardingSkyCanvasProps {
  isDark: boolean;
  paused?: boolean;
  className?: string;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

const VERTEX_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * Procedural Textured Atmospheric Twilight Sky + Multi-Scale Cosmic Dust + 4-Point Stars
 * re-tuned strictly to RMDHN Primary Colors:
 *   Obsidian (#05080D), Deep Pine (#07241D), Emerald (#008A60 / #34F5B5),
 *   Amber-Orange (#C9561E / #F47C3C), and Warm Bone (#F4F1EA).
 */
const FRAGMENT_SRC = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_dark;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash21s(vec2 p, float salt) {
  return hash21(p + vec2(salt * 19.31, salt * 47.17));
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = rot * p * 2.02 + vec2(5.2, 1.3);
    amp *= 0.5;
  }
  return value;
}

// Oriented elliptical atmospheric glow pool ($lamp / $splat from reference shader)
float lampPool(vec2 p, vec2 center, vec2 spread, float angle) {
  vec2 d = p - center;
  float c = cos(angle);
  float s = sin(angle);
  vec2 r = vec2(d.x * c + d.y * s, d.y * c - d.x * s);
  vec2 q = r / spread;
  return exp(-dot(q, q));
}

// Sculpted 4-point + subtle diagonal celestial star (reference star equation)
vec3 fourPointStar(vec2 p, vec2 center, float sizeScale, float rotAngle, float twinkle, vec3 tint) {
  vec2 d = p - center;
  float c = cos(rotAngle);
  float s = sin(rotAngle);
  float r = length(d);
  float xa = abs(d.x * c - d.y * s);
  float ya = abs(d.x * s + d.y * c);

  float core = exp(-pow(r / (0.0055 * sizeScale), 2.0));
  float glow = exp(-pow(r / (0.015 * sizeScale), 2.0));
  float halo = exp(-pow(r / (0.036 * sizeScale), 1.4));

  float rayX = exp(-pow(ya / (0.0012 * sizeScale), 1.25)) * exp(-pow(xa / (0.052 * sizeScale), 1.5));
  float rayY = exp(-pow(xa / (0.0012 * sizeScale), 1.25)) * exp(-pow(ya / (0.052 * sizeScale), 1.5));
  float d1 = abs((d.x + d.y) * 0.7071);
  float d2 = abs((d.x - d.y) * 0.7071);
  float diag = (exp(-pow(d1 / (0.0011 * sizeScale), 1.3)) * exp(-pow(d2 / (0.026 * sizeScale), 1.5))
              + exp(-pow(d2 / (0.0011 * sizeScale), 1.3)) * exp(-pow(d1 / (0.026 * sizeScale), 1.5))) * 0.42;

  float rays = clamp(rayX + rayY + diag, 0.0, 1.25);
  vec3 cOut = tint * halo * 0.48;
  cOut += mix(tint, vec3(1.0, 0.96, 0.90), 0.55) * rays * 0.92;
  cOut += vec3(1.0, 0.99, 0.97) * clamp(core * 1.15 + glow * 0.52, 0.0, 1.2);
  return cOut * twinkle;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 m = (u_mouse - 0.5) * 0.14;

  // Aspect-normalized sky coordinates centered at (0, 0)
  vec2 gx = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  float t = u_time * 0.14;

  // Dual-stage fluid domain warp for atmospheric desert sky currents
  vec2 q = vec2(
    fbm(gx * 1.35 + vec2(t * 0.48, -t * 0.14) + m * 0.65),
    fbm(gx * 1.35 + vec2(-t * 0.30 + 4.2, t * 0.22 + 2.1) - m * 0.45)
  );
  vec2 r = vec2(
    fbm(gx * 1.85 + q * 2.0 + vec2(t * 0.28, 1.7)),
    fbm(gx * 1.75 + q * 1.85 + vec2(-t * 0.24, 6.4))
  );

  float flow = fbm(gx * 1.45 + r * 1.65);
  float silk = smoothstep(0.30, 0.88, 1.0 - abs(r.x - r.y) * 2.35);

  float horizonBand = exp(-pow((uv.y - 0.34) * 3.0, 2.0));
  float upperSky = smoothstep(0.36, 0.96, uv.y);

  // RMDHN Primary Atmospheric Palette
  vec3 zenithNight = mix(vec3(0.045, 0.072, 0.088), vec3(0.020, 0.028, 0.044), u_dark);
  vec3 deepPine    = mix(vec3(0.032, 0.23, 0.18),   vec3(0.016, 0.135, 0.112), u_dark);
  vec3 emeraldCore = vec3(0.0, 0.541, 0.376);       // #008A60
  vec3 emeraldGlow = vec3(0.204, 0.961, 0.710);     // #34F5B5
  vec3 amberDeep   = mix(vec3(0.788, 0.337, 0.118), vec3(0.56, 0.21, 0.075), u_dark); // #C9561E
  vec3 amberGlow   = vec3(0.957, 0.486, 0.235);     // #F47C3C
  vec3 warmBone    = vec3(0.957, 0.945, 0.918);     // #F4F1EA

  float horizontalSweep = clamp(uv.x * 0.85 + (q.x - 0.5) * 0.52 + (r.y - 0.5) * 0.32, 0.0, 1.0);
  vec3 col = mix(deepPine, zenithNight, upperSky * 0.88);

  // Sculpted oriented light pools ($lamp / $splat style) drifting gently across the twilight sky
  vec2 driftA = vec2(sin(t * 0.7) * 0.08, cos(t * 0.5) * 0.04) + m * 0.35;
  vec2 driftB = vec2(cos(t * 0.6) * 0.09, sin(t * 0.55) * 0.04) - m * 0.30;

  float pEmerald1 = lampPool(gx, vec2(-0.42 * aspect * 0.52, -0.02) + driftA, vec2(0.56, 0.18), -0.14);
  float pEmerald2 = lampPool(gx, vec2(-0.18 * aspect * 0.45, 0.14) - driftB * 0.6, vec2(0.42, 0.14), 0.12);
  float pAmber1   = lampPool(gx, vec2(0.40 * aspect * 0.52, -0.06) + driftB, vec2(0.54, 0.17), 0.16);
  float pAmber2   = lampPool(gx, vec2(0.14 * aspect * 0.45, -0.14) + driftA * 0.7, vec2(0.48, 0.12), -0.08);
  float pBoneHaze = lampPool(gx, vec2(0.0, -0.13) + m * 0.2, vec2(0.62, 0.13), 0.02);

  col += emeraldCore * pEmerald1 * mix(0.62, 0.50, u_dark);
  col += emeraldGlow * pEmerald2 * mix(0.24, 0.18, u_dark);
  col += amberDeep   * pAmber1   * mix(0.66, 0.54, u_dark);
  col += amberGlow   * pAmber2   * mix(0.32, 0.24, u_dark);
  col += warmBone    * pBoneHaze * mix(0.24, 0.14, u_dark);

  // Flowing atmospheric ribbons & silk wisps
  vec3 ribbonCol = mix(emeraldCore, amberDeep, horizontalSweep);
  col = mix(col, ribbonCol, clamp(flow * 0.52 * (1.0 - upperSky * 0.52), 0.0, 0.64));
  vec3 filamentTint = mix(emeraldGlow, amberGlow, smoothstep(0.26, 0.76, horizontalSweep));
  col += filamentTint * silk * (0.12 + 0.16 * horizonBand) * mix(1.06, 0.86, u_dark);

  // Warm desert twilight horizon haze directly illuminating behind the RMDHN monolith
  vec3 horizonGlow = mix(
    mix(emeraldGlow * 0.68, amberGlow * 0.92, smoothstep(0.18, 0.82, uv.x + (q.x - 0.5) * 0.3)),
    warmBone,
    mix(0.34, 0.16, u_dark)
  );
  col = mix(col, horizonGlow, horizonBand * mix(0.46, 0.34, u_dark));

  // Subtle zenith atmospheric aura behind the small blackhole
  vec2 bhPos = vec2(m.x * 0.06, 0.315 + m.y * 0.04);
  float bhDist = length(gx - bhPos);
  col += mix(emeraldGlow, amberGlow, 0.42) * exp(-bhDist * 6.2) * 0.16;

  // Two delicate 4-point celestial stars flanking the upper sky (reference star motif)
  float tw1 = 0.82 + 0.18 * sin(u_time * 1.6 + 0.8);
  float tw2 = 0.80 + 0.20 * sin(u_time * 2.1 + 3.4);
  col += fourPointStar(gx, vec2(-0.34 * aspect * 0.65, 0.24) + m * 0.15, 0.82, 0.18, tw1, emeraldGlow);
  col += fourPointStar(gx, vec2(0.36 * aspect * 0.65, 0.20) + m * 0.18, 0.66, -0.26, tw2, amberGlow);

  // ---------- 4-LAYER MULTI-SCALE HASHED COSMIC DUST (Exact aragakey speck algorithm) ----------
  float prelum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float skyDustMask = smoothstep(0.14, 0.42, uv.y); // rich across entire sky & horizon haze
  vec2 dustCoord = gx + vec2(u_time * 0.0022, -u_time * 0.0009) + m * 0.12;

  for (int k = 0; k < 4; k++) {
    float fk = float(k);
    float cs = (k == 0) ? 0.013 : (k == 1) ? 0.023 : (k == 2) ? 0.041 : 0.072;
    float off = (k == 0) ? 17.3 : (k == 1) ? 51.1 : (k == 2) ? 83.7 : 127.9;
    float mult = (k == 0) ? 0.62 : (k == 1) ? 0.72 : (k == 2) ? 0.68 : 0.54;
    float baseR = (k == 0) ? 0.62 : (k == 1) ? 0.82 : (k == 2) ? 1.08 : 1.38;
    float varR  = (k == 0) ? 0.48 : (k == 1) ? 0.65 : (k == 2) ? 0.90 : 1.25;

    // Slight parallax per dust depth layer
    vec2 layerCoord = dustCoord + m * (0.04 * (fk + 1.0));
    vec2 cc = floor(layerCoord / cs);
    vec2 ch = cc + off;

    float ra = hash21s(ch, 1.0);
    float rb = hash21s(ch, 2.0);
    float rc = hash21s(ch, 3.0);
    float rd = hash21s(ch, 4.0);
    float rk = hash21s(ch, 5.0);

    vec2 dp = (cc + 0.25 + 0.5 * vec2(ra, rb)) * cs;

    // Density swells along glowing atmospheric bands AND deep dark zenith sky (avoiding crowding directly on BH core)
    float darkW = 1.0 - smoothstep(0.12, 0.28, prelum);
    float bhClear = smoothstep(0.05, 0.15, length(gx - bhPos));
    float dens = (0.18 + 2.35 * smoothstep(0.10, 0.60, prelum)) * (1.0 + 0.34 * darkW) * skyDustMask * bhClear;

    if (rd < dens * mult) {
      float cat = hash21s(ch, 6.0);
      float hc = hash21s(ch, 7.0);

      // Cosmic dust palette strictly grounded in RMDHN primary colors + champagne bone sparkles
      vec3 dcol;
      if (cat < 0.34) {
        dcol = mix(vec3(1.0, 0.955, 0.90), vec3(0.957, 0.945, 0.918), hc); // Warm Bone
      } else if (cat < 0.62) {
        dcol = mix(vec3(0.957, 0.486, 0.235), vec3(1.0, 0.78, 0.42), hc);   // Amber-Orange to Gold
      } else if (cat < 0.88) {
        dcol = mix(vec3(0.204, 0.961, 0.710), vec3(0.0, 0.76, 0.54), hc);   // Emerald Mint
      } else {
        dcol = mix(vec3(0.45, 0.88, 1.0), vec3(1.0, 0.99, 0.97), hc);       // Crisp Starlight Cyan-White
      }

      float rr = (baseR + rc * rc * varR) / 760.0;
      float sdist = length(layerCoord - dp);
      float feather = max(0.00055, 1.15 / max(u_res.y, 1.0));
      float dotv = clamp((rr - sdist) / feather, 0.0, 1.0);

      float shimmer = 0.76 + 0.24 * sin(u_time * (1.1 + rk * 2.2) + (ra + rb) * 24.0);
      col = mix(col, dcol * (0.86 + 0.14 * rk), dotv * (0.58 + 0.36 * rk) * shimmer);
    }
  }

  // ---------- MULTI-FREQUENCY LUMINANCE-WEIGHTED CHROMATIC FILM GRAIN (Exact aragakey grain) ----------
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec2 ng = gx;
  vec2 ngRot = vec2(ng.x * 0.8 - ng.y * 0.6, ng.x * 0.6 + ng.y * 0.8);

  // Stationary spatial coordinates -> zero temporal flicker while sky & dust flow smoothly!
  float g1 = noise(ng * 620.0 + 2.1);
  float g2 = noise(ng * 620.0 + 17.3);
  float g3 = noise(ng * 620.0 + 41.7);
  float g4 = noise(ngRot * 900.0 + 7.7);
  float g5 = noise(ng * 300.0 + 29.4);

  float gw = 0.24 + 0.22 * smoothstep(0.06, 0.36, lum) + 0.32 * smoothstep(0.36, 0.72, lum) - 0.64 * smoothstep(0.80, 0.97, lum);
  vec3 filmGrain = vec3(((g1 - 0.5) + 0.34 * (g4 - 0.5) + 0.26 * (g5 - 0.5)) * (0.36 * gw))
                 + (vec3(g2, g2, g3) - 0.5) * (0.12 * gw);
  col += filmGrain;

  // Soft cinematic framing vignette
  float vig = smoothstep(1.42, 0.28, length((uv - vec2(0.5, 0.48)) * vec2(1.06, 1.02)));
  col *= mix(0.76, 1.0, vig);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export const OnboardingSkyCanvas = memo(function OnboardingSkyCanvas({
  isDark,
  paused = false,
  className = '',
  onCanvasReady,
}: OnboardingSkyCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDarkRef = useRef(isDark);
  const pausedRef = useRef(paused);
  const onCanvasReadyRef = useRef(onCanvasReady);

  isDarkRef.current = isDark;
  pausedRef.current = paused;
  onCanvasReadyRef.current = onCanvasReady;

  useEffect(() => {
    onCanvasReadyRef.current?.(canvasRef.current);
    return () => {
      onCanvasReadyRef.current?.(null);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let rafId = 0;

    let targetMx = 0.5;
    let targetMy = 0.5;
    let curMx = 0.5;
    let curMy = 0.5;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetMx = Math.min(1, Math.max(0, e.clientX / Math.max(1, window.innerWidth)));
      targetMy = 1 - Math.min(1, Math.max(0, e.clientY / Math.max(1, window.innerHeight)));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'low-power',
    });

    if (gl) {
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          gl.deleteShader(s);
          return null;
        }
        return s;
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

          const resize = () => {
            const rect = container.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
            const w = Math.max(280, Math.floor(rect.width * dpr * 0.9));
            const h = Math.max(180, Math.floor(rect.height * dpr * 0.9));
            if (canvas.width !== w || canvas.height !== h) {
              canvas.width = w;
              canvas.height = h;
              gl.viewport(0, 0, w, h);
            }
          };

          resize();
          const ro = new ResizeObserver(resize);
          ro.observe(container);

          let elapsed = 4.2;
          let lastNow = performance.now();

          const render = (now: number) => {
            rafId = 0;
            if (disposed) return;

            const dt = Math.min(0.05, Math.max(0.008, (now - lastNow) / 1000));
            lastNow = now;

            if (!pausedRef.current && !document.hidden) {
              if (!reducedMotion) {
                elapsed += dt * 0.42;
              }
              const ease = 1 - Math.exp(-2.8 * dt);
              curMx += (targetMx - curMx) * ease;
              curMy += (targetMy - curMy) * ease;

              gl.uniform1f(uTime, elapsed);
              gl.uniform2f(uRes, canvas.width, canvas.height);
              gl.uniform2f(uMouse, curMx, curMy);
              gl.uniform1f(uDark, isDarkRef.current ? 1.0 : 0.0);
              gl.drawArrays(gl.TRIANGLES, 0, 6);
            }

            if (!reducedMotion) {
              rafId = requestAnimationFrame(render);
            }
          };

          rafId = requestAnimationFrame(render);

          return () => {
            disposed = true;
            cancelAnimationFrame(rafId);
            ro.disconnect();
            window.removeEventListener('pointermove', onPointerMove);
            gl.deleteBuffer(buf);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
          };
        }
      }
    }

    // Graceful 2D Canvas atmospheric twilight fallback with dust specks
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      window.removeEventListener('pointermove', onPointerMove);
      return;
    }

    const draw2d = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width * 0.5));
      canvas.height = Math.max(200, Math.floor(rect.height * 0.5));
      const w = canvas.width;
      const h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#05080D');
      grad.addColorStop(0.55, '#07241D');
      grad.addColorStop(0.82, '#C9561E');
      grad.addColorStop(1, '#080A0E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    };

    draw2d();
    const ro2d = new ResizeObserver(draw2d);
    ro2d.observe(container);

    return () => {
      disposed = true;
      ro2d.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
    </div>
  );
});
