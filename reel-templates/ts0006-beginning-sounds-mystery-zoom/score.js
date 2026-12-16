// THE SCORE — Beginning Sounds "Mystery Zoom" Reel (Teachora Studio). Concept: extreme close-ups of real cards; guess the first sound before the zoom-out.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 108, offset: 0 }); // 1 bar = 2.22 s
  const { T, BEAT } = clock;
  const DURATION = T(9) + 1.0;
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', wood: '#F2D9B2',
  };
  const { chords, chordAt } = makeChords(clock, {
    Dm: { notes: ['F3', 'A3', 'D4'], bass: 'D2' }, A: { notes: ['E3', 'A3', 'C#4'], bass: 'A1' },
    F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' }, Bb: { notes: ['F3', 'A#3', 'D4'], bass: 'A#1' },
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' },
  }, [[0, 0, 4, 'Dm'], [1, 0, 4, 'A'], [2, 0, 2, 'F'], [2, 2, 2, 'C'], [3, 0, 4, 'A'], [4, 0, 2, 'F'], [4, 2, 2, 'C'], [5, 0, 4, 'A'], [6, 0, 2, 'Bb'], [6, 2, 2, 'C'], [7, 0, 2, 'F'], [7, 2, 2, 'C'], [8, 0, 2, 'Bb'], [8, 2, 2, 'C'], [9, 0, 4, 'F']]);
  // real cards from the product (listing images): A3, A8, B6
  const cards = {
    tiger: { code: 'A3', lv: '★A', pic: 'tiger', choices: ['t', 'f', 'l'], right: 0, head: '#E2EAF5' },
    banana: { code: 'A8', lv: '★A', pic: 'banana', choices: ['d', 'p', 'b'], right: 2, head: '#E2EAF5' },
    volcano: { code: 'B6', lv: '★B', pic: 'volcano', choices: ['f', 'w', 'v'], right: 2, head: '#FDE9EA' },
  };
  const ev = {
    ask1: T(0, 2), z1: [T(1, 0), T(1, 1), T(1, 2)], rev1: T(2, 0), clip1: T(2, 2),
    s2: T(3, 0), z2: [T(3, 1), T(3, 2)], rev2: T(4, 0), clip2: T(4, 2),
    s3: T(5, 0), z3: [T(5, 1), T(5, 2)], shut: T(6, 0), comment: T(6, 1),
    open: T(7, 0), pills: [T(7, 1), T(7, 2), T(7, 3)],
    free: T(8, 0), on: T(8, 1), name: T(8, 1.5), sign: T(8, 2), bio: T(8, 3),
  };
  const markers = {
    rev1: { t: ev.rev1, sync: 'av' }, clip1: { t: ev.clip1, sync: 'av' }, rev2: { t: ev.rev2, sync: 'av' }, clip2: { t: ev.clip2, sync: 'av' },
    shut: { t: ev.shut, sync: 'av' }, open: { t: ev.open, sync: 'av' }, free: { t: ev.free, sync: 'av' },
    guess: T(1, 0), s2: ev.s2, s3: ev.s3, comment: ev.comment,
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, chords, chordAt, cards, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
