import { floor } from '../maths';
import { INK, PAPER, type Screen } from '../types';
import { flock, hills, lantern, lights, middle, pass, stars } from './kit';

export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  points: [
    [1060, 470, -4600, { N: [980, 480, -4600] }],
    [1060, 500, -3000, { N: [980, 500, -3000] }],
    [1060, 560, -1500, { N: [980, 540, -1500] }],
    [1060, 620, -640, { N: [980, 580, -640] }],
    [1056, 640, -70, { N: [975, 600, -70] }],
    [985, 660, 210, { N: [860, 650, 160] }],
    [820, 650, 300, { N: [560, 680, 220] }],
    [620, 590, 230, { N: [250, 640, 180] }],
    [500, 480, 70, { N: [120, 530, 60] }],
    [560, 372, -50, { N: [230, 420, -20] }],
    [690, 330, 30, { N: [390, 372, 30] }],
    [770, 338, 80, { v: 0, look: [1, 0.06, 0.1], N: [470, 372, 80] }],
    [782, 322, 85, { v: 0.5, look: [1, 0.06, 0.1], N: [482, 358, 85] }],
    [1000, 330, 200],
    [1240, 480, 300, { at: 0.15 }],
    [1420, 640, 260, { at: 0.4 }],
  ],
  suns: [
    {
      ground: PAPER,
      sun: INK,
      x: 1060,
      y: 420,
      r: 236,
      z: -900,
      swell: [0.62, 1.12],
      N: { x: 980, y: 455, r: 168 },
    },
  ],
  draw(G) {
    const { X, Y, u, t } = G;
    if (G.ground() !== PAPER) return;
    hills(G, Y(905), 0.8, -4000, 0.8, t * 1.6);
    flock(G, 3, Y(200), 0.3, -1);
    G.style();
    const x = X(G.tall ? 980 : 1060),
      y = Y(G.tall ? 770 : 894),
      k = (G.tall ? 1.6 : 2.02) * u;
    G.put('gate', x, y, -60 * u, k, 0, 1, 0.5, 1);
    for (const s of [-1, 1])
      lantern(G, x + s * 118 * k, y - 214 * k, -58, ((0.5 * k) / u) * 0.62 * u, s + 1, false);
    pass(G, 'cloud', 0.7, 1.7, 420, 660, 420, 80);
  },
};

export const tiers: Screen = {
  points: (P) => {
    const h = P.all('.title .l')[0],
      b = P.all('.tier'),
      c = P.tall ? 2 : 5,
      l = [P.pin(h, 1.35, -0.9, 60)];
    b.forEach((e, i) => {
      const r = floor(i / c) % 2;
      l.push(
        P.pin(
          e,
          r ? 0.3 : 0.55,
          P.tall ? 1.0 : 1.05,
          i % 2 ? 120 : -150,
          i % c === 0 ? { v: true, early: 0.1 } : {},
        ),
      );
    });
    const z = b[b.length - 1];
    l.push(P.pin(z, 1.5, 1.1, 90), P.pin(z, 1.1, P.tall ? 1.5 : 1.75, -100));
    return l;
  },
  draw(G) {
    if (middle(G)) stars(G, 60, 0, 900, 0.8);
    lights(G, 26, () => 0.8, 61);
  },
};

export const wall: Screen = {
  points: (P) => {
    const h = P.all('.title .l')[0],
      b = P.all('.roll'),
      l = [P.pin(h, 1.5, 0.1, 60, { v: true, early: 0.2 })];
    b.forEach((e) => {
      l.push(
        P.pin(e, 1.03, 0.06, -170),
        P.pin(e, 1.055, 0.3, 40),
        P.pin(e, 0.97, 0.55, -190),
        P.pin(e, 0.4, 0.8, -230),
        P.pin(e, -0.05, 0.9, -40, { v: true, early: 0.1 }),
        P.pin(e, 0.12, 1.05, 130),
        P.pin(e, 0.5, 1.09, 100),
      );
    });
    return l;
  },
  draw(G) {
    if (middle(G)) stars(G, 60, 0, 900, 0.8);
    lights(G, 30, () => 0.8, 83);
  },
};
