// THE SONG — sneaky detective boom-bap, 92 BPM -> out/music.wav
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
const play = (from, to, o = {}) => Genre.play('boombap', { clock, from, to, chordAt: sc.chordAt, buses, ...o });
play(0, 1); play(1, 2, { drums: false, gain: 0.7 }); play(2, 3, { drums: false, gain: 0.8 });
play(3, 5); play(5, 6, { drums: false, gain: 0.9 }); play(6, 8); play(8, 9, { drums: false, bassline: false, gain: 0.7 });

// tiptoe melody (pluck + delay)
const tip = (notes, b) => notes.forEach(([n, bt]) => { const x = I.pluck(m(n), { decay: 0.2 }); lead.addMono(x, T(b, bt), 0.42); dly.addMono(x, T(b, bt), 0.14); });
tip([['E4', 0], ['G4', 0.5], ['A#4', 1], ['B4', 1.5], ['G4', 3], ['E4', 3.5]], 0);
tip([['B3', 0], ['D#4', 0.5], ['F#4', 1], ['G4', 1.5], ['F#4', 2]], 1);
tip([['E4', 0], ['G4', 0.5], ['A#4', 1], ['B4', 1.5], ['E5', 3]], 4);
tip([['B4', 0], ['A#4', 0.5], ['B4', 1], ['F#4', 1.5], ['D#4', 2], ['F#4', 2.5], ['B4', 3]], 5);
tip([['C5', 0.5], ['E5', 1], ['G5', 1.5], ['E5', 2], ['G5', 2.5], ['C6', 3]], 6);
tip([['B4', 1], ['D5', 1.5], ['G5', 2], ['D5', 3], ['G5', 3.5]], 7);

const snap = (t, v = 1) => { fx.addMono(I.woodTick(0.8), t, 0.9 * v); fx.addMono(I.thwack(), t, 0.4 * v); fx.addMono(I.thud(150, 0.05), t, 0.8 * v); };
fx.addMono(I.paperFwip(1), 0.02, 0.35);
fx.addMono(I.pop(1400), ev.title2, 0.4);
snap(ev.clip1);
ev.ticks.forEach((t, k) => { fx.addMono(I.heartbeat(), t, 0.5); fx.addMono(I.woodTick(1.3 + k * 0.15), t, 0.5); });
// oops: scratch + bwomp + boom
fx.addMono(I.scratch(0.3), ev.buzz, 0.7); fx.addMono(I.bwomp(), ev.buzz, 0.5); fx.addMono(I.thud(80, 0.12), ev.buzz, 1);
fx.addMono(I.snare({ snap: 1.2 }), ev.buzz, 0.7);
fx.addMono(I.scribble(0.3), ev.buzz + 0.25, 0.25);
[[ev.ten, 'G4'], [ev.one, 'B4']].forEach(([t, n]) => { const x = I.epiano(m(n), 0.5); keys.addMono(x, t, 0.35); fx.addMono(I.pop(1800), t, 0.35); });
// fixed: snap + brass
const brass = (notes, t, d, g = 0.2) => notes.forEach((n) => { const x = I.brassNote(m(n), d, { stab: true }); const a = x.L || x; lead.addMono(a, t, g); verb.addMono(a, t, g * 0.4); });
snap(ev.fix, 1.1); brass(['G3', 'B3', 'D4', 'G4'], ev.fix, BEAT * 0.8); fx.addMono(I.clap(), ev.fix, 0.5);
brass(['B3', 'D4', 'G4', 'B4'], ev.check, BEAT * 0.6, 0.16); fx.addMono(I.bell(1568, 0.6), ev.check, 0.2);
// case 2
fx.addMono(I.noiseSweep(0.28, 600, 5000, { pink: true }), ev.case2 - 0.14, 0.35);
snap(ev.clip2);
fx.addMono(I.heartbeat(), ev.ask, 0.5); fx.addMono(I.pop(1300), ev.ask, 0.4);
fx.addMono(I.tvClick(), ev.comment, 0.4); fx.addMono(I.pop(2100), ev.comment, 0.45);
// product
fx.addMono(I.thud(110, 0.08), ev.product, 1); fx.addMono(I.thwack(), ev.product, 0.45); brass(['C4', 'E4', 'G4'], ev.product, BEAT * 0.5, 0.16);
ev.pills.forEach((t, k) => fx.addMono(I.pop(1600 + k * 300), t, 0.4));
// stamp
fx.addMono(I.thud(70, 0.13), ev.stamp, 1.1); fx.addMono(I.subBoom(1.8), ev.stamp, 0.5); fx.addMono(I.snare({ snap: 1.2 }), ev.stamp, 0.6);
brass(['G3', 'B3', 'D4', 'G4'], ev.stamp, BEAT, 0.22);
fx.addMono(I.paperFwip(1.2, 5), ev.sign, 0.3);
brass(['G3', 'D4', 'G4', 'B4'], T(8), 0.6, 0.16);

const stems = { drums, bass, keys, lead, fx, verb: reverb(verb, { room: 0.5, damp: 0.5 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3000) };
const GAIN = { drums: 0.75, bass: 0.65, keys: 0.85, lead: 0.9, fx: 0.85, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 26);
MIX.gate(mix, T(1, 3), ev.buzz);
for (const t of [ev.clip1, ev.fix, ev.clip2, ev.product, ev.stamp]) MIX.gate(mix, t - BEAT / 4, t);
MIX.fadeOut(mix, DURATION - 0.9, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
