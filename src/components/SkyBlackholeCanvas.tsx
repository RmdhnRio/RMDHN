import { memo, RefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface BlackholeMotionState {
  /** Pure linear approach progress [0 .. 1] gliding from zenith sky to screen center (0.00s -> 1.40s). */
  approachProgress: number;
  /** Close-up overshoot & physical black engulfment progress [0 .. 1] (1.40s -> 2.95s). */
  engulfProgress: number;
  /** Delayed concurrent gravitational swirl distortion intensity [0 .. 1] (0.78s -> 2.92s). */
  swirlProgress: number;
  /** Live blackhole center UV (bottom-left WebGL origin) shared with live sky & swirl shaders. */
  bhScreenX: number;
  bhScreenY: number;
  /** Live projected vertical UV radius of the 3D blackhole's pitch-black event horizon core. */
  coreRadiusUv: number;
  /** Idle mouse + scroll parallax offset in CSS pixels (used only before transition starts). */
  idleShiftX: number;
  idleShiftY: number;
  /** Shared subtle camera shake in CSS pixels (positive = right/down), matched 1:1 with live DOM. */
  shakeX: number;
  shakeY: number;
}

interface SkyBlackholeCanvasProps {
  /** Shared mutable motion state driven on a single rAF clock (zero React re-renders). */
  motionStateRef: RefObject<BlackholeMotionState>;
  /** Pauses rendering strictly after the engulfed blackhole hands off to the dark void. */
  paused?: boolean;
  className?: string;
}

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Pass 0 (Startup once): High-Detail Periodic 3D Perlin Noise Texture (256x256, RepeatWrapping)
const NOISE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  vec3 fade(vec3 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

  float perlin3dPeriodic(vec3 P, vec3 rep) {
    vec3 Pi0 = mod(floor(P), rep);
    vec3 Pi1 = mod(Pi0 + vec3(1.0), rep);
    Pi0 = mod289(Pi0);
    Pi1 = mod289(Pi1);
    vec3 Pf0 = fract(P);
    vec3 Pf1 = Pf0 - vec3(1.0);
    vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
    vec4 iy = vec4(Pi0.yy, Pi1.yy);
    vec4 iz0 = Pi0.zzzz;
    vec4 iz1 = Pi1.zzzz;

    vec4 ixy = permute(permute(ix) + iy);
    vec4 ixy0 = permute(ixy + iz0);
    vec4 ixy1 = permute(ixy + iz1);

    vec4 gx0 = ixy0 * (1.0 / 7.0);
    vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
    gx0 = fract(gx0);
    vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
    vec4 sz0 = step(gz0, vec4(0.0));
    gx0 -= sz0 * (step(0.0, gx0) - 0.5);
    gy0 -= sz0 * (step(0.0, gy0) - 0.5);

    vec4 gx1 = ixy1 * (1.0 / 7.0);
    vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
    gx1 = fract(gx1);
    vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
    vec4 sz1 = step(gz1, vec4(0.0));
    gx1 -= sz1 * (step(0.0, gx1) - 0.5);
    gy1 -= sz1 * (step(0.0, gy1) - 0.5);

    vec3 g000 = vec3(gx0.x, gy0.x, gz0.x);
    vec3 g100 = vec3(gx0.y, gy0.y, gz0.y);
    vec3 g010 = vec3(gx0.z, gy0.z, gz0.z);
    vec3 g110 = vec3(gx0.w, gy0.w, gz0.w);
    vec3 g001 = vec3(gx1.x, gy1.x, gz1.x);
    vec3 g101 = vec3(gx1.y, gy1.y, gz1.y);
    vec3 g011 = vec3(gx1.z, gy1.z, gz1.z);
    vec3 g111 = vec3(gx1.w, gy1.w, gz1.w);

    vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
    g000 *= norm0.x; g010 *= norm0.y; g100 *= norm0.z; g110 *= norm0.w;
    vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
    g001 *= norm1.x; g011 *= norm1.y; g101 *= norm1.z; g111 *= norm1.w;

    float n000 = dot(g000, Pf0);
    float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
    float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
    float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
    float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
    float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
    float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
    float n111 = dot(g111, Pf1);

    vec3 fade_xyz = fade(Pf0);
    vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
    vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
    float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
    return 2.2 * n_xyz;
  }

  void main() {
    float freq = 10.0;
    float noiseR = perlin3dPeriodic(vec3(vUv * freq, 123.456), vec3(freq)) * 0.5 + 0.5;
    float noiseG = perlin3dPeriodic(vec3(vUv * (freq * 1.5), 456.789), vec3(freq * 1.5)) * 0.5 + 0.5;
    float noiseB = perlin3dPeriodic(vec3(vUv * freq, 789.123), vec3(freq)) * 0.5 + 0.5;
    gl_FragColor = vec4(noiseR, noiseG, noiseB, 1.0);
  }
`;

// Pass 1A: Crisp Pitch-Black 3D Event Horizon Core Sphere with ultra-fine photon edge
const CORE_VERT = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vNormalView = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uInnerColor;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(dot(normalize(vNormalView), V), 0.0, 1.0);
    float rim = pow(1.0 - ndotv, 7.5);
    vec3 rimCol = mix(uInnerColor, vec3(0.98, 0.96, 0.92), 0.45) * rim * 0.92;
    vec3 col = vec3(0.005, 0.007, 0.011) + rimCol;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Pass 1B: High-Detail Swirling Multi-Layer Accretion Disc
const DISC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DISC_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform sampler2D uNoiseTexture;
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;
  uniform float uOpacity;

  varying vec2 vUv;

  float inverseLerp(float v, float minValue, float maxValue) {
    return (v - minValue) / (maxValue - minValue);
  }

  vec3 blendAdd(vec3 base, vec3 blend) {
    return min(base + blend, vec3(1.0));
  }

  void main() {
    vec3 rgb = vec3(0.0);
    float iterations = 3.0;

    for (float i = 0.0; i < 3.0; i += 1.0) {
      float progress = i / (iterations - 1.0);
      float intensity = 1.0 - ((vUv.y - progress) * iterations) * 0.5;
      intensity = smoothstep(0.0, 1.0, intensity);

      vec2 uv = vUv;
      uv.y *= 2.0;
      uv.x += uTime / ((i * 10.0) + 1.0);

      vec3 ringColor = mix(uInnerColor, uOuterColor, progress);
      vec4 nSample = texture2D(uNoiseTexture, uv);
      float fineDetail = mix(nSample.r, nSample.g, 0.32);
      ringColor = mix(vec3(0.0), ringColor, fineDetail * intensity);

      rgb = blendAdd(rgb, ringColor);
    }

    float innerHot = smoothstep(0.13, 0.012, vUv.y) * smoothstep(0.0, 0.018, vUv.y);
    rgb = blendAdd(rgb, mix(uInnerColor, vec3(0.99, 0.96, 0.90), 0.58) * innerHot * 0.88);

    float edgesAttenuation = clamp(
      min(inverseLerp(vUv.y, 0.0, 0.018), inverseLerp(vUv.y, 1.0, 0.46)),
      0.0,
      1.0
    );
    rgb *= edgesAttenuation * uOpacity;

    float lum = max(rgb.r, max(rgb.g, rgb.b));
    gl_FragColor = vec4(rgb, clamp(lum * 1.45, 0.0, 1.0));
  }
`;

// Pass 1C: Swirling Accretion Particles
const PARTICLES_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;
  uniform float uViewHeight;
  uniform float uSize;

  attribute float aProgress;
  attribute float aSize;
  attribute float aRandom;

  varying vec3 vColor;

  void main() {
    float concentration = 0.045;
    float outerProgress = smoothstep(0.0, 1.0, aProgress);
    outerProgress = mix(concentration, outerProgress, pow(aRandom, 1.7));
    float radius = 1.02 + outerProgress * 5.2;

    float angle = outerProgress * 6.2831853 + aRandom * 6.2831853 - uTime * (1.0 - outerProgress) * 1.15;
    vec3 newPosition = vec3(
      sin(angle) * radius,
      (aRandom - 0.5) * 0.095 * (0.25 + outerProgress),
      cos(angle) * radius
    );

    vec4 modelViewPosition = modelViewMatrix * vec4(newPosition, 1.0);
    gl_Position = projectionMatrix * modelViewPosition;

    gl_PointSize = clamp(aSize * uSize * uViewHeight * (1.0 / max(0.32, -modelViewPosition.z)), 1.0, 7.0);
    vColor = mix(uInnerColor, uOuterColor, outerProgress);
  }
`;

const PARTICLES_FRAG = /* glsl */ `
  precision highp float;
  uniform float uOpacity;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.12, d);
    gl_FragColor = vec4(vColor, 0.54 * soft * uOpacity);
  }
