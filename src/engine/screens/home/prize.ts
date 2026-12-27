import { abs, floor, PI, sin } from '../../maths';
import { PAPER, RED, type Screen } from '../../types';
import { pass, rnd } from '../kit';

/** the pearl under a red sea. Tap the water and a koi jumps */
export const prize: Screen = {
  rest: 0.6,
  points: [
    // round the pearl: across the front, behind it, and out the other side to guard it
    [70, 680, 230, { at: 0 }],
    [270, 715, 330, { c: 2, at: 0 }],
    [500, 722, 360, { c: 2, at: 0 }],
    [720, 722, 370, { c: 2, at: 0 }],
    [950, 700, 320, { c: 2, at: 0 }],
    [1150, 625, 180, { c: 2, at: 0 }],
    [1210, 510, -40, { c: 2, at: 0 }],
    [1130, 405, -260, { c: 2, at: 0 }],
    [940, 330, -400, { c: 2, at: 0 }],
    [700, 295, -440, { c: 2, at: 0 }],
    [460, 290, -380, { c: 2, at: 0 }],
    [250, 290, -260, { c: 2, at: 0 }],
    [118, 318, -110, { c: 2, at: 0 }],
    [66, 385, 50, { c: 2, at: 0 }],
    [100, 448, 160, { c: 2, at: 0, S: [90, 390, 120] }],
    [176, 428, 205, { c: 2, at: 0, S: [170, 330, 130] }],
    [218, 340, 205, { v: 0.4, c: 2, at: 0, n: 1, look: [0.94, -0.05, 0.3], S: [240, 235, 120] }],
    [226, 316, 205, { v: 0.85, c: 2, at: 0, n: 1, look: [0.94, -0.05, 0.3], S: [250, 215, 120] }],
    [420, 270, 190, { at: 0 }],
    [660, 240, 240, { at: 0 }],
    [930, 300, 270, { at: 0.1 }],
    [1200, 420, 260, { at: 0.3 }],
    [1440, 560, 220, { at: 0.55 }],
    [1620, 700, 160, { at: 0.85 }],
  ],
  suns: [
    { ground: RED, sun: PAPER, x: 720, y: 450, r: 285, z: -2, c: 1, ball: [-0.4, 0.2], swell: [0.8, 1.4] },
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
