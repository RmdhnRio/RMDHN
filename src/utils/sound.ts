// 100% procedural Web Audio API synthesizer for RMDHN V2 deep distorted tactile audio feedback

let audioCtx: AudioContext | null = null;
let cachedDistortionCurve: Float32Array<ArrayBuffer> | null = null;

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
