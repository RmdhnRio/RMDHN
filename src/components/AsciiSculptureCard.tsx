import { useEffect, useRef, useState } from 'react';
import { playKeyClick } from '../utils/sound';

type SculptureMode = 'mobius' | 'skull' | 'torus' | 'cube';

interface AsciiSculptureCardProps {
  isDark: boolean;
  soundEnabled: boolean;
  scrollVelocityRef: React.MutableRefObject<number>;
}

const MODES: Array<{ id: SculptureMode; label: string }> = [
  { id: 'mobius', label: 'Möbius Strip' },
  { id: 'skull', label: '3D Skull' },
  { id: 'torus', label: 'Torus' },
  { id: 'cube', label: 'Cube' },
];

// Extended 16-level luminance ramp for fine anatomical bone shading & ribbon gradients
const LUM_CHARS = ' .`,-~:;=+*#%&$@';

// Pure deterministic cranial surface evaluator for exact finite-difference 3D bone normals
function sampleCraniumPoint(phi: number, theta: number, out: [number, number, number]): boolean {
  const cp = Math.cos(phi);
  const sp = Math.sin(phi);
  const ct = Math.cos(theta); // +1 anterior face, -1 occiput back
  const st = Math.sin(theta); // left/right symmetry

  // Base neurocranium vault (slightly taller in back, narrower at temples)
  let x = 0.98 * cp * st;
  let y = 1.04 * sp + 0.34;
  let z = 1.14 * cp * ct;

  // Parietal bosses (subtle upper-side widening of human cranium)
  const parietal =
    Math.exp(-Math.pow((y - 0.68) * 2.8, 2)) *
    Math.exp(-Math.pow((z + 0.22) * 2.1, 2)) *
    Math.pow(Math.abs(st), 1.6);
  x *= 1 + parietal * 0.08;

  // Occipital vault curve in rear
  if (z < -0.1 && y > 0.1) {
    z -= Math.exp(-Math.pow((y - 0.38) * 2.3, 2)) * 0.14;
  }

  // Deep recessed temporal fossae above the cheekbones on both flanks
  const templeFossa =
    Math.exp(-Math.pow((y - 0.34) * 4.2, 2)) *
    Math.exp(-Math.pow((z - 0.16) * 2.9, 2)) *
    Math.pow(Math.abs(st), 2.0);
  x *= 1 - templeFossa * 0.18;

  // Narrow lower viscerocranium below the zygomatic arch
  if (y < 0.2) {
    const t = Math.min(1, (0.2 - y) / 0.85);
    x *= 1 - t * 0.31;
    if (z < 0.05) {
      z *= 1 - t * 0.62;
    }
  }

  // Anterior facial bone sculpting
  if (z > 0.12) {
    // Double-arched supraorbital brow ridge + subtle glabella dip between brows
    const browArchL =
      Math.exp(-Math.pow((y - 0.43 - 0.03 * Math.cos((x + 0.33) * 5)) * 8.2, 2)) *
      Math.exp(-Math.pow((x + 0.33) * 3.1, 2));
    const browArchR =
      Math.exp(-Math.pow((y - 0.43 - 0.03 * Math.cos((x - 0.33) * 5)) * 8.2, 2)) *
      Math.exp(-Math.pow((x - 0.33) * 3.1, 2));
    const glabella =
      Math.exp(-Math.pow((y - 0.39) * 8.0, 2)) * Math.exp(-Math.pow(x * 7.0, 2)) * 0.07;

    // Prominent flaring zygomatic cheekbones
    const zygoma =
      Math.exp(-Math.pow((y - 0.01) * 6.8, 2)) *
      Math.exp(-Math.pow((Math.abs(x) - 0.56) * 4.6, 2)) *
      0.24;

    // Deep sub-zygomatic buccal hollows underneath cheekbones
    const buccalHollow =
      Math.exp(-Math.pow((y + 0.26) * 5.6, 2)) *
      Math.exp(-Math.pow((Math.abs(x) - 0.52) * 4.8, 2)) *
      0.2;

    // Sharp projecting nasal bridge between eye sockets
    const nasalBridge =
      Math.exp(-Math.pow((y - 0.23) * 6.6, 2)) *
      Math.exp(-Math.pow(x * 10.5, 2)) *
      0.16;

    // Subtle frontal eminence (forehead contour)
    const forehead =
      Math.exp(-Math.pow((y - 0.72) * 3.4, 2)) *
      Math.exp(-Math.pow(x * 1.9, 2)) *
      0.06;

    z += (browArchL + browArchR) * 0.17 + glabella + zygoma - buccalHollow + nasalBridge + forehead;
  }

  out[0] = x;
  out[1] = y;
  out[2] = z;

  return y >= -0.44;
}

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
    // High-resolution monospace grid for crisp 3D Möbius twist and fine anatomical Skull
    const cols = 96;
    const rows = 46;
    const output = new Array<string>(cols * rows);
    const zBuffer = new Float32Array(cols * rows);

    // Pre-allocated scratch buffers outside render loop (zero GC)
    const p0: [number, number, number] = [0, 0, 0];
    const pPhi: [number, number, number] = [0, 0, 0];
    const pTheta: [number, number, number] = [0, 0, 0];

    let a = 0.2;
    let b = -0.32;
    let rafId = 0;
    let lastDraw = 0;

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
          const diffuse = doubleSided ? Math.abs(keyDot) * 0.9 + 0.08 : Math.max(0, (keyDot + 0.28) / 1.28);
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

    const renderHighDetail3DSkull = (cosA: number, sinA: number, cosB: number, sinB: number) => {
      const eps = 0.015;

      // 1. High-resolution Sculpted Cranium with true finite-difference bone normals
      for (let phi = -Math.PI * 0.47; phi <= Math.PI * 0.5; phi += 0.032) {
        for (let theta = 0; theta < Math.PI * 2; theta += 0.032) {
          if (!sampleCraniumPoint(phi, theta, p0)) continue;
          const x = p0[0];
          const y = p0[1];
          const z = p0[2];

          // Finite-difference surface tangent vectors for crisp ridge & cavity shading
          sampleCraniumPoint(phi + eps, theta, pPhi);
          sampleCraniumPoint(phi, theta + eps, pTheta);

          const t1x = pPhi[0] - x;
          const t1y = pPhi[1] - y;
          const t1z = pPhi[2] - z;
          const t2x = pTheta[0] - x;
          const t2y = pTheta[1] - y;
          const t2z = pTheta[2] - z;

          // Outward cross product (t2 × t1)
          let nx = t2y * t1z - t2z * t1y;
          let ny = t2z * t1x - t2x * t1z;
          let nz = t2x * t1y - t2y * t1x;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen;
          ny /= nLen;
          nz /= nLen;

          // Ensure outward orientation on poles
          if (nx * x + ny * (y - 0.34) + nz * z < 0) {
            nx = -nx;
            ny = -ny;
            nz = -nz;
          }

          let px = x;
          let py = y;
          let pz = z;
          let overrideCh: string | undefined;

          if (z > 0.16) {
            // Angled anatomical human eye sockets (slightly canted squarish-oval orbits)
            const tilt = 0.14;
            const lx = x + 0.35;
            const ly = y - 0.21;
            const lrx = lx * Math.cos(tilt) - ly * Math.sin(tilt);
            const lry = lx * Math.sin(tilt) + ly * Math.cos(tilt);
            const eyeL = Math.pow(Math.abs(lrx) / 0.24, 2.35) + Math.pow(Math.abs(lry) / 0.185, 2.35);

            const rx = x - 0.35;
            const ry = y - 0.21;
            const rrx = rx * Math.cos(-tilt) - ry * Math.sin(-tilt);
            const rry = rx * Math.sin(-tilt) + ry * Math.cos(-tilt);
            const eyeR = Math.pow(Math.abs(rrx) / 0.24, 2.35) + Math.pow(Math.abs(rry) / 0.185, 2.35);

            const minEye = Math.min(eyeL, eyeR);

            if (minEye < 0.62) {
              // Deep pitch-dark optic cavity inside the eye orbit
              plotPoint(px, py, pz - 0.38, 0, 0, -0.8, cosA, sinA, cosB, sinB, ' ');
              continue;
            } else if (minEye < 0.92) {
              // Recessed conical inner orbital bone wall (dark ambient occlusion gradient)
              const wallDepth = (0.92 - minEye) / 0.3;
              pz -= wallDepth * 0.26;
              overrideCh = wallDepth > 0.55 ? '.' : ':';
            } else if (minEye < 1.14) {
              // Sharp beveled supraorbital & infraorbital bone rim catching specular light
              pz += 0.045;
              nx *= 0.8;
              ny += y > 0.21 ? -0.35 : 0.35;
              nz += 0.35;
              const rl = Math.hypot(nx, ny, nz) || 1;
              nx /= rl;
              ny /= rl;
              nz /= rl;
            }

            // Inverted-heart piriform nasal aperture with central vomer/nasal septum
            const inNoseY = y > -0.25 && y < 0.12;
            const noseT = (0.12 - y) / 0.37;
            // Slightly heart-notched bottom of nasal aperture
            const bottomNotch = y < -0.17 ? Math.max(0, (-0.17 - y) / 0.08) * 0.045 : 0;
            const noseHalfW = 0.025 + Math.pow(Math.max(0, noseT), 0.72) * 0.15 - bottomNotch;

            if (inNoseY && Math.abs(x) < noseHalfW) {
              if (Math.abs(x) < 0.022 && y < 0.05) {
                // Crisp vertical nasal septum bone (vomer)
                plotPoint(px, py, pz - 0.06, 0, 0.1, 0.98, cosA, sinA, cosB, sinB, '|');
              } else if (Math.abs(x) > noseHalfW - 0.024) {
                // Shadowed lateral piriform rim
                plotPoint(px, py, pz - 0.14, -Math.sign(x) * 0.7, 0, 0.4, cosA, sinA, cosB, sinB, ':');
              } else {
                // Deep dark nasal cavity
                plotPoint(px, py, pz - 0.34, 0, 0, -0.6, cosA, sinA, cosB, sinB, ' ');
              }
              continue;
            }

            // Coronal suture seam across upper frontal/parietal bone
            const sutureWave = Math.sin(x * 26) * 0.015;
            if (Math.abs(y - (0.82 + sutureWave)) < 0.018 && Math.abs(x) < 0.62) {
              overrideCh = '-';
            }
          }

          // Subtle sagittal suture along the top crown
          if (y > 0.86 && Math.abs(x + Math.sin(z * 22) * 0.014) < 0.016) {
            overrideCh = ':';
          }

          plotPoint(px, py, pz, nx, ny, nz, cosA, sinA, cosB, sinB, overrideCh);
        }
      }

      // 2. Sculpted Detached Zygomatic Arch Bridges (open cheekbone arches sweeping to temples)
      for (const side of [-1, 1]) {
        for (let t = 0; t <= 1; t += 0.032) {
          const archZ = 0.66 - t * 0.88;
          const bow = Math.sin(t * Math.PI);
          const archX = side * (0.62 + bow * 0.21);
          const archY = -0.02 + bow * 0.06;
          for (let h = -0.065; h <= 0.045; h += 0.036) {
            const ny = h > 0 ? 0.45 : h < -0.03 ? -0.45 : 0.08;
            plotPoint(archX, archY + h, archZ, side * 0.82, ny, 0.35, cosA, sinA, cosB, sinB);
          }
        }
      }

      // 3. Detailed Maxilla (Alveolar Root Ridges), Individually Carved Upper/Lower Teeth & Articulated Mandible
      for (let angle = -Math.PI * 0.56; angle <= Math.PI * 0.56; angle += 0.028) {
        const sa = Math.sin(angle);
        const ca = Math.cos(angle);
        const absA = Math.abs(angle);
        const isDentalArch = absA < 0.88;

        for (let y = -1.06; y <= -0.24; y += 0.034) {
          const isRamus = absA >= 0.88;

          // Ascending mandibular ramus connects jaw corner up toward zygomatic arch
          if (isRamus) {
            const ramusMinY = -0.84 + (absA - 0.88) * 0.38;
            if (y < ramusMinY) continue;
            const rx = Math.sign(angle) * (0.63 + (absA - 0.88) * 0.14);
            const rz = 0.22 - (absA - 0.88) * 0.62;
            plotPoint(rx, y, rz, Math.sign(angle) * 0.9, -0.1, 0.25, cosA, sinA, cosB, sinB);
            continue;
          }

          // Parabolic U-shaped dental arch & sculpted chin profile
          const chinT = y < -0.78 ? Math.max(0, (-0.78 - y) / 0.28) : 0;
          // Slight squared mental protuberance at chin
          const chinFlare = chinT * Math.exp(-Math.pow(angle * 2.2, 2)) * 0.13;
          // Recessed mental fossa just below lower teeth
          const mentalDip =
            Math.exp(-Math.pow((y + 0.8) * 14, 2)) *
            Math.exp(-Math.pow(angle * 2.4, 2)) *
            0.055;

          const width = 0.56 * (1 - chinT * 0.18);
          const depth = 0.76 + chinFlare - mentalDip;

          let x = sa * width;
          let z = ca * depth + 0.14;
          let overrideCh: string | undefined;

          // Alveolar bone root ridges above upper teeth
          if (y >= -0.44 && y <= -0.28 && absA < 0.78) {
            const rootWave = Math.cos(angle * 15) * 0.024;
            z += rootWave;
          }

          // Individually carved Upper & Lower Teeth (10 visible teeth across front arch)
          if (isDentalArch && y > -0.76 && y < -0.38) {
            const toothPhase = Math.sin(angle * 15.0);
            const biteGap = Math.abs(y + 0.57) < 0.025;
            const upperGum = y > -0.42;
            const lowerGum = y < -0.72;

            if (biteGap) {
              // Dark horizontal occlusal bite separation between upper and lower teeth
              plotPoint(x, y, z - 0.08, 0, 0, -0.5, cosA, sinA, cosB, sinB, ' ');
              continue;
            } else if (upperGum || lowerGum) {
              // Alveolar gum margin bone line
              overrideCh = '=';
            } else if (Math.abs(toothPhase) < 0.2) {
              // Vertical interdental gap between individual teeth
              plotPoint(x, y, z - 0.05, sa, 0, ca * 0.4, cosA, sinA, cosB, sinB, ':');
              continue;
            } else {
              // Convex ivory tooth enamel crown catching crisp specular highlight
              z += 0.032 * Math.abs(toothPhase);
              overrideCh = Math.abs(toothPhase) > 0.76 && ca > 0.55 ? '@' : '#';
            }
          }

          // Gonial jaw angle highlight at lower side corners of mandible
          const nx = sa * 0.86;
          const ny = y < -0.88 ? -0.45 : -0.08;
          const nz = ca * 0.88;
          plotPoint(x, y, z, nx, ny, nz, cosA, sinA, cosB, sinB, overrideCh);
        }
      }
    };

    const renderFrame = (now: number) => {
      if (now - lastDraw >= 36) {
        lastDraw = now;
        const velBoost = Math.min(Math.abs(scrollVelocityRef.current) * 0.004, 0.085);
        const speed = reducedMotion ? 0 : 0.016 + velBoost;

        if (pointerRef.current.inside) {
          a += (pointerRef.current.y * 0.72 - a) * 0.08;
          b += (pointerRef.current.x * 1.45 - b) * 0.08 + speed * 0.22;
        } else {
          a += (0.18 * Math.sin(now * 0.00055) - a) * 0.04;
          b += speed * 0.98;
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
        } else if (activeMode === 'skull') {
          renderHighDetail3DSkull(cosA, sinA, cosB, sinB);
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

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [scrollVelocityRef]);

  return (
    <div className="frosted-panel frosted-panel-interactive flex h-full flex-col justify-between rounded-[24px] p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#76736B] dark:text-[#9A9891]">
            Interactive ASCII Projection · Pointer Reactive
          </p>
          <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
            Real-Time Glyph Renderer
          </h3>
        </div>

        {/* Interactive Mode Segmented Controls */}
        <div
          role="group"
          aria-label="3D glyph mode"
          className="flex flex-wrap items-center gap-1 rounded-xl bg-[#E5E0D5] p-1 dark:bg-[#0B0D10]"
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
              className={`press-scale subtle-neon-ring rounded-lg px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                mode === m.id
                  ? m.id === 'skull'
                    ? 'bg-[#C9561E] text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]'
                    : 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                  : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* High-Resolution 96×46 Interactive Monospace ASCII Viewport (Auto-fitted so zero clipping occurs) */}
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
        className="lcd-grid-bg mt-6 flex min-h-[340px] sm:min-h-[380px] items-center justify-center overflow-hidden rounded-[14px] border border-[#141413]/12 bg-[#E8EBE7] p-3 shadow-[inset_0_2px_12px_rgba(20,20,19,0.08)] dark:border-[#34F5B5]/18 dark:bg-[#0B1010] dark:shadow-[inset_0_2px_18px_rgba(0,0,0,0.72)]"
      >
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
            mode === 'skull'
              ? isDark
                ? 'text-[#F59E56]'
                : 'text-[#9C3F14]'
              : isDark
              ? 'text-[#34F5B5]'
              : 'text-[#0E5C43]'
          }`}
        />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
        Move your pointer across the glyph stage to rotate the non-orientable 3D Möbius strip, high-resolution anatomical 3D skull, or geometric forms.
      </p>
    </div>
  );
}
