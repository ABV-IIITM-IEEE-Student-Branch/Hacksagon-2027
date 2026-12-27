/** The dragon, every frame: its body bent along the path, fins, tail and head. */

import { DL, first, grid, hi, hv, key, L0, NB, NF, NR, nv, quads, resetBatch, vtx } from './draw/batch';
import { clamp, F32, H, mix, PI, ss } from './maths';
import { look } from './now';
import { ex, ey, f, gl, k0 } from './view';
import { FX, FY, FZ, HX, HY, HZ, M, PA, PM, PX, PY, PZ, step, UX, UY, UZ } from './path';

export function carve() {
  const dome = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, h: number) =>
      h * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)),
    put = (x: number, y: number) => {
      x *= 520;
      y *= 420;
      const z = Math.max(
          dome(x, y, 225, 222, 185, 92, 80),
          dome(x, y, 385, 196, 135, 52, 46),
          dome(x, y, 400, 290, 78, 62, 36),
        ),
        up = Math.max(0, 150 - y);
      return [x, y, z, up ? up * 0.24 * clamp((x - 180 - (y - 13) * 0.71) / 20, -1, 1) : 0];
    };
  const [v, i] = grid(26, 22, put),
    [, r] = grid(26, 22, put, 1);
  HN = i.length;
  gl.bindBuffer(gl.ARRAY_BUFFER, hv);
  gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  [i, r].forEach((t, n) => {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, hi[n]);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW);
  });
}

export let HN = 0;

export const X = F32(NR + 1);
export const Y = F32(NR + 1);
export const Z = F32(NR + 1);
const vx = F32(NR + 1);
const vy = F32(NR + 1);
const vz = F32(NR + 1);
export const rad = F32(NR + 1);
const brd = F32(NR + 1);

for (let j = 0; j <= NR; j++) {
  const d = j * DL,
    r = j / NR,
    q = 0.24 + 0.36 * ss(60, 420, d) + 0.16 * ss(500, 900, d) + 0.1 * ss(1100, 1500, d);
  rad[j] = 0.5 * mix(113, 104 + 50 * ss(120, 900, d), ss(0, 320, d)) * (0.08 + 0.92 * ss(0, 0.42, 1 - r));
  brd[j] = Math.acos(1 - 2 * q);
}

export const hd = {
  x: 0,
  y: 0,
  z: 0,
  F: [1, 0, 0],
  U: [0, -1, 0],
  L: [0, 0, 1],
  k: 1,
  px: 1,
  side: 1,
  dir: 0,
};

/** The dragon's size at this moment, and the depth its head is sorted at. */
export let KW = 1,
  headKey = 0;
/** Its size where it is along the path. */
export const sizeAt = (s: number) => {
  KW = k0 * PM[clamp(s / step, 0, M - 1) | 0];
};

function blade(
  item: number,
  x: number,
  y: number,
  z: number,
  wx: number,
  wy: number,
  wz: number,
  d: number,
  hw: number,
  k: number,
) {
  // a pair of points across a fin or tail plume
  const zz = Math.min(z, f * 0.93),
    w = f / (f - zz),
    px = k * w,
    sx = ex + (x - ex) * w,
    sy = ey + (y - ey) * w,
    z1 = Math.min(z + wz * hw * k, f * 0.93),
    w1 = f / (f - z1);
  let dx = ex + (x + wx * hw * k - ex) * w1 - sx,
    dy = ey + (y + wy * hw * k - ey) * w1 - sy,
    l = H(dx, dy) || 1e-3;
  const e = (l + 1.2) / l,
    R = l / px;
  dx *= e;
  dy *= e;
  vtx(sx + dx, sy + dy, zz, R * e, d, R, 0, -1, 0, px);
  vtx(sx - dx, sy - dy, zz, -R * e, d, R, 0, -1, 0, px);
}

