import type { Stage } from '../stage';
import { INK, PAPER, type Screen } from '../types';
import { beside, flock, hills, lantern, lights, middle, pass, stars } from './kit';
import { leafThrough } from './reader';

export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  // behind the gate from the right, out at its left, and up to the sun
  points: [
    [1500, 330, -3600],
    [1200, 260, -2600],
    [900, 360, -1700],
    [1250, 520, -1000],
    [1560, 600, -480],
    [1600, 645, -270, { P: [450, 640, -260] }],
    [1440, 640, -250, { P: [370, 642, -250] }],
    [1240, 596, -250, { P: [292, 612, -250] }],
    [1040, 626, -250, { P: [216, 634, -250] }],
    [840, 640, -240, { P: [140, 640, -230] }],
    [660, 612, -170, { P: [68, 604, -160] }],
    [545, 530, -70, { P: [34, 526, -60] }],
    [530, 422, 10, { P: [46, 440, 10] }],
    [616, 344, 60, { P: [104, 386, 60] }],
    [770, 338, 85, { v: 0, look: [1, 0.06, 0.1], P: [176, 372, 85] }],
    [782, 322, 90, { v: 0.5, look: [1, 0.06, 0.1], P: [184, 358, 90] }],
    [1000, 330, 200, { P: [270, 350, 180] }],
    [1240, 480, 300, { at: 0.15, P: [352, 420, 250] }],
    [1440, 660, 260, { at: 0.4, P: [390, 560, 230] }],
    [1600, 760, 120, { at: 0.7, P: [410, 700, 120] }],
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
    if (G.ground() === PAPER) hills(G, Y(905), 0.8, -4000, 0.8, t * 1.6);
    flock(G, 3, Y(200), 0.3, -1);
    G.style(0, 1, G.ground() === INK ? 1 : 0);
    const x = X(G.tall ? 980 : 1060),
      y = Y(G.tall ? 770 : 894),
      k = (G.tall ? 1.6 : 2.02) * u;
    G.put('gate', x, y, -60 * u, k, 0, 1, 0.5, 1);
    for (const s of [-1, 1])
      lantern(G, x + s * 118 * k, y - 214 * k, -58, ((0.5 * k) / u) * 0.62 * u, s + 1, false);
    G.style();
    pass(G, 'cloud', 0.7, 1.7, 420, 660, 420, 80);
  },
};

/** Night with paper lanterns, behind everything there is to read. */
const night = (seed: number) => (G: Stage) => {
  if (middle(G)) stars(G, 60, 0, 900, 0.8);
  lights(G, 28, () => 0.8, seed);
};

/** A stretch of the page the dragon passes at the side: 0 on the right, 1 on the left. */
const read = (side: number, seed: number): Screen => ({
  points: (P) => beside(P, P.all('.in'), side),
  draw: night(seed),
});

export const why = read(0, 61);
export const tiers = read(1, 71);
export const hand: Screen = {
  ...read(0, 77),
  draw(G) {
    night(77)(G);
    G.style();
    for (const q of G.boxes('dot'))
      G.put('dot', q.x + q.w / 2, q.y - G.oyCam() + q.h / 2, -4 * G.u, q.w / 52);
  },
};
export const book: Screen = { ...read(1, 79), wire: leafThrough };
export const wall: Screen = {
  points: (P) => beside(P, P.all('.roll'), 0, true),
  draw: night(83),
};
