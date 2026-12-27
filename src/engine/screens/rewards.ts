import { abs, cos, floor, min, sin } from '../maths';
import { PAPER, type Point, type PointOptions, RED, type Screen } from '../types';
import { flock, hills, line, middle, pass, swing } from './kit';

export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  points: (P) => {
    const e = P.all('.sum')[0],
      p = (x: number, y: number, z: number, o?: PointOptions) => P.pin(e, x, y, z, { at: 0, ...o });
    return [
      [-100, 700, -3400],
      [260, 760, -2600],
      [760, 740, -1700],
      [1240, 640, -900],
      [1560, 420, -300],
      p(1.12, 0.1, 20),
      p(1.0, 0.32, -90, { n: 1 }),
      p(0.94, 0.76, -80, { n: 1 }),
      p(0.85, 1.02, 50, { n: 1 }),
      p(0.73, 0.8, -100, { n: 1 }),
      p(0.67, 0.3, -130, { n: 1 }),
      p(0.58, 0.02, -60, { n: 1 }),
      p(0.47, 0.3, -130, { n: 1 }),
      p(0.42, 0.76, -110, { n: 1 }),
      p(0.36, 1.08, 40, { n: 1 }),
      p(P.vh < 560 ? 0.8 : 0.42, 1.32, 90, { v: 0, look: [1, 0.05, 0.15], N: [900, 640, 60] }),
      p(P.vh < 560 ? 0.81 : 0.43, 1.29, 95, { v: 0.5, look: [1, 0.05, 0.15], N: [905, 625, 65] }),
      p(0.7, 1.45, 200, { at: 0.05 }),
      p(1.0, 1.3, 260, { at: 0.3 }),
      p(1.2, 1.0, 200, { at: 0.6 }),
    ];
  },
  suns: [
    {
      ground: PAPER,
      sun: RED,
      x: 900,
      y: 610,
      r: 170,
      z: -300,
      swell: [0.62, 1.12],
      N: { x: 1010, y: 560, r: 165 },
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
    flock(G, 3, Y(560), 0.3, -1);
    G.style();
    pass(G, 'cloud', 0.75, 1.7, 420, 640, 420, 80);
  },
};

/** the rewards hang on a line. Push them */
export const gifts: Screen = {
  points: (P) => {
    const g = P.all('.gifts li'),
      h = P.all('.title .l')[0],
      l = [P.pin(h, 1.3, -1.1, -40), P.pin(h, 0.98, 0.2, -190)];
    g.forEach((e, i) => {
      if (P.tall && i % 2) return;
      l.push(
        P.pin(
          e,
          P.tall ? 1.6 : 0.9,
          P.tall ? 0.1 : i % 2 ? 0.06 : 0.3,
          -160,
          i === 0 ? { v: true, early: 0.1 } : {},
        ),
        P.pin(e, P.tall ? 1.1 : 1.05, P.tall ? 0.42 : i % 2 ? 0.34 : 0.08, -170),
      );
    });
    return l;
  },
  draw(G) {
    const { u, t, hand } = G,
      st = G.state.gifts || (G.state.gifts = []),
      names = ['shirt', 'pouch', 'coin', 'medal'],
      b = G.boxes('gift'),
      cols = G.tall ? 2 : 4;
    if (middle(G)) hills(G, G.h * 1.01, 0.8, -5000, 0.82, t * 1.4);
    G.style();
    for (let r = 0; r < b.length / cols; r++) line(G, b[r * cols].y - G.oyCam() + 8 * u);
    b.forEach((q, i) => {
      const k = (G.tall ? 1.12 : 1.42) * u,
        x = q.x + (G.tall ? 0.4 : 0.32) * q.w,
        m = (x / G.w) * 2 - 1,
        y = q.y - G.oyCam() + 8 * u + 26 * u * (1 - m * m),
        top = y + 34 * u,
        over = abs(hand.x - x) < 90 * u && hand.y > y && hand.y < y + 260 * u,
        a = swing(st, i, (over ? -hand.vx * 0.02 : 0) + sin(t * 1.1 + i * 1.8) * 0.05, G.dt, G.live);
      if (y > G.h + 60 || y < -340 * u) return;
      const dx = -sin(a) * 34 * u;
      G.rope(G.ground() === PAPER ? 'ink' : 'paper', x, y, x + dx, y + cos(a) * 34 * u, 2 * u, -23 * u);
      G.box('red', x - 5 * u, y - 7 * u, 10 * u, 18 * u, -21 * u);
      G.put(names[i], x + dx, top, -22 * u, k, a, 1, 0.5, 0.02);
    });
  },
};

/** prints that turn back into photographs when you point at them. On phones the ones in the middle do it by themselves */
export const wall: Screen = {
  points: (P) => {
    const w = P.all('.wall li'),
      c = P.tall ? 2 : 4,
      l: Point[] = [];
    for (let r = 0; r < 12 / c; r++) {
      const a = w[r * c],
        b = w[r * c + c - 1],
        f = r % 2 ? [b, a] : [a, b],
        s = r % 2 ? 1 : 0;
      l.push(
        P.pin(f[0], s ? 1.25 : -0.25, -0.3, r ? 40 : -190, { v: true, early: 0.22 }),
        P.pin(f[0], 0.5, 1.0, -150),
        ...(c > 2
          ? [P.pin(w[r * c + (s ? 2 : 1)], 0.5, -0.1, -160), P.pin(w[r * c + (s ? 1 : 2)], 0.5, 1.05, -160)]
          : []),
        P.pin(f[1], 0.5, P.tall ? 0.1 : -0.05, -150),
        P.pin(f[1], s ? -0.3 : 1.3, 0.55, 60),
      );
    }
    return l;
  },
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
