// THE SCORE — "Can your kinders open these LOVE LETTERS?" Reel (Teachora Studio, TS-0013 Valentine's Day Math Centers K).
// Concept: VALENTINE MAILBOX MYSTERY — love letters fly out of a classroom mailbox; each one opens to a REAL card of the
// "Love Letter Addition" center (cards #1, #4, #5 as printed on the listing cover). Hook: a red mailbox slams down on the
// kick, its flag springs up with the question and three envelopes shoot out. Round 1: envelope #1 opens, card 2 + 1 slides
// out, the letters on the card light up one per beat (a music-box note each, 1-2-3) and a clothespin bites "3". Round 2
// "COUNT ON!": card 2 + 2, a big "2" sits on the first group, hops onto the next two letters (3, 4), clip bites "4".
// Your turn: card 5 + 3 (choices 7, 8, 9), three candy hearts pop 3-2-1, a wax seal stamps TIME! -> "comment your answer"
// + "tag a teacher friend". Product (coral, like the cover), end card (cream).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 124, offset: 0.15 }); // 1 beat = 0.484 s, 1 bar = 1.935 s
  const { T, BEAT } = clock;
  const DURATION = T(10, 1) + 0.25; // ~20.2 s
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', pink: '#F9D9DC', env: '#FBE3E8', heart: '#E8384F',
  };
  // Bb major synth-pop loop
  const { chords, chordAt } = makeChords(clock, {
    Bb: { notes: ['D4', 'F4', 'Bb4'], bass: 'Bb1' }, Gm: { notes: ['D4', 'G4', 'Bb4'], bass: 'G1' },
    Eb: { notes: ['Eb4', 'G4', 'Bb4'], bass: 'Eb2' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' },
    Cm: { notes: ['Eb4', 'G4', 'C5'], bass: 'C2' },
  }, [[0, 0, 4, 'Bb'], [1, 0, 4, 'Gm'], [2, 0, 4, 'Eb'], [3, 0, 4, 'F'], [4, 0, 4, 'Bb'], [5, 0, 4, 'Gm'],
    [6, 0, 4, 'Cm'], [7, 0, 4, 'F'], [8, 0, 4, 'Eb'], [9, 0, 2, 'F'], [9, 2, 6, 'Bb']]);
  // Facts from the TS-0013 launch sheet + cover: 8 centers x 12 task cards (96 cards), color + B&W, recording sheets,
  // answer keys, 66 pages, Kindergarten, paid $6.00 -> NEW ON TPT. "Love Letter Addition" (within 10) cards from the
  // cover: #1 2+1 (2,3,4) · #4 2+2 (4,5,3) · #5 5+3 (7,8,9).
  const CARD1 = { n: 1, a: 2, b: 1, ch: [2, 3, 4], ans: 3 };
  const CARD4 = { n: 4, a: 2, b: 2, ch: [4, 5, 3], ans: 4 };
  const CARD5 = { n: 5, a: 5, b: 3, ch: [7, 8, 9], ans: 8 };
  const hook = { slam: T(0, 0), ask: T(0, 1), shots: [T(0, 2), T(0, 2.5), T(0, 3)], pause: T(1, 0), beat: T(1, 2) };
  const r1 = { open: T(2, 0), card: T(2, 0.5), counts: [T(2, 1.5), T(2, 2.5), T(2, 3.5)], clip: T(3, 0.5), check: T(3, 1.5) };
  const r2 = { open: T(4, 0), card: T(4, 0.25), label: T(4, 0.75), big: T(4, 1.25), hops: [T(4, 2.25), T(4, 3.25)], clip: T(5, 0.25), check: T(5, 1.25) };
  const turn = {
    start: T(6, 0), card: T(6, 0.25), ask: T(6, 1), hearts: [T(6, 2), T(6, 3), T(7, 0)], time: T(7, 1),
    comment: T(7, 2), tag: T(7, 3),
  };
  const ev = {
    product: T(8, 0), pills: [T(8, 1), T(8, 1.5), T(8, 2), T(8, 2.5)], stamp: T(8, 3), bio: T(9, 0.5),
    end: T(9, 2), endBio: T(9, 3),
  };
  const markers = {
    ask: { t: hook.ask, sync: 'av' }, shot3: { t: hook.shots[2], sync: 'av' },
    open1: { t: r1.open, sync: 'av' }, clip1: { t: r1.clip, sync: 'av' }, clip2: { t: r2.clip, sync: 'av' },
    time: { t: turn.time, sync: 'av' }, stamp: { t: ev.stamp, sync: 'av' }, end: { t: ev.end, sync: 'av' },
    slam: hook.slam, pause: hook.pause, count1: r1.counts[0], r2: r2.open, big: r2.big, turn: turn.start, turnAsk: turn.ask, comment: turn.comment, tag: turn.tag, product: ev.product, bio: ev.bio,
  };
  const S = { hook: [0, T(2)], r1: [T(2), T(4)], r2: [T(4), T(6)], turn: [T(6), T(8)], product: [T(8), T(9, 2)], end: [T(9, 2), DURATION] };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, S, chords, chordAt, CARD1, CARD4, CARD5, hook, r1, r2, turn, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
