// Asteroid Apiary — small synthesized sounds: no audio files, just the
// Web Audio oscillator, so the game stays a handful of static files.
let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function tone(freq, dur, type, gain, slideTo) {
  if (!audioCtx || muted) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + dur);
}

export function playGrab(multiplier) {
  // The pickup note climbs with the combo, so a long chain sounds richer.
  const base = 520 + Math.min(8, multiplier) * 55;
  tone(base, 0.09, 'sine', 0.16);
  tone(base * 1.5, 0.12, 'sine', 0.1);
}

export function playSting() {
  tone(880, 0.12, 'sawtooth', 0.12, 220);
  tone(1400, 0.08, 'square', 0.06, 500);
}

export function playHurt() {
  tone(160, 0.3, 'sawtooth', 0.2, 60);
  tone(90, 0.35, 'triangle', 0.18, 45);
}

export function playWave() {
  tone(392, 0.12, 'triangle', 0.14);
  setTimeout(() => tone(523, 0.12, 'triangle', 0.14), 110);
  setTimeout(() => tone(659, 0.2, 'triangle', 0.14), 220);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
