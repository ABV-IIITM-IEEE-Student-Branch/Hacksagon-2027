import { max, sin } from '../../maths';
import { INK, PAPER, type Screen } from '../../types';

/** Stems of bamboo: across, size, and how far back. */
const bamboo = [
  [1405, 1, 0],
  [1448, 0.84, 1],
  [1352, 0.7, 2],
];

/** empty scrolls, waiting for names */
export const masters: Screen = {
  rest: 0.75,
  points: [
    // in and out of the hanging scrolls
    [1600, 610, 40, { at: 0, n: -1 }],
    [1450, 585, -70, { at: 0, n: -1 }],
    [1268, 545, -120, { at: 0, n: -1 }],
    [1070, 585, 110, { at: 0, n: -1 }],
    [868, 545, -120, { at: 0, n: -1 }],
    [668, 600, 105, { at: 0, n: -1 }],
    [510, 735, 40, { at: 0, n: -1 }],
    [372, 845, 10, { at: 0, n: -1 }],
    [236, 822, 0, { at: 0, n: -1 }],
    [194, 728, 0, { at: 0, n: -1 }],
    [256, 664, 0, { at: 0, n: -1 }],
    [318, 602, 0, { v: 0.6, at: 0, n: -1, look: [-1, 0, 0] }],
    [312, 584, 5, { v: 0.95, at: 0, n: -1, look: [-1, 0, 0] }],
    [250, 500, 80, { at: 0 }],
    [120, 440, 260, { at: 0.1 }],
    [-20, 480, 460, { at: 0.3 }],
    [60, 700, 620, { at: 0.55 }],
    [360, 860, 700, { at: 0.85 }],
  ],
  suns: [{ ground: PAPER, sun: INK, x: 276, y: 596, r: 146, z: -260, ball: [0.1, 0.6], swell: [0.88, 1.42] }],
  draw(G) {
    const { X, Y, u, t, q, ss } = G,
      xs = G.tall ? [560, 900, 1240] : [668, 868, 1070, 1268],
      W = (G.tall ? 128 : 158) * u;
    for (const [x, s, i] of bamboo) {
      G.style(i * 0.22);
      const sway = sin(t * 0.6 + i) * 0.012;
      for (let j = 0; j < 3; j++)
        G.put(
          'bamboo',
          X(x) + sway * (2 - j) * 500 * u,
          Y(960) - j * 512 * s * u,
          (-700 - i) * u,
          s * u,
          sway,
          1,
          0.5,
          1,
        );
      for (let j = 0; j < 3; j++)
        G.put(
          'leaves',
          X(x) - 6 * u,
          Y(150 + j * 210 + i * 60),
          (-690 - i) * u,
          0.8 * s * u,
          sin(t * 0.9 + j + i) * 0.09,
          j % 2 ? 1 : -1,
          0.03,
          0.1,
        );
    }
    G.style();
    for (let i = 0; i < xs.length; i++) {
      const p = ss(-0.42 + i * 0.1, 0.12 + i * 0.1, q),
        full = [560, 640, 540, 620][i] * u,
        L = full * p * (1 + sin(max(0, 1 - p) * 9) * 0.03) + 8 * u,
        x = X(xs[i]),
        y = Y(G.tall ? 268 : 64),
        sw = sin(t * 0.8 + i * 1.4) * 5 * u * p,
        z = -14 - i * 0.1,
        edge = (m: number, col: string, zz: number) =>
          G.cloth(
            col,
            8,
            (j: number, o: number[]) => {
              const e = j / 8,
                s = sw * e * e;
              o[0] = x - W / 2 - m + s;
              o[2] = x + W / 2 + m + s;
              o[1] = o[3] = y + L * e;
            },
            zz * u,
          );
      edge(4 * u, 'ink', z);
      edge(0, 'paper', z + 0.02);
      edge(-W * 0.44, 'paper', z + 0.021);
      G.put('rod', x, y, (z + 0.05) * u, (W * 1.24) / 300);
      G.put('rod', x + sw, y + L, (z + 0.05) * u, (W * 1.24) / 300);
      if (p > 0.4) {
        G.style(0, ss(0.45, 0.8, p));
        G.put(
          'enso',
          x + sw * 0.15,
          y + full * 0.33,
          (z + 0.04) * u,
          0.62 * u * (G.tall ? 0.82 : 1),
          t * 0.04 * (i % 2 ? 1 : -1),
        );
        G.style();
      }
      const w = G.word('m' + i);
      if (w) {
        w.free = [x + sw * 0.4, y + full * 0.33 + (G.tall ? 92 : 116) * u];
        w.show = ss(0.75, 1, p);
      }
    }
    if (G.tall) {
      const w = G.word('m3');
      if (w) w.show = 0;
    }
  },
};
