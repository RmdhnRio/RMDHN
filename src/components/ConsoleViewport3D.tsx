import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, Layers, Moon, RotateCcw, Sun, Volume2, VolumeX } from 'lucide-react';
import { buildConsoleModel, drawConsoleScreen, ScreenMode } from '../three/buildConsoleModel';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface ConsoleViewport3DProps {
  isDark: boolean;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  scrollProgressRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  onReplayOnboarding: () => void;
}

const SCREEN_MODES: Array<{ id: ScreenMode; label: string }> = [
  { id: 'heart', label: 'Heart' },
  { id: 'eyes', label: 'Eyes' },
  { id: 'rmdhn', label: 'RMDHN' },
  { id: 'loading', label: 'Loading' },
  { id: 'wave', label: 'ASCII' },
];

type CameraView = 'front' | 'side' | 'rear';

const CAMERA_PRESETS: Record<CameraView, [number, number, number]> = {
  front: [2.15, 1.85, 4.95],
  side: [5.25, 1.35, 0.25],
  rear: [-2.45, 1.75, -4.65],
};

// Pre-allocated math helpers outside render loop (zero GC)
const _dummy = new THREE.Object3D();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _targetBg = new THREE.Color();
const _targetChassis = new THREE.Color();
const _targetRear = new THREE.Color();
const _targetBezel = new THREE.Color();
const _targetPlinth = new THREE.Color();
const _targetSeam = new THREE.Color();
const _targetLed = new THREE.Color();
const _targetOrbit = new THREE.Color();
const _targetCamPos = new THREE.Vector3();

