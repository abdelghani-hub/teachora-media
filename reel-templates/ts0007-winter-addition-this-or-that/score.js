// THE SCORE — Winter Addition "This or That?" Reel (Teachora Studio).
// Concept: a real card hangs on a snowy clothesline with two mittens = two answers. Pause & pick;
// a snowball knocks the wrong mitten off, a clothespin clips the right one. Round 3 stays open for the comments.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 90, offset: 0 }); // 1 beat = 0.667 s, 1 bar = 2.667 s
  const { T, BEAT } = clock;
  const DURATION = T(8) + 0.4;
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', wood: '#F2D9B2', ice: '#D7E9F7',
  };
  const { chords, chordAt } = makeChords(clock, {
    Cmaj7: { notes: ['E3', 'G3', 'B3', 'C4'], bass: 'C2' }, Am7: { notes: ['E3', 'G3', 'C4'], bass: 'A1' },
    Fmaj7: { notes: ['E3', 'A3', 'C4'], bass: 'F1' }, G6: { notes: ['D3', 'G3', 'B3', 'E4'], bass: 'G1' },
    Em7: { notes: ['D3', 'G3', 'B3'], bass: 'E2' },
  }, [[0, 0, 4, 'Fmaj7'], [1, 0, 4, 'G6'], [2, 0, 2, 'Cmaj7'], [2, 2, 2, 'Am7'], [3, 0, 4, 'Fmaj7'], [4, 0, 2, 'Cmaj7'], [4, 2, 2, 'Am7'],
    [5, 0, 4, 'Fmaj7'], [6, 0, 2, 'Em7'], [6, 2, 2, 'Am7'], [7, 0, 2, 'Fmaj7'], [7, 2, 2, 'G6'], [8, 0, 4, 'Cmaj7']]);
  // real cards from the product PDF (p.6 A8, p.6 B2, p.7 B4): picture, groups, the card's 3 choices, the two mittens
  const cards = {
    cocoa: { code: '★A8', lv: 'A', pic: 'cocoa', a: 2, b: 3, choices: [4, 6, 5], left: 5, right: 6, ans: 5 },
    penguin: { code: '★B2', lv: 'B', pic: 'penguin', a: 3, b: 3, choices: [6, 7, 3], left: 7, right: 6, ans: 6 },
    gloves: { code: '★B4', lv: 'B', pic: 'gloves', a: 4, b: 3, choices: [8, 4, 7], left: 7, right: 8, ans: 7 },
  };
  const ev = {
    ask1: T(0, 1), tick1: [T(1, 0), T(1, 1), T(1, 2)], throw1: T(1, 3), hit1: T(2, 0), clip1: T(2, 2),
    s2: T(3, 0), ask2: T(3, 0.5), tick2: [T(3, 2), T(3, 3)], hit2: T(4, 0), clip2: T(4, 2),
    s3: T(5, 0), ask3: T(5, 0.5), freeze: T(5, 2), comment: T(5, 3),
    open: T(6, 0), pills: [T(6, 1), T(6, 2), T(6, 3)],
    free: T(7, 0), on: T(7, 1), name: T(7, 1.5), sign: T(7, 2), bio: T(7, 3),
  };
  const markers = {
    hit1: { t: ev.hit1, sync: 'av' }, clip1: { t: ev.clip1, sync: 'av' }, hit2: { t: ev.hit2, sync: 'av' }, clip2: { t: ev.clip2, sync: 'av' },
    freeze: { t: ev.freeze, sync: 'av' }, open: { t: ev.open, sync: 'av' }, free: { t: ev.free, sync: 'av' },
    ask1: ev.ask1, pick: T(1, 0), s2: ev.s2, s3: ev.s3, comment: ev.comment, end: T(7, 3),
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, chords, chordAt, cards, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
