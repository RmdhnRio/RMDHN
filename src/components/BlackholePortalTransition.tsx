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
 * Seamless 360-Degree Blackhole Portal Transition (6.80s, ZERO Screenshot, ZERO Horizontal Seam):
 *   - Beat 1 (0.00s -> 2.15s): Real full-viewport 3D Blackhole approaches linearly (wider than canvas!)
 *                              with subtle camera shake and expands pitch-black across the screen
 *   - Beat 2 (2.15s -> 2.65s): Smooth fade-to-black & calm dark obsidian bridge (500ms delay)
 *                              separating the 3D approach cleanly from the swirl warp
 *   - Beat 3 (2.65s -> 4.55s): Smooth fade-in from black -> 100% seamless 360° Cartesian-rotated
 *                              logarithmic spiral vortex (zero atan() seam!) with Emerald-left /
 *                              Amber-right / Bone-white chromatic ribbons -> smooth fade-out to black
 *   - Beat 4 (4.55s -> 5.48s): Quiet void pause -> slow restrained warm bone-white center light in
 *                              shadow & vignette (minimal flare)
 *   - Beat 5 (5.48s -> 5.98s): Slow horizontal horizon seam framed by shadow & vignette
 *   - Beat 6 (5.98s -> 6.80s): Slow horizon aperture opening with soft inner cast shadow onto Overview
 */
