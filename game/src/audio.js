// audio.js — small synthesized water, bite and catch sounds, no assets.
let context = null;

function ensureContext() {
  if (!context && typeof window !== 'undefined' && window.AudioContext) {
    context = new window.AudioContext();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, length, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length + 0.02);
}

export function playCast() { tone(520, 0, 0.16, 'sine', 0.05); tone(760, 0.08, 0.14, 'sine', 0.04); }
export function playSplash() { tone(220, 0, 0.22, 'triangle', 0.07); tone(160, 0.05, 0.26, 'triangle', 0.05); }
export function playNibble() { tone(880, 0, 0.07, 'sine', 0.045); }
export function playBite() { tone(1180, 0, 0.1, 'square', 0.035); tone(1180, 0.14, 0.1, 'square', 0.035); }
export function playCatch() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.24, 'triangle', 0.06)); }
export function playSnap() { tone(140, 0, 0.3, 'sawtooth', 0.05); }
export function playCoin() { tone(1320, 0, 0.09, 'square', 0.03); tone(1760, 0.07, 0.14, 'square', 0.03); }
