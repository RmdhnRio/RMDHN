// Procedural High-Detail Rigged 3D Duck Mesh for Real-Time ASCII Glyph Projection
// Composite anatomical geometry: lofted waterfowl torso, S-curved neck, sculpted head,
// glossy eyes with eyelid collars, wide spatulate bill with nares & hinged lower mandible,
// layered folded wings with feather tiers, fanned tail rectrices + drake curl, and
// articulated legs with three-toed webbed feet.

export enum DuckPart {
  Torso = 0,
  Neck = 1,
  Head = 2,
  Eye = 3,
  EyeRim = 4,
  UpperBill = 5,
  LowerBill = 6,
  WingLeft = 7,
  WingRight = 8,
  Tail = 9,
  LegLeft = 10,
  LegRight = 11,
  FootWeb = 12,
}

export interface DetailedDuckMesh {
  vertexCount: number;
  triangleCount: number;
  basePos: Float32Array;
  baseNorm: Float32Array;
  partId: Uint8Array;
  rigWeight: Float32Array; // 0..1 blend weight for hierarchical rig parts
  shadeBias: Float32Array; // Anatomical albedo/AO offset (-1..+1)
  meshLine: Uint8Array; // 1 = subtle topological mesh contour loop
  indices: Uint16Array;
}

interface MeshBuilder {
  pos: number[];
  norm: number[];
  part: number[];
  weight: number[];
  bias: number[];
  line: number[];
  idx: number[];
}

function createBuilder(): MeshBuilder {
  return {
    pos: [],
    norm: [],
    part: [],
    weight: [],
    bias: [],
    line: [],
    idx: [],
  };
}

function pushVertex(
  b: MeshBuilder,
  x: number,
  y: number,
  z: number,
  nx: number,
  ny: number,
  nz: number,
  part: DuckPart,
  weight: number,
  bias: number,
  isLine: number
): number {
  const len = Math.hypot(nx, ny, nz) || 1;
  const vIdx = b.pos.length / 3;
  b.pos.push(x, y, z);
  b.norm.push(nx / len, ny / len, nz / len);
  b.part.push(part);
  b.weight.push(weight);
  b.bias.push(bias);
  b.line.push(isLine);
  return vIdx;
}

function pushTri(b: MeshBuilder, i0: number, i1: number, i2: number) {
  b.idx.push(i0, i1, i2);
}

function pushQuad(b: MeshBuilder, a: number, c: number, d: number, e: number) {
  b.idx.push(a, c, d, a, d, e);
}

// Recompute smooth vertex normals per sub-mesh range from triangle cross products
function recomputeSmoothNormals(
  b: MeshBuilder,
  startVert: number,
  endVert: number,
  startTriIdx: number,
  endTriIdx: number
) {
  for (let v = startVert; v < endVert; v++) {
    b.norm[v * 3] = 0;
    b.norm[v * 3 + 1] = 0;
    b.norm[v * 3 + 2] = 0;
  }

  for (let t = startTriIdx; t < endTriIdx; t += 3) {
    const i0 = b.idx[t];
    const i1 = b.idx[t + 1];
    const i2 = b.idx[t + 2];

    const ax = b.pos[i0 * 3];
    const ay = b.pos[i0 * 3 + 1];
    const az = b.pos[i0 * 3 + 2];
    const bx = b.pos[i1 * 3] - ax;
    const by = b.pos[i1 * 3 + 1] - ay;
    const bz = b.pos[i1 * 3 + 2] - az;
    const cx = b.pos[i2 * 3] - ax;
    const cy = b.pos[i2 * 3 + 1] - ay;
    const cz = b.pos[i2 * 3 + 2] - az;

    const nx = by * cz - bz * cy;
    const ny = bz * cx - bx * cz;
    const nz = bx * cy - by * cx;

    b.norm[i0 * 3] += nx;
    b.norm[i0 * 3 + 1] += ny;
    b.norm[i0 * 3 + 2] += nz;
    b.norm[i1 * 3] += nx;
    b.norm[i1 * 3 + 1] += ny;
    b.norm[i1 * 3 + 2] += nz;
    b.norm[i2 * 3] += nx;
    b.norm[i2 * 3 + 1] += ny;
    b.norm[i2 * 3 + 2] += nz;
  }

  let cx = 0;
  let cy = 0;
  let cz = 0;
  const count = Math.max(1, endVert - startVert);
  for (let v = startVert; v < endVert; v++) {
    cx += b.pos[v * 3];
    cy += b.pos[v * 3 + 1];
    cz += b.pos[v * 3 + 2];
  }
  cx /= count;
  cy /= count;
  cz /= count;

  let outwardScore = 0;
  for (let v = startVert; v < endVert; v++) {
    const nx = b.norm[v * 3];
    const ny = b.norm[v * 3 + 1];
    const nz = b.norm[v * 3 + 2];
    const len = Math.hypot(nx, ny, nz) || 1;
    const ux = nx / len;
    const uy = ny / len;
    const uz = nz / len;
    b.norm[v * 3] = ux;
    b.norm[v * 3 + 1] = uy;
    b.norm[v * 3 + 2] = uz;
    outwardScore +=
      (b.pos[v * 3] - cx) * ux +
      (b.pos[v * 3 + 1] - cy) * uy +
      (b.pos[v * 3 + 2] - cz) * uz;
  }

  if (outwardScore < 0) {
    for (let v = startVert; v < endVert; v++) {
      b.norm[v * 3] = -b.norm[v * 3];
      b.norm[v * 3 + 1] = -b.norm[v * 3 + 1];
      b.norm[v * 3 + 2] = -b.norm[v * 3 + 2];
    }
  }
}

