// THE SCORE — "Can your kids fix this sentence?" Reel (Teachora Studio, TS-0012 Winter Sentence Scramble).
// Concept: COZY COCOA UNSCRAMBLE — "can you beat the kids?" with magnetic word tiles. Hook: four real scrambled
// tiles from card A4 ("hot like cocoa. We") tumble onto a sentence strip beside a steaming mug + the question.
// Round 1 (Level A, 4 words): each tile lifts and arcs into its slot on a beat (magnetic click + rising guitar note),
// the capital W and the period glow, check stamp. Round 2 (Level B, "2x speed"): tiles hop on 8th notes,
// "My snowman is very big." Your turn: "A fox runs in the snow." drops in scrambled, a cocoa-mug timer melts its
// three marshmallows 3-2-1, the spoon clinks TIME! -> comment the sentence + save for Monday. Product (green, like
// the cover), end card (purple).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 104, offset: 0.2 }); // 1 beat = 0.577 s, 1 bar = 2.31 s
  const { T, BEAT } = clock;
  const DURATION = T(9, 1) + 0.2; // ~21.75 s
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', cocoa: '#7A4A2E',
  };
  const { chords, chordAt } = makeChords(clock, {
    Cmaj7: { notes: ['E4', 'G4', 'B4'], bass: 'C2' }, Am7: { notes: ['E4', 'G4', 'C5'], bass: 'A1' },
    Dm7: { notes: ['F4', 'A4', 'C5'], bass: 'D2' }, G7: { notes: ['F4', 'B4', 'D5'], bass: 'G1' },
    Em7: { notes: ['D4', 'G4', 'B4'], bass: 'E2' }, A7: { notes: ['C#4', 'G4', 'B4'], bass: 'A1' },
    Fmaj7: { notes: ['E4', 'A4', 'C5'], bass: 'F1' },
  }, [[0, 0, 4, 'Cmaj7'], [1, 0, 4, 'Am7'], [2, 0, 2, 'Dm7'], [2, 2, 2, 'G7'], [3, 0, 4, 'Em7'], [4, 0, 2, 'A7'], [4, 2, 2, 'Dm7'],
    [5, 0, 4, 'Fmaj7'], [6, 0, 2, 'Dm7'], [6, 2, 2, 'G7'], [7, 0, 4, 'Cmaj7'], [8, 0, 2, 'Fmaj7'], [8, 2, 4, 'Cmaj7']]);
  // Facts from the TS-0012 launch sheet: 20 sentences, Level A (4 words) + Level B (5-6 words), task cards + cut and
  // paste, 33 pages, K-1, answer key. Card A4 scramble on the cover: "hot like cocoa. We".
  // Sentences used: "We like hot cocoa." (A) · "My snowman is very big." (B) · "A fox runs in the snow." (B, your turn).
  // Paid ($4.50) -> NEW ON TPT.
  const R1 = { words: ['We', 'like', 'hot', 'cocoa.'], scr: [2, 1, 3, 0] }; // shown: hot like cocoa. We
  const R2 = { words: ['My', 'snowman', 'is', 'very', 'big.'], scr: [4, 1, 3, 0, 2] }; // shown: big. snowman very My is
  const R3 = { words: ['A', 'fox', 'runs', 'in', 'the', 'snow.'], scr: [5, 1, 4, 2, 0, 3] }; // shown: snow. fox the runs A in
  const hook = { drops: [T(0, 0), T(0, 0.5), T(0, 1), T(0, 1.5)], ask: T(0, 2), kids: T(0, 3) };
  const r1 = { hops: [T(1, 1), T(1, 2), T(1, 3), T(2, 0)], cap: T(2, 1), dot: T(2, 1.5), check: T(2, 2), level: T(2, 3) };
  const r2 = { title: T(3, 0), hops: Array.from({ length: 5 }, (_, k) => T(3, 1.5 + k * 0.5)), check: T(4, 1), level: T(4, 2) };
  const turn = {
    start: T(5, 0), drops: Array.from({ length: 6 }, (_, k) => T(5, 0.25 + k * 0.25)), ask: T(5, 1.75),
    melts: [T(5, 2.5), T(5, 3.5), T(6, 0.5)], time: T(6, 1.5), comment: T(6, 2), save: T(6, 2.5),
  };
  const ev = {
    product: T(7, 0), pills: [T(7, 1), T(7, 1.5), T(7, 2), T(7, 2.5)], stamp: T(7, 3), bio: T(8, 0),
    end: T(8, 2), endBio: T(8, 3),
  };
  const markers = {
    drop4: { t: hook.drops[3], sync: 'av' }, ask: { t: hook.ask, sync: 'av' },
    hop1: { t: r1.hops[0], sync: 'av' }, check1: { t: r1.check, sync: 'av' }, check2: { t: r2.check, sync: 'av' },
    time: { t: turn.time, sync: 'av' }, stamp: { t: ev.stamp, sync: 'av' }, end: { t: ev.end, sync: 'av' },
    kids: hook.kids, r2: r2.title, hop2: r2.hops[0], turn: turn.start, turnAsk: turn.ask, melt1: turn.melts[0], comment: turn.comment, save: turn.save, product: ev.product, bio: ev.bio,
  };
  const S = { hook: [0, T(1)], r1: [T(1), T(3)], r2: [T(3), T(5)], turn: [T(5), T(7)], product: [T(7), T(8, 2)], end: [T(8, 2), DURATION] };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, S, chords, chordAt, R1, R2, R3, hook, r1, r2, turn, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
