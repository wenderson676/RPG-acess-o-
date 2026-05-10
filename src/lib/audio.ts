/**
 * Lightweight synthesized audio via Web Audio API.
 * No external assets — every sound is generated procedurally.
 */
let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let bgmNodes: { osc: OscillatorNode[]; gain: GainNode; lfo: OscillatorNode } | null = null;
let enabled = true;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.6;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

export function setAudioEnabled(on: boolean) {
  enabled = on;
  if (!on) stopBgm();
}

/** Quick rising shimmer; intensity 1..5 controls pitch and length. */
export function playShimmer(intensity = 2) {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  const now = c.currentTime;
  const base = 440 + intensity * 80;
  const dur = 0.35 + intensity * 0.08;

  const g = c.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.18, now + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  g.connect(masterGain);

  for (let i = 0; i < 3; i++) {
    const o = c.createOscillator();
    o.type = i === 0 ? "triangle" : "sine";
    const f = base * (1 + i * 0.5);
    o.frequency.setValueAtTime(f, now);
    o.frequency.exponentialRampToValueAtTime(f * 1.8, now + dur);
    o.connect(g);
    o.start(now);
    o.stop(now + dur + 0.05);
  }
}

export function playLevelUp() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  const now = c.currentTime;
  const notes = [392, 523.25, 659.25, 783.99]; // G4 C5 E5 G5
  notes.forEach((f, i) => {
    const g = c.createGain();
    const t = now + i * 0.09;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    g.connect(masterGain!);
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    o.connect(g);
    o.start(t);
    o.stop(t + 0.55);
  });
}

export function playClick() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  const now = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.12, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  g.connect(masterGain);
  const o = c.createOscillator();
  o.type = "square";
  o.frequency.setValueAtTime(880, now);
  o.frequency.exponentialRampToValueAtTime(440, now + 0.07);
  o.connect(g);
  o.start(now);
  o.stop(now + 0.1);
}

export function playJournalChime() {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  const now = c.currentTime;
  [523.25, 783.99].forEach((f, i) => {
    const t = now + i * 0.12;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    g.connect(masterGain!);
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    o.connect(g);
    o.start(t);
    o.stop(t + 0.75);
  });
}

/** Soft ambient pad that loops as long as it's running. */
export function startBgm(rootHz: number) {
  if (!enabled) return;
  const c = ac();
  if (!c || !masterGain) return;
  stopBgm();
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.connect(masterGain);
  gain.gain.linearRampToValueAtTime(0.06, c.currentTime + 1.2);

  // Two detuned oscillators + a fifth above
  const o1 = c.createOscillator();
  o1.type = "sine";
  o1.frequency.value = rootHz;
  const o2 = c.createOscillator();
  o2.type = "sine";
  o2.frequency.value = rootHz * 1.005;
  const o3 = c.createOscillator();
  o3.type = "triangle";
  o3.frequency.value = rootHz * 1.5;
  const o3g = c.createGain();
  o3g.gain.value = 0.3;
  o3.connect(o3g).connect(gain);
  o1.connect(gain);
  o2.connect(gain);

  // LFO for gentle volume swell
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(gain.gain);

  o1.start(); o2.start(); o3.start(); lfo.start();
  bgmNodes = { osc: [o1, o2, o3], gain, lfo };
}

export function stopBgm() {
  if (!ctx || !bgmNodes) return;
  const { osc, gain, lfo } = bgmNodes;
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.linearRampToValueAtTime(0, now + 0.6);
  setTimeout(() => {
    osc.forEach((o) => { try { o.stop(); o.disconnect(); } catch { /* ignore */ } });
    try { lfo.stop(); lfo.disconnect(); } catch { /* ignore */ }
    try { gain.disconnect(); } catch { /* ignore */ }
  }, 700);
  bgmNodes = null;
}
