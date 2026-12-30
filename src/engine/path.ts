/** The dragon's path: every screen's points joined into one smooth line through space, and how far along it the head is. */

import { clamp, H, mix, ss } from './maths';
import { about, cam, rise, secs, SECTIONS } from './page';
import type { Point } from './types';
import { cx, cy, f, fx, fy, slim, tall, u, uc, uk, vh, vw } from './view';

const STEP = 9;

export let M = 0,
  step = 9,
  PX,
  PY,
  PZ,
  UX,
  UY,
  UZ,
  FX,
  FY,
  FZ,
  HX,
  HY,
  HZ,
  PM,
  PA,
  sv,
  s0,
  vmax;

/** No turn may be tighter than the dragon is thick, or its body would fold up like a hose. Narrow windows squeeze the flights, so there it matters most. */
function ease(soft: (lists: any[], h: number) => void) {
  const wide = [PX, PY, PZ].map((a) => a.slice()),
    need = new Float32Array(M),
    least = (105 * u) / step; // the tightest turn, in steps
  soft(wide, 9);
  for (let i = 2; i < M - 2; i++) {
    const x = PX[i - 2] - 2 * PX[i] + PX[i + 2],
      y = PY[i - 2] - 2 * PY[i] + PY[i + 2],
      z = PZ[i - 2] - 2 * PZ[i] + PZ[i + 2];
    need[i] = ss(0.7, 1.3, ((H(x, y, z) / 4) * least) / step) * 2.5;
  }
  soft([need], 9);
  for (let i = 0; i < M; i++) {
    const w = Math.min(1, need[i]);
    PX[i] = mix(PX[i], wide[0][i], w);
    PY[i] = mix(PY[i], wide[1][i], w);
    PZ[i] = mix(PZ[i], wide[2][i], w);
  }
}

