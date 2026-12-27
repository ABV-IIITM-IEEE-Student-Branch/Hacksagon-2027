import { abs, cos, max, min, PI, sin } from '../../maths';
import { INK, PAPER, type Screen } from '../../types';
import { passCastle } from '../castle';
import { crane, hills, pass, stars } from '../kit';

/** the dragon carries the photographs through */
export const prints: Screen = {
  rest: 0.9,
  points: [
    // the dragon is the rope: the photographs hang from it as it flies through
    [-420, 330, 330, { at: 0 }],
    [-190, 240, 150, { at: 0 }],
    [90, 205, 60, { at: 0 }],
    [400, 182, 40, { at: 0 }],
    [720, 206, 40, { at: 0, v: -0.12 }],
    [1040, 182, 40, { at: 0 }],
    [1380, 205, 50, { at: 0 }],
    [1700, 240, 90, { at: 0 }],
    [1960, 420, 170, { at: 0 }],
    [2000, 700, 260, { at: 0 }],
    [1800, 960, 330, { at: 0, v: 1.35 }],
  ],
  suns: [
    {
      ground: INK,
      sun: PAPER,
      x: 1262,
      y: 742,
      r: 80,
      z: -300,
      ball: [0.1, 0.55],
      swell: [1.45, 2.05],
      N: { x: 1190, y: 560, r: 64 },
      S: { x: 1250, y: 610, r: 72 },
    },
  ],
  draw(G) {
    const { X, Y, u, t, q, hand, clamp } = G,
      k = (G.tall ? 1.35 : 1) * u,
      st = G.state.prints || (G.state.prints = Array.from({ length: 4 }, () => ({ a: 0, v: 0, x: 0, h: 0 })));
    stars(G, 40, 20, 880, 0.8);
    hills(G, Y(905), 0.62, -5000, 0.84, t * 2);
    passCastle(G, 1.9, 3.2, 1010, 0.74, -500, -0.5, 7);
    pass(G, 'cloud', 2.0, 2.9, 640, 620, 430, -90);
    for (let i = 0; i < 3; i++) {
      const p = clamp((q - 1.9 - i * 0.06) / 1.2);
      if (p > 0 && p < 1) {
        G.style();
        crane(
          G,
          X(1500 - p * 1750),
          Y(1050 + i * 46 - 90 * sin(p * PI)),
          -260 - i,
          (0.4 - i * 0.04) * u,
          -1,
          i,
          0.08,
        );
      }
    }
    G.style();
    const grow = G.ss(-0.62, -0.22, q);
    if (grow < 0.02) {
      for (let i = 0; i < 4; i++) {
        const w = G.word('cap' + i);
        if (w) w.show = 0;
      }
      return;
    }
    st.forEach((s: any, i: number) => {
      const r = G.body((G.tall ? 560 : 640) + i * (G.tall ? 880 : 560)),
        x = r.x,
        y = r.y,
        vx = clamp((x - s.x) / max(0.004, G.dt), -2600, 2600);
      s.x = x;
      if (abs(vx) > 2500) s.v = 0;
      else s.v += (-vx * 0.00042 - s.a) * 26 * G.dt - s.v * 3.2 * G.dt;
      s.a = clamp(s.a + s.v * G.dt, -0.7, 0.7);
      if (!G.live) s.a = 0;
      const a = s.a + sin(t * 1.15 + i * 1.9) * 0.028,
        c = cos(a),
        n = sin(a),
        w = 300 * k * grow,
        h = 200 * k * grow,
        L = r.r + 40 * k,
        P = (px: number, py: number) => [x + px * c - py * n, y + px * n + py * c],
        over = (() => {
          const dx = hand.x - x,
            dy = hand.y - y,
            lx = dx * c + dy * n,
            ly = -dx * n + dy * c;
          return abs(lx) < w / 2 && ly > L && ly < L + h;
        })();
      s.h += ((over ? 1 : 0) - s.h) * min(1, G.dt * 7);
      if (x < -w || x > G.w + w) {
        const cap = G.word('cap' + i);
        if (cap) cap.show = 0;
        return;
      }
      const z = 20 + i * 0.1,
        big = 1 + s.h * 0.06,
        bw = (w / 2) * big,
        bh = h * big,
        pad = 9 * k,
        ln = 3.2 * u,
        sheet = (col: string, m: number, zz: number) => {
          const a0 = P(-bw - m, L - m),
            b0 = P(bw + m, L - m),
            c0 = P(-bw - m, L + bh + m),
            d0 = P(bw + m, L + bh + m);
          G.cloth(
            col,
            1,
            (j, o: number[]) => {
              const l = j ? c0 : a0,
                e = j ? d0 : b0;
              o[0] = l[0];
              o[1] = l[1];
              o[2] = e[0];
              o[3] = e[1];
            },
            zz * u,
          );
          return [...a0, ...b0, ...c0, ...d0];
        };
      G.style();
      for (const e of [-0.36, 0.36]) {
        const p = P(w * e, L - pad),
          b = G.body((G.tall ? 560 : 640) + i * (G.tall ? 880 : 560) - ((e * w) / u) * 1.5);
        G.rope('paper', b.x, b.y, p[0], p[1], 2 * u, (z - 0.4) * u);
      }
      sheet('ink', pad + ln, z);
      sheet('paper', pad, z + 0.02);
      G.photo(i, sheet('ink', 0, z + 0.03), 20.9 * u, s.h);
      for (const e of [-0.36, 0.36]) {
        const p = P(w * e, L - pad);
        G.box('red', p[0] - 4.5 * k, p[1] - 5 * k, 9 * k, 17 * k, 21.5 * u);
      }
      const cap = G.word('cap' + i);
      if (cap) {
        const p = P(0, L + bh + pad + 22 * k);
        cap.free = p;
        cap.show = grow;
        cap.to = over ? 1 : 0;
      }
    });
  },
};
