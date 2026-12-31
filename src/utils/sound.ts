// 100% procedural Web Audio API synthesizer for RMDHN V2 deep distorted tactile audio feedback

let audioCtx: AudioContext | null = null;
let cachedDistortionCurve: Float32Array<ArrayBuffer> | null = null;
let lastClickSfxAt = 0;

function markClickSfxPlayed(): void {
  lastClickSfxAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export function wasRecentClickSfx(windowMs = 60): boolean {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return now - lastClickSfxAt < windowMs;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/** Smooth asymmetric overdrive transfer curve for deep, warm analog click distortion */
function getDistortionCurve(drive = 28): Float32Array<ArrayBuffer> {
  if (cachedDistortionCurve) return cachedDistortionCurve;
  const samples = 512;
  const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
  const curve = new Float32Array(buffer);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    // Asymmetric soft-clipping saturator for gritty yet punchy sub-bass character
    curve[i] = Math.tanh(x * drive * 0.14) + 0.12 * Math.sin(x * Math.PI);
  }
  cachedDistortionCurve = curve;
  return curve;
}

/**
 * RMDHN V2 Deep & Distorted Click:
 * Heavy sub-bass pitch sweep (148Hz -> 36Hz) + gritty low-mid overtone driven through
 * a warm soft-clipping WaveShaper and resonant lowpass filter.
 */
export function playKeyClick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  markClickSfxPlayed();

  try {
    const now = ctx.currentTime;

    // 1. Deep sub-bass punch oscillator
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(148, now);
    subOsc.frequency.exponentialRampToValueAtTime(36, now + 0.085);

    // 2. Gritty low-mid harmonic body for tactile analog crunch
    const gritOsc = ctx.createOscillator();
    gritOsc.type = 'square';
    gritOsc.frequency.setValueAtTime(210, now);
    gritOsc.frequency.exponentialRampToValueAtTime(52, now + 0.06);

    const gritGain = ctx.createGain();
    gritGain.gain.setValueAtTime(0.45, now);
    gritGain.gain.exponentialRampToValueAtTime(0.01, now + 0.065);

    // 3. WaveShaper overdrive distortion stage
    const shaper = ctx.createWaveShaper();
    shaper.curve = getDistortionCurve(32);
    shaper.oversample = '2x';

    // 4. Warm lowpass filter to keep distortion deep, dark & heavy (never harsh/shrill)
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(640, now);
    lowpass.frequency.exponentialRampToValueAtTime(190, now + 0.095);
    lowpass.Q.setValueAtTime(2.6, now);

    // 5. Tight master amplitude envelope
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.2, now + 0.005);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);

    subOsc.connect(shaper);
    gritOsc.connect(gritGain);
    gritGain.connect(shaper);
    shaper.connect(lowpass);
    lowpass.connect(masterGain);
    masterGain.connect(ctx.destination);

    subOsc.start(now);
    gritOsc.start(now);
    subOsc.stop(now + 0.12);
    gritOsc.stop(now + 0.09);
  } catch {
    // Ignore Web Audio policy errors gracefully
  }
}

export function playBootChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // Clean C5 - E5 - G5 triad

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.065);

    gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
    gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.065 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.065);
    osc.stop(now + idx * 0.065 + 0.35);
  });
}

export function playHoverTick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Subtle muted low-end hover tick matching the deeper V2 sonic character
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.022);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(580, now);

    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    // Ignore audio errors
  }
}

function triggerSingleQuack(
  ctx: AudioContext,
  startAt: number,
  pitchScale = 1,
  duration = 0.13,
  volume = 0.14
): void {
  const osc = ctx.createOscillator();
  const subOsc = ctx.createOscillator();
  const formant = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  subOsc.type = 'triangle';

  const baseFreq = 370 * pitchScale;
  osc.frequency.setValueAtTime(baseFreq * 1.38, startAt);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, startAt + duration * 0.55);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, startAt + duration);

  subOsc.frequency.setValueAtTime(baseFreq * 0.7, startAt);
  subOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.48, startAt + duration);

  formant.type = 'bandpass';
  formant.frequency.setValueAtTime(1450 * pitchScale, startAt);
  formant.frequency.exponentialRampToValueAtTime(980 * pitchScale, startAt + duration);
  formant.Q.setValueAtTime(3.6, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.linearRampToValueAtTime(volume, startAt + 0.015);
  gain.gain.setValueAtTime(volume * 0.85, startAt + duration * 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(formant);
  subOsc.connect(formant);
  formant.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startAt);
  subOsc.start(startAt);
  osc.stop(startAt + duration + 0.015);
  subOsc.stop(startAt + duration + 0.015);
}

