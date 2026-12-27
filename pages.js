/* Every page but the home page: where the dragon flies (SCREENS) and what the characters do (ACTORS). flight.js explains the numbers.
   A flight can be a function: then it asks the page where its text is, and pin(element, across, down, depth) hooks the path onto it. */
window.FLIGHT = window.FLIGHT || { L0: 4030, SCREENS: {} };
(() => {
  const K = 0, R = 1, W = 2, { sin, cos, floor, abs, PI, min, max } = Math, S = window.FLIGHT.SCREENS, A = window.CAST.ACTORS, { RECT, kit } = window.CAST, { rnd, wrap, pass, hills, stars, crane, lantern, swim, castle } = kit;
  // only the screen in the middle of the window draws the far background
  const middle = G => G.oy <= G.h / 2 && G.oy + G.sh > G.h / 2;
  // paper lanterns rising through a long stretch of page. thick(p) says how many there are at p, from 0 (top) to 1 (end)
  const lights = (G, n, thick, seed = 0, acc = 1) => { const { u, t } = G, span = G.sh + G.h * .6; for (let i = 0; i < n; i++) { const p = rnd(i * 5 + seed), d = rnd(i * 3 + seed + 1); if (rnd(i * 7 + seed) > thick(p)) continue; const y = G.oy + p * span - wrap(t * .004 * (1.4 - d) + rnd(i)) * G.h * .5 + (G.oy * -.25) * d, x = G.w * (rnd(i * 11 + seed) * 1.1 - .05) + sin(t * .5 + i) * 14 * u; if (y < -80 * u || y > G.h + 80 * u) continue; G.style(.12 + .62 * d, 1, 0, acc); G.put('skyLantern', x, y, (-1500 + 1250 * (1 - d)) * u, (.28 + .62 * (1 - d)) * u, sin(t * .7 + i * 2) * .1); } G.style(); };
  const flock = (G, n, y0, k, dir = 1, z = -1200) => { for (let i = 0; i < n; i++) { const p = wrap(G.t * .018 + i * .07 + (i % 3) * .21); G.style(.06 + .1 * (i % 3)); crane(G, G.X(dir > 0 ? -200 + p * 1840 : 1640 - p * 1840), y0 + (i % 3) * 52 * G.u - 90 * G.u * sin(p * PI), z - i, k * (1 - .12 * (i % 3)) * G.u, dir, i, -.1 * cos(p * PI)); } G.style(); };

  /* ---------- the last screen of every page: the dragon circles a sun, and the sun is the way to the next page ---------- */
  S.next = { rest: .7, points: P => {
    const rx = P.tall ? 318 : 470, ry = P.tall ? 205 : 190, l = [[330, 40, -500, { at: 0, c: 1 }]]; for (let i = 0; i <= 15; i++) { const a = (-138 + i * 18.4) * PI / 180, o = { at: 0, c: 1, m: .82, a: .5 }; if (i === 2) o.v = -.2; if (i === 15) o.v = .62; l.push([720 + rx * cos(a), 500 + ry * sin(a) - 40 * cos(a), rx * .9 * sin(a), o]); } l.push([720 + rx * cos(2.56), 500 + ry * sin(2.56) + 34, rx * .9 * sin(2.56) + 20, { at: 0, c: 1, m: .82, a: .5, v: .8 }]); return l; },
    suns: [{ ground: K, sun: R, x: 720, y: 500, r: 268, z: -12, c: 1, ball: [-.4, .15] }] };
  A.next = G => { const { X, Y, u, t } = G; if (G.ground() === K) stars(G, 40, 20, 880, .8); flock(G, 3, Y(250), .34, 1, -1700); };

  /* ---------- about ---------- */
  Object.assign(S, {
    'a-open': { intro: 2.8, rest: .3, points: [
      [1500, 330, -3600], [1330, 250, -3000], [1000, 240, -2400], [600, 330, -1800], [230, 470, -1100], [40, 540, -420], [66, 640, 60], [238, 648, 120], [410, 560, 40], [520, 420, -90, { N: [560, 420, -110] }], [640, 270, -100, { N: [690, 300, -150] }], [820, 175, 30, { N: [850, 330, -120] }], [1010, 168, 120, { N: [1060, 352, -20] }], [1180, 250, 90, { N: [1230, 420, 40] }], [1262, 390, 30, { N: [1290, 520, 30] }], [1216, 505, 40, { N: [1200, 600, 40] }],
      [1120, 545, 60, { v: 0, look: [-1, 0, .12], N: [1060, 612, 60] }], [1112, 522, 65, { v: .5, look: [-1, 0, .12], N: [1052, 596, 65] }], [980, 560, 150], [760, 690, 300, { at: .2 }], [420, 760, 380, { at: .45 }]],
      suns: [{ ground: W, sun: K, x: 1070, y: 470, r: 232, z: -300, swell: [.62, 1.12], N: { x: 980, y: 560, r: 170 }, S: { x: 1060, y: 520, r: 190 } }] },
    'a-years': { points: P => { const l = [], y = P.all('.yr'); y.forEach((e, i) => { const s = i % 2, a = q => s ? 1 - q : q, side = s ? -1 : 1; l.push(P.pin(e, a(-.16), -.05, P.tall ? -130 : 190), P.pin(e, a(.02), .42, 60, { n: side }), P.pin(e, a(.14), .72, -120, { n: side }), P.pin(e, a(.36), .98, 40, { v: true, early: .42, n: side }), P.pin(e, a(.58), .66, 80, { n: side }), P.pin(e, a(.66), .3, -110, { n: side }), P.pin(e, a(.88), .02, -40, { n: side }), P.pin(e, a(1.12), -.16, P.tall ? -50 : 120), P.pin(e, a(P.tall ? 1.3 : 1.72), .06, P.tall ? -230 : 230)); }); return l; } },
    'a-why': { points: P => { const l = [], s = P.all('.strip'); s.forEach((e, i) => { const row = floor(i / (P.tall ? 2 : P.pin(s[0], 0, 0, 0)[1] === P.pin(s[3], 0, 0, 0)[1] ? 6 : 3)); if (!i) l.push(P.pin(e, -.32, .3, -60), P.pin(e, -.2, .94, 30)); l.push(P.pin(e, row % 2 ? .1 : .5, 1.03, i % 2 ? -140 : 110, i === 0 ? { v: true } : {})); }); return l; } },
    'a-who': { points: P => { const e = P.all('.big li'); return [P.pin(e[0], 1.3, -.9, 120, { v: true, early: .5 }), P.pin(e[0], 1.02, .1, -60), P.pin(e[1], .8, .5, -190), P.pin(e[2], .84, .8, -190), P.pin(e[2], 1.12, 1.5, -30), P.pin(e[2], 1.5, 1.1, 90), P.pin(e[2], 1.62, -.1, 140, { v: true, early: .12 }), P.pin(e[2], 1.4, -.8, 100), P.pin(e[2], .9, 3.4, -260)]; } }
  });
  Object.assign(A, {
    'a-open'(G) { const { X, Y, u, t } = G; if (G.ground() === W) hills(G, Y(905), .86, -4000, .8, t * 1.6); flock(G, 5, Y(300), .3, -1); G.style(); pass(G, 'cloud', .7, 1.7, 1120, 700, 420, 80); pass(G, 'cloud', .85, 1.6, 300, 420, -500, -50); },
    'a-years'(G) { if (middle(G)) stars(G, 60, 0, 900, .8); lights(G, 90, p => .08 + p * p * .9, 3); },
    'a-why'(G) { if (middle(G)) { stars(G, 60, 0, 900, .8); } lights(G, 34, () => .8, 21); },
    'a-who'(G) { if (middle(G)) stars(G, 60, 0, 900, .8); lights(G, 34, p => .8 - p * .5, 47); }
  });

  /* ---------- themes: the dragon holds the scroll while you read it ---------- */
  S['t-bench'] = { intro: 2.4, rest: .3, points: P => {
    if (P.flow) { const l = [[1500, 200, -900], [1250, 130, -300], [1000, 190, 60, { v: 0 }], [1180, 420, 130], [1420, 520, 60]]; P.all('.track').forEach((e, i) => { const a = x => i % 2 ? x : 1 - x; l.push(P.pin(e, a(-.1), -.09, -40), P.pin(e, a(.3), -.075, 40, { v: true }), P.pin(e, a(.72), -.085, 20), P.pin(e, a(1.08), -.03, -60), P.pin(e, a(1.0), .3, -200), P.pin(e, a(1.02), .74, -200)); }); return l; }
    const e = P.all('.track.on')[0], p = (x, y, z, o) => P.pin(e, x, y, z, { at: 0, ...o }); return [[1240, 260, -3400], [1440, 200, -2300], [1500, 90, -1200], p(1.2, .02, -420), p(.95, .14, -330), p(.55, .24, -300), p(.16, .3, -260), p(-.07, .42, -130), p(-.125, .7, 40, { n: 1 }), p(-.02, .97, 180, { n: 1 }), p(.24, 1.065, 210, { n: 1 }), p(.52, 1.075, 200, { n: 1 }), p(.84, 1.04, 180, { n: 1 }), p(1.12, .92, 150, { n: 1 }),
      p(1.24, .69, 130, { v: 0, n: 1, look: [-.86, -.32, .4] }), p(1.235, .67, 135, { v: .5, n: 1, look: [-.86, -.32, .4] }), p(1.2, .36, 160), p(1.0, .06, 220), p(.5, -.1, 200, { at: .2 })]; },
    suns: P => [{ ground: R, sun: W, z: -600, way: P.flow ? [[-1, 1130, 200, 84], [.1, 1130, 200, 84], [.5, 1130, 60, 0]] : [[-1, 1330, 590, 152], [.35, 1330, 590, 152], [.85, 1330, 500, 0]] }] };
  A['t-bench'] = G => {
    const { X, Y, u, t } = G, st = G.state.bench, box = G.boxes('track'); if (middle(G)) { hills(G, G.h * 1.01, .8, -5000, .82, t * 1.4); flock(G, 3, G.h * .2, .3, 1, -2400); }
    if (!st || !box.length) return; const e = t - st.at; if (G.sh < G.h * 1.2) { const b = box[st.on], k = G.mix(2.1, 1.05, G.ss(.12, .3, e)) * u * .7; G.style(0, G.ss(.12, .2, e)); G.put('seal' + st.on, b.x + b.w - 10 * u, b.y - G.oyCam() + 70 * u, -27 * u, k, .1 - .03 * (st.on % 4)); G.style(); }
    const flow = G.sh > G.h * 1.2; for (const w of G.words(G.i)) { const i = w.track; if (i === undefined) continue; const on = i === st.on && !flow; w.show += ((on || flow ? 1 : .55) - w.show) * min(1, G.dt * 9); }
  };
  window.CAST.wires.push((G, wake) => {
    const rows = [...document.querySelectorAll('.list a')], tracks = [...document.querySelectorAll('.track')]; if (!rows.length) return; const flow = () => getComputedStyle(tracks[0]).position === 'relative';
    const name = () => G.words(G.find('t-bench')).forEach(w => { const i = rows.findIndex(r => r.contains(w.el)); if (i >= 0) w.track = i; });
    const pick = (i, keep) => { G.state.bench = { on: i, at: G.t }; name(); tracks.forEach((a, n) => { a.classList.toggle('on', n === i); a.classList.toggle('off', n !== i && !flow()); }); rows.forEach((r, n) => { r.setAttribute('aria-current', n === i); const w = G.words(G.find('t-bench')).find(q => r.contains(q.el)); if (w) w.to = n === i && !flow() ? 1 : 0; }); if (!keep) history.replaceState(history.state, '', '#' + tracks[i].id); wake(); };
    rows.forEach((r, i) => { r.onclick = e => { if (flow()) return; e.preventDefault(); pick(i); }; }); pick(max(0, tracks.findIndex(a => '#' + a.id === location.hash)), true); addEventListener('resize', () => setTimeout(() => rows[0].isConnected && pick(G.state.bench ? G.state.bench.on : 0, true), 80));
  });

  /* ---------- rewards ---------- */
  Object.assign(S, {
    'r-open': { intro: 2.8, rest: .3, points: P => { const e = P.all('.sum')[0], p = (x, y, z, o) => P.pin(e, x, y, z, { at: 0, ...o }); return [[-100, 700, -3400], [260, 760, -2600], [760, 740, -1700], [1240, 640, -900], [1560, 420, -300], p(1.12, .1, 20), p(1.0, .32, -90, { n: 1 }), p(.94, .76, -80, { n: 1 }), p(.85, 1.02, 50, { n: 1 }), p(.73, .8, -100, { n: 1 }), p(.67, .3, -130, { n: 1 }), p(.58, .02, -60, { n: 1 }), p(.47, .3, -130, { n: 1 }), p(.42, .76, -110, { n: 1 }), p(.36, 1.08, 40, { n: 1 }),
        p(P.vh < 560 ? .8 : .42, 1.32, 90, { v: 0, look: [1, .05, .15], N: [900, 640, 60] }), p(P.vh < 560 ? .81 : .43, 1.29, 95, { v: .5, look: [1, .05, .15], N: [905, 625, 65] }), p(.7, 1.45, 200, { at: .05 }), p(1.0, 1.3, 260, { at: .3 }), p(1.2, 1.0, 200, { at: .6 })]; },
      suns: [{ ground: W, sun: R, x: 900, y: 610, r: 170, z: -300, swell: [.62, 1.12], N: { x: 1010, y: 560, r: 165 } }] },
    'r-gifts': { points: P => { const g = P.all('.gifts li'), h = P.all('.title .l')[0], l = [P.pin(h, 1.3, -1.1, -40), P.pin(h, .98, .2, -190)]; g.forEach((e, i) => { if (P.tall && i % 2) return; l.push(P.pin(e, P.tall ? 1.6 : .9, P.tall ? .1 : i % 2 ? .06 : .3, -160, i === 0 ? { v: true, early: .1 } : {}), P.pin(e, P.tall ? 1.1 : 1.05, P.tall ? .42 : i % 2 ? .34 : .08, -170)); }); return l; } },
    'r-wall': { points: P => { const w = P.all('.wall li'), c = P.tall ? 2 : 4, l = []; for (let r = 0; r < 12 / c; r++) { const a = w[r * c], b = w[r * c + c - 1], f = r % 2 ? [b, a] : [a, b], s = r % 2 ? 1 : 0; l.push(P.pin(f[0], s ? 1.25 : -.25, -.3, r ? 40 : -190, { v: true, early: .22 }), P.pin(f[0], .5, 1.0, -150), ...(c > 2 ? [P.pin(w[r * c + (s ? 2 : 1)], .5, -.1, -160), P.pin(w[r * c + (s ? 1 : 2)], .5, 1.05, -160)] : []), P.pin(f[1], .5, P.tall ? .1 : -.05, -150), P.pin(f[1], s ? -.3 : 1.3, .55, 60)); } return l; } }
  });
  const swing = (st, i, push, dt, live) => { const s = st[i] || (st[i] = { a: 0, v: 0 }); s.v += (push - s.a) * 26 * dt - s.v * 2.4 * dt; s.a = max(-.8, min(.8, s.a + s.v * dt)); return live ? s.a : 0; };
  const line = (G, y, x0 = -20, x1 = G.w + 20, sag = 26) => G.rope(G.ground() === W ? 'ink' : 'paper', x0, y, x1, y, 2.6 * G.u, -24 * G.u, sag * G.u);
  Object.assign(A, {
    'r-open'(G) { const { Y, u, t } = G, w = G.word('sum'); if (w) { const st = G.state.sum || (G.state.sum = { t: t }), e = G.live ? G.ss(.2, 2.4, t - st.t) : 1; w.value = floor(250000 * e); } if (G.ground() === W) hills(G, Y(905), .8, -4000, .8, t * 1.6); flock(G, 3, Y(560), .3, -1); G.style(); pass(G, 'cloud', .75, 1.7, 420, 640, 420, 80); },
    // the rewards hang on a line. Push them
    'r-gifts'(G) {
      const { u, t, hand } = G, st = G.state.gifts || (G.state.gifts = []), names = ['shirt', 'pouch', 'coin', 'medal'], b = G.boxes('gift'), cols = G.tall ? 2 : 4; if (middle(G)) hills(G, G.h * 1.01, .8, -5000, .82, t * 1.4);
      G.style(); for (let r = 0; r < b.length / cols; r++) line(G, b[r * cols].y - G.oyCam() + 8 * u);
      b.forEach((q, i) => { const k = (G.tall ? 1.12 : 1.42) * u, x = q.x + (G.tall ? .4 : .32) * q.w, m = x / G.w * 2 - 1, y = q.y - G.oyCam() + 8 * u + 26 * u * (1 - m * m), top = y + 34 * u, over = abs(hand.x - x) < 90 * u && hand.y > y && hand.y < y + 260 * u, a = swing(st, i, (over ? -hand.vx * .02 : 0) + sin(t * 1.1 + i * 1.8) * .05, G.dt, G.live); if (y > G.h + 60 || y < -340 * u) return; const dx = -sin(a) * 34 * u; G.rope(G.ground() === W ? 'ink' : 'paper', x, y, x + dx, y + cos(a) * 34 * u, 2 * u, -23 * u); G.box('red', x - 5 * u, y - 7 * u, 10 * u, 18 * u, -21 * u); G.put(names[i], x + dx, top, -22 * u, k, a, 1, .5, .02); });
    },
    // prints that turn back into photographs when you point at them. On phones the ones in the middle do it by themselves
    'r-wall'(G) {
      const { u, t, hand } = G, st = G.state.wall || (G.state.wall = []), b = G.boxes('shot'), cols = G.tall ? 2 : 4; if (middle(G)) hills(G, G.h * 1.01, .8, -5000, .82, t * 1.4);
      G.style(); for (let r = 0; r < b.length / cols; r++) line(G, b[r * cols].y - G.oyCam() - 34 * u, -20, G.w + 20, 18);
      b.forEach((q, i) => {
        const y = q.y - G.oyCam(); if (y > G.h + 60 || y + q.h < -80) return; const x = q.x + q.w / 2, a = swing(st, i, sin(t * 1.05 + i * 1.7) * .022 + (abs(hand.x - x) < q.w / 2 && hand.y > y && hand.y < y + q.h ? -hand.vx * .006 : 0), G.dt, G.live), c = cos(a), s = sin(a), y0 = y - 30 * u, P = (px, py) => [x + px * c - py * s, y0 + px * s + py * c], w = q.w / 2, d = 30 * u, pad = 8 * u, over = hand.on && abs(hand.x - x) < w && hand.y > y && hand.y < y + q.h || G.tall && abs(y + q.h / 2 - G.h * .5) < q.h * .62;
        st[i].h = (st[i].h || 0) + ((over ? 1 : 0) - (st[i].h || 0)) * min(1, G.dt * 6); const sheet = (col, m, z) => { const p = [...P(-w - m, d - m), ...P(w + m, d - m), ...P(-w - m, d + q.h + m), ...P(w + m, d + q.h + m)]; G.cloth(col, 1, (j, o) => { for (let n = 0; n < 4; n++) o[n] = p[j * 4 + n]; }, z * u); return p; };
        const z = 8 + i * .1; G.style(); for (const e of [-.62, .62]) { const p = P(w * e, d - pad); G.rope('paper', x + w * e, y0 - 2 * u, p[0], p[1], 2 * u, (z - .4) * u); } sheet('ink', pad + 3.2 * u, z); sheet('paper', pad, z + .02); G.photo(i, sheet('ink', 0, z + .03), 9.9 * u, st[i].h); for (const e of [-.62, .62]) { const p = P(w * e, d - pad); G.box('red', p[0] - 4 * u, p[1] - 5 * u, 8 * u, 15 * u, 10.5 * u); }
      });
    }
  });

  /* ---------- schedule: up the castle, one floor for every date. The camera climbs while the text scrolls on ---------- */
  const keep = o => o.tall ? { x: 1104, foot: .95, k: 1.02, floors: 17 } : { x: o.slim ? 1120 : 1140, foot: .895, k: .86, floors: 13 }, tallness = (o, uk) => (104 + o.floors * 108 + 210) * o.k * uk;
  S['c-climb'] = { intro: 2.8, rest: 0, lift: P => { const o = keep(P); return [0, P.H, tallness(o, P.uk) + (1 - o.foot) * P.vh + 60]; },
    points: P => {
      const o = keep(P), U = P.uk, foot = (o.foot * P.vh - P.vh / 2) / U + 450, l = [[300, 200, -3600], [600, 260, -2800], [1000, 200, -2000], [1420, 260, -1200], [1560, 480, -500]], n = P.H - .9; // one turn round the keep for every floor
      for (let q = .06, i = 0; q < n; q += .088, i++) { const y = (P.tall ? 560 : 560) - 60 * min(1, q) - P.fall(q) / U, h = (foot - y) / o.k, r = max(118, 330 - h * (P.tall ? .115 : .155)), a = (P.tall ? 1.75 : 2.5) + (q - .96) / .96 * PI * 2; l.push([o.x + r * o.k * cos(a), y, r * .92 * o.k * sin(a), { fix: 1, w: 1, c: 1, m: .74, a: .4, v: q }]); }
      return l; },
    suns: [{ ground: K, sun: R, x: 1010, y: 400, r: 250, z: -3000, swell: [.42, .98], N: { x: 1130, y: 330, r: 190 } }] };
  A['c-climb'] = G => {
    const { u, t, q } = G, o = keep(G), s = (G.K(1720) - G.K(720)) / 1000, y = G.h * o.foot + G.oy + G.up, H = tallness(o, s); if (middle(G) || G.q < 0) { if (G.ground() === K) stars(G, 60, 0, 900, .9); hills(G, G.h * 1.0 + G.clamp((y - G.h * o.foot) * .32, 0, G.h * .5), .9, -4600, .8, t * 1.3); }
    flock(G, 4, G.h * .3, .32, -1, -2200); for (const [x, w, z, at] of G.tall ? [[1330, 700, -2100, .3], [1500, 620, 480, .5], [980, 520, -1900, .74], [1420, 640, 520, .97]] : [[760, 420, -2100, .3], [1340, 700, -1800, .5], [1420, 460, 480, .7], [1130, 560, 520, .96]]) { const r = RECT.cloud, k = w * max(G.w / 1440, u * .8) / r[6]; G.style(z < 0 ? .3 : 0); G.put('cloud', G.X(x) + sin(t * .1 + x) * 40 * u, y - H * at + (z > 0 ? (y - G.h * at) * .1 : 0), z * u, k); }
    G.style(); if (y - H < G.h * 1.2) castle(G, G.K(o.x), y, o.k * s, { floors: o.floors, wings: !G.slim, turn: .62 - q * .34 + sin(t * .13) * .02, z: -30 * u });
  };

  /* ---------- sponsors: through the gate, and along the banners ---------- */
  Object.assign(S, {
    's-open': { intro: 2.8, rest: .3, points: [
      [1060, 470, -4600, { N: [980, 480, -4600] }], [1060, 500, -3000, { N: [980, 500, -3000] }], [1060, 560, -1500, { N: [980, 540, -1500] }], [1060, 620, -640, { N: [980, 580, -640] }], [1056, 640, -70, { N: [975, 600, -70] }], [985, 660, 210, { N: [860, 650, 160] }], [820, 650, 300, { N: [560, 680, 220] }], [620, 590, 230, { N: [250, 640, 180] }], [500, 480, 70, { N: [120, 530, 60] }], [560, 372, -50, { N: [230, 420, -20] }], [690, 330, 30, { N: [390, 372, 30] }],
      [770, 338, 80, { v: 0, look: [1, .06, .1], N: [470, 372, 80] }], [782, 322, 85, { v: .5, look: [1, .06, .1], N: [482, 358, 85] }], [1000, 330, 200], [1240, 480, 300, { at: .15 }], [1420, 640, 260, { at: .4 }]],
      suns: [{ ground: W, sun: K, x: 1060, y: 420, r: 236, z: -900, swell: [.62, 1.12], N: { x: 980, y: 455, r: 168 } }] },
    's-tiers': { points: P => { const h = P.all('.title .l')[0], b = P.all('.tier'), c = P.tall ? 2 : 5, l = [P.pin(h, 1.35, -.9, 60)]; b.forEach((e, i) => { const r = floor(i / c) % 2; l.push(P.pin(e, r ? .3 : .55, P.tall ? 1.0 : 1.05, i % 2 ? 120 : -150, i % c === 0 ? { v: true, early: .1 } : {})); }); const z = b[b.length - 1]; l.push(P.pin(z, 1.5, 1.1, 90), P.pin(z, 1.1, P.tall ? 1.5 : 1.75, -100)); return l; } },
    's-wall': { points: P => { const h = P.all('.title .l')[0], b = P.all('.roll'), l = [P.pin(h, 1.5, .1, 60, { v: true, early: .2 })]; b.forEach((e, i) => { l.push(P.pin(e, 1.03, .06, -170), P.pin(e, 1.055, .3, 40), P.pin(e, .97, .55, -190), P.pin(e, .4, .8, -230), P.pin(e, -.05, .9, -40, { v: true, early: .1 }), P.pin(e, .12, 1.05, 130), P.pin(e, .5, 1.09, 100)); }); return l; } }
  });
  Object.assign(A, {
    's-open'(G) { const { X, Y, u, t } = G; if (G.ground() !== W) return; hills(G, Y(905), .8, -4000, .8, t * 1.6); flock(G, 3, Y(200), .3, -1); G.style(); const x = X(G.tall ? 980 : 1060), y = Y(G.tall ? 770 : 894), k = (G.tall ? 1.6 : 2.02) * u; G.put('gate', x, y, -60 * u, k, 0, 1, .5, 1); for (const s of [-1, 1]) lantern(G, x + s * 118 * k, y - 214 * k, -58, .5 * k / u * .62 * u, s + 1, false); pass(G, 'cloud', .7, 1.7, 420, 660, 420, 80); },
    's-tiers'(G) { if (middle(G)) stars(G, 60, 0, 900, .8); lights(G, 26, () => .8, 61); },
    's-wall'(G) { if (middle(G)) stars(G, 60, 0, 900, .8); lights(G, 30, () => .8, 83); }
  });

  /* ---------- partners: a pine, a white sun ---------- */
  Object.assign(S, {
    'p-open': { intro: 2.8, rest: .3, points: [
      [1500, 240, -3600], [1250, 200, -2700], [880, 260, -1800], [600, 420, -1000], [560, 590, -420, { N: [420, 540, -420] }], [740, 700, -80, { N: [560, 640, -80] }], [1010, 706, 120, { N: [860, 652, 120] }], [1240, 620, 150, { N: [1130, 590, 140] }], [1330, 480, 10, { N: [1250, 490, 10] }], [1230, 372, -140, { N: [1190, 392, -140] }], [1060, 372, -90, { N: [1010, 376, -90] }],
      [930, 436, 50, { v: 0, look: [-1, .1, .14], N: [860, 426, 50] }], [920, 418, 55, { v: .5, look: [-1, .1, .14], N: [852, 412, 55] }], [760, 470, 180], [520, 600, 280, { at: .2 }], [220, 640, 240, { at: .45 }]],
      suns: [{ ground: R, sun: W, x: 1010, y: 440, r: 240, z: -900, swell: [.62, 1.12], N: { x: 960, y: 455, r: 175 } }] },
    'p-list': { points: P => { const l = []; P.all('.mate .paper').forEach((e, i) => { const r = i % 2, a = q => r ? 1 - q : q; l.push(P.pin(e, a(-.17), -.12, 120, { v: true, early: .34 }), P.pin(e, a(.03), .3, -150), P.pin(e, a(.34), .66, -190), P.pin(e, a(.56), 1.06, -50)); l.push(...(P.tall ? [P.pin(e, a(.95), 1.2, -210), P.pin(e, a(1.12), 1.7, -240), P.pin(e, a(1.1), 2.6, -240)] : [P.pin(e, a(.84), 1.3, 110), P.pin(e, a(1.4), 1.44, 140), P.pin(e, a(2.0), 1.36, 150)])); }); return l; } }
  });
  Object.assign(A, {
    'p-open'(G) { const { X, Y, u, t } = G; if (G.ground() !== R) return; hills(G, Y(905), .8, -4000, .82, t * 1.6); flock(G, 4, Y(250), .32, 1); G.style(); const k = (G.tall ? 1.5 : 2.05) * u, b = sin(t * .6) * .008; G.put('pine', G.w + 40 * u, Y(G.tall ? 752 : 812), -20 * u, k, b, -1, .02, .98); pass(G, 'cloud', .7, 1.7, 420, 660, 420, 80); },
    'p-list'(G) { const { u, t } = G; if (!middle(G)) return; hills(G, G.h * 1.01, .8, -5000, .84, t * 1.4); for (const [x, s, i] of [[1420, 1, 0], [1462, .84, 1], [30, .8, 2]]) { if (G.tall && i !== 1) continue; G.style(.5 + i * .1); const w = sin(t * .6 + i) * .012; for (let j = 0; j < 3; j++) G.put('bamboo', G.X(x) + w * (2 - j) * 500 * u, G.h * 1.05 - j * 512 * s * u, (-3000 - i) * u, s * u, w, 1, .5, 1); for (let j = 0; j < 3; j++) G.put('leaves', G.X(x) - 6 * u, G.h * (.2 + j * .24 + i * .06), (-2990 - i) * u, .8 * s * u, sin(t * .9 + j + i) * .09, j % 2 ? 1 : -1, .03, .1); } G.style(); }
  });

  /* ---------- the team: until there are photographs, a builder in a straw hat stands in for everyone. Point at one and the hat comes off ---------- */
  const person = (G, x, y, k, i, tip, z, rim) => { const { t, u } = G, b = sin(t * 1.7 + i * 2) * .8 * k, nod = sin(t * (1.1 + i * .07) + i) * .035; G.style(0, 1, rim); G.put('cape', x, y + b, z * u, .92 * k, 0, 1, .5, 1); G.put('head', x, y + b - 106 * k, (z + .4) * u, .74 * k, nod + tip * .06, 1, .5, .9); G.put('hat', x + tip * 34 * k, y + b - 140 * k - tip * 44 * k, (z + .8) * u, k, nod * 1.4 + tip * .5, 1, .5, .7); };
  const thing = (G, x, y, k, i, z, rim) => { const { t, u } = G; G.style(0, 1, rim); switch (i % 6) { case 0: G.put((floor(t * 1.4 + i) & 1) ? 'laptopA' : 'laptopB', x + 78 * k, y, (z + 2) * u, .6 * k, 0, 1, .5, 1); break; case 1: lantern(G, x - 74 * k, y - 118 * k, z - 1, .42 * k, i, true); break; case 2: G.put('tea', x + 82 * k, y, (z + 2) * u, .5 * k, 0, 1, .5, 1); break; case 3: G.put('drone', x + 66 * k + sin(t * .9) * 12 * k, y - 206 * k + sin(t * 2) * 5 * k, (z - 1) * u, .46 * k, cos(t * .9) * .1); break; case 4: G.put(sin(t * .8 + i) > .3 && floor(t * 5) & 1 ? 'robotB' : 'robotA', x + 84 * k, y, (z + 2) * u, .6 * k, 0, 1, .5, 1); break; case 5: G.put('craneBody', x - 92 * k, y, (z - 2) * u, .5 * k, 0, 1, .5, 1); G.put('craneNeck', x - 86 * k, y - 101 * k, (z - 1) * u, .5 * k, sin(t * .8) * .05, 1, 40 / 170, 168 / 190); } G.style(); };
  Object.assign(S, {
    'm-open': { intro: 2.8, rest: .3, points: [
      [-100, 300, -3600], [300, 240, -2800], [820, 220, -2000], [1300, 300, -1200], [1540, 420, -500], [1500, 560, -40], [1330, 600, 160, { N: [1300, 640, 140] }], [1130, 560, 120, { N: [1060, 640, 120] }], [960, 440, -40, { N: [760, 560, -40] }], [890, 300, -120, { N: [700, 450, -120] }], [950, 200, -60, { N: [800, 372, -60] }], [1050, 194, 40, { N: [930, 372, 50] }],
      [1140, 270, 90, { v: 0, look: [.72, .55, .42], N: [1040, 440, 90] }], [1142, 255, 95, { v: .5, look: [.72, .55, .42], N: [1042, 428, 95] }], [1300, 420, 260], [1200, 700, 360, { at: .2 }], [800, 820, 380, { at: .4 }], [300, 760, 260, { at: .6 }]],
      suns: [{ ground: K, sun: R, x: 1080, y: 500, r: 270, z: -900, swell: [.62, 1.12], N: { x: 980, y: 560, r: 185 } }] },
    'm-crew': { points: P => { const b = P.all('.crew li'), c = P.tall ? 2 : 4, l = []; for (let r = 0; r < b.length / c; r++) { const a = b[r * c], z = b[min(b.length - 1, r * c + c - 1)], f = r % 2 ? [z, a] : [a, z], s = r % 2; l.push(P.pin(f[0], s ? 1.3 : -.3, .1, 60, { v: true, early: .2 }), P.pin(f[0], s ? .55 : .45, .5, -260)); if (c > 2) l.push(P.pin(b[r * c + (s ? 2 : 1)], .5, .12, -300), P.pin(b[r * c + (s ? 1 : 2)], .5, .52, -300)); l.push(P.pin(f[1], .5, .16, -260), P.pin(f[1], s ? -.4 : 1.4, .5, -20), P.pin(f[1], s ? -.3 : 1.3, .95, 140)); } return l; } }
  });
  Object.assign(A, {
    'm-open'(G) { const { X, Y, u, t } = G; if (G.ground() !== K) return; stars(G, 70, 0, 900, .9); hills(G, Y(905), .8, -4000, .8, t * 1.6); const n = G.tall ? 4 : 5, k = (G.tall ? .92 : 1.12) * u; for (let i = 0; i < n; i++) { const x = X(G.tall ? 640 + i * 215 : 838 + i * 140); person(G, x, Y(G.tall ? 740 : 862) + (i % 2) * 8 * u, k * (1 + .06 * (i % 3 - 1)), i, G.ss(.86, 1, sin(t * .7 - i * .55)), 6 + i * 2, 1); } G.style(); pass(G, 'cloud', .7, 1.7, 420, 660, 420, 80); },
    'm-crew'(G) {
      const { u, t, hand } = G, st = G.state.crew || (G.state.crew = []); if (middle(G)) { hills(G, G.h * 1.01, .8, -5000, .82, t * 1.4); flock(G, 3, G.h * .14, .3, -1, -2400); }
      G.boxes('crew').forEach((q, i) => { const y = q.y - G.oyCam() + G.h * (G.tall ? .25 : .4) - 9 * u; if (y < -40 || y - 300 * u > G.h) return; const x = q.x + q.w / 2, over = abs(hand.x - x) < q.w / 2 && hand.y > y - 260 * u && hand.y < y + 100 * u, k = (G.tall ? 1.25 : 1.46) * u; st[i] = (st[i] || 0) + ((over ? 1 : 0) - (st[i] || 0)) * min(1, G.dt * 9); person(G, x, y, k, i, st[i], -40 + (i % 4) * 3, 1); thing(G, x, y, k, i, -40 + (i % 4) * 3, 1); });
    }
  });

  /* ---------- the brochure opens and the dragon comes out ---------- */
  S['b-open'] = { intro: 2.6, rest: .3, points: [
    [1010, 640, 0, { N: [820, 730, 0] }], [1130, 620, 10, { N: [960, 710, 10] }], [1262, 560, 60, { N: [1120, 655, 60] }], [1370, 560, 110, { N: [1290, 680, 100] }], [1400, 680, 130, { N: [1320, 785, 110] }], [1290, 790, 170, { N: [1140, 868, 150] }], [1080, 812, 200, { N: [760, 878, 170] }], [860, 762, 160, { N: [420, 830, 130] }], [760, 620, 20, { N: [270, 730, 20] }], [790, 440, -80, { N: [290, 625, -60] }], [880, 300, -60, { N: [410, 560, -40] }], [990, 224, 20, { N: [560, 548, 20] }],
    [1080, 226, 70, { v: 0, look: [.95, .2, .25], N: [690, 566, 70] }], [1086, 211, 75, { v: .5, look: [.95, .2, .25], N: [694, 556, 75] }], [1240, 200, 120]], suns: P => [{ ground: W, sun: R, z: -900, way: P.tall ? [[-1, 960, 620, 160], [.35, 960, 620, 160], [.8, 960, 560, 0]] : [[-1, 1110, 420, 226], [.35, 1110, 420, 226], [.8, 1110, 370, 0]] }] };
  A['b-open'] = G => {
    const { X, Y, u, t } = G, st = G.state.book || (G.state.book = { t }), open = G.ss(.2, 1.5, G.live ? t - st.t : 9), k = (G.tall ? .78 : 1) * u, w = 316 * k, h = 446 * k, c = cos(-.3), s = sin(-.3), sx = X(G.tall ? 960 : 1120) - w * .52, y0 = Y(G.tall ? 735 : 600); if (G.ground() === W) hills(G, Y(905), .8, -4000, .8, t * 1.6); flock(G, 3, Y(180), .3, -1);
    // every leaf hangs on the spine. a: how far it is turned, 0 closed
    let a = 0; const at = (o, i, d, v) => { const lx = d * w * cos(a), lz = d * w * sin(a); o[i] = sx + lx * c + lz * s; o[i + 1] = y0 + (v - .5) * h; o[i + 2] = -60 * u + lz * c - lx * s; };
    const patch = (name, d0, d1, v0, v1, order) => G.strip3(name, 1, (i, o) => { at(o, 0, d0 + (d1 - d0) * i, v0); at(o, 3, d0 + (d1 - d0) * i, v1); }, order * u), turn = (q, z) => { a = q; G.key = z * u; };
    G.style(); for (const n of [2, 1, 0]) { turn(-.012 * n, -70 - n * 3); patch('ink', -.004, 1.012 + n * .012, -.008 + n * .008, 1.008 + n * .008, 0); patch('paper', .008, 1 + n * .012, n * .008, 1 + n * .008, 1); }
    patch('red', .1, .52, .1, .17, 2); for (let r = 0; r < 9; r++) patch('ink', .1, [.9, .9, .62][r % 3], .24 + r * .072, .252 + r * .072, 2);
    // one page lifts now and then
    turn(.05 + open * (.3 + .16 * sin(t * .8)), 4); patch('ink', 0, 1.008, -.004, 1.006, 0); patch('paper', .01, .996, .008, .992, 1); for (let r = 0; r < 9; r++) patch('ink', .1, [.9, .74, .9][r % 3], .12 + r * .085, .132 + r * .085, 2);
    // the cover: the drawn dragon before a red sun
    turn(.02 + open * (.86 + .07 * sin(t * .8 + .6)), 130); patch('paper', -.02, 1.036, -.018, 1.018, 0); patch('ink', -.01, 1.02, -.01, 1.01, 1); patch('red', .1, .92, .8, .9, 2); patch('paper', .1, .62, .925, .94, 2); patch('dragon', .1, .94, .2, .68, 3); G.key = null; G.style();
  };

  /* ---------- contact: a crane takes your letter to the castle ---------- */
  S['x-open'] = { intro: 2.8, rest: .3, points: [
    [200, 300, -3600], [500, 220, -2900], [900, 200, -2200], [1280, 280, -1500], [1500, 420, -900], [1440, 560, -520, { N: [1420, 660, -520] }], [1220, 610, -300, { N: [1180, 735, -300] }], [980, 560, -180, { N: [900, 720, -180] }], [860, 420, -160, { N: [700, 650, -160] }], [900, 270, -120, { N: [780, 570, -120] }], [1040, 190, -40, { N: [920, 536, -40] }],
    [1160, 214, 40, { v: 0, look: [.9, .3, .3], N: [1040, 560, 40] }], [1166, 198, 45, { v: .5, look: [.9, .3, .3], N: [1046, 548, 45] }], [1330, 260, 60]], suns: P => [{ ground: R, sun: W, z: -900, way: P.tall ? [[-1, 1090, 640, 170], [.35, 1090, 640, 170], [.8, 1090, 560, 0]] : [[-1, 1130, 400, 222], [.35, 1130, 400, 222], [.8, 1130, 340, 0]] }] };
  A['x-open'] = G => {
    const { X, Y, u, t } = G, k = (G.tall ? .42 : .5) * u, cx = X(G.tall ? 1100 : 1150), foot = Y(G.tall ? 850 : 842); hills(G, Y(905), .86, -4000, .8, t * 1.6); G.style(); castle(G, cx, foot, k, { floors: 6, wings: true, turn: -.42 + sin(t * .13) * .03, z: -120 * u }); G.sea(Y(858), 34 * u, 420 * u, { ink: .85, drift: t * 8, last: 1 });
    // out of the letter box at the left, across the page, down to the castle
    const p = wrap(t * .085), e = G.ss(0, 1, p), x = G.mix(X(-160), cx - 20 * u, e), y = G.mix(Y(G.tall ? 800 : 700), foot - 330 * k, e) - sin(p * PI) * 250 * u, s = (G.mix(.62, .26, e)) * u * (G.tall ? 1.15 : 1), a = -.2 * cos(p * PI); G.style(0, G.clamp(p * 14) * G.clamp((1 - p) * 14)); crane(G, x, y, -30 - 60 * e, s, 1, 1, a); G.put('letter', x + 128 * s, y + 46 * s + sin(t * 3) * 3 * s, (-29 - 60 * e) * u, .5 * s, sin(t * 2.4) * .12, 1, .5, 0); G.style();
  };
})();
