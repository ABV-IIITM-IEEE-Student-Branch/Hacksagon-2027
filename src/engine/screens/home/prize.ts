import { abs, floor, PI, sin } from '../../maths';
import { INK, PAPER, RED, type Screen } from '../../types';
import { pass, rnd } from '../kit';

/** the pearl under a red sea. Tap the water and a koi jumps */
export const prize: Screen = {
  rest: 0.6,
  points: [
    // round the pearl: across the front, behind it, and out the other side to guard it
    [70, 680, 230, { at: 0, P: [16, 640, 200] }],
    [270, 715, 330, { c: 2, at: 0, P: [58, 676, 260] }],
    [500, 722, 360, { c: 2, at: 0, P: [128, 696, 290] }],
    [720, 722, 370, { c: 2, at: 0, P: [205, 694, 290] }],
    [950, 700, 320, { c: 2, at: 0, P: [286, 664, 240] }],
    [1150, 625, 180, { c: 2, at: 0, P: [350, 596, 130] }],
    [1210, 510, -40, { c: 2, at: 0, P: [374, 505, -40] }],
    [1130, 405, -260, { c: 2, at: 0, P: [356, 404, -230] }],
    [940, 330, -400, { c: 2, at: 0, P: [304, 318, -360] }],
    [700, 295, -440, { c: 2, at: 0, P: [234, 268, -400] }],
    [460, 290, -380, { c: 2, at: 0, P: [160, 250, -350] }],
    [250, 290, -260, { c: 2, at: 0, P: [95, 262, -250] }],
    [118, 318, -110, { c: 2, at: 0, P: [44, 304, -110] }],
    [66, 385, 50, { c: 2, at: 0, P: [14, 372, 40] }],
    [100, 448, 160, { c: 2, at: 0, S: [90, 390, 120], P: [16, 440, 130] }],
    [176, 428, 205, { c: 2, at: 0, S: [170, 330, 130], P: [56, 420, 180] }],
    [
      218,
      340,
      205,
      { v: 0.4, c: 2, at: 0, n: 1, look: [0.94, -0.05, 0.3], S: [240, 235, 120], P: [88, 296, 190] },
    ],
    [
      226,
      316,
      205,
      { v: 0.85, c: 2, at: 0, n: 1, look: [0.94, -0.05, 0.3], S: [250, 215, 120], P: [93, 282, 190] },
    ],
    // over the figure and away
    [350, 190, 190, { at: 0, P: [150, 236, 190] }],
    [660, 130, 220, { at: 0, P: [226, 198, 220] }],
    [980, 180, 240, { at: 0.1, P: [318, 214, 230] }],
    [1250, 340, 240, { at: 0.3, P: [392, 320, 220] }],
    [1440, 540, 210, { at: 0.55, P: [408, 480, 200] }],
    [1620, 700, 160, { at: 0.85, P: [420, 650, 150] }],
  ],
  // the pearl. Then the dragon swallows it, and the next one is the night
  suns: [
    {
      ground: RED,
      sun: PAPER,
      z: -2,
      c: 1,
      ball: [-0.4, 0.2],
      way: [
        [-1, 720, 450, 285],
        [0.62, 720, 450, 285],
        [0.92, 330, 330, 0],
      ],
      N: {
        way: [
          [-1, 720, 450, 285],
          [0.62, 720, 450, 285],
          [0.92, 668, 120, 0],
        ],
      },
    },
    {
      ground: RED,
      sun: INK,
      from: 0.95,
      x: 1090,
      y: 330,
      r: 70,
      z: -500,
      ball: [1.02, 1.22],
      swell: [1.18, 1.72],
      N: { x: 1160, y: 260, r: 100 },
    },
  ],
  draw(G) {
    const { Y, u, t, hand } = G,
      k = (G.tall ? 1.1 : 1) * u,
      st = G.state.prize || (G.state.prize = { j: [], last: -9, tap: -1 });
    if (hand.tap !== undefined && hand.tap !== st.tap) {
      st.tap = hand.tap;
      if (hand.y > Y(560)) st.j.push({ x: hand.x, t, d: hand.x > G.w / 2 ? -1 : 1, h: 1 });
    }
    if (t - st.last > 2.7) {
      st.last = t;
      const n = floor(t * 3.1);
      st.j.push({
        x: G.w * (0.14 + 0.72 * rnd(n)),
        t,
        d: rnd(n + 1) > 0.5 ? 1 : -1,
        h: 0.7 + 0.35 * rnd(n + 2),
      });
    }
    const y0 = Y(842);
    for (let i = st.j.length; i--;) if (t - st.j[i].t >= 1.75 || t < st.j[i].t) st.j.splice(i, 1);
    for (const j of st.j) {
      const p = (t - j.t) / 1.75,
        W = 330 * k,
        H = 250 * k * j.h,
        at = (v: number) => [
          j.x + j.d * (v - 0.5) * W,
          y0 +
            46 * k -
            sin(G.clamp(v, 0, 1) * PI) * H +
            (v < 0 || v > 1 ? 90 * k * abs(v < 0 ? v : v - 1) * 4 : 0),
        ];
      G.style();
      G.bend(
        'koi',
        10,
        (i: number, o: any[]) => {
          const v = p * 1.5 - 0.25 + (i / 10 - 0.5) * 0.52,
            a = at(v);
          o[0] = a[0];
          o[1] = a[1];
        },
        388 * u,
        0.56 * k,
        j.d,
      );
      for (let i = 0; i < 7; i++) {
        const e = p < 0.5 ? p * 2.6 : (p - 0.72) * 3.4,
          ex = p < 0.5 ? -1 : 1;
        if (e > 0 && e < 1) {
          G.style(0, 1 - e);
          G.box(
            'paper',
            j.x + j.d * ex * W * 0.5 + (rnd(i) - 0.5) * 120 * k * e,
            y0 - sin(e * PI) * (40 + 60 * rnd(i + 5)) * k,
            5 * k,
            5 * k,
            389 * u,
          );
        }
      }
    }
    G.sea(Y(818), 40 * k, 380 * u, { ink: 0.85, drift: t * 9 });
    G.sea(Y(856), 50 * k, 400 * u, { ink: 1, drift: -t * 12 });
    G.style();
    pass(G, 'cloud', 1.62, 2.5, 420, 680, 720, 80);
  },
};
