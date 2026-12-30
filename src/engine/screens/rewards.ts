import { abs, cos, floor, min, sin } from '../maths';
import { PAPER, RED, type Screen } from '../types';
import { behind, flock, hills, line, middle, pass, swing } from './kit';

export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  // the sum stays clear: the dragon flies below it and curls round the sun
  points: [
    [1500, 330, -3600],
    [1100, 300, -2600],
    [500, 380, -1600],
    [60, 460, -800],
    [-160, 520, -300],
    [-90, 566, 10, { P: [-60, 300, 10] }],
    [110, 560, 60, { P: [10, 306, 50] }],
    [330, 528, 60, { P: [90, 292, 60] }],
    [560, 545, 50, { P: [190, 276, 60] }],
    [800, 535, 50, { P: [286, 296, 60] }],
    [1010, 512, 55, { P: [350, 366, 60] }],
    [1190, 525, 60, { P: [362, 458, 60] }],
    [1290, 610, 65, { P: [326, 548, 60] }],
    [1285, 720, 70, { P: [246, 606, 60] }],
    [1195, 805, 75, { P: [150, 612, 70] }],
    [1070, 812, 80, { P: [72, 566, 80] }],
    [985, 748, 85, { P: [52, 494, 90] }],
    [962, 668, 90, { v: 0, look: [-1, 0.02, 0.15], P: [120, 430, 90] }],
    [956, 655, 95, { v: 0.5, look: [-1, 0.02, 0.15], P: [125, 420, 95] }],
    [860, 700, 190, { at: 0.05, P: [200, 400, 170] }],
    [900, 820, 270, { at: 0.3, P: [320, 460, 220] }],
    [1300, 760, 240, { at: 0.6, P: [400, 560, 200] }],
  ],
  suns: [
    {
      ground: PAPER,
      sun: RED,
      x: 1128,
      y: 665,
      r: 116,
      z: -300,
      swell: [0.62, 1.12],
      N: { x: 800, y: 490, r: 210 },
    },
  ],
  draw(G) {
    const { Y, t } = G,
      w = G.word('sum');
    if (w) {
      const st = G.state.sum || (G.state.sum = { t: t }),
        e = G.live ? G.ss(0.2, 2.4, t - st.t) : 1;
      w.value = floor(250000 * e);
    }
    if (G.ground() === PAPER) hills(G, Y(905), 0.8, -4000, 0.8, t * 1.6);
    flock(G, 3, Y(640), 0.3, -1);
    G.style();
    pass(G, 'cloud', 0.75, 1.7, 420, 640, 420, 80);
  },
};

/** the rewards hang on a line. Push them */
export const gifts: Screen = {
  points: (P) => behind(P, P.all('.gifts li'), 1, 0.3),
  draw(G) {
    const { u, t, hand } = G,
      st = G.state.gifts || (G.state.gifts = []);
    if (middle(G)) hills(G, G.h * 1.01, 0.8, -5000, 0.82, t * 1.4);
    G.style();
    let rope = NaN;
    G.boxes('gift').forEach((q, i) => {
      const y0 = q.y - G.oyCam() + 8 * u;
      if (y0 > G.h + 60 || y0 < -340 * u) return;
      if (q.y !== rope) line(G, y0);
      rope = q.y;
      const k = min(1.22 * u * (G.tall ? 1.15 : 1), q.w / 178),
        x = q.x + 0.42 * q.w,
        m = (x / G.w) * 2 - 1,
        y = y0 + 26 * u * (1 - m * m),
        over = abs(hand.x - x) < 90 * u && hand.y > y && hand.y < y + 260 * u,
        a = swing(st, i, (over ? -hand.vx * 0.02 : 0) + sin(t * 1.1 + i * 1.8) * 0.05, G.dt, G.live),
        dx = -sin(a) * 34 * u;
      G.rope('paper', x, y, x + dx, y + cos(a) * 34 * u, 2 * u, -23 * u);
      G.box('red', x - 5 * u, y - 7 * u, 10 * u, 18 * u, -21 * u);
      G.put(q.el.dataset.with, x + dx, y + 34 * u, -22 * u, k, a, 1, 0.5, 0.02);
    });
  },
};

/** prints that turn back into photographs when you point at them. On phones the ones in the middle do it by themselves */
export const wall: Screen = {
  points: (P) => behind(P, P.all('.wall li')),
  draw(G) {
    const { u, t, hand } = G,
      st = G.state.wall || (G.state.wall = []),
      b = G.boxes('shot'),
      cols = G.tall ? 2 : 4;
    if (middle(G)) hills(G, G.h * 1.01, 0.8, -5000, 0.82, t * 1.4);
    G.style();
    for (let r = 0; r < b.length / cols; r++) line(G, b[r * cols].y - G.oyCam() - 34 * u, -20, G.w + 20, 18);
    b.forEach((q, i) => {
      const y = q.y - G.oyCam();
      if (y > G.h + 60 || y + q.h < -80) return;
      const x = q.x + q.w / 2,
        a = swing(
          st,
          i,
          sin(t * 1.05 + i * 1.7) * 0.022 +
            (abs(hand.x - x) < q.w / 2 && hand.y > y && hand.y < y + q.h ? -hand.vx * 0.006 : 0),
          G.dt,
          G.live,
        ),
        c = cos(a),
        s = sin(a),
        y0 = y - 30 * u,
        P = (px: number, py: number) => [x + px * c - py * s, y0 + px * s + py * c],
        w = q.w / 2,
        d = 30 * u,
        pad = 8 * u,
        over =
          (hand.on && abs(hand.x - x) < w && hand.y > y && hand.y < y + q.h) ||
          (G.tall && abs(y + q.h / 2 - G.h * 0.5) < q.h * 0.62);
      st[i].h = (st[i].h || 0) + ((over ? 1 : 0) - (st[i].h || 0)) * min(1, G.dt * 6);
      const sheet = (col: string, m: number, z: number) => {
        const p = [
          ...P(-w - m, d - m),
          ...P(w + m, d - m),
          ...P(-w - m, d + q.h + m),
          ...P(w + m, d + q.h + m),
        ];
        G.cloth(
          col,
          1,
          (j: number, o: number[]) => {
            for (let n = 0; n < 4; n++) o[n] = p[j * 4 + n];
          },
          z * u,
        );
        return p;
      };
      const z = 8 + i * 0.1;
      G.style();
      for (const e of [-0.62, 0.62]) {
        const p = P(w * e, d - pad);
        G.rope('paper', x + w * e, y0 - 2 * u, p[0], p[1], 2 * u, (z - 0.4) * u);
      }
      sheet('ink', pad + 3.2 * u, z);
      sheet('paper', pad, z + 0.02);
      G.photo(i, sheet('ink', 0, z + 0.03), 9.9 * u, st[i].h);
      for (const e of [-0.62, 0.62]) {
        const p = P(w * e, d - pad);
        G.box('red', p[0] - 4 * u, p[1] - 5 * u, 8 * u, 15 * u, 10.5 * u);
      }
    });
  },
};
