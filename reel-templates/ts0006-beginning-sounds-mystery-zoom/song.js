// THE SONG — afrobeats 108 BPM: log-drum bass, guitar stabs, pizzicato questions, string/e-piano answers -> out/music.wav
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
const play = (from, to, o = {}) => Genre.play('afrobeats', { clock, from, to, chordAt: sc.chordAt, buses, ...o });
play(0, 1); play(1, 2, { drums: false, chords: false, gain: 0.6 }); play(2, 3);
play(3, 4, { drums: false, chords: false, gain: 0.7 }); play(4, 5); play(5, 6, { drums: false, chords: false, gain: 0.7 }); play(6, 9);
const shake = (b0, n) => { for (let k = 0; k < n; k++) drums.addMono(I.shaker(1, 8), T(b0, k * 0.5), 0.12); };
shake(1, 5); shake(3, 5); shake(5, 5);

const piz = (notes, b) => notes.forEach(([n, bt]) => { const x = I.pizz(m(n)); lead.addMono(x, T(b, bt), 0.6); dly.addMono(x, T(b, bt), 0.2); });
piz([['D5', 0], ['F5', 0.5], ['A5', 1], ['G#5', 1.5], ['A5', 2.5], ['F5', 3], ['D5', 3.5]], 0);
piz([['C#5', 0.5], ['E5', 1.5], ['G5', 2.5]], 1);
piz([['C#5', 0], ['E5', 0.5], ['G5', 1.5], ['A#5', 2.5]], 3);
piz([['E5', 0], ['G5', 0.5], ['A#5', 1.5], ['C#6', 2.5]], 5);
const ep = (notes, b) => notes.forEach(([n, bt, d]) => { const x = I.epiano(m(n), (d || 0.5) * BEAT + 0.15); lead.addMono(x, T(b, bt), 0.4); dly.addMono(x, T(b, bt), 0.12); });
ep([['A4', 0.5], ['C5', 1], ['F5', 1.5], ['G5', 2.5], ['E5', 3], ['C5', 3.5]], 2);
ep([['C5', 0.5], ['F5', 1], ['A5', 1.5], ['G5', 2.5], ['E5', 3], ['C5', 3.5]], 4);
ep([['D5', 1], ['F5', 1.5], ['E5', 2.5], ['G5', 3]], 6);
ep([['A5', 0.5], ['F5', 1], ['C5', 1.5], ['E5', 2], ['G5', 2.5], ['C6', 3]], 7);
ep([['D5', 0.5], ['F5', 1], ['A#5', 1.5], ['G5', 2.5], ['C6', 3]], 8);
ep([['F5', 0, 2], ['A5', 0, 2], ['C6', 0, 2]], 9);

const chord = (notes, t, d, g) => notes.forEach((n) => { const s = I.strings(m(n), d, { attack: 0.02 }); const a = s.L || s; lead.addMono(a, t, g); verb.addMono(a, t, g * 0.4); });
// camera steps: a lens click + rising tom
const step = (t, k) => { fx.addMono(I.tvClick(), t, 0.45); fx.addMono(I.tom(130 + k * 45, 0.18), t, 0.55); fx.addMono(I.noiseSweep(0.16, 3000, 900), t, 0.18); };
ev.z1.forEach(step); ev.z2.forEach((t, k) => step(t, k + 1)); ev.z3.forEach((t, k) => step(t, k + 1));
// reveals
const reveal = (t, notes) => { fx.addMono(I.kick({ punch: 1.4 }), t, 1); fx.addMono(I.snare({ snap: 1.1 }), t, 0.55); fx.addMono(I.crash(), t, 0.3); fx.addMono(I.subBoom(1.2), t, 0.35); chord(notes, t, BEAT * 1.4, 0.26); };
reveal(ev.rev1, ['F4', 'A4', 'C5']); reveal(ev.rev2, ['A4', 'C5', 'F5']);
const clipIt = (t) => { fx.addMono(I.woodTick(1.1), t, 1); fx.addMono(I.thwack(), t, 0.55); fx.addMono(I.thud(160, 0.05), t, 0.9); fx.addMono(I.clap(), t, 0.4); fx.addMono(I.ting(91), t + 0.06, 0.25); };
clipIt(ev.clip1); clipIt(ev.clip2);
fx.addMono(I.pop(1500), ev.ask1, 0.4); fx.addMono(I.paperFwip(1), 0.02, 0.4);
// doors slam / open
fx.addMono(I.thud(65, 0.16), ev.shut, 1.3); fx.addMono(I.thwack(), ev.shut, 0.7); fx.addMono(I.snare({ snap: 1.2 }), ev.shut, 0.7); fx.addMono(I.subBoom(1.4), ev.shut, 0.4);
fx.addMono(I.boing(), ev.comment, 0.3); fx.addMono(I.pop(2100), ev.comment, 0.35);
reveal(ev.open, ['F4', 'A4', 'C5', 'F5']);
ev.pills.forEach((t, k) => fx.addMono(I.pop(1500 + k * 300), t, 0.4));
clipIt(ev.free); reveal(ev.free, ['F4', 'A#4', 'D5', 'F5']);
fx.addMono(I.paperFwip(1.2, 5), ev.sign, 0.3);
chord(['F4', 'A4', 'C5'], T(9), 0.7, 0.2);

const stems = { drums, bass, keys, lead, fx, verb: reverb(verb, { room: 0.55, damp: 0.5 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3500) };
const GAIN = { drums: 0.8, bass: 0.7, keys: 0.8, lead: 0.85, fx: 0.85, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 26);
for (const t of [ev.rev1, ev.rev2, ev.shut]) MIX.gate(mix, t - BEAT * 0.6, t); // held breath
for (const t of [ev.clip1, ev.clip2, ev.open, ev.free]) MIX.gate(mix, t - BEAT / 4, t);
MIX.fadeOut(mix, DURATION - 0.9, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
