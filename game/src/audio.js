// Tiny WebAudio sound kit: every bleep, chime and tick is synthesised in
// code with oscillators, so the game ships no audio files at all. The
// audio context is created on the first user gesture, never before.
let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (audioContext) return audioContext;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  audioContext = new AudioCtor();
  return audioContext;
}

export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

function tone(freq, startAt, duration, type, volume) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startAt);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + duration + 0.05);
}

export function playClickSound() {
  tone(620, 0, 0.07, 'triangle', 0.12);
}

export function playPickupSound() {
  tone(523, 0, 0.1, 'sine', 0.16);
  tone(784, 0.08, 0.14, 'sine', 0.16);
  tone(1047, 0.16, 0.18, 'sine', 0.12);
}

export function playUnlockSound() {
  tone(392, 0, 0.09, 'square', 0.07);
  tone(523, 0.09, 0.09, 'square', 0.07);
  tone(659, 0.18, 0.16, 'square', 0.07);
}

export function playTalkSound() {
  tone(440, 0, 0.06, 'sine', 0.08);
  tone(554, 0.06, 0.06, 'sine', 0.08);
}

export function playTickSound() {
  tone(880, 0, 0.05, 'square', 0.05);
}

export function playWinSound() {
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((freq, i) => tone(freq, i * 0.12, 0.32, 'sine', 0.16));
  tone(262, 0, 0.7, 'triangle', 0.08);
}

export function playDeniedSound() {
  tone(220, 0, 0.12, 'sawtooth', 0.06);
  tone(185, 0.1, 0.16, 'sawtooth', 0.06);
}
