import { RECT } from '../draw/sheet';
import { cos, max, min, PI, sin } from '../maths';
import { INK, type Point, RED, type Screen } from '../types';
import { castle } from './castle';
import { flock, hills, middle, stars } from './kit';

/** schedule: up the castle, one floor for every date. The camera climbs while the text scrolls on */
const keep = (o) =>
  o.tall
    ? { x: 1104, foot: 0.95, k: 1.02, floors: 17 }
    : { x: o.slim ? 1120 : 1140, foot: 0.895, k: 0.86, floors: 13 };

const tallness = (o, uk: number) => (104 + o.floors * 108 + 210) * o.k * uk;

/** Clouds round the castle: across, width, depth, and how far up. */
const clouds = {
  tall: [
    [1430, 700, -2100, 0.3],
    [1500, 620, 480, 0.5],
    [1330, 520, -1900, 0.74],
    [1420, 640, 520, 0.97],
  ],
  wide: [
    [760, 420, -2100, 0.3],
    [1340, 700, -1800, 0.5],
    [1420, 460, 480, 0.7],
    [1130, 560, 520, 0.96],
  ],
};

export const climb: Screen = {
  intro: 2.8,
  rest: 0,
  lift: (P) => {
    const o = keep(P);
    return [0, P.H, tallness(o, P.uk) + (1 - o.foot) * P.vh + 60];
  },
  points: (P) => {
    const o = keep(P),
      U = P.uk,
      foot = (o.foot * P.vh - P.vh / 2) / U + 450,
      l: Point[] = [
        [300, 200, -3600],
        [600, 260, -2800],
        [1000, 200, -2000],
        [1420, 260, -1200],
        [1560, 480, -500],
      ],
      n = P.H - 0.9; // one turn round the keep for every floor
    for (let q = 0.06, i = 0; q < n; q += 0.088, i++) {
      const y = (P.tall ? 560 : 560) - 60 * min(1, q) - P.fall(q) / U,
        h = (foot - y) / o.k,
        r = max(118, 330 - h * (P.tall ? 0.115 : 0.155)),
        a = (P.tall ? 1.75 : 2.5) + ((q - 0.96) / 0.96) * PI * 2;
      l.push([
        o.x + r * o.k * cos(a),
        y,
        r * 0.92 * o.k * sin(a),
        { fix: 1, w: 1, c: 1, m: 0.74, a: 0.4, v: q },
      ]);
    }
    return l;
  },
  suns: [
    {
      ground: INK,
      sun: RED,
      x: 1010,
      y: 400,
      r: 250,
      z: -3000,
      swell: [0.42, 0.98],
      N: { x: 1130, y: 330, r: 190 },
    },
  ],
  draw(G) {
    const { u, t, q } = G,
      o = keep(G),
      s = (G.K(1720) - G.K(720)) / 1000,
      y = G.h * o.foot + G.oy + G.up,
      H = tallness(o, s);
    if (middle(G) || G.q < 0) {
      if (G.ground() === INK) stars(G, 60, 0, 900, 0.9);
      hills(G, G.h * 1.0 + G.clamp((y - G.h * o.foot) * 0.32, 0, G.h * 0.5), 0.9, -4600, 0.8, t * 1.3);
    }
    flock(G, 4, G.h * 0.3, 0.32, -1, -2200);
    for (const [x, w, z, at] of G.tall ? clouds.tall : clouds.wide) {
      const r = RECT.cloud,
        k = (w * max(G.w / 1440, u * 0.8)) / r[6];
      G.style(z < 0 ? 0.3 : 0);
      G.put(
        'cloud',
        G.X(x) + sin(t * 0.1 + x) * 40 * u,
        y - H * at + (z > 0 ? (y - G.h * at) * 0.1 : 0),
        z * u,
        k,
      );
    }
    G.style();
    if (y - H < G.h * 1.2)
      castle(G, G.K(o.x), y, o.k * s, {
        floors: o.floors,
        wings: !G.slim,
        turn: 0.62 - q * 0.34 + sin(t * 0.13) * 0.02,
        z: -30 * u,
      });
  },
};
