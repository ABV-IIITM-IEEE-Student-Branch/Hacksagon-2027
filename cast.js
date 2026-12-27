/* The cast: what every character on every screen does. The drawings live on one sheet, assets/ink.webp.
   Each function runs only while its screen is in view. q = how far that screen has been scrolled, t = time in seconds. */
window.CAST = (() => {
  const RECT = /*rects*/{"ridge":[0,0,1024,240,0,0,1024,240,1],"pagoda":[0,245,384,581,1,-4,392,573,1],"cloud":[1029,0,563,193,1,4,576,210,1],"dragon":[389,245,538,432,-4,-4,530,424,1],"bamboo":[932,245,63,424,-4,-4,55,416,0.8],"pine":[0,831,380,185,-4,28,376,224,0.8],"koiDragon":[385,831,380,129,3,5,386,140,0.82],"boat":[1597,0,336,216,6,13,342,225,0.9],"koiWhisker":[389,682,321,129,3,1,328,132,0.82],"koi":[715,682,298,129,3,-3,301,123,0.82],"gate":[1000,245,297,279,-1,-1,296,277,0.86],"craneMid":[1302,198,280,121,0,97,279,284,0.86],"craneUp":[1587,221,269,220,11,-2,279,284,0.86],"craneDown":[1302,324,269,171,11,117,279,284,0.86],"rod":[1029,198,246,37,-3,-4,240,31,0.8],"craneBody":[1861,221,148,211,-4,50,198,258,0.86],"cheer":[770,816,196,203,1,-4,198,195,0.9],"lantern":[971,816,94,196,1,-4,96,190,1],"drone":[1861,437,176,77,-4,3,168,80,1],"cape":[1576,446,174,154,1,6,176,160,1],"leaves":[1000,529,166,123,-2,10,176,152,0.8],"tea":[1018,657,166,71,-3,10,160,82,1],"craneNeck":[1070,733,129,158,11,7,147,164,0.86],"enso":[1189,529,153,148,6,8,160,160,0.8],"hat":[1070,896,150,82,1,1,152,86,1],"laptopA":[1347,500,138,95,-4,1,130,96,1],"laptopB":[1347,600,138,95,-4,1,130,96,1],"robotA":[1204,682,134,137,0,-3,138,130,1],"robotB":[1225,824,126,137,0,-3,138,130,1],"seal0":[1343,700,119,119,-1,-1,117,117,0.78],"seal1":[1356,824,119,119,-1,-1,117,117,0.78],"seal2":[1467,700,119,119,-1,-1,117,117,0.78],"seal3":[1480,824,119,119,-1,-1,117,117,0.78],"seal4":[1591,605,119,119,-1,-1,117,117,0.78],"seal5":[1755,519,119,119,-1,-1,117,117,0.78],"seal6":[1879,519,119,119,-1,-1,117,117,0.78],"seal7":[1604,729,119,119,-1,-1,117,117,0.78],"seal8":[1604,853,119,119,-1,-1,117,117,0.78],"seal9":[1728,643,119,119,-1,-1,117,117,0.78],"steam":[1490,500,48,93,3,4,56,100,1],"head":[1490,605,58,84,7,4,72,90,1],"skyLantern":[1938,0,66,76,1,-1,68,76,1],"spark":[1225,966,52,52,-2,-2,48,48,1],"petal":[2003,519,40,38,0,0,40,40,1]}/*end*/;
  const rnd = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, wrap = x => x - Math.floor(x), { sin, cos, floor, abs, PI, min, max } = Math;
  const flap = (t, p = 0) => ['craneUp', 'craneMid', 'craneDown', 'craneMid'][floor(t * 6 + p) & 3];
  // something that rises past while the page changes: from below the screen at q0 to above it at q1
  const pass = (G, name, q0, q1, x, w, z, dx = 0) => { const p = (G.q - q0) / (q1 - q0); if (p <= 0 || p >= 1) return; const r = RECT[name], k = w * max(G.w / 1440, G.u * .8) / r[6], h = r[7] * k; G.put(name, G.X(x + dx * (p - .5) * 2), G.mix(G.h + h / 2 + 10, -h / 2 - 10, p), z * G.u, k); };
  const hills = (G, y, k, z, fade, drift = 0) => { const w = 1022 * k * G.u; G.style(fade); for (let x = -wrap(drift / w) * w; x < G.w + w; x += w) G.put('ridge', x, y, z * G.u, k * G.u, 0, 1, 0, 1); G.style(); };
  const stars = (G, n, y0, y1, a = 1) => { for (let i = 0; i < n; i++) { const s = (1 + rnd(i + 9) * 1.6) * (G.tall ? .8 : 1); G.style(0, a * (.35 + .65 * abs(sin(G.t * (.4 + rnd(i) * .8) + i * 2.1)))); G.box('paper', rnd(i * 3) * G.w, G.Y(G.mix(y0, y1, rnd(i * 5 + 1))), s, s, -8000 * G.u); } G.style(); };
  const crane = (G, x, y, z, k, dir, i, tilt = 0) => { const glide = sin(G.t * .5 + i * 1.7) > .55; G.put(glide ? 'craneMid' : flap(G.t, i * 1.3), x, y + (glide ? 0 : sin(G.t * 6 * 1.57 + i) * 3 * k), z * G.u, k, tilt * dir, dir); };
  const lantern = (G, x, y, z, k, i, lit) => { G.style(0, 1, G.ground() === 0 ? 1 : 0, lit ? 0 : 1); G.put('lantern', x, y, z * G.u, k, sin(G.t * 1.1 + i * 1.3) * .07 + G.hand.vx * .0006 * max(0, 1 - Math.hypot(G.hand.x - x, G.hand.y - y - 60 * k) / (190 * G.u)), 1, .5, 0); };
  // a fish that follows its own nose along a curve
  const swim = (G, name, x, y, z, k, a, i, wag = 1) => { const r = RECT[name], L = r[2] * k / r[8], c = cos(a), s = sin(a); G.bend(name, 10, (j, o) => { const p = j / 10 - .5, w = sin(G.t * 5.2 * wag + i - (1 - j / 10) * 3.4) * (1 - j / 10) ** 1.5 * L * .085; o[0] = x + c * p * L - s * w; o[1] = y + s * p * L + c * w; }, z * G.u, k); };

  const ACTORS = {
    /* night, a red sun, a quiet sea */
    hero(G) {
      const { X, Y, u, t, q } = G, k = G.tall ? u * 1.3 : u;
      hills(G, Y(866), .46, -700, .83, t * 1.5);
      for (let i = 0; i < 3; i++) { const p = wrap(t * .021 + .3 - i * .045); G.style(.1, 1, 1); crane(G, X(-200 + p * 1840), Y(316 - 150 * sin(p * PI) + i * 40), -640 - i, (.24 - i * .03) * k, 1, i, -.12 * cos(p * PI)); }
      G.sea(Y(846), 27 * k, -80 * u, { ink: .42, drift: t * 5 }); G.style(0, 1, 1); G.put('boat', X(G.tall ? 960 : 1150) - ((t * 5) % 240) * u + 60 * u, Y(853) + sin(t * 1.1) * 3 * u, -60 * u, .36 * k, sin(t * .9 + .6) * .035, -1, .5, .84); G.sea(Y(870), 34 * k, -40 * u, { ink: .6, drift: -t * 7 });
      G.style(); pass(G, 'pagoda', 1.3, 2.42, 250, 340, 200); pass(G, 'cloud', 1.42, 2.28, 1060, 640, 420, 90);
    },
    /* one small lantern for everyone who came */
    crowd(G) {
      const { X, Y, u, t } = G, n = G.tall ? 30 : 48;
      for (let i = 0; i < n; i++) { const d = rnd(i * 3 + 1), p = wrap(rnd(i) + t * (.018 + .022 * (1 - d))); G.style(.12 + .6 * d, G.clamp(p * 8) * G.clamp((1 - p) * 8), 0, 1); G.put('skyLantern', G.w * (rnd(i * 7) * 1.06 - .03) + sin(t * .5 + i) * 16 * u, Y(985 - p * 1130), (-1500 + 1320 * (1 - d)) * u, (.3 + .72 * (1 - d)) * u, sin(t * .7 + i * 2) * .1); }
      G.style(); pass(G, 'cloud', 1.48, 2.32, 330, 820, 760, -60); pass(G, 'cloud', 1.4, 2.5, 1120, 380, -240, 70);
    },
    /* thirty-six hours at one long table */
    hours(G) {
      const { X, Y, u, t, q, mix, ss, clamp } = G, g = G.ground(), night = g === 0, k = G.tall ? u * 1.12 : u, hour = 36 * clamp((q - .1) / 2.62), seats = G.tall ? [210, 720, 1230] : [170, 390, 610, 830, 1050, 1270], floorY = Y(848), rim = night ? 1 : 0;
      const w = G.word('clock'); if (w) w.value = floor(hour + .001);
      if (night) stars(G, 46, 40, 560, ss(1.42, 1.6, q));
      hills(G, Y(760), .8, -3000, g === 2 ? .82 : .78, q * 160 + t);
      // the rope of lanterns: paper by day, lit at night
      const sagY = x => Y(574) + 26 * u * (1 - ((x / G.w) * 2 - 1) ** 2); G.style(0, 1, 0); G.cloth(night ? 'paper' : 'ink', 16, (i, o) => { const x = G.w * i / 16, y = sagY(x); o[0] = x; o[1] = y - 1.2; o[2] = x; o[3] = y + 1.2; }, -420 * u);
      const nl = G.tall ? 4 : 8; for (let i = 0; i < nl; i++) { const x = G.w * (i + .5) / nl; lantern(G, x, sagY(x) - 2, -410, .4 * k, i, night && q > 1.46 + i * .03); }
      // the table and what is on it
      const ty = Y(772); G.style(); G.box('ink', -10, ty - 2 * u, G.w + 20, 17 * u, -300 * u); G.box('paper', -10, ty + 2 * u, G.w + 20, 8.5 * u, -299 * u); for (let x = 60; x < 1440; x += 230) G.box('ink', X(x), ty + 14 * u, 9 * u, 80 * u, -301 * u);
      G.style(0, 1, rim); seats.forEach((x, i) => { G.put((floor(t * 1.4 + i * .6) & 1) ? 'laptopA' : 'laptopB', X(x) + 74 * k, ty, -290 * u, .62 * k, 0, 1, .5, 1); if ((t * 1.8 + i * .4) % 1 < .55) G.box('red', X(x) + (50 + (i * 13 % 30)) * k, ty - 27 * k, 7 * k, 4 * k, -289 * u); });
      const mid = i => X((seats[i] + seats[i + 1]) / 2) + 46 * k; G.put('tea', mid(0) + 26 * k, ty, -288 * u, .5 * k, 0, 1, .5, 1); if (g !== 2) { const s = wrap(t * .35); G.style(0, sin(s * PI) * .8); G.put('steam', mid(0) + 14 * k, ty - (34 + s * 34) * k, -288 * u, .42 * k); }
      G.style(0, 1, rim); const wave = sin(t * .9) > .2 && floor(t * 5) & 1; G.put(wave ? 'robotB' : 'robotA', mid(seats.length - 2) + 22 * k, ty, -288 * u, .56 * k, 0, 1, .4, 1);
      { const a = t * .7, dx = X(1120) + sin(a) * 90 * u, dy = Y(486) + sin(a * 2.3) * 14 * u; G.put('drone', dx, dy, -280 * u, .5 * k, cos(a) * .12); }
      // the builders. The dragon's wind at the last hour takes their hats
      seats.forEach((sx, i) => {
        const x = X(sx), tired = i === 2 || (G.tall && i === 1) ? ss(.86, 1.2, q) * (1 - ss(1.9, 2.15, q)) : 0, up = clamp((q - 2.66 - (seats.length - 1 - i) * .035) / .62), y = floorY + sin(t * 1.7 + i * 2) * .8 * k + tired * 5 * k, nod = sin(t * (1.1 + i * .13) + i) * .035 * (1 - tired) + tired * (.42 + sin(t * 1.2) * .03);
        G.style(0, 1, rim); const hop = up > 0 ? abs(sin(up * 9 + i)) * 16 * k * (1 - up) : 0; if (up > .02) G.put('cheer', x, y - hop, -200 * u, .92 * k, sin(t * 7 + i) * .05 * (1 - up * .6), 1, .5, 1); else G.put('cape', x, y, -200 * u, .92 * k, tired * .05, 1, .5, 1);
        const hy = y - 140 * k - hop; G.put('head', x + tired * 12 * k, hy + 34 * k + tired * 9 * k, -199 * u, .74 * k, nod, 1, .5, .9);
        const fly = up > 0 ? up : 0, side = rnd(i + 3) - .5; G.put('hat', x + tired * 18 * k - fly * (150 + 220 * rnd(i)) * u, hy + (fly ? 0 : 2 * k) - sin(min(1, fly * 1.05) * PI * .62) * (330 + 160 * rnd(i * 2)) * u + tired * 14 * k + fly * fly * 60 * u, (fly ? 330 : -198) * u, k * (1 + fly * .35), nod * 1.4 + fly * (7 + 5 * side) * (i % 2 ? 1 : -1), 1, .5, .7);
      });
      G.style(); G.box('ink', -10, floorY - 2 * u, G.w + 20, 60 * u, -150 * u); G.style(0, 1); G.box('paper', -10, floorY + 3 * u, G.w + 20, 2.4 * u, -149 * u);
      if (g === 1) for (let i = 0; i < 5; i++) { const p = clamp((q - 2.5 - i * .05) / 1.3); if (p > 0 && p < 1) crane(G, X(-150 + p * 1900), Y(430 - 260 * p + i * 34 * (i % 2 ? 1 : -1)), -900 - i, .32 * k, 1, i, -.2); }
    },
    /* the dragon carries the photographs through */
    prints(G) {
      const { X, Y, u, t, q, hand, clamp } = G, k = (G.tall ? 1.35 : 1) * u, st = G.state.prints || (G.state.prints = Array.from({ length: 4 }, () => ({ a: 0, v: 0, x: 0, h: 0 })));
      stars(G, 40, 20, 880, .8); hills(G, Y(905), .62, -5000, .84, t * 2);
      pass(G, 'pagoda', 1.95, 3.15, 1130, 380, -150); pass(G, 'cloud', 2.0, 2.9, 640, 620, 430, -90); for (let i = 0; i < 3; i++) { const p = clamp((q - 1.9 - i * .06) / 1.2); if (p > 0 && p < 1) { G.style(); crane(G, X(1500 - p * 1750), Y(1050 + i * 46 - 90 * sin(p * PI)), -260 - i, (.4 - i * .04) * u, -1, i, .08); } } G.style();
      const grow = G.ss(-.62, -.22, q); if (grow < .02) { for (let i = 0; i < 4; i++) { const w = G.word('cap' + i); if (w) w.show = 0; } return; }
      st.forEach((s, i) => {
        const r = G.body((G.tall ? 560 : 640) + i * (G.tall ? 880 : 560)), x = r.x, y = r.y, vx = clamp((x - s.x) / max(.004, G.dt), -2600, 2600); s.x = x; if (abs(vx) > 2500) s.v = 0; else s.v += (-vx * .00042 - s.a) * 26 * G.dt - s.v * 3.2 * G.dt; s.a = clamp(s.a + s.v * G.dt, -.7, .7); if (!G.live) s.a = 0;
        const a = s.a + sin(t * 1.15 + i * 1.9) * .028, c = cos(a), n = sin(a), w = 300 * k * grow, h = 200 * k * grow, L = r.r + 40 * k, P = (px, py) => [x + px * c - py * n, y + px * n + py * c], over = (() => { const dx = hand.x - x, dy = hand.y - y, lx = dx * c + dy * n, ly = -dx * n + dy * c; return abs(lx) < w / 2 && ly > L && ly < L + h; })(); s.h += ((over ? 1 : 0) - s.h) * min(1, G.dt * 7);
        if (x < -w || x > G.w + w) { const cap = G.word('cap' + i); if (cap) cap.show = 0; return; }
        const z = 20 + i * .1, big = 1 + s.h * .06, bw = w / 2 * big, bh = h * big, pad = 9 * k, ln = 3.2 * u, sheet = (col, m, zz) => { const a0 = P(-bw - m, L - m), b0 = P(bw + m, L - m), c0 = P(-bw - m, L + bh + m), d0 = P(bw + m, L + bh + m); G.cloth(col, 1, (j, o) => { const l = j ? c0 : a0, e = j ? d0 : b0; o[0] = l[0]; o[1] = l[1]; o[2] = e[0]; o[3] = e[1]; }, zz * u); return [...a0, ...b0, ...c0, ...d0]; };
        G.style(); for (const e of [-.36, .36]) { const p = P(w * e, L - pad), b = G.body((G.tall ? 560 : 640) + i * (G.tall ? 880 : 560) - e * w / u * 1.5); G.rope('paper', b.x, b.y, p[0], p[1], 2 * u, (z - .4) * u); }
        sheet('ink', pad + ln, z); sheet('paper', pad, z + .02); G.photo(i, sheet('ink', 0, z + .03), (20.9) * u, s.h);
        for (const e of [-.36, .36]) { const p = P(w * e, L - pad); G.box('red', p[0] - 4.5 * k, p[1] - 5 * k, 9 * k, 17 * k, 21.5 * u); }
        const cap = G.word('cap' + i); if (cap) { const p = P(0, L + bh + pad + 22 * k); cap.free = p; cap.show = grow; cap.to = over ? 1 : 0; }
      });
    },
    /* every track has a seal. Point at one, or wait and they come round by themselves */
    tracks(G) {
      const { u, t } = G, st = G.state.tracks || (G.state.tracks = { on: -1, at: 0, hold: -1 }), list = G.words(G.i).filter(w => w.el.tagName === 'LI'), want = st.hold >= 0 ? st.hold : floor(t / 2.1) % 10;
      if (want !== st.on) { st.at = st.on < 0 ? t - 1 : t; st.on = want; } const w = list[st.on]; if (w) { const e = t - st.at, k = G.mix(1.9, 1, G.ss(0, .15, e)) * (G.tall ? .34 : .68) * G.mix(u, G.h / 900, .5); G.style(0, G.ss(0, .07, e)); G.put('seal' + st.on, w.x + w.rw + w.pad + (st.hold >= 0 ? 26 * u : 0) + (G.tall ? 62 : 70) * u, w.y - (w.page ? 0 : 0) - G.oyCam() + w.h / 2, -5 * u, k, -.09 + .05 * sin(st.on * 5)); }
      G.style(); pass(G, 'cloud', 1.42, 2.3, 330, 560, 420, -40); pass(G, 'cloud', 1.5, 2.2, 700, 520, 620, 60); pass(G, 'cloud', 1.5, 2.85, 760, 300, -600);
    },
    /* a koi that leaps the Dragon Gate becomes a dragon: one step for every date */
    dates(G) {
      const { X, Y, u, t } = G, k = (G.tall ? .62 : 1) * u, x = G.tall ? 900 : 735;
      stars(G, 90, 0, 1790, .9);
      const y = [330, 752, 1168]; G.style(0, 1, 1); const s = sin(t * .5);
      swim(G, 'koi', X(x) + s * 22 * u, Y(y[0]) + cos(t * .8) * 9 * u, -200, .62 * k, -.12 + cos(t * .5) * .08, 0); swim(G, 'koiWhisker', X(G.tall ? 540 : 705) - s * 22 * u, Y(y[1]) + sin(t * .7) * 9 * u, -200, .68 * k, PI + .14 + s * .08, 2);
      const gx = X(G.slim ? 196 : 300), gy = Y(G.slim ? 1768 : 1758), gk = (G.slim ? .76 : 1) * u; G.style(0, 1, 1); G.put('gate', gx, gy, -210 * u, gk, 0, 1, .5, 1); const p = wrap(t * .15), e = G.ss(0, 1, p), a0 = (e - .5) * 2.3, R = 210 * gk; G.style(0, G.clamp(p * 8) * G.clamp((1 - p) * 8), 1);
      G.bend('koiDragon', 12, (j, o) => { const q = a0 + (j / 12 - .5) * 1.1; o[0] = gx + q * R; o[1] = gy - 218 * gk - (1 - q * q) * 158 * gk + sin(t * 5 - j * .5) * 3 * u; }, (a0 < 0 ? -212 : -190) * u, .6 * gk);
    },
    /* the pearl under a red sea. Tap the water and a koi jumps */
    prize(G) {
      const { X, Y, u, t, hand } = G, k = (G.tall ? 1.1 : 1) * u, st = G.state.prize || (G.state.prize = { j: [], last: -9, tap: -1 });
      if (hand.tap !== undefined && hand.tap !== st.tap) { st.tap = hand.tap; if (hand.y > Y(560)) st.j.push({ x: hand.x, t, d: hand.x > G.w / 2 ? -1 : 1, h: 1 }); } if (t - st.last > 2.7) { st.last = t; const n = floor(t * 3.1); st.j.push({ x: G.w * (.14 + .72 * rnd(n)), t, d: rnd(n + 1) > .5 ? 1 : -1, h: .7 + .35 * rnd(n + 2) }); }
      const y0 = Y(842); st.j = st.j.filter(j => t - j.t < 1.75 && t >= j.t); for (const j of st.j) { const p = (t - j.t) / 1.75, W = 330 * k, H = 250 * k * j.h, at = v => [j.x + j.d * (v - .5) * W, y0 + 46 * k - sin(G.clamp(v, 0, 1) * PI) * H + (v < 0 || v > 1 ? 90 * k * abs(v < 0 ? v : v - 1) * 4 : 0)]; G.style(); G.bend('koi', 10, (i, o) => { const v = p * 1.5 - .25 + (i / 10 - .5) * .52, a = at(v); o[0] = a[0]; o[1] = a[1]; }, 388 * u, .56 * k, j.d); for (let i = 0; i < 7; i++) { const e = p < .5 ? p * 2.6 : (p - .72) * 3.4, ex = p < .5 ? -1 : 1; if (e > 0 && e < 1) { G.style(0, 1 - e); G.box('paper', j.x + j.d * ex * W * .5 + (rnd(i) - .5) * 120 * k * e, y0 - sin(e * PI) * (40 + 60 * rnd(i + 5)) * k, 5 * k, 5 * k, 389 * u); } } }
      G.sea(Y(818), 40 * k, 380 * u, { ink: .85, drift: t * 9 }); G.sea(Y(856), 50 * k, 400 * u, { ink: 1, drift: -t * 12 });
      G.style(); pass(G, 'cloud', 1.62, 2.5, 420, 680, 720, 80);
    },
    /* empty scrolls, waiting for names */
    masters(G) {
      const { X, Y, u, t, q, ss } = G, xs = G.tall ? [560, 900, 1240] : [668, 868, 1070, 1268], k = u, W = (G.tall ? 128 : 158) * u;
      for (const [x, s, i] of [[1405, 1, 0], [1448, .84, 1], [1352, .7, 2]]) { G.style(i * .22); const sway = sin(t * .6 + i) * .012; for (let j = 0; j < 3; j++) G.put('bamboo', X(x) + sway * (2 - j) * 500 * u, Y(960) - j * 512 * s * u, (-700 - i) * u, s * u, sway, 1, .5, 1); for (let j = 0; j < 3; j++) G.put('leaves', X(x) - 6 * u, Y(150 + j * 210 + i * 60), (-690 - i) * u, .8 * s * u, sin(t * .9 + j + i) * .09, j % 2 ? 1 : -1, .03, .1); }
      G.style(); for (let i = 0; i < xs.length; i++) {
        const p = ss(-.42 + i * .1, .12 + i * .1, q), full = [560, 640, 540, 620][i] * u, L = full * p * (1 + sin(max(0, 1 - p) * 9) * .03) + 8 * u, x = X(xs[i]), y = Y(G.tall ? 268 : 64), sw = sin(t * .8 + i * 1.4) * 5 * u * p, z = (-14 - i * .1), edge = (m, col, zz) => G.cloth(col, 8, (j, o) => { const e = j / 8, s = sw * e * e; o[0] = x - W / 2 - m + s; o[2] = x + W / 2 + m + s; o[1] = o[3] = y + L * e; }, zz * u);
        edge(4 * u, 'ink', z); edge(0, 'paper', z + .02); edge(-W * .44, 'paper', z + .021); G.put('rod', x, y, (z + .05) * u, (W * 1.24) / 300); G.put('rod', x + sw, y + L, (z + .05) * u, (W * 1.24) / 300);
        if (p > .4) { G.style(0, ss(.45, .8, p)); G.put('enso', x + sw * .15, y + full * .33, (z + .04) * u, .62 * u * (G.tall ? .82 : 1), t * .04 * (i % 2 ? 1 : -1)); G.style(); }
        const w = G.word('m' + i); if (w) { w.free = [x + sw * .4, y + full * .33 + (G.tall ? 92 : 116) * u]; w.show = ss(.75, 1, p); }
      }
      if (G.tall) { const w = G.word('m3'); if (w) w.show = 0; }
    },
    /* down the road of banners towards the sun */
    sponsors(G) {
      const { X, Y, u, t, q } = G, f = 1200, go = G.clamp((q + .35) / 2.3) * 2900, hx = G.w / 2, hy = Y(424), wide = G.tall ? .62 : 1, P = (x, y, z) => { const s = f / (f - z); return [hx + x * u * s * wide, hy + y * u * s, s]; };
      stars(G, 40, 20, 420, .8); G.style(.35); for (const s of [-1, 1]) { const a = P(s * 330, 380, 500), b = P(s * 330, 380, -7000); G.rope('paper', a[0], a[1], b[0], b[1], 2 * u, -7400 * u); }
      for (let i = 0; i < 16; i++) { const z = 420 - ((i * 330 - go * 1.0 % 330 + 5280) % 5280), a = P(-330, 380, z), b = P(330, 380, z); G.style(G.clamp(.3 - z / 5200)); G.rope('paper', a[0], a[1], b[0], b[1], 2.6 * u * a[2], -7390 * u); }
      const tiers = [['s5', 1, 0, -900], ['s4', 1.05, 1, -1500], ['s3', 1.15, 0, -2100], ['s2', 1.3, 1, -2750], ['s1', 1.45, 0, -3400]];
      const flag = (id, size, side, z, label) => { if (z > 860 || z < -6400) return false; const a = G.clamp((860 - z) / 60), [px, py, s] = P(side * (520 + 40 * size), 380, z), top = P(side * (520 + 40 * size), 380 - 640 * size, z), k = s * u, w = 200 * size * k * wide, h = 390 * size * k; G.style(G.clamp(-z / 9000), a, 1); G.box('ink', px - 5 * k, top[1], 10 * k, py - top[1], (z - 2) * u); G.box('paper', px - 1.6 * k, top[1], 3.2 * k, py - top[1], (z - 1) * u); const x0 = px - side * 6 * k, y0 = top[1] + 18 * k, dir = -side, cl = (m, col, zz) => G.cloth(col, 10, (j, o) => { const e = j / 10, r = sin(t * 2.1 - e * 4 + z * .01) * 13 * k * e; o[0] = x0 - m + r * .3; o[2] = x0 + dir * w + dir * m + r; if (dir < 0) { const c = o[0]; o[0] = o[2]; o[2] = c + 2 * m; } o[1] = o[3] = y0 - m + (h + 2 * m) * e; }, zz * u); cl(4 * k, 'ink', z); cl(0, 'paper', z + .5); G.style(G.clamp(-z / 9000), a); G.box('red', min(x0, x0 + dir * w), y0 + h * .1, w, h * .035, (z + 1) * u); G.box('red', min(x0, x0 + dir * w), y0 + h * .82, w, h * .035, (z + 1) * u); const word = label && G.word(id); if (word) { word.free = [x0 + dir * w / 2 + sin(t * 2.1 - 2 + z * .01) * 5 * k, y0 + h * .47]; word.scale = w * .8 / word.w; word.show = a * G.clamp((z + 5200) / 900); } return true; };
      for (const [id, size, left, z0] of tiers) { const z = z0 + go; const seen = flag(id, size, left ? -1 : 1, z, true); flag(id, size, left ? 1 : -1, z - 40, false); if (!seen) { const w = G.word(id); if (w) w.show = 0; } }
      { const z = -4700 + go, [px, py, s] = P(0, 380, z); G.style(G.clamp(-z / 12000), 1, 1); G.put('gate', px, py, z * u, 3.1 * s * u * wide, 0, 1, .5, 1); const w = G.word('s0'); if (w) { w.free = [px, py - 3.1 * 205 * s * u * wide]; w.scale = min(1.2, s * 1.5); w.show = G.clamp((z + 4300) / 700); } }
      G.style();
    },
    /* a quiet page: the crane listens, the paper answers */
    faq(G) {
      const { X, Y, u, t, q } = G, st = G.state.faq || (G.state.faq = { on: 0, at: -9 }), open = G.ss(-.35, .15, q), nod = G.ss(0, .18, t - st.at) * (1 - G.ss(.25, .7, t - st.at)); hills(G, Y(905), .6, -6500, .8, t * 1.5);
      const L = G.tall ? [G.w * .08, G.w * .92, 556, 786] : G.slim ? [G.w * .52, G.w * .95, 330, 720] : [X(742), X(1196), 300, 716], x0 = L[0], x1 = L[1], y0 = Y(L[2]), H = (Y(L[3]) - y0) * open, lift = sin((t - st.at) * 14) * 5 * u * nod; const sheet = (m, col, z) => G.cloth(col, 6, (j, o) => { const e = j / 6; o[0] = x0 - m; o[2] = x1 + m; o[1] = o[3] = y0 + H * e + (j === 6 ? lift : 0); }, z * u);
      sheet(4.5 * u, 'ink', -30); sheet(0, 'paper', -29); const rk = (x1 - x0) * 1.14 / 300; G.put('rod', (x0 + x1) / 2, y0, -28 * u, min(rk, 2), 0, 1); G.put('rod', (x0 + x1) / 2, y0 + H + lift, -28 * u, min(rk, 2), 0, 1);
      for (const w of G.words(G.i)) if (w.ans !== undefined) w.show = (w.ans === st.on ? G.ss(.1, .3, t - st.at) : 0) * open;
      if (!G.tall) { const k = .98 * u, x = X(G.slim ? 1340 : 1296), y = Y(866), b = sin(t * 1.3) * 1.5 * u; G.style(); G.put('craneNeck', x + (115 - 138) * k * 1 * -1 * -1 * -1, y - (300 - 96) * k + b, -20 * u, k, (sin(t * .8) * .04 + nod * .32 + G.clamp((G.hand.y - y + 260 * u) / 900, -.1, .1)) * -1, -1, 40 / 170, 168 / 190); G.put('craneBody', x, y + b * .3, -21 * u, k, 0, -1, .5, 1); }
    },
    /* petals and cranes for the last sun */
    register(G) {
      const { X, Y, u, t } = G; for (let i = 0; i < (G.tall ? 18 : 30); i++) { const p = wrap(rnd(i) + t * (.05 + .03 * rnd(i + 4))), d = rnd(i * 3); G.style(d * .5, 1); G.put('petal', G.w * wrap(rnd(i * 5) - p * .22) + sin(t + i) * 20 * u, G.oy + G.h * (p * 1.15 - .08), (d > .55 ? -400 : 260) * u, (.42 + .4 * (1 - d)) * u, t * (1 + rnd(i)) * (i % 2 ? 1 : -1)); }
      G.style(); if (!G.tall) for (let i = 0; i < 2; i++) { const a = t * .16 + i * PI, dir = cos(a + PI / 2) > 0 ? 1 : -1; crane(G, G.C(720 + 560 * cos(a)), G.D(330 + 150 * sin(a)), sin(a) * 700 - 40, (.42 + .1 * sin(a)) * u, dir, i, -.1 * cos(a)); }
    },
    /* everyone meets at the pagoda */
    end(G) {
      const { X, Y, u, t, q, ss } = G, k = G.tall ? u * 1.05 : u, px = G.tall ? 930 : 1080, py = G.tall ? 752 : 812, pk = (G.tall ? .98 : 1.08) * u; hills(G, Y(905), .86, -4000, .8, t * 1.2);
      for (let i = 0; i < (G.tall ? 0 : 4); i++) { const p = wrap(t * .024 + .2 - i * .05); G.style(.05); crane(G, X(-150 + p * 1750), Y(210 + i * 34 - 90 * sin(p * PI)), -1800 - i, (.3 - i * .03) * k, 1, i, -.1 * cos(p * PI)); }
      G.style(); G.put('pine', X(1500), Y(690), -900 * u, 1.0 * k, .02 * sin(t * .5), -1, 0, .9); G.put('pagoda', X(px), Y(py), -2 * u, pk, 0, 1, .5, 1);
      const ax = X(px) + 128 * pk, ay = Y(py) - 470 * pk, bx = X(1500), by = Y(300); if (!G.tall) { const n = 3; G.style(); G.cloth('ink', 14, (i, o) => { const e = i / 14, x = G.mix(ax, bx, e), y = G.mix(ay, by, e) + sin(e * PI) * 46 * u; o[0] = x; o[1] = y - 1.2; o[2] = x; o[3] = y + 1.2; }, -1000 * u); for (let i = 1; i <= n; i++) { const e = i / (n + 1), x = G.mix(ax, bx, e), y = G.mix(ay, by, e) + sin(e * PI) * 46 * u; lantern(G, x, y - 2, -990, .36 * k, i, false); } }
      // the pier, with the builders waving
      const fy = Y(G.tall ? 752 : 822), x0 = G.tall ? 520 : 700, x1 = G.tall ? 1500 : 1500; G.style(); G.box('ink', X(x0), fy - 2 * u, X(x1) - X(x0), 15 * u, 175 * u); G.box('paper', X(x0) + 4 * u, fy + 2 * u, X(x1) - X(x0), 6 * u, 176 * u); for (let x = x0 + 20; x < x1; x += G.tall ? 240 : 130) G.box('ink', X(x), fy + 10 * u, 11 * u, 120 * u, 174 * u);
      (G.tall ? [620, 1240] : [770, 868, 1300, 1396]).forEach((x, i) => { const hop = abs(sin(t * 3.2 + i * 1.3)) * 7 * k; G.style(); G.put('cheer', X(x), fy - hop, (190 + i) * u, .62 * k, sin(t * 4 + i) * .05, 1, .5, 1); G.put('head', X(x), fy - hop - 72 * k, (190.3 + i) * u, .5 * k, 0, 1, .5, .9); G.put('hat', X(x), fy - hop - 96 * k, (190.4 + i) * u, .66 * k, sin(t * 4 + i) * .06, 1, .5, .7); });
      G.sea(Y(G.tall ? 790 : 846), 38 * k, 205 * u, { ink: .85, drift: t * 8 }); const bxp = G.mix(-60, G.tall ? 330 : 560, ss(-.6, .66, q)); G.style(); G.put('boat', X(bxp), Y(G.tall ? 806 : 866) + sin(t * 1.1) * 4 * u, 212 * u, .62 * k, sin(t * .9) * .035, 1, .5, .84); G.sea(Y(G.tall ? 826 : 880), 48 * k, 220 * u, { ink: 1, drift: -t * 10 });
    }
  };
  // what you can touch
  const wire = (G, wake) => {
    const st = () => G.state.tracks || (G.state.tracks = { on: -1, at: 0, hold: -1 }); document.querySelectorAll('.tracks li').forEach((li, i) => { const set = on => { const w = G.words(4).find(q => q.el === li); if (w) w.to = on ? 1 : 0; st().hold = on ? i : -1; wake(); }; li.onpointerenter = () => set(true); li.onpointerleave = () => set(false); li.onfocus = () => set(true); li.onblur = () => set(false); });
    const qs = [...document.querySelectorAll('.ask button')], as = [...document.querySelectorAll('.ans')], pick = n => { const f = G.state.faq || (G.state.faq = { on: 0, at: -9 }); if (f.on !== n) { f.on = n; f.at = G.t; } qs.forEach((b, i) => b.setAttribute('aria-expanded', i === n)); as.forEach((a, i) => a.classList.toggle('on', i === n)); mark(); wake(); }, mark = () => qs.forEach((b, i) => { const w = G.words(9).find(q => b.contains(q.el)); if (w) w.to = b.getAttribute('aria-expanded') === 'true' || b.matches(':hover') ? 1 : 0; });
    qs.forEach((b, i) => { b.onclick = () => pick(i); b.onpointerenter = b.onpointerleave = () => { mark(); wake(); }; }); G.pick = pick; if (qs.length) pick(0);
    const d = document.querySelector('#map'), o = document.querySelector('#open'); if (d && o) { o.onclick = () => { const y = scrollY + innerHeight * .4; let now = null; d.querySelectorAll('a').forEach(a => { const s = document.querySelector(a.getAttribute('href')); a.removeAttribute('aria-current'); if (s && s.getBoundingClientRect().top + scrollY - innerHeight * .3 <= y) now = a; }); if (now) now.setAttribute('aria-current', 'true'); d.showModal ? d.showModal() : d.setAttribute('open', ''); (now || d.querySelector('a')).focus(); }; d.addEventListener('click', e => { if (e.target === d || e.target.closest('a,.shut')) d.close ? d.close() : d.removeAttribute('open'); }); }
  };
  return { RECT, ACTORS, wire };
})();
