import { abs, cos, floor, min, sin } from '../maths';
import type { Stage } from '../stage';
import { INK, type Point, RED, type Screen } from '../types';
import { flock, hills, lantern, middle, pass, stars } from './kit';

/** the team: until there are photographs, a builder in a straw hat stands in for everyone. Point at one and the hat comes off */
const person = (G: Stage, x: number, y: number, k: number, i: number, tip: number, z: number, rim) => {
  const { t, u } = G,
    b = sin(t * 1.7 + i * 2) * 0.8 * k,
    nod = sin(t * (1.1 + i * 0.07) + i) * 0.035;
  G.style(0, 1, rim);
  G.put('cape', x, y + b, z * u, 0.92 * k, 0, 1, 0.5, 1);
  G.put('head', x, y + b - 106 * k, (z + 0.4) * u, 0.74 * k, nod + tip * 0.06, 1, 0.5, 0.9);
  G.put(
    'hat',
    x + tip * 34 * k,
    y + b - 140 * k - tip * 44 * k,
    (z + 0.8) * u,
    k,
    nod * 1.4 + tip * 0.5,
    1,
    0.5,
    0.7,
  );
};

const thing = (G: Stage, x: number, y: number, k: number, i: number, z: number, rim) => {
  const { t, u } = G;
  G.style(0, 1, rim);
  switch (i % 6) {
    case 0:
      G.put(
        floor(t * 1.4 + i) & 1 ? 'laptopA' : 'laptopB',
        x + 78 * k,
        y,
        (z + 2) * u,
        0.6 * k,
        0,
        1,
        0.5,
        1,
      );
      break;
    case 1:
      lantern(G, x - 74 * k, y - 118 * k, z - 1, 0.42 * k, i, true);
      break;
    case 2:
      G.put('tea', x + 82 * k, y, (z + 2) * u, 0.5 * k, 0, 1, 0.5, 1);
      break;
    case 3:
      G.put(
        'drone',
        x + 66 * k + sin(t * 0.9) * 12 * k,
        y - 206 * k + sin(t * 2) * 5 * k,
        (z - 1) * u,
        0.46 * k,
        cos(t * 0.9) * 0.1,
      );
      break;
    case 4:
      G.put(
        sin(t * 0.8 + i) > 0.3 && floor(t * 5) & 1 ? 'robotB' : 'robotA',
        x + 84 * k,
        y,
        (z + 2) * u,
        0.6 * k,
        0,
        1,
        0.5,
        1,
      );
      break;
    case 5:
      G.put('craneBody', x - 92 * k, y, (z - 2) * u, 0.5 * k, 0, 1, 0.5, 1);
      G.put(
        'craneNeck',
        x - 86 * k,
        y - 101 * k,
        (z - 1) * u,
        0.5 * k,
        sin(t * 0.8) * 0.05,
        1,
        40 / 170,
        168 / 190,
      );
  }
  G.style();
};

export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  points: [
    [-100, 300, -3600],
    [300, 240, -2800],
    [820, 220, -2000],
    [1300, 300, -1200],
    [1540, 420, -500],
    [1500, 560, -40],
    [1330, 600, 160, { N: [1300, 640, 140] }],
    [1130, 560, 120, { N: [1060, 640, 120] }],
    [960, 440, -40, { N: [760, 560, -40] }],
    [890, 300, -120, { N: [700, 450, -120] }],
    [950, 200, -60, { N: [800, 372, -60] }],
    [1050, 194, 40, { N: [930, 372, 50] }],
    [1140, 270, 90, { v: 0, look: [0.72, 0.55, 0.42], N: [1040, 440, 90] }],
    [1142, 255, 95, { v: 0.5, look: [0.72, 0.55, 0.42], N: [1042, 428, 95] }],
    [1300, 420, 260],
    [1200, 700, 360, { at: 0.2 }],
    [800, 820, 380, { at: 0.4 }],
    [300, 760, 260, { at: 0.6 }],
  ],
  suns: [
    {
      ground: INK,
      sun: RED,
      x: 1080,
      y: 500,
      r: 270,
      z: -900,
      swell: [0.62, 1.12],
      N: { x: 980, y: 560, r: 185 },
    },
  ],
  draw(G) {
    const { X, Y, u, t } = G;
    if (G.ground() !== INK) return;
    stars(G, 70, 0, 900, 0.9);
    hills(G, Y(905), 0.8, -4000, 0.8, t * 1.6);
    const n = G.tall ? 4 : 5,
      k = (G.tall ? 0.92 : 1.12) * u;
    for (let i = 0; i < n; i++) {
      const x = X(G.tall ? 640 + i * 215 : 838 + i * 140);
      person(
        G,
        x,
        Y(G.tall ? 740 : 862) + (i % 2) * 8 * u,
        k * (1 + 0.06 * ((i % 3) - 1)),
        i,
        G.ss(0.86, 1, sin(t * 0.7 - i * 0.55)),
        6 + i * 2,
        1,
      );
    }
    G.style();
    pass(G, 'cloud', 0.7, 1.7, 420, 660, 420, 80);
  },
};

export const crew: Screen = {
  points: (P) => {
    const b = P.all('.crew li'),
      c = P.tall ? 2 : 4,
      l: Point[] = [];
    for (let r = 0; r < b.length / c; r++) {
      const a = b[r * c],
        z = b[min(b.length - 1, r * c + c - 1)],
        f = r % 2 ? [z, a] : [a, z],
        s = r % 2;
      l.push(
        P.pin(f[0], s ? 1.3 : -0.3, 0.1, 60, { v: true, early: 0.2 }),
        P.pin(f[0], s ? 0.55 : 0.45, 0.5, -260),
      );
      if (c > 2)
        l.push(
          P.pin(b[r * c + (s ? 2 : 1)], 0.5, 0.12, -300),
          P.pin(b[r * c + (s ? 1 : 2)], 0.5, 0.52, -300),
        );
      l.push(
        P.pin(f[1], 0.5, 0.16, -260),
        P.pin(f[1], s ? -0.4 : 1.4, 0.5, -20),
        P.pin(f[1], s ? -0.3 : 1.3, 0.95, 140),
      );
    }
    return l;
  },
  draw(G) {
    const { u, t, hand } = G,
      st = G.state.crew || (G.state.crew = []);
    if (middle(G)) {
      hills(G, G.h * 1.01, 0.8, -5000, 0.82, t * 1.4);
      flock(G, 3, G.h * 0.14, 0.3, -1, -2400);
    }
    G.boxes('crew').forEach((q, i) => {
      const y = q.y - G.oyCam() + G.h * (G.tall ? 0.25 : 0.4) - 9 * u;
      if (y < -40 || y - 300 * u > G.h) return;
      const x = q.x + q.w / 2,
        over = abs(hand.x - x) < q.w / 2 && hand.y > y - 260 * u && hand.y < y + 100 * u,
        k = (G.tall ? 1.25 : 1.46) * u;
      st[i] = (st[i] || 0) + ((over ? 1 : 0) - (st[i] || 0)) * min(1, G.dt * 9);
      person(G, x, y, k, i, st[i], -40 + (i % 4) * 3, 1);
      thing(G, x, y, k, i, -40 + (i % 4) * 3, 1);
    });
  },
};