// Helper to build a lofted closed-ring surface with automatic smooth normals & outward winding check
function addLoftedSurface(
  b: MeshBuilder,
  rings: number,
  segs: number,
  evalPoint: (
    u: number,
    v: number
  ) => {
    x: number;
    y: number;
    z: number;
    part: DuckPart;
    weight: number;
    bias: number;
    isLine?: number;
  },
  flipWinding = false
) {
  const startVert = b.pos.length / 3;
  const startTri = b.idx.length;
  const stride = segs + 1;

  for (let r = 0; r <= rings; r++) {
    const u = r / rings;
    for (let s = 0; s <= segs; s++) {
      const v = s / segs;
      const p = evalPoint(u, v);
      pushVertex(b, p.x, p.y, p.z, 0, 1, 0, p.part, p.weight, p.bias, p.isLine ?? 0);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = startVert + r * stride + s;
      const c = a + stride;
      const d = c + 1;
      const e = a + 1;
      if (flipWinding) {
        pushQuad(b, a, e, d, c);
      } else {
        pushQuad(b, a, c, d, e);
      }
    }
  }

  const endVert = b.pos.length / 3;
  const endTri = b.idx.length;
  recomputeSmoothNormals(b, startVert, endVert, startTri, endTri);
}

// Helper to build a closed tapered tube along an arbitrary 3D centerline
function addTaperedTube(
  b: MeshBuilder,
  rings: number,
  segs: number,
  part: DuckPart,
  weight: number,
  bias: number,
  evalSpine: (t: number) => { x: number; y: number; z: number; rx: number; ry: number }
) {
  const pts = Array.from({ length: rings + 1 }, (_, i) => evalSpine(i / rings));
  addLoftedSurface(
    b,
    rings,
    segs,
    (u, v) => {
      const i = Math.min(rings, Math.round(u * rings));
      const p = pts[i];
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(rings, i + 1)];

      let tx = next.x - prev.x;
      let ty = next.y - prev.y;
      let tz = next.z - prev.z;
      const tLen = Math.hypot(tx, ty, tz) || 1;
      tx /= tLen;
      ty /= tLen;
      tz /= tLen;

      // Stable reference up vector
      const refX = Math.abs(ty) > 0.92 ? 1 : 0;
      const refY = Math.abs(ty) > 0.92 ? 0 : 1;
      const refZ = 0;

      // Right = normalize(T x ref)
      let rxVec = ty * refZ - tz * refY;
      let ryVec = tz * refX - tx * refZ;
      let rzVec = tx * refY - ty * refX;
      const rLen = Math.hypot(rxVec, ryVec, rzVec) || 1;
      rxVec /= rLen;
      ryVec /= rLen;
      rzVec /= rLen;

      // Up = Right x T
      const uxVec = ryVec * tz - rzVec * ty;
      const uyVec = rzVec * tx - rxVec * tz;
      const uzVec = rxVec * ty - ryVec * tx;

      const ang = v * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      return {
        x: p.x + rxVec * ca * p.rx + uxVec * sa * p.ry,
        y: p.y + ryVec * ca * p.rx + uyVec * sa * p.ry,
        z: p.z + rzVec * ca * p.rx + uzVec * sa * p.ry,
        part,
        weight: weight * u,
        bias,
        isLine: i % 3 === 0 ? 1 : 0,
      };
    },
    true
  );
}

// Anatomical reference pivots shared between builder and real-time rig animator
export const HEAD_PIVOT = { x: 0, y: 0.78, z: 0.45 };
export const JAW_PIVOT = { x: 0, y: 0.785, z: 0.67 };
export const TAIL_PIVOT = { x: 0, y: 0.11, z: -0.84 };
export const LEG_PIVOT_L = { x: 0.21, y: -0.36, z: -0.09 };
export const LEG_PIVOT_R = { x: -0.21, y: -0.36, z: -0.09 };

