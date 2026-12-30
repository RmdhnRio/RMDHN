import { memo, RefObject, useEffect, useRef } from 'react';
import type { BlackholeMotionState } from './SkyBlackholeCanvas';

interface BlackholePortalTransitionProps {
  active: boolean;
  motionStateRef: RefObject<BlackholeMotionState>;
  liveWorldEl: HTMLDivElement | null;
  onHideUnderlyingStage: () => void;
  onReadyForOverview: () => void;
  onComplete: () => void;
}

const VERT_SRC = /* glsl */ `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * Seamless 360-Degree Collision-Into-Swirl Blackhole Transition (4.08s, ZERO Screenshot, ZERO Seam):
 *   - Beat 1 (0.00s -> 1.70s): Real full-viewport 3D Blackhole rushes linearly to center and looms
 *                              wider than the viewport while its accretion disc spins up into contact
 *   - Beat 2 (1.08s -> 2.86s): Swirl starts right as the giant centered 3D Blackhole lunges at the
 *                              lens, wrapping around its live core before slamming into full-screen
 *                              360° vortex collision (1.38s -> 1.70s) -> smooth fade-out
 *   - Beat 3 (2.78s -> 3.36s): Direct warm bone-white center light in shadow & vignette immediately
 *                              stretching into the horizontal horizon seam
 *   - Beat 4 (3.35s -> 4.08s): Direct smooth horizon aperture opening with soft inner cast shadow
 */
const FRAG_SRC = /* glsl */ `
precision highp float;

varying vec2 v_uv;

uniform float u_sec;        // Master timeline seconds [0.0 .. 4.08]
uniform vec2 u_res;         // Viewport pixels
uniform vec2 u_shake;       // Synchronized subtle + impact camera shake in UV space
uniform vec2 u_bhCenter;    // Live oncoming 3D Blackhole center UV (bottom-left WebGL origin)
uniform float u_bhCoreRad;  // Live oncoming 3D Blackhole projected core radius in vertical UV units

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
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
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(3.7, 1.9);
    a *= 0.5;
  }
  return v;
}

float easeInOutCubic(float x) {
  float c = clamp(x, 0.0, 1.0);
  return c < 0.5 ? 4.0 * c * c * c : 1.0 - pow(-2.0 * c + 2.0, 3.0) * 0.5;
}

float easeOutQuart(float x) {
  float c = clamp(x, 0.0, 1.0);
  return 1.0 - pow(1.0 - c, 4.0);
}

// Rotate a 2D vector by an angle — C-infinity continuous around all 360 degrees (ZERO branch cut!)
vec2 rot2(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(v.x * c - v.y * s, v.x * s + v.y * c);
}

// 100% Seamless 360-degree logarithmic spiral funnel channel (supports crisp RGB chromatic dispersion)
// Returns vec3(baseWallIntensity, luminousCurvedRibbon, fineSilkyStreaks)
vec3 sampleSeamlessVortex(vec2 unitDir, float r, float logR, float tFlow, float twist, float chromaAng) {
  // Primary sweeping logarithmic spiral angle (purely a function of r & t -> ZERO atan() discontinuity!)
  float ang1 = twist * exp(-r * 1.08) / (r + 0.16) + logR * 2.25 - tFlow * 1.48 + chromaAng;
  vec2 d1 = rot2(unitDir, ang1);

  // Secondary tighter spiral for fluid curved plasma folds around the dark event horizon
  float ang2 = twist * 1.48 * exp(-r * 1.24) / (r + 0.145) + logR * 3.65 - tFlow * 2.12 + chromaAng * 1.25;
  vec2 d2 = rot2(unitDir, ang2);

  // Tertiary ultra-fine tangential motion-blur streaks wrapping smoothly 360° around the abyss
  float ang3 = twist * 1.95 * exp(-r * 1.38) / (r + 0.14) + logR * 5.20 - tFlow * 2.82 + chromaAng * 1.4;
  vec2 d3 = rot2(unitDir, ang3);

  float drift = tFlow * 0.38;
  float wallNoise = fbm(d1 * 2.15 + vec2(drift * 0.55, -drift * 0.38));
  float foldNoise = fbm(d2 * 3.65 + vec2(-drift * 0.72, drift * 0.48));
  float fineHair  = fbm(d3 * 6.80 + vec2(drift * 0.90, drift * 0.65));

  // Sweeping luminous curved ribbons (like warped bright typography / light walls in reference image)
  float ribbonWave = smoothstep(0.46, 0.84, wallNoise * 0.55 + foldNoise * 0.45);
  float brightArc  = pow(smoothstep(0.56, 0.90, foldNoise * 0.62 + fineHair * 0.38), 1.65);
  float silkyStr   = smoothstep(0.42, 0.88, fineHair) * (0.45 + 0.55 * wallNoise);

  return vec3(ribbonWave, brightArc, silkyStr);
}

