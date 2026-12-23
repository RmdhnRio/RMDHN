import { useEffect, useRef, useState } from 'react';
import { playKeyClick } from '../utils/sound';
import { createDetailedDuckMesh, DuckPart, updateDuckRig } from '../utils/duckMesh3D';

type SculptureMode = 'mobius' | 'duck' | 'torus' | 'cube';

interface AsciiSculptureCardProps {
  isDark: boolean;
  soundEnabled: boolean;
  scrollVelocityRef: React.MutableRefObject<number>;
}

const MODES: Array<{ id: SculptureMode; label: string }> = [
  { id: 'mobius', label: 'Möbius Strip' },
  { id: 'duck', label: '3D Duck' },
  { id: 'torus', label: 'Torus' },
  { id: 'cube', label: 'Cube' },
];

// Extended 16-level luminance ramp for fine sculpted mesh shading & ribbon gradients
const LUM_CHARS = ' .`,-~:;=+*#%&$@';

export function AsciiSculptureCard({
  isDark,
  soundEnabled,
  scrollVelocityRef,
}: AsciiSculptureCardProps) {
  const [mode, setMode] = useState<SculptureMode>('mobius');
  const [stageWidth, setStageWidth] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, inside: false });
  const modeRef = useRef<SculptureMode>(mode);
  modeRef.current = mode;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let rafId = 0;
    const sync = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setStageWidth(el.clientWidth);
      });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // High-resolution monospace grid for crisp 3D Möbius twist and detailed rigged 3D Duck mesh
    const cols = 96;
    const rows = 46;
    const output = new Array<string>(cols * rows);
    const zBuffer = new Float32Array(cols * rows);

    // Precompute high-detail rigged 3D duck mesh & zero-GC scratch arrays once
    const duckMesh = createDetailedDuckMesh();
    const animPos = new Float32Array(duckMesh.vertexCount * 3);
    const animNorm = new Float32Array(duckMesh.vertexCount * 3);
    const projX = new Float32Array(duckMesh.vertexCount);
    const projY = new Float32Array(duckMesh.vertexCount);
    const projInvZ = new Float32Array(duckMesh.vertexCount);
    const vertLum = new Float32Array(duckMesh.vertexCount);
    const vertRim = new Float32Array(duckMesh.vertexCount);

    let a = 0.16;
    let b = -0.82;
    let rafId = 0;
    let lastDraw = 0;
    let isVisible = true;
    let renderedOnce = false;

    const plotPoint = (
      x: number,
      y: number,
      z: number,
      nx: number,
      ny: number,
      nz: number,
      cosA: number,
      sinA: number,
      cosB: number,
      sinB: number,
      overrideChar?: string,
      doubleSided = false
    ) => {
      // Rotate Y (b) then X (a)
      const x1 = x * cosB + z * sinB;
      const z1 = -x * sinB + z * cosB;
      const y2 = y * cosA - z1 * sinA;
      const z2 = y * sinA + z1 * cosA;

      const nx1 = nx * cosB + nz * sinB;
      const nz1 = -nx * sinB + nz * cosB;
      const ny2 = ny * cosA - nz1 * sinA;
      const nz2 = ny * sinA + nz1 * cosA;

      const depth = z2 + 4.15;
      if (depth <= 0.25) return;
      const invZ = 1 / depth;

      const px = Math.floor(cols / 2 + x1 * invZ * 76);
      const py = Math.floor(rows / 2 - y2 * invZ * 37.5);
      if (px < 0 || px >= cols || py < 0 || py >= rows) return;

      const idx = py * cols + px;
      if (invZ > zBuffer[idx]) {
        zBuffer[idx] = invZ;
        if (overrideChar !== undefined) {
          output[idx] = overrideChar;
        } else {
          // Two-light studio model: upper-right key light + subtle back-left rim light
          const keyDot = nx1 * 0.44 + ny2 * 0.56 + nz2 * 0.7;
          const rimDot = Math.max(0, -nx1 * 0.6 + ny2 * 0.35 - nz2 * 0.45);
          const diffuse = doubleSided
            ? Math.abs(keyDot) * 0.9 + 0.08
            : Math.max(0, (keyDot + 0.28) / 1.28);
          const lum = Math.min(1, diffuse * 0.88 + rimDot * 0.26);
          const charIdx = Math.max(
            1,
            Math.min(LUM_CHARS.length - 1, Math.floor(lum * LUM_CHARS.length))
          );
          output[idx] = LUM_CHARS[charIdx];
        }
      }
    };

    const renderMobiusStrip = (cosA: number, sinA: number, cosB: number, sinB: number) => {
      // High-density Parametric 3D Möbius Strip with analytical tangent cross-product normals
      const R = 1.18;
      const halfW = 0.54;
      for (let u = 0; u < Math.PI * 2; u += 0.032) {
        const cu = Math.cos(u);
        const su = Math.sin(u);
        const halfU = u * 0.5;
        const ch = Math.cos(halfU);
        const sh = Math.sin(halfU);
        const isMeridian = Math.abs(Math.sin(u * 6)) < 0.06;

        for (let v = -halfW; v <= halfW; v += 0.036) {
          const rad = R + v * ch;
          const x = rad * cu;
          const y = rad * su;
          const z = v * sh;

          // Exact partial derivatives dP/du and dP/dv
          const dxdu = -0.5 * v * sh * cu - rad * su;
          const dydu = -0.5 * v * sh * su + rad * cu;
          const dzdu = 0.5 * v * ch;

          const dxdv = ch * cu;
          const dydv = ch * su;
          const dzdv = sh;

          let nx = dydu * dzdv - dzdu * dydv;
          let ny = dzdu * dxdv - dxdu * dzdv;
          let nz = dxdu * dydv - dydu * dxdv;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen;
          ny /= nLen;
          nz /= nLen;

          const isEdge = Math.abs(Math.abs(v) - halfW) < 0.028;
          const isCenterLine = Math.abs(v) < 0.022;
          const override = isEdge ? '@' : isCenterLine ? '+' : isMeridian ? ':' : undefined;

          plotPoint(
            x,
            y * 0.94,
            z * 1.18,
            nx,
            ny,
            nz,
            cosA,
            sinA,
            cosB,
            sinB,
            override,
            true
          );
        }
      }
    };

    const renderDetailed3DDuck = (
      cosA: number,
      sinA: number,
      cosB: number,
      sinB: number,
      timeSec: number
    ) => {
      // 1. Evaluate procedural hierarchical duck rig (breathing, S-neck bob, head look, periodic quack, tail wag, subtle step)
      updateDuckRig(duckMesh, timeSec, !reducedMotion, animPos, animNorm);

      const { vertexCount, triangleCount, indices, shadeBias, meshLine, partId } = duckMesh;
      const scale = 1.44;
      const halfCols = cols * 0.5;
      const halfRows = rows * 0.5;
      const camDist = 3.95;
      const projScaleX = 86;
      const projScaleY = 43.5;

      // 2. Transform & light all mesh vertices in a single linear pass
      //    Right-handed camera at (0, 0, +camDist) looking toward -Z so +z2 is closer & +nz2 faces camera
      for (let i = 0; i < vertexCount; i++) {
        const i3 = i * 3;
        const x = animPos[i3] * scale;
        const y = (animPos[i3 + 1] - 0.04) * scale;
        const z = animPos[i3 + 2] * scale;

        const x1 = x * cosB + z * sinB;
        const z1 = -x * sinB + z * cosB;
        const y2 = y * cosA - z1 * sinA;
        const z2 = y * sinA + z1 * cosA;

        const depth = camDist - z2;
        if (depth <= 0.45) {
          projInvZ[i] = 0;
          continue;
        }
        const invZ = 1 / depth;
        projInvZ[i] = invZ;
        projX[i] = halfCols + x1 * invZ * projScaleX;
        projY[i] = halfRows - y2 * invZ * projScaleY;

        const nx = animNorm[i3];
        const ny = animNorm[i3 + 1];
        const nz = animNorm[i3 + 2];

        const nx1 = nx * cosB + nz * sinB;
        const nz1 = -nx * sinB + nz * cosB;
        const ny2 = ny * cosA - nz1 * sinA;
        const nz2 = ny * sinA + nz1 * cosA;

        // Studio 3-point lighting: upper-front-right key + soft left fill + Blinn-Phong specular + crisp Fresnel rim
        const keyDot = nx1 * 0.42 + ny2 * 0.54 + nz2 * 0.72;
        const fillDot = Math.max(0, -nx1 * 0.5 + ny2 * 0.22 + nz2 * 0.35);
        const rimDot = Math.max(0, -nx1 * 0.58 + ny2 * 0.48 - nz2 * 0.25);
        const specHalf = nx1 * 0.24 + ny2 * 0.31 + nz2 * 0.92;
        const spec = Math.pow(Math.max(0, specHalf), 9) * 0.26;
        const fresnel = Math.pow(1 - Math.min(1, Math.abs(nz2)), 2.4);

        const diffuse = Math.max(0, (keyDot + 0.18) / 1.18);
        let lum = diffuse * 0.72 + fillDot * 0.14 + rimDot * 0.18 + spec + fresnel * 0.14 + shadeBias[i];
        lum = Math.max(0.02, Math.min(1, lum));

        vertLum[i] = lum;
        vertRim[i] = fresnel;
      }

      // 3. Z-buffered barycentric triangle rasterization with detailed-mesh topology emphasis
      for (let t = 0; t < triangleCount; t++) {
        const t3 = t * 3;
        const i0 = indices[t3];
        const i1 = indices[t3 + 1];
        const i2 = indices[t3 + 2];

        const iz0 = projInvZ[i0];
        const iz1 = projInvZ[i1];
        const iz2 = projInvZ[i2];
        if (iz0 <= 0 || iz1 <= 0 || iz2 <= 0) continue;

        const x0 = projX[i0];
        const y0 = projY[i0];
        const x1 = projX[i1];
        const y1 = projY[i1];
        const x2 = projX[i2];
        const y2 = projY[i2];

        const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
        if (Math.abs(area) < 0.0008) continue;

        const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
        const maxX = Math.min(cols - 1, Math.ceil(Math.max(x0, x1, x2)));
        const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
        const maxY = Math.min(rows - 1, Math.ceil(Math.max(y0, y1, y2)));
        if (minX > maxX || minY > maxY) continue;

        const invArea = 1 / area;
        const l0 = vertLum[i0];
        const l1 = vertLum[i1];
        const l2 = vertLum[i2];
        const r0 = vertRim[i0];
        const r1 = vertRim[i1];
        const r2 = vertRim[i2];

        const part = partId[i0];
        const isEye = part === DuckPart.Eye;
        const isEyeRim = part === DuckPart.EyeRim;
        const hasMeshLine = meshLine[i0] === 1 && (meshLine[i1] === 1 || meshLine[i2] === 1);

        for (let py = minY; py <= maxY; py++) {
          const sy = py + 0.5;
          const rowOffset = py * cols;
          for (let px = minX; px <= maxX; px++) {
            const sx = px + 0.5;
            const w0 = ((x1 - sx) * (y2 - sy) - (y1 - sy) * (x2 - sx)) * invArea;
            const w1 = ((x2 - sx) * (y0 - sy) - (y2 - sy) * (x0 - sx)) * invArea;
            const w2 = 1 - w0 - w1;

            if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;

            const invZ = w0 * iz0 + w1 * iz1 + w2 * iz2;
            const idx = rowOffset + px;
            if (invZ <= zBuffer[idx]) continue;

            zBuffer[idx] = invZ;

            if (isEye) {
              const eyeLum = w0 * l0 + w1 * l1 + w2 * l2;
              output[idx] = eyeLum > 0.7 ? '@' : ' ';
              continue;
            }

            if (isEyeRim) {
              output[idx] = '#';
              continue;
            }

            let lum = w0 * l0 + w1 * l1 + w2 * l2;
            const rim = w0 * r0 + w1 * r1 + w2 * r2;

            // Subtle topological mesh contour modulation for detailed 3D mesh look
            const minBary = Math.min(w0, w1, w2);
            if (hasMeshLine && minBary < 0.16 && lum > 0.18) {
              lum = Math.max(0.08, lum - 0.14);
            }

            // Crisp Fresnel rim highlight tracing the 3D waterfowl silhouette
            if (rim > 0.72 && lum > 0.22) {
              lum = Math.min(1, lum + 0.18);
            }

            const charIdx = Math.max(
              1,
              Math.min(LUM_CHARS.length - 1, Math.floor(lum * LUM_CHARS.length))
            );
            output[idx] = LUM_CHARS[charIdx];
          }
        }
      }
    };

    const renderFrame = (now: number) => {
      if (now - lastDraw >= 36) {
        lastDraw = now;
        const velBoost = Math.min(Math.abs(scrollVelocityRef.current) * 0.004, 0.085);
        const speed = reducedMotion ? 0 : 0.015 + velBoost;

        if (pointerRef.current.inside) {
          a += (pointerRef.current.y * 0.72 - a) * 0.08;
          b += (pointerRef.current.x * 1.65 - b) * 0.08 + speed * 0.2;
        } else {
          a += (0.15 * Math.sin(now * 0.00055) - a) * 0.04;
          b += speed * 0.94;
        }

        output.fill(' ');
        zBuffer.fill(0);

        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        const cosB = Math.cos(b);
        const sinB = Math.sin(b);
        const activeMode = modeRef.current;

        if (activeMode === 'mobius') {
          renderMobiusStrip(cosA, sinA, cosB, sinB);
        } else if (activeMode === 'duck') {
          renderDetailed3DDuck(cosA, sinA, cosB, sinB, now * 0.001);
        } else if (activeMode === 'torus') {
          const R1 = 0.5;
          const R2 = 1.12;
          for (let theta = 0; theta < Math.PI * 2; theta += 0.075) {
            const ct = Math.cos(theta);
            const st = Math.sin(theta);
            for (let phi = 0; phi < Math.PI * 2; phi += 0.042) {
              const cp = Math.cos(phi);
              const sp = Math.sin(phi);
              const circleX = R2 + R1 * ct;
              const circleY = R1 * st;
              plotPoint(
                circleX * cp,
                circleY,
                circleX * sp,
                ct * cp,
                st,
                ct * sp,
                cosA,
                sinA,
                cosB,
                sinB
              );
            }
          }
        } else {
          const half = 0.98;
          const step = 0.068;
          for (let u = -half; u <= half; u += step) {
            for (let v = -half; v <= half; v += step) {
              plotPoint(u, v, half, 0, 0, 1, cosA, sinA, cosB, sinB);
              plotPoint(u, v, -half, 0, 0, -1, cosA, sinA, cosB, sinB);
              plotPoint(half, u, v, 1, 0, 0, cosA, sinA, cosB, sinB);
              plotPoint(-half, u, v, -1, 0, 0, cosA, sinA, cosB, sinB);
              plotPoint(u, half, v, 0, 1, 0, cosA, sinA, cosB, sinB);
              plotPoint(u, -half, v, 0, -1, 0, cosA, sinA, cosB, sinB);
            }
          }
        }

        if (preRef.current) {
          let str = '';
          for (let r = 0; r < rows; r++) {
            str += output.slice(r * cols, (r + 1) * cols).join('') + (r < rows - 1 ? '\n' : '');
          }
          preRef.current.textContent = str;
        }
      }

      if (!reducedMotion && isVisible) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && (!reducedMotion || !renderedOnce)) {
        renderedOnce = true;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stageEl = stageRef.current;
    let io: IntersectionObserver | null = null;
    if (stageEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const visibleNow = entries[0]?.isIntersecting ?? true;
          isVisible = visibleNow;
          if (visibleNow) {
            startLoop();
          } else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { rootMargin: '120px' }
      );
      io.observe(stageEl);
    }

    startLoop();
    return () => {
      io?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [scrollVelocityRef]);

  return (
    <div className="flex h-full flex-col justify-between border border-[#141413]/22 bg-[#FAF8F3] dark:border-white/18 dark:bg-[#0D1014]">
      {/* Architectural Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141413]/15 px-5 py-4 sm:px-6 dark:border-white/12">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#008A60] dark:text-[#34F5B5]">
            INTERACTIVE ASCII PROJECTION // POINTER REACTIVE
          </p>
          <h3 className="mt-1 font-display text-xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
            Real-Time Glyph Renderer
          </h3>
        </div>

        {/* Sharp 0px Mode Segmented Controls */}
        <div
          role="group"
          aria-label="3D glyph mode"
          className="inline-flex flex-wrap gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/18 dark:bg-white/18"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => {
                playKeyClick(soundEnabled);
                setMode(m.id);
              }}
              className={`press-scale subtle-neon-ring px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-[background-color,color] duration-150 cursor-pointer ${
                mode === m.id
                  ? m.id === 'duck'
                    ? 'bg-[#C9561E] text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]'
                    : 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                  : 'bg-[#FAF8F3] text-[#52504A] hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* High-Resolution 96×46 Interactive Monospace ASCII Viewport (Sharp 0px Monolith Frame) */}
      <div className="p-5 sm:p-6">
        <div
          ref={stageRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            pointerRef.current.inside = true;
          }}
          onPointerLeave={() => {
            pointerRef.current.inside = false;
          }}
          className="lcd-grid-bg relative flex min-h-[340px] sm:min-h-[380px] items-center justify-center overflow-hidden border border-[#141413]/20 bg-[#ECEAE3] p-3 dark:border-[#34F5B5]/24 dark:bg-[#07090B]"
        >
          {/* Corner Calibration Marks */}
          <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-2 w-2 bg-[#008A60] dark:bg-[#34F5B5]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 bg-[#C9561E] dark:bg-[#F47C3C]" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#76736B] dark:text-[#848179]"
          >
            GRID 96×46 // {mode.toUpperCase()}
          </span>

          <pre
            ref={preRef}
            aria-label={`Interactive 3D ASCII projection of ${mode}`}
            style={{
              fontSize: `${Math.max(
                3.4,
                Math.min(7.8, stageWidth > 0 ? (stageWidth - 24) / (96 * 0.625) : 6.4)
              ).toFixed(2)}px`,
            }}
            className={`select-none whitespace-pre font-mono leading-[1.04] ${
              mode === 'duck'
                ? isDark
                  ? 'text-[#F59E56]'
                  : 'text-[#9C3F14]'
                : isDark
                ? 'text-[#34F5B5]'
                : 'text-[#0E5C43]'
            }`}
          />
        </div>

        <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
          Move your pointer across the glyph stage to rotate the non-orientable 3D Möbius strip, detailed rigged 3D duck mesh, or geometric forms.
        </p>
      </div>
    </div>
  );
}
