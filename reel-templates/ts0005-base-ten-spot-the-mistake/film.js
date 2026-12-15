// THE FILM — Base Ten "Spot the Mistake". Every visual is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, Shots = globalThis.Shots;
  const { BEAT, ev, C, T } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, FAM = 'Baloo 2', CX = 520;
  let COVER = null;
  const TAU = Math.PI * 2;
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function box(ctx, x, y, w, h, r, fill, { lw = 7, sh = 10 } = {}) {
    if (sh) { ctx.fillStyle = C.ink; rr(ctx, x + sh, y + sh, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); }
  }
  const txt = (ctx, s, x, y, size, color, o = {}) => G.text(ctx, s, x, y, { size, fam: o.fam || FAM, weight: o.weight || 800, color, align: o.align || 'center', baseline: 'middle', boil: 0, alpha: o.alpha == null ? 1 : o.alpha });
  const hand = (ctx, s, x, y, size, color, alpha = 1) => txt(ctx, s, x, y, size, color, { fam: 'Caveat', weight: 700, alpha });
  // sticker lettering: ink shadow under the word
  const big = (ctx, s, x, y, size, color) => { txt(ctx, s, x + 8, y + 8, size, C.ink); txt(ctx, s, x, y, size, color); };
  const at = (ctx, x, y, s, rot, fn) => { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
  const slap = (t, t0, d = 0.12) => (t < t0 ? 0 : lerp(1.7, 1, ease.outCubic(clamp((t - t0) / d))));
  // graph paper sliding diagonally (base-ten squares instead of the usual dots)
  function graph(ctx, bg, line, t) {
    ctx.fillStyle = bg; ctx.fillRect(-100, -100, W + 200, H + 200);
    ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.beginPath();
    const o = (t * 24) % 90;
    for (let x = -90 + o; x < W + 90; x += 90) { ctx.moveTo(x, -100); ctx.lineTo(x, H + 100); }
    for (let y = -90 + o; y < H + 90; y += 90) { ctx.moveTo(-100, y); ctx.lineTo(W + 100, y); }
    ctx.stroke();
  }
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.4);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }

  // ---------- the clip card (same layout as the product) ----------
  const K = { x: 100, y: 520, w: 840, h: 720, u: 42, cy: 600, r: 78, xs: [170, 420, 670] };
  function cube(ctx, x, y, col) { ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; rr(ctx, x, y, K.u, K.u, 5); ctx.fill(); ctx.stroke(); }
  function card(ctx, c, o = {}) { // drawn at the card's own origin
    box(ctx, 0, 0, K.w, K.h, 44, '#FFFFFF', { lw: 10, sh: 16 });
    ctx.save(); rr(ctx, 5, 5, K.w - 10, K.h - 10, 39); ctx.clip(); ctx.fillStyle = c.head; ctx.fillRect(0, 0, K.w, 88); ctx.restore();
    txt(ctx, 'Count & Clip', K.w / 2, 50, 46, C.ink); txt(ctx, '★A', 80, 50, 42, C.ink); txt(ctx, c.code, K.w - 80, 50, 42, C.ink);
    const by = 510, rx = 340, ox = 430;
    for (let i = 0; i < 10; i++) cube(ctx, rx, by - (i + 1) * K.u, o.ten ? C.sun : c.col);
    const first = Math.min(5, c.ones);
    for (let i = 0; i < c.ones; i++) { const col = i < first ? 0 : 1, row = i < first ? i : i - first; cube(ctx, ox + col * 52, by - K.u - row * 50, o.one ? C.sun : c.col); }
    c.choices.forEach((n, i) => {
      const g = o.good === i;
      ctx.fillStyle = g ? C.green : C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(K.xs[i], K.cy, K.r, 0, TAU); ctx.fill(); ctx.stroke();
      txt(ctx, String(n), K.xs[i], K.cy + 4, 88, g ? '#FFFFFF' : C.ink);
    });
  }
  function clip(ctx, x, y, open = 0, rot = 0) { // clothespin, jaws up; (x, y) = jaw tip
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * (0.02 + open * 0.16)); box(ctx, s < 0 ? -33 : 3, 0, 30, 190, 12, C.wood, { lw: 6, sh: 0 }); ctx.restore(); }
    box(ctx, -40, 66, 80, 26, 9, '#9AA7B2', { lw: 6, sh: 0 });
    ctx.restore();
  }
  const JAW = K.cy + 52;
  // the clip flies in and bites exactly at t0
  function clipTo(ctx, t, t0, x, from) {
    if (t < t0 - 0.28) return;
    const u = clamp((t - (t0 - 0.28)) / 0.28), e = ease.inCubic(u), a = t - t0;
    clip(ctx, lerp(from[0], x, e), lerp(from[1], JAW, e) + (a > 0 ? Math.sin(a * 40) * 10 * Math.exp(-a * 12) : 0), t < t0 ? 1 : 0, lerp(from[2] || 0, 0, e));
  }
  function ring(ctx, t, t0, x, y, color) { const a = t - t0; if (a < 0 || a > 0.35) return; ctx.strokeStyle = color; ctx.globalAlpha = 1 - a / 0.35; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(x, y, K.r + 10 + a * 420, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  function tag(ctx, x, y, s, fill, t, t0) { at(ctx, x, y, slap(t, t0), -0.04, () => { const w = G.measure(ctx, s, 54, FAM, 800) + 60; box(ctx, -w / 2, -46, w, 92, 22, fill, { lw: 6, sh: 8 }); txt(ctx, s, 0, 4, 54, '#FFFFFF'); }); }

  // everything that sits on card 1, so the magnifier can draw it twice
  function scene1(ctx, t) {
    const c = S.cards.one;
    card(ctx, c, { ten: t >= ev.ten, one: t >= ev.one, good: t >= ev.fix ? 0 : -1 });
    const go = ev.fix - 0.28;
    if (t < go) clipTo(ctx, t, ev.clip1, K.xs[1], [900, 1200, 0.8]);
    else {
      const u = clamp((t - go) / 0.28), e = ease.inOutQuad(u), a = t - ev.fix;
      clip(ctx, lerp(K.xs[1], K.xs[0], e), JAW + Math.sin(u * Math.PI) * 170 + (a > 0 ? Math.sin(a * 40) * 10 * Math.exp(-a * 12) : 0), u < 1 ? 1 : 0);
    }
    if (t >= ev.buzz) { // red X drawn in two quick strokes
      ctx.strokeStyle = C.coral; ctx.lineWidth = 24; ctx.lineCap = 'round';
      const p = clamp((t - ev.buzz) / 0.05), q = clamp((t - ev.buzz - 0.05) / 0.07), x = K.xs[1], d = 92;
      ctx.beginPath(); ctx.moveTo(x - d, K.cy - d); ctx.lineTo(x - d + 2 * d * p, K.cy - d + 2 * d * p); if (q > 0) { ctx.moveTo(x + d, K.cy - d); ctx.lineTo(x + d - 2 * d * q, K.cy - d + 2 * d * q); } ctx.stroke();
      txt(ctx, '91', x, K.cy + 4, 88, C.ink); // keep the wrong number readable
    }
    ring(ctx, t, ev.clip1, K.xs[1], K.cy, C.coral); ring(ctx, t, ev.fix, K.xs[0], K.cy, C.green);
  }
  function glass(ctx, gx, gy, r, scene) {
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(-0.7); box(ctx, -26, r, 52, 210, 24, C.coral, { lw: 8, sh: 0 }); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(gx, gy, r, 0, TAU); ctx.clip(); ctx.fillStyle = C.blue; ctx.fillRect(gx - r, gy - r, 2 * r, 2 * r);
    ctx.translate(gx, gy); ctx.scale(1.45, 1.45); ctx.translate(-gx, -gy); ctx.translate(K.x, K.y); scene(ctx); ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(gx, gy, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = C.sun; ctx.lineWidth = 18; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(gx, gy, r - 34, 3.5, 4.3); ctx.stroke();
  }

  function caseOne(ctx, t) {
    graph(ctx, C.blue, 'rgba(255,255,255,0.10)', t);
    // titles
    if (t < ev.buzz) {
      at(ctx, CX, 290, 1 + 0.2 * Math.exp(-t * 10), -0.03, () => big(ctx, 'CAN YOU SPOT', 0, 0, 100, '#FFFFFF'));
      at(ctx, CX, 420, t < ev.title2 ? lerp(0.9, 1, clamp(t / 0.2)) : 1 + 0.14 * Math.exp(-(t - ev.title2) * 10), -0.03, () => big(ctx, 'THE MISTAKE?', 0, 0, 134, C.sun));
    } else if (t < ev.fix) {
      at(ctx, CX, 350, slap(t, ev.buzz), -0.05, () => big(ctx, 'OOPS! FLIPPED!', 0, 0, 124, C.sun));
    } else {
      at(ctx, CX, 350, slap(t, ev.fix), 0.02, () => big(ctx, "IT'S 19!", 0, 0, 200, '#FFFFFF'));
    }
    // card: slides in with the first beat, rocks on hits
    const inn = ease.outCubic(clamp((t + 0.12) / 0.4));
    let sx = 0, rot = -0.012 * Math.sin(t * 1.6);
    if (t >= ev.buzz) sx = Math.sin((t - ev.buzz) * 70) * 34 * Math.exp(-(t - ev.buzz) * 7);
    const bite = (t0) => (t >= t0 ? 16 * Math.exp(-(t - t0) * 12) : 0);
    ctx.save(); ctx.translate(sx, lerp(900, 0, inn) - bite(ev.clip1) - bite(ev.fix)); ctx.translate(W / 2, 900); ctx.rotate(rot); ctx.translate(-W / 2, -900);
    ctx.save(); ctx.translate(K.x, K.y); scene1(ctx, t); ctx.restore();
    // magnifier: searches the card, settles on 91 for the pause, leaves on the buzzer
    if (t < ev.buzz + 0.25) {
      const u = ease.inOutQuad(clamp((t - ev.clip1 - 0.3) / (T(1) - ev.clip1 - 0.3))), out = ease.inQuad(clamp((t - ev.buzz) / 0.25));
      const gx = lerp(lerp(440, 600, clamp(t / 1.4)) + Math.sin(t * 4) * 30, K.x + K.xs[1], u) + out * 900, gy = lerp(820 + Math.cos(t * 4) * 70, K.y + K.cy - 10, u);
      glass(ctx, gx, gy, 165, (x) => scene1(x, t));
    }
    ctx.restore();
    if (t >= ev.ten) tag(ctx, K.x + 215, 800, '1 TEN', C.purple, t, ev.ten);
    if (t >= ev.one) tag(ctx, K.x + 660, 890, '9 ONES', C.teal, t, ev.one);
    // bottom line
    if (t >= T(1) && t < ev.buzz) {
      const n = ev.ticks.filter((x) => t >= x).length;
      at(ctx, 250, 1440, slap(t, T(1)), 0, () => { box(ctx, -160, -52, 320, 104, 52, C.coral, { lw: 7, sh: 8 }); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-118, -24, 15, 48); ctx.fillRect(-92, -24, 15, 48); txt(ctx, 'PAUSE', 28, 4, 60, '#FFFFFF'); });
      for (let i = 0; i < 3; i++) { const lit = i < n; at(ctx, 560 + i * 140, 1440, lit ? 1 + 0.4 * Math.exp(-(t - ev.ticks[i]) * 9) : 1, 0, () => { ctx.fillStyle = lit ? C.sun : 'rgba(255,255,255,0.25)'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, String(3 - i), 0, 4, 58, C.ink); }); }
    } else if (t >= ev.clip1 && t < T(1)) hand(ctx, 'A student clipped 91...', CX, 1445, 92, '#FFFFFF', clamp((t - ev.clip1) / 0.1));
    else if (t >= ev.buzz && t < ev.fix) hand(ctx, '91 is 19 backwards', CX, 1450, 88, '#FFFFFF', clamp((t - ev.buzz) / 0.1));
    else if (t >= ev.fix) hand(ctx, '1 ten + 9 ones = 19', CX, 1450, 92, C.sun, clamp((t - ev.fix) / 0.1));
    const f = t >= ev.buzz && t < ev.buzz + 0.3 ? 0.55 * Math.exp(-(t - ev.buzz) * 14) : 0;
    if (f > 0.01) { ctx.fillStyle = `rgba(239,91,91,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  function caseTwo(ctx, t) {
    graph(ctx, C.coral, 'rgba(255,255,255,0.13)', -t + 20);
    at(ctx, CX, 270, 1, -0.03, () => { box(ctx, -190, -48, 380, 96, 20, C.ink, { lw: 0, sh: 0 }); txt(ctx, 'CASE No. 2', 0, 4, 62, C.sun); });
    at(ctx, CX, 412, t < ev.ask ? 1 : 1 + 0.15 * Math.exp(-(t - ev.ask) * 9), 0.02, () => big(ctx, t < ev.clip2 ? 'YOUR TURN!' : 'WHY DID THEY CLIP 5?', 0, 0, t < ev.clip2 ? 140 : 84, '#FFFFFF'));
    const c = S.cards.two, b = t >= ev.clip2 ? 18 * Math.exp(-(t - ev.clip2) * 12) : 0;
    ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(0.02 + 0.01 * Math.sin(t * 2)); ctx.translate(-W / 2, -900 - b); ctx.translate(K.x, K.y);
    card(ctx, c, { ten: t >= ev.ask && Math.floor((t - ev.ask) / (BEAT / 2)) % 2 === 0 });
    clipTo(ctx, t, ev.clip2, K.xs[1], [-200, 1200, -0.9]); ring(ctx, t, ev.clip2, K.xs[1], K.cy, C.ink);
    if (t >= ev.ask) { at(ctx, 175, 300, slap(t, ev.ask), -0.15 + Math.sin(t * 5) * 0.06, () => big(ctx, '?', 0, 0, 260, C.blue)); }
    ctx.restore();
    if (t >= ev.comment) {
      at(ctx, CX + 20, 1445, slap(t, ev.comment), 0, () => { box(ctx, -400, -56, 800, 112, 30, C.sun, { lw: 8, sh: 10 }); txt(ctx, 'COMMENT YOUR ANSWER', -45, 5, 56, C.ink);
        const y = Math.abs(Math.sin((t - ev.comment) * 6)) * 12 - 6; ctx.fillStyle = C.coral; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(325, -28 + y); ctx.lineTo(355, -28 + y); ctx.lineTo(355, y); ctx.lineTo(376, y); ctx.lineTo(340, 34 + y); ctx.lineTo(304, y); ctx.lineTo(325, y); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    } else if (t >= ev.clip2) hand(ctx, 'Look at the tall rod...', CX, 1445, 88, '#FFFFFF', clamp((t - ev.clip2) / 0.1));
  }

  function product(ctx, t) {
    graph(ctx, C.wood, 'rgba(27,47,67,0.07)', t);
    const k = t - ev.product;
    at(ctx, CX, 300, 1, -0.02, () => { big(ctx, 'CATCH THESE', 0, -20, 96, C.coral); hand(ctx, 'mix-ups at your math center', 0, 72, 80, C.ink); });
    at(ctx, CX, 850, lerp(1.25, 1, ease.outCubic(clamp(k / 0.1))), -0.035 + 0.02 * Math.exp(-k * 8) * Math.sin(k * 30), () => {
      const z = 800; ctx.fillStyle = C.ink; ctx.fillRect(-z / 2 + 16, -z / 2 + 16, z, z);
      if (COVER) ctx.drawImage(COVER, -z / 2, -z / 2, z, z); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.strokeRect(-z / 2, -z / 2, z, z);
    });
    [['19 CARDS', C.coral], ['18 PAGES', C.blue], ['K + 1ST', C.purple]].forEach(([s, col], i) => { const u = ease.outBack(clamp((t - ev.pills[i]) / 0.2), 1.6); if (t >= ev.pills[i]) at(ctx, 215 + i * 300, lerp(1650, 1400, u), 1, 0, () => { box(ctx, -138, -50, 276, 100, 18, col, { lw: 6, sh: 8 }); txt(ctx, s, 0, 4, 48, '#FFFFFF'); }); });
  }

  function end(ctx, t) {
    graph(ctx, C.ink, 'rgba(255,255,255,0.05)', t);
    const k = t - ev.stamp;
    ctx.save(); ctx.translate(CX, 600); ctx.rotate(t * 0.15); ctx.fillStyle = 'rgba(255,201,60,0.13)';
    for (let i = 0; i < 9; i++) { ctx.rotate(TAU / 9); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1500, -260); ctx.lineTo(1500, 260); ctx.closePath(); ctx.fill(); } ctx.restore();
    // FREE spelled with four number-cube blocks that drop in together
    'FREE'.split('').forEach((ch, i) => { const b = Math.abs(Math.sin(Math.max(0, k - i * 0.03) * 9)) * 60 * Math.exp(-Math.max(0, k - i * 0.03) * 5); at(ctx, 197 + i * 215, 620 - b, 1 + 0.15 * Math.exp(-k * 12), [-0.06, 0.04, -0.03, 0.06][i], () => { box(ctx, -96, -96, 192, 192, 28, [C.coral, C.blue, C.green, C.purple][i], { lw: 9, sh: 0 }); txt(ctx, ch, 0, 8, 170, '#FFFFFF'); }); });
    at(ctx, CX, 835, slap(t, ev.on), 0, () => txt(ctx, 'ON TPT', 0, 0, 120, C.sun));
    at(ctx, CX, 970, slap(t, ev.name), 0, () => txt(ctx, 'Base Ten Clip Cards 11-40', 0, 0, 64, C.cream));
    at(ctx, CX, 1180, ease.outBack(clamp((t - ev.sign) / 0.25), 1.6), 0, () => {
      const fs = 66, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 96 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -66, inner + 90, 132, 66, C.cream, { lw: 7, sh: 0 }); sun(ctx, x0 + 34, 0, 34, t);
      txt(ctx, 'TEACHORA', x0 + 96, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 96 + a, 5, fs, C.coral, { align: 'left' });
    });
    if (t >= ev.bio) hand(ctx, 'tap the link in bio', CX, 1385, 92, '#FFFFFF', clamp((t - ev.bio) / 0.15));
    const f = 0.7 * Math.exp(-k * 14); if (f > 0.01) { ctx.fillStyle = `rgba(255,250,235,${f})`; ctx.fillRect(0, 0, W, H); }
  }
  const film = Shots.film([
    { at: 0, draw: caseOne, cam: Shots.handheld(8) },
    { at: ev.case2, draw: caseTwo, in: { type: 'whip', dir: 'left' }, cam: Shots.handheld(8) },
    { at: ev.product, draw: product, in: 'cut', cam: Shots.push(1, 1.04) },
    { at: ev.stamp, draw: end, in: 'cut' },
  ]);
  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); COVER = await Studio.loadImage('assets/cover.png'); },
    draw(ctx, t) { film(ctx, t); if (t >= ev.stamp && t < ev.stamp + 2) G.confetti(ctx, t, ev.stamp, { n: 90, seed: 5, spawn: 0.5 }); },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.5,
  });
})();
