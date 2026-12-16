// THE FILM — Beginning Sounds "Mystery Zoom". One camera sits INSIDE the card's picture and pulls back in steps.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, Shots = globalThis.Shots;
  const { ev, C, T } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, FAM = 'Baloo 2', CX = 520, TAU = Math.PI * 2;
  const IMG = {};
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function box(ctx, x, y, w, h, r, fill, { lw = 7, sh = 10 } = {}) {
    if (sh) { ctx.fillStyle = C.ink; rr(ctx, x + sh, y + sh, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); }
  }
  const txt = (ctx, s, x, y, size, color, o = {}) => G.text(ctx, s, x, y, { size, fam: o.fam || FAM, weight: o.weight || 800, color, align: o.align || 'center', baseline: 'middle', boil: 0, alpha: o.alpha == null ? 1 : o.alpha });
  const hand = (ctx, s, x, y, size, color, alpha = 1) => txt(ctx, s, x, y, size, color, { fam: 'Caveat', weight: 700, alpha });
  const big = (ctx, s, x, y, size, color) => { txt(ctx, s, x + 8, y + 8, size, C.ink); txt(ctx, s, x, y, size, color); };
  const at = (ctx, x, y, s, rot, fn) => { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
  // labels unroll sideways like a tape strip
  function strip(ctx, s, x, y, size, fill, color, t, t0, { rot = -0.03, fam = FAM } = {}) {
    if (t < t0) return;
    const w = G.measure(ctx, s, size, fam, fam === FAM ? 800 : 700) + size * 0.9, h = size * 1.35, u = ease.outCubic(clamp((t - t0) / 0.18));
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.rect(-w / 2 - 20, -h, (w + 40) * u, h * 2); ctx.clip();
    box(ctx, -w / 2, -h / 2, w, h, 18, fill, { lw: 7, sh: 10 }); txt(ctx, s, 0, size * 0.05, size, color, { fam, weight: fam === FAM ? 800 : 700 }); ctx.restore();
  }
  // pulsing concentric rings (spotlight) as background
  function rings(ctx, bg, line, t, cx = W / 2, cy = 860) {
    ctx.fillStyle = bg; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.strokeStyle = line; ctx.lineWidth = 62; const o = (t * 70) % 150;
    for (let r = o; r < 1400; r += 150) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }
  }
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.4);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function circle(ctx, x, y, r, s, good) {
    ctx.fillStyle = good ? C.green : C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.11; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
    txt(ctx, s, x, y + ('bdflt'.includes(s) ? r * 0.06 : 'p' === s ? -r * 0.12 : -r * 0.04), r * 1.2, good ? '#FFFFFF' : C.ink);
  }
  function pin(ctx, x, y, open = 0, rot = 0) { // clothespin, jaws up
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * (0.02 + open * 0.16)); box(ctx, s < 0 ? -33 : 3, 0, 30, 190, 12, C.wood, { lw: 6, sh: 0 }); ctx.restore(); }
    box(ctx, -40, 66, 80, 26, 9, '#9AA7B2', { lw: 6, sh: 0 }); ctx.restore();
  }
  // ---------- the card ----------
  const K = { x: 100, y: 470, w: 840, h: 780, pic: 440, px: 200, py: 108, cy: 660, r: 84, xs: [190, 420, 650] };
  const PU = K.pic / 32; // px per picture unit
  function card(ctx, c, t, tc) {
    box(ctx, 0, 0, K.w, K.h, 46, '#FFFFFF', { lw: 10, sh: 16 });
    ctx.save(); rr(ctx, 5, 5, K.w - 10, K.h - 10, 41); ctx.clip(); ctx.fillStyle = c.head; ctx.fillRect(0, 0, K.w, 90); ctx.restore();
    txt(ctx, 'Look & Clip', K.w / 2, 52, 46, C.ink); txt(ctx, c.lv, 82, 52, 42, C.ink); txt(ctx, c.code, K.w - 80, 52, 42, C.ink);
    ctx.drawImage(IMG[c.pic], K.px, K.py, K.pic, K.pic);
    c.choices.forEach((s, i) => { const g = i === c.right && t >= tc, a = t - tc; circle(ctx, K.xs[i], K.cy, K.r * (g ? 1 + 0.25 * Math.exp(-a * 9) : 1), s, g); });
    if (t > tc - 0.3) { // the pin spins up from below and bites on the beat
      const u = clamp((t - tc + 0.3) / 0.3), e = ease.inCubic(u), a = t - tc, x = K.xs[c.right];
      pin(ctx, x, lerp(1300, K.cy + 56, e) + (a > 0 ? Math.sin(a * 40) * 12 * Math.exp(-a * 12) : 0), t < tc ? 1 : 0, (1 - e) * 5);
    }
  }
  // camera: zoom z around picture point (u, v); z = 1 is the whole card, centred
  function inside(ctx, z, f, rot, fn, Z0) {
    const Fx = K.x + K.px + f[0] * PU, Fy = K.y + K.py + f[1] * PU;
    const w = clamp((1 / z - 1 / Z0) / (1 - 1 / Z0), 0, 1.2);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-lerp(Fx, W / 2, w), -lerp(Fy, H / 2, w)); fn(); ctx.restore();
  }
  // stepped pull-back: levels[0] until steps[0], ... each step eases in 0.13 s, plus a slow creep
  function zoomAt(t, t0, levels, steps) {
    let z = levels[0] * (1 - 0.07 * clamp((t - t0) / 2.2));
    steps.forEach((s, i) => { if (t >= s) z = Math.exp(lerp(Math.log(z), Math.log(levels[i + 1]), ease.outBack(clamp((t - s) / 0.18), 1.2))); });
    return z;
  }
  function vignette(ctx, a) { if (a <= 0) return; const g = ctx.createRadialGradient(W / 2, 800, 430, W / 2, 860, 1150); g.addColorStop(0, 'rgba(27,47,67,0)'); g.addColorStop(1, `rgba(27,47,67,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  function timer(ctx, t, steps, y) { // lens dots light up at each zoom step
    steps.forEach((s, i) => { const on = t >= s; at(ctx, CX + (i - (steps.length - 1) / 2) * 130, y, on ? 1 + 0.45 * Math.exp(-(t - s) * 9) : 1, 0, () => { ctx.fillStyle = on ? C.coral : '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, String(steps.length - i), 0, 4, 54, on ? '#FFFFFF' : C.ink); }); });
  }
  function round(ctx, t, o) {
    rings(ctx, o.bg, 'rgba(255,255,255,0.09)', t);
    const revealed = t >= o.rev, k = t - o.rev;
    let z = zoomAt(t, o.t0, o.levels, o.steps), rot = o.rot * clamp((z - 1) / 8);
    if (revealed) { z = k < 0.02 ? 1.22 : 1 + 0.22 * Math.exp(-k * 14) * Math.cos(k * 24); rot = 0.02 * Math.sin(t * 2.2); }
    const bite = t >= o.clip ? 18 * Math.exp(-(t - o.clip) * 12) : 0;
    inside(ctx, z, o.focus, rot, () => { ctx.save(); ctx.translate(K.x, K.y - (revealed ? bite : 0)); card(ctx, o.card, t, o.clip); ctx.restore(); }, o.levels[0]);
    if (!revealed) vignette(ctx, 0.5);
    if (revealed) {
      const s = 1 + 0.5 * Math.exp(-k * 12);
      at(ctx, CX, 345, s, -0.03, () => big(ctx, o.word, 0, 0, o.size, C.sun));
      if (t >= o.clip) strip(ctx, o.fact, CX, 1448, 62, C.cream, C.ink, t, o.clip + 0.04, { rot: 0.015 });
    }
    const f = revealed ? 0.8 * Math.exp(-k * 16) : 0; if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
  }
  const R1 = { t0: 0, bg: C.purple, card: S.cards.tiger, focus: [18.9, 19.2], levels: [15.5, 11, 8, 5.6], steps: ev.z1, rot: 0.22, rev: ev.rev1, clip: ev.clip1, word: 'TIGER!', size: 220, fact: 't - t - tiger starts with t' };
  const R2 = { t0: ev.s2, bg: C.teal, card: S.cards.banana, focus: [17.2, 18.6], levels: [15.5, 10.5, 6.5], steps: ev.z2, rot: -0.2, rev: ev.rev2, clip: ev.clip2, word: 'BANANA!', size: 200, fact: 'It starts with b, not d!' };
  function one(ctx, t) {
    round(ctx, t, R1);
    if (t >= ev.rev1) return;
    const p = 1 + 0.1 * Math.exp(-t * 9) + 0.02 * Math.sin(t * 9);
    at(ctx, CX, 1010, p, -0.04, () => { box(ctx, -405, -115, 810, 230, 40, C.sun, { lw: 10, sh: 16 }); txt(ctx, 'WHAT IS IT?', 0, 12, 148, C.ink); });
    strip(ctx, 'What sound does it start with?', CX, 1205, 74, C.cream, C.ink, t, ev.ask1, { rot: 0.02, fam: 'Caveat' });
    if (t >= T(1) - 0.05) timer(ctx, t, ev.z1, 1390);
  }
  function two(ctx, t) {
    round(ctx, t, R2);
    if (t >= ev.rev2) return;
    strip(ctx, 'NEXT ONE...', CX, 1010, 124, C.coral, '#FFFFFF', t, ev.s2 + 0.1, { rot: 0.03 });
    strip(ctx, 'Careful: is it d, p or b?', CX, 1205, 84, C.cream, C.ink, t, ev.z2[0], { rot: -0.02, fam: 'Caveat' });
    timer(ctx, t, ev.z2, 1390);
  }
  // round 3: never revealed, the doors slam
  function doors(ctx, t, u) { // u = 1 closed, 0 open
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * (1 - u) * (W / 2 + 40), 0);
      const x = s < 0 ? -40 : W / 2; ctx.fillStyle = C.blue; ctx.fillRect(x, -20, W / 2 + 40, H + 40);
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 4; i++) ctx.fillRect(x + 50 + i * 150, -20, 66, H + 40);
      ctx.fillStyle = C.ink; ctx.fillRect(s < 0 ? W / 2 - 10 : W / 2, -20, 10, H + 40);
      ctx.restore();
    }
  }
  function choices3(ctx, t, y, r, t0) { S.cards.volcano.choices.forEach((s, i) => at(ctx, CX + (i - 1) * r * 2.6, y, ease.outBack(clamp((t - t0 - i * 0.07) / 0.2), 1.8), Math.sin(t * 5 + i) * 0.06, () => circle(ctx, 0, 0, r, s, false))); }
  function three(ctx, t) {
    rings(ctx, C.coral, 'rgba(255,255,255,0.1)', t);
    const z = zoomAt(t, ev.s3, [15.5, 11.5, 8.6], ev.z3);
    inside(ctx, z, [15.6, 20], 0.12 * Math.sin(t * 1.3), () => { ctx.save(); ctx.translate(K.x, K.y); card(ctx, S.cards.volcano, t, 999); ctx.restore(); }, 15.5);
    vignette(ctx, 0.45);
    if (t < ev.shut) {
      strip(ctx, 'LAST ONE!', CX, 1010, 136, C.sun, C.ink, t, ev.s3 + 0.1, { rot: -0.03 });
      choices3(ctx, t, 1230, 100, ev.z3[0]);
    }
    if (t >= ev.shut) {
      const a = t - ev.shut; doors(ctx, t, 1);
      at(ctx, CX, 560, 1 + 0.5 * Math.exp(-a * 10), Math.sin(t * 4) * 0.07, () => big(ctx, '?', 0, 0, 560, C.sun));
      at(ctx, CX, 985, 1, 0, () => big(ctx, 'f, w or v?', 0, 0, 150, '#FFFFFF'));
      if (t >= ev.comment) {
        strip(ctx, 'COMMENT YOUR GUESS', CX, 1210, 76, C.coral, '#FFFFFF', t, ev.comment, { rot: -0.02 });
        const y = 1370 + Math.abs(Math.sin((t - ev.comment) * 6)) * 34; ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(CX - 26, y - 60); ctx.lineTo(CX + 26, y - 60); ctx.lineTo(CX + 26, y); ctx.lineTo(CX + 66, y); ctx.lineTo(CX, y + 72); ctx.lineTo(CX - 66, y); ctx.lineTo(CX - 26, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      const f = 0.6 * Math.exp(-a * 16); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
    }
  }
  function product(ctx, t) {
    rings(ctx, C.sun, 'rgba(255,255,255,0.28)', t);
    const k = t - ev.open;
    at(ctx, CX, 300, 1, -0.02, () => { big(ctx, '22 CLIP CARDS', 0, -18, 118, C.coral); hand(ctx, 'Say it. Hear it. Clip it!', 0, 84, 86, C.ink); });
    at(ctx, CX, 860, lerp(0.94, 1, ease.outCubic(clamp(k / 1.5))), 0.03 * Math.cos(t * 2), () => {
      const z = 800; ctx.fillStyle = C.ink; ctx.fillRect(-z / 2 + 16, -z / 2 + 16, z, z); ctx.drawImage(IMG.cover, -z / 2, -z / 2, z, z); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.strokeRect(-z / 2, -z / 2, z, z);
    });
    [['2 LEVELS', C.teal], ['18 PAGES', C.purple], ['PREK + K', C.blue]].forEach(([s, col], i) => { if (t < ev.pills[i]) return; const u = ease.outBack(clamp((t - ev.pills[i]) / 0.22), 2); at(ctx, 215 + i * 300, 1410, 1, 0, () => { ctx.scale(u, 1); box(ctx, -138, -52, 276, 104, 52, col, { lw: 7, sh: 8 }); txt(ctx, s, 0, 4, 48, '#FFFFFF'); }); });
    if (k < 0.45) doors(ctx, t, 1 - (0.35 + 0.65 * ease.outCubic(clamp(k / 0.4))));
  }
  function end(ctx, t) {
    rings(ctx, C.coral, 'rgba(255,255,255,0.12)', t, CX, 600);
    const k = t - ev.free;
    // FREE = four answer circles, each held by a clothespin
    'FREE'.split('').forEach((ch, i) => {
      const a = k - i * 0.05, sw = Math.sin(Math.max(0, a) * 13 + i) * 0.22 * Math.exp(-Math.max(0, a) * 2.4);
      at(ctx, 187 + i * 222, 470, 1 + 0.3 * Math.exp(-Math.max(0, k) * 10), sw, () => { pin(ctx, 0, 84); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(0, 0, 102, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, ch, 0, 8, 150, C.ink); });
    });
    const pop = (t0) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / 0.2), 1.8));
    at(ctx, CX, 845, pop(ev.on), 0, () => big(ctx, 'ON TPT', 0, 0, 140, '#FFFFFF'));
    at(ctx, CX, 985, pop(ev.name), 0, () => txt(ctx, 'Beginning Sounds Clip Cards', 0, 0, 62, C.ink));
    at(ctx, CX, 1185, pop(ev.sign), 0, () => {
      const fs = 66, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 96 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -66, inner + 90, 132, 66, C.cream, { lw: 7, sh: 10 }); sun(ctx, x0 + 34, 0, 34, t);
      txt(ctx, 'TEACHORA', x0 + 96, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 96 + a, 5, fs, C.coral, { align: 'left' });
    });
    if (t >= ev.bio) hand(ctx, 'tap the link in bio', CX, 1390, 96, '#FFFFFF', clamp((t - ev.bio) / 0.15));
    const f = 0.8 * Math.exp(-k * 14); if (f > 0.01) { ctx.fillStyle = `rgba(255,250,235,${f})`; ctx.fillRect(0, 0, W, H); }
  }
  const film = Shots.film([
    { at: 0, draw: one },
    { at: ev.s2, draw: two, in: { type: 'push', dir: 'up', dur: 0.3 } },
    { at: ev.s3, draw: three, in: { type: 'wipe', dur: 0.35 } },
    { at: ev.open, draw: product, in: 'cut' },
    { at: ev.free, draw: end, in: 'cut' },
  ]);
  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); IMG.cover = await Studio.loadImage('assets/cover.png'); for (const k of ['tiger', 'banana', 'volcano']) IMG[k] = await Studio.loadImage(`assets/${k}.svg`); },
    draw(ctx, t) { film(ctx, t); },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.5,
  });
})();
