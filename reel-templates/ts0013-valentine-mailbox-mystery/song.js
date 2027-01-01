// THE SONG — sweetheart synth-pop, 124 BPM in Bb: soft four-on-the-floor kick, layered claps on 2 & 4, 16th closed hats
// with off-beat open hats in the busy bars, an octave-bouncing synth bass, 16th-note pluck arpeggios, wide supersaw chord
// stabs on the hits, and a music box that plays one rising note for every letter counted (counting IS the melody).
// SFX palette = the classroom mailbox: metal slam + clank, flag boing, paper fwips as envelopes shoot out and open,
// card slides, candy-heart pops, a heartbeat under the timer, a clothespin snap, a wax-seal stamp thud.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, hook, r1, r2, turn, ev, chordAt } = sc;
const mm = (n) => (typeof n === 'number' ? n : m(n));
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), hats = bus(), bass = bus(), arp = bus(), saw = bus(), box = bus(), fx = bus(), verb = bus(), dly = bus();
const mbox = (t, n, g = 0.4) => { box.addMono(I.musicBox(mm(n), { decay: 1.1 }), t, g); verb.addMono(I.musicBox(mm(n), { decay: 1.0 }), t, g * 0.4); dly.addMono(I.musicBox(mm(n), { decay: 0.5 }), t, g * 0.25); };
const stab = (t, c, g = 0.22, dur = BEAT * 0.9) => c.notes.forEach((n) => { const s = I.supersaw(mm(n), dur, { cutoff: 4200, seed: 5 }); saw.addStereo(s.L, s.R, t, g); const v = I.supersaw(mm(n), dur, { cutoff: 3000, seed: 6 }); verb.addStereo(v.L, v.R, t, g * 0.3); });

// ---------- the band ----------
function band(b0, b1, { kick = true, clap = true, hh = true, open = false, bs = true, ar = true } = {}) {
  for (let b = b0; b < b1; b++) {
    for (let k = 0; k < 16; k++) {
      const bt = k / 4, t = T(b, bt), c = chordAt(t); if (!c) continue;
      if (kick && k % 4 === 0) drums.addMono(I.kick({ punch: 0.9, tail: 0.25 }), t, 0.5);
      if (clap && (k === 4 || k === 12)) { drums.addMono(I.clap({ seed: 3 + b }), t, 0.4); drums.addMono(I.snare({ tone: 1.2, decay: 0.1 }), t, 0.14); }
      if (hh) hats.addMono(I.hat(false, 5 + k), t, k % 2 ? 0.1 : 0.16);
      if (open && k % 4 === 2) hats.addMono(I.hat(true, 9), t, 0.13);
      if (bs && k % 2 === 0) { const n = mm(c.bass) + 12 + (k % 4 === 2 ? 12 : 0); bass.addMono(I.bass(n, BEAT * 0.42, { bright: 0.55, sub: 0.7 }), t, 0.42); }
      if (ar) { const pat = [0, 1, 2, 1], ns = c.notes.map(mm), n = ns[pat[k % 4]] + (k % 8 >= 4 ? 12 : 0); arp.addMono(I.pluck(n, { decay: 0.14, cutoff: 2600, seed: 11 + k }), t, 0.2); dly.addMono(I.pluck(n, { decay: 0.1, cutoff: 2000 }), t, 0.05); }
    }
  }
}
band(0, 1, { open: false }); band(1, 2, { kick: false, clap: false, bs: false });
band(2, 4); band(4, 6, { open: true });
band(6, 7, { ar: false, open: false, clap: false }); band(7, 8, { ar: false, hh: false, clap: false, kick: false });
band(8, 9, { open: true }); band(9, 10, { kick: false, clap: false, open: false });

// ---------- SFX ----------
const swish = (t, len = 0.2, g = 0.12, up = true) => fx.addMono(I.noiseSweep(len, up ? 900 : 5000, up ? 5000 : 900, { q: 1.2, pink: true }), t - len, g);
const fwip = (t, p = 1, g = 0.45) => fx.addMono(I.paperFwip(p, 22 + Math.round(p * 10)), t, g);
const clipSnap = (t) => { fx.addMono(I.woodTick(1.4), t, 0.7); fx.addMono(I.rim(1.8, 4), t, 0.5); drums.addMono(I.kick({ punch: 1.7 }), t, 0.85); fx.addMono(I.thwack(), t, 0.3); };
const chime = (t, notes, g = 0.3) => { notes.forEach((n, k) => mbox(t + k * 0.04, n, g)); fx.addMono(I.ting(93), t, 0.22); };

// hook: mailbox slams down (metal + sub), question lands with the flag boing + saw stab, three envelopes shoot out
drums.addMono(I.kick({ punch: 1.8 }), hook.slam, 0.9); fx.addMono(I.thud(90, 0.15), hook.slam, 0.7); fx.addMono(I.glass(3), hook.slam, 0.12);
fx.addMono(I.boing(), hook.ask, 0.35); drums.addMono(I.kick({ punch: 1.6 }), hook.ask, 0.8); stab(hook.ask, chordAt(hook.ask), 0.26);
hook.shots.forEach((t, k) => { fwip(t, 1 + k * 0.15, 0.5); fx.addMono(I.pop(1400 + k * 400), t, 0.4); mbox(t, ['F5', 'Bb5', 'D6'][k], 0.3); });
drums.addMono(I.kick({ punch: 1.5 }), hook.shots[2], 0.7);
fx.addMono(I.heartbeat(), hook.pause, 0.6); fx.addMono(I.heartbeat(), hook.beat, 0.6);
// heart iris transition
swish(T(2), 0.4, 0.16);

