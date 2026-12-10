// THE SONG — chiptune game-show soundtrack, every hit from the score -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), lead = bus(), fx = bus(), verb = bus(), dly = bus();
const buses = { drums, bass, keys };

// ---------- backing: arps only in the hook, full chip groove in the rounds, half band at the end ----------
Genre.play('chiptune', { clock, from: 0, to: 2, chordAt: sc.chordAt, buses, drums: false, bassline: false, gain: 0.8 });
const kicks = [];
Genre.play('chiptune', { clock, from: 3, to: 9, chordAt: sc.chordAt, buses, kicks });
Genre.play('chiptune', { clock, from: 9, to: 10, chordAt: sc.chordAt, buses, drums: false, gain: 0.8 });
Genre.play('chiptune', { clock, from: 10, to: 12, chordAt: sc.chordAt, buses, kicks });
Genre.play('chiptune', { clock, from: 12, to: 13, chordAt: sc.chordAt, buses, drums: false, bassline: false, gain: 0.6 });

// ---------- hook melody (pulse lead) ----------
const HOOK_MEL = [['E5', T(0, 0), 0.5], ['E5', T(0, 0.5), 0.5], ['A5', T(0, 1), 1], ['G5', T(0, 2), 0.5], ['E5', T(0, 2.5), 0.5], ['C5', T(0, 3), 1],
  ['F5', T(1, 0), 0.5], ['A5', T(1, 0.5), 0.5], ['C6', T(1, 1), 1.5], ['B5', T(1, 2.5), 0.5], ['A5', T(1, 3), 1]];
for (const [n, t, d] of HOOK_MEL) { const x = I.pulse(m(n), d * BEAT * 0.9, { duty: 0.25, vib: 0.3 }); lead.addMono(x, t, 0.22); dly.addMono(x, t, 0.08); }
sc.hook.forEach((h) => fx.addMono(I.pop(1900), h.t, 0.35));

// ---------- countdown 3-2-1-GO ----------
for (const c of sc.countdown) {
  lead.addMono(I.pulse(c.midi, BEAT * 0.6, { duty: 0.5 }), c.t, 0.32);
  drums.addMono(I.chipNoise('snare', 3), c.t, 0.5);
}
drums.addMono(I.chipNoise('crash', 5), ev.go, 0.5);
fx.addMono(I.subBoom(1.0), ev.go, 0.35);

// ---------- rounds ----------
for (const r of sc.rounds) {
  // flash: the dice land
  fx.addMono(I.thud(140, 0.05), r.show, 0.7);
  drums.addMono(I.chipNoise('kick'), r.show, 0.8);
  drums.addMono(I.chipNoise('crash', 13 + r.i), r.show, 0.3);
  fx.addMono(I.pop(2600), r.show, 0.4);
  // cover slam + clock ticks
  fx.addMono(I.thwack(), r.cover, 0.22);
  r.ticks.forEach((t, k) => fx.addMono(I.woodTick(1 + k * 0.12), t, 0.35));
  // reveal: bell + coin + rising pulse arpeggio
  const tot = r.total;
  const bl = I.bell(880 * Math.pow(2, r.i / 12 * 2), 0.9, 2.0, 3.5); keys.addMono(bl, r.reveal, 0.3); verb.addMono(bl, r.reveal, 0.2);
  lead.addMono(I.pulse(m('B5'), 0.07, { duty: 0.5 }), r.reveal, 0.3);
  lead.addMono(I.pulse(m('E6'), 0.28, { duty: 0.5, decay: 4 }), r.reveal + 0.07, 0.3);
  drums.addMono(I.chipNoise('crash', 7 + r.i), r.reveal, r.bonus ? 0.5 : 0.3);
  if (r.bonus) { fx.addMono(I.subBoom(1.2), r.reveal, 0.4); ['C6', 'E6', 'G6', 'C7'].forEach((n, k) => lead.addMono(I.pulse(m(n), 0.1, { duty: 0.25 }), r.reveal + 0.3 + k * 0.08, 0.22)); }
  void tot;
}

// ---------- your turn ----------
fx.addMono(I.pop(1500), ev.turn, 0.45);
const TURN_MEL = [['C5', T(9, 0)], ['E5', T(9, 0.5)], ['G5', T(9, 1)], ['C6', T(9, 2)], ['B5', T(9, 3)], ['G5', T(9, 3.5)]];
for (const [n, t] of TURN_MEL) lead.addMono(I.pulse(m(n), BEAT * 0.45, { duty: 0.125 }), t, 0.2);

// ---------- product + pills ----------
fx.addMono(I.noiseSweep(0.3, 800, 6000, { q: 1, pink: true }), ev.productIn - 0.3, 0.2);
fx.addMono(I.thud(110, 0.07), ev.productIn, 0.55);
ev.pills.forEach((t, k) => fx.addMono(I.pop(2000 + k * 250), t, 0.4));

// ---------- FREE stamp + outro ----------
fx.addMono(I.thud(70, 0.12), ev.stamp, 0.8);
fx.addMono(I.subBoom(2.0), ev.stamp, 0.55);
drums.addMono(I.chipNoise('crash', 11), ev.stamp, 0.5);
fx.addMono(I.paperFwip(1.1, 9), ev.sign, 0.25);
const OUT = [['C6', T(12, 0)], ['G5', T(12, 0.5)], ['E5', T(12, 1)], ['C5', T(12, 2)]];
for (const [n, t] of OUT) { const x = I.pulse(m(n), BEAT * 0.8, { duty: 0.25, decay: 3 }); lead.addMono(x, t, 0.2); dly.addMono(x, t, 0.1); }

// ---------- mix ----------
const stems = { drums, bass, keys, lead, fx, verb: reverb(verb, { room: 0.6, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 4000) };
const GAIN = { drums: 0.55, bass: 0.7, keys: 0.8, lead: 0.9, fx: 0.85, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 24);
for (const r of sc.rounds) MIX.gate(mix, r.reveal - BEAT / 4, r.reveal); // a breath before each reveal
MIX.gate(mix, ev.stamp - BEAT / 2, ev.stamp);
MIX.gate(mix, sc.rounds[0].show - BEAT / 4, sc.rounds[0].show); // clear the GO crash tail before round 1
MIX.fadeOut(mix, DURATION - 1.0, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