export function playDuckQuack(enabled: boolean, irritationLevel = 0): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const pitchScale = 1 + Math.min(irritationLevel, 4) * 0.09 + (Math.random() - 0.5) * 0.05;
  triggerSingleQuack(ctx, now, pitchScale, 0.135, 0.13);
}

export function playDuckFlee(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  triggerSingleQuack(ctx, now, 1.16, 0.095, 0.13);
  triggerSingleQuack(ctx, now + 0.095, 1.32, 0.095, 0.14);
  triggerSingleQuack(ctx, now + 0.195, 1.48, 0.125, 0.12);
}

/* --------------------------------------------------------------------------
 * Procedural Deep Space Ambient Background Engine + Smooth Space-Glide Swell
 * -------------------------------------------------------------------------- */

interface SpaceAmbientRig {
  masterGain: GainNode;
  nodes: AudioNode[];
  sources: Array<OscillatorNode | AudioBufferSourceNode>;
  isRunning: boolean;
}

let ambientRig: SpaceAmbientRig | null = null;
let cachedSpaceNoiseBuffer: AudioBuffer | null = null;
let desiredAmbientEnabled = false;
let desiredAmbientIntensity: 'hero' | 'subtle' = 'hero';
let gestureUnlockBound = false;

function getSpaceNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedSpaceNoiseBuffer && cachedSpaceNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedSpaceNoiseBuffer;
  }
  const durationSec = 4;
  const length = ctx.sampleRate * durationSec;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    // Warm pink/brown-weighted noise with crossfaded loop boundary for zero seam clicks
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + white * 0.045;
      b1 = 0.985 * b1 + white * 0.055;
      b2 = 0.94 * b2 + white * 0.045;
      data[i] = (b0 + b1 + b2) * 0.65;
    }
    // Smooth 120ms crossfade at loop end -> start
    const fadeSamples = Math.floor(ctx.sampleRate * 0.12);
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      const tailIdx = length - fadeSamples + i;
      data[tailIdx] = data[tailIdx] * (1 - t) + data[i] * t;
    }
  }

  cachedSpaceNoiseBuffer = buffer;
  return buffer;
}

