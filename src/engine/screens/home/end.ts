import { RECT } from '../../draw/sheet';
import { max, PI, sin } from '../../maths';
import { PAPER, type Point, type PointOptions, RED, type Screen } from '../../types';
import { castle } from '../castle';
import { crane, hills, wrap } from '../kit';

/** down and round the castle keep. w: 1 = true position in space, b: 1 = measured from the last screen of this section */
const coil: Point[] = [];

for (let i = 0; i <= 22; i++) {
  const t = i / 22,
    y = -640 + 850 * t,
    a = 2.62 - (22 - i) * 0.62,
    rx = 156 + 128 * t,
    rz = 146 + 100 * t,
    o: PointOptions = {
      b: 1,
      w: 1,
      c: 1,
      at: 0,
      m: 0.76,
      a: 0.35,
      S: [1010 + rx * 0.78 * Math.cos(a), y, rz * 0.78 * Math.sin(a)],
      N: [800 + rx * 0.84 * Math.cos(a), -70 + 730 * t, rz * 0.84 * Math.sin(a)],
    };
  if (i === 0) o.v = -1.3;
  if (i === 11) o.v = -0.86;
  if (i === 22) o.v = -0.16;
  coil.push([1010 + rx * Math.cos(a), y, rz * Math.sin(a), o]);
}

/** Clouds round the castle: across, down, width, depth, how far they drift. */
const clouds = [
  [250, 330, 620, -1900, 30],
  [1290, 640, 760, -1700, -40],
  [330, 900, 520, 420, 50],
];

/** down past the castle, the dragon winding round its keep */
export const end: Screen = {
  rest: 1.5,
  points: [
    [1560, -520, -60, { b: 1, at: 0, m: 0.76 }],
    [1400, -660, 40, { b: 1, at: 0, m: 0.76 }],
    [1210, -668, 130, { b: 1, at: 0, w: 1, c: 1, m: 0.76, N: [960, -170, 110] }],
    ...coil,
    [
      716,
      202,
      110,
      { b: 1, at: 0, v: 0.2, m: 0.76, look: [-1, 0.04, 0.1], n: -1, S: [846, 202, 130], N: [397, 512, 90] },
    ],
    [
      690,
      188,
      105,
      { b: 1, at: 0, v: 0.6, m: 0.76, look: [-1, 0.04, 0.1], n: -1, S: [824, 188, 125], N: [376, 500, 90] },
    ],
  ],
  suns: [
    {
      ground: RED,
      sun: PAPER,
      z: -2500,
      ball: [-0.4, 0.1],
      way: [
        [-0.3, 1010, 380, 230],
        [0.45, 1010, 360, 220],
        [1.1, 650, 214, 132],
      ],
      N: {
        way: [
          [-0.3, 740, 400, 230],
          [0.4, 740, 440, 220],
          [1.05, 237, 512, 145],
        ],
      },
      S: {
        way: [
          [-0.3, 1060, 380, 210],
          [0.45, 1060, 360, 200],
          [1.1, 880, 215, 150],
        ],
      },
    },
  ],
  draw(G) {
    const { X, u, t, q, ss, tall } = G,
      E = G.sh / G.h - 1,
      Y = (y: number) => G.Y(y + 900 * E),
      C = G.K,
      k = tall ? u * 1.05 : u,
      s = C(1720) - C(720),
      ck = (s / 1000) * (tall ? 0.77 : G.slim ? 0.74 : 1),
      cx = C(tall ? 800 : 1010),
      foot = G.oy + G.sh - G.h / 2 + (((tall ? 1133 : 806) - 450) * s) / 1000,
      room = foot - G.oy - G.h * 0.1,
      floors = tall ? 8 : G.clamp(Math.round((room / ck - 370) / 112), 8, 12);
    hills(G, Y(905), 0.86, -4000, 0.8, t * 1.2);
    for (let i = 0; i < 9; i++) {
      const p = wrap(t * (0.016 + 0.004 * (i % 3)) + i * 0.137),
        left = i % 2;
      G.style(0.05 + 0.25 * (i % 3));
      crane(
        G,
        X(left ? 1600 - p * 1760 : -150 + p * 1760),
        G.Y(170 + (i * (E * 900 + 330)) / 9 - 60 * sin(p * PI)),
        -1500 - i * 60,
        (0.34 - 0.06 * (i % 3)) * k,
        left ? -1 : 1,
        i,
        -0.08,
      );
    }
    G.style();
    for (const [x, y, w, z, d] of clouds) {
      const r = RECT.cloud,
        kk = (w * max(G.w / 1440, u * 0.8)) / r[6];
      G.style(z < 0 ? 0.3 : 0);
      G.put('cloud', X(x) + sin(t * 0.11 + x) * d * u, G.Y(y) - (z > 0 ? (q - 0.3) * 260 * u : 0), z * u, kk);
    }
    castle(G, cx, foot, ck, {
      floors,
      wings: true,
      turn: G.mix(0.95, -0.36, ss(-0.35, E + 0.32, q)) + sin(t * 0.13) * 0.025,
      z: -40 * u,
    });
    G.sea(Y(tall ? 822 : 850), 38 * k, 605 * u, { ink: 0.85, drift: t * 8, last: 1 });
    G.sea(Y(tall ? 852 : 882), 48 * k, 620 * u, { ink: 1, drift: -t * 10, last: 1 });
  },
};
