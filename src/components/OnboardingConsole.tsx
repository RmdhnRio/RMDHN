import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, FileText, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { AsciiInteractiveField } from './AsciiInteractiveField';
import { AsciiHoverText } from './AsciiHoverText';
import { AmbientBackdrop } from './AmbientBackdrop';
import { buildConsoleModel, drawConsoleScreen, ScreenMode } from '../three/buildConsoleModel';
import { playBootChime, playHoverTick, playKeyClick } from '../utils/sound';

import { Locale, LOCALE_OPTIONS, TRANSLATIONS } from '../i18n/translations';

interface OnboardingConsoleProps {
  isDark: boolean;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  onSwitchToBrief?: () => void;
  onExitStart?: () => void;
  onComplete: () => void;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _targetChassis = new THREE.Color();
const _targetRear = new THREE.Color();
const _targetBezel = new THREE.Color();
const _targetPlinth = new THREE.Color();
const _targetSeam = new THREE.Color();
const _targetLed = new THREE.Color();
const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

// Resting 3/4 Vintage TV camera vs exact perpendicular dive directly INTO the curved CRT display
// When assembly.root.rotation.x = +0.19 (cancelling the -0.19 front bezel lean),
// the CRT glass center sits at world (0, 0.36, 0.93) with size 1.54 × 1.10.
// At z = 1.34 with FOV 62°, the CRT screen expands cleanly past all 4 edges of the viewport!
const REST_CAM_POS = new THREE.Vector3(1.55, 1.32, 4.82);
const PORTAL_CAM_POS = new THREE.Vector3(0.0, 0.36, 1.32);
const REST_LOOK_AT = new THREE.Vector3(0.0, 0.16, 0.0);
const PORTAL_LOOK_AT = new THREE.Vector3(0.0, 0.36, 0.88);

export function OnboardingConsole({
  isDark,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  locale,
  onChangeLocale,
  onSwitchToBrief,
  onExitStart,
  onComplete,
}: OnboardingConsoleProps) {
  const t = TRANSLATIONS[locale].onboarding;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'identity' | 'ready'>('loading');
  const [exiting, setExiting] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [hoveringConsole, setHoveringConsole] = useState(false);

  const chimePlayedRef = useRef(false);
  const portalTriggeredRef = useRef(false);
  const completeTimerRef = useRef<number>(0);
  const wheelAccumRef = useRef(0);
  const wheelDecayTimerRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);

  const liveRef = useRef({
    isDark,
    soundEnabled,
    progress: 0,
    phase: 'loading' as 'loading' | 'identity' | 'ready',
    pointerX: 0,
    pointerY: 0,
    keyPressImpulse: 0,
    zoomPreview: 0, // 0..0.42 progressive scroll-in approach toward CRT glass
    exiting: false,
    exitStartTime: 0,
    reducedMotion: false,
  });

  liveRef.current.isDark = isDark;
  liveRef.current.soundEnabled = soundEnabled;
  liveRef.current.progress = progress;
  liveRef.current.phase = phase;

  const triggerPortalOpen = useCallback(() => {
    if (portalTriggeredRef.current) return;
    portalTriggeredRef.current = true;
    setPortalOpen(true);
    onExitStart?.();
    completeTimerRef.current = window.setTimeout(() => {
      onComplete();
    }, 420);
  }, [onComplete, onExitStart]);

  const handleEnter = useCallback(() => {
    if (liveRef.current.exiting) return;
    liveRef.current.exiting = true;
    liveRef.current.exitStartTime = performance.now();
    liveRef.current.keyPressImpulse = 1;
    playKeyClick(liveRef.current.soundEnabled);
    setExiting(true);

    if (liveRef.current.reducedMotion) {
      triggerPortalOpen();
      return;
    }

    // Safety fallback in case software WebGL frame pacing runs slightly slower than expected
    window.setTimeout(() => {
      triggerPortalOpen();
    }, 1050);
  }, [triggerPortalOpen]);

  useEffect(() => {
    return () => {
      window.clearTimeout(completeTimerRef.current);
    };
  }, []);