function createSpaceAmbientRig(ctx: AudioContext): SpaceAmbientRig {
  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.connect(ctx.destination);

  const nodes: AudioNode[] = [masterGain];
  const sources: Array<OscillatorNode | AudioBufferSourceNode> = [];

  // 1. Deep Sub-Orbital Drone (A1 55Hz + gentle binaural detune 55.28Hz + E2 82.41Hz)
  const droneFilter = ctx.createBiquadFilter();
  droneFilter.type = 'lowpass';
  droneFilter.frequency.setValueAtTime(175, now);
  droneFilter.Q.setValueAtTime(1.35, now);

  const droneGain = ctx.createGain();
  droneGain.gain.setValueAtTime(0.56, now);

  const droneLfo = ctx.createOscillator();
  droneLfo.type = 'sine';
  droneLfo.frequency.setValueAtTime(0.062, now);
  const droneLfoGain = ctx.createGain();
  droneLfoGain.gain.setValueAtTime(78, now);
  droneLfo.connect(droneLfoGain);
  droneLfoGain.connect(droneFilter.frequency);

  const subA = ctx.createOscillator();
  subA.type = 'sine';
  subA.frequency.setValueAtTime(55.0, now);

  const subB = ctx.createOscillator();
  subB.type = 'triangle';
  subB.frequency.setValueAtTime(55.28, now);
  const subBGain = ctx.createGain();
  subBGain.gain.setValueAtTime(0.32, now);

  const fifth = ctx.createOscillator();
  fifth.type = 'sine';
  fifth.frequency.setValueAtTime(82.41, now);
  const fifthGain = ctx.createGain();
  fifthGain.gain.setValueAtTime(0.34, now);

  subA.connect(droneFilter);
  subB.connect(subBGain);
  subBGain.connect(droneFilter);
  fifth.connect(fifthGain);
  fifthGain.connect(droneFilter);

  droneFilter.connect(droneGain);
  droneGain.connect(masterGain);

  // 2. Ethereal Cosmic Shimmer Pad (E3 164.81Hz + B3 246.94Hz slow breathing overtones)
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.setValueAtTime(520, now);
  padFilter.Q.setValueAtTime(0.8, now);

  const padGain = ctx.createGain();
  padGain.gain.setValueAtTime(0.11, now);

  const padLfo = ctx.createOscillator();
  padLfo.type = 'sine';
  padLfo.frequency.setValueAtTime(0.041, now);
  const padLfoGain = ctx.createGain();
  padLfoGain.gain.setValueAtTime(0.055, now);
  padLfo.connect(padLfoGain);
  padLfoGain.connect(padGain.gain);

  const padOscA = ctx.createOscillator();
  padOscA.type = 'sine';
  padOscA.frequency.setValueAtTime(164.81, now);

  const padOscB = ctx.createOscillator();
  padOscB.type = 'sine';
  padOscB.frequency.setValueAtTime(246.94, now);
  const padOscBGain = ctx.createGain();
  padOscBGain.gain.setValueAtTime(0.55, now);

  padOscA.connect(padFilter);
  padOscB.connect(padOscBGain);
  padOscBGain.connect(padFilter);
  padFilter.connect(padGain);
  padGain.connect(masterGain);

  // 3. Soft Filtered Solar Wind / Cosmic Dust Atmosphere
  const windSource = ctx.createBufferSource();
  windSource.buffer = getSpaceNoiseBuffer(ctx);
  windSource.loop = true;

  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.frequency.setValueAtTime(310, now);
  windFilter.Q.setValueAtTime(0.95, now);

  const windLfo = ctx.createOscillator();
  windLfo.type = 'sine';
  windLfo.frequency.setValueAtTime(0.048, now);
  const windLfoGain = ctx.createGain();
  windLfoGain.gain.setValueAtTime(115, now);
  windLfo.connect(windLfoGain);
  windLfoGain.connect(windFilter.frequency);

  const windGain = ctx.createGain();
  windGain.gain.setValueAtTime(0.32, now);

  windSource.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(masterGain);

  const allSources: Array<OscillatorNode | AudioBufferSourceNode> = [
    droneLfo,
    subA,
    subB,
    fifth,
    padLfo,
    padOscA,
    padOscB,
    windLfo,
    windSource,
  ];
  allSources.forEach((src) => {
    src.start(now);
    sources.push(src);
  });

  nodes.push(
    droneFilter,
    droneGain,
    droneLfoGain,
    subBGain,
    fifthGain,
    padFilter,
    padGain,
    padLfoGain,
    padOscBGain,
    windFilter,
    windLfoGain,
    windGain
  );

  return { masterGain, nodes, sources, isRunning: true };
}

function bindAmbientGestureUnlock(): void {
  if (gestureUnlockBound || typeof window === 'undefined') return;
  gestureUnlockBound = true;

  const onUserGesture = () => {
    gestureUnlockBound = false;
    window.removeEventListener('pointerdown', onUserGesture);
    window.removeEventListener('keydown', onUserGesture);
    window.removeEventListener('wheel', onUserGesture);
    window.removeEventListener('touchstart', onUserGesture);
    if (desiredAmbientEnabled) {
      syncSpaceAmbient(true, desiredAmbientIntensity);
    }
  };

  window.addEventListener('pointerdown', onUserGesture, { passive: true, once: true });
  window.addEventListener('keydown', onUserGesture, { passive: true, once: true });
  window.addEventListener('wheel', onUserGesture, { passive: true, once: true });
  window.addEventListener('touchstart', onUserGesture, { passive: true, once: true });
}

let ambientStopTimer: number | null = null;

/**
 * Starts, modulates, or smoothly mutes the procedural deep-space ambient soundtrack.
 * Automatically unlocks on the first user gesture when browser autoplay pauses Web Audio.
 */