export function route() {
  const pts: Point[] = [],
    o: any[] = [];
  SECTIONS.forEach((q, i) =>
    (typeof q.points === 'function' ? q.points(about(i)) : q.points).forEach((p) => {
      const e: any = { ...(p[3] || {}), i };
      if (e.b) {
        const z = secs[i].h / vh - 1;
        if (e.v !== undefined) e.v += z;
        if (e.at !== undefined) e.at += z;
      }
      if (e.v !== undefined) e.v += secs[i].T / vh;
      if (e.at !== undefined) e.at += secs[i].O / vh;
      pts.push(p);
      o.push(e);
    }),
  );
  const n = pts.length,
    keys: number[] = [];
  o.forEach((q, i) => q.v !== undefined && keys.push(i));
  vmax = o[keys[keys.length - 1]].v;
  let t = o.map((q, i) => {
      let a = keys[0],
        b = a;
      for (const j of keys) {
        if (j <= i) a = j;
        if (j >= i) {
          b = j;
          break;
        }
      }
      return i <= keys[0] ? 0 : a === b ? o[a].v : mix(o[a].v, o[b].v, (i - a) / (b - a));
    }),
    D: number[][] = [],
    at: (i: number) => number = () => 0,
    len = new Float64Array(0);
  const SUB = 14,
    bell = Array.from({ length: 33 }, (_, i) => Math.exp(-((i - 16) ** 2) / 72)),
    bells = bell.reduce((a, b) => a + b);
  for (let pass = 0; pass < 3; pass++) {
    const P = pts.map((p, i) => {
      const q = o[i],
        P = tall && q.P; // on a sheet of its own, the size of a phone
      p = P || (tall && q.N) || (slim && q.S) || p;
      const gx = P
          ? vw / 390
          : q.w
            ? uk
            : q.c === 2
              ? Math.min(uc, fx * 1.2)
              : q.c
                ? uc
                : fx * (tall ? 0.88 : 1),
        gy = P ? vh / 844 : q.w ? uk : q.c ? uc : fy,
        z = p[2] * (q.w ? uk : u),
        w = q.w ? 1 : (f - z) / f;
      return [
        cx + (p[0] - (P ? 195 : 720)) * gx * w,
        (q.fix
          ? secs[q.i].O - rise(secs[q.i].T)
          : (q.at === undefined ? cam(t[i] * vh) : q.at * vh) - rise(t[i] * vh)) +
          cy +
          (p[1] - (P ? 422 : 450)) * gy * w,
        z,
      ];
    });
    P.unshift(P[0].map((v, j) => 2 * v - P[1][j]));
    P.push(P[n].map((v, j) => 2 * v - P[n - 1][j]));
    D = [];
    const T = (a: number[], b: number[]) =>
      Math.max(1e-3, Math.sqrt(H(a[0] - b[0], a[1] - b[1], a[2] - b[2])));
    for (let i = 1; i < n; i++) {
      const a = P[i - 1],
        b = P[i],
        c = P[i + 1],
        d = P[i + 2],
        p = T(a, b),
        q = T(b, c),
        r = T(c, d),
        m: number[] = [],
        e: number[] = [];
      for (let j = 0; j < 3; j++) {
        m[j] = c[j] - b[j] + q * ((b[j] - a[j]) / p - (c[j] - a[j]) / (p + q));
        e[j] = c[j] - b[j] + q * ((d[j] - c[j]) / r - (d[j] - b[j]) / (q + r));
      }
      for (let h = 0; h < SUB; h++) {
        const x = h / SUB,
          x2 = x * x,
          x3 = x2 * x,
          g = (j: number) =>
            (2 * (b[j] - c[j]) + m[j] + e[j]) * x3 +
            (3 * (c[j] - b[j]) - 2 * m[j] - e[j]) * x2 +
            m[j] * x +
            b[j];
        D.push([g(0), g(1), g(2)]);
      }
    }
    D.push(P[n]);
    len = new Float64Array(D.length);
    for (let i = 1; i < D.length; i++)
      len[i] = len[i - 1] + H(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1], D[i][2] - D[i - 1][2]);
    at = (i) => len[i * SUB];
    // timing: smooth between the fixed points, never backwards
    const kx = keys.map((i) => o[i].v),
      ky = keys.map(at),
      m = keys.length,
      dl: number[] = [],
      tg: number[] = [];
    for (let i = 0; i < m - 1; i++) dl[i] = (ky[i + 1] - ky[i]) / (kx[i + 1] - kx[i]);
    tg[0] = dl[0];
    tg[m - 1] = 0;
    for (let i = 1; i < m - 1; i++) {
      const a = dl[i - 1],
        b = dl[i];
      tg[i] = (2 * a * b) / (a + b);
    }
    const N = Math.round(vmax * 100) + 1,
      raw = new Float64Array(N);
    let j = 0;
    for (let i = 0; i < N; i++) {
      const v = i / 100;
      while (j < m - 2 && v > kx[j + 1]) j++;
      const h = kx[j + 1] - kx[j],
        x = clamp((v - kx[j]) / h),
        x2 = x * x,
        x3 = x2 * x;
      raw[i] =
        (2 * x3 - 3 * x2 + 1) * ky[j] +
        (x3 - 2 * x2 + x) * h * tg[j] +
        (3 * x2 - 2 * x3) * ky[j + 1] +
        (x3 - x2) * h * tg[j + 1];
    }
    sv = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let a = 0;
      for (let q = 0; q < 33; q++) {
        const k = i + q - 16;
        a += bell[q] * raw[k < 0 ? 0 : k >= N ? N - 1 : k];
      }
      sv[i] = a / bells;
    }
    t = pts.map((p, i) => {
      if (i <= keys[0]) return 0;
      const x = at(i);
      let a = 0,
        b = N - 1;
      while (b - a > 1) {
        const c = (a + b) >> 1;
        sv[c] < x ? (a = c) : (b = c);
      }
      return (a + clamp((x - sv[a]) / Math.max(1e-6, sv[b] - sv[a]))) / 100;
    });
  }
  // even steps along the line, with everything the dragon needs to know at each one
  step = STEP * u;
  const total = len[len.length - 1];
  M = Math.ceil(total / step) + 1;
  const F = () => new Float32Array(M);
  PX = F();
  PY = F();
  PZ = F();
  UX = F();
  UY = F();
  UZ = F();
  FX = F();
  FY = F();
  FZ = F();
  HX = F();
  HY = F();
  HZ = F();
  PM = F();
  PA = F();
  const PN = F(),
    LW = F(),
    LX = F(),
    LY = F(),
    LZ = F();
  const val = (q, key: string, d: number) => (q[key] === undefined ? d : q[key]),
    big = (q) => (q.c ? uc / u : 1),
    oN = o.map((q) => val(q, 'n', 0)),
    oM = o.map((q) => val(q, 'm', 1) * big(q)),
    oA = o.map((q) => val(q, 'a', 1)),
    oL = o.map((q) => (q.look ? 1 : 0));
  let j = 0;
  for (let i = 0; i < M; i++) {
    const s = Math.min(total, i * step);
    while (j < D.length - 2 && len[j + 1] < s) j++;
    const x = clamp((s - len[j]) / Math.max(1e-6, len[j + 1] - len[j])),
      a = D[j],
      b = D[j + 1];
    PX[i] = mix(a[0], b[0], x);
    PY[i] = mix(a[1], b[1], x);
    PZ[i] = mix(a[2], b[2], x);
    const w = Math.min(n - 1.0001, (j + x) / SUB),
      e = w | 0,
      y = w - e;
    PN[i] = mix(oN[e], oN[e + 1], y);
    PM[i] = mix(oM[e], oM[e + 1], y);
    PA[i] = mix(oA[e], oA[e + 1], y);
    LW[i] = mix(oL[e], oL[e + 1], y);
    const p = o[e].look || o[e + 1].look,
      q = o[e + 1].look || o[e].look;
    if (p) {
      LX[i] = mix(p[0], q[0], y);
      LY[i] = mix(p[1], q[1], y);
      LZ[i] = mix(p[2], q[2], y);
    }
  }
  const tmp = F(),
    soft = (arr: any[], h: number) => {
      const w = 2 * h + 1,
        z = M - 1;
      for (const a of arr)
        for (let t = 0; t < 3; t++) {
          tmp.set(a);
          let s = tmp[0] * (h + 1);
          for (let i = 1; i <= h; i++) s += tmp[i];
          for (let i = 0; i < M; i++) {
            a[i] = s / w;
            const x = i + h + 1,
              y = i - h;
            s += tmp[x > z ? z : x] - tmp[y < 0 ? 0 : y];
          }
        }
    };
  soft([PX, PY, PZ, LW], 2);
  soft([PM, PA, PN], 3);
  ease(soft);
  // which way is up for the body, and where the head looks
  let ax = 0,
    ay = -1,
    az = 0;
  const ahead = 16;
  for (let i = 0; i < M; i++) {
    const a = Math.max(0, i - 2),
      b = Math.min(M - 1, i + 2);
    let x = PX[b] - PX[a],
      y = PY[b] - PY[a],
      z = PZ[b] - PZ[a],
      l = H(x, y, z) || 1;
    x /= l;
    y /= l;
    z /= l;
    const nn = PN[i],
      h = Math.abs(nn);
    let gx = nn * y,
      gy = -(1 - h) - nn * x,
      gz = 0,
      dt = gx * x + gy * y + gz * z;
    gx -= dt * x;
    gy -= dt * y;
    gz -= dt * z;
    const gl_ = H(gx, gy, gz);
    dt = ax * x + ay * y + az * z;
    ax -= dt * x;
    ay -= dt * y;
    az -= dt * z;
    l = H(ax, ay, az) || 1;
    ax /= l;
    ay /= l;
    az /= l;
    const w = 0.15 * Math.min(1, gl_ * gl_ * 1.6);
    ax = mix(ax, gx / (gl_ || 1), w);
    ay = mix(ay, gy / (gl_ || 1), w);
    az = mix(az, gz / (gl_ || 1), w);
    l = H(ax, ay, az) || 1;
    ax /= l;
    ay /= l;
    az /= l;
    UX[i] = ax;
    UY[i] = ay;
    UZ[i] = az;
    const c = Math.min(M - 1, i + ahead);
    x = PX[c] - PX[a];
    y = (PY[c] - PY[a]) * 0.72;
    z = PZ[c] - PZ[a];
    l = H(x, y, z) || 1;
    const lw = LW[i];
    FX[i] = mix(x / l, LX[i], lw);
    FY[i] = mix(y / l, LY[i], lw);
    FZ[i] = mix(z / l, LZ[i], lw);
  }
  soft([FX, FY, FZ], 4);
  for (let i = 0; i < M; i++) {
    let x = FX[i],
      y = FY[i],
      z = FZ[i],
      l = H(x, y, z) || 1;
    x /= l;
    y /= l;
    z /= l;
    const q = H(x, y) || 1e-3,
      m = 0.74;
    if (Math.abs(z) > m) {
      const g = Math.sqrt(1 - m * m) / q;
      x *= g;
      y *= g;
      z = Math.sign(z) * m;
    }
    FX[i] = x;
    FY[i] = y;
    FZ[i] = z;
    const h = Math.max(Math.abs(PN[i]) * (1 - LW[i]), ss(0.72, 0.96, Math.abs(y)));
    let gx = UX[i] * h,
      gy = UY[i] * h - (1 - h),
      gz = UZ[i] * h;
    const dt = gx * x + gy * y + gz * z;
    gx -= dt * x;
    gy -= dt * y;
    gz -= dt * z;
    HX[i] = gx;
    HY[i] = gy;
    HZ[i] = gz;
  }
  soft([HX, HY, HZ], 3);
  s0 = Math.min(at(1), sv[0]);
}

export const sAt = (v: number) => {
  const x = clamp(v, 0, vmax - 0.0101) * 100,
    i = x | 0;
  return mix(sv[i], sv[i + 1], x - i);
};