// Delicate warped 4-point celestial sparkle tucked into the curved spiral wall
float warpedStarGlint(vec2 warpedUnit, float r, vec2 targetDir, float targetR, float size) {
  float angDist = length(warpedUnit - targetDir);
  float radDist = abs(r - targetR);
  float d = length(vec2(angDist * 0.55, radDist * 1.35));
  float core = exp(-pow(d / (0.011 * size), 2.0));
  float rayH = exp(-pow(radDist / (0.0045 * size), 1.4)) * exp(-pow(angDist / (0.095 * size), 1.5));
  float rayV = exp(-pow(angDist / (0.009 * size), 1.4)) * exp(-pow(radDist / (0.055 * size), 1.5));
  return clamp(core * 1.35 + (rayH + rayV) * 0.75, 0.0, 1.4);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  float sec = u_sec;

  // Deep obsidian black base matching SkyBlackholeCanvas engulfed horizon (#040609)
  vec3 voidBlack = vec3(0.0157, 0.0235, 0.0353);

  // Swirl starts once the 3D Blackhole has glided close to center and lunges into close-up zoom (1.08s -> 1.54s)
  float swirlFadeIn   = smoothstep(1.08, 1.54, sec);
  float swirlFadeOut  = 1.0 - smoothstep(2.40, 2.86, sec);
  // Full-screen obsidian collision seal closes right as the looming 3D core slams the camera (1.38s -> 1.70s)
  float collisionSeal = smoothstep(1.38, 1.70, sec);

  if (swirlFadeIn <= 0.001 && collisionSeal <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 col = voidBlack;
  float outAlpha = collisionSeal;

  // =========================================================================
  // BEAT 2 (1.08s -> 2.86s): CLOSE-RANGE COLLISION SWIRL -> FULL 360° VORTEX -> SMOOTH FADE-OUT
  // =========================================================================
  float swirlActive = swirlFadeIn * swirlFadeOut;

  if (swirlActive > 0.001) {
    vec2 shakenUv = uv - u_shake;
    // Track live oncoming 3D Blackhole center, locking seamlessly to (0.5, 0.5) on impact
    vec2 vortexCenter = mix(u_bhCenter, vec2(0.5, 0.5), smoothstep(1.08, 1.34, sec));
    vec2 rel = (shakenUv - vortexCenter) * vec2(aspect, 1.0);
    float r = length(rel);

    // Visceral inward collision rush surge as the camera crashes into the event horizon
    float impactRush = smoothstep(1.16, 1.70, sec) * 0.44;
    float logR = log(max(r, 0.022)) - impactRush;
    vec2 unitDir = rel / max(r, 0.0001);

    float localSec = max(0.0, sec - 1.08) + impactRush * 0.55;
    float twist = mix(1.75, 6.15, smoothstep(1.08, 2.70, sec));
    // Strong optical chromatic dispersion surging right through collision
    float chromaAng = (0.044 + 0.076 * swirlActive) * smoothstep(0.12, 0.66, r);

    vec3 cR = sampleSeamlessVortex(unitDir, r, logR, localSec, twist,  chromaAng);
    vec3 cG = sampleSeamlessVortex(unitDir, r, logR, localSec, twist,  0.0);
    vec3 cB = sampleSeamlessVortex(unitDir, r, logR, localSec, twist, -chromaAng * 1.12);

    // Smooth continuous left-Emerald / right-Amber atmospheric wall coloring (ZERO atan seam!)
    vec2 colorDir = rot2(unitDir, logR * 0.52 - localSec * 0.35);
    float sideBalance = smoothstep(-0.62, 0.62, colorDir.x - 0.16 * colorDir.y);

    vec3 deepPine   = vec3(0.032, 0.24, 0.185);
    vec3 emerald    = vec3(0.18, 0.88, 0.66);
    vec3 amberDeep  = vec3(0.52, 0.28, 0.14);
    vec3 amberGlow  = vec3(0.95, 0.54, 0.26);
    vec3 warmBone   = vec3(0.985, 0.968, 0.935);

    vec3 wallBaseTint = mix(deepPine, amberDeep, sideBalance);
    vec3 wallGlowTint = mix(emerald, amberGlow, sideBalance);

    // Hug the live approaching 3D Blackhole core radius during close-up dive so the real 3D Blackhole
    // flies straight through the transparent mouth of the swirling funnel into full collision
    float liveCoreRad = clamp(u_bhCoreRad * 1.14, 0.14, 0.255);
    float coreRad = mix(liveCoreRad, 0.275, smoothstep(1.38, 2.38, sec))
                  + easeInOutCubic(smoothstep(2.44, 2.84, sec)) * 0.42;

    // Soft deep abyss inner wall transition (stays 0 inside coreRad so oncoming 3D Blackhole stays clear pre-impact)
    float abyssWall = smoothstep(coreRad - 0.014, coreRad + 0.095, r);
    float innerRim  = exp(-pow((r - (coreRad + 0.042)) / 0.055, 2.0));
    float midFunnel = exp(-pow((r - (coreRad + 0.26)) / 0.42, 2.0));
    float outerVig  = smoothstep(1.44, 0.28, r);

    // Chromatically separated luminous curved walls & silky bone-white ribbons
    vec3 wallLayer = vec3(
      cR.x * mix(wallBaseTint.r, wallGlowTint.r, 0.72),
      cG.x * mix(wallBaseTint.g, wallGlowTint.g, 0.72),
      cB.x * mix(wallBaseTint.b, wallGlowTint.b, 0.72)
    );

    // Bright curved bone-white light bands with prismatic emerald/amber RGB edges (reference highlight!)
    vec3 ribbonLayer = vec3(
      cR.y * mix(warmBone.r, 1.0, 0.25),
      cG.y * mix(warmBone.g, 0.98, 0.20),
      cB.y * mix(warmBone.b, 0.95, 0.25)
    );

    // Fine circular motion-blurred grazing streaks around the inner event horizon lip
    vec3 silkyLayer = vec3(cR.z, cG.z, cB.z) * mix(wallGlowTint, warmBone, 0.48);

    // Subtle twisted starlight glints in the top-left emerald & right amber walls
    vec2 starDir = rot2(unitDir, twist * 0.32 * exp(-r * 1.1) - localSec * 0.24);
    float starL = warpedStarGlint(starDir, r, normalize(vec2(-0.78, 0.56)), coreRad + 0.36, 1.05);
    float starR = warpedStarGlint(starDir, r, normalize(vec2(0.84, 0.22)),  coreRad + 0.32, 0.85);
    vec3 starGlow = mix(emerald, warmBone, 0.6) * starL * 0.85 + mix(amberGlow, warmBone, 0.6) * starR * 0.75;

    // Combine full 360° vortex wall + bright chromatic ribbons + velvety abyss falloff
    vec3 vortexCol =
      wallBaseTint * 0.48 * midFunnel * abyssWall * outerVig +
      wallLayer * (0.58 + 0.65 * midFunnel) * abyssWall * outerVig +
      ribbonLayer * (0.62 + 0.75 * midFunnel) * abyssWall * outerVig +
      silkyLayer * (0.38 * innerRim + 0.26 * midFunnel * abyssWall) * outerVig +
      starGlow * abyssWall * outerVig;

    // Subtle film grain so dark curved abyss gradients remain silky smooth with zero banding
    float grain = (hash21(uv * u_res * 0.5 + sec * 15.0) - 0.5) * 0.014;
    vortexCol = max(vec3(0.0), vortexCol + grain * abyssWall);

    // Pre-impact peripheral swirl curtain wraps around the zooming 3D Blackhole without double-fading RGB;
    // once collisionSeal hits 1.0 (1.70s), swirlFadeIn is already 1.0 and swirlFadeOut smoothly exits to obsidian black.
    float vortexPeak = max(vortexCol.r, max(vortexCol.g, vortexCol.b));
    float funnelMask = clamp(vortexPeak * 1.48 + (midFunnel * 0.42 + innerRim * 0.28) * abyssWall * outerVig, 0.0, 1.0);
    float earlySwirlAlpha = clamp(funnelMask * swirlFadeIn * 0.94, 0.0, 0.96);

    outAlpha = max(collisionSeal, earlySwirlAlpha);
    col = mix(voidBlack, voidBlack + vortexCol * 0.96, swirlFadeOut);
  }

  // =========================================================================
  // BEAT 3 (2.78s -> 3.36s): DIRECT WARM-BONE CENTER LIGHT -> IMMEDIATE HORIZON SEAM
  // =========================================================================
  vec2 cRel = (uv - vec2(0.5, 0.5)) * vec2(aspect, 1.0);
  float cr = length(cRel);
  float dx = abs(uv.x - 0.5);
  float dy = abs(uv.y - 0.5);

  float lightIn = smoothstep(2.78, 3.10, sec);
  float seamP   = easeInOutCubic(smoothstep(3.00, 3.36, sec));
  float splitP  = smoothstep(3.35, 4.08, sec);

  float vignette = smoothstep(1.18, 0.16, length((uv - vec2(0.5)) * vec2(aspect * 0.82, 1.08)));

  if (sec >= 2.76 && splitP < 0.04) {
    float preSplitFade = 1.0 - smoothstep(0.0, 0.04, splitP);

    vec3 warmCore = vec3(0.985, 0.972, 0.945);
    vec3 softHaze = vec3(0.860, 0.890, 0.870);

    float coreRad = mix(0.011, 0.017, lightIn) * mix(1.0, 0.82, seamP);
    float pinpointCore = exp(-pow(cr / coreRad, 1.85)) * 0.90;
    float innerMist    = exp(-pow(cr / mix(0.034, 0.072, lightIn), 1.55)) * 0.22 * (1.0 - seamP * 0.45);

    float shadowCup = 1.0 - 0.44 * exp(-pow((cr - 0.095) / 0.065, 2.0)) * (1.0 - seamP * 0.6);

    float seamHalfW = mix(0.028, 0.76, seamP);
    float hMask = exp(-pow(dx / seamHalfW, 1.85));
    float seamCore = exp(-pow(dy / mix(0.0018, 0.0024, seamP), 1.45)) * hMask * seamP * 0.94;
    float seamSoft = exp(-pow(dy / 0.0135, 1.35)) * exp(-pow(dx / (seamHalfW * 0.92), 1.65)) * seamP * 0.20;
    float slitShadow = 1.0 - 0.56 * exp(-pow((dy - 0.032) / 0.022, 2.0)) * hMask * seamP;

    float grain = (hash21(uv * u_res * 0.5 + sec * 13.0) - 0.5) * 0.014;

    vec3 opticalCol = warmCore * (pinpointCore + seamCore) + softHaze * (innerMist + seamSoft);
    opticalCol *= vignette * shadowCup * slitShadow;
    opticalCol = max(vec3(0.0), opticalCol + grain * (innerMist + seamSoft));

    col += opticalCol * lightIn * preSplitFade;
  }

  // =========================================================================
  // BEAT 4 (3.35s -> 4.08s): DIRECT SMOOTH HORIZON APERTURE REVEAL WITH CAST SHADOW & VIGNETTE
  // =========================================================================
  if (splitP > 0.0) {
    float easedSplit = easeOutQuart(splitP);
    float halfGap = easedSplit * 0.56;

    float yTop = 0.5 + halfGap;
    float yBot = 0.5 - halfGap;

    float distFromCenterY = abs(uv.y - 0.5);
    float shutterMask = smoothstep(halfGap - 0.004, halfGap + 0.005, distFromCenterY);

    float dTop = abs(uv.y - yTop);
    float dBot = abs(uv.y - yBot);

    float revealFade = 1.0 - smoothstep(0.68, 1.0, splitP);
    float wideSpan = exp(-pow(dx / 0.72, 1.8));

    float topLine = exp(-pow(dTop / 0.0021, 1.4)) * (0.34 + 0.58 * wideSpan);
    float topAura = exp(-pow(dTop / 0.0155, 1.3)) * (0.07 + 0.14 * wideSpan);

    float botLine = exp(-pow(dBot / 0.0021, 1.4)) * (0.34 + 0.58 * wideSpan);
    float botAura = exp(-pow(dBot / 0.0155, 1.3)) * (0.07 + 0.14 * wideSpan);

    float lineIntensity = clamp((topLine + topAura + botLine + botAura) * revealFade * 0.84, 0.0, 0.90);

    float insideWindow = 1.0 - shutterMask;
    float distInsideEdge = max(0.0, halfGap - distFromCenterY);
    float innerEdgeShadow = exp(-distInsideEdge / 0.075) * insideWindow * 0.44 * (1.0 - smoothstep(0.55, 0.98, splitP));

    float openVig = 1.0 - smoothstep(0.32, 1.15, length((uv - vec2(0.5)) * vec2(aspect * 0.85, 1.0)));
    float subtleCornerVig = (1.0 - openVig) * insideWindow * 0.32 * (1.0 - smoothstep(0.42, 0.98, splitP));

    vec3 shutterCol = voidBlack;
    vec3 warmLineCol = vec3(0.978, 0.962, 0.932);
    vec3 edgeTint = mix(vec3(0.86, 0.95, 0.91), vec3(0.97, 0.91, 0.85), uv.x);
    vec3 beamCol = mix(edgeTint, warmLineCol, clamp(topLine + botLine, 0.0, 1.0));

    float darkOverlayAlpha = clamp(shutterMask + innerEdgeShadow + subtleCornerVig, 0.0, 1.0);
    float beamAlpha = clamp(lineIntensity * 0.86, 0.0, 0.92);

    outAlpha = clamp(darkOverlayAlpha + beamAlpha * (1.0 - darkOverlayAlpha), 0.0, 1.0);
    float beamWeight = outAlpha > 0.001 ? clamp(beamAlpha / outAlpha, 0.0, 1.0) : 0.0;
    col = mix(shutterCol, beamCol, beamWeight);
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(outAlpha, 0.0, 1.0));
}
`;

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Unified Single-Clock 4.08s Collision-Into-Swirl Transition Controller (ZERO Screenshot, ZERO Seam):
 *   - 0.00s -> 1.70s: Real full-viewport 3D Blackhole rushes linearly to center and looms huge
 *   - 1.08s -> 2.86s: Swirl starts right during close-up lunge around the live oncoming 3D Blackhole,
 *                     slamming into full-screen 360° vortex collision (1.38s -> 1.70s) with impact shake
 *   - 2.78s -> 4.08s: Direct warm-white center light -> immediate horizon seam -> smooth aperture reveal
 */
export const BlackholePortalTransition = memo(function BlackholePortalTransition({
  active,
  motionStateRef,
  liveWorldEl,
  onHideUnderlyingStage,
  onReadyForOverview,
  onComplete,
}: BlackholePortalTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onHideStageRef = useRef(onHideUnderlyingStage);
  const onReadyOverviewRef = useRef(onReadyForOverview);
  const onCompleteRef = useRef(onComplete);

  onHideStageRef.current = onHideUnderlyingStage;
  onReadyOverviewRef.current = onReadyForOverview;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) {
      onReadyOverviewRef.current();
      onCompleteRef.current();
      return;
    }

    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(240, window.innerHeight);

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      onHideStageRef.current();
      onReadyOverviewRef.current();
      const tId = window.setTimeout(() => onCompleteRef.current(), 320);
      return () => window.clearTimeout(tId);
    }

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererName = debugExt
      ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? '')
      : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software|angle.*basic/i.test(rendererName);
    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = Math.max(320, Math.round(vw * dpr));
    canvas.height = Math.max(200, Math.round(vh * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    const program = vs && fs ? gl.createProgram() : null;

    if (!vs || !fs || !program) {
      onHideStageRef.current();
      onReadyOverviewRef.current();
      onCompleteRef.current();
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onHideStageRef.current();
      onReadyOverviewRef.current();
      onCompleteRef.current();
      return;
    }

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

    const uSec = gl.getUniformLocation(program, 'u_sec');
    const uRes = gl.getUniformLocation(program, 'u_res');
    const uShake = gl.getUniformLocation(program, 'u_shake');
    const uBhCenter = gl.getUniformLocation(program, 'u_bhCenter');
    const uBhCoreRad = gl.getUniformLocation(program, 'u_bhCoreRad');

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);

    const totalDurationSec = 4.08;
    const startNow = performance.now();
    let rafId = 0;
    let disposed = false;
    let hidUnderlying = false;
    let signaledOverview = false;

    const tick = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const elapsedSec = Math.min(totalDurationSec, (now - startNow) * 0.001);

      // ---------------------------------------------------------------------
      // BEAT 1 (0.00s -> 1.70s): Linear 3D Blackhole approach -> close-range lunge into Swirl Collision
      // ---------------------------------------------------------------------
      const approachP = clamp01(elapsedSec / 1.12);
      const engulfP = clamp01((elapsedSec - 1.04) / 0.66);
      // Spin up 3D accretion disc & RGB shift right as the swirl wraps in around the looming blackhole
      const earlySwirlDrive = smoothstep(1.04, 1.58, elapsedSec);

      // Continuous organic camera shake + punchy collision impact surge right at event-horizon contact (1.30s -> 1.70s)
      const baseShake =
        smoothstep(0.2, 1.18, elapsedSec) * 2.35 * (1.0 - smoothstep(2.35, 2.82, elapsedSec));
      const impactBurst =
        Math.exp(-Math.pow((elapsedSec - 1.48) / 0.19, 2)) * 2.25;
      const shakeAmp = baseShake + impactBurst;

      const shakeX =
        shakeAmp *
        (Math.sin(elapsedSec * 19.3) * 0.52 +
          Math.sin(elapsedSec * 33.7 + 1.1) * 0.31 +
          Math.cos(elapsedSec * 49.1 + 2.4) * 0.17);
      const shakeY =
        shakeAmp *
        (Math.cos(elapsedSec * 16.7 + 0.7) * 0.52 +
          Math.sin(elapsedSec * 29.3 + 2.2) * 0.31 +
          Math.sin(elapsedSec * 45.7 + 0.4) * 0.17);

      const m = motionStateRef.current;
      if (m) {
        m.approachProgress = approachP;
        m.engulfProgress = engulfP;
        m.swirlProgress = earlySwirlDrive;
        m.shakeX = shakeX;
        m.shakeY = shakeY;
      }

      // Apply exact 1:1 camera shake + subtle forward collision push to live onboarding DOM during close-up lunge
      if (liveWorldEl && !hidUnderlying) {
        const collisionPush = 1 + smoothstep(0.96, 1.7, elapsedSec) * 0.075;
        liveWorldEl.style.transform = `translate3d(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px, 0) scale(${collisionPush.toFixed(4)})`;
      }

      // Hide live onboarding world + pause 3D Blackhole cleanly once collisionSeal reaches 100% (~1.74s)
      if (!hidUnderlying && elapsedSec >= 1.74) {
        hidUnderlying = true;
        if (liveWorldEl) liveWorldEl.style.transform = '';
        onHideStageRef.current();
      }

      // Mount/unveil Main Overview right before the horizon shutters begin parting (~3.30s)
      if (!signaledOverview && elapsedSec >= 3.3) {
        signaledOverview = true;
        onReadyOverviewRef.current();
      }

      // Start drawing at 1.06s once the 3D Blackhole has glided close to center and begins its final lunge
      if (elapsedSec >= 1.06) {
        const bhX = m ? m.bhScreenX : 0.5;
        const bhY = m ? m.bhScreenY : 0.5;
        const bhCore = m ? m.coreRadiusUv : 0.2;

        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uSec, elapsedSec);
        gl.uniform2f(uShake, shakeX / vw, -shakeY / vh);
        gl.uniform2f(uBhCenter, bhX, bhY);
        gl.uniform1f(uBhCoreRad, bhCore);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      if (elapsedSec >= totalDurationSec) {
        onCompleteRef.current();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (liveWorldEl) liveWorldEl.style.transform = '';
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [active, motionStateRef, liveWorldEl]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[72] h-dvh w-screen"
    />
  );
});
