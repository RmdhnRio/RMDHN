// 100% procedural Web Audio API synthesizer for tactile mechanical hardware feedback

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyClick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Tactile mechanical switch thock
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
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

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(920, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.018);

  gain.gain.setValueAtTime(0.025, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.022);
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

  // Nasal reed-like waveform swept through a resonant duck formant filter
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
  // Rapid 3-quack panic flurry as the duck bolts offscreen
  triggerSingleQuack(ctx, now, 1.16, 0.095, 0.13);
  triggerSingleQuack(ctx, now + 0.095, 1.32, 0.095, 0.14);
  triggerSingleQuack(ctx, now + 0.195, 1.48, 0.125, 0.12);
}