export function ConsoleViewport3D({
  isDark,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  scrollProgressRef,
  scrollVelocityRef,
  onReplayOnboarding,
}: ConsoleViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [screenMode, setScreenMode] = useState<ScreenMode>('heart');
  const [cameraView, setCameraView] = useState<CameraView>('front');
  const [exploded, setExploded] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    isDark,
    screenMode,
    exploded,
    soundEnabled,
    keyPressImpulse: 0,
    pointerX: 0,
    pointerY: 0,
    hoveringKey: false,
    pendingCamTarget: null as [number, number, number] | null,
  });

  stateRef.current.isDark = isDark;
  stateRef.current.screenMode = screenMode;
  stateRef.current.exploded = exploded;
  stateRef.current.soundEnabled = soundEnabled;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL cleanly without touching user agent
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
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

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
    const initialBg = stateRef.current.isDark ? 0x0f1115 : 0xebe7de;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.055);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    camera.position.set(2.35, 2.05, 4.95);

    // Mandatory studio reflection environment via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Balanced 3-point studio lighting (warm key + cool hemisphere + subtle neon rim)
    const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0x8d867a, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e4, 1.55);
    keyLight.position.set(4.5, 6.2, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x34f5b5, 0.62);
    rimLight.position.set(-4.2, 3.2, -3.5);
    scene.add(rimLight);

    const amberRimLight = new THREE.DirectionalLight(0xf47c3c, 0.48);
    amberRimLight.position.set(4.1, 2.2, -3.2);
    scene.add(amberRimLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.36);
    fillLight.position.set(-3.5, 2.0, 4.0);
    scene.add(fillLight);

    // Softbox specular highlight on hardware GPU
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.4, 3.4, 2.2);
      softbox.position.set(2.4, 3.8, 3.2);
      softbox.lookAt(0, 1.3, 0);
      scene.add(softbox);
    }

    // Build procedural composite console model
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const assembly = buildConsoleModel(maxAnisotropy, isSoftwareGl);
    assembly.root.position.set(0, -1.18, 0);
    scene.add(assembly.root);

    // OrbitControls — zoom disabled so Lenis page scroll is completely uninterrupted
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.08, 0);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.update();

    const onControlStart = () => {
      stateRef.current.pendingCamTarget = null;
    };
    controls.addEventListener('start', onControlStart);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // WebGL context loss/restored handling
    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      renderer.setSize(
        Math.max(1, container.clientWidth),
        Math.max(1, container.clientHeight),
        false
      );
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Pointer tracking + throttled raycasting for the 3D ^ keycap
    let lastRaycastMs = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      stateRef.current.pointerX = THREE.MathUtils.clamp(nx, -1.2, 1.2);
      stateRef.current.pointerY = THREE.MathUtils.clamp(-ny, -1.2, 1.2);

      const now = performance.now();
      if (now - lastRaycastMs < 48) return;
      lastRaycastMs = now;

      _ndc.set(nx, ny);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(assembly.caretKeyGroup.children, false);
      const hitKey = hits.length > 0;
      if (hitKey !== stateRef.current.hoveringKey) {
        stateRef.current.hoveringKey = hitKey;
        renderer.domElement.style.cursor = hitKey ? 'pointer' : 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      _ndc.set(nx, ny);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(assembly.caretKeyGroup.children, false);
      if (hits.length > 0) {
        stateRef.current.keyPressImpulse = 1;
        playKeyClick(stateRef.current.soundEnabled);
        setScreenMode((prev) => {
          const idx = SCREEN_MODES.findIndex((m) => m.id === prev);
          return SCREEN_MODES[(idx + 1) % SCREEN_MODES.length].id;
        });
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Resize observer (rAF-deferred with updateStyle=false to prevent ResizeObserver feedback loops)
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

    // Animation loop with software WebGL fence sync pacing
    let frameId = 0;
    let disposed = false;
    let explodeAmount = 0;
    let lastScreenDrawMs = 0;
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
      const st = stateRef.current;

      // 1. Smoothly damp Light (White Bone) <-> Dark (Obsidian) palette
      _targetBg.setHex(st.isDark ? 0x0f1115 : 0xebe7de);
      _targetChassis.setHex(st.isDark ? 0x1d2026 : 0xeae7e0);
      _targetRear.setHex(st.isDark ? 0x16191e : 0xe3e0d8);
      _targetBezel.setHex(st.isDark ? 0x101317 : 0xc2c0b9);
      _targetPlinth.setHex(st.isDark ? 0x14171c : 0xd9d6ce);
      _targetSeam.setHex(st.isDark ? 0x0c0e12 : 0xb0aea8);
      _targetLed.setHex(st.isDark ? 0x34f5b5 : 0x00b884);
      _targetOrbit.setHex(st.isDark ? 0x34f5b5 : 0x00966a);

      const dampFactor = 1 - Math.exp(-7 * delta);
      (scene.background as THREE.Color).lerp(_targetBg, dampFactor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetBg, dampFactor);
      }
      assembly.materials.chassis.color.lerp(_targetChassis, dampFactor);
      assembly.materials.rearShell.color.lerp(_targetRear, dampFactor);
      assembly.materials.innerBezel.color.lerp(_targetBezel, dampFactor);
      assembly.materials.plinth.color.lerp(_targetPlinth, dampFactor);
      assembly.materials.seam.color.lerp(_targetSeam, dampFactor);
      assembly.materials.led.emissive.lerp(_targetLed, dampFactor);
      assembly.materials.orbitNode.color.lerp(_targetOrbit, dampFactor);
      assembly.materials.shadowMat.opacity = THREE.MathUtils.damp(
        assembly.materials.shadowMat.opacity,
        st.isDark ? 0.8 : 0.48,
        6,
        delta
      );

      // 1b. Smooth camera preset glide (cancels on arrival or user drag)
      if (st.pendingCamTarget) {
        _targetCamPos.set(
          st.pendingCamTarget[0],
          st.pendingCamTarget[1],
          st.pendingCamTarget[2]
        );
        camera.position.lerp(_targetCamPos, 1 - Math.exp(-6.5 * delta));
        if (camera.position.distanceTo(_targetCamPos) < 0.03) {
          camera.position.copy(_targetCamPos);
          st.pendingCamTarget = null;
        }
      }

      // 2. Smoothly damp exploded view separation
      explodeAmount = THREE.MathUtils.damp(explodeAmount, st.exploded ? 1 : 0, 6.5, delta);
      for (let i = 0; i < assembly.explodableParts.length; i++) {
        const part = assembly.explodableParts[i];
        part.object.position.set(
          part.restPos.x + part.explodeOffset.x * explodeAmount,
          part.restPos.y + part.explodeOffset.y * explodeAmount,
          part.restPos.z + part.explodeOffset.z * explodeAmount
        );
      }

      // 3. Keycap tactile press spring recoil
      st.keyPressImpulse = THREE.MathUtils.damp(st.keyPressImpulse, 0, 14, delta);
      assembly.caretKeyGroup.position.z -= st.keyPressImpulse * 0.08;

      // 4. Subtle Lenis scroll parallax + gentle floating breath
      const scrollP = scrollProgressRef.current;
      const targetRotY = -0.22 + st.pointerX * 0.12 + scrollP * 0.42;
      const targetRotX = st.pointerY * 0.05;
      assembly.root.rotation.y = THREE.MathUtils.damp(assembly.root.rotation.y, targetRotY, 4.5, delta);
      assembly.root.rotation.x = THREE.MathUtils.damp(assembly.root.rotation.x, targetRotX, 4.5, delta);

      // 5. Animate instanced orbital data voxels
      const base = assembly.orbitalBasePositions;
      const count = assembly.orbitalNodes.count;
      const orbitAngle = elapsed * 0.24 + scrollP * 1.4;
      const cosA = Math.cos(orbitAngle);
      const sinA = Math.sin(orbitAngle);

      for (let i = 0; i < count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];
        const rx = bx * cosA - bz * sinA;
        const rz = bx * sinA + bz * cosA;
        const bob = Math.sin(elapsed * 1.6 + i * 0.5) * 0.05;

        _dummy.position.set(rx, by + bob, rz);
        _dummy.rotation.set(elapsed * 0.5 + i, elapsed * 0.35 + i, 0);
        const s = (0.72 + ((i * 17) % 10) * 0.045) * (1 + explodeAmount * 0.22);
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        assembly.orbitalNodes.setMatrixAt(i, _dummy.matrix);
      }
      assembly.orbitalNodes.instanceMatrix.needsUpdate = true;

      // 6. Redraw live LCD screen CanvasTexture at ~30fps (12fps on software GL)
      const nowMs = performance.now();
      const minInterval = isSoftwareGl ? 90 : 32;
      if (nowMs - lastScreenDrawMs >= minInterval) {
        lastScreenDrawMs = nowMs;
        drawConsoleScreen(
          assembly.screenCtx,
          st.screenMode,
          st.isDark,
          elapsed,
          st.pointerX,
          st.pointerY,
          scrollVelocityRef.current
        );
        assembly.screenTexture.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);

      if (!isVisible) {
        frameId = 0;
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    let isVisible = true;
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const nowVisible = entries[0]?.isIntersecting ?? true;
          isVisible = nowVisible;
          if (nowVisible && !disposed && !frameId) {
            timer.update();
            tick();
          }
        },
        { rootMargin: '180px' }
      );
      io.observe(container);
    }

    tick();

    return () => {
      disposed = true;
      io?.disconnect();
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      envTex.dispose();
      assembly.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef, scrollVelocityRef]);

  return (
    <div className="relative flex h-full min-h-[460px] w-full flex-col overflow-hidden rounded-none border border-[#141413]/15 bg-[#EBE7DE] dark:border-white/15 dark:bg-[#0F1115] lg:min-h-[560px]">
      {/* Dedicated isolated WebGL canvas container */}
      {webglUnavailable ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
          <pre className="select-none font-mono text-xs leading-[1.3] text-[#0E5C43] dark:text-[#34F5B5]">
{`  ┌───────────────────┐
  │ ╔═══════════════╗ │
  │ ║    ██   ██    ║ │
  │ ║   █████████   ║ │
  │ ║     █████     ║ │
  │ ║       █       ║ │
  │ ╚═══════════════╝ │
  │ [ ^ ]       ◦ ═══ │
  └──┬─────────────┬──┘
     └─────────────┘`}
          </pre>
          <p className="mt-4 text-xs text-[#52504A] dark:text-[#B9B5AA]">
            Interactive 3D preview requires WebGL acceleration.
          </p>
        </div>
      ) : (
        <div ref={mountRef} className="relative h-full min-h-0 w-full flex-1" />
      )}

      {/* Minimal top-left unobtrusive hint (solid/rgba surface — NO backdrop-filter over WebGL!) */}
      <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-[#141413]/10 bg-[#F4F1EA]/90 px-3 py-1.5 font-mono text-[11px] text-[#52504A] dark:border-white/10 dark:bg-[#14161A]/90 dark:text-[#B5B1A6]">
        Drag to orbit · Click the 3D ^ key
      </div>

      {/* Collapsible Unified Bottom Control Dock (Zero Viewport Occlusion, no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => {
            playHoverTick(soundEnabled);
            setDockCollapsed((prev) => !prev);
          }}
          className="pointer-events-auto mb-2 inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/12 bg-[#F4F1EA]/95 px-3 py-1 text-[11px] font-medium text-[#52504A] shadow-sm transition-colors hover:text-[#141413] dark:border-white/12 dark:bg-[#14161A]/95 dark:text-[#B5B1A6] dark:hover:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
        >
          {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>

        <div
          className={`pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#141413]/12 bg-[#F4F1EA]/95 p-1.5 shadow-[0_14px_34px_-12px_rgba(20,20,19,0.22)] transition-[transform,opacity] duration-200 ease-out dark:border-white/12 dark:bg-[#14161A]/95 dark:shadow-[0_16px_40px_-14px_rgba(0,0,0,0.8)] ${
            dockCollapsed ? 'pointer-events-none h-0 translate-y-6 overflow-hidden border-0 p-0 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          {/* Screen Mode Segmented Switch */}
          <div className="flex items-center gap-0.5 rounded-xl bg-[#E4DFD4] p-0.5 dark:bg-[#0B0C0E]">
            {SCREEN_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  setScreenMode(m.id);
                }}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  screenMode === m.id
                    ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#0B0C0E]'
                    : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Camera Angle Presets (3-View Blueprint Inspection) */}
          <div className="flex items-center gap-0.5 rounded-xl bg-[#E4DFD4] p-0.5 dark:bg-[#0B0C0E]">
            {(['front', 'side', 'rear'] as CameraView[]).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => {
                  playHoverTick(soundEnabled);
                  setCameraView(view);
                  stateRef.current.pendingCamTarget = CAMERA_PRESETS[view];
                }}
                className={`rounded-lg px-2 py-1.5 font-mono text-[11px] font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  cameraView === view
                    ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0B0C0E]'
                    : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                }`}
              >
                {view}
              </button>
            ))}
          </div>

          <span aria-hidden="true" className="hidden h-5 w-px bg-[#141413]/12 dark:bg-white/12 sm:block" />

          {/* Exploded View Toggle */}
          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              setExploded((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              exploded
                ? 'bg-[#008A60] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#0B0C0E]'
                : 'text-[#52504A] hover:bg-[#E4DFD4] hover:text-[#141413] dark:text-[#B5B1A6] dark:hover:bg-white/10 dark:hover:text-[#F4F1EA]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{exploded ? 'Assemble' : 'Explode'}</span>
          </button>

          {/* Theme Switcher (White Bone / Dark Mode) */}
          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onToggleTheme();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#52504A] transition-colors hover:bg-[#E4DFD4] hover:text-[#141413] dark:text-[#B5B1A6] dark:hover:bg-white/10 dark:hover:text-[#F4F1EA] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? <Sun className="h-3.5 w-3.5 text-[#34F5B5]" /> : <Moon className="h-3.5 w-3.5 text-[#008A60]" />}
            <span>{isDark ? 'Bone' : 'Dark'}</span>
          </button>

          {/* Audio Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#52504A] transition-colors hover:bg-[#E4DFD4] hover:text-[#141413] dark:text-[#B5B1A6] dark:hover:bg-white/10 dark:hover:text-[#F4F1EA] cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {/* Replay ASCII Boot Onboarding */}
          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onReplayOnboarding();
            }}
            title="Replay ASCII Console Onboarding"
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#52504A] transition-colors hover:bg-[#E4DFD4] hover:text-[#141413] dark:text-[#B5B1A6] dark:hover:bg-white/10 dark:hover:text-[#F4F1EA] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Boot</span>
          </button>
        </div>
      </div>
    </div>
  );
}
