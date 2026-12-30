import { cos, PI, sin } from '../../maths';
import { INK, RED, type Screen } from '../../types';
import { stars, swim, wrap } from '../kit';

/** a koi that leaps the Dragon Gate becomes a dragon: one step for every date */
export const dates: Screen = {
  rest: 1.35,
  points: [
    // the dive: round the dates, in front of one and behind the next
    [720, 605, 350, { v: 0.02, P: [226, 520, 250] }],
    [500, 575, 210, { P: [112, 596, 160] }],
    [400, 530, 0, { v: 0.26, P: [54, 640, 10] }],
    [480, 560, -260, { P: [92, 690, -170] }],
    [720, 590, -470, { v: 0.49, P: [214, 590, -290] }],
    [960, 330, -300, { at: 1, P: [250, 190, -280] }],
    [1150, 420, -120, { at: 1, P: [300, 330, -140] }],
    [1290, 450, 10, { at: 1, P: [334, 408, -20] }],
    [1372, 380, 60, { at: 1, P: [368, 372, 60] }],
    [1345, 285, 70, { at: 1, P: [372, 282, 70] }],
    [1252, 238, 60, { at: 1, P: [345, 214, 60] }],
    [1155, 235, 45, { v: 1.22, at: 1, look: [-0.86, 0.4, 0.3], P: [298, 190, 45] }],
    [1132, 232, 45, { v: 1.6, at: 1, look: [-0.86, 0.4, 0.3], P: [292, 186, 45] }],
    [1010, 215, 20, { at: 1, P: [250, 180, 20] }],
    [860, 250, -60, { at: 1.2, P: [204, 240, -60] }],
    [540, 330, -160, { at: 1.4, P: [140, 330, -160] }],
    [240, 460, -120, { at: 1.6, P: [70, 460, -120] }],
    [40, 570, 60, { at: 1.8, P: [24, 560, 60] }],
  ],
  suns: [
    {
      ground: INK,
      sun: RED,
      x: 300,
      y: 775,
      r: 64,
      z: -300,
      ball: [0.75, 1.25],
      swell: [1.4, 1.95],
      S: { x: 196, y: 802, r: 50 },
    },
  ],
  draw(G) {
    const { X, Y, u, t } = G,
      k = (G.tall ? 0.62 : 1) * u,
      x = G.tall ? 900 : 735;
    stars(G, 90, 0, 1790, 0.9);
    const y = [330, 752, 1168];
    G.style(0, 1, 1);
    const s = sin(t * 0.5);
    swim(
      G,
      'koi',
      X(x) + s * 22 * u,
      Y(y[0]) + cos(t * 0.8) * 9 * u,
      -200,
      0.62 * k,
      -0.12 + cos(t * 0.5) * 0.08,
      0,
    );
    swim(
      G,
      'koiWhisker',
      X(G.tall ? 540 : 705) - s * 22 * u,
      Y(y[1]) + sin(t * 0.7) * 9 * u,
      -200,
      0.68 * k,
      PI + 0.14 + s * 0.08,
      2,
    );
    const gx = X(G.slim ? 196 : 300),
      gy = Y(G.slim ? 1768 : 1758),
      gk = (G.slim ? 0.76 : 1) * u;
    G.style(0, 1, 1);
    G.put('gate', gx, gy, -210 * u, gk, 0, 1, 0.5, 1);
    const p = wrap(t * 0.15),
      e = G.ss(0, 1, p),
      a0 = (e - 0.5) * 2.3,
      R = 210 * gk;
    G.style(0, G.clamp(p * 8) * G.clamp((1 - p) * 8), 1);
    G.bend(
      'koiDragon',
      12,
      (j: number, o: number[]) => {
        const q = a0 + (j / 12 - 0.5) * 1.1;
        o[0] = gx + q * R;
        o[1] = gy - 218 * gk - (1 - q * q) * 158 * gk + sin(t * 5 - j * 0.5) * 3 * u;
      },
      (a0 < 0 ? -212 : -190) * u,
      0.6 * gk,
    );
  },
};
