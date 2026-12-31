// THE FILM — Cozy cocoa unscramble (TS-0012 Winter Sentence Scramble).
// Hook (teal frosty window, snow): four scrambled tiles tumble onto a strip, "Can your kids FIX this sentence?".
// Round 1 (yellow gingham tablecloth): tiles arc from the messy row into the answer strip, one per beat; capital and
// period rings; check. Round 2 (blue knit zigzag): "2x SPEED!", tiles hop on 8ths. Your turn (navy night): tiles
// drop in, empty slots, cocoa-mug timer melts 3 marshmallows, spoon clinks TIME! -> comment + save for Monday.
// Product (green), end card (purple). Transitions: steam fog, cocoa pour + drain, row slide, polka dots, icing drip.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, C, T, hook, r1, r2, turn, BEAT, R1, R2, R3 } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, FAM = 'Baloo 2', CX = 540, TAU = Math.PI * 2;
  const IMG = {};
  const PASTEL = ['#F9D9DC', '#D5F0E8', '#DCE6F7', '#FFF0C2', '#E8DDF5', '#FFE1CC'];
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function box(ctx, x, y, w, h, r, fill, { lw = 7, sh = 10, stroke = C.ink } = {}) {
    if (sh) { ctx.fillStyle = C.ink; rr(ctx, x + sh, y + sh, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  const txt = (ctx, s, x, y, size, color, o = {}) => G.text(ctx, s, x, y, { size, fam: o.fam || FAM, weight: o.weight || 800, color, align: o.align || 'center', baseline: 'middle', boil: 0, alpha: o.alpha == null ? 1 : o.alpha });
  const hand = (ctx, s, x, y, size, color, alpha = 1) => txt(ctx, s, x, y, size, color, { fam: 'Caveat', weight: 700, alpha });
  const big = (ctx, s, x, y, size, color, d = 7) => { txt(ctx, s, x + d, y + d, size, C.ink); txt(ctx, s, x, y, size, color); };
  const at = (ctx, x, y, s, rot, fn, sy) => { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, sy == null ? s : sy); fn(); ctx.restore(); };
  const pop = (t, t0, d = 0.22, k = 1.8) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), k));
  const H1 = (i, s = 1) => U.hash(i * 7.31 + s * 13.7);
  const decay = (t, t0, k = 8) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
  const flash = (ctx, t, t0, a = 0.5, col = '255,255,255') => { const f = a * decay(t, t0, 14); if (f > 0.01) { ctx.fillStyle = `rgba(${col},${f})`; ctx.fillRect(-50, -50, W + 100, H + 100); } };
  const countPassed = (t, list) => list.filter((x) => t >= x).length;
  function pill(ctx, s, x, y, size, fill, col, { pad = 34, h = size * 1.45 } = {}) {
    const w = G.measure(ctx, s, size, FAM, 800) + pad * 2; box(ctx, x - w / 2, y - h / 2, w, h, h / 2, fill, { lw: 6, sh: 8 }); txt(ctx, s, x, y + size * 0.06, size, col);
  }
  // camera: gentle bossa sway + slow dolly-in per scene + hit punches
  function cam(ctx, t, t0, hits) {
    const p = 1 + 0.035 * clamp((t - t0) / 4) + hits.reduce((a, h) => a + 0.035 * decay(t, h, 9), 0);
    ctx.translate(CX, 960); ctx.rotate(0.006 * Math.sin(t / BEAT * Math.PI / 2)); ctx.scale(p, p); ctx.translate(-CX, -960);
  }

  // ---------- word tiles ----------
  function layout(ctx, words, size, cy, maxW = 880, gap = 20) {
    const pad = size * 0.42, h = size * 1.42, ws = words.map((w) => G.measure(ctx, w, size, FAM, 700) + pad * 2);
    const lines = [[]]; let cur = 0;
    ws.forEach((w, i) => { if (cur + w > maxW && lines[lines.length - 1].length) { lines.push([]); cur = 0; } lines[lines.length - 1].push(i); cur += w + gap; });
    const P = []; const lh = h + 26;
    lines.forEach((ln, li) => {
      const tot = ln.reduce((a, i) => a + ws[i], 0) + gap * (ln.length - 1); let x = CX - tot / 2;
      ln.forEach((i) => { P[i] = { x: x + ws[i] / 2, y: cy + (li - (lines.length - 1) / 2) * lh, w: ws[i], h }; x += ws[i] + gap; });
    });
    return P;
  }
  function tile(ctx, word, x, y, w, h, size, fill, rot = 0, s = 1) {
    at(ctx, x, y, s, rot, () => { box(ctx, -w / 2, -h / 2, w, h, 16, fill, { lw: 5, sh: 7 }); ctx.fillStyle = 'rgba(255,255,255,0.55)'; rr(ctx, -w / 2 + 10, -h / 2 + 7, w - 20, 7, 4); ctx.fill(); txt(ctx, word, 0, size * 0.05, size, C.ink, { weight: 700 }); });
  }
  function slots(ctx, P, ok = 0) {
    for (const p of P) {
      ctx.save(); ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = ok ? C.green : 'rgba(27,47,67,0.45)'; ctx.fillStyle = 'rgba(255,255,255,0.55)';
      rr(ctx, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 16); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
  function strip(ctx, P, col = C.cream, okT = 1e9, t = 0) {
    const xs = P.map((p) => p.x - p.w / 2), xe = P.map((p) => p.x + p.w / 2), ys = P.map((p) => p.y);
    const x0 = Math.min(...xs) - 30, x1 = Math.max(...xe) + 30, y0 = Math.min(...ys) - P[0].h / 2 - 26, y1 = Math.max(...ys) + P[0].h / 2 + 26;
    const ok = t >= okT;
    box(ctx, x0, y0, x1 - x0, y1 - y0, 26, col, { lw: ok ? 10 : 7, sh: 12, stroke: ok ? C.green : C.ink });
    return { x0, x1, y0, y1 };
  }
  // a word tile moves from the messy row (A) to its slot (B) along an arc, landing at tl
  function hopper(ctx, t, word, k, A, B, tl, d, size, arc = 180) {
    const u = clamp((t - (tl - d)) / d), e = ease.inOutCubic(u), rot0 = (H1(k, 5) - 0.5) * 0.24;
    const x = lerp(A.x, B.x, e), y = lerp(A.y, B.y, e) - Math.sin(Math.PI * u) * arc, sq = 0.12 * decay(t, tl, 14);
    at(ctx, x, y, 1 + 0.12 * Math.sin(Math.PI * u), lerp(rot0, 0, e), () => tile(ctx, word, 0, 0, A.w, A.h, size, PASTEL[k % 6]), 1 - sq);
  }
  function ring(ctx, p, t, t0, label, side = -1) {
    if (t < t0) return; const s = pop(t, t0, 0.25, 2.2);
    at(ctx, p.x, p.y, s, 0, () => { ctx.lineWidth = 9; ctx.strokeStyle = C.coral; ctx.beginPath(); ctx.ellipse(0, 0, p.w / 2 + 26, p.h / 2 + 24, 0, 0, TAU); ctx.stroke(); });
    at(ctx, p.x + side * 40, p.y - p.h / 2 - 70, s, side * 0.06, () => pill(ctx, label, 0, 0, 40, C.coral, '#FFFFFF', { pad: 20 }));
  }
  function checkBadge(ctx, x, y, t, t0) {
    if (t < t0) return;
    at(ctx, x, y, lerp(2.2, 1, ease.outCubic(clamp((t - t0) / 0.14))), -0.12, () => {
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(8, 8, 78, 0, TAU); ctx.fill(); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(0, 0, 78, 0, TAU); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-34, 2); ctx.lineTo(-8, 28); ctx.lineTo(38, -24); ctx.stroke();
    });
  }

  // ---------- pictures (drawn) ----------
  function mug(ctx, x, y, s, t, { marsh = 3, melt = [], steam = true, label = '', col = C.coral } = {}) {
    at(ctx, x, y, s, 0, () => {
      if (steam) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let k = -1; k <= 1; k++) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const yy = -130 - i * 9, xx = k * 38 + Math.sin(i * 0.7 - t * 5 + k) * 10; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3 + k); ctx.stroke(); ctx.globalAlpha = 1; } }
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
      ctx.beginPath(); ctx.arc(98, 0, 42, -1.2, 1.2); ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      box(ctx, -100, -110, 200, 200, 30, col, { lw: 7, sh: 10 });
      ctx.fillStyle = C.cocoa; ctx.beginPath(); ctx.ellipse(0, -110, 100, 22, 0, 0, TAU); ctx.fill(); ctx.stroke();
      for (let k = 0; k < marsh; k++) {
        const mt = melt[k], m = mt == null || t < mt ? 1 : Math.max(0, 1 - (t - mt) / 0.25);
        if (m <= 0) { if (mt != null && t - mt < 0.5) { const r = (t - mt) * 120; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(-50 + k * 50, -110, r, r * 0.25, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = C.ink; } continue; }
        at(ctx, -50 + k * 50, -122 + (1 - m) * 12, 1, (k - 1) * 0.3, () => { ctx.fillStyle = '#FFFFFF'; rr(ctx, -20, -20 * m, 40, 32 * m, 9); ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); });
      }
      if (label) txt(ctx, label, 0, 5, 120, '#FFFFFF');
    });
  }
  function snowman(ctx, x, y, s) {
    at(ctx, x, y, s, 0, () => {
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 60, 80, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -55, 56, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.coral; rr(ctx, -62, -12, 124, 26, 10); ctx.fill(); ctx.stroke(); rr(ctx, 22, -4, 26, 62, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink; rr(ctx, -44, -140, 88, 70, 8); ctx.fill(); rr(ctx, -66, -82, 132, 16, 6); ctx.fill();
      for (const dx of [-20, 20]) { ctx.beginPath(); ctx.arc(dx, -62, 7, 0, TAU); ctx.fill(); }
      for (const dy of [40, 80]) { ctx.beginPath(); ctx.arc(0, dy, 7, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#F28C28'; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(48, -40); ctx.lineTo(0, -36); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    });
  }
  function fox(ctx, x, y, s) {
    at(ctx, x, y, s, 0, () => {
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; const O = '#F28C28';
      for (const d of [-1, 1]) { ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(d * 30, -60); ctx.lineTo(d * 95, -130); ctx.lineTo(d * 100, -30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(d * 60, -75); ctx.lineTo(d * 90, -112); ctx.lineTo(d * 92, -60); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(-120, -50); ctx.quadraticCurveTo(0, -95, 120, -50); ctx.lineTo(0, 95); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-118, -44); ctx.quadraticCurveTo(-45, 0, 0, 95); ctx.quadraticCurveTo(45, 0, 118, -44); ctx.quadraticCurveTo(60, 30, 0, 40); ctx.quadraticCurveTo(-60, 30, -118, -44); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = C.ink; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 42, -28, 10, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(0, 82, 16, 12, 0, 0, TAU); ctx.fill();
    });
  }
  // ---------- backgrounds ----------
  function snow(ctx, t, n, seed, a = 0.85) {
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    for (let i = 0; i < n; i++) { const r = 4 + 7 * H1(i, seed + 3), x = (H1(i, seed) * W + 30 * Math.sin(t * 1.3 + i)) % W, y = ((H1(i, seed + 1) * H + t * (70 + 90 * H1(i, seed + 2))) % (H + 40)) - 20; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  }
  function frostWindow(ctx, t) {
    ctx.fillStyle = C.teal; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(W / 2 - 9, -50, 18, H + 100); ctx.fillRect(-50, H * 0.46, W + 100, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    for (const [cx, cy] of [[0, 0], [W, 0], [0, H], [W, H]]) for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx + (H1(i, cx + cy) - 0.5) * 300, cy + (H1(i, cx + 2 * cy + 1) - 0.5) * 300, 60 + 70 * H1(i, 9 + cx), 0, TAU); ctx.fill(); }
    snow(ctx, t, 40, 11, 0.7);
  }
  function gingham(ctx, col) {
    ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let x = -40; x < W + 80; x += 120) ctx.fillRect(x, -50, 60, H + 100);
    for (let y = -40; y < H + 80; y += 120) ctx.fillRect(-50, y, W + 100, 60);
  }
  function knit(ctx, col, t) {
    ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 14; const off = (t * 40) % 90;
    for (let y = -90; y < H + 90; y += 90) { ctx.beginPath(); for (let x = -60, i = 0; x < W + 60; x += 45, i++) { const yy = y + off + (i % 2 ? 26 : 0); i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
  }
  function dots(ctx, col, dot) {
    ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.fillStyle = dot;
    for (let y = 20; y < H; y += 48) for (let x = 20; x < W; x += 48) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill(); }
  }

  // ---------- scene 1: hook ----------
  const HOOK_ORDER = R1.scr.map((i) => R1.words[i]); // hot like cocoa. We
  function hookScene(ctx, t) {
    frostWindow(ctx, t);
    ctx.save(); cam(ctx, t, 0, [hook.drops[3], hook.ask]);
    if (t >= hook.ask) at(ctx, CX, 350, pop(t, hook.ask, 0.25), -0.03, () => { big(ctx, 'Can your kids', 0, 0, 96, '#FFFFFF'); });
    if (t >= hook.ask) at(ctx, CX, 480, pop(t, hook.ask + 0.06, 0.25, 2.4), 0.02, () => pill(ctx, 'FIX this sentence?', 0, 0, 82, C.sun, C.ink, { pad: 40 }));
    const P = layout(ctx, HOOK_ORDER, 74, 820);
    strip(ctx, P, 'rgba(255,246,231,0.95)');
    HOOK_ORDER.forEach((w, k) => {
      const tl = hook.drops[k], t0 = tl - 0.32; if (t < t0) return; const p = P[k], rot = (H1(k, 2) - 0.5) * 0.3;
      let y = p.y, r = rot, sq = 0;
      if (t < tl) { const u = (t - t0) / 0.32; y = lerp(-150, p.y, u * u); r = rot + (1 - u) * 2.5 * (k % 2 ? 1 : -1); } else sq = 0.16 * decay(t, tl, 13);
      at(ctx, p.x, y, 1, r, () => tile(ctx, w, 0, 0, p.w, p.h, 74, PASTEL[R1.scr[k] % 6]), 1 - sq);
    });
    mug(ctx, 760, 1230, 1, t, { col: C.coral });
    if (t >= hook.kids) { const a = clamp((t - hook.kids) / 0.15); hand(ctx, 'pause and try it!', 330, 1200, 76, '#FFFFFF', a); }
    ctx.restore();
    flash(ctx, t, hook.ask, 0.5);
    flash(ctx, t, hook.drops[3], 0.4);
  }

  // ---------- a "build it" round ----------
  function roundScene(ctx, t, R, o) {
    o.bg(ctx, t);
    ctx.save(); cam(ctx, t, o.t0, [o.check]);
    at(ctx, CX, 285, pop(t, o.title, 0.25), -0.02, () => pill(ctx, o.titleText, 0, 0, 70, o.titleFill, o.titleCol));
    o.pic(ctx, CX, 495, 0.95 + 0.04 * Math.sin(t * 3));
    const order = R.scr.map((i) => R.words[i]), A = layout(ctx, order, o.size, 780), B = layout(ctx, R.words, o.size, 1110);
    strip(ctx, B, C.cream, o.check, t); slots(ctx, B, t >= o.check);
    const hopsDone = countPassed(t, o.hops);
    // messy row: words not yet lifted
    R.scr.forEach((wi, j) => { const tl = o.hops[wi], d = o.d; if (t >= tl - d) return; const p = A[j]; tile(ctx, R.words[wi], p.x, p.y + 4 * Math.sin(t * 4 + j), p.w, p.h, o.size, PASTEL[wi % 6], (H1(wi, 5) - 0.5) * 0.24); });
    R.words.forEach((w, wi) => { const tl = o.hops[wi]; if (t < tl - o.d) return; const j = R.scr.indexOf(wi); if (t >= tl) { const sq = 0.12 * decay(t, tl, 14); at(ctx, B[wi].x, B[wi].y, 1, 0, () => tile(ctx, w, 0, 0, B[wi].w, B[wi].h, o.size, PASTEL[wi % 6]), 1 - sq); } else hopper(ctx, t, w, wi, A[j], B[wi], tl, o.d, o.size, o.arc); });
    if (o.cap) { ring(ctx, B[0], t, o.cap, 'capital letter', -1); ring(ctx, B[B.length - 1], t, o.dot, 'period', 1); }
    checkBadge(ctx, 860, 470, t, o.check);
    if (t >= o.level) at(ctx, CX, 1360, pop(t, o.level, 0.22), 0, () => pill(ctx, o.levelText, 0, 0, 50, '#FFFFFF', C.ink, { pad: 26 }));
    if (hopsDone === 0 && o.hint) hand(ctx, o.hint, CX, 968, 60, o.hintCol, clamp((t - o.t0 - 0.1) / 0.2));
    ctx.restore();
    flash(ctx, t, o.check, 0.45, '255,255,255');
    if (o.flashFirst) flash(ctx, t, o.hops[0], 0.3, '255,255,255');
  }
  const R1O = { bg: (ctx) => gingham(ctx, C.sun), t0: T(1), title: T(1) - 0.05, titleText: 'Build the sentence!', titleFill: C.teal, titleCol: '#FFFFFF', pic: (ctx, x, y, s) => mug(ctx, x, y + 40, s * 0.85, 0, { col: C.blue, steam: true }), size: 74, hops: r1.hops, d: 0.42, arc: 200, check: r1.check, cap: r1.cap, dot: r1.dot, level: r1.level, levelText: 'Level A: 4 words', hint: '', hintCol: C.ink, flashFirst: true };
  const R2O = { bg: (ctx, t) => knit(ctx, C.blue, t), t0: T(3), title: r2.title, titleText: '2x SPEED!', titleFill: C.coral, titleCol: '#FFFFFF', pic: (ctx, x, y, s) => snowman(ctx, x, y + 10, s * 0.95), size: 66, hops: r2.hops, d: 0.26, arc: 150, check: r2.check, level: r2.level, levelText: 'Level B: 5-6 words', hint: '', hintCol: '#FFFFFF' };
  const round1 = (ctx, t) => roundScene(ctx, t, R1, { ...R1O, bg: (c) => gingham(c, C.sun), pic: (c, x, y, s) => mug(c, x, y + 40, s * 0.85, t, { col: C.blue }) });
  const round2 = (ctx, t) => roundScene(ctx, t, R2, R2O);

  // ---------- scene 4: your turn (navy night) ----------
  function turnScene(ctx, t) {
    ctx.fillStyle = C.ink; ctx.fillRect(-200, -200, W + 400, H + 400);
    const frozen = t >= turn.time;
    snow(ctx, frozen ? turn.time : t, 46, 23, 0.55);
    ctx.save(); cam(ctx, t, T(5), [turn.time]);
    at(ctx, CX, 285, pop(t, turn.start, 0.25), -0.03, () => pill(ctx, 'YOUR TURN!', 0, 0, 80, C.sun, C.ink));
    fox(ctx, CX, 490, 0.9 + 0.03 * Math.sin(t * 3));
    const order = R3.scr.map((i) => R3.words[i]), A = layout(ctx, order, 64, 760), B = layout(ctx, R3.words, 64, 1040);
    strip(ctx, B, C.cream); slots(ctx, B);
    order.forEach((w, j) => {
      const tl = turn.drops[j], t0 = tl - 0.26; if (t < t0) return; const p = A[j], rot = (H1(j, 8) - 0.5) * 0.28;
      const y = t < tl ? lerp(-120, p.y, ((t - t0) / 0.26) ** 2) : p.y + (frozen ? 0 : 3 * Math.sin(t * 4 + j)), sq = 0.15 * decay(t, tl, 13);
      at(ctx, p.x, y, 1, rot, () => tile(ctx, w, 0, 0, p.w, p.h, 64, PASTEL[R3.scr[j] % 6]), 1 - sq);
    });
    // cocoa-mug timer
    if (t >= turn.ask) {
      const n = countPassed(t, turn.melts), label = frozen ? '' : n ? String(3 - n + 1 > 0 ? 3 - n + 1 : '') : '3';
      const lab = frozen ? '!' : ['3', '2', '1', ''][n] || '';
      at(ctx, 300, 1310, pop(t, turn.ask, 0.25), 0, () => mug(ctx, 0, 0, 0.82, t, { marsh: 3, melt: turn.melts, col: C.coral, label: lab, steam: !frozen }));
      void label;
      if (t < turn.time) at(ctx, 690, 1250, pop(t, turn.ask, 0.22), 0.03, () => { big(ctx, 'Can you', 0, -45, 70, '#FFFFFF', 5); big(ctx, 'fix it?', 0, 40, 70, C.sun, 5); });
      // spoon swings in and clinks the mug on TIME
      const sw = t < turn.time ? clamp((t - (turn.time - 0.3)) / 0.3) : 1 - 0.3 * (1 - decay(t, turn.time, 6));
      if (t >= turn.time - 0.3) at(ctx, 505, 1255, 1, lerp(-1.3, 0, ease.inCubic(sw)) - 0.25 * Math.sin((t - turn.time) * 30) * decay(t, turn.time, 8) * (t >= turn.time ? 1 : 0), () => { ctx.strokeStyle = C.ink; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(-40, 40); ctx.stroke(); ctx.strokeStyle = '#C9D3DD'; ctx.lineWidth = 10; ctx.stroke(); ctx.fillStyle = '#C9D3DD'; ctx.beginPath(); ctx.ellipse(-44, 64, 22, 32, 0.2, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); });
    }
    if (frozen) {
      ctx.fillStyle = 'rgba(220,240,255,0.10)'; ctx.fillRect(-50, -50, W + 100, H + 100);
      if (t < turn.comment) at(ctx, 690, 1250, pop(t, turn.time, 0.2, 2.6), 0.1, () => pill(ctx, 'TIME!', 0, 0, 80, C.coral, '#FFFFFF'));
    }
    if (t >= turn.comment) at(ctx, 700, 1285, pop(t, turn.comment, 0.22), 0.04, () => { hand(ctx, 'comment', 0, -50, 78, '#FFFFFF'); hand(ctx, 'the sentence!', 0, 25, 78, C.sun); });
    if (t >= turn.save) at(ctx, CX, 1455, pop(t, turn.save, 0.25), -0.02, () => pill(ctx, 'save this for Monday!', 0, 0, 46, '#FFFFFF', C.ink, { pad: 26 }));
    ctx.restore();
    flash(ctx, t, turn.time, 0.6, '220,240,255');
  }

  // ---------- scene 5: product (green) ----------
  function productScene(ctx, t) {
    dots(ctx, C.green, 'rgba(255,255,255,0.13)');
    snow(ctx, t, 18, 31, 0.5);
    const u = ease.outBack(clamp((t - ev.product) / 0.4), 1.4), y = lerp(1500, 680, u);
    at(ctx, CX, y, 1, 0.025 - 0.012 * Math.sin(t * 2), () => { ctx.fillStyle = C.ink; ctx.fillRect(-350, -350, 720, 720); ctx.drawImage(IMG.cover, -360, -360, 720, 720); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.strokeRect(-360, -360, 720, 720); });
    const P = [['20 sentences', 300, 1145, C.sun], ['2 levels', 760, 1145, C.sun], ['task cards', 300, 1255, '#FFFFFF'], ['cut & paste', 760, 1255, '#FFFFFF']];
    P.forEach(([s, x, yy, f], k) => at(ctx, x, yy, pop(t, ev.pills[k], 0.22), 0, () => pill(ctx, s, 0, 0, 44, f, C.ink, { pad: 24 })));
    if (t >= ev.stamp) at(ctx, 760, 960, lerp(2.4, 1, ease.outCubic(clamp((t - ev.stamp) / 0.12))), -0.14, () => pill(ctx, 'NEW ON TPT', 0, 0, 64, C.coral, '#FFFFFF', { pad: 30 }));
    if (t >= ev.bio) hand(ctx, 'tap the link in bio', CX, 1395, 80, '#FFFFFF', clamp((t - ev.bio) / 0.15));
    flash(ctx, t, ev.stamp, 0.45);
  }

  // ---------- scene 6: end card (purple) ----------
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.5);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function letterBlock(ctx, x, y, s, ch, fill, rot) { at(ctx, x, y, 1, rot, () => { box(ctx, -s / 2, -s / 2, s, s, s * 0.16, fill, { lw: 7, sh: 10 }); txt(ctx, ch, 0, s * 0.06, s * 0.66, '#FFFFFF'); }); }
  function endScene(ctx, t) {
    ctx.fillStyle = C.purple; ctx.fillRect(-100, -100, W + 200, H + 200);
    snow(ctx, t, 30, 51, 0.5);
    at(ctx, CX, 720, 1 + 0.3 * decay(t, ev.end, 9), 0, () => {
      const fs = 70, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 100 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -70, inner + 90, 140, 70, '#FFFFFF', { lw: 7, sh: 10, stroke: C.ink }); sun(ctx, x0 + 36, 0, 36, t);
      txt(ctx, 'TEACHORA', x0 + 100, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 100 + a, 5, fs, C.coral, { align: 'left' });
    });
    at(ctx, CX, 930, pop(t, ev.end + 0.15), 0, () => { txt(ctx, 'Winter Sentence Scramble', 0, 0, 56, '#FFFFFF'); big(ctx, 'NEW ON TPT', 0, 95, 82, C.sun, 6); });
    [['A', C.coral, 380], ['b', C.blue, 540], ['.', C.teal, 700]].forEach(([ch, f, x], k) => letterBlock(ctx, x, 1330 + 10 * Math.sin(t * 4 + k), 120, ch, f, (k - 1) * 0.1));
    if (t >= ev.endBio) hand(ctx, 'tap the link in bio', CX, 1160, 84, '#FFFFFF', clamp((t - ev.endBio) / 0.15));
    flash(ctx, t, ev.end, 0.7, '255,246,231');
  }

  // ---------- transitions ----------
  // 1. steam fog: white puffs swell over A, then thin out to reveal B
  function fog(ctx, t, t0, t1, A, B) {
    const mid = (t0 + t1) / 2, on = t < mid, u = on ? ease.inCubic(clamp((t - t0) / (mid - t0))) : 1 - ease.outCubic(clamp((t - mid) / (t1 - mid)));
    (on ? A : B)(ctx, t);
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    for (let i = 0; i < 26; i++) { const x = H1(i, 71) * W, y = H1(i, 72) * H, r = u * (260 + 220 * H1(i, 73)); if (r > 1) { ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 30, y - (t - t0) * 120, r, 0, TAU); ctx.fill(); } }
  }
  // 2. cocoa pour: cocoa rises with a wavy surface over A, then drains down revealing B from the top
  function pour(ctx, t, t0, t1, A, B) {
    const mid = (t0 + t1) / 2, rising = t < mid;
    const lvl = rising ? lerp(H + 80, -80, ease.inCubic(clamp((t - t0) / (mid - t0)))) : lerp(-80, H + 80, ease.outCubic(clamp((t - mid) / (t1 - mid))));
    (rising ? A : B)(ctx, t);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-50, H + 100);
    for (let x = -50; x <= W + 50; x += 30) ctx.lineTo(x, lvl + Math.sin(x / 90 + t * 12) * 26);
    ctx.lineTo(W + 50, H + 100); ctx.closePath(); ctx.fillStyle = C.cocoa; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  // 3. row slide: B arrives in 8 horizontal bands sliding alternately from left and right
  function rows(ctx, t, t0, t1, A, B) {
    A(ctx, t); const n = 8, bh = H / n;
    for (let i = 0; i < n; i++) { const u = ease.outCubic(clamp((t - t0 - i * 0.02) / (t1 - t0 - 0.14))), off = (1 - u) * (W + 40) * (i % 2 ? 1 : -1); if (u <= 0) continue; ctx.save(); ctx.beginPath(); ctx.rect(off, i * bh - 1, W, bh + 2); ctx.clip(); ctx.translate(off, 0); B(ctx, t); ctx.restore(); }
  }
  // 4. polka dots: a grid of growing circles reveals B
  function polka(ctx, t, t0, t1, A, B) {
    A(ctx, t); const u = clamp((t - t0) / (t1 - t0)), step = 140;
    ctx.save(); ctx.beginPath();
    for (let y = 0; y <= H + step; y += step) for (let x = ((y / step) % 2) * step / 2; x <= W + step; x += step) { const d = Math.hypot(x - CX, y - 960) / 1100, k = clamp((u - d * 0.5) / 0.5); if (k > 0) { ctx.moveTo(x + k * step, y); ctx.arc(x, y, k * step, 0, TAU); } }
    ctx.clip(); B(ctx, t); ctx.restore();
  }
  // 5. icing drip: B pours down from the top with a drippy edge
  function drip(ctx, t, t0, t1, A, B) {
    A(ctx, t); const u = ease.inOutCubic(clamp((t - t0) / (t1 - t0))), base = lerp(-300, H + 300, u);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(W + 50, -50);
    for (let i = 10; i >= 0; i--) { const x = (i / 10) * W, dl = 60 + 180 * H1(i, 91); ctx.lineTo(x + 40, base); ctx.quadraticCurveTo(x + 20, base + dl, x, base + dl * 0.8); ctx.quadraticCurveTo(x - 20, base + dl, x - 40, base); }
    ctx.lineTo(-50, base); ctx.closePath(); ctx.clip(); B(ctx, t); ctx.restore();
  }

  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); IMG.cover = await Studio.loadImage('assets/cover.png'); },
    draw(ctx, t) {
      const w1 = [T(1) - 0.5, T(1) + 0.15], w2 = [T(3) - 0.45, T(3) + 0.2], w3 = [T(5) - 0.35, T(5) + 0.05], w4 = [T(7) - 0.35, T(7)], w5 = [ev.end - 0.35, ev.end];
      if (t < w1[0]) return hookScene(ctx, t);
      if (t < w1[1]) return fog(ctx, t, w1[0], w1[1], hookScene, round1);
      if (t < w2[0]) return round1(ctx, t);
      if (t < w2[1]) return pour(ctx, t, w2[0], w2[1], round1, round2);
      if (t < w3[0]) return round2(ctx, t);
      if (t < w3[1]) return rows(ctx, t, w3[0], w3[1], round2, turnScene);
      if (t < w4[0]) return turnScene(ctx, t);
      if (t < w4[1]) return polka(ctx, t, w4[0], w4[1], turnScene, productScene);
      if (t < w5[0]) return productScene(ctx, t);
      if (t < w5[1]) return drip(ctx, t, w5[0], w5[1], productScene, endScene);
      return endScene(ctx, t);
    },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.4,
  });
})();