export function syncSpaceAmbient(
  enabled: boolean,
  intensity: 'hero' | 'subtle' = 'hero'
): void {
  desiredAmbientEnabled = enabled;
  desiredAmbientIntensity = intensity;

  if (ambientStopTimer !== null) {
    window.clearTimeout(ambientStopTimer);
    ambientStopTimer = null;
  }

  if (!enabled) {
    if (ambientRig && audioCtx) {
      const now = audioCtx.currentTime;
      const g = ambientRig.masterGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.exponentialRampToValueAtTime(0.0001, now + 0.6);
    }
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    bindAmbientGestureUnlock();
    ctx.resume().catch(() => {});
  }

  try {
    if (!ambientRig || !ambientRig.isRunning) {
      ambientRig = createSpaceAmbientRig(ctx);
    }

    const now = ctx.currentTime;
    const targetVolume = intensity === 'hero' ? 0.14 : 0.06;
    const g = ambientRig.masterGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.linearRampToValueAtTime(targetVolume, now + 1.5);
  } catch {
    // Gracefully ignore blocked autoplay states until user interacts
    bindAmbientGestureUnlock();
  }
}

/**
 * Smoothly fades out the onboarding space ambient background SFX and fully tears down
 * all audio oscillators/noise buffers once silent, ensuring zero background SFX on Overview.
 */
export function fadeOutSpaceAmbient(durationSec = 1.85): void {
  desiredAmbientEnabled = false;
  if (ambientStopTimer !== null) {
    window.clearTimeout(ambientStopTimer);
    ambientStopTimer = null;
  }
  if (!ambientRig) return;

  const rig = ambientRig;
  ambientRig = null;
  rig.isRunning = false;

  try {
    if (audioCtx) {
      const now = audioCtx.currentTime;
      const fadeDur = Math.max(0.25, durationSec);
      const g = rig.masterGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.exponentialRampToValueAtTime(0.0001, now + fadeDur);

      ambientStopTimer = window.setTimeout(() => {
        ambientStopTimer = null;
        rig.sources.forEach((s) => {
          try {
            s.stop();
          } catch {
            // Already stopped
          }
        });
        rig.nodes.forEach((n) => {
          try {
            n.disconnect();
          } catch {
            // Already disconnected
          }
        });
      }, Math.round((fadeDur + 0.14) * 1000));
      return;
    }
  } catch {
    // Ignore cleanup errors
  }

  rig.sources.forEach((s) => {
    try {
      s.stop();
    } catch {
      // Already stopped
    }
  });
  rig.nodes.forEach((n) => {
    try {
      n.disconnect();
    } catch {
      // Already disconnected
    }
  });
}

export function stopSpaceAmbient(): void {
  fadeOutSpaceAmbient(0.35);
}

/**
 * 4.05s Close-Range Collision-Into-Swirl Blackhole Portal Transition SFX:
 *   1. 0.00s–1.38s: Deep gravitational approach rumble accelerating directly into collision
 *   2. 1.06s–2.86s: Close-range vortex whoosh rising during final lunge + deep sub-gravity impact boom at ~1.38s
 *   3. 2.78s–4.05s: Restrained warm harmonic horizon bloom dissolving cleanly to zero on Overview
 */
