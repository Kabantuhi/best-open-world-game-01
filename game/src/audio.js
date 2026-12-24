// Tiny WebAudio bleeps, generated in code: no audio files, nothing fetched.
// N toggles sound. The context only starts after the first key/click, which
// is what browsers require; screenshot modes stay silent.
let ctx = null;
export let soundOn = true;

export function toggleSound() { soundOn = !soundOn; return soundOn; }

function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, when = 0) {
  if (!soundOn) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  shard:  () => { tone(880, 0.1, 'triangle'); tone(1318, 0.16, 'triangle', 0.05, 0.07); },
  quest:  () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.07, i * 0.1)),
  talk:   () => tone(660, 0.08, 'square', 0.025),
  mount:  () => { tone(392, 0.12, 'triangle'); tone(587, 0.16, 'triangle', 0.06, 0.09); },
  hurt:   () => tone(160, 0.2, 'sawtooth', 0.05),
  dawn:   () => [392, 523, 659].forEach((f, i) => tone(f, 0.25, 'sine', 0.06, i * 0.12)),
  click:  () => tone(740, 0.06, 'square', 0.02),
};