export function pose(s: number, t: number, c: number, live: number) {
  const at = clamp(s / step, 0, M - 1.001),
    hi_ = at | 0,
    k = k0 * PM[hi_],
    amp = PA[hi_] * live * k;
  KW = k;
  resetBatch();
  const mg = 1.2;
  for (let j = 0; j <= NR; j++) {
    const d = j * DL,
      q = clamp((s - d * k) / step, 0, M - 1.001),
      i = q | 0,
      e = q - i,
      n = i + 1;
    let ux = mix(UX[i], UX[n], e),
      uy = mix(UY[i], UY[n], e),
      uz = mix(UZ[i], UZ[n], e);
    const ax = (PX[n] - PX[i]) / step,
      ay = (PY[n] - PY[i]) / step,
      az = (PZ[n] - PZ[i]) / step,
      w = amp * (7 + 24 * ss(0, 1100, d)),
      a = Math.sin(t * 1.5 - d * 0.0052) * w,
      b = Math.cos(t * 1.5 - d * 0.0052 + 0.5) * w * 0.9;
    X[j] = mix(PX[i], PX[n], e) + ux * a + (ay * uz - az * uy) * b;
    Y[j] = mix(PY[i], PY[n], e) - c + uy * a + (az * ux - ax * uz) * b;
    Z[j] = Math.min(f * 0.93, mix(PZ[i], PZ[n], e) + uz * a + (ax * uy - ay * ux) * b);
    vx[j] = ux;
    vy[j] = uy;
    vz[j] = uz;
  }
  let last = 0,
    px0 = 0;
  const E = 1e-4;
  for (let j = 0; j <= NR; j++) {
    const a = Math.max(0, j - 1),
      b = Math.min(NR, j + 1);
    let x = X[a] - X[b],
      y = Y[a] - Y[b],
      z = Z[a] - Z[b],
      l = H(x, y, z) || 1;
    x /= l;
    y /= l;
    z /= l;
    let ux = vx[j],
      uy = vy[j],
      uz = vz[j],
      q = ux * x + uy * y + uz * z;
    ux -= q * x;
    uy -= q * y;
    uz -= q * z;
    l = H(ux, uy, uz) || 1;
    vx[j] = ux /= l;
    vy[j] = uy /= l;
    vz[j] = uz /= l;
    let gx = ex - X[j],
      gy = ey - Y[j],
      gz = f - Z[j];
    l = H(gx, gy, gz);
    gx /= l;
    gy /= l;
    gz /= l;
    let sx = y * gz - z * gy,
      sy = z * gx - x * gz,
      sz = x * gy - y * gx;
    l = H(sx, sy, sz) || E;
    sx /= l;
    sy /= l;
    sz /= l;
    const tan = clamp((x * gx + y * gy + z * gz) / Math.max(l, 0.05), -3, 3),
      nx = sy * z - sz * y,
      ny = sz * x - sx * z,
      nz = sx * y - sy * x;
    let rho = Math.atan2(ux * sx + uy * sy + uz * sz, ux * nx + uy * ny + uz * nz);
    if (j) {
      while (rho - last > PI) rho -= 2 * PI;
      while (last - rho > PI) rho += 2 * PI;
    }
    last = rho;
    const w = f / (f - Z[j]),
      px = k * w,
      R = rad[j],
      e = 1 + mg / (R * px),
      r = R * k * e,
      w1 = f / (f - Math.min(f * 0.95, Z[j] + sz * r)),
      w2 = f / (f - Math.min(f * 0.95, Z[j] - sz * r)),
      d = j * DL;
    vtx(ex + (X[j] + sx * r - ex) * w1, ey + (Y[j] + sy * r - ey) * w1, Z[j], e, d, R, rho, brd[j], tan, px);
    vtx(ex + (X[j] - sx * r - ex) * w2, ey + (Y[j] - sy * r - ey) * w2, Z[j], -e, d, R, rho, brd[j], tan, px);
    if (!j) {
      hd.x = X[0];
      hd.y = Y[0];
      hd.z = Z[0];
      px0 = px;
    }
  }
  // head
  const m = hi_,
    rx = look.x * 0.16,
    ry = look.y * 0.13;
  let ax = FX[m] + rx * 0.3,
    ay = FY[m] + ry,
    az = FZ[m] + Math.abs(rx) * 0.5,
    l = H(ax, ay, az) || 1;
  ax /= l;
  ay /= l;
  az /= l;
  let bx = HX[m],
    by = HY[m],
    bz = HZ[m],
    q = bx * ax + by * ay + bz * az;
  bx -= q * ax;
  by -= q * ay;
  bz -= q * az;
  l = H(bx, by, bz) || 1;
  bx /= l;
  by /= l;
  bz /= l;
  const lx = ay * bz - az * by,
    ly = az * bx - ax * bz,
    lz = ax * by - ay * bx,
    side = lx * (ex - hd.x) + ly * (ey - hd.y) + lz * (f - hd.z) > 0 ? 1 : -1;
  {
    const q = k * 1.12;
    hd.F = [ax * q, ay * q, az * q];
    hd.U = [bx * q, by * q, bz * q];
    hd.L = [lx * q * side, ly * q * side, lz * q * side];
    hd.px = px0 * 1.12;
  }
  hd.dir = az >= 0 ? 0 : 1;
  headKey = hd.z + 90 * k;
  for (let j = 0; j < NR; j++) {
    first[j] = j * 2;
    quads[j] = 1;
    const z = (Z[j] + Z[j + 1]) / 2;
    key[j] = j * DL < 170 ? Math.min(z, headKey - 1) : z;
  }
  // fins
  let it = NR;
  for (let i = 0; i < NF; i++, it++) {
    const d = 560 + i * 58,
      g = ((0.74 + 0.3 * Math.sin(i * 2.3)) * ss(0, 0.3, 1 - d / L0) + 0.2) * ss(560, 1300, d);
    first[it] = nv;
    if (d > L0 - 50 || g < 0.36) {
      quads[it] = 0;
      key[it] = -1e9;
      continue;
    }
    quads[it] = 5;
    const p = d / DL,
      j = p | 0,
      e = p - j,
      n = j + 1,
      h = 56 * g,
      w = 20 * g + 7,
      tl = (i % 2 ? 1 : -1) * 0.24,
      ux = mix(vx[j], vx[n], e),
      uy = mix(vy[j], vy[n], e),
      uz = mix(vz[j], vz[n], e),
      R = mix(rad[j], rad[n], e);
    let x = X[j] - X[n],
      y = Y[j] - Y[n],
      z = Z[j] - Z[n],
      l = H(x, y, z) || 1;
    x /= l;
    y /= l;
    z /= l;
    const c1 = Math.cos(tl),
      s1 = Math.sin(tl),
      dx = ux * c1 + (y * uz - z * uy) * s1,
      dy = uy * c1 + (z * ux - x * uz) * s1,
      dz = uz * c1 + (x * uy - y * ux) * s1,
      ox = mix(X[j], X[n], e),
      oy = mix(Y[j], Y[n], e),
      oz = mix(Z[j], Z[n], e);
    for (let b = 0; b < 6; b++) {
      const v = b / 5,
        up = (R * 0.86 + h * (1.12 * v - 0.12 * v * v)) * k,
        bk = -(46 * g * v * v) * k;
      blade(
        it,
        ox + dx * up + x * bk,
        oy + dy * up + y * bk,
        oz + dz * up + z * bk,
        x,
        y,
        z,
        v,
        w * (1 - v) ** 0.72 + 0.2,
        k,
      );
    }
    const face = (ux * (ex - ox) + uy * (ey - oy) + uz * (f - oz)) / f;
    key[it] = oz + (face > 0.3 ? 60 : -70) * k;
  }
  // tail
  {
    const j = NR;
    let x = X[j - 1] - X[j],
      y = Y[j - 1] - Y[j],
      z = Z[j - 1] - Z[j],
      l = H(x, y, z) || 1;
    x /= l;
    y /= l;
    z /= l;
    const ux = vx[j],
      uy = vy[j],
      uz = vz[j];
    for (let i = 0; i < NB; i++, it++) {
      const a = [-0.66, 0.62, -0.34, 0.3, 0][i],
        L = [104, 96, 142, 130, 176][i];
      first[it] = nv;
      quads[it] = 5;
      key[it] = Z[j] - (60 - i) * k;
      let ox = X[j] + x * 10 * k,
        oy = Y[j] + y * 10 * k,
        oz = Z[j] + z * 10 * k;
      for (let b = 0; b < 6; b++) {
        const v = b / 5,
          r = a * (0.75 + 0.5 * v) + Math.sin(t * 2.1 + i * 0.7 - v * 1.6) * 0.16 * v * live,
          c1 = Math.cos(r),
          s1 = Math.sin(r),
          dx = -x * c1 + ux * s1,
          dy = -y * c1 + uy * s1,
          dz = -z * c1 + uz * s1;
        if (b) {
          ox += ((dx * L) / 5) * k;
          oy += ((dy * L) / 5) * k;
          oz += ((dz * L) / 5) * k;
        }
        blade(
          it,
          ox,
          oy,
          oz,
          x * s1 + ux * c1,
          y * s1 + uy * c1,
          z * s1 + uz * c1,
          v * 0.9,
          16 * Math.sin(PI * Math.min(1, 0.16 + 0.84 * v)) ** 0.8 + 0.3,
          k,
        );
      }
    }
  }
}
