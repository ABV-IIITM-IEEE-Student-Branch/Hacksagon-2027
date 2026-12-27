import { cos, PI, sin } from '../../maths';
import { PAPER, type Point, RED, type Screen } from '../../types';
import { crane, rnd, wrap } from '../kit';

/** The dragon closes round the last sun: points on a circle, from one angle to another. */
const ring = (from: number, to: number, step: number, z0: number, z1: number) => {
  const l: Point[] = [];
  for (let a = from; a <= to + 0.01; a += step) {
    const q = (a - from) / (to - from),
      r = (a * Math.PI) / 180;
    l.push([
      720 + 325 * Math.cos(r),
      500 + 325 * Math.sin(r),
      z0 + (z1 - z0) * q,
      { c: 1, at: 0, n: 1, m: 0.8, a: 0.3 },
    ]);
  }
  return l;
};

const closed = ring(-88, 278, 18.3, -40, 40);
closed[closed.length - 1][3]!.v = 0.72;

/** petals and cranes for the last sun */
export const register: Screen = {
  rest: 0.8,
  points: [
    // closed round the last sun
    [120, 440, -320, { at: 0 }],
    [300, 290, -150, { at: 0 }],
    [500, 205, -70, { at: 0, n: 1 }],
    ...closed,
    [800, 172, 50, { at: 0, v: 1.0, c: 1, n: 1, m: 0.8 }],
    [980, 210, 70, { at: 0 }],
    [1220, 330, 60, { at: 0.1 }],
    [1400, 520, 20, { at: 0.35 }],
    [1480, 760, -40, { at: 0.7 }],
  ],
  suns: [
    {
      ground: PAPER,
      sun: RED,
      x: 720,
      y: 500,
      r: 268,
      z: -900,
      c: 1,
      ball: [-0.35, 0.25],
      swell: [1.02, 1.56],
    },
  ],
  draw(G) {
    const { u, t } = G;
    for (let i = 0; i < (G.tall ? 18 : 30); i++) {
      const p = wrap(rnd(i) + t * (0.05 + 0.03 * rnd(i + 4))),
        d = rnd(i * 3);
      G.style(d * 0.5, 1);
      G.put(
        'petal',
        G.w * wrap(rnd(i * 5) - p * 0.22) + sin(t + i) * 20 * u,
        G.oy + G.h * (p * 1.15 - 0.08),
        (d > 0.55 ? -400 : 260) * u,
        (0.42 + 0.4 * (1 - d)) * u,
        t * (1 + rnd(i)) * (i % 2 ? 1 : -1),
      );
    }
    G.style();
    if (!G.tall)
      for (let i = 0; i < 2; i++) {
        const a = t * 0.16 + i * PI,
          dir = cos(a + PI / 2) > 0 ? 1 : -1;
        crane(
          G,
          G.C(720 + 560 * cos(a)),
          G.D(330 + 150 * sin(a)),
          sin(a) * 700 - 40,
          (0.42 + 0.1 * sin(a)) * u,
          dir,
          i,
          -0.1 * cos(a),
        );
      }
  },
};