`;

// Pass 2A: Camera-facing gravitational lensing billboard
const DISTORTION_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DISTORTION_ACTIVE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  float remap(float v, float inMin, float inMax, float outMin, float outMax) {
    float t = (v - inMin) / (inMax - inMin);
    return mix(outMin, outMax, t);
  }

  void main() {
    float distanceToCenter = length(vUv - 0.5);
    float radialStrength = remap(distanceToCenter, 0.0, 0.185, 1.0, 0.0);
    radialStrength = smoothstep(0.0, 1.0, radialStrength);
    gl_FragColor = vec4(radialStrength, 0.0, 0.0, 1.0);
  }
`;

// Pass 2B: Equatorial mask plane coplanar with accretion disc
const DISTORTION_MASK_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  float remap(float v, float inMin, float inMax, float outMin, float outMax) {
    float t = (v - inMin) / (inMax - inMin);
    return mix(outMin, outMax, t);
  }

  void main() {
    float distanceToCenter = length(vUv - 0.5);
    float radialStrength = remap(distanceToCenter, 0.0, 0.165, 1.0, 0.0);
    radialStrength = smoothstep(0.0, 1.0, radialStrength);
    float alpha = smoothstep(0.0, 1.0, remap(distanceToCenter, 0.4, 0.5, 1.0, 0.0));
    gl_FragColor = vec4(radialStrength, 0.0, 0.0, alpha);
  }
