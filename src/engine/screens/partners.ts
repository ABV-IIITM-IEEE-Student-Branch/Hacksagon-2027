import { sin } from '../maths';
import { PAPER, type Point, RED, type Screen } from '../types';
import { beside, flock, hills, middle, pass } from './kit';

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
    // out on the left, between the title and the words
    [760, 420, 120, { at: 0, P: [150, 400, 60] }],
    [470, 470, 40, { at: 0, P: [60, 440, 20] }],
    [160, 540, 0, { at: 0, P: [-14, 500, 0] }],
    [-140, 620, 20, { at: 0.1, P: [-44, 600, 10] }],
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
  // behind a logo and below its words to the other side, where the next one hangs
  points: (P) => {
    const mates = P.all('.mate'),
      kinds = P.all('.partner-kinds');
    if (P.tall) return beside(P, [...mates, ...kinds], 1, true, 0.13);
    const l: Point[] = [];
    mates.forEach((mate, i) => {
      const e = mate.querySelector('.paper')!,
        r = i % 2,
        a = (q: number) => (r ? 1 - q : q),
        low = 1 + ((mate.clientHeight - e.clientHeight) / 2 + 0.1 * P.vh) / e.clientHeight,
        out = P.pin(e, 0, low - 0.1, -20);
      out[0] = r ? 40 : 1400;
      l.push(
        P.pin(e, a(-0.17), -0.06, 60, { v: true, early: 0.3 }),
        P.pin(e, a(0.05), 0.4, -150),
        P.pin(e, a(0.5), 0.72, -170),
        P.pin(e, a(0.92), low - 0.06, -60),
        P.pin(e, a(1.5), low, 20),
        out,
      );
    });
    return [...l, ...beside(P, kinds, 0, true)];
  },
  draw(G) {
    const { u, t } = G;
    if (!middle(G)) return;
    hills(G, G.h * 1.01, 0.8, -5000, 0.84, t * 1.4);
    if (G.tall) return; // no room for bamboo beside the words
    for (const [x, s, i] of bamboo) {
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
