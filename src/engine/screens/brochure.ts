import { cos, sin } from '../maths';
import { PAPER, RED, type Screen } from '../types';
import { beside, flock, hills, middle } from './kit';
import { leafThrough } from './reader';

/** the brochure opens and the dragon comes out */
export const open: Screen = {
  intro: 2.6,
  rest: 0.3,
  points: [
    [1010, 640, 0, { N: [820, 730, 0] }],
    [1130, 620, 10, { N: [960, 710, 10] }],
    [1262, 560, 60, { N: [1120, 655, 60] }],
    [1370, 560, 110, { N: [1290, 680, 100] }],
    [1400, 680, 130, { N: [1320, 785, 110] }],
    [1290, 790, 170, { N: [1140, 868, 150] }],
    [1080, 812, 200, { N: [760, 878, 170] }],
    [860, 762, 160, { N: [420, 830, 130] }],
    [760, 620, 20, { N: [270, 730, 20] }],
    [790, 440, -80, { N: [290, 625, -60] }],
    [880, 300, -60, { N: [410, 560, -40] }],
    [990, 224, 20, { N: [560, 548, 20] }],
    [1080, 226, 70, { v: 0, look: [0.95, 0.2, 0.25], N: [690, 566, 70] }],
    [1086, 211, 75, { v: 0.5, look: [0.95, 0.2, 0.25], N: [694, 556, 75] }],
    [1240, 200, 120],
  ],
  suns: (P) => [
    {
      ground: PAPER,
      sun: RED,
      z: -900,
      way: P.tall
        ? [
            [-1, 960, 620, 160],
            [0.35, 960, 620, 160],
            [0.8, 960, 560, 0],
          ]
        : [
            [-1, 1110, 420, 226],
            [0.35, 1110, 420, 226],
            [0.8, 1110, 370, 0],
          ],
    },
  ],
  draw(G) {
    const { X, Y, u, t } = G,
      st = G.state.book || (G.state.book = { t }),
      open = G.ss(0.2, 1.5, G.live ? t - st.t : 9),
      k = (G.tall ? 0.78 : 1) * u,
      w = 316 * k,
      h = 446 * k,
      c = cos(-0.3),
      s = sin(-0.3),
      sx = X(G.tall ? 960 : 1120) - w * 0.52,
      y0 = Y(G.tall ? 735 : 600);
    if (G.ground() === PAPER) hills(G, Y(905), 0.8, -4000, 0.8, t * 1.6);
    flock(G, 3, Y(180), 0.3, -1);
    // every leaf hangs on the spine. a: how far it is turned, 0 closed
    let a = 0;
    const at = (o: number[], i: number, d: number, v: number) => {
      const lx = d * w * cos(a),
        lz = d * w * sin(a);
      o[i] = sx + lx * c + lz * s;
      o[i + 1] = y0 + (v - 0.5) * h;
      o[i + 2] = -60 * u + lz * c - lx * s;
    };
    const patch = (name: string, d0: number, d1: number, v0: number, v1: number, order: number) =>
        G.strip3(
          name,
          1,
          (i: number, o) => {
            at(o, 0, d0 + (d1 - d0) * i, v0);
            at(o, 3, d0 + (d1 - d0) * i, v1);
          },
          order * u,
        ),
      turn = (q: number, z: number) => {
        a = q;
        G.key = z * u;
      };
    G.style();
    for (const n of [2, 1, 0]) {
      turn(-0.012 * n, -70 - n * 3);
      patch('ink', -0.004, 1.012 + n * 0.012, -0.008 + n * 0.008, 1.008 + n * 0.008, 0);
      patch('paper', 0.008, 1 + n * 0.012, n * 0.008, 1 + n * 0.008, 1);
    }
    patch('red', 0.1, 0.52, 0.1, 0.17, 2);
    for (let r = 0; r < 9; r++)
      patch('ink', 0.1, r % 3 === 2 ? 0.62 : 0.9, 0.24 + r * 0.072, 0.252 + r * 0.072, 2);
    // one page lifts now and then
    turn(0.05 + open * (0.3 + 0.16 * sin(t * 0.8)), 4);
    patch('ink', 0, 1.008, -0.004, 1.006, 0);
    patch('paper', 0.01, 0.996, 0.008, 0.992, 1);
    for (let r = 0; r < 9; r++)
      patch('ink', 0.1, r % 3 === 1 ? 0.74 : 0.9, 0.12 + r * 0.085, 0.132 + r * 0.085, 2);
    // the cover: the drawn dragon before a red sun
    turn(0.02 + open * (0.86 + 0.07 * sin(t * 0.8 + 0.6)), 130);
    patch('paper', -0.02, 1.036, -0.018, 1.018, 0);
    patch('ink', -0.01, 1.02, -0.01, 1.01, 1);
    patch('red', 0.1, 0.92, 0.8, 0.9, 2);
    patch('paper', 0.1, 0.62, 0.925, 0.94, 2);
    patch('dragon', 0.1, 0.94, 0.2, 0.68, 3);
    G.key = null;
    G.style();
  },
};

/** Leafing through it. */
export const read: Screen = {
  points: (P) => beside(P, P.all('.reader')),
  draw(G) {
    if (middle(G)) hills(G, G.h * 1.01, 0.8, -5000, 0.82, G.t * 1.4);
  },
  wire: leafThrough,
};