export function createDetailedDuckMesh(): DetailedDuckMesh {
  const b = createBuilder();

  // =========================================================================
  // 1. LOFTED ANATOMICAL WATERFOWL TORSO (Boat-hull keel, rounded chest, rump)
  //    u: 0 (tail base z = -0.96) -> 1 (anterior breast tip z = +0.58)
  // =========================================================================
  addLoftedSurface(
    b,
    22,
    22,
    (u, v) => {
      const ang = v * Math.PI * 2;
      const ca = Math.cos(ang); // +1 left (+X), -1 right (-X)
      const sa = Math.sin(ang); // +1 dorsal back (+Y), -1 ventral keel (-Y)

      // Smooth teardrop longitudinal profile (full breast, tapering rump)
      const z = -0.96 + u * 1.54;
      const env = Math.pow(Math.sin(Math.max(0.002, Math.min(0.998, u)) * Math.PI), 0.62);
      const breastBoost = Math.exp(-Math.pow((u - 0.78) * 3.1, 2)) * 0.14;
      const bellySwell = Math.exp(-Math.pow((u - 0.56) * 2.5, 2)) * 0.08;

      // Centerline curves gently up at tail rump and into chest
      const cy =
        -0.11 +
        Math.pow(1 - u, 2.2) * 0.25 +
        Math.pow(u, 2.4) * 0.12 -
        Math.sin(u * Math.PI) * 0.04;

      const rx = (0.47 * env + breastBoost * 0.65) * (1 - 0.04 * sa);
      const ryTop = 0.29 * env + breastBoost * 0.45;
      const ryBot = 0.41 * env + bellySwell + breastBoost * 0.85;
      const ry = sa >= 0 ? ryTop : ryBot;

      // Subtle dorsal spine groove & ventral sternum keel
      const keel = sa < -0.65 ? Math.pow(-sa - 0.65, 2) * 0.12 * env : 0;
      const backFlatten = sa > 0.55 ? (sa - 0.55) * 0.05 * env : 0;

      // Fine plumage contour ripple along flanks
      const plumageRipple =
        Math.sin(u * 26 + Math.abs(ca) * 3) * 0.007 * env * (1 - Math.abs(sa) * 0.5);

      const x = ca * (rx + plumageRipple);
      const y = cy + sa * (ry - backFlatten) - keel;

      // Mallard-inspired subtle tonal contrast: brighter chest/flank, subtly darker back saddle
      let bias = 0.02;
      if (u > 0.74 && sa < 0.2) bias += 0.1; // Proud rounded chest catchlight
      if (sa > 0.45 && u > 0.18 && u < 0.78) bias -= 0.09; // Darker dorsal saddle

      const ringIdx = Math.round(u * 22);
      const segIdx = Math.round(v * 22);
      const isLine = ringIdx % 4 === 0 || segIdx % 6 === 0 ? 1 : 0;

      return {
        x,
        y,
        z,
        part: DuckPart.Torso,
        weight: env,
        bias,
        isLine,
      };
    },
    false
  );

  // =========================================================================
  // 2. GRACEFUL S-CURVED WATERFOWL NECK
  //    Blends smoothly from upper anterior breast up to skull occiput
  // =========================================================================
  addLoftedSurface(
    b,
    14,
    18,
    (u, v) => {
      const ang = v * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang); // +1 forward (+Z), -1 backward (-Z)

      // Classic waterfowl S-curve centerline
      const cy = 0.04 + u * 0.76;
      const cz = 0.34 + 0.11 * Math.sin(u * Math.PI * 0.85) - 0.055 * Math.sin(u * Math.PI * 1.85) + u * 0.09;

      // Muscular flared neck base -> slender sculpted upper neck -> skull junction
      const baseFlare = Math.pow(1 - u, 2.2) * 0.12;
      const waistPinch = Math.exp(-Math.pow((u - 0.64) * 2.8, 2)) * 0.025;
      const rx = 0.165 + baseFlare - waistPinch;
      const rz = 0.195 + baseFlare * 1.25 - waistPinch;

      const x = ca * rx;
      const z = cz + sa * rz;
      const y = cy - sa * 0.04 * (1 - u);

      // Subtle mallard collar ring accent near lower-mid neck
      const isCollar = Math.abs(u - 0.34) < 0.055;
      const bias = isCollar ? 0.22 : u > 0.42 ? -0.06 : 0.04;
      const ringIdx = Math.round(u * 14);
      const isLine = isCollar || ringIdx % 4 === 0 ? 1 : 0;

      return {
        x,
        y,
        z,
        part: DuckPart.Neck,
        weight: u,
        bias,
        isLine,
      };
    },
    true
  );

  // =========================================================================
  // 3. SCULPTED ANATOMICAL DUCK HEAD (Elongated cranium, sloped crown, cheeks)
  // =========================================================================
  addLoftedSurface(
    b,
    14,
    20,
    (u, v) => {
      const phi = -Math.PI * 0.5 + u * Math.PI; // -pi/2 chin -> +pi/2 crown
      const theta = v * Math.PI * 2; // 0 forward (+Z)
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      const ct = Math.cos(theta); // +1 front face, -1 back occiput
      const st = Math.sin(theta); // +1 left, -1 right

      let lx = 0.215 * cp * st;
      let ly = 0.225 * sp;
      let lz = 0.285 * cp * ct;

      // Rounded lower cheeks & subtle jaw taper
      const cheekSwell =
        Math.exp(-Math.pow((ly + 0.04) * 7.5, 2)) *
        Math.exp(-Math.pow((lz - 0.03) * 5.2, 2)) *
        Math.pow(Math.abs(st), 1.4) *
        0.028;
      lx *= 1 + cheekSwell / 0.215;

      // Gentle waterfowl forehead slope descending toward upper bill root
      if (ct > 0.2 && sp > 0.1) {
        lz += cp * ct * 0.035;
        ly -= ct * sp * 0.028;
      }

      // Subtle occiput / nape feather tuft at back-top of head
      if (ct < -0.35 && sp > -0.15) {
        const tuft = Math.exp(-Math.pow((sp - 0.22) * 3.5, 2)) * Math.pow(-ct, 2) * 0.045;
        lz -= tuft;
      }

      // Subtle brow ridge above eyes
      const brow =
        Math.exp(-Math.pow((ly - 0.1) * 14, 2)) *
        Math.exp(-Math.pow((lz - 0.08) * 10, 2)) *
        Math.exp(-Math.pow((Math.abs(lx) - 0.16) * 12, 2)) *
        0.022;
      lx += Math.sign(lx) * brow;

      const ringIdx = Math.round(u * 14);
      const segIdx = Math.round(v * 20);
      const isLine = ringIdx % 4 === 0 || segIdx % 5 === 0 ? 1 : 0;

      return {
        x: HEAD_PIVOT.x + lx,
        y: HEAD_PIVOT.y + 0.08 + ly,
        z: HEAD_PIVOT.z + 0.055 + lz,
        part: DuckPart.Head,
        weight: 1,
        bias: sp > 0.25 ? 0.06 : 0.01,
        isLine,
      };
    },
    true
  );

  // =========================================================================
  // 4. GLOSSY EYES + BEVELED EYELID COLLAR RIMS (Left & Right)
  // =========================================================================
  for (const side of [-1, 1]) {
    const eyeX = HEAD_PIVOT.x + side * 0.186;
    const eyeY = HEAD_PIVOT.y + 0.132;
    const eyeZ = HEAD_PIVOT.z + 0.145;

    // Raised bright eyelid rim collar
    addLoftedSurface(
      b,
      6,
      12,
      (u, v) => {
        const ang = v * Math.PI * 2;
        const tubeAng = u * Math.PI * 2;
        const R = 0.056;
        const r = 0.016;
        const ringRad = R + r * Math.cos(tubeAng);
        return {
          x: eyeX + side * (r * Math.sin(tubeAng) * 0.7 - 0.004),
          y: eyeY + Math.sin(ang) * ringRad * 0.88,
          z: eyeZ + Math.cos(ang) * ringRad,
          part: DuckPart.EyeRim,
          weight: 1,
          bias: 0.34,
          isLine: 0,
        };
      },
      side < 0
    );

    // Dark glossy eyeball orb (high contrast dark pupil so eyes pop immediately!)
    addLoftedSurface(
      b,
      6,
      10,
      (u, v) => {
        const phi = -Math.PI * 0.5 + u * Math.PI;
        const theta = v * Math.PI * 2;
        const r = 0.048;
        const dx = Math.cos(phi) * Math.cos(theta) * r * 0.72;
        const dy = Math.sin(phi) * r;
        const dz = Math.cos(phi) * Math.sin(theta) * r;
        // Tiny crisp white specular catchlight on upper-front-outer eye quadrant
        const isGlint = dy > 0.014 && dz > 0.01 && side * dx > 0.012;
        return {
          x: eyeX + side * 0.01 + dx,
          y: eyeY + dy,
          z: eyeZ + dz,
          part: DuckPart.Eye,
          weight: 1,
          bias: isGlint ? 0.95 : -0.92,
          isLine: 0,
        };
      },
      true
    );
  }

  // =========================================================================
  // 5. WIDE SPATULATE UPPER DUCK BILL (Culmen slope, wide paddle, nares, tip nail)
  //    u: 0 (forehead junction z = +0.69) -> 1 (rounded spatulate tip z = +1.23)
  // =========================================================================
  addLoftedSurface(
    b,
    14,
    16,
    (u, v) => {
      const ang = v * Math.PI * 2;
      const ca = Math.cos(ang); // left/right
      const sa = Math.sin(ang); // +1 dorsal top, -1 flat oral underside

      const billLen = 0.54;
      const z = HEAD_PIVOT.z + 0.235 + u * billLen;

      // Iconic duck spatula width: broad base, widens slightly near u=0.68, rounds smoothly into U-tip
      const tipRound = u > 0.76 ? Math.sqrt(Math.max(0.0004, 1 - Math.pow((u - 0.76) / 0.24, 2))) : 1;
      const spatulaFlare = 1 + Math.sin(Math.min(1, u / 0.78) * Math.PI) * 0.16;
      const halfW = 0.132 * spatulaFlare * tipRound;

      // Dorsal culmen curve: starts higher at forehead bridge, dips sleekly concave, flattens at tip
      const rootHeight = Math.pow(1 - u, 2.3) * 0.105;
      const topArch = (0.044 + rootHeight) * tipRound;
      const botDepth = 0.012 * tipRound;

      // Base mouth line (tomium) slopes gently downward toward tip
      const mouthY = HEAD_PIVOT.y + 0.025 - u * 0.042 - (u > 0.88 ? (u - 0.88) * 0.18 : 0);

      let y = mouthY + (sa >= 0 ? Math.pow(sa, 0.78) * topArch : sa * botDepth);
      const x = ca * halfW;

      // Recessed bilateral nostrils (nares) on upper-lateral culmen at u ≈ 0.28
      const isNostril =
        sa > 0.35 &&
        Math.abs(u - 0.28) < 0.075 &&
        Math.abs(Math.abs(ca) - 0.38) < 0.18;
      if (isNostril) {
        y -= 0.016;
      }

      // Slight hooked bill nail (dertrum) at the very front tip
      const isNail = u > 0.88 && sa > 0.1 && Math.abs(ca) < 0.55;
      let bias = 0.18; // Smooth glossy bill catches clean studio light
      if (isNostril) bias = -0.82;
      else if (isNail) bias = 0.38;
      else if (Math.abs(sa) < 0.14) bias = -0.28; // Crisp dark mouth-edge tomium seam

      const ringIdx = Math.round(u * 14);
      const isLine = ringIdx % 4 === 0 ? 1 : 0;

      return {
        x,
        y,
        z,
        part: DuckPart.UpperBill,
        weight: 1,
        bias,
        isLine,
      };
    },
    false
  );

  // =========================================================================
  // 6. HINGED LOWER MANDIBLE (Animates gently for subtle periodic quack!)
  // =========================================================================
  addLoftedSurface(
    b,
    9,
    12,
    (u, v) => {
      const ang = v * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      const z = JAW_PIVOT.z + u * 0.48;
      const tipRound = u > 0.74 ? Math.sqrt(Math.max(0.0004, 1 - Math.pow((u - 0.74) / 0.26, 2))) : 1;
      const halfW = 0.106 * (1 + Math.sin(u * Math.PI) * 0.08) * tipRound;
      const thickness = (0.036 * (1 - u * 0.55) + 0.01) * tipRound;
      const baseY = JAW_PIVOT.y - 0.005 - u * 0.038;

      const x = ca * halfW;
      const y = baseY + (sa > 0 ? sa * 0.008 : sa * thickness);

      return {
        x,
        y,
        z,
        part: DuckPart.LowerBill,
        weight: 1,
        bias: 0.05,
        isLine: 0,
      };
    },
    false
  );

  // =========================================================================
  // 7. LAYERED FOLDED WINGS (Left & Right) WITH 3 STEPPED FEATHER TIERS
  //    Hugs torso flanks, sweeping backward & upward into pointed primary tips
  // =========================================================================
  for (const side of [-1, 1]) {
    const wingPart = side > 0 ? DuckPart.WingLeft : DuckPart.WingRight;
    addLoftedSurface(
      b,
      16,
      14,
      (u, v) => {
        const ang = v * Math.PI * 2;
        const ca = Math.cos(ang); // +1 outward lateral face, -1 inner torso side
        const sa = Math.sin(ang); // +1 upper dorsal wing edge, -1 lower overlapping feather skirt

        // Wing spine sweeps from front shoulder (u=0) back to sharp primary tips (u=1)
        const z = 0.36 - u * 1.38;
        const wingEnv = Math.pow(Math.sin(Math.max(0.002, Math.min(0.998, u)) * Math.PI), 0.58);

        // Hugs torso lateral hull cleanly while projecting outward for crisp sculptural relief
        const hullWidthAtZ = 0.45 * Math.pow(Math.sin(Math.max(0.05, Math.min(0.95, (z + 0.96) / 1.54)) * Math.PI), 0.62);
        const cx = side * (hullWidthAtZ * 0.88 + 0.045 * wingEnv + (1 - u) * 0.02);
        const cy = 0.01 + u * 0.21 + Math.sin(u * Math.PI) * 0.035;

        // Airfoil thickness (thicker at shoulder bend, thin overlapping primary tips)
        const thick = (0.088 * (1 - u * 0.62) + 0.02) * wingEnv;
        const height = (0.25 * (1 - u * 0.48) + 0.04) * wingEnv;

        // 3 stepped covert / speculum / primary feather ridges along wing length
        const featherStep =
          (Math.exp(-Math.pow((u - 0.34) * 16, 2)) +
            Math.exp(-Math.pow((u - 0.58) * 16, 2)) +
            Math.exp(-Math.pow((u - 0.78) * 16, 2))) *
          0.022 *
          (ca > 0 ? 1 : 0.2);

        // Diagonal primary feather-barb relief on outer face
        const barbGroove = ca > 0.1 ? Math.sin(u * 34 - sa * 5) * 0.008 * wingEnv : 0;

        const x = cx + side * (ca * thick + featherStep + barbGroove);
        // Slightly arched wing shell wrapping around torso curvature
        const y = cy + sa * height - Math.max(0, ca) * 0.02;

        // Crisp tonal contrast: bright upper covert rim, darker speculum bar, bright primary edge
        let bias = 0.04;
        if (Math.abs(u - 0.58) < 0.08 && ca > 0.2 && sa < 0.35 && sa > -0.55) {
          bias = -0.22; // Iconic mallard wing speculum band
        } else if (featherStep > 0.01 || Math.abs(sa + 0.88) < 0.18) {
          bias = 0.22; // Highlighted feather ridge & lower wing border
        }

        const ringIdx = Math.round(u * 16);
        const isLine = ringIdx % 4 === 0 || featherStep > 0.012 ? 1 : 0;

        return {
          x,
          y,
          z,
          part: wingPart,
          weight: u,
          bias,
          isLine,
        };
      },
      side > 0
    );
  }

  // =========================================================================
  // 8. FANNED UPTURNED TAIL RECTRICES (5 Layered Blades) + CURLED DRAKE FEATHER
  // =========================================================================
  const tailBlades = [
    { yaw: 0, len: 0.46, width: 0.075, lift: 0.25, yOff: 0.02 },
    { yaw: 0.22, len: 0.41, width: 0.068, lift: 0.22, yOff: 0.005 },
    { yaw: -0.22, len: 0.41, width: 0.068, lift: 0.22, yOff: 0.005 },
    { yaw: 0.42, len: 0.35, width: 0.06, lift: 0.18, yOff: -0.015 },
    { yaw: -0.42, len: 0.35, width: 0.06, lift: 0.18, yOff: -0.015 },
  ];

  for (const blade of tailBlades) {
    const sy = Math.sin(blade.yaw);
    const cy = Math.cos(blade.yaw);
    addLoftedSurface(
      b,
      6,
      8,
      (u, v) => {
        const ang = v * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);

        const taper = Math.pow(1 - u, 0.75) * (0.25 + 0.75 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5 + 0.35));
        const localLen = u * blade.len;
        const localX = ca * blade.width * taper;
        const localY = sa * 0.018 * taper;

        // Rotate in XZ by yaw and pitch upward
        const rx = localX * cy + localLen * sy;
        const rz = -localX * sy + localLen * cy;
        const ry = localY + u * blade.lift + u * u * 0.04;

        return {
          x: TAIL_PIVOT.x + rx,
          y: TAIL_PIVOT.y + blade.yOff + ry,
          z: TAIL_PIVOT.z - rz,
          part: DuckPart.Tail,
          weight: u,
          bias: u > 0.72 ? 0.24 : 0.06,
          isLine: u > 0.45 && Math.abs(ca) > 0.85 ? 1 : 0,
        };
      },
      true
    );
  }

  // Iconic small curled drake tail feather arching gracefully above tail base
  addTaperedTube(b, 8, 8, DuckPart.Tail, 1.0, 0.2, (t) => {
    const curlAng = t * Math.PI * 1.15;
    const rad = 0.095;
    return {
      x: 0,
      y: TAIL_PIVOT.y + 0.15 + Math.sin(curlAng) * rad + t * 0.08,
      z: TAIL_PIVOT.z - 0.16 - (1 - Math.cos(curlAng)) * rad * 0.75 + t * 0.05,
      rx: 0.032 * (1 - t * 0.65),
      ry: 0.018 * (1 - t * 0.65),
    };
  });

  // =========================================================================
  // 9. ARTICULATED LEGS (Feathered Thigh + Angled Tarsus) & THREE-TOED WEBBED FEET
  // =========================================================================
  for (const side of [-1, 1]) {
    const legPart = side > 0 ? DuckPart.LegLeft : DuckPart.LegRight;
    const hipX = side * 0.21;

    // 9a. Feathered upper drumstick (tibiotarsus) emerging from lower belly
    addTaperedTube(b, 6, 10, legPart, 0.35, -0.02, (t) => ({
      x: hipX * (1 - t * 0.08),
      y: -0.34 - t * 0.31,
      z: -0.06 - t * 0.11,
      rx: 0.115 * (1 - t * 0.56),
      ry: 0.125 * (1 - t * 0.56),
    }));

    // 9b. Slender angled lower leg shank (tarsus) from backward ankle to foot pad
    addTaperedTube(b, 6, 8, legPart, 0.75, 0.14, (t) => ({
      x: hipX * 0.92,
      y: -0.64 - t * 0.37,
      z: -0.17 + t * 0.11,
      rx: 0.044 * (1 - t * 0.16),
      ry: 0.048 * (1 - t * 0.16),
    }));

    // 9c. Three splayed forward toes + tiny rear hallux spur
    const footX = hipX * 0.92;
    const footY = -1.01;
    const footZ = -0.06;

    const toeSpecs = [
      { angle: -0.44 * side, len: 0.31, rad: 0.022 },
      { angle: 0.0, len: 0.36, rad: 0.024 },
      { angle: 0.42 * side, len: 0.3, rad: 0.022 },
    ];

    for (const toe of toeSpecs) {
      const sa = Math.sin(toe.angle);
      const ca = Math.cos(toe.angle);
      addTaperedTube(b, 5, 6, legPart, 1.0, 0.18, (t) => ({
        x: footX + sa * toe.len * t,
        y: footY - 0.015 * Math.sin(t * Math.PI * 0.5),
        z: footZ + ca * toe.len * t,
        rx: toe.rad * (1 - t * 0.45),
        ry: toe.rad * 0.72 * (1 - t * 0.45),
      }));
    }

    // Small rear hallux spur
    addTaperedTube(b, 3, 6, legPart, 1.0, 0.1, (t) => ({
      x: footX,
      y: footY + 0.035 - t * 0.02,
      z: footZ - 0.02 - t * 0.09,
      rx: 0.018 * (1 - t * 0.5),
      ry: 0.016 * (1 - t * 0.5),
    }));

    // 9d. Webbed interdigital membranes stretched between adjacent forward toes
    const webPairs: Array<[typeof toeSpecs[number], typeof toeSpecs[number]]> = [
      [toeSpecs[0], toeSpecs[1]],
      [toeSpecs[1], toeSpecs[2]],
    ];

    for (const [tA, tB] of webPairs) {
      const sA = Math.sin(tA.angle);
      const cA = Math.cos(tA.angle);
      const sB = Math.sin(tB.angle);
      const cB = Math.cos(tB.angle);

      const startVert = b.pos.length / 3;
      const startTri = b.idx.length;
      const stepsR = 4;
      const stepsW = 4;
      const stride = stepsW + 1;

      for (let r = 0; r <= stepsR; r++) {
        const u = r / stepsR;
        for (let w = 0; w <= stepsW; w++) {
          const blend = w / stepsW;
          // Scalloped concave front webbing margin between toe tips
          const scallop = 1 - Math.sin(blend * Math.PI) * 0.14 * u;
          const ax = footX + sA * tA.len * u * scallop;
          const az = footZ + cA * tA.len * u * scallop;
          const bx = footX + sB * tB.len * u * scallop;
          const bz = footZ + cB * tB.len * u * scallop;

          const px = ax + (bx - ax) * blend;
          const pz = az + (bz - az) * blend;
          const py = footY - 0.012;

          // Double-sided web membrane (top + underside)
          pushVertex(b, px, py + 0.007, pz, 0, 1, 0, legPart, 1.0, 0.08, r === stepsR ? 1 : 0);
        }
      }

      for (let r = 0; r < stepsR; r++) {
        for (let w = 0; w < stepsW; w++) {
          const i0 = startVert + r * stride + w;
          const i1 = i0 + stride;
          const i2 = i1 + 1;
          const i3 = i0 + 1;
          // Push both top and bottom winding so webbed feet remain visible from any underside tilt
          pushQuad(b, i0, i1, i2, i3);
          pushQuad(b, i0, i3, i2, i1);
        }
      }

      const endVert = b.pos.length / 3;
      const endTri = b.idx.length;
      // Keep crisp upward normals for clean top lighting on webbed feet
      void startTri;
      void endTri;
      for (let v = startVert; v < endVert; v++) {
        b.norm[v * 3] = 0;
        b.norm[v * 3 + 1] = 1;
        b.norm[v * 3 + 2] = 0;
      }
    }
  }

  return {
    vertexCount: b.pos.length / 3,
    triangleCount: b.idx.length / 3,
    basePos: new Float32Array(b.pos),
    baseNorm: new Float32Array(b.norm),
    partId: new Uint8Array(b.part),
    rigWeight: new Float32Array(b.weight),
    shadeBias: new Float32Array(b.bias),
    meshLine: new Uint8Array(b.line),
    indices: new Uint16Array(b.idx),
  };
}

