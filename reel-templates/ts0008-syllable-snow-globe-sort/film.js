// THE FILM — Winter Syllables "Clap it & Sort it". A real card flips over, we clap the syllables,
// the picture is tossed into the snow globe with that many claps. Then your turn, the product, the end card.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, C, T, items, BEAT } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, FAM = 'Baloo 2', CX = 500, TAU = Math.PI * 2;
  const IMG = {};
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
  const ALLCLAPS = items.flatMap((it) => it.claps);
  // ---------- backgrounds ----------
  function bg(ctx, col, t, { dots = 'rgba(255,255,255,0.10)', flake = 'rgba(255,255,255,0.75)', n = 40 } = {}) {
    ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.fillStyle = dots; for (let y = 30; y < H; y += 60) for (let x = 30; x < W; x += 60) { ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = flake;
    for (let i = 0; i < n; i++) {
      const r = 4 + H1(i, 2) * 9, sp = 50 + r * 10, x = H1(i, 1) * (W + 100) - 50 + Math.sin(t * 1.1 + i) * 24;
      const y = ((H1(i, 3) * (H + 100) + t * sp) % (H + 100)) - 50;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  }
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.5);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function strip(ctx, s, x, y, size, fill, color, t, t0, { rot = -0.03, fam = FAM, slam = false } = {}) {
    if (t < t0) return;
    const w = G.measure(ctx, s, size, fam, fam === FAM ? 800 : 700) + size * 0.9, h = size * 1.35;
    const u = slam ? lerp(2.4, 1, ease.outCubic(clamp((t - t0) / 0.22))) + 0.08 * decay(t, t0 + 0.22, 9) : ease.outBack(clamp((t - t0) / 0.22), 2);
    at(ctx, x, y, u, rot, () => { box(ctx, -w / 2, -h / 2, w, h, h / 2, fill, { lw: 7, sh: 9 }); txt(ctx, s, 0, size * 0.05, size, color, { fam, weight: fam === FAM ? 800 : 700 }); });
  }
  // ---------- the card (like the PDF: blue frame, code pill, "How many claps?", picture, word, 1 2 3) ----------
  const CW = 560, CH = 500, CY = 700;
  function cardFace(ctx, o, t) {
    box(ctx, -CW / 2, -CH / 2, CW, CH, 38, '#FFFFFF', { lw: 10, sh: 14, stroke: C.blue });
    if (o.code) { box(ctx, -CW / 2 + 24, -CH / 2 + 22, 116, 52, 16, C.blue, { lw: 0, sh: 0 }); txt(ctx, o.code, -CW / 2 + 82, -CH / 2 + 50, 34, '#FFFFFF'); }
    txt(ctx, 'How many claps?', CW / 2 - 30, -CH / 2 + 50, 36, C.ink, { align: 'right' });
    if (o.q) { const s = 1 + 0.06 * Math.sin(t * 9); at(ctx, 0, -10, s, 0.08 * Math.sin(t * 5), () => big(ctx, '?', 0, 0, 260, C.purple, 9)); }
    if (o.pic && o.showPic) ctx.drawImage(IMG[o.pic], -120, -170, 240, 240);
    if (o.word) txt(ctx, o.word, 0, 112, 58, C.ink, { alpha: o.wordA == null ? 1 : o.wordA });
    [1, 2, 3].forEach((v, i) => {
      const x = -130 + i * 130, good = o.ans === v && t >= o.ansT, s = good ? 1 + 0.35 * decay(t, o.ansT, 9) : 1;
      at(ctx, x, 196, s, 0, () => { ctx.fillStyle = good ? C.green : '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, String(v), 0, 3, 46, good ? '#FFFFFF' : C.ink); });
    });
  }
  // ---------- snow globes ----------
  const GX = [200, 500, 800], GY = 1255, GR = 112, GCOL = [C.teal, C.coral, C.sun];
  function globe(ctx, i, x, y, r, t, { inT = -9, shakes = [], contents = [], label = true, q = false } = {}) {
    const u = pop(t, inT, 0.3, 2.2); if (u <= 0) return;
    let wob = 0; for (const h of shakes) if (t >= h) wob += 0.22 * Math.exp(-(t - h) * 6) * Math.sin((t - h) * 26);
    ctx.save(); ctx.translate(x, y + r * 1.05); ctx.scale(u, u); ctx.rotate(wob); ctx.translate(0, -r * 1.05);
    // base
    ctx.fillStyle = GCOL[i]; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.78, r * 0.8); ctx.lineTo(r * 0.78, r * 0.8); ctx.lineTo(r * 0.98, r * 1.55); ctx.lineTo(-r * 0.98, r * 1.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    // glass
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(221,239,252,0.92)'; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, r * 0.82, r * 1.1, r * 0.4, 0, 0, TAU); ctx.fill();
    contents.forEach((c, k) => { if (t >= c.t) { const s = 1 + 0.3 * decay(t, c.t, 10), sz = r * 0.95 * s; ctx.drawImage(IMG[c.pic], -sz / 2 + (k - (contents.length - 1) / 2) * r * 0.5, -sz / 2 + r * 0.05, sz, sz); } });
    let swirl = 0.25; for (const h of shakes) if (t >= h) swirl += 1.4 * Math.exp(-(t - h) * 2.2);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(27,47,67,0.35)'; ctx.lineWidth = 2;
    for (let k = 0; k < 26; k++) {
      if (H1(k, 7 + i) > swirl) continue;
      const a = H1(k, 4) * TAU + t * (1.5 + H1(k, 5) * 2) * (k % 2 ? 1 : -1), d = r * (0.2 + 0.7 * H1(k, 6));
      ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8 - r * 0.1, 5 + H1(k, 8) * 5, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * 0.75, -2.6, -1.9); ctx.stroke();
    if (label) { txt(ctx, String(i + 1), -r * 0.28, r * 1.19, r * 0.62, i === 2 ? C.ink : '#FFFFFF'); ctx.drawImage(IMG.clap, r * 0.05, r * 0.92, r * 0.55, r * 0.55); }
    if (q) txt(ctx, '?', 0, -r * 0.05, r * 1.1, C.purple);
    ctx.restore();
  }
  // ---------- scene 1: clap it & sort it (bars 0-3) ----------
  function cur(t) { let k = -1; items.forEach((it, i) => { if (t >= it.drop - 0.12) k = i; }); return k; }
  function sortScene(ctx, t) {
    let punch = 1; for (const c of ALLCLAPS) punch += 0.03 * decay(t, c, 12);
    ctx.save(); ctx.translate(CX, 900); ctx.scale(punch, punch); ctx.translate(-CX, -900);
    bg(ctx, C.purple, t);
    // the card: swoops in at t=0, flips over to each new picture
    const k = cur(t), it = items[k];
    const sw = clamp(t / 0.35), cx = lerp(1300, CX, ease.outBack(sw, 1.2)), crot = (1 - sw) * 0.6 + 0.02 * Math.sin(t * 2);
    let sx = 1, face = k;
    for (let j = 0; j < items.length; j++) { const d = t - (items[j].drop - 0.12); if (d >= -0.12 && d < 0.12) { sx = Math.abs(d) / 0.12; face = d < 0 ? j - 1 : j; } }
    let cy = CY; if (it && t >= it.drop) cy += -40 * decay(t, it.drop, 7) * Math.sin((t - it.drop) * 20);
    at(ctx, cx, cy, Math.max(0.002, sx), crot, () => {
      const f = items[face];
      if (!f) cardFace(ctx, { q: true }, t);
      else cardFace(ctx, { code: f.code, pic: f.pic, showPic: t < f.toss, word: f.word, wordA: t < f.toss ? 1 : 0.35, ans: f.n, ansT: f.land }, t);
    }, 1);
    ctx.restore();
    // syllable pills under the card
    if (it && t >= it.drop && t < it.land + 0.6) {
      const size = 66, ws = it.parts.map((p) => G.measure(ctx, p, size, FAM, 800) + 56), gap = 34, tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
      let x = CX - tot / 2; const fade = 1 - clamp((t - it.land - 0.3) / 0.3);
      it.parts.forEach((p, j) => {
        const on = t >= it.claps[j], s = on ? 1 + 0.4 * decay(t, it.claps[j], 10) : 0.92, w = ws[j];
        ctx.globalAlpha = fade * (on ? 1 : 0.55);
        at(ctx, x + w / 2, 1052, s * pop(t, it.drop + 0.05 + j * 0.05, 0.2), on ? (j % 2 ? 0.06 : -0.06) : 0, () => { box(ctx, -w / 2, -48, w, 96, 48, on ? C.sun : C.cream, { lw: 6, sh: on ? 7 : 0 }); txt(ctx, p, 0, 4, size, C.ink); });
        if (on) { const a = t - it.claps[j]; if (a < 0.4) { ctx.strokeStyle = C.sun; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let r = 0; r < 6; r++) { const an = -Math.PI / 2 + (r - 2.5) * 0.45, d0 = 70 + a * 160, d1 = d0 + 40; ctx.beginPath(); ctx.moveTo(x + w / 2 + Math.cos(an) * d0, 1052 + Math.sin(an) * d0 * 0.8); ctx.lineTo(x + w / 2 + Math.cos(an) * d1, 1052 + Math.sin(an) * d1 * 0.8); ctx.stroke(); } } }
        x += w + gap; ctx.globalAlpha = 1;
      });
    }
    // globes + their contents
    GX.forEach((x, i) => {
      const mine = items.filter((q) => q.n === i + 1);
      globe(ctx, i, x, GY, GR, t, { inT: ev.globes[i], shakes: mine.map((q) => q.land), contents: mine.map((q) => ({ pic: q.pic, t: q.land })) });
    });
    // tossed picture on an arc into its globe
    if (it && t >= it.toss && t < it.land) {
      const u = (t - it.toss) / (it.land - it.toss), e = ease.inQuad(u), gx = GX[it.n - 1];
      const x = lerp(CX, gx, u), y = lerp(CY - 50, GY, e) - 260 * Math.sin(Math.PI * u), sz = lerp(240, 110, u);
      at(ctx, x, y, 1, u * TAU * 1.5, () => ctx.drawImage(IMG[it.pic], -sz / 2, -sz / 2, sz, sz));
    }
    // big clapping hands (top right) clap on every syllable
    let cl = 0; for (const c of ALLCLAPS) cl += decay(t, c, 14);
    at(ctx, 865, 640, 1 + 0.25 * Math.min(1, cl), -0.15 + 0.1 * Math.sin(t * 6), () => ctx.drawImage(IMG.clap, -70, -70, 140, 140), 1 - 0.18 * Math.min(1, cl));
    // headers
    strip(ctx, 'CLAP IT & SORT IT!', CX, 278, 64, C.sun, C.ink, t, 0, { rot: -0.03, slam: true });
    at(ctx, CX - 40, 385, pop(t, ev.ask), 0.02, () => big(ctx, 'How many claps?', 0, 0, 72, '#FFFFFF', 6));
    for (const q of items) { const f = 0.45 * decay(t, q.land, 18); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); } }
  }
  // ---------- scene 2: your turn (bars 4-5) ----------
  function turnScene(ctx, t) {
    bg(ctx, C.sun, t, { dots: 'rgba(27,47,67,0.07)', flake: 'rgba(255,255,255,0.9)' });
    const a = t - ev.turn;
    strip(ctx, 'YOUR TURN!', CX, 278, 80, C.coral, '#FFFFFF', t, ev.turn, { rot: 0.03, slam: true });
    const dy = lerp(-700, 0, ease.outBack(clamp(a / 0.4), 1.2));
    at(ctx, CX, 600 + dy, 0.82, -0.02 + 0.02 * Math.sin(t * 2.2), () => cardFace(ctx, { code: '★B5', pic: 'snowboarder', showPic: true, word: 'snowboarder' }, t));
    if (t < ev.comment) {
      hand(ctx, 'Pause and clap it with me!', CX, 875, 72, C.ink, clamp((t - ev.turnAsk) / 0.2));
      ev.count.forEach((tk, i) => {
        const x = CX + (i - 1) * 190, on = t >= tk, s = on ? 1 + 0.35 * decay(t, tk, 9) : pop(t, ev.turnAsk + 0.2 + i * 0.08);
        at(ctx, x, 1040, s, 0, () => { ctx.fillStyle = on ? C.ink : C.cream; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 72, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, String(3 - i), 0, 5, 86, on ? C.sun : C.ink); });
      });
      return;
    }
    const k = t - ev.comment;
    at(ctx, CX, 965, 1 + 0.5 * decay(t, ev.comment, 11), -0.03, () => { box(ctx, -360, -60, 720, 120, 28, C.purple, { lw: 8, sh: 10 }); txt(ctx, 'WHICH SNOW GLOBE?', 0, 5, 66, '#FFFFFF'); });
    GX.forEach((x, i) => globe(ctx, i, x, 1130, 76, t, { inT: ev.comment + 0.05 + i * 0.07, q: true }));
    hand(ctx, 'Comment 1, 2 or 3 below!', CX, 1335, 76, C.ink, clamp((k - 0.2) / 0.2));
    if (t >= ev.tag) strip(ctx, '+ tag a teacher friend', CX, 1440, 50, C.coral, '#FFFFFF', t, ev.tag, { rot: 0.02 });
    const f = 0.5 * decay(t, ev.comment, 18); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
  }
  // ---------- scene 3: product (bars 6-7) ----------
  function productScene(ctx, t) {
    bg(ctx, C.blue, t, { flake: 'rgba(255,255,255,0.6)' });
    const a = t - ev.flurry;
    at(ctx, CX, 300, pop(t, ev.flurry + 0.05, 0.3), -0.02, () => big(ctx, 'WINTER SYLLABLES', 0, 0, 92, C.sun, 7));
    hand(ctx, 'Say it. Clap it. Clip it!', CX, 395, 74, '#FFFFFF', clamp((a - 0.25) / 0.2));
    const fl = clamp(a / 0.35); // the cover flips in like a card
    at(ctx, CX, 820, Math.max(0.002, ease.outBack(fl, 1.4)), -0.025 + 0.012 * Math.sin(t * 1.5), () => {
      const z = 680; ctx.fillStyle = C.ink; ctx.fillRect(-z / 2 + 16, -z / 2 + 16, z, z); ctx.drawImage(IMG.cover, -z / 2, -z / 2, z, z); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.strokeRect(-z / 2, -z / 2, z, z);
    }, 1);
    [['18 CARDS', C.teal], ['2 LEVELS', C.purple], ['17 PAGES', C.coral]].forEach(([s, col], i) => at(ctx, 215 + i * 285, 1258, pop(t, ev.pills[i], 0.2, 2.2), 0, () => { box(ctx, -132, -48, 264, 96, 48, col, { lw: 7, sh: 8 }); txt(ctx, s, 0, 4, 46, '#FFFFFF'); }));
    if (t >= ev.free) { // FREE stamp slams onto the cover
      const k = t - ev.free, s = lerp(3, 1, ease.outCubic(clamp(k / 0.12)));
      at(ctx, 735, 560, s, -0.25, () => { ctx.fillStyle = C.green; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 118, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 98, 0, TAU); ctx.stroke(); txt(ctx, 'FREE', 0, -12, 74, '#FFFFFF'); txt(ctx, 'on TpT', 0, 48, 38, C.sun); });
      const f = 0.5 * decay(t, ev.free, 18); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
    }
    if (t >= ev.save) hand(ctx, 'Save this for your winter centers!', CX, 1405, 68, '#FFFFFF', clamp((t - ev.save) / 0.2));
  }
  // ---------- scene 4: end card ----------
  function endScene(ctx, t) {
    bg(ctx, C.ink, t, { dots: 'rgba(255,255,255,0.05)', flake: 'rgba(255,255,255,0.35)' });
    at(ctx, CX, 720, 1 + 0.3 * decay(t, ev.end, 9), 0, () => {
      const fs = 70, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 100 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -70, inner + 90, 140, 70, C.cream, { lw: 7, sh: 10, stroke: C.sun }); sun(ctx, x0 + 36, 0, 36, t);
      txt(ctx, 'TEACHORA', x0 + 100, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 100 + a, 5, fs, C.coral, { align: 'left' });
    });
    at(ctx, CX, 920, pop(t, ev.end + 0.15), 0, () => { txt(ctx, 'Winter Syllables Clip Cards', 0, 0, 60, '#FFFFFF'); big(ctx, 'FREE on TpT', 0, 90, 76, C.sun, 5); });
    if (t >= ev.bio) hand(ctx, 'tap the link in bio', CX, 1250, 92, '#FFFFFF', clamp((t - ev.bio) / 0.15));
    const f = 0.6 * decay(t, ev.end, 16); if (f > 0.01) { ctx.fillStyle = `rgba(255,246,231,${f})`; ctx.fillRect(0, 0, W, H); }
  }
  // ---------- transitions: card flip (scene 1 -> 2) and snow flurry (2 -> 3) ----------
  function flip(ctx, t, t0, A, B, d = 0.16) {
    const p = (t - t0) / d; // -1..1
    if (p <= -1) return A(ctx, t); if (p >= 1) return B(ctx, t);
    ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
    const s = Math.max(0.001, Math.abs(p)); ctx.save(); ctx.translate(W / 2, 0); ctx.scale(s, 1); ctx.translate(-W / 2, 0); (p < 0 ? A : B)(ctx, t); ctx.restore();
  }
  function flurry(ctx, t, t0) {
    const a = t - t0, cover = a < 0 ? clamp((a + 0.3) / 0.3) : 1 - clamp(a / 0.35);
    if (cover <= 0) return;
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(27,47,67,0.25)'; ctx.lineWidth = 4;
    for (let i = 0; i < 60; i++) {
      const x = H1(i, 11) * W, y = H1(i, 12) * H + (a + 0.3) * 900 * (0.5 + H1(i, 13)) - 300, r = (90 + 140 * H1(i, 14)) * cover;
      ctx.beginPath(); ctx.arc(x, ((y % (H + 400)) + H + 400) % (H + 400) - 200, r, 0, TAU); ctx.fill(); ctx.stroke();
    }
    if (cover > 0.85) { ctx.fillStyle = `rgba(255,255,255,${(cover - 0.85) / 0.15})`; ctx.fillRect(0, 0, W, H); }
  }
  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); IMG.cover = await Studio.loadImage('assets/cover.png'); for (const k of ['snowman', 'sled', 'polarbear', 'snowboarder', 'clap', 'snowflake']) IMG[k] = await Studio.loadImage(`assets/${k}.svg`); },
    draw(ctx, t) {
      if (t < ev.turn + 0.2) flip(ctx, t, ev.turn, sortScene, turnScene);
      else if (t < ev.flurry) turnScene(ctx, t);
      else if (t < ev.end) productScene(ctx, t);
      else endScene(ctx, t);
      if (t > ev.flurry - 0.35 && t < ev.flurry + 0.4) flurry(ctx, t, ev.flurry);
    },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.4,
  });
})();
