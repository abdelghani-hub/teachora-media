// THE SONG — disco-funk 118 BPM: four-on-the-floor kick, open hats on the off-beats, octave-jumping slap bass,
// clavinet-style plucked chord stabs, a string swell and brass stabs. SFX palette = the casino: lever clunk,
// a ratchet that clicks on 16ths while the vowel reel spins, a "ding" when it stops, a wooden clothespin snap
// with a shower of coins, a countdown beep and the big BELL on your turn.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, rounds, turn, chordAt } = sc;
const mm = (n) => (typeof n === 'number' ? n : m(n));
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), hats = bus(), bass = bus(), clav = bus(), str = bus(), brass = bus(), fx = bus(), coins = bus(), verb = bus(), dly = bus();
const hz = (n) => 440 * Math.pow(2, (mm(n) - 69) / 12);

function groove(b0, b1, { kick = true, snare = true, hatsOn = true, bassOn = true, clavOn = true } = {}) {
  for (let b = b0; b < b1; b++) {
    for (let bt = 0; bt < 4; bt++) {
      const t = T(b, bt);
      if (kick) drums.addMono(I.kick({ punch: 1.1, tail: 0.22 }), t, 0.85);
      if (snare && bt % 2) { drums.addMono(I.snare({ snap: 1.2, decay: 0.12 }), t, 0.5); verb.addMono(I.snare({ decay: 0.1 }), t, 0.12); }
      if (hatsOn) { hats.addMono(I.hat(true, 5 + bt), T(b, bt + 0.5), 0.32); for (const s of [0, 0.25, 0.75]) hats.addMono(I.hat(false, 9 + bt), T(b, bt + s), s ? 0.14 : 0.2); }
    }
    const c = chordAt(T(b, 0));
    if (bassOn && c) [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((bt, k) => { const oct = k % 2 ? 12 : 0; bass.addMono(I.bass(mm(c.bass) + 12 + oct, BEAT * 0.38, { bright: 1.3, sub: 0.5 }), T(b, bt), k % 2 ? 0.42 : 0.6); });
    if (clavOn && c) for (const bt of [0.75, 1.5, 2.75, 3.5]) c.notes.forEach((n, k) => { const x = I.pluck(mm(n) + 12, { decay: 0.09, cutoff: 4200, seed: 11 + k }); clav.addMono(x, T(b, bt), 0.16); dly.addMono(x, T(b, bt), 0.04); });
    if (c) c.notes.forEach((n) => { const x = I.strings(mm(n), BEAT * 3.8, { attack: 0.3, release: 0.3, bright: 0.8 }); str.addStereo(x.L || x[0], x.R || x[1], T(b, 0), 0.07); });
  }
}
groove(0, 1, { snare: false }); groove(1, 5); groove(5, 6, { snare: false, bassOn: false, clavOn: false });
groove(6, 7, { snare: false, clavOn: false }); groove(7, 9); groove(9, 10, { kick: false, snare: false, hatsOn: false, bassOn: false, clavOn: false });

const stab = (t, notes, g = 0.3) => notes.forEach((n, k) => { const x = I.brassNote(mm(n), 0.22, { stab: true, bright: 1.2, seed: 14 + k }); const l = x.L || x[0], r = x.R || x[1]; brass.addStereo(l, r, t, g); verb.addMono(l, t, g * 0.25); });
const ding = (t, f = 1568, g = 0.4) => { fx.addMono(I.bell(f, 0.5, 2, 3.01), t, g); fx.addMono(I.bell(f * 2, 0.3, 1.5, 2), t, g * 0.4); verb.addMono(I.bell(f, 0.4), t, g * 0.3); };
const coinShower = (t0, n = 10, seed = 1) => { for (let k = 0; k < n; k++) { const t = t0 + 0.04 + k * 0.045 + (U(seed * 31 + k) * 0.02); const f = 2600 + U(seed * 17 + k) * 2200; coins.addMono(I.bell(f, 0.12, 2.5, 2.76), t, 0.13); } };
function U(i) { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }

// hook: machine slams down, question pop
drums.addMono(I.kick({ punch: 1.5 }), ev.slam, 1); fx.addMono(I.thwack(), ev.slam, 0.6); fx.addMono(I.crash(), ev.slam, 0.15); stab(ev.slam, ['A3', 'C4', 'E4', 'G4'], 0.3);
fx.addMono(I.noiseSweep(0.4, 900, 5000), ev.slam - 0.45, 0.15);
fx.addMono(I.pop(2100), ev.ask, 0.45); ding(ev.ask + BEAT, 2093, 0.2);

// rounds: card swoosh, lever clunk, ratchet spin, DING stop, clothespin snap + coins
const spin = (t0, t1, seed = 0) => { for (let t = t0 + BEAT * 0.25, k = 0; t < t1 - BEAT * 0.45; t += BEAT / 4, k++) fx.addMono(I.rim(1.6 + (k % 2) * 0.25, seed + k), t, 0.22); };
const pullLever = (t) => { fx.addMono(I.thud(90, 0.12), t, 0.7); fx.addMono(I.thwack(), t, 0.35); fx.addMono(I.noiseSweep(0.22, 2500, 500, { q: 3 }), t, 0.15); };
rounds.forEach((r, i) => {
  fx.addMono(I.paperFwip(1.2, 3 + i), r.cardIn, 0.3); fx.addMono(I.noiseSweep(0.3, 4000, 900), r.cardIn - 0.05, 0.12);
  pullLever(r.pull); spin(r.pull, r.stop, i * 40);
  drums.addMono(I.kick({ punch: 1.4 }), r.stop, 0.7); ding(r.stop, i ? 1760 : 1568, 0.5); stab(r.stop, i ? ['F4', 'A4', 'C5', 'E5'] : ['A4', 'C5', 'E5', 'G5'], 0.28);
  fx.addMono(I.woodTick(1.5), r.clip, 0.9); fx.addMono(I.pop(1700), r.clip, 0.5); fx.addMono(I.thud(140, 0.06), r.clip, 0.5); coinShower(r.clip, 12, i + 1);
});
// your turn: lever, ratchet under a 3-2-1 beep countdown, then the BELL freezes the reel on "?"
fx.addMono(I.noiseSweep(0.5, 600, 6000, { q: 1 }), ev.iris - 0.5, 0.18);
pullLever(turn.pull); spin(turn.pull, turn.bell, 90);
turn.count.forEach((t, k) => { fx.addMono(I.bell(880 + k * 220, 0.12, 0.8, 1), t, 0.35); fx.addMono(I.woodTick(1.2), t, 0.5); });
fx.addMono(I.kick({ punch: 1.6 }), turn.bell, 1); fx.addMono(I.crash(), turn.bell, 0.25);
[1, 2.76, 5.4].forEach((r, k) => fx.addMono(I.bell(1046 * r, 1.4 - k * 0.3, 1.8, 1.41), turn.bell, 0.35 / (k + 1)));
fx.addMono(I.glass(7, { size: 1 }), turn.bell, 0.3); stab(turn.bell, ['E4', 'G#4', 'B4', 'D5'], 0.25);
fx.addMono(I.pop(2400), turn.comment, 0.45); fx.addMono(I.paperFwip(1, 6), turn.save, 0.3);
// product: whip, pills, FREE stamp
fx.addMono(I.noiseSweep(0.35, 1200, 7000, { q: 1.2 }), ev.whip - 0.33, 0.25);
ev.pills.forEach((t, k) => fx.addMono(I.pop(1500 + k * 350), t, 0.4));
drums.addMono(I.kick({ punch: 1.6 }), ev.free, 1); fx.addMono(I.thwack(), ev.free, 0.6); fx.addMono(I.crash(), ev.free, 0.25); stab(ev.free, ['G4', 'B4', 'D5', 'F5'], 0.3); coinShower(ev.free, 14, 7);
fx.addMono(I.pop(2000), ev.bio, 0.35);
// end: sun signature, a held chord
drums.addMono(I.kick({ punch: 1.4 }), ev.end, 0.9); fx.addMono(I.glass(12), ev.end, 0.4); stab(ev.end, ['A3', 'C4', 'E4', 'G4', 'C5'], 0.3);
['A3', 'C4', 'E4', 'G4'].forEach((n) => clav.addMono(I.epiano(mm(n), 1.6), ev.end, 0.25));
fx.addMono(I.pop(1900), ev.endBio, 0.3);

const stems = { drums, hats, bass, clav, str, brass, fx, coins, verb: reverb(verb, { room: 0.5, damp: 0.5 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 4500) };
const GAIN = { drums: 0.55, hats: 0.6, bass: 0.7, clav: 1.0, str: 0.8, brass: 0.9, fx: 0.85, coins: 1.0, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 28);
for (const r of rounds) { MIX.gate(mix, r.stop - BEAT * 0.12, r.stop); MIX.gate(mix, r.clip - BEAT * 0.12, r.clip); }
for (const t of [turn.bell, ev.free, ev.end]) MIX.gate(mix, t - BEAT * 0.15, t);
MIX.fadeOut(mix, DURATION - 0.8, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
