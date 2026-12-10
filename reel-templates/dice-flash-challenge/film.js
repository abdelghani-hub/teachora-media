// THE FILM — Dice Dots "Flash Challenge". Every visual is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, Shots = globalThis.Shots;
  const { BEAT, ev, C, T } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const FAM = 'Baloo 2';
  let COVER = null;

  // ---------- brand helpers ----------
  function rrPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function box(ctx, x, y, w, h, r, fill, { lw = 7, sh = 10, stroke = C.ink } = {}) {
    if (sh) { ctx.fillStyle = C.ink; rrPath(ctx, x + sh, y + sh, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rrPath(ctx, x, y, w, h, r); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function circle(ctx, x, y, r, fill, { lw = 7, sh = 8 } = {}) {
    if (sh) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x + sh, y + sh, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); }
  }
  const txt = (ctx, s, x, y, size, color, o = {}) => G.text(ctx, s, x, y, { size, fam: o.fam || FAM, weight: o.weight || 800, color, align: o.align || 'center', baseline: 'middle', boil: 0, alpha: o.alpha == null ? 1 : o.alpha });
  const pop = (t, t0, d = 0.2) => ease.outBack(clamp((t - t0) / d), 2.2);
  const punch = (t, t0, amt = 0.25, k = 12) => (t >= t0 ? 1 + amt * Math.exp(-(t - t0) * k) : 0);
  const scaled = (ctx, x, y, s, fn, rot = 0) => { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
  function dotPaper(ctx, bg, dot) {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = dot;
    for (let x = 28; x < W; x += 56) for (let y = 28; y < H; y += 56) { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
  }
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4);
    for (let i = 0; i < 10; i++) {
      ctx.save(); ctx.rotate((i / 10) * Math.PI * 2);
      ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08);
      rrPath(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    circle(ctx, x, y, r, C.sun, { lw: Math.max(4, r * 0.1), sh: 0 });
  }
  function burst(ctx, x, y, r0, r1, n, color, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
  function die(ctx, x, y, size, v, rot, pipColor) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    box(ctx, -size / 2, -size / 2, size, size, size * 0.18, '#FFFFFF', { lw: 9, sh: 10 });
    const st = size / 4;
    for (const [px, py] of PIPS[v]) { ctx.fillStyle = pipColor; ctx.beginPath(); ctx.arc(-size / 2 + st * (1 + px), -size / 2 + st * (1 + py), size * 0.095, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  function star(ctx, x, y, r, fill) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.46 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }

  // ---------- shot 1: hook ----------
  function hookShot(ctx, t) {
    dotPaper(ctx, C.cream, C.dot);
    burst(ctx, W / 2, 860, 330, 430, 16, 'rgba(255,201,60,0.35)', t * 0.3);
    scaled(ctx, W / 2, 380, pop(t, 0, 0.25), () => { box(ctx, -300, -55, 600, 110, 55, C.coral, { lw: 7, sh: 9 }); txt(ctx, 'FLASH CHALLENGE', 0, 5, 58, '#FFFFFF'); }, -0.04);
    const [a, b, c] = S.hook;
    scaled(ctx, W / 2, 640, punch(t, a.t), () => txt(ctx, a.w, 0, 0, 96, C.ink));
    scaled(ctx, W / 2, 780, punch(t, b.t), () => txt(ctx, b.w, 0, 0, 96, C.ink));
    scaled(ctx, W / 2, 990, punch(t, c.t, 0.35), () => { txt(ctx, c.w, 0, 0, 170, C.teal); });
    // a little die spinning in the corner (teases the topic)
    if (t > c.t) die(ctx, 820, 1290, 150, 1 + (Math.floor(t * 10) % 6), Math.sin(t * 6) * 0.3, C.purple);
  }

  // ---------- shot 2: countdown ----------
  function countShot(ctx, t) {
    const cur = [...S.countdown].reverse().find((c) => t >= c.t) || S.countdown[0];
    dotPaper(ctx, cur.w === 'GO!' ? C.sun : C.cream, cur.w === 'GO!' ? 'rgba(27,47,67,0.12)' : C.dot);
    const k = punch(t, cur.t, 0.45, 10);
    if (cur.w === 'GO!') burst(ctx, W / 2, 850, 340, 520, 18, 'rgba(255,255,255,0.5)', t);
    scaled(ctx, W / 2, 850, k, () => {
      if (cur.w !== 'GO!') { circle(ctx, 0, 0, 260, cur.color, { lw: 12, sh: 16 }); txt(ctx, cur.w, 0, 20, 360, '#FFFFFF'); }
      else txt(ctx, 'GO!', 0, 20, 330, C.ink);
    });
    txt(ctx, 'Say the number out loud!', W / 2, 1300, 70, C.ink, { fam: 'Caveat', weight: 700 });
  }

  // ---------- shot 3: the game board (3 rounds) ----------
  const PANEL = { x: 110, y: 470, w: 860, h: 620 };
  function boardShot(ctx, t) {
    dotPaper(ctx, C.ink, 'rgba(255,246,231,0.07)');
    const r = [...S.rounds].reverse().find((x) => t >= x.show - 0.35) || S.rounds[0];
    const score = S.rounds.filter((x) => t >= x.reveal).length;
    // top bar: round label + stars
    box(ctx, 110, 270, 400, 92, 46, r.bonus ? C.coral : C.sun, { lw: 6, sh: 8 });
    txt(ctx, r.bonus ? 'BONUS ROUND' : `ROUND ${r.i + 1} OF 3`, 310, 320, 48, r.bonus ? '#FFFFFF' : C.ink);
    for (let k = 0; k < 3; k++) {
      const got = k < score;
      const rv = S.rounds[k].reveal;
      scaled(ctx, 660 + k * 120, 316, got ? punch(t, rv, 0.5, 9) : 1, () => star(ctx, 0, 0, 46, got ? C.sun : '#2C4560'));
    }
    // panel
    box(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 48, C.cream, { lw: 8, sh: 14 });
    const cx = W / 2, cy = PANEL.y + PANEL.h / 2;
    // dice tumble in and land exactly on the flash
    const n = r.dice.length, size = n === 1 ? 300 : 260, gap = 330;
    ctx.save(); rrPath(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 48); ctx.clip();
    r.dice.forEach((v, k) => {
      const x = cx + (n === 1 ? 0 : (k - 0.5) * gap);
      const a = t - r.show;
      if (a < -0.35) return;
      const u = clamp((a + 0.35) / 0.35);
      const y = a < 0 ? lerp(cy - 700, cy, ease.inQuad(u)) : cy - Math.abs(Math.sin(a * 14)) * 40 * Math.exp(-a * 7);
      const rot = a < 0 ? (1 - u) * (k ? -3 : 3) : Math.sin(a * 14) * 0.15 * Math.exp(-a * 7);
      const face = a < 0 ? 1 + (Math.floor((a + 1) * 30 + k * 3) % 6) : v;
      die(ctx, x, y, size, face, rot, C.purple);
    });
    ctx.restore();
    // landing flash ring
    const la = t - r.show;
    if (la >= 0 && la < 0.4) { ctx.strokeStyle = `rgba(255,201,60,${1 - la / 0.4})`; ctx.lineWidth = 16; rrPath(ctx, PANEL.x - la * 60, PANEL.y - la * 60, PANEL.w + la * 120, PANEL.h + la * 120, 48 + la * 60); ctx.stroke(); }
    // the cover card slams down, stays until the reveal, then flips away
    if (t >= r.cover - 0.12 && t < r.reveal + 0.07) {
      const inK = ease.outCubic(clamp((t - (r.cover - 0.12)) / 0.12));
      const flip = t < r.reveal ? 1 : 1 - clamp((t - r.reveal) / 0.07);
      ctx.save(); ctx.translate(cx, lerp(cy - 900, cy, inK)); ctx.scale(1, flip);
      box(ctx, -PANEL.w / 2 + 30, -PANEL.h / 2 + 30, PANEL.w - 60, PANEL.h - 60, 40, C.coral, { lw: 8, sh: 0 });
      txt(ctx, '?', 0, 20, 380, '#FFFFFF');
      ctx.restore();
    }
    // the answer pops on the reveal
    if (t >= r.reveal) {
      const a = t - r.reveal;
      burst(ctx, cx, PANEL.y + PANEL.h + 10, 90, 150, 12, C.sun, a * 1.5);
      scaled(ctx, cx, PANEL.y + PANEL.h + 10, punch(t, r.reveal, 0.4, 10), () => { circle(ctx, 0, 0, 100, C.green, { lw: 8, sh: 10 }); txt(ctx, String(r.total), 0, 8, 110, '#FFFFFF'); });
      const f = clamp(a / 0.9);
      if (f < 1) txt(ctx, '+1', cx + 200, PANEL.y + PANEL.h - 30 - f * 120, 80, C.sun, { alpha: 1 - f });
    }
    // timer bar between cover and reveal
    const tb = { x: 160, y: 1250, w: 760, h: 46 };
    if (t >= r.cover && t < r.reveal) {
      const p = clamp((t - r.cover) / (r.reveal - r.cover));
      box(ctx, tb.x, tb.y, tb.w, tb.h, 23, '#2C4560', { lw: 5, sh: 0, stroke: C.cream });
      ctx.fillStyle = p < 0.6 ? C.sun : C.coral; rrPath(ctx, tb.x + 6, tb.y + 6, (tb.w - 12) * (1 - p), tb.h - 12, 17); ctx.fill();
      txt(ctx, r.dice.length > 1 ? 'How many dots in all?' : 'How many dots?', W / 2, 1370, 70, C.cream, { fam: 'Caveat', weight: 700 });
    } else if (t < r.cover) {
      txt(ctx, 'Look fast...', W / 2, 1370, 70, C.cream, { fam: 'Caveat', weight: 700, alpha: clamp((t - r.show) / 0.15) });
    } else {
      const words = r.bonus ? `${r.dice.join(' + ')} = ${r.total}. Bonus!` : (r.dice.length > 1 ? `${r.dice.join(' + ')} = ${r.total}` : `Five! Just like on a die.`);
      txt(ctx, words, W / 2, 1370, 70, C.sun, { fam: 'Caveat', weight: 700 });
    }
  }

  // ---------- shot 4: your turn (comment prompt) ----------
  function turnShot(ctx, t) {
    dotPaper(ctx, C.sun, 'rgba(27,47,67,0.1)');
    scaled(ctx, W / 2, 560, punch(t, ev.turn, 0.35), () => txt(ctx, 'YOUR TURN!', 0, 0, 150, C.ink), -0.03);
    for (let k = 0; k < 3; k++) scaled(ctx, W / 2 + (k - 1) * 170, 800, pop(t, ev.turn + 0.1 + k * 0.1, 0.25), () => star(ctx, 0, 0, 70, k < 3 ? '#FFFFFF' : C.sun));
    const a = clamp((t - ev.turnLine) / 0.25);
    if (a > 0) {
      txt(ctx, 'Play it with your class,', W / 2, 1010, 76, C.ink, { fam: 'Caveat', weight: 700, alpha: a });
      txt(ctx, 'then comment your score!', W / 2, 1095, 76, C.ink, { fam: 'Caveat', weight: 700, alpha: a });
      // bouncing arrow pointing down to the comments
      const y = 1260 + Math.abs(Math.sin((t - ev.turnLine) * 8)) * -30;
      ctx.save(); ctx.translate(W / 2, y); ctx.fillStyle = C.coral; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-40, -70); ctx.lineTo(40, -70); ctx.lineTo(40, 0); ctx.lineTo(85, 0); ctx.lineTo(0, 80); ctx.lineTo(-85, 0); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  // ---------- shot 5: the product ----------
  function productShot(ctx, t) {
    dotPaper(ctx, C.cream, C.dot);
    const k = ease.outBack(clamp((t - ev.productIn) / 0.3), 1.4);
    scaled(ctx, W / 2, 330, k, () => {
      const s = 'THE CLIP CARDS BEHIND IT', size = 44, w = G.measure(ctx, s, size, FAM, 800) + 80;
      box(ctx, -w / 2, -42, w, 84, 42, C.sun, { lw: 6, sh: 8 }); txt(ctx, s, 0, 3, size, C.ink);
    });
    if (COVER) {
      const sz = 760, cx = W / 2, cy = 860;
      ctx.save(); ctx.translate(lerp(cx + 900, cx, k), cy); ctx.rotate(0.04);
      ctx.fillStyle = C.ink; ctx.fillRect(-sz / 2 + 14, -sz / 2 + 14, sz, sz);
      ctx.drawImage(COVER, -sz / 2, -sz / 2, sz, sz);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }
    const pills = [['17 CARDS', C.coral], ['2 LEVELS', C.blue], ['BONUS GAME', C.purple]];
    pills.forEach(([s, col], i) => {
      const x = 90 + 150 + i * 300, y = 1370;
      scaled(ctx, x, y, pop(t, ev.pills[i], 0.22), () => { box(ctx, -140, -46, 280, 92, 46, col, { lw: 6, sh: 8 }); txt(ctx, s, 0, 4, s.length > 9 ? 40 : 46, '#FFFFFF'); });
    });
  }

  // ---------- shot 6: end card ----------
  function endShot(ctx, t) {
    dotPaper(ctx, C.green, 'rgba(255,255,255,0.08)');
    const k = t - ev.stamp;
    const spin = k < 0.16 ? lerp(-0.9, -0.07, ease.outCubic(k / 0.16)) : -0.07;
    const s = k < 0.16 ? lerp(0.3, 1.08, ease.outCubic(k / 0.16)) : 1 + 0.08 * Math.exp(-(k - 0.16) * 9) * Math.cos((k - 0.16) * 26);
    scaled(ctx, W / 2, 700, s, () => { box(ctx, -300, -140, 600, 280, 140, C.sun, { lw: 10, sh: 16 }); txt(ctx, 'FREE', 0, 14, 230, C.ink); }, spin);
    scaled(ctx, W / 2, 960, pop(t, ev.stamp + BEAT, 0.25), () => txt(ctx, 'on TPT', 0, 0, 120, '#FFFFFF'));
    scaled(ctx, W / 2, 1085, pop(t, T(11, 1.5), 0.25), () => txt(ctx, 'Dice Dots Clip Cards 1-12', 0, 0, 58, C.cream));
    scaled(ctx, W / 2, 1230, pop(t, ev.sign, 0.25), () => {
      const fs = 62, wT = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), wS = G.measure(ctx, 'STUDIO', fs, FAM, 800);
      const inner = 90 + wT + wS, pw = inner + 90, x0 = -inner / 2;
      box(ctx, -pw / 2, -62, pw, 124, 62, C.cream, { lw: 7, sh: 10 });
      sun(ctx, x0 + 32, 0, 32, t);
      txt(ctx, 'TEACHORA', x0 + 90, 5, fs, C.ink, { align: 'left' });
      txt(ctx, 'STUDIO', x0 + 90 + wT, 5, fs, C.coral, { align: 'left' });
    });
    const a = clamp((t - ev.bio) / 0.3);
    if (a > 0) txt(ctx, 'tap the link in bio', W / 2, 1385, 76, '#FFFFFF', { fam: 'Caveat', weight: 700, alpha: a });
    const f = 0.6 * Math.exp(-k * 14);
    if (f > 0.01) { ctx.fillStyle = `rgba(255,250,235,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  const reveals = S.rounds.map((r) => r.reveal);
  const boardCam = (s) => {
    let o = { x: 0, y: 0, zoom: 1 + 0.03 * Math.sin(s.t * 1.3), rot: 0 };
    for (const r of reveals) { if (s.t >= r && s.t < r + 0.6) { const a = Math.exp(-(s.t - r) * 9) * (r === reveals[2] ? 22 : 12); o.x += U.noise1(s.t * 30, 11) * a; o.y += U.noise1(s.t * 30, 23) * a; } }
    return o;
  };
  const film = Shots.film([
    { at: 0, draw: hookShot, cam: Shots.push(1, 1.05) },
    { at: T(2), draw: countShot, in: 'zoom' },
    { at: T(3), draw: boardShot, in: 'flash', cam: boardCam },
    { at: ev.turn, draw: turnShot, in: { type: 'iris', color: C.sun, at: [W / 2, 800] }, cam: Shots.shake(10, ev.turn, 6) },
    { at: ev.productIn, draw: productShot, in: { type: 'irisIn', color: C.sun, at: [W / 2, 860] } },
    { at: ev.stamp, draw: endShot, in: 'cut' },
  ]);

  Studio.film({
    async init() {
      await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800');
      COVER = await Studio.loadImage('assets/cover.png');
    },
    draw(ctx, t) {
      film(ctx, t);
      if (t >= ev.go && t < ev.go + 1.2) G.confetti(ctx, t, ev.go, { n: 70, seed: 3, spawn: 0.4 });
      const r3 = S.rounds[2].reveal;
      if (t >= r3 && t < r3 + 1.6) G.confetti(ctx, t, r3, { n: 110, seed: 8, spawn: 0.6 });
      if (t >= ev.stamp && t < ev.stamp + 2) G.confetti(ctx, t, ev.stamp, { n: 120, seed: 9, spawn: 0.8 });
    },
    post: { paper: 0, vignette: 0.06, grain: 0 },
    fadeOut: 0.8,
  });
})();