// Lightweight zero-GC hierarchical rig animation (breathing, graceful waterfowl neck bob,
// subtle curious head look, periodic double-tap quack jaw, wing tuck, tail wag & step shift)
export function updateDuckRig(
  mesh: DetailedDuckMesh,
  timeSec: number,
  animated: boolean,
  outPos: Float32Array,
  outNorm: Float32Array
) {
  const { vertexCount, basePos, baseNorm, partId, rigWeight } = mesh;

  if (!animated) {
    outPos.set(basePos);
    outNorm.set(baseNorm);
    return;
  }

  // Natural idle waterfowl motion cycles
  const breath = Math.sin(timeSec * 2.15) * 0.018;
  const bodyBobY = Math.sin(timeSec * 2.15 - 0.5) * 0.015;
  const neckNodX = Math.sin(timeSec * 1.45) * 0.055;
  const headYawY = Math.sin(timeSec * 0.85) * 0.14;
  const headPitchX = Math.sin(timeSec * 1.45 + 0.4) * 0.07;

  // Periodic natural double-tap quack every 3.6 seconds
  const qCycle = timeSec % 3.6;
  let jawOpen = 0;
  if (qCycle > 0.3 && qCycle < 0.58) {
    jawOpen = Math.sin(((qCycle - 0.3) / 0.28) * Math.PI) * 0.19;
  } else if (qCycle > 0.66 && qCycle < 0.92) {
    jawOpen = Math.sin(((qCycle - 0.66) / 0.26) * Math.PI) * 0.14;
  }

  // Subtle wing breathing tuck & tail wag
  const wingFlare = Math.max(0, Math.sin(timeSec * 2.15 + 0.3)) * 0.022;
  const tailWagY = Math.sin(timeSec * 4.2) * 0.07 * (Math.sin(timeSec * 0.7) > 0.25 ? 1 : 0.22);
  const tailBounceX = Math.sin(timeSec * 2.15) * 0.035;

  // Subtle walking / standing weight-shift step
  const stepL = Math.max(0, Math.sin(timeSec * 2.4)) * 0.045;
  const stepR = Math.max(0, -Math.sin(timeSec * 2.4)) * 0.045;

  const cosHY = Math.cos(headYawY);
  const sinHY = Math.sin(headYawY);
  const cosHP = Math.cos(headPitchX);
  const sinHP = Math.sin(headPitchX);
  const cosJaw = Math.cos(jawOpen);
  const sinJaw = Math.sin(jawOpen);
  const cosTW = Math.cos(tailWagY);
  const sinTW = Math.sin(tailWagY);
  const cosTB = Math.cos(tailBounceX);
  const sinTB = Math.sin(tailBounceX);

  for (let i = 0; i < vertexCount; i++) {
    const i3 = i * 3;
    let x = basePos[i3];
    let y = basePos[i3 + 1];
    let z = basePos[i3 + 2];
    let nx = baseNorm[i3];
    let ny = baseNorm[i3 + 1];
    let nz = baseNorm[i3 + 2];

    const part = partId[i];
    const w = rigWeight[i];

    if (part === DuckPart.Torso) {
      x *= 1 + breath * w;
      y += bodyBobY + breath * 0.6 * w;
    } else if (part === DuckPart.Neck) {
      const pitch = neckNodX * w;
      const yaw = headYawY * w * 0.65;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const lx = x;
      const lz = z - 0.36;
      x = lx * cy + lz * sy;
      z = -lx * sy + lz * cy + 0.36 + pitch * 0.28;
      y += bodyBobY + breath * 0.5;

      const rnx = nx * cy + nz * sy;
      const rnz = -nx * sy + nz * cy;
      nx = rnx;
      nz = rnz;
    } else if (
      part === DuckPart.Head ||
      part === DuckPart.Eye ||
      part === DuckPart.EyeRim ||
      part === DuckPart.UpperBill ||
      part === DuckPart.LowerBill
    ) {
      // Optional lower-bill jaw hinge open before head orientation
      if (part === DuckPart.LowerBill && jawOpen > 0.001) {
        const dy = y - JAW_PIVOT.y;
        const dz = z - JAW_PIVOT.z;
        y = JAW_PIVOT.y + dy * cosJaw - dz * sinJaw;
        z = JAW_PIVOT.z + dy * sinJaw + dz * cosJaw;
        const rny = ny * cosJaw - nz * sinJaw;
        const rnz = ny * sinJaw + nz * cosJaw;
        ny = rny;
        nz = rnz;
      }

      // Rotate around head pivot (pitch then yaw)
      let lx = x - HEAD_PIVOT.x;
      let ly = y - HEAD_PIVOT.y;
      let lz = z - HEAD_PIVOT.z;

      const py = ly * cosHP - lz * sinHP;
      const pz = ly * sinHP + lz * cosHP;
      ly = py;
      lz = pz;

      const rx = lx * cosHY + lz * sinHY;
      const rz = -lx * sinHY + lz * cosHY;
      x = HEAD_PIVOT.x + rx;
      y = HEAD_PIVOT.y + ly + bodyBobY + breath * 0.5;
      z = HEAD_PIVOT.z + rz + neckNodX * 0.24;

      const npy = ny * cosHP - nz * sinHP;
      const npz = ny * sinHP + nz * cosHP;
      const nrx = nx * cosHY + npz * sinHY;
      const nrz = -nx * sinHY + npz * cosHY;
      nx = nrx;
      ny = npy;
      nz = nrz;
    } else if (part === DuckPart.WingLeft || part === DuckPart.WingRight) {
      const side = part === DuckPart.WingLeft ? 1 : -1;
      x += side * wingFlare * w;
      y += bodyBobY + wingFlare * 0.65 * w;
    } else if (part === DuckPart.Tail) {
      const lx = x - TAIL_PIVOT.x;
      const ly = y - TAIL_PIVOT.y;
      const lz = z - TAIL_PIVOT.z;

      const by = ly * cosTB - lz * sinTB;
      const bz = ly * sinTB + lz * cosTB;
      const rx = lx * cosTW + bz * sinTW;
      const rz = -lx * sinTW + bz * cosTW;

      x = TAIL_PIVOT.x + rx;
      y = TAIL_PIVOT.y + by + bodyBobY;
      z = TAIL_PIVOT.z + rz;

      const nby = ny * cosTB - nz * sinTB;
      const nbz = ny * sinTB + nz * cosTB;
      const nrx = nx * cosTW + nbz * sinTW;
      const nrz = -nx * sinTW + nbz * cosTW;
      nx = nrx;
      ny = nby;
      nz = nrz;
    } else if (part === DuckPart.LegLeft || part === DuckPart.LegRight) {
      const lift = part === DuckPart.LegLeft ? stepL : stepR;
      const piv = part === DuckPart.LegLeft ? LEG_PIVOT_L : LEG_PIVOT_R;
      const ly = y - piv.y;
      const lz = z - piv.z;
      const swing = (part === DuckPart.LegLeft ? 1 : -1) * Math.sin(timeSec * 2.4) * 0.08 * w;
      const cs = Math.cos(swing);
      const ss = Math.sin(swing);
      y = piv.y + ly * cs - lz * ss + lift * w;
      z = piv.z + ly * ss + lz * cs;
    }

    outPos[i3] = x;
    outPos[i3 + 1] = y;
    outPos[i3 + 2] = z;
    outNorm[i3] = nx;
    outNorm[i3 + 1] = ny;
    outNorm[i3 + 2] = nz;
  }
}
