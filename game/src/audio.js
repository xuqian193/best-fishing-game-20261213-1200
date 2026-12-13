// All sound is synthesized: cast whoosh, bobber plip, bite ding, reel
// clicks under tension, splash, coin chime when the catch lands.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function ensureAudio() {
  if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
function noise(dur, gain, filterFreq) {
  if (!ctx || muted) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination); src.start();
}
export const sfx = {
  cast() { noise(0.35, 0.12, 900); },
  plip() { tone(620, 0.16, 'sine', 0.14, 240); noise(0.12, 0.06, 1600); },
  nibble() { tone(880, 0.07, 'sine', 0.06); },
  bite() { tone(1180, 0.22, 'triangle', 0.2); tone(1560, 0.3, 'triangle', 0.16); },
  reelClick() { noise(0.03, 0.05, 3200); },
  splash() { noise(0.45, 0.2, 700); },
  snap() { tone(1400, 0.12, 'square', 0.12, 300); },
  coin() { tone(1320, 0.12, 'triangle', 0.16); setTimeout(() => tone(1760, 0.2, 'triangle', 0.16), 90); },
  buy() { tone(990, 0.1, 'triangle', 0.14); setTimeout(() => tone(1480, 0.16, 'triangle', 0.14), 80); },
  denied() { tone(220, 0.18, 'square', 0.08); },
};
