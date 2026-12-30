import { INK, PAPER, type Point, type Screen } from '../types';
import { beside, flock, hills, lights, middle, pass, stars } from './kit';

export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  points: [
    [1500, 330, -3600],
    [1330, 250, -3000],
    [1000, 240, -2400],
    [600, 330, -1800],
    [230, 470, -1100],
    [40, 540, -420],
    [66, 640, 60],
    [238, 648, 120],
    [410, 560, 40],
    [520, 420, -90, { N: [560, 420, -110] }],
    [640, 270, -100, { N: [690, 300, -150] }],
    [820, 175, 30, { N: [850, 330, -120] }],
    [1010, 168, 120, { N: [1060, 352, -20] }],
    [1180, 250, 90, { N: [1230, 420, 40] }],
    [1262, 390, 30, { N: [1290, 520, 30] }],
    [1216, 505, 40, { N: [1200, 600, 40] }],
    [1120, 545, 60, { v: 0, look: [-1, 0, 0.12], N: [1060, 612, 60] }],
    [1112, 522, 65, { v: 0.5, look: [-1, 0, 0.12], N: [1052, 596, 65] }],
    // back below the title and out on the left, clear of the words
    [960, 566, 20, { at: 0, P: [196, 600, -40] }],
    [640, 600, -120, { at: 0, P: [96, 626, -110] }],
    [260, 560, -140, { at: 0, P: [16, 620, -90] }],
    [-140, 640, -40, { at: 0.1, P: [-34, 700, 0] }],
  ],
  suns: [
    {
      ground: PAPER,
      sun: INK,
      x: 1070,
      y: 470,
      r: 232,
      z: -300,
      swell: [0.62, 1.12],
      N: { x: 980, y: 560, r: 170 },
      S: { x: 1060, y: 520, r: 190 },
    },
  ],
  draw(G) {
    const { Y, t } = G;
    if (G.ground() === PAPER) hills(G, Y(905), 0.86, -4000, 0.8, t * 1.6);
    flock(G, 5, Y(300), 0.3, -1);
    G.style();
    pass(G, 'cloud', 0.7, 1.7, 1120, 700, 420, 80);
    pass(G, 'cloud', 0.85, 1.6, 300, 420, -500, -50);
  },
};

export const years: Screen = {
  // behind the first figures, round the corner of the last, and down the margin to the next year. Every other year the other way round
  points: (P) => {
    const l: Point[] = [];
    P.all('.yr').forEach((e, i) => {
      const s = i % 2,
        n = s ? -1 : 1,
        a = (q: number) => (s ? 1 - q : q),
        margin = (y: number, z: number) => {
          const p = P.pin(e, 0, y, z);
          p[0] = 720 + n * (P.tall ? 776 : 676);
          l.push(p);
        };
      l.push(
        P.pin(e, a(P.tall ? -0.1 : -0.2), 0.02, 20),
        P.pin(e, a(0.05), 0.48, -70, { n }),
        P.pin(e, a(0.27), P.tall ? 0.8 : 0.9, -75, { v: true, early: 0.3, n }),
        P.pin(e, a(0.54), P.tall ? 0.8 : 1.1, 10, { n }),
        P.pin(e, a(0.82), P.tall ? 0.76 : 1.04, 70, { n }),
        P.pin(e, a(1.03), 0.68, 90, { n }),
        P.pin(e, a(P.tall ? 1.08 : 1.12), 0.24, 80, { n }),
        P.pin(e, a(P.tall ? 1.16 : 1.2), -0.2, 50),
      );
      if (!P.tall) l.push(P.pin(e, a(1.7), -0.34, 0));
      margin(P.tall ? 0.3 : 0.16, -40);
      margin(P.tall ? 1.3 : 1.1, -90);
    });
    return l;
  },
  draw(G) {
    if (middle(G)) stars(G, 60, 0, 900, 0.8);
    lights(G, 90, (p: number) => 0.08 + p * p * 0.9, 3);
  },
};

export const why: Screen = {
  points: (P) => beside(P, P.all('.strips')),
  draw(G) {
    if (middle(G)) stars(G, 60, 0, 900, 0.8);
    lights(G, 34, () => 0.8, 21);
  },
};

export const who: Screen = {
  // a slow curve on the right, where there is room
  points: (P) => {
    const e = P.all('.big li'),
      at = (i: number, x: number, y: number, z: number, o = {}) => {
        const p = P.pin(e[i], 0, y, z, o);
        p[0] = P.tall ? 1500 : x;
        return p;
      };
    return [
      at(0, 1330, -0.8, -40, { v: true, early: 0.3 }),
      at(0, 1130, 0.5, -60),
      at(2, 1290, 0.2, 30),
      at(2, 1350, 1.4, 60, { v: true, early: 0.05 }),
      at(2, 1180, 2.9, 0),
      P.pin(e[2], 0.5, P.tall ? 6.4 : 4.4, -80),
    ];
  },
  draw(G) {
    if (middle(G)) stars(G, 60, 0, 900, 0.8);
    lights(G, 34, (p: number) => 0.8 - p * 0.5, 47);
  },
};
