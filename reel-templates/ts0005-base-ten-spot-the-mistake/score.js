// THE SCORE — Base Ten "Spot the Mistake" Reel (Teachora Studio). Concept: a math detective checks two clipped cards.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 92, offset: 0 }); // 1 bar = 2.61 s
  const { T, BEAT } = clock;
  const DURATION = T(8) + 0.9;
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', wood: '#F2D9B2',
  };
  const { chords, chordAt } = makeChords(clock, {
    Em: { notes: ['E3', 'G3', 'B3'], bass: 'E1' }, C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, B: { notes: ['D#3', 'F#3', 'B3'], bass: 'B1' },
    G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' }, D: { notes: ['D3', 'F#3', 'A3'], bass: 'D2' },
  }, [[0, 0, 4, 'Em'], [1, 0, 4, 'B'], [2, 0, 4, 'Am'], [3, 0, 4, 'G'], [4, 0, 4, 'Em'], [5, 0, 4, 'B'], [6, 0, 4, 'C'], [7, 0, 4, 'G'], [8, 0, 4, 'G']]);
  // the two real cards (launch sheet / listing images): A6 and A5
  const cards = {
    one: { code: 'A6', tens: 1, ones: 9, choices: [19, 91, 10], wrong: 1, right: 0, col: '#F9C6C8', head: '#FDE9EA' },
    two: { code: 'A5', tens: 1, ones: 4, choices: [41, 5, 14], wrong: 1, right: 2, col: '#B5DFDA', head: '#DFF1EE' },
  };
  const ev = {
    title2: T(0, 1), clip1: T(0, 2),
    ticks: [T(1, 0), T(1, 1), T(1, 2)],
    buzz: T(2, 0), ten: T(2, 2), one: T(2, 3), fix: T(3, 0), check: T(3, 2),
    case2: T(4, 0), clip2: T(4, 2), ask: T(5, 0), comment: T(5, 2),
    product: T(6, 0), pills: [T(6, 1), T(6, 2), T(6, 3)],
    stamp: T(7, 0), on: T(7, 1), name: T(7, 1.5), sign: T(7, 2), bio: T(7, 3),
  };
  const markers = {
    clip1: { t: ev.clip1, sync: 'av' }, buzz: { t: ev.buzz, sync: 'av' }, fix: { t: ev.fix, sync: 'av' },
    clip2: { t: ev.clip2, sync: 'av' }, product: { t: ev.product, sync: 'av' }, stamp: { t: ev.stamp, sync: 'av' },
    pause: T(1, 0), case2: ev.case2, comment: ev.comment,
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, chords, chordAt, cards, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
