import { floor } from '../maths';
import { INK, PAPER, type Point, type Screen } from '../types';
import { flock, hills, lights, middle, pass, stars } from './kit';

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
    [980, 560, 150],
    [760, 690, 300, { at: 0.2 }],
    [420, 760, 380, { at: 0.45 }],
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
  points: (P) => {
    const l: Point[] = [],
      y = P.all('.yr');
    y.forEach((e, i) => {
      const s = i % 2,
        a = (q: number) => (s ? 1 - q : q),
        side = s ? -1 : 1;
      l.push(
        P.pin(e, a(-0.16), -0.05, P.tall ? -130 : 190),
        P.pin(e, a(0.02), 0.42, 60, { n: side }),
        P.pin(e, a(0.14), 0.72, -120, { n: side }),
        P.pin(e, a(0.36), 0.98, 40, { v: true, early: 0.42, n: side }),
        P.pin(e, a(0.58), 0.66, 80, { n: side }),
        P.pin(e, a(0.66), 0.3, -110, { n: side }),
        P.pin(e, a(0.88), 0.02, -40, { n: side }),
        P.pin(e, a(1.12), -0.16, P.tall ? -50 : 120),
        P.pin(e, a(P.tall ? 1.3 : 1.72), 0.06, P.tall ? -230 : 230),
      );
    });
    return l;
  },
  draw(G) {
    if (middle(G)) stars(G, 60, 0, 900, 0.8);
    lights(G, 90, (p: number) => 0.08 + p * p * 0.9, 3);
  },
};

export const why: Screen = {
  points: (P) => {
    const l: Point[] = [],
      s = P.all('.strip');
    s.forEach((e, i) => {
      const row = floor(i / (P.tall ? 2 : P.pin(s[0], 0, 0, 0)[1] === P.pin(s[3], 0, 0, 0)[1] ? 6 : 3));
      if (!i) l.push(P.pin(e, -0.32, 0.3, -60), P.pin(e, -0.2, 0.94, 30));
      l.push(P.pin(e, row % 2 ? 0.1 : 0.5, 1.03, i % 2 ? -140 : 110, i === 0 ? { v: true } : {}));
    });
    return l;
  },
  draw(G) {
    if (middle(G)) {
      stars(G, 60, 0, 900, 0.8);
    }
    lights(G, 34, () => 0.8, 21);
  },
};

export const who: Screen = {
  points: (P) => {
    const e = P.all('.big li');
    return [
      P.pin(e[0], 1.3, -0.9, 120, { v: true, early: 0.5 }),
      P.pin(e[0], 1.02, 0.1, -60),
      P.pin(e[1], 0.8, 0.5, -190),
      P.pin(e[2], 0.84, 0.8, -190),
      P.pin(e[2], 1.12, 1.5, -30),
      P.pin(e[2], 1.5, 1.1, 90),
      P.pin(e[2], 1.62, -0.1, 140, { v: true, early: 0.12 }),
      P.pin(e[2], 1.4, -0.8, 100),
      P.pin(e[2], 0.9, 3.4, -260),
    ];
  },
  draw(G) {
    if (middle(G)) stars(G, 60, 0, 900, 0.8);
    lights(G, 34, (p: number) => 0.8 - p * 0.5, 47);
  },
};
