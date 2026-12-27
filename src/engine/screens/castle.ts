import { abs, cos, max, min, sin } from '../maths';
import type { Stage } from '../stage';

/** The castle. Every wall and roof is a real surface in space, inked with the strokes of the team's pagoda. x, y: middle of its foot on screen. k: pixels per unit. floors: height of the keep. turn: which way it faces */
export const ROWS = [
  [1, 0.42],
  [0.42, 0],
];

export const ROWS2 = [[1, 0]];

export const castle = (G: Stage, x: number, y: number, k: number, o) => {
  const { mix, ss } = G,
    c = cos(o.turn),
    s = sin(o.turn),
    z0 = o.z || 0,
    red = G.ground() === 1 ? 1 : 0,
    fine = k > 0.5 ? 1 : 0;
  let qx = 0,
    qz = 0;
  const side = (cx: number, cz: number, A: number, B: number, j: number, e: number) => {
      if (j === 0) {
        qx = cx + e * A;
        qz = cz + B;
      } else if (j === 1) {
        qx = cx + A;
        qz = cz - e * B;
      } else if (j === 2) {
        qx = cx - e * A;
        qz = cz - B;
      } else {
        qx = cx - A;
        qz = cz + e * B;
      }
    },
    along = (cx: number, cz: number, j: number, a: number, d: number) =>
      side(
        cx + (j === 0 ? a : j === 2 ? -a : 0),
        cz + (j === 1 ? -a : j === 3 ? a : 0),
        j % 2 ? d : 0,
        j % 2 ? 0 : d,
        j,
        0,
      );
  const set = (o: number[], i: number, h: number) => {
      o[i] = x + (qx * c + qz * s) * k;
      o[i + 1] = y - h * k;
      o[i + 2] = z0 + (qz * c - qx * s) * k;
    },
    NZ = [c, -s, -c, s],
    NX = [s, c, -s, -c],
    nz = (j: number) => NZ[j],
    nx = (j: number) => NX[j],
    Q = [0, 0, 0],
    ink = (al = 1) => G.style(0, al, 0, red);
  const wall = (
    name: string,
    cx: number,
    cz: number,
    A: number,
    B: number,
    h: number,
    At: number,
    Bt: number,
    ht: number,
    rep: number,
    only?: number,
  ) => {
    ink();
    for (let j = 0; j < 4; j++) {
      if (nz(j) < -0.15 || (only !== undefined && j !== only)) continue;
      const R = max(1, Math.round((2 * (j % 2 ? B : A)) / rep));
      for (let r = 0; r < R; r++)
        G.strip3(name, 2, (i: number, o) => {
          const e = -1 + (2 * (r + i / 2)) / R;
          side(cx, cz, At, Bt, j, e);
          set(o, 0, ht);
          side(cx, cz, A, B, j, e);
          set(o, 3, h);
        });
    }
  };
  const roof = (
    cx: number,
    cz: number,
    A: number,
    B: number,
    h: number,
    At: number,
    Bt: number,
    H: number,
    Aw: number,
    Bw: number,
    up: number,
  ) => {
    {
      side(cx, cz, 0, 0, 0, 0);
      set(Q, 0, h);
      const p = G.spot(Q[0], Q[1], Q[2]),
        w = (A + B) * k * p[2] * 1.1;
      if (p[0] < -w || p[0] > G.w + w) return;
    }
    const m = (e: number, t: number) => mix(0.955 + 0.045 * e * e, 1, t),
      lift = (e: number, t: number) => up * abs(e) ** 3 * (1 - t) ** 2 + H * t ** 1.65,
      rows = fine ? ROWS : ROWS2;
    for (let j = 0; j < 4; j++) {
      if (nz(j) < -0.4) continue;
      const R = max(1, Math.round((2 * (j % 2 ? B : A)) / 210)),
        n = fine ? (R > 1 ? 3 : 4) : 2,
        lit = ss(-0.3, 0.25, nx(j));
      for (let r = 0; r < R; r++) {
        const at = (i: number) => -1 + (2 * (r + i / n)) / R;
        ink();
        G.strip3(
          'tUnder',
          n,
          (i, o) => {
            const e = at(i);
            side(cx, cz, A * m(e, 0), B * m(e, 0), j, e);
            set(o, 0, h + up * abs(e) ** 3);
            side(cx, cz, Aw, Bw, j, e);
            set(o, 3, h - 2);
          },
          0,
          0,
          1,
          1,
          0,
        );
        for (const [a, b] of rows)
          for (const [name, al] of [
            ['tDark', lit < 0.98 ? 1 : 0],
            ['tTop', lit],
          ] as [string, number][])
            if (al > 0.02) {
              ink(al);
              G.strip3(
                name,
                n,
                (i, o) => {
                  const e = at(i);
                  side(cx, cz, mix(A, At, a) * m(e, a), mix(B, Bt, a) * m(e, a), j, e);
                  set(o, 0, h + 8 + lift(e, a));
                  side(cx, cz, mix(A, At, b) * m(e, b), mix(B, Bt, b) * m(e, b), j, e);
                  set(o, 3, h + 8 + lift(e, b));
                },
                name === 'tTop' ? 0.3 : 0,
                0,
                1,
                1 - a,
                1 - b,
              );
            }
      }
      ink();
      if (nz(j) > -0.3)
        G.edge3(
          8,
          (i: number, o) => {
            const e = -1 + i / 4;
            side(cx, cz, A * m(e, 0), B * m(e, 0), j, e);
            set(o, 0, h + 5 + up * abs(e) ** 3);
          },
          8.5 * k,
          1,
        );
    }
    for (let j = 0; j < 4; j++)
      if (nz(j) + nz((j + 3) % 4) > -1.2)
        G.edge3(
          6,
          (i: number, o) => {
            const t = i / 6;
            side(cx, cz, mix(A, At, t), mix(B, Bt, t), j, -1);
            set(o, 0, h + 9 + lift(1, t));
          },
          7 * k,
          1.5,
        );
  };
  const gable = (
    cx: number,
    cz: number,
    j: number,
    g: number,
    h: number,
    H: number,
    d: number,
    back: number,
  ) => {
    if (nz(j) < -0.05) return;
    ink();
    G.strip3(
      'tGable',
      1,
      (i, o) => {
        along(cx, cz, j, i ? g : -g, d);
        set(o, 0, h + H);
        set(o, 3, h);
      },
      14 * k,
    );
    for (const q of [-1, 1]) {
      const lit = nx(j) * 0.3 + q * nz(j) > 0;
      const line = (i: number, o, flip: number) => {
        const e = flip ? 1 - i : i;
        along(cx, cz, j, 0, mix(back, d + 12, e));
        set(o, 0, h + H + 7);
        along(cx, cz, j, q * (g + 13), mix(back, d + 12, e));
        set(o, 3, h - 5);
      };
      for (const fl of [0, 1]) G.strip3(lit ? 'tTop' : 'tDark', 1, (i, o) => line(i, o, fl), 13 * k);
      G.edge3(
        2,
        (i: number, o) => {
          const t = i / 2;
          along(cx, cz, j, q * (g + 13) * (1 - t), d + 12);
          set(o, 0, mix(h - 5, h + H + 7, t));
        },
        8 * k,
        16 * k,
      );
    }
    G.edge3(
      1,
      (i: number, o) => {
        along(cx, cz, j, 0, mix(back, d + 14, i));
        set(o, 0, h + H + 8);
      },
      7 * k,
      15 * k,
    );
  };
  // one building: floors that step in as they rise. Returns its height
  const house = (
    cx: number,
    cz: number,
    A: number,
    B: number,
    h: number,
    N: number,
    At: number,
    Bt: number,
    v: { big?: number; lamps?: number; door?: number; gables?: number } = {},
  ) => {
    const u = (i: number) => (N > 1 ? (i / (N - 1)) ** 0.8 : 0),
      big = v.big || 1;
    for (let i = 0; i < N; i++) {
      const t = u(i),
        t2 = u(min(N - 1, i + 1)),
        a = mix(A, At, t),
        b = mix(B, Bt, t),
        wh = mix(74, 46, t) * big,
        rh = mix(60, 42, t) * big,
        ov = mix(74, 48, t) * big,
        top = i === N - 1,
        a2 = top ? 13 : mix(A, At, t2) + 9,
        b2 = top ? 13 : mix(B, Bt, t2) + 9,
        H = top ? rh * 1.35 : rh,
        y0 = y - (h + wh + H + 70) * k,
        y1 = y - h * k;
      if (y0 < G.h * 1.25 && y1 > -G.h * 0.25) {
        wall(i === 0 && v.door !== undefined ? 'tWall' : 'tWall', cx, cz, a, b, h, a, b, h + wh, 200 * big);
        if (i === 0 && v.door !== undefined) {
          ink();
          G.strip3(
            'tDoor',
            1,
            (n, o) => {
              along(cx, cz, v.door!, (n ? 1 : -1) * 78 * big, (v.door! % 2 ? a : b) + 2);
              set(o, 0, h + wh);
              set(o, 3, h);
            },
            4 * k,
          );
        }
        roof(cx, cz, a + ov, b + ov, h + wh * 0.9, a2, b2, H, a, b, mix(36, 24, t) * big);
        if (!top) {
          wall('ink', cx, cz, a2 + 4, b2 + 4, h + wh + H - 4, a2 + 4, b2 + 4, h + wh + H + 12, 900);
          ink();
          for (let j = 0; j < 4; j++)
            if (nz(j) > -0.1)
              G.edge3(
                1,
                (n: number, o) => {
                  side(cx, cz, a2 + 6, b2 + 6, j, -1 + 2 * n);
                  set(o, 0, h + wh + H + 5);
                },
                15 * k,
                2 * k,
                'tRail',
              );
        }
        if (v.gables && i % 2 === 1 && !top)
          for (const j of [0, 1, 2, 3]) {
            const w = j % 2 ? b : a,
              d = j % 2 ? a : b;
            gable(cx, cz, j, w * 0.46, h + wh * 0.9 + 12 * big, rh * 1.08, d + ov * 0.62, d - 6);
          }
        if (v.lamps && fine)
          for (let j = 0; j < 4; j++)
            if (nz(j) + nz((j + 3) % 4) > -0.5) {
              side(cx, cz, a + ov, b + ov, j, -1);
              const q = Q;
              set(q, 0, h + wh * 0.9 + mix(36, 24, t) * big + 4);
              const p = G.spot(q[0], q[1], q[2]),
                px = p[0],
                py = p[1];
              G.style(0, 1, 0, red);
              G.put(
                'lantern',
                px,
                py,
                q[2] + 3 * k,
                0.24 * k * p[2],
                sin(G.t * 1.2 + i * 1.7 + j) * 0.12,
                1,
                0.5,
                0,
              );
            }
      }
      h += wh + H;
    }
    return h;
  };
  const finial = (cx: number, cz: number, h: number, w: number) => {
    side(cx, cz, 0, 0, 0, 0);
    const q = Q;
    set(q, 0, h);
    const p = G.spot(q[0], q[1], q[2]);
    G.style(0, 1, 0, red);
    G.put('spire', p[0], p[1], q[2], w * k * p[2], sin(G.t * 0.7) * 0.006, 1, 0.5, 0.985);
  };
  // the stone foot, its stairs, and the courtyard on top
  const sa = o.wings ? 640 : 330,
    sb = 290,
    sh = 104;
  wall('tBase', 0, 0, sa + 58, sb + 58, -30, sa, sb, sh, 250);
  ink();
  G.strip3(
    'ink',
    4,
    (i: number, o) => {
      const e = -1 + i / 2;
      side(0, 0, sa, sb, 2, -e);
      set(o, 0, sh);
      side(0, 0, sa, sb, 0, e);
      set(o, 3, sh);
    },
    -sb * k * 1.1,
  );
  for (const j of [1, 3])
    if (nz(j) > 0.1)
      G.strip3(
        'ink',
        2,
        (i: number, o) => {
          const e = -1 + i;
          side(0, 0, sa, sb, j === 1 ? 3 : 1, -e);
          set(o, 0, sh);
          side(0, 0, sa, sb, j, e);
          set(o, 3, sh);
        },
        -sa * k * 1.1,
      );
  for (let j = 0; j < 4; j++)
    if (nz(j) > -0.2)
      G.edge3(
        4,
        (i: number, o) => {
          side(0, 0, sa, sb, j, -1 + i / 2);
          set(o, 0, sh);
        },
        7 * k,
        2,
      );
  for (let j = 0; j < 4; j++)
    if (nz(j) + nz((j + 3) % 4) > -0.4)
      G.edge3(
        1,
        (i: number, o) => {
          side(0, 0, sa + 58 * (1 - i), sb + 58 * (1 - i), j, -1);
          set(o, 0, mix(-30, sh, i));
        },
        6 * k,
        2,
      );
  if (o.wings) {
    G.strip3(
      'tStep',
      3,
      (i: number, o) => {
        along(0, 0, 0, (-1 + i / 1.5) * 92, sb - 4);
        set(o, 0, sh + 1);
        along(0, 0, 0, (-1 + i / 1.5) * 104, sb + 176);
        set(o, 3, -30);
      },
      30 * k,
    );
    for (const q of [-1, 1])
      G.edge3(
        2,
        (i: number, o) => {
          along(0, 0, 0, q * mix(98, 110, i / 2), mix(sb - 4, sb + 178, i / 2));
          set(o, 0, mix(sh + 8, -24, i / 2));
        },
        11 * k,
        32 * k,
      );
    const L = house(-452, 34, 92, 84, sh, 3, 52, 48, { big: 0.92, lamps: 1 });
    finial(-452, 34, L - 12, 0.42);
    const Rr = house(462, -26, 98, 90, sh, 4, 50, 46, { big: 0.94, lamps: 1 });
    finial(462, -26, Rr - 12, 0.44);
    house(-300, 14, 78, 46, sh, 1, 78, 46, { big: 0.8 });
    house(312, -6, 74, 46, sh, 1, 74, 46, { big: 0.8 });
    house(0, 206, 118, 40, sh, 1, 118, 40, { big: 0.82, door: 0 });
    gable(0, 206, 0, 64, sh + 60, 52, 78, 30);
  }
  const top = house(0, -24, 236, 172, sh, o.floors, 84, 68, { gables: 1, lamps: 1 });
  finial(0, -24, top - 16, 0.84);
  G.style();
  return top;
};

/** the whole castle rising past while the page changes */
export const passCastle = (
  G: Stage,
  q0: number,
  q1: number,
  x: number,
  k: number,
  z: number,
  a: number,
  floors = 6,
) => {
  const p = (G.q - q0) / (q1 - q0);
  if (p <= 0 || p >= 1) return;
  const u = (G.w / 1440) * (G.tall ? 1.5 : 1) * 0.5 + G.u * 0.5,
    H = (104 + floors * 112 + 250) * k * u;
  castle(G, G.X(x), G.mix(G.h + H + 20, -60 * u, p), k * u, {
    floors,
    wings: true,
    z: z * G.u,
    turn: a + (p - 0.5) * 1.5,
  });
};
