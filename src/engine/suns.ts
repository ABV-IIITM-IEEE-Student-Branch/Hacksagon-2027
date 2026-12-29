/** The suns. Each one swells until it is the next screen. */

import { KW } from './dragon';
import { clamp, H, mix, PI, ss } from './maths';
import { about, secs, SECTIONS } from './page';
import type { Colour } from './types';
import { cx, cy, ex, ey, f, fx, fy, slim, tall, u, uc, vh, vw } from './view';
import { M, PX, PY, PZ, step } from './path';

/** The sun of this moment: place, size, depth, how ragged its edge is, the colour of the ground and its own. */
export const S = { x: 0, y: 0, r: 0, z: 0, ink: 0, g: 0, c: 1, i: 0, glow: 0 };

let suns: any[] = [];

/** For tests: the screen, ground and colour of every sun, and whether it swells into the next ground. */
export const chain = () => suns.map((a) => [a.id, a.ground, a.sun, !!a.swell]);

/** Lines up the suns of every screen on this page. */
export function setSuns() {
  suns = [];
  SECTIONS.forEach((q, i) =>
    (typeof q.suns === 'function' ? q.suns(about(i)) : q.suns || []).forEach((a, j) => {
      if (!j && q.paint) a = { ...a, ground: q.paint[0] as Colour, sun: q.paint[1] as Colour };
      const V = secs[i].T / vh,
        p = suns[suns.length - 1];
      suns.push({
        ...a,
        id: q.id,
        V,
        from: p ? (p.swell ? p.swell[1] : V - 0.45) : -1e9,
        ball: a.ball && a.ball.map((x) => x + V),
        swell: a.swell && a.swell.map((x) => x + V),
      });
    }),
  );
}

export function sunAt(v: number, s: number, c: number) {
  let i = suns.length - 1;
  while (i && v < suns[i].from) i--;
  const e0 = suns[i],
    a = tall && e0.N ? { ...e0, ...e0.N } : slim && e0.S ? { ...e0, ...e0.S } : e0,
    g = a.c ? uc : Math.min(fy, fx * 1.32);
  let px = a.x,
    py = a.y,
    pr = a.r;
  if (a.way) {
    const w = a.way;
    let j = 0;
    while (j < w.length - 2 && v > w[j + 1][0] + a.V) j++;
    const e = ss(0, 1, (v - a.V - w[j][0]) / (w[j + 1][0] - w[j][0]));
    px = mix(w[j][1], w[j + 1][1], e);
    py = mix(w[j][2], w[j + 1][2], e);
    pr = mix(w[j][3], w[j + 1][3], e);
  }
  const rx = cx + (px - 720) * (a.c ? uc : fx * (tall ? 0.88 : 1)),
    ry = cy + (py - 450) * (a.c ? uc : fy),
    rr = pr * g;
  let x = rx,
    y = ry,
    r = rr,
    z = a.z * u,
    ink = 0,
    glow = a.glow || 0;
  if (a.ball) {
    const [b1, b2] = a.ball,
      e = ss(b1, b2, v);
    if (e < 1) {
      const m = clamp((s + 540 * KW) / step, 0, M - 1.001),
        j = m | 0,
        q = m - j,
        pz = Math.min(f * 0.8, mix(PZ[j], PZ[j + 1], q)),
        w = f / (f - pz);
      x = mix(ex + (mix(PX[j], PX[j + 1], q) - ex) * w, rx, e);
      y = mix(ey + (mix(PY[j], PY[j + 1], q) - c - ey) * w, ry, e);
      r = mix(46 * u * w * ss(a.from, a.from + 0.22, v), rr, e * e);
      z = mix(pz, z, ss(0, 0.3, e));
    }
  }
  if (a.swell) {
    const e = clamp((v - a.swell[0]) / (a.swell[1] - a.swell[0]));
    if (e > 0) {
      const q = e ** 2.3,
        full = H(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.06;
      r = mix(r, full, q);
      ink = 0.2 * Math.sin(PI * Math.min(1, e * 1.02)) * (1 - e * 0.4);
      z = mix(z, -9000 * u, ss(0, 0.7, e));
      glow *= 1 - ss(0, 0.6, e);
    }
  }
  S.x = x;
  S.y = y;
  S.r = r;
  S.z = z;
  S.ink = ink;
  S.g = a.ground;
  S.c = a.sun;
  S.i = i;
  S.glow = glow;
}