// round 1: envelope flap opens, card slides up, letters counted 1-2-3 on the music box, clothespin bites the 3
fwip(r1.open, 0.9, 0.6); drums.addMono(I.kick({ punch: 1.5 }), r1.open, 0.6); fx.addMono(I.pop(900), r1.open, 0.35);
swish(r1.card + 0.25, 0.25, 0.14);
['Bb4', 'D5', 'F5'].forEach((n, k) => { mbox(r1.counts[k], n, 0.42); fx.addMono(I.pop(1600 + k * 300), r1.counts[k], 0.22); });
clipSnap(r1.clip); stab(r1.clip, chordAt(r1.clip), 0.22);
chime(r1.check, ['F5', 'A5', 'C6']);
// mail-slot squash transition
swish(T(4), 0.3, 0.15, false); fx.addMono(I.thud(160, 0.06), T(4), 0.3);

// round 2: count on from 2: a big "2", two hops (3, 4), clip
fwip(r2.open, 1.1, 0.55); swish(r2.card + 0.25, 0.2, 0.12);
fx.addMono(I.pop(2100), r2.label, 0.35);
mbox(r2.big, 'D5', 0.42); fx.addMono(I.woodTick(1.0), r2.big, 0.4);
r2.hops.forEach((t, k) => { fx.addMono(I.boing(), t - 0.12, 0.1); mbox(t, ['F5', 'Bb5'][k], 0.42); fx.addMono(I.pop(1800 + k * 300), t, 0.25); });
clipSnap(r2.clip); stab(r2.clip, chordAt(r2.clip), 0.22);
chime(r2.check, ['D5', 'F5', 'Bb5']);
// confetti-heart burst transition
for (let k = 0; k < 6; k++) fx.addMono(I.pop(1300 + k * 260, 40 + k), T(6) - 0.35 + k * 0.05, 0.16);

// your turn: card slides in, candy hearts pop 3-2-1 over a heartbeat, wax seal stamps TIME!
fwip(turn.card, 1.2, 0.45); fx.addMono(I.pop(1800), turn.ask, 0.38);
[turn.ask, T(6, 2), T(6, 3), T(7, 0)].forEach((t) => fx.addMono(I.heartbeat(), t, 0.55));
turn.hearts.forEach((t, k) => { fx.addMono(I.pop(700 - k * 90, 30 + k), t, 0.6); mbox(t, ['C5', 'Bb4', 'G4'][k], 0.3); });
drums.addMono(I.kick({ punch: 1.9 }), turn.time, 1); fx.addMono(I.thwack(), turn.time, 0.7); fx.addMono(I.thud(75, 0.14), turn.time, 0.7); stab(turn.time, chordAt(turn.time), 0.2, BEAT * 1.5);
fx.addMono(I.pop(2300), turn.comment, 0.36); fx.addMono(I.pop(2700), turn.tag, 0.32);
// perforated stamp-tear transition
fx.addMono(I.noiseSweep(0.32, 2500, 6000, { q: 2.2 }), T(8) - 0.32, 0.15);

// product: pills pop with a music-box tune, stamp
ev.pills.forEach((t, k) => { fx.addMono(I.pop(1400 + k * 250), t, 0.34); mbox(t, ['Eb5', 'G5', 'Bb5', 'D6'][k], 0.22); });
drums.addMono(I.kick({ punch: 1.8 }), ev.stamp, 1); fx.addMono(I.thwack(), ev.stamp, 0.7); fx.addMono(I.thud(80, 0.12), ev.stamp, 0.6);
fx.addMono(I.pop(2000), ev.bio, 0.32);
// card flip transition
swish(ev.end, 0.3, 0.13);

// end: signature on a held Bb add9 saw chord + music box sparkle
drums.addMono(I.kick({ punch: 1.5 }), ev.end, 0.85); fx.addMono(I.glass(12), ev.end, 0.35);
stab(ev.end, { notes: ['D4', 'F4', 'Bb4', 'C5'] }, 0.18, BEAT * 3);
['F5', 'Bb5', 'D6'].forEach((n, k) => mbox(ev.end + k * BEAT * 0.5, n, 0.28));
fx.addMono(I.pop(1900), ev.endBio, 0.3);

const stems = { drums, hats, bass, arp, saw, box, fx, verb: reverb(verb, { room: 0.55, damp: 0.5 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 4500) };
const GAIN = { drums: 0.6, hats: 1.0, bass: 0.55, arp: 1.3, saw: 0.9, box: 1.0, fx: 0.85, verb: 1.0, dly: 0.7 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
for (const t of [hook.ask, hook.shots[2], r1.open, r1.clip, r2.clip, turn.time, ev.stamp, ev.end]) MIX.gate(mix, t - BEAT * 0.14, t);
MIX.fadeOut(mix, DURATION - 0.7, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