export function playSpaceTransitionSwell(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const totalDur = 4.05;

    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(0.0001, now);
    // Rising approach into visceral collision peak at ~1.48s
    outGain.gain.linearRampToValueAtTime(0.11, now + 0.92);
    outGain.gain.linearRampToValueAtTime(0.175, now + 1.48);
    outGain.gain.linearRampToValueAtTime(0.145, now + 2.05);
    outGain.gain.exponentialRampToValueAtTime(0.034, now + 2.86);
    // Direct warm center light & horizon aperture dissolving to silence
    outGain.gain.linearRampToValueAtTime(0.085, now + 3.32);
    outGain.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);
    outGain.connect(ctx.destination);

    // 1. Continuous deep sub-gravity rumble flowing uninterrupted from approach through vortex (0.00s -> 2.86s)
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(66, now);
    sub.frequency.linearRampToValueAtTime(48, now + 1.32);
    sub.frequency.exponentialRampToValueAtTime(27, now + 2.86);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.45, now + 0.9);
    subGain.gain.linearRampToValueAtTime(0.62, now + 1.48);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.86);

    sub.connect(subGain);
    subGain.connect(outGain);
    sub.start(now);
    sub.stop(now + 2.92);

    // 2. Soft interstellar sub-bass impact thump right at event-horizon collision (~1.38s -> 2.10s)
    const impactAt = now + 1.38;
    const impactOsc = ctx.createOscillator();
    impactOsc.type = 'sine';
    impactOsc.frequency.setValueAtTime(92, impactAt);
    impactOsc.frequency.exponentialRampToValueAtTime(30, impactAt + 0.58);

    const impactFilter = ctx.createBiquadFilter();
    impactFilter.type = 'lowpass';
    impactFilter.frequency.setValueAtTime(160, impactAt);

    const impactGain = ctx.createGain();
    impactGain.gain.setValueAtTime(0.0001, impactAt);
    impactGain.gain.linearRampToValueAtTime(0.58, impactAt + 0.055);
    impactGain.gain.exponentialRampToValueAtTime(0.0001, impactAt + 0.72);

    impactOsc.connect(impactFilter);
    impactFilter.connect(impactGain);
    impactGain.connect(outGain);
    impactOsc.start(impactAt);
    impactOsc.stop(impactAt + 0.76);

    // 3. Close-range swirling vortex sweep starting as the centered blackhole lunges inward (1.06s -> 2.86s)
    const vortexStart = now + 1.06;
    const noise = ctx.createBufferSource();
    noise.buffer = getSpaceNoiseBuffer(ctx);
    noise.loop = true;

    const sweep = ctx.createBiquadFilter();
    sweep.type = 'bandpass';
    sweep.Q.setValueAtTime(1.55, vortexStart);
    sweep.frequency.setValueAtTime(145, vortexStart);
    sweep.frequency.exponentialRampToValueAtTime(760, now + 1.62);
    sweep.frequency.exponentialRampToValueAtTime(115, now + 2.86);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, vortexStart);
    noiseGain.gain.linearRampToValueAtTime(0.76, now + 1.54);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.86);

    noise.connect(sweep);
    sweep.connect(noiseGain);
    noiseGain.connect(outGain);

    noise.start(vortexStart);
    noise.stop(now + 2.92);

    // 4. Direct restrained warm horizon aperture harmonic dissolving into Overview silence (2.78s -> 4.05s)
    const apertureNotes = [246.94, 329.63, 493.88];
    apertureNotes.forEach((freq, idx) => {
      const startAt = now + 2.78 + idx * 0.11;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startAt);
      g.gain.linearRampToValueAtTime(0.078 - idx * 0.015, startAt + 0.36);
      g.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);

      osc.connect(g);
      g.connect(outGain);
      osc.start(startAt);
      osc.stop(now + totalDur + 0.05);
    });
  } catch {
    // Ignore audio errors gracefully
  }
}

/**
 * Tactile micro click-gesture SFX for general interactive buttons, cards, and links.
 * Short filtered mechanical impulse + tight tonal snap; skipped if another click SFX just fired.
 */
export function playGestureClick(enabled: boolean): void {
  if (!enabled || wasRecentClickSfx(55)) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  markClickSfxPlayed();

  try {
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.032);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1480, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.042);

    // Crisp micro-transient snap
    const snap = ctx.createOscillator();
    snap.type = 'sine';
    snap.frequency.setValueAtTime(1850, now);
    snap.frequency.exponentialRampToValueAtTime(920, now + 0.014);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.032, now);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

    snap.connect(snapGain);
    snapGain.connect(ctx.destination);

    snap.start(now);
    snap.stop(now + 0.02);
  } catch {
    // Ignore audio errors gracefully
  }
}

/** Upward mechanical latch SFX when opening a full-width bottom detail sheet */
export function playSheetOpen(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  markClickSfxPlayed();

  try {
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.095);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(440, now + 0.015);
    overtone.frequency.exponentialRampToValueAtTime(780, now + 0.09);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.068, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.125);

    osc.connect(filter);
    overtone.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now + 0.015);
    osc.stop(now + 0.13);
    overtone.stop(now + 0.13);
  } catch {
    // Ignore audio errors gracefully
  }
}

/** Quick downward soft-release SFX when closing a bottom detail sheet */
export function playSheetClose(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  markClickSfxPlayed();

  try {
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.075);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.09);
  } catch {
    // Ignore audio errors gracefully
  }
}

/** Pitch-mapped harmonic digital pulse when clicking the interactive ASCII + Glyph Matrix banner */
export function playMatrixPulse(enabled: boolean, normX = 0.5, normY = 0.5): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  markClickSfxPlayed();

  try {
    const now = ctx.currentTime;
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const idx = Math.min(pentatonic.length - 1, Math.max(0, Math.floor(normX * pentatonic.length)));
    const baseFreq = pentatonic[idx] * (normY < 0.5 ? 1.5 : 1);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.02, now + 0.14);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(baseFreq * 0.5, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.16);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.19);
    sub.stop(now + 0.19);
  } catch {
    // Ignore audio errors gracefully
  }
}