const FRAG_SRC = /* glsl */ `
precision highp float;

varying vec2 v_uv;

uniform float u_sec;        // Master timeline seconds [0.0 .. 6.80]
uniform vec2 u_res;         // Viewport pixels
uniform vec2 u_shake;       // Synchronized subtle camera shake in UV space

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
  float ang1 = twist * exp(-r * 1.08) / (r + 0.16) + logR * 2.25 - tFlow * 1.35 + chromaAng;
  vec2 d1 = rot2(unitDir, ang1);

  // Secondary tighter spiral for fluid curved plasma folds around the dark event horizon
  float ang2 = twist * 1.48 * exp(-r * 1.24) / (r + 0.145) + logR * 3.65 - tFlow * 1.95 + chromaAng * 1.25;
  vec2 d2 = rot2(unitDir, ang2);

  // Tertiary ultra-fine tangential motion-blur streaks wrapping smoothly 360° around the abyss
  float ang3 = twist * 1.95 * exp(-r * 1.38) / (r + 0.14) + logR * 5.20 - tFlow * 2.60 + chromaAng * 1.4;
  vec2 d3 = rot2(unitDir, ang3);

  float drift = tFlow * 0.34;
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

  // Smooth fade-in to solid obsidian black as the 3D Blackhole finishes engulfing the screen (2.00s -> 2.18s)
  float enterAlpha = smoothstep(2.00, 2.18, sec);
  if (enterAlpha <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 col = voidBlack;

  // =========================================================================
  // BEAT 2 (2.15s -> 2.65s): SMOOTH BLACK BRIDGE DELAY (500ms calm void)
  // BEAT 3 (2.65s -> 4.55s): FADE-IN FROM BLACK -> SEAMLESS 360° SWIRL WARP -> FADE-OUT TO BLACK
  // =========================================================================
  float swirlFadeIn  = easeInOutCubic(smoothstep(2.65, 3.22, sec));
  float swirlFadeOut = 1.0 - easeInOutCubic(smoothstep(3.92, 4.55, sec));
  float swirlEnv = swirlFadeIn * swirlFadeOut;

  if (swirlEnv > 0.001) {
    vec2 shakenUv = uv - u_shake;
    vec2 rel = (shakenUv - vec2(0.5)) * vec2(aspect, 1.0);
    float r = length(rel);
    float logR = log(max(r, 0.022));
    vec2 unitDir = rel / max(r, 0.0001);

    float localSec = max(0.0, sec - 2.65);
    float twist = mix(2.2, 5.8, smoothstep(2.65, 4.25, sec));
    // Strong optical chromatic dispersion on the outer curved spiral walls (matches reference image!)
    float chromaAng = (0.042 + 0.068 * swirlEnv) * smoothstep(0.14, 0.68, r);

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

    // Velvety dark circular event horizon center (~32% height diameter, breathing gently inward)
    float coreRad = mix(0.245, 0.275, smoothstep(2.65, 3.85, sec))
                  + easeInOutCubic(smoothstep(3.98, 4.52, sec)) * 0.42;
    // Soft deep abyss inner wall transition (silky shadow lip curving into pitch black)
    float abyssWall = smoothstep(coreRad - 0.018, coreRad + 0.095, r);
    float innerRim  = exp(-pow((r - (coreRad + 0.042)) / 0.055, 2.0));
    float midFunnel = exp(-pow((r - (coreRad + 0.26)) / 0.42, 2.0));
    float outerVig  = smoothstep(1.42, 0.30, r);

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

    // Subtle twisted starlight glints in the top-left emerald & right amber walls (matching reference!)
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

    // Smooth fade-in from black -> swirl -> smooth fade-out back to obsidian black
    col = mix(voidBlack, voidBlack + vortexCol * 0.96, swirlEnv);
  }

  // =========================================================================
  // BEAT 4 (4.55s -> 5.48s): QUIET VOID BREATH -> SLOW WARM-BONE CENTER LIGHT IN SHADOW & VIGNETTE
  // BEAT 5 (5.48s -> 5.98s): SLOW HORIZONTAL HORIZON SEAM (MINIMAL FLARE)
  // =========================================================================
  vec2 cRel = (uv - vec2(0.5, 0.5)) * vec2(aspect, 1.0);
  float cr = length(cRel);
  float dx = abs(uv.x - 0.5);
  float dy = abs(uv.y - 0.5);

  float lightIn = easeInOutCubic(smoothstep(4.78, 5.48, sec));
  float seamP   = easeInOutCubic(smoothstep(5.45, 5.98, sec));
  float splitP  = smoothstep(5.98, 6.80, sec);

  float vignette = smoothstep(1.18, 0.16, length((uv - vec2(0.5)) * vec2(aspect * 0.82, 1.08)));

  if (sec >= 4.74 && splitP < 0.03) {
    float preSplitFade = 1.0 - smoothstep(0.0, 0.03, splitP);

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
  // BEAT 6 (5.98s -> 6.80s): SLOW HORIZON APERTURE REVEAL WITH CAST SHADOW & VIGNETTE
  // =========================================================================
  float outAlpha = enterAlpha;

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
 * Unified Single-Clock 6.80s Transition Controller (ZERO Screenshot, ZERO Horizontal Seam):
 *   - 0.00s -> 2.15s: Real full-viewport 3D Blackhole approaches linearly (expanding past canvas bounds!)
 *                     with subtle camera shake, then engulfs the screen cleanly into deep obsidian black
 *   - 2.15s -> 2.65s: Dedicated smooth fade-to-black & quiet dark obsidian bridge (500ms delay)
 *   - 2.65s -> 4.55s: Smooth fade-in from black -> seamless 360° Cartesian spiral warp matching reference ->
 *                     smooth fade-out back to obsidian black
 *   - 4.55s -> 6.80s: Quiet void -> slow warm-white center light in shadow/vignette -> slow horizon reveal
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

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);

    const totalDurationSec = 6.8;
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
      // BEAT 1 (0.00s -> 2.15s): Linear 3D Blackhole approach & overshoot engulfment into black
      // ---------------------------------------------------------------------
      const approachP = clamp01(elapsedSec / 1.25);
      const engulfP = clamp01((elapsedSec - 1.25) / 0.9);

      // Progressive subtle organic camera shake during 3D approach & again subtly inside the swirl warp
      const approachShake =
        smoothstep(0.24, 1.65, elapsedSec) * 2.9 * (1.0 - smoothstep(1.98, 2.28, elapsedSec));
      const warpShake =
        smoothstep(2.72, 3.35, elapsedSec) * 2.2 * (1.0 - smoothstep(3.92, 4.48, elapsedSec));
      const shakeAmp = approachShake + warpShake;

      const shakeX =
        shakeAmp *
        (Math.sin(elapsedSec * 17.3) * 0.55 +
          Math.sin(elapsedSec * 29.7 + 1.1) * 0.3 +
          Math.cos(elapsedSec * 43.1 + 2.4) * 0.15);
      const shakeY =
        shakeAmp *
        (Math.cos(elapsedSec * 15.1 + 0.7) * 0.55 +
          Math.sin(elapsedSec * 26.3 + 2.2) * 0.3 +
          Math.sin(elapsedSec * 39.7 + 0.4) * 0.15);

      const m = motionStateRef.current;
      if (m) {
        m.approachProgress = approachP;
        m.engulfProgress = engulfP;
        m.swirlProgress = 0;
        m.shakeX = shakeX;
        m.shakeY = shakeY;
      }

      // Apply exact 1:1 subtle camera shake to live onboarding DOM while 3D Blackhole approaches
      if (liveWorldEl && !hidUnderlying) {
        liveWorldEl.style.transform = `translate3d(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px, 0)`;
      }

      // Hide live onboarding world + pause 3D Blackhole cleanly once solid black bridge takes over (~2.22s)
      if (!hidUnderlying && elapsedSec >= 2.22) {
        hidUnderlying = true;
        if (liveWorldEl) liveWorldEl.style.transform = '';
        onHideStageRef.current();
      }

      // Mount/unveil Main Overview right before the horizon shutters begin parting (~5.90s)
      if (!signaledOverview && elapsedSec >= 5.9) {
        signaledOverview = true;
        onReadyOverviewRef.current();
      }

      // Start drawing right as the black bridge fades in over the engulfed 3D Blackhole (1.98s)
      if (elapsedSec >= 1.98) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uSec, elapsedSec);
        gl.uniform2f(uShake, shakeX / vw, -shakeY / vh);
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
