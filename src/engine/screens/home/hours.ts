import { abs, cos, floor, min, PI, sin } from '../../maths';
import { INK, PAPER, RED, type Screen } from '../../types';
import { crane, hills, lantern, rnd, stars, wrap } from '../kit';

/** thirty-six hours at one long table */
export const hours: Screen = {
  rest: 0.5,
  rest2: 2.4,
  points: [
    // day: a kite in the far sky, right to left. Night: back again behind the moon
    [1560, 250, -700, { at: 0 }],
    [1290, 190, -1600, { at: 0 }],
    [1000, 215, -2350, { at: 0 }],
    [700, 165, -2600, { at: 0, v: 0.55 }],
    [400, 225, -2500, { at: 0 }],
    [170, 175, -2200, { at: 0 }],
    [40, 240, -1950, { at: 0 }],
    [150, 335, -2050, { at: 0 }],
    [450, 315, -2400, { at: 0 }],
    [760, 245, -2600, { at: 0, v: 1.75 }],
    [1080, 300, -2500, { at: 0 }],
    [1340, 235, -2100, { at: 0 }],
    [1490, 165, -1400, { at: 0 }],
    // dawn: down over the builders, close enough to take their hats off
    [1420, 230, -700, { at: 0 }],
    [1220, 440, -200, { at: 0 }],
    [930, 620, 110, { at: 0, v: 2.74 }],
    [560, 690, 250, { at: 0 }],
    [200, 680, 380, { at: 0 }],
    [-170, 600, 500, { at: 0.1 }],
    [-420, 620, 480, { at: 0.45 }],
  ],
  suns: [
    {
      ground: PAPER,
      sun: INK,
      z: -3800,
      way: [
        [-0.4, 1290, 230, 60],
        [0.1, 1200, 205, 74],
        [1.0, 330, 240, 88],
      ],
      ball: [-0.45, 0.1],
      swell: [0.98, 1.42],
    },
    {
      ground: INK,
      sun: RED,
      z: -3800,
      way: [
        [1.4, 260, 330, 60],
        [1.85, 640, 205, 92],
        [2.35, 1040, 250, 100],
      ],
      ball: [1.45, 1.75],
      swell: [2.3, 2.72],
    },
    { ground: RED, sun: INK, z: -3800, x: 1180, y: 210, r: 78, ball: [2.8, 3.15], swell: [3.2, 3.8] },
  ],
  draw(G) {
    const { X, Y, u, t, q, ss, clamp } = G,
      g = G.ground(),
      night = g === 0,
      k = G.tall ? u * 1.12 : u,
      hour = 36 * clamp((q - 0.1) / 2.62),
      seats = G.tall ? [210, 720, 1230] : [170, 390, 610, 830, 1050, 1270],
      floorY = Y(848),
      rim = night ? 1 : 0;
    const w = G.word('clock');
    if (w) w.value = floor(hour + 0.001);
    if (night) stars(G, 46, 40, 560, ss(1.42, 1.6, q));
    hills(G, Y(760), 0.8, -3000, g === 2 ? 0.82 : 0.78, q * 160 + t);
    // the rope of lanterns: paper by day, lit at night
    const sagY = (x: number) => Y(574) + 26 * u * (1 - ((x / G.w) * 2 - 1) ** 2);
    G.style(0, 1, 0);
    G.cloth(
      night ? 'paper' : 'ink',
      16,
      (i: number, o: number[]) => {
        const x = (G.w * i) / 16,
          y = sagY(x);
        o[0] = x;
        o[1] = y - 1.2;
        o[2] = x;
        o[3] = y + 1.2;
      },
      -420 * u,
    );
    const nl = G.tall ? 4 : 8;
    for (let i = 0; i < nl; i++) {
      const x = (G.w * (i + 0.5)) / nl;
      lantern(G, x, sagY(x) - 2, -410, 0.4 * k, i, night && q > 1.46 + i * 0.03);
    }
    // the table and what is on it
    const ty = Y(772);
    G.style();
    G.box('ink', -10, ty - 2 * u, G.w + 20, 17 * u, -300 * u);
    G.box('paper', -10, ty + 2 * u, G.w + 20, 8.5 * u, -299 * u);
    for (let x = 60; x < 1440; x += 230) G.box('ink', X(x), ty + 14 * u, 9 * u, 80 * u, -301 * u);
    G.style(0, 1, rim);
    seats.forEach((x, i) => {
      G.put(
        floor(t * 1.4 + i * 0.6) & 1 ? 'laptopA' : 'laptopB',
        X(x) + 74 * k,
        ty,
        -290 * u,
        0.62 * k,
        0,
        1,
        0.5,
        1,
      );
      if ((t * 1.8 + i * 0.4) % 1 < 0.55)
        G.box('red', X(x) + (50 + ((i * 13) % 30)) * k, ty - 27 * k, 7 * k, 4 * k, -289 * u);
    });
    const mid = (i: number) => X((seats[i] + seats[i + 1]) / 2) + 46 * k;
    G.put('tea', mid(0) + 26 * k, ty, -288 * u, 0.5 * k, 0, 1, 0.5, 1);
    if (g !== 2) {
      const s = wrap(t * 0.35);
      G.style(0, sin(s * PI) * 0.8);
      G.put('steam', mid(0) + 14 * k, ty - (34 + s * 34) * k, -288 * u, 0.42 * k);
    }
    G.style(0, 1, rim);
    const wave = sin(t * 0.9) > 0.2 && floor(t * 5) & 1;
    G.put(wave ? 'robotB' : 'robotA', mid(seats.length - 2) + 22 * k, ty, -288 * u, 0.56 * k, 0, 1, 0.4, 1);
    {
      const a = t * 0.7,
        dx = X(1120) + sin(a) * 90 * u,
        dy = Y(486) + sin(a * 2.3) * 14 * u;
      G.put('drone', dx, dy, -280 * u, 0.5 * k, cos(a) * 0.12);
    }
    // the builders. The dragon's wind at the last hour takes their hats
    seats.forEach((sx, i) => {
      const x = X(sx),
        tired = i === 2 || (G.tall && i === 1) ? ss(0.86, 1.2, q) * (1 - ss(1.9, 2.15, q)) : 0,
        up = clamp((q - 2.66 - (seats.length - 1 - i) * 0.035) / 0.62),
        y = floorY + sin(t * 1.7 + i * 2) * 0.8 * k + tired * 5 * k,
        nod = sin(t * (1.1 + i * 0.13) + i) * 0.035 * (1 - tired) + tired * (0.42 + sin(t * 1.2) * 0.03);
      G.style(0, 1, rim);
      const hop = up > 0 ? abs(sin(up * 9 + i)) * 16 * k * (1 - up) : 0;
      if (up > 0.02)
        G.put('cheer', x, y - hop, -200 * u, 0.92 * k, sin(t * 7 + i) * 0.05 * (1 - up * 0.6), 1, 0.5, 1);
      else G.put('cape', x, y, -200 * u, 0.92 * k, tired * 0.05, 1, 0.5, 1);
      const hy = y - 140 * k - hop;
      G.put('head', x + tired * 12 * k, hy + 34 * k + tired * 9 * k, -199 * u, 0.74 * k, nod, 1, 0.5, 0.9);
      const fly = up > 0 ? up : 0,
        side = rnd(i + 3) - 0.5;
      G.put(
        'hat',
        x + tired * 18 * k - fly * (150 + 220 * rnd(i)) * u,
        hy +
          (fly ? 0 : 2 * k) -
          sin(min(1, fly * 1.05) * PI * 0.62) * (330 + 160 * rnd(i * 2)) * u +
          tired * 14 * k +
          fly * fly * 60 * u,
        (fly ? 330 : -198) * u,
        k * (1 + fly * 0.35),
        nod * 1.4 + fly * (7 + 5 * side) * (i % 2 ? 1 : -1),
        1,
        0.5,
        0.7,
      );
    });
    G.style();
    G.box('ink', -10, floorY - 2 * u, G.w + 20, 60 * u, -150 * u);
    G.style(0, 1);
    G.box('paper', -10, floorY + 3 * u, G.w + 20, 2.4 * u, -149 * u);
    if (g === 1)
      for (let i = 0; i < 5; i++) {
        const p = clamp((q - 2.5 - i * 0.05) / 1.3);
        if (p > 0 && p < 1)
          crane(
            G,
            X(-150 + p * 1900),
            Y(430 - 260 * p + i * 34 * (i % 2 ? 1 : -1)),
            -900 - i,
            0.32 * k,
            1,
            i,
            -0.2,
          );
      }
  },
};
