/* The cast: what every character on every screen does. The drawings live on one sheet, assets/ink.webp.
   Each function runs only while its screen is in view. q = how far that screen has been scrolled, t = time in seconds. */
window.CAST = (() => {
  const RECT = /*rects*/{"ridge":[0,0,1024,240,0,0,1024,240,1],"cloud":[1029,0,563,193,1,4,576,210,1],"dragon":[0,245,538,432,-4,-4,530,424,1],"bamboo":[543,245,60,404,-4,-4,52,396,0.76],"koiDragon":[1597,0,361,122,3,5,367,133,0.78],"pine":[1597,127,334,163,-4,24,329,196,0.7],"boat":[0,682,315,202,5,12,320,210,0.84],"koiWhisker":[0,889,306,123,3,1,312,125,0.78],"gate":[320,682,291,273,-1,-1,289,271,0.84],"koi":[608,295,290,126,3,-3,293,120,0.8],"spire":[616,426,113,271,-4,-4,121,264,0.86],"craneMid":[616,702,267,115,0,93,266,271,0.82],"craneUp":[734,426,257,210,10,-2,266,271,0.82],"craneDown":[903,245,257,164,10,111,266,271,0.82],"rod":[1029,198,246,37,-3,-4,240,31,0.8],"tTop":[1280,198,236,104,0,0,236,104,0.92],"tDark":[616,822,236,104,0,0,236,104,0.92],"tWall":[857,822,236,96,0,0,236,96,0.92],"tBase":[888,641,221,97,0,0,221,97,0.86],"tUnder":[311,960,205,58,0,0,205,58,0.8],"craneBody":[996,414,142,202,-4,47,189,246,0.82],"lantern":[1936,127,94,196,1,-4,96,190,1],"cheer":[1098,743,188,194,1,-4,190,186,0.86],"drone":[616,942,176,77,-4,3,168,80,1],"cape":[1143,414,174,154,1,6,176,160,1],"tea":[888,743,166,71,-3,10,160,82,1],"leaves":[1114,621,154,114,-2,9,163,141,0.74],"hat":[797,931,150,82,1,1,152,86,1],"craneNeck":[1273,573,124,149,10,7,140,156,0.82],"tDoor":[1165,307,148,96,0,0,148,96,0.92],"tGable":[1318,307,148,92,0,0,148,92,0.92],"enso":[1322,404,147,141,5,7,152,152,0.76],"laptopA":[952,923,138,95,-4,1,130,96,1],"laptopB":[1291,727,138,95,-4,1,130,96,1],"robotA":[1402,550,134,137,0,-3,138,130,1],"robotB":[1291,827,126,137,0,-3,138,130,1],"tStep":[1422,827,128,96,0,0,128,96,1],"seal0":[1434,692,116,116,-1,-1,114,114,0.76],"seal1":[1474,328,116,116,-1,-1,114,114,0.76],"seal2":[1541,449,116,116,-1,-1,114,114,0.76],"seal3":[1595,328,116,116,-1,-1,114,114,0.76],"seal4":[1541,570,116,116,-1,-1,114,114,0.76],"seal5":[1716,295,116,116,-1,-1,114,114,0.76],"seal6":[1837,328,116,116,-1,-1,114,114,0.76],"seal7":[1716,416,116,116,-1,-1,114,114,0.76],"seal8":[1837,449,116,116,-1,-1,114,114,0.76],"seal9":[1662,537,116,116,-1,-1,114,114,0.76],"steam":[1783,537,48,93,3,4,56,100,1],"head":[1474,449,58,84,7,4,72,90,1],"skyLantern":[1095,942,66,76,1,-1,68,76,1],"spark":[734,641,52,52,-2,-2,48,48,1],"tLine":[1662,449,48,24,0,0,48,24,1],"tRail":[1662,478,48,24,0,0,48,24,1],"petal":[1143,573,40,38,0,0,40,40,1]}/*end*/;
  const rnd = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, wrap = x => x - Math.floor(x), { sin, cos, floor, abs, PI, min, max } = Math;
  const flap = (t, p = 0) => ['craneUp', 'craneMid', 'craneDown', 'craneMid'][floor(t * 6 + p) & 3];
  // something that rises past while the page changes: from below the screen at q0 to above it at q1
  const pass = (G, name, q0, q1, x, w, z, dx = 0) => { const p = (G.q - q0) / (q1 - q0); if (p <= 0 || p >= 1) return; const r = RECT[name], k = w * max(G.w / 1440, G.u * .8) / r[6], h = r[7] * k; G.put(name, G.X(x + dx * (p - .5) * 2), G.mix(G.h + h / 2 + 10, -h / 2 - 10, p), z * G.u, k); };
  const hills = (G, y, k, z, fade, drift = 0) => { const w = 1022 * k * G.u; const r = RECT.ridge, hh = r[3] * k * G.u; for (let x = -wrap(drift / w) * w; x < G.w + w; x += w) { G.style(fade); G.part('ridge', x, y - hh, r[2] * k * G.u, hh * .62, 0, .62, 1, 1, z * G.u); G.part('ridge', x, y - hh * .38, r[2] * k * G.u, hh * .38, .62, 1, 1, G.ground() === 2 ? 0 : 1, z * G.u); } G.style(); };
  const stars = (G, n, y0, y1, a = 1) => { for (let i = 0; i < n; i++) { const s = (1 + rnd(i + 9) * 1.6) * (G.tall ? .8 : 1); G.style(0, a * (.35 + .65 * abs(sin(G.t * (.4 + rnd(i) * .8) + i * 2.1)))); G.box('paper', rnd(i * 3) * G.w, G.Y(G.mix(y0, y1, rnd(i * 5 + 1))), s, s, -8000 * G.u); } G.style(); };
  const crane = (G, x, y, z, k, dir, i, tilt = 0) => { const glide = sin(G.t * .5 + i * 1.7) > .55; G.put(glide ? 'craneMid' : flap(G.t, i * 1.3), x, y + (glide ? 0 : sin(G.t * 6 * 1.57 + i) * 3 * k), z * G.u, k, tilt * dir, dir); };
  const lantern = (G, x, y, z, k, i, lit) => { G.style(0, 1, G.ground() === 0 ? 1 : 0, lit ? 0 : 1); G.put('lantern', x, y, z * G.u, k, sin(G.t * 1.1 + i * 1.3) * .07 + G.hand.vx * .0006 * max(0, 1 - Math.hypot(G.hand.x - x, G.hand.y - y - 60 * k) / (190 * G.u)), 1, .5, 0); };
  // a fish that follows its own nose along a curve
  const swim = (G, name, x, y, z, k, a, i, wag = 1) => { const r = RECT[name], L = r[2] * k / r[8], c = cos(a), s = sin(a); G.bend(name, 10, (j, o) => { const p = j / 10 - .5, w = sin(G.t * 5.2 * wag + i - (1 - j / 10) * 3.4) * (1 - j / 10) ** 1.5 * L * .085; o[0] = x + c * p * L - s * w; o[1] = y + s * p * L + c * w; }, z * G.u, k); };

  /* The castle. Every wall and roof is a real surface in space, inked with the strokes of the team's pagoda.
     x, y: middle of its foot on screen. k: pixels per unit. floors: height of the keep. turn: which way it faces */
  const ROWS = [[1, .42], [.42, 0]], ROWS2 = [[1, 0]];
  const castle = (G, x, y, k, o) => {
    const { mix, ss } = G, c = cos(o.turn), s = sin(o.turn), z0 = o.z || 0, red = G.ground() === 1 ? 1 : 0, fine = k > .5 ? 1 : 0; let qx = 0, qz = 0;
    const side = (cx, cz, A, B, j, e) => { if (j === 0) { qx = cx + e * A; qz = cz + B; } else if (j === 1) { qx = cx + A; qz = cz - e * B; } else if (j === 2) { qx = cx - e * A; qz = cz - B; } else { qx = cx - A; qz = cz + e * B; } }, along = (cx, cz, j, a, d) => side(cx + (j === 0 ? a : j === 2 ? -a : 0), cz + (j === 1 ? -a : j === 3 ? a : 0), j % 2 ? d : 0, j % 2 ? 0 : d, j, 0);
    const set = (o, i, h) => { o[i] = x + (qx * c + qz * s) * k; o[i + 1] = y - h * k; o[i + 2] = z0 + (qz * c - qx * s) * k; }, NZ = [c, -s, -c, s], NX = [s, c, -s, -c], nz = j => NZ[j], nx = j => NX[j], Q = [0, 0, 0], ink = (al = 1) => G.style(0, al, 0, red);
    const wall = (name, cx, cz, A, B, h, At, Bt, ht, rep, only) => { ink(); for (let j = 0; j < 4; j++) { if (nz(j) < -.15 || (only !== undefined && j !== only)) continue; const R = max(1, Math.round(2 * (j % 2 ? B : A) / rep)); for (let r = 0; r < R; r++) G.strip3(name, 2, (i, o) => { const e = -1 + 2 * (r + i / 2) / R; side(cx, cz, At, Bt, j, e); set(o, 0, ht); side(cx, cz, A, B, j, e); set(o, 3, h); }); } };
    const roof = (cx, cz, A, B, h, At, Bt, H, Aw, Bw, up) => {
      { side(cx, cz, 0, 0, 0, 0); set(Q, 0, h); const p = G.spot(Q[0], Q[1], Q[2]), w = (A + B) * k * p[2] * 1.1; if (p[0] < -w || p[0] > G.w + w) return; } const m = (e, t) => mix(.955 + .045 * e * e, 1, t), lift = (e, t) => up * abs(e) ** 3 * (1 - t) ** 2 + H * t ** 1.65, rows = fine ? ROWS : ROWS2;
      for (let j = 0; j < 4; j++) { if (nz(j) < -.4) continue; const R = max(1, Math.round(2 * (j % 2 ? B : A) / 210)), n = fine ? (R > 1 ? 3 : 4) : 2, lit = ss(-.3, .25, nx(j)); for (let r = 0; r < R; r++) { const at = i => -1 + 2 * (r + i / n) / R; ink(); G.strip3('tUnder', n, (i, o) => { const e = at(i); side(cx, cz, A * m(e, 0), B * m(e, 0), j, e); set(o, 0, h + up * abs(e) ** 3); side(cx, cz, Aw, Bw, j, e); set(o, 3, h - 2); }, 0, 0, 1, 1, 0);
          for (const [a, b] of rows) for (const [name, al] of [['tDark', lit < .98 ? 1 : 0], ['tTop', lit]]) if (al > .02) { ink(al); G.strip3(name, n, (i, o) => { const e = at(i); side(cx, cz, mix(A, At, a) * m(e, a), mix(B, Bt, a) * m(e, a), j, e); set(o, 0, h + 8 + lift(e, a)); side(cx, cz, mix(A, At, b) * m(e, b), mix(B, Bt, b) * m(e, b), j, e); set(o, 3, h + 8 + lift(e, b)); }, name === 'tTop' ? .3 : 0, 0, 1, 1 - a, 1 - b); } }
        ink(); if (nz(j) > -.3) G.edge3(8, (i, o) => { const e = -1 + i / 4; side(cx, cz, A * m(e, 0), B * m(e, 0), j, e); set(o, 0, h + 5 + up * abs(e) ** 3); }, 8.5 * k, 1); }
      for (let j = 0; j < 4; j++) if (nz(j) + nz((j + 3) % 4) > -1.2) G.edge3(6, (i, o) => { const t = i / 6; side(cx, cz, mix(A, At, t), mix(B, Bt, t), j, -1); set(o, 0, h + 9 + lift(1, t)); }, 7 * k, 1.5);
    };
    const gable = (cx, cz, j, g, h, H, d, back) => { if (nz(j) < -.05) return; ink(); G.strip3('tGable', 1, (i, o) => { along(cx, cz, j, i ? g : -g, d); set(o, 0, h + H); set(o, 3, h); }, 14 * k); for (const q of [-1, 1]) { const lit = nx(j) * .3 + q * nz(j) > 0; const line = (i, o, flip) => { const e = flip ? 1 - i : i; along(cx, cz, j, 0, mix(back, d + 12, e)); set(o, 0, h + H + 7); along(cx, cz, j, q * (g + 13), mix(back, d + 12, e)); set(o, 3, h - 5); }; for (const fl of [0, 1]) G.strip3(lit ? 'tTop' : 'tDark', 1, (i, o) => line(i, o, fl), 13 * k); G.edge3(2, (i, o) => { const t = i / 2; along(cx, cz, j, q * (g + 13) * (1 - t), d + 12); set(o, 0, mix(h - 5, h + H + 7, t)); }, 8 * k, 16 * k); } G.edge3(1, (i, o) => { along(cx, cz, j, 0, mix(back, d + 14, i)); set(o, 0, h + H + 8); }, 7 * k, 15 * k); };
    // one building: floors that step in as they rise. Returns its height
    const house = (cx, cz, A, B, h, N, At, Bt, v = {}) => {
      const u = i => N > 1 ? (i / (N - 1)) ** .8 : 0, big = v.big || 1; for (let i = 0; i < N; i++) {
        const t = u(i), t2 = u(min(N - 1, i + 1)), a = mix(A, At, t), b = mix(B, Bt, t), wh = mix(74, 46, t) * big, rh = mix(60, 42, t) * big, ov = mix(74, 48, t) * big, top = i === N - 1, a2 = top ? 13 : mix(A, At, t2) + 9, b2 = top ? 13 : mix(B, Bt, t2) + 9, H = top ? rh * 1.35 : rh, y0 = y - (h + wh + H + 70) * k, y1 = y - h * k;
        if (y0 < G.h * 1.25 && y1 > -G.h * .25) { wall(i === 0 && v.door !== undefined ? 'tWall' : 'tWall', cx, cz, a, b, h, a, b, h + wh, 200 * big); if (i === 0 && v.door !== undefined) { ink(); G.strip3('tDoor', 1, (n, o) => { along(cx, cz, v.door, (n ? 1 : -1) * 78 * big, (v.door % 2 ? a : b) + 2); set(o, 0, h + wh); set(o, 3, h); }, 4 * k); } roof(cx, cz, a + ov, b + ov, h + wh * .9, a2, b2, H, a, b, mix(36, 24, t) * big); if (!top) { wall('ink', cx, cz, a2 + 4, b2 + 4, h + wh + H - 4, a2 + 4, b2 + 4, h + wh + H + 12, 900); ink(); for (let j = 0; j < 4; j++) if (nz(j) > -.1) G.edge3(1, (n, o) => { side(cx, cz, a2 + 6, b2 + 6, j, -1 + 2 * n); set(o, 0, h + wh + H + 5); }, 15 * k, 2 * k, 'tRail'); }
          if (v.gables && i % 2 === 1 && !top) for (const j of [0, 1, 2, 3]) { const w = j % 2 ? b : a, d = j % 2 ? a : b; gable(cx, cz, j, w * .46, h + wh * .9 + 12 * big, rh * 1.08, d + ov * .62, d - 6); }
          if (v.lamps && fine) for (let j = 0; j < 4; j++) if (nz(j) + nz((j + 3) % 4) > -.5) { side(cx, cz, a + ov, b + ov, j, -1); const q = Q; set(q, 0, h + wh * .9 + mix(36, 24, t) * big + 4); const p = G.spot(q[0], q[1], q[2]), px = p[0], py = p[1]; G.style(0, 1, 0, red); G.put('lantern', px, py, q[2] + 3 * k, .24 * k * p[2], sin(G.t * 1.2 + i * 1.7 + j) * .12, 1, .5, 0); } }
        h += wh + H; }
      return h; };
    const finial = (cx, cz, h, w) => { side(cx, cz, 0, 0, 0, 0); const q = Q; set(q, 0, h); const p = G.spot(q[0], q[1], q[2]); G.style(0, 1, 0, red); G.put('spire', p[0], p[1], q[2], w * k * p[2], sin(G.t * .7) * .006, 1, .5, .985); };
    // the stone foot, its stairs, and the courtyard on top
    const W = o.wings ? 1 : .5, sa = o.wings ? 640 : 330, sb = 290, sh = 104; wall('tBase', 0, 0, sa + 58, sb + 58, -30, sa, sb, sh, 250); ink(); G.strip3('ink', 4, (i, o) => { const e = -1 + i / 2; side(0, 0, sa, sb, 2, -e); set(o, 0, sh); side(0, 0, sa, sb, 0, e); set(o, 3, sh); }, -sb * k * 1.1); for (const j of [1, 3]) if (nz(j) > .1) G.strip3('ink', 2, (i, o) => { const e = -1 + i; side(0, 0, sa, sb, j === 1 ? 3 : 1, -e); set(o, 0, sh); side(0, 0, sa, sb, j, e); set(o, 3, sh); }, -sa * k * 1.1);
    for (let j = 0; j < 4; j++) if (nz(j) > -.2) G.edge3(4, (i, o) => { side(0, 0, sa, sb, j, -1 + i / 2); set(o, 0, sh); }, 7 * k, 2); for (let j = 0; j < 4; j++) if (nz(j) + nz((j + 3) % 4) > -.4) G.edge3(1, (i, o) => { side(0, 0, sa + 58 * (1 - i), sb + 58 * (1 - i), j, -1); set(o, 0, mix(-30, sh, i)); }, 6 * k, 2);
    if (o.wings) { G.strip3('tStep', 3, (i, o) => { along(0, 0, 0, (-1 + i / 1.5) * 92, sb - 4); set(o, 0, sh + 1); along(0, 0, 0, (-1 + i / 1.5) * 104, sb + 176); set(o, 3, -30); }, 30 * k); for (const q of [-1, 1]) G.edge3(2, (i, o) => { along(0, 0, 0, q * mix(98, 110, i / 2), mix(sb - 4, sb + 178, i / 2)); set(o, 0, mix(sh + 8, -24, i / 2)); }, 11 * k, 32 * k);
      const L = house(-452, 34, 92, 84, sh, 3, 52, 48, { big: .92, lamps: 1 }); finial(-452, 34, L - 12, .42); const Rr = house(462, -26, 98, 90, sh, 4, 50, 46, { big: .94, lamps: 1 }); finial(462, -26, Rr - 12, .44); house(-300, 14, 78, 46, sh, 1, 78, 46, { big: .8 }); house(312, -6, 74, 46, sh, 1, 74, 46, { big: .8 }); house(0, 206, 118, 40, sh, 1, 118, 40, { big: .82, door: 0 }); gable(0, 206, 0, 64, sh + 60, 52, 78, 30); }
    const top = house(0, -24, 236, 172, sh, o.floors, 84, 68, { gables: 1, lamps: 1 }); finial(0, -24, top - 16, .84); G.style(); return top;
  };
  // the whole castle rising past while the page changes
  const passCastle = (G, q0, q1, x, k, z, a, floors = 6) => { const p = (G.q - q0) / (q1 - q0); if (p <= 0 || p >= 1) return; const u = G.w / 1440 * (G.tall ? 1.5 : 1) * .5 + G.u * .5, H = (104 + floors * 112 + 250) * k * u; castle(G, G.X(x), G.mix(G.h + H + 20, -60 * u, p), k * u, { floors, wings: true, z: z * G.u, turn: a + (p - .5) * 1.5 }); };

  const ACTORS = {
    /* night, a red sun, a quiet sea */
    hero(G) {
      const { X, Y, u, t, q } = G, k = G.tall ? u * 1.3 : u;
      hills(G, Y(866), .46, -700, .83, t * 1.5);
      for (let i = 0; i < 3; i++) { const p = wrap(t * .021 + .3 - i * .045); G.style(.1, 1, 1); crane(G, X(-200 + p * 1840), Y(316 - 150 * sin(p * PI) + i * 40), -640 - i, (.24 - i * .03) * k, 1, i, -.12 * cos(p * PI)); }
      G.sea(Y(846), 27 * k, -80 * u, { ink: .42, drift: t * 5 }); G.style(0, 1, 1); G.put('boat', X(G.tall ? 960 : 1150) - ((t * 5) % 240) * u + 60 * u, Y(853) + sin(t * 1.1) * 3 * u, -60 * u, .36 * k, sin(t * .9 + .6) * .035, -1, .5, .84); G.sea(Y(870), 34 * k, -40 * u, { ink: .6, drift: -t * 7 });
      G.style(); passCastle(G, 1.3, 2.46, 330, .56, -420, .5); pass(G, 'cloud', 1.42, 2.28, 1060, 640, 420, 90);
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
      passCastle(G, 1.9, 3.2, 1010, .74, -500, -.5, 7); pass(G, 'cloud', 2.0, 2.9, 640, 620, 430, -90); for (let i = 0; i < 3; i++) { const p = clamp((q - 1.9 - i * .06) / 1.2); if (p > 0 && p < 1) { G.style(); crane(G, X(1500 - p * 1750), Y(1050 + i * 46 - 90 * sin(p * PI)), -260 - i, (.4 - i * .04) * u, -1, i, .08); } } G.style();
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
    /* down past the castle, the dragon winding round its keep */
    end(G) {
      const { X, u, t, q, ss, tall } = G, E = G.sh / G.h - 1, Y = y => G.Y(y + 900 * E), C = G.K, k = tall ? u * 1.05 : u, s = C(1720) - C(720), ck = s / 1000 * (tall ? .77 : G.slim ? .74 : 1), cx = C(tall ? 800 : 1010), foot = G.oy + G.sh - G.h / 2 + ((tall ? 1133 : 806) - 450) * s / 1000, room = foot - G.oy - G.h * .1, floors = tall ? 8 : G.clamp(Math.round((room / ck - 370) / 112), 8, 12);
      hills(G, Y(905), .86, -4000, .8, t * 1.2); for (let i = 0; i < 9; i++) { const p = wrap(t * (.016 + .004 * (i % 3)) + i * .137), left = i % 2; G.style(.05 + .25 * (i % 3)); crane(G, X(left ? 1600 - p * 1760 : -150 + p * 1760), G.Y(170 + i * (E * 900 + 330) / 9 - 60 * sin(p * PI)), -1500 - i * 60, (.34 - .06 * (i % 3)) * k, left ? -1 : 1, i, -.08); }
      G.style(); for (const [x, y, w, z, d] of [[250, 330, 620, -1900, 30], [1290, 640, 760, -1700, -40], [330, 900, 520, 420, 50]]) { const r = RECT.cloud, kk = w * max(G.w / 1440, u * .8) / r[6]; G.style(z < 0 ? .3 : 0); G.put('cloud', X(x) + sin(t * .11 + x) * d * u, G.Y(y) - (z > 0 ? (q - .3) * 260 * u : 0), z * u, kk); }
      castle(G, cx, foot, ck, { floors, wings: true, turn: G.mix(.95, -.36, ss(-.35, E + .32, q)) + sin(t * .13) * .025, z: -40 * u });
      G.sea(Y(tall ? 822 : 850), 38 * k, 605 * u, { ink: .85, drift: t * 8, last: 1 }); G.sea(Y(tall ? 852 : 882), 48 * k, 620 * u, { ink: 1, drift: -t * 10, last: 1 });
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