`;

// Pass 3: Full-Viewport Aspect-Correct Gravitational Lensing + Massive Overshoot Event Horizon Engulfment
const COMPOSITION_FRAG = /* glsl */ `
  #define PI 3.1415926538
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uSpaceTexture;
  uniform sampler2D uDistortionTexture;
  uniform vec2 uBlackHolePosition;
  uniform float uAspect;
  uniform float uRGBShiftRadius;
  uniform float uCoreRadius;
  uniform float uApproachProgress;
  uniform float uEngulfProgress;
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;

  vec4 getRGBShiftedSample(sampler2D tex, vec2 uv, float radius) {
    vec3 angle = vec3(PI * 2.0 / 3.0, PI * 4.0 / 3.0, 0.0);
    vec2 rAspect = vec2(radius / max(uAspect, 0.5), radius);
    vec2 uvR = clamp(uv + vec2(sin(angle.r), cos(angle.r)) * rAspect, 0.001, 0.999);
    vec2 uvG = clamp(uv + vec2(sin(angle.g), cos(angle.g)) * rAspect, 0.001, 0.999);
    vec2 uvB = clamp(uv + vec2(sin(angle.b), cos(angle.b)) * rAspect, 0.001, 0.999);

    vec4 sR = texture2D(tex, uvR);
    vec4 sG = texture2D(tex, uvG);
    vec4 sB = texture2D(tex, uvB);
    float maxA = max(sR.a, max(sG.a, sB.a));
    return vec4(sR.r, sG.g, sB.b, maxA);
  }

  void main() {
    vec4 distortionColor = texture2D(uDistortionTexture, vUv);
    // Keep lensing crisp through close-up overshoot, dampening only during final full-screen blackout
    float lensFade = 1.0 - smoothstep(0.62, 0.96, uEngulfProgress);
    float distortionIntensity = distortionColor.r * lensFade;

    vec2 towardCenter = (vUv - uBlackHolePosition) * (-distortionIntensity * 1.92);
    vec2 distortedUv = vUv + towardCenter;

    vec4 sampled = getRGBShiftedSample(uSpaceTexture, distortedUv, uRGBShiftRadius);
    vec3 outColor = sampled.rgb;

    // True circular distance in aspect-corrected vertical UV units
    vec2 rel = (vUv - uBlackHolePosition) * vec2(uAspect, 1.0);
    float distCenter = length(rel);

    // Physical expansion of the giant pitch-black 3D core:
    // Stays tightly matched to the real 3D sphere as the accretion disc grows wider than the canvas,
    // then surges past the farthest viewport corners during final engulfment (0.68 -> 1.0)
    float fullDiagRadius = length(vec2(uAspect * 0.5, 0.5)) + 0.16;
    float finalSwallow = pow(smoothstep(0.58, 1.0, uEngulfProgress), 1.65);
    float effectiveCoreRadius = max(uCoreRadius, mix(uCoreRadius, fullDiagRadius, finalSwallow));

    // Luminous Einstein ring hugging the massive 3D event horizon
    float einsteinWidth = max(0.006, effectiveCoreRadius * 0.18);
    float einsteinRing =
      exp(-pow((distCenter - (effectiveCoreRadius * 1.12)) / einsteinWidth, 2.0)) *
      0.34 *
      (1.0 - smoothstep(0.74, 0.98, uEngulfProgress));
    outColor += mix(uInnerColor, uOuterColor, 0.38) * einsteinRing;

    // Advancing emerald/amber/bone photon lip sweeping outward as the giant core swallows the viewport
    float engulfRimWidth = mix(0.016, 0.044, finalSwallow);
    float engulfRim =
      exp(-pow((distCenter - (effectiveCoreRadius + 0.006)) / engulfRimWidth, 2.0)) *
      smoothstep(0.14, 0.52, uEngulfProgress) *
      (1.0 - smoothstep(0.82, 1.0, uEngulfProgress));
    vec2 rimDir = rel / max(distCenter, 0.0001);
    vec3 rimPalette = mix(uOuterColor, uInnerColor, smoothstep(-0.7, 0.7, rimDir.x * 0.85 + rimDir.y * 0.35));
    outColor += mix(rimPalette, vec3(0.97, 0.95, 0.91), 0.32) * engulfRim * 0.62;

    // Crisp pitch-black event horizon sphere:
    // Front equatorial accretion ring crosses in front of the sphere until the final dive past the disc
    float edgeFeather = mix(max(0.0024, effectiveCoreRadius * 0.075), 0.036, finalSwallow);
    float coreMask = smoothstep(
      effectiveCoreRadius + edgeFeather,
      max(0.0, effectiveCoreRadius - edgeFeather * 0.45),
      distCenter
    );
    float equatorialFront = sampled.r + sampled.g + sampled.b;
    float equatorialCut = mix(
      smoothstep(0.72, 0.14, equatorialFront),
      1.0,
      smoothstep(0.45, 0.86, uEngulfProgress)
    );
    float coreDarken = coreMask * equatorialCut;

    // Deep obsidian void color matching BlackholePortalTransition (#040609)
    vec3 voidBlack = vec3(0.0157, 0.0235, 0.0353);
    outColor = mix(outColor, voidBlack, coreDarken);

    // Subtle dark gravitational depth halo around the looming blackhole
    float shadowHalo =
      exp(-pow(distCenter / max(0.09, effectiveCoreRadius * 1.85), 1.65)) *
      (0.16 * uApproachProgress + 0.28 * smoothstep(0.0, 0.85, uEngulfProgress)) *
      (1.0 - coreMask);

    float lum = max(outColor.r, max(outColor.g, outColor.b));
    float visualAlpha = max(
      max(sampled.a, coreMask),
      clamp(lum * 1.55 + einsteinRing * 1.15 + engulfRim * 0.85, 0.0, 1.0)
    );
    float finalAlpha = clamp(visualAlpha + shadowHalo * (1.0 - visualAlpha), 0.0, 1.0);

    vec3 shadowedOut = mix(voidBlack, outColor, clamp(visualAlpha / max(finalAlpha, 0.001), 0.0, 1.0));
    shadowedOut = shadowedOut / (1.0 + shadowedOut * 0.14);

    // Guarantee 100% solid obsidian black across the entire screen at final engulfment
    float solidVoid = smoothstep(0.93, 1.0, uEngulfProgress);
    shadowedOut = mix(shadowedOut, voidBlack, solidVoid);
    finalAlpha = mix(finalAlpha, 1.0, solidVoid);

    gl_FragColor = vec4(shadowedOut, finalAlpha);
  }
