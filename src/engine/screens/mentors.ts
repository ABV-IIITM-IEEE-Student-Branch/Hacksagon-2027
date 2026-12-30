import { max, sin } from '../maths';
import type { about } from '../page';
import { INK, PAPER, type Place3, type Screen } from '../types';
import { lights, middle, pass, stars } from './kit';

/** Stems of bamboo: across, size, and how far back. */
const bamboo = [
  [1405, 1, 0],
  [1448, 0.84, 1],
  [1352, 0.7, 2],
];
/** The scrolls: across, and how long they hang. */
const wide = [
  [668, 560],
  [868, 640],
  [1070, 540],
  [1268, 620],
];
const tall = [
  [300, 590],
  [720, 660],
  [1140, 560],
];

/** How much lower the words end in a low window, such as a phone on its side. The sun and the head make room. */
const lower = (P: ReturnType<typeof about>) =>
  P.tall ? 0 : max(0, P.pin(P.all('.unveil')[0], 0, 1, 0, { at: 0 })[1] - 480);

/** Empty scrolls, waiting for names. The dragon weaves through them: in front of one, behind the next. */
export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  points: (P) => {
    const look: Place3 = [P.tall ? 1 : -1, 0, 0.12],
      l = lower(P);
    return [
      [300, 300, -3600],
      [700, 240, -2800],
      [1100, 260, -2000],
      [1420, 330, -1200],
      [1620, 460, -500],
      [1600, 590, -40, { P: [432, 430, -30] }],
      [1430, 588, 0, { n: -1, P: [366, 492, 0] }],
      [1268, 548, 0, { n: -1, P: [298, 472, 0] }],
      [1070, 588, 0, { n: -1, P: [246, 498, 0] }],
      [868, 548, 0, { n: -1, P: [195, 520, 0] }],
      [668, 604, 0, { n: -1, P: [140, 498, 0] }],
      [505, 735, 10, { n: -1, P: [84, 476, 0] }],
      [372, 836 + l, 20, { n: -1, P: [26, 518, 10] }],
      [236, 816 + l, 30, { n: -1, P: [14, 606, 25] }],
      [192, 728 + l, 40, { n: -1, P: [52, 700, 45] }],
      [256, 668 + l, 50, { n: -1, P: [122, 728, 55] }],
      [340, 634 + l, 60, { v: 0, n: -1, look, P: [178, 696, 60] }],
      [334, 618 + l, 65, { v: 0.5, n: -1, look, P: [184, 684, 65] }],
      // below the scrolls and out on the right, where the next words leave room
      [300, 730, 190, { P: [250, 700, 150] }],
      [560, 850, 290, { at: 0.1, P: [330, 740, 230] }],
      [1080, 860, 300, { at: 0.3, P: [400, 800, 260] }],
      [1560, 800, 200, { at: 0.6, P: [440, 860, 200] }],
    ];
  },
  suns: (P) => [
    {
      ground: PAPER,
      sun: INK,
      x: 292,
      y: 630 + lower(P),
      r: 138,
      z: -260,
      swell: [0.62, 1.12],
      N: { x: 830, y: 742, r: 200 },
    },
  ],
  draw(G) {
    const { X, Y, u, t, q, ss } = G,
      k = G.tall ? 1.35 : 1,
      W = (G.tall ? 176 : 158) * u;
    for (const [x, s, i] of bamboo) {
      G.style(i * 0.22);
      const sway = sin(t * 0.6 + i) * 0.012;
      for (let j = 0; j < 3; j++) {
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
    }
    // the scrolls roll down one after the other, once the page is there
    const st = G.state.scrolls || (G.state.scrolls = { t }),
      since = G.live ? t - st.t : 9,
      words = G.boxes('unveil')[0],
      under = words.y - G.oyCam() + words.h + 34 * u; // on phones they hang below the words
    (G.tall ? tall : wide).forEach(([at, long], i) => {
      const p = ss(0.5 + i * 0.16, 1.5 + i * 0.16, since),
        full = long * u * (G.tall ? 1.12 : 1),
        L = full * p * (1 + sin(max(0, 1 - p) * 9) * 0.03) + 8 * u,
        x = X(at),
        y = G.tall ? max(Y(332), under) : Y(64),
        sw = sin(t * 0.8 + i * 1.4) * 5 * u * p,
        z = i % 2 ? 130 : -130,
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
      G.style();
      edge(4 * u, 'ink', z);
      edge(0, 'paper', z + 0.2);
      G.put('rod', x, y, (z + 0.6) * u, (W * 1.24) / 300);
      G.put('rod', x + sw, y + L, (z + 0.6) * u, (W * 1.24) / 300);
      if (p < 0.4) return;
      const cx = x + sw * 0.1,
        cy = y + full * (G.tall ? 0.21 : 0.3);
      G.style(0, ss(0.45, 0.8, p));
      G.put('enso', cx, cy, (z + 0.4) * u, 0.62 * k * u, t * 0.04 * (i % 2 ? 1 : -1));
      G.put('signWho', cx, cy + 4 * k * u, (z + 0.5) * u, 0.86 * k * u);
    });
    G.style();
    if (q > 0.6) pass(G, 'cloud', 0.75, 1.7, 1000, 640, 420, 80);
  },
};

export const look: Screen = {
  points: (P) => {
    const e = P.all('.big li'),
      last = e[e.length - 1];
    // down the right side, clear of the words
    return [
      P.pin(e[0], 0, -0.4, 0, { v: true, early: 0.3 }),
      P.pin(e[1], 0, 0.5, -60),
      P.pin(last, 0, 0.6, 30, { v: true, early: 0.1 }),
      P.pin(last, 0, 3, 60),
    ].map((p, i) => {
      p[0] = [1240, 1130, 1250, 1130][i] + (P.tall ? [240, 260, 240, 240][i] : 0);
      return p;
    });
  },
  draw(G) {
    if (middle(G)) stars(G, 60, 0, 900, 0.8);
    lights(G, 34, () => 0.8, 29);
  },
};
