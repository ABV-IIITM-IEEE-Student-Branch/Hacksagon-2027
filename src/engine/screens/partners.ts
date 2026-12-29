import { sin } from '../maths';
import { PAPER, type Point, RED, type Screen } from '../types';
import { flock, hills, middle, pass } from './kit';

export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  points: [
    [1500, 240, -3600],
    [1250, 200, -2700],
    [880, 260, -1800],
    [600, 420, -1000],
    [560, 590, -420, { N: [420, 540, -420] }],
    [740, 700, -80, { N: [560, 640, -80] }],
    [1010, 706, 120, { N: [860, 652, 120] }],
    [1240, 620, 150, { N: [1130, 590, 140] }],
    [1330, 480, 10, { N: [1250, 490, 10] }],
    [1230, 372, -140, { N: [1190, 392, -140] }],
    [1060, 372, -90, { N: [1010, 376, -90] }],
    [930, 436, 50, { v: 0, look: [-1, 0.1, 0.14], N: [860, 426, 50] }],
    [920, 418, 55, { v: 0.5, look: [-1, 0.1, 0.14], N: [852, 412, 55] }],
    [760, 470, 180],
    [520, 600, 280, { at: 0.2 }],
    [220, 640, 240, { at: 0.45 }],
  ],
  suns: [
    {
      ground: RED,
      sun: PAPER,
      x: 1010,
      y: 440,
      r: 240,
      z: -900,
      swell: [0.62, 1.12],
      N: { x: 960, y: 455, r: 175 },
    },
  ],
  draw(G) {
    const { Y, u, t } = G;
    if (G.ground() !== RED) return;
    hills(G, Y(905), 0.8, -4000, 0.82, t * 1.6);
    flock(G, 4, Y(250), 0.32, 1);
    G.style();
    const k = (G.tall ? 1.5 : 2.05) * u,
      b = sin(t * 0.6) * 0.008;
    G.put('pine', G.w + 40 * u, Y(G.tall ? 752 : 812), -20 * u, k, b, -1, 0.02, 0.98);
    pass(G, 'cloud', 0.7, 1.7, 420, 660, 420, 80);
  },
};

/** Stems of bamboo: across, size, and how far back. */
const bamboo = [
  [1420, 1, 0],
  [1462, 0.84, 1],
  [30, 0.8, 2],
];

export const list: Screen = {
  points: (P) => {
    const l: Point[] = [];
    P.all('.mate .paper').forEach((e, i) => {
      const r = i % 2,
        a = (q: number) => (r ? 1 - q : q);
      l.push(
        P.pin(e, a(-0.17), -0.12, 120, { v: true, early: 0.34 }),
        P.pin(e, a(0.03), 0.3, -150),
        P.pin(e, a(0.34), 0.66, -190),
        P.pin(e, a(0.56), 1.06, -50),
      );
      l.push(
        ...(P.tall
          ? [P.pin(e, a(0.95), 1.2, -210), P.pin(e, a(1.12), 1.7, -240), P.pin(e, a(1.1), 2.6, -240)]
          : [P.pin(e, a(0.84), 1.3, 110), P.pin(e, a(1.4), 1.44, 140), P.pin(e, a(2.0), 1.36, -200)]),
      );
    });
    const kinds = P.all('.partner-kinds')[0];
    if (kinds)
      l.push(P.pin(kinds, 0.85, -0.25, -220), P.pin(kinds, 0.5, 0.5, -240), P.pin(kinds, 0.15, 1.15, -180));
    return l;
  },
  draw(G) {
    const { u, t } = G;
    if (!middle(G)) return;
    hills(G, G.h * 1.01, 0.8, -5000, 0.84, t * 1.4);
    for (const [x, s, i] of bamboo) {
      if (G.tall && i !== 1) continue;
      G.style(0.5 + i * 0.1);
      const w = sin(t * 0.6 + i) * 0.012;
      for (let j = 0; j < 3; j++)
        G.put(
          'bamboo',
          G.X(x) + w * (2 - j) * 500 * u,
          G.h * 1.05 - j * 512 * s * u,
          (-3000 - i) * u,
          s * u,
          w,
          1,
          0.5,
          1,
        );
      for (let j = 0; j < 3; j++)
        G.put(
          'leaves',
          G.X(x) - 6 * u,
          G.h * (0.2 + j * 0.24 + i * 0.06),
          (-2990 - i) * u,
          0.8 * s * u,
          sin(t * 0.9 + j + i) * 0.09,
          j % 2 ? 1 : -1,
          0.03,
          0.1,
        );
    }
    G.style();
  },
};
