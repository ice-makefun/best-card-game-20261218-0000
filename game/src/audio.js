// Synthesised WebAudio: paper, plucked strings, lantern chimes. No files.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain, filterFreq, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  select() { tone(660, 0.08, 'triangle', 0.05, 880); },
  play() { noise(0.12, 0.12, 1800); tone(392, 0.18, 'triangle', 0.07); tone(587, 0.22, 'triangle', 0.06, null, 0.06); },
  draw() { noise(0.09, 0.06, 2600); },
  attack() { noise(0.16, 0.14, 700); tone(160, 0.18, 'sawtooth', 0.05, 70); },
  hurt() { tone(220, 0.16, 'square', 0.045, 130); },
  death() { tone(520, 0.35, 'sine', 0.07, 110); noise(0.25, 0.05, 900); },
  heal() { tone(523, 0.2, 'sine', 0.06); tone(784, 0.28, 'sine', 0.06, null, 0.09); },
  freeze() { tone(1400, 0.3, 'sine', 0.05, 2100); noise(0.2, 0.04, 5200); },
  shield() { tone(1180, 0.16, 'triangle', 0.07, 760); },
  kindle() { tone(880, 0.14, 'triangle', 0.06); tone(1318, 0.2, 'triangle', 0.06, null, 0.07); },
  endTurn() { tone(440, 0.14, 'triangle', 0.06); tone(330, 0.18, 'triangle', 0.06, null, 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.08, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.08, null, i * 0.16)); },
  click() { tone(740, 0.06, 'triangle', 0.04); },
};