`;

/**
 * Full-Viewport High-Definition Multi-Pass Three.js 3D Black Hole:
 *   - Zooms deeply closer straight into the camera (near = 0.05, up to ~48x optical magnification)
 *     so the glowing 3D accretion disc & swirling particles expand wider than the main viewport
 *     while the giant pitch-black core looms huge at center and engulfs the entire screen.
 */
export const SkyBlackholeCanvas = memo(function SkyBlackholeCanvas({
  motionStateRef,
  paused = false,
  className = '',
}: SkyBlackholeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        premultipliedAlpha: false,
      });
    } catch {
      return;
    }

    const gl = renderer.getContext();
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererName = debugExt
      ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? '')
      : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software|angle.*basic/i.test(rendererName);
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
    let viewW = Math.max(320, Math.round(container.clientWidth || window.innerWidth));
    let viewH = Math.max(240, Math.round(container.clientHeight || window.innerHeight));

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewW, viewH, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const innerColor = new THREE.Color('#FF8A3D');
    const outerColor = new THREE.Color('#34F5B5');

    const spaceScene = new THREE.Scene();
    const distortionScene = new THREE.Scene();
    const compositionScene = new THREE.Scene();
    const noiseScene = new THREE.Scene();

    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    const fovDeg = 45;
    // Ultra-close near plane (0.05) so the 3D core & accretion disc can fly right up to and past the canvas bounds!
    const camera = new THREE.PerspectiveCamera(fovDeg, viewW / viewH, 0.05, 220);

    const baseCamDir = new THREE.Vector3(8.5, 2.75, 8.5).normalize();
    const lookTarget = new THREE.Vector3(0, 0, 0);
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5));

    const computeBaseDistance = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      return aspect < 0.85 ? 64.0 : 52.0;
    };
    let baseDistance = computeBaseDistance(viewW, viewH);

    camera.position.copy(baseCamDir).multiplyScalar(baseDistance);
    camera.lookAt(lookTarget);

    const blackHoleGroup = new THREE.Group();
    blackHoleGroup.rotation.z = -0.18;
    spaceScene.add(blackHoleGroup);

    const distortionGroup = new THREE.Group();
    distortionGroup.rotation.z = -0.18;
    distortionScene.add(distortionGroup);

    // 0. Periodic 3D Perlin Noise Texture (256x256)
    const noiseSize = isSoftwareGl ? 128 : 256;
    const noiseTarget = new THREE.WebGLRenderTarget(noiseSize, noiseSize, {
      generateMipmaps: false,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const noiseGeo = new THREE.PlaneGeometry(2, 2);
    const noiseMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: NOISE_FRAG,
      depthWrite: false,
      depthTest: false,
    });
    const noiseQuad = new THREE.Mesh(noiseGeo, noiseMat);
    noiseQuad.frustumCulled = false;
    noiseScene.add(noiseQuad);

    renderer.setRenderTarget(noiseTarget);
    renderer.clear();
    renderer.render(noiseScene, orthoCam);
    renderer.setRenderTarget(null);

    // High-Definition Full-Viewport Render Targets
    const maxSpaceW = isSoftwareGl ? 720 : 1600;
    const maxSpaceH = isSoftwareGl ? 460 : 1000;
    const computeSpaceSize = (w: number, h: number) => {
      const scale = Math.min(pixelRatio, maxSpaceW / Math.max(1, w), maxSpaceH / Math.max(1, h));
      return {
        sw: Math.max(320, Math.round(w * scale)),
        sh: Math.max(200, Math.round(h * scale)),
      };
    };

    const initSpace = computeSpaceSize(viewW, viewH);
    const spaceTarget = new THREE.WebGLRenderTarget(initSpace.sw, initSpace.sh, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      generateMipmaps: false,
    });

    const distortionTarget = new THREE.WebGLRenderTarget(
      Math.max(180, Math.round(initSpace.sw * 0.5)),
      Math.max(120, Math.round(initSpace.sh * 0.5)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: isWebGL2 && !isSoftwareGl ? THREE.HalfFloatType : THREE.UnsignedByteType,
        generateMipmaps: false,
      }
    );

    // 1A. Smooth 56x56 Event Horizon Core Sphere (ultra-smooth even when filling the entire viewport!)
    const coreRadiusWorld = 0.95;
    const coreGeo = new THREE.SphereGeometry(coreRadiusWorld, 56, 56);
    const coreMat = new THREE.ShaderMaterial({
      uniforms: {
        uInnerColor: { value: innerColor },
      },
      vertexShader: CORE_VERT,
      fragmentShader: CORE_FRAG,
      depthTest: true,
      depthWrite: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.renderOrder = 0;
    blackHoleGroup.add(coreMesh);

    // 1B. Smooth 112x20 Accretion Disc (expands cleanly beyond the viewport bounds during close-up dive!)
    const discGeo = new THREE.CylinderGeometry(5.6, 1, 0, 112, 20, true);
    const discMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uNoiseTexture: { value: noiseTarget.texture },
        uInnerColor: { value: innerColor },
        uOuterColor: { value: outerColor },
        uOpacity: { value: 1 },
      },
      vertexShader: DISC_VERT,
      fragmentShader: DISC_FRAG,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      transparent: true,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.renderOrder = 1;
    blackHoleGroup.add(discMesh);

    // 1C. High-Density Swirling Orbital Particles
    const particleCount = isSoftwareGl ? 3600 : 16000;
    const dummyPos = new Float32Array(particleCount * 3);
    const progressArr = new Float32Array(particleCount);
    const sizeArr = new Float32Array(particleCount);
    const randomArr = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      progressArr[i] = Math.random();
      sizeArr[i] = 0.45 + Math.random() * 0.95;
      randomArr[i] = Math.random();
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(dummyPos, 3));
    particlesGeo.setAttribute('aProgress', new THREE.BufferAttribute(progressArr, 1));
    particlesGeo.setAttribute('aSize', new THREE.BufferAttribute(sizeArr, 1));
    particlesGeo.setAttribute('aRandom', new THREE.BufferAttribute(randomArr, 1));

    const particlesMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 120 },
        uInnerColor: { value: innerColor },
        uOuterColor: { value: outerColor },
        uViewHeight: { value: initSpace.sh },
        uSize: { value: 0.026 },
        uOpacity: { value: 1 },
      },
      vertexShader: PARTICLES_VERT,
      fragmentShader: PARTICLES_FRAG,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      transparent: true,
    });
    const particlesPoints = new THREE.Points(particlesGeo, particlesMat);
    particlesPoints.frustumCulled = false;
    particlesPoints.renderOrder = 2;
    blackHoleGroup.add(particlesPoints);

    // 2A. Active Gravitational Distortion Billboard
    const distortionPlaneGeo = new THREE.PlaneGeometry(1, 1);
    const distortionActiveMat = new THREE.ShaderMaterial({
      vertexShader: DISTORTION_VERT,
      fragmentShader: DISTORTION_ACTIVE_FRAG,
      side: THREE.DoubleSide,
      transparent: false,
      depthTest: true,
      depthWrite: true,
    });
    const distortionActiveMesh = new THREE.Mesh(distortionPlaneGeo, distortionActiveMat);
    distortionActiveMesh.scale.set(12, 12, 12);
    distortionActiveMesh.renderOrder = 1;
    distortionScene.add(distortionActiveMesh);

    // 2B. Equatorial Mask Plane
    const distortionMaskMat = new THREE.ShaderMaterial({
      vertexShader: DISTORTION_VERT,
      fragmentShader: DISTORTION_MASK_FRAG,
      side: THREE.DoubleSide,
      transparent: true,
      depthTest: true,
      depthWrite: true,
    });
    const distortionMaskMesh = new THREE.Mesh(distortionPlaneGeo, distortionMaskMat);
    distortionMaskMesh.scale.set(12, 12, 12);
    distortionMaskMesh.rotation.x = Math.PI * 0.5;
    distortionMaskMesh.renderOrder = 2;
    distortionGroup.add(distortionMaskMesh);

    // 3. Final Full-Viewport Composition Quad
    const compGeo = new THREE.PlaneGeometry(2, 2);
    const compMat = new THREE.ShaderMaterial({
      uniforms: {
        uSpaceTexture: { value: spaceTarget.texture },
        uDistortionTexture: { value: distortionTarget.texture },
        uBlackHolePosition: { value: new THREE.Vector2(0.5, 0.858) },
        uAspect: { value: viewW / viewH },
        uRGBShiftRadius: { value: 0.0012 },
        uCoreRadius: { value: 0.022 },
        uApproachProgress: { value: 0 },
        uEngulfProgress: { value: 0 },
        uInnerColor: { value: innerColor },
        uOuterColor: { value: outerColor },
      },
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: COMPOSITION_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const compMesh = new THREE.Mesh(compGeo, compMat);
    compMesh.frustumCulled = false;
    compositionScene.add(compMesh);

    const handleResize = () => {
      viewW = Math.max(320, Math.round(container.clientWidth || window.innerWidth));
      viewH = Math.max(240, Math.round(container.clientHeight || window.innerHeight));
      baseDistance = computeBaseDistance(viewW, viewH);

      renderer.setSize(viewW, viewH, false);
      camera.aspect = viewW / viewH;
      compMat.uniforms.uAspect.value = viewW / viewH;

      const nextSpace = computeSpaceSize(viewW, viewH);
      spaceTarget.setSize(nextSpace.sw, nextSpace.sh);
      distortionTarget.setSize(
        Math.max(180, Math.round(nextSpace.sw * 0.5)),
        Math.max(120, Math.round(nextSpace.sh * 0.5))
      );
      particlesMat.uniforms.uViewHeight.value = nextSpace.sh;
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const projectedOrigin = new THREE.Vector3();
    const swayVec = new THREE.Vector3();

    let rafId = 0;
    let disposed = false;
    let lastNow = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;

      if (!pausedRef.current && !document.hidden) {
        const m = motionStateRef.current;
        const approachP = m ? Math.max(0, Math.min(1, m.approachProgress)) : 0;
        const engulfP = m ? Math.max(0, Math.min(1, m.engulfProgress)) : 0;
        const swirlP = m ? Math.max(0, Math.min(1, m.swirlProgress)) : 0;
        const idleX = m ? m.idleShiftX : 0;
        const idleY = m ? m.idleShiftY : 0;
        const shakeX = m ? m.shakeX : 0;
        const shakeY = m ? m.shakeY : 0;

        // Orbital spin accelerates smoothly as swirl distortion kicks in
        const speedMult = 1.0 + approachP * 0.55 + swirlP * 2.1 + engulfP * 1.6;
        if (!reducedMotion) {
          elapsed += dt * 0.14 * speedMult;
        }

        // Pure optically linear approach (1x -> 10.5x), then diving WAY closer (up to ~48x, camDist -> 1.12)
        // so the 3D accretion disc expands far wider than the main viewport before full engulfment!
        const linearMag = 1.0 + approachP * 9.5 + engulfP * 15.0 + engulfP * engulfP * 24.0;
        const camDist = Math.max(1.12, baseDistance / linearMag);

        // Gentle orbital sway at idle, stabilizing straight into the core during dive
        const idleWeight = Math.max(0, 1.0 - approachP * 1.6);
        const swayX = reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.72 * idleWeight;
        const swayY = reducedMotion ? 0 : Math.cos(elapsed * 0.28) * 0.42 * idleWeight;
        swayVec.set(swayX, swayY, 0);

        camera.position.copy(baseCamDir).multiplyScalar(camDist).add(swayVec);
        camera.lookAt(lookTarget);

        // Zenith sky placement (14.2% from top) gliding linearly to exact viewport center (50%, 50%)
        const idleUpPx = viewH * 0.358;
        const currentUpPx = idleUpPx * (1.0 - approachP);
        const offsetX = -(idleX * idleWeight + shakeX);
        const offsetY = currentUpPx - (idleY * idleWeight + shakeY);

        camera.setViewOffset(viewW, viewH, offsetX, offsetY, viewW, viewH);
        camera.updateMatrixWorld();

        // Keep accretion disc & particles rich all the way past the canvas edges, fading only in final blackout
        const ringVis = 1.0 - Math.max(0, Math.min(1, (engulfP - 0.74) / 0.24));
        discMat.uniforms.uOpacity.value = ringVis;
        particlesMat.uniforms.uOpacity.value = ringVis;

        // Exact projected angular radius of the 3D event horizon sphere in vertical UV units
        const exactUvCoreRadius = (coreRadiusWorld / (2.0 * camDist * tanHalfFov)) * 0.96;

        projectedOrigin.set(0, 0, 0).project(camera);
        const bhUvX = projectedOrigin.x * 0.5 + 0.5;
        const bhUvY = projectedOrigin.y * 0.5 + 0.5;

        // Publish live screen UV & exact core radius for the concurrent live sky & swirl shaders
        if (m) {
          m.bhScreenX = bhUvX;
          m.bhScreenY = bhUvY;
          m.coreRadiusUv = exactUvCoreRadius;
        }

        compMat.uniforms.uBlackHolePosition.value.set(bhUvX, bhUvY);
        compMat.uniforms.uCoreRadius.value = exactUvCoreRadius;
        compMat.uniforms.uApproachProgress.value = approachP;
        compMat.uniforms.uEngulfProgress.value = engulfP;
        compMat.uniforms.uRGBShiftRadius.value = 0.0012 + approachP * 0.002 + swirlP * 0.0055;

        discMat.uniforms.uTime.value = elapsed;
        particlesMat.uniforms.uTime.value = elapsed + 120.0;
        distortionActiveMesh.lookAt(camera.position);

        // Pass 1: Full-Viewport HD 3D Blackhole Space Scene
        renderer.setRenderTarget(spaceTarget);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.render(spaceScene, camera);

        // Pass 2: Gravitational Lensing Distortion Map
        renderer.setRenderTarget(distortionTarget);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.render(distortionScene, camera);

        // Pass 3: Crisp Full-Viewport Lensed Blackhole + Expanding Event Horizon onto Transparent Canvas
        renderer.setRenderTarget(null);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.render(compositionScene, orthoCam);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(performance.now());

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();

      noiseGeo.dispose();
      noiseMat.dispose();
      noiseTarget.dispose();

      coreGeo.dispose();
      coreMat.dispose();
      discGeo.dispose();
      discMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();

      distortionPlaneGeo.dispose();
      distortionActiveMat.dispose();
      distortionMaskMat.dispose();

      compGeo.dispose();
      compMat.dispose();

      spaceTarget.dispose();
      distortionTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [motionStateRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
});
