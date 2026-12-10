// THE SONG — every sound from the score -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), fx = bus();
const verb = bus(), dly = bus();
const inBreath = (t) => t >= ev.breath - 1e-6 && t < ev.snap - 1e-6;

// ---------- drums: light groove bars 1-4, fuller bars 5-6, half-time end ----------
const K = I.kick(), CL = I.clap(), SN = I.snare(), HC = [I.hat(false, 11), I.hat(false, 12)], SH = [I.shaker(1, 15), I.shaker(1, 16)], CR = I.crash(18);
const kicks = [];
clock.eachStep(1, 9, 8, (t, b, s) => {
  if (inBreath(t) || (t > ev.breath - BEAT && t < ev.breath)) return; // clear the air a beat before the breath
  const full = b >= 5 && b < 7;
  const end = b >= 7;
  if (end) {
    if (s === 0 || s === 5) { drums.addMono(K, t, 0.8); kicks.push(t); }
    if (s === 4) drums.addMono(CL, t, 0.45);
    if (s % 2 === 0) drums.addMono(SH[(s / 2) % 2], t, 0.14, 0.3);
    return;
  }
  if (s === 0 || s === 4 || (full && (s === 3 || s === 6))) { drums.addMono(K, t, 0.85); kicks.push(t); }
  if (s === 2 || s === 6) { drums.addMono(CL, t, 0.5); verb.addMono(CL, t, 0.2); if (full) drums.addMono(SN, t, 0.2); }
  drums.addMono(full ? HC[s % 2] : SH[s % 2], t, full ? (s % 2 ? 0.2 : 0.12) : 0.16, -0.25);
});
drums.addMono(CR, ev.snap, 0.38, 0.2);
drums.addMono(CR, ev.stamp, 0.42, -0.2);

// ---------- bass ----------
clock.eachStep(1, 9, 8, (t, b, s) => {
  if (inBreath(t) || (t > ev.breath - BEAT && t < ev.breath)) return;
  const c = sc.chordAt(t);
  if (!c) return;
  const R = c.bass + 12;
  if (b >= 7) { if (s === 0) bass.addMono(I.bass(R, BEAT * 3, { sub: 1 }), t, 0.5); return; }
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(s === 4 ? R + 7 : R, BEAT / 2 * (s === 0 ? 1.5 : 0.8)), t, 0.55);
});

// ---------- pads (gated by the breath) ----------
for (const c of sc.chords) {
  if (c.t0 >= ev.breath && c.t0 < ev.snap) continue;
  const t1 = c.t1 > ev.breath && c.t0 < ev.breath ? ev.breath : Math.min(c.t1, DURATION);
  for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0, { cutoff: 1400, attack: 0.25, release: 1.2 }); pad.addStereo(L, R, c.t0, 0.08); }
}

// ---------- the hook words: a pop + a music-box note each ----------
const HOOKN = ['E5', 'G5', 'E5', 'C6'];
sc.hookWords.forEach((w, i) => {
  fx.addMono(I.pop(1600 + i * 240), w.t, 0.5);
  const mb = I.musicBox(m(HOOKN[i])); keys.addMono(mb, w.t, 0.3); verb.addMono(mb, w.t, 0.2);
});

// ---------- card in ----------
fx.addMono(I.noiseSweep(0.35, 600, 4000, { q: 1, pink: true }), ev.cardIn - 0.35, 0.22);
fx.addMono(I.paperFwip(1, 3), ev.cardIn, 0.3);

// ---------- 10 tally strokes = 10 marimba notes; each diagonal adds a bell stab ----------
for (const d of sc.strokes) {
  const x = I.marimba(d.midi, { thock: 0.2 });
  keys.addMono(x, d.t, 0.55, d.bundle ? 0.25 : -0.15);
  verb.addMono(x, d.t, 0.15);
  if (d.diag) { const b = I.musicBox(d.midi + 12); keys.addMono(b, d.t, 0.35); verb.addMono(b, d.t, 0.25); fx.addMono(I.noiseSweep(0.12, 2500, 7000, { q: 1, pink: true }), d.t, 0.12); }
}

// ---------- the three choices pop in ----------
sc.choices.forEach((c, i) => fx.addMono(I.pop(1800 + i * 300), c.t, 0.45, (c.x - 0.5) * 1.2));

// ---------- the clip thinks: tick over 4, tick over 15, lift ----------
fx.addMono(I.woodTick(1.0), ev.hoverA, 0.45, -0.4);
fx.addMono(I.woodTick(1.15), ev.hoverB, 0.45, 0);
fx.addMono(I.noiseSweep(0.4, 800, 5000, { q: 1.2, pink: true }), ev.lift, 0.16);

// ---------- SNAP onto 14 ----------
fx.addMono(I.thwack(), ev.snap, 0.55, 0.3);
fx.addMono(I.woodTick(1.6), ev.snap, 0.6, 0.3);
fx.addMono(I.subBoom(1.2), ev.snap, 0.45);
[['C6', 0], ['E6', 0.5], ['G6', 1], ['C7', 1.5]].forEach(([n, k]) => { const b = I.musicBox(m(n)); keys.addMono(b, ev.snap + k * BEAT / 2, 0.35); verb.addMono(b, ev.snap + k * BEAT / 2, 0.25); dly.addMono(b, ev.snap + k * BEAT / 2, 0.12); });

// ---------- a little lead melody bars 5-6 (music box + marimba double) ----------
const LEAD = [['E5', T(5, 2)], ['G5', T(5, 2.5)], ['A5', T(5, 3)], ['G5', T(5, 3.5)], ['E5', T(6, 0)], ['C5', T(6, 1)], ['D5', T(6, 2)], ['E5', T(6, 3)]];
for (const [n, t] of LEAD) { const a = I.marimba(m(n), { thock: 0.1 }); lead.addMono(a, t, 0.35, 0.1); verb.addMono(a, t, 0.12); }

// ---------- product in + pills ----------
fx.addMono(I.thud(110, 0.07), ev.productIn, 0.55);
fx.addMono(I.paperFwip(0.8, 5), ev.productIn, 0.3);
ev.pills.forEach((t, i) => fx.addMono(I.pop(2000 + i * 260), t, 0.4));

// ---------- FREE stamp ----------
fx.addMono(I.thud(70, 0.12), ev.stamp, 0.8);
fx.addMono(I.subBoom(2.0), ev.stamp, 0.6);
const bell = I.bell(1046, 1.4, 2.0, 3.5); keys.addMono(bell, ev.stamp, 0.18); verb.addMono(bell, ev.stamp, 0.2);
fx.addMono(I.paperFwip(1.1, 9), ev.sign, 0.25);
fx.addMono(I.scribble(0.7, 21), ev.bio, 0.18);
// end chime
[['C5', 0], ['E5', 1], ['G5', 2], ['C6', 3]].forEach(([n, k]) => { const b = I.musicBox(m(n)); keys.addMono(b, ev.end + k * BEAT / 2, 0.22); verb.addMono(b, ev.end + k * BEAT / 2, 0.25); });

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks.filter((t) => t >= T(5) && t < T(7)));
const stems = {
  drums, bass, pad, keys, lead, fx,
  verb: reverb(verb, { room: 0.8, damp: 0.35 }),
  dly: pingpong(dly, BEAT * 0.75, 0.35, 3500),
};
const GAIN = { drums: 0.42, bass: 0.7, pad: 2.2, keys: 0.95, lead: 0.9, fx: 0.85, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 24);
MIX.gate(mix, ev.breath, ev.snap); // a real held breath before the snap
MIX.fadeOut(mix, DURATION - 1.0, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
