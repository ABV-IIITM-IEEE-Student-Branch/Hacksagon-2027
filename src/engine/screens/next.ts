import { cos, PI, sin } from '../maths';
import { INK, type Point, type PointOptions, RED, type Screen } from '../types';
import { flock, stars } from './kit';

/** the last screen of every page: the dragon circles a sun, and the sun is the way to the next page */
export const next: Screen = {
  rest: 0.7,
  points: (P) => {
    const rx = P.tall ? 318 : 470,
      ry = P.tall ? 205 : 190,
      l: Point[] = [[250, 190, -480, { at: 0, c: 1 }]];
    for (let i = 0; i <= 15; i++) {
      const a = ((-138 + i * 18.4) * PI) / 180,
        o: PointOptions = { at: 0, c: 1, m: 0.82, a: 0.5 };
      if (i === 2) o.v = -0.2;
      if (i === 15) o.v = 0.62;
      l.push([720 + rx * cos(a), 500 + ry * sin(a) - 40 * cos(a), rx * 0.9 * sin(a), o]);
    }
    l.push([
      720 + rx * cos(2.56),
      500 + ry * sin(2.56) + 34,
      rx * 0.9 * sin(2.56) + 20,
      { at: 0, c: 1, m: 0.82, a: 0.5, v: 0.8 },
    ]);
    return l;
  },
  suns: [{ ground: INK, sun: RED, x: 720, y: 500, r: 268, z: -12, c: 1, ball: [-0.4, 0.15] }],
  draw(G) {
    const { Y } = G;
    if (G.ground() === INK) stars(G, 40, 20, 880, 0.8);
    flock(G, 3, Y(250), 0.34, 1, -1700);
  },
};