  // Dynamic ASCII / CRT loading boot timeline (0 -> 100%)
  useEffect(() => {
    liveRef.current.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startTime = performance.now();
    const totalMs = 1950;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min((now - startTime) / totalMs, 1);
      const eased = 1 - Math.pow(1 - t, 2.35);
      const pct = Math.round(eased * 100);
      setProgress(pct);

      if (t < 0.72) {
        setPhase('loading');
      } else if (t < 0.96) {
        setPhase('identity');
      } else {
        setPhase('ready');
        if (!chimePlayedRef.current) {
          chimePlayedRef.current = true;
          playBootChime(liveRef.current.soundEnabled);
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Progressive scroll-down physically pulls the 3D camera toward the Vintage TV glass before diving through
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (liveRef.current.exiting) return;

      if (e.deltaY > 0) {
        wheelAccumRef.current += e.deltaY;
        liveRef.current.zoomPreview = Math.min(0.42, wheelAccumRef.current / 240);

        window.clearTimeout(wheelDecayTimerRef.current);
        wheelDecayTimerRef.current = window.setTimeout(() => {
          if (!liveRef.current.exiting) {
            wheelAccumRef.current = 0;
            liveRef.current.zoomPreview = 0;
          }
        }, 320);

        if (wheelAccumRef.current > 86) {
          handleEnter();
        }
      } else {
        wheelAccumRef.current = Math.max(0, wheelAccumRef.current + e.deltaY);
        liveRef.current.zoomPreview = Math.min(0.42, wheelAccumRef.current / 240);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null || liveRef.current.exiting) return;
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      const delta = touchStartYRef.current - currentY;
      if (delta > 0) {
        liveRef.current.zoomPreview = Math.min(0.42, delta / 160);
      }
      if (delta > 64) {
        touchStartYRef.current = null;
        handleEnter();
      }
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
      if (!liveRef.current.exiting) {
        liveRef.current.zoomPreview = 0;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        handleEnter();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(wheelDecayTimerRef.current);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleEnter]);

  // Mount full-bleed real-time Three.js Vintage Television Console Stage
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 60);
    camera.position.copy(REST_CAM_POS);
    camera.lookAt(REST_LOOK_AT);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x9b958b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 1.55);
    keyLight.position.set(4.2, 6.0, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3;
    keyLight.shadow.camera.right = 3;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const emeraldRim = new THREE.DirectionalLight(0x34f5b5, 0.62);
    emeraldRim.position.set(-4.2, 3.2, -3.4);
    scene.add(emeraldRim);

    const amberRim = new THREE.DirectionalLight(0xf47c3c, 0.48);
    amberRim.position.set(4.0, 2.1, -3.2);
    scene.add(amberRim);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.2, 3.6, 2.4);
      softbox.position.set(2.2, 3.6, 3.4);
      softbox.lookAt(0, 1.2, 0);
      scene.add(softbox);
    }

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const assembly = buildConsoleModel(maxAnisotropy, isSoftwareGl, {
      showOrbitNodes: false,
      initialMode: 'loading',
    });
    assembly.root.position.set(0, -1.16, 0);
    assembly.root.rotation.y = -0.32;
    scene.add(assembly.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastRaycastMs = 0;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      liveRef.current.pointerX = nx;
      liveRef.current.pointerY = ny;

      const now = performance.now();
      if (now - lastRaycastMs < 48 || liveRef.current.exiting) return;
      lastRaycastMs = now;

      const rect = renderer.domElement.getBoundingClientRect();
      const rx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ry = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      _ndc.set(rx, ry);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(assembly.hitTargetGroup.children, true);
      const hit = hits.length > 0;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'default';
      setHoveringConsole(hit);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (liveRef.current.exiting) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const rx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ry = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      _ndc.set(rx, ry);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(assembly.hitTargetGroup.children, true);
      if (hits.length > 0) {
        handleEnter();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // rAF-deferred ResizeObserver with updateStyle=false (zero ResizeObserver loop)
    let lastW = width;
    let lastH = height;
    let resizeRafId = 0;
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (disposed) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        if (w === lastW && h === lastH) return;
        lastW = w;
        lastH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastScreenDrawMs = 0;
    let smoothZoom = 0;
    let diveStartZoom = 0;
    let diveCaptured = false;
    const timer = new THREE.Timer();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      timer.update();
      const delta = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();
      const st = liveRef.current;

      // Smooth White Bone <-> Obsidian material colors
      _targetChassis.setHex(st.isDark ? 0x1e2128 : 0xeae7e0);
      _targetRear.setHex(st.isDark ? 0x171a20 : 0xe3e0d8);
      _targetBezel.setHex(st.isDark ? 0x111418 : 0xc2c0b9);
      _targetPlinth.setHex(st.isDark ? 0x15181e : 0xd9d6ce);
      _targetSeam.setHex(st.isDark ? 0x0c0e12 : 0xb0aea8);
      _targetLed.setHex(st.isDark ? 0x34f5b5 : 0x00b884);

      const dampFactor = 1 - Math.exp(-7 * delta);
      assembly.materials.chassis.color.lerp(_targetChassis, dampFactor);
      assembly.materials.rearShell.color.lerp(_targetRear, dampFactor);
      assembly.materials.innerBezel.color.lerp(_targetBezel, dampFactor);
      assembly.materials.plinth.color.lerp(_targetPlinth, dampFactor);
      assembly.materials.seam.color.lerp(_targetSeam, dampFactor);
      assembly.materials.led.emissive.lerp(_targetLed, dampFactor);
      assembly.materials.shadowMat.opacity = THREE.MathUtils.damp(
        assembly.materials.shadowMat.opacity,
        st.exiting ? 0 : st.isDark ? 0.78 : 0.44,
        6,
        delta
      );

      // Compute Vintage TV Camera Zoom progress (0 = studio 3/4 view, 1 = full-viewport inside CRT screen!)
      if (st.exiting) {
        if (!diveCaptured) {
          diveCaptured = true;
          diveStartZoom = smoothZoom;
        }
        const diveDuration = isSoftwareGl ? 620 : 780;
        const t = Math.min(1, Math.max(0, (performance.now() - st.exitStartTime) / diveDuration));
        // Smooth ease-in-out quintic surge straight into the glowing CRT screen
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        smoothZoom = THREE.MathUtils.lerp(diveStartZoom, 1, eased);

        // Open the index page portal RIGHT when the CRT screen fills 100% of the viewport!
        if (smoothZoom >= 0.88 && !portalTriggeredRef.current) {
          triggerPortalOpen();
        }
      } else {
        diveCaptured = false;
        smoothZoom = THREE.MathUtils.damp(smoothZoom, st.zoomPreview, 8, delta);
      }

      // Square console dead-on perpendicular to camera early in the zoom so the bezel expands symmetrically off all 4 corners
      const alignWeight = Math.min(1, smoothZoom * 1.65);
      const idleRotY = -0.32 + st.pointerX * 0.32 + Math.sin(elapsed * 0.7) * 0.03;
      const idleRotX = st.pointerY * 0.11;
      const targetRotY = THREE.MathUtils.lerp(idleRotY, 0, alignWeight);
      const targetRotX = THREE.MathUtils.lerp(idleRotX, 0.19, alignWeight);
      const targetPosY = THREE.MathUtils.lerp(-1.16 + Math.sin(elapsed * 1.4) * 0.018, -1.16, alignWeight);

      assembly.root.rotation.y = THREE.MathUtils.damp(assembly.root.rotation.y, targetRotY, 10, delta);
      assembly.root.rotation.x = THREE.MathUtils.damp(assembly.root.rotation.x, targetRotX, 10, delta);
      assembly.root.position.y = THREE.MathUtils.damp(assembly.root.position.y, targetPosY, 10, delta);

      // Interpolate Camera Position, LookAt & FOV straight through the CRT aperture
      _camTargetPos.lerpVectors(REST_CAM_POS, PORTAL_CAM_POS, smoothZoom);
      _lookTarget.lerpVectors(REST_LOOK_AT, PORTAL_LOOK_AT, smoothZoom);
      camera.position.copy(_camTargetPos);
      camera.lookAt(_lookTarget);

      const nextFov = THREE.MathUtils.lerp(34, 62, smoothZoom);
      if (Math.abs(camera.fov - nextFov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }

      // Tactile ^ keycap recoil
      st.keyPressImpulse = THREE.MathUtils.damp(st.keyPressImpulse, 0, 12, delta);
      assembly.caretKeyGroup.position.z = 0.27 - st.keyPressImpulse * 0.085;

      // Redraw live 3D CRT screen texture
      const nowMs = performance.now();
      const minInterval = isSoftwareGl ? 90 : 32;
      if (nowMs - lastScreenDrawMs >= minInterval) {
        lastScreenDrawMs = nowMs;
        const activeScreenMode: ScreenMode = st.exiting
          ? 'wave'
          : st.phase === 'loading'
          ? 'loading'
          : st.phase === 'identity'
          ? 'rmdhn'
          : 'heart';

        drawConsoleScreen(
          assembly.screenCtx,
          activeScreenMode,
          st.isDark,
          elapsed,
          st.pointerX,
          st.pointerY,
          st.exiting ? 28 : 0,
          st.progress / 100
        );
        assembly.screenTexture.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      envTex.dispose();
      assembly.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [handleEnter, triggerPortalOpen]);

  const currentCaption = useMemo(() => {
    let label = t.bootSteps[0].label;
    for (const step of t.bootSteps) {
      if (progress >= step.at) label = step.label;
    }
    return label;
  }, [progress, t.bootSteps]);

  const asciiBar = useMemo(() => {
    const total = 20;
    const filled = Math.round((progress / 100) * total);
    return `[${'█'.repeat(filled)}${'░'.repeat(total - filled)}]`;
  }, [progress]);

  return (
    /* Full-bleed edge-to-edge Vintage TV Zoom Portal Stage (NO card container) */
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RMDHN Vintage Console TV Portal"
      className={`fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-hidden overscroll-contain bg-[#F4F1EA] text-[#141413] dark:bg-[#08090B] dark:text-[#F4F1EA] transition-opacity duration-[420ms] ease-out ${
        portalOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Solid Background + Hover-Activated Emerald-to-Amber Glow & Outer Micro-Grain (Light & Dark) */}
      <AmbientBackdrop isDark={isDark} className="absolute inset-0 z-0" />

      {/* Full-bleed interactive Nous-style ASCII background field */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ease-out ${
          exiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <AsciiInteractiveField isDark={isDark} density={28} intensity={1.05} />
      </div>

      {/* Full-viewport 3D WebGL Console Stage (expands edge-to-edge as camera dives into CRT glass) */}
      <div ref={mountRef} className="absolute inset-0 z-10 h-full w-full" />

      {/* Authentic Vintage CRT Phosphor Scanline + Iris Aperture Overlay during TV Zoom Dive */}
      <div
        aria-hidden="true"
        className={`crt-scanlines pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 ease-out ${
          exiting ? 'opacity-90' : 'opacity-0'
        }`}
        style={{
          boxShadow: exiting
            ? isDark
              ? 'inset 0 0 120px rgba(52, 245, 181, 0.28)'
              : 'inset 0 0 120px rgba(20, 20, 19, 0.22)'
            : 'none',
        }}
      />

      {/* Minimal Top Bar Overlay (fades smoothly away as you dive into the CRT screen) */}
      <div
        className={`pointer-events-none relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-10 transition-opacity duration-300 ease-out ${
          exiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#141413] font-mono text-xs font-semibold text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#08090B]">
            ^
          </span>
          <span className="font-display text-base font-bold tracking-tight">RMDHN</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
          {/* Quick Language Text Buttons */}
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#141413]/12 bg-[#F4F1EA]/90 px-2 py-1.5 font-mono text-[11px] dark:border-white/12 dark:bg-[#14161A]/90">
            {LOCALE_OPTIONS.map((opt, idx) => (
              <span key={opt.code} className="inline-flex items-center gap-1">
                {idx > 0 && <span className="text-[#141413]/20 dark:text-white/20">/</span>}
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    onChangeLocale(opt.code);
                  }}
                  aria-pressed={locale === opt.code}
                  className={`px-1 transition-colors cursor-pointer ${
                    locale === opt.code
                      ? 'font-bold text-[#008A60] dark:text-[#34F5B5]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {opt.label}
                </button>
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onToggleSound();
            }}
            aria-label={soundEnabled ? t.muteAudio : t.enableAudio}
            className="press-scale subtle-neon-ring inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#141413]/12 bg-[#F4F1EA]/90 text-[#52504A] hover:text-[#141413] dark:border-white/12 dark:bg-[#14161A]/90 dark:text-[#B5B1A6] dark:hover:text-[#F4F1EA] cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          {onSwitchToBrief && (
            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onSwitchToBrief();
              }}
              className="press-scale subtle-neon-ring inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#008A60]/35 bg-[#008A60]/[0.08] px-3 text-xs font-semibold text-[#008A60] hover:bg-[#008A60]/[0.14] dark:border-[#34F5B5]/35 dark:bg-[#34F5B5]/[0.1] dark:text-[#34F5B5] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{locale === 'jp' ? 'Brief表示' : 'Brief Mode'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onToggleTheme();
            }}
            className="press-scale subtle-neon-ring inline-flex h-10 items-center gap-2 rounded-lg border border-[#141413]/12 bg-[#F4F1EA]/90 px-3.5 text-xs font-medium text-[#141413] hover:border-[#008A60]/45 dark:border-white/12 dark:bg-[#14161A]/90 dark:text-[#F4F1EA] dark:hover:border-[#F47C3C]/50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-3.5 w-3.5 text-[#F47C3C]" strokeWidth={1.75} />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#008A60]" strokeWidth={1.75} />
            )}
            <span>{isDark ? t.whiteBone : t.darkMode}</span>
          </button>
        </div>
      </div>

      {/* Bottom Floating HUD Readout & Vintage TV Click / Scroll-In Portal Cue */}
      <div
        className={`pointer-events-none relative z-30 flex flex-col items-center pb-7 pt-2 transition-opacity duration-300 ease-out ${
          exiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-center gap-3 px-4 font-mono text-[11px] text-[#52504A] tabular-nums dark:text-[#B9B5AA]">
          <span>{asciiBar}</span>
          <span aria-hidden="true">·</span>
          <span>{hoveringConsole ? t.hoverCue : currentCaption}</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#141413] dark:text-[#F4F1EA]">
            {String(progress).padStart(3, '0')}%
          </span>
        </div>

        <button
          type="button"
          onClick={handleEnter}
          onMouseEnter={() => playHoverTick(soundEnabled)}
          aria-label={t.enterAria}
          className="press-scale pointer-events-auto subtle-neon-ring group flex flex-col items-center gap-2 rounded-xl px-5 py-2 text-[#52504A] hover:text-[#141413] dark:text-[#B9B5AA] dark:hover:text-[#F4F1EA] cursor-pointer"
        >
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase">
            <AsciiHoverText text={t.enterCue} />
          </span>

          <span className="flex flex-col items-center gap-1">
            <span className="flex h-6 w-4 items-start justify-center rounded-full border border-[#141413]/30 p-1 transition-colors group-hover:border-[#008A60] dark:border-white/30 dark:group-hover:border-[#F47C3C]">
              <span className="h-1.5 w-0.5 rounded-full bg-[#008A60] transition-transform duration-300 group-hover:translate-y-1.5 dark:bg-[#34F5B5]" />
            </span>
            <ChevronDown
              className="h-3.5 w-3.5 text-[#C9561E] transition-transform duration-200 group-hover:translate-y-0.5 dark:text-[#F47C3C]"
              strokeWidth={1.75}
            />
          </span>
        </button>

        <div className="mt-2.5 h-[2px] w-48 overflow-hidden rounded-full bg-[#141413]/10 dark:bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#008A60] to-[#C9561E] dark:from-[#34F5B5] dark:to-[#F47C3C] transition-[width] duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
