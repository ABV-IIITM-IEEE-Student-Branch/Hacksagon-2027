/** The dragon, every frame: its body bent along the path, fins, tail and head. */

import { DL, first, grid, hi, hv, key, L0, NB, NF, NR, nv, quads, resetBatch, vtx } from './draw/batch';
import { clamp, F32, H, mix, PI, ss } from './maths';
import { look } from './now';
import { dpr, ex, ey, f, gl, k0, vh, vw } from './view';
import { FX, FY, FZ, HX, HY, HZ, M, PA, PM, PX, PY, PZ, step, UX, UY, UZ } from './path';

/** The head is the team's drawing on a net of points that bulges like a relief. Made once, when the page starts. */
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

/** How many points the head's net uses. */
export let HN = 0;

/** Every slice of the body in this frame: where it is, which way its spine points, its radius, and where its belly starts. */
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

/** The head: where it is, its three directions times its size (forward, up, sideways), pixels per unit, which half of its net comes first, and the middle of its depth and how far it reaches from there. */
export const hd = {
  x: 0,
  y: 0,
  z: 0,
  F: new Float32Array([1, 0, 0]),
  U: new Float32Array([0, -1, 0]),
  L: new Float32Array([0, 0, 1]),
  px: 1,
  dir: 0,
  mid: 0,
  deep: 0,
};

/** The dragon's size at this moment, and the depth its head is sorted at. */
export let KW = 1,
  headKey = 0;
/** Its size where it is along the path. */
export const sizeAt = (s: number) => {
  KW = k0 * PM[clamp(s / step, 0, M - 1) | 0];
};

/* Every frame works in five steps: the body is placed on the path, gets its skin, then the head, the fins and the tail.
   They hand numbers to each other in lists of fixed size. Passing them to large functions would make the browser pack each
   number into an object and throw it away again, thousands of times a second. */

/** A pair of points across a fin or a tail plume: where they are, which way the blade is wide, how far along it, half its width. */
const spot = new Float64Array(8);
function blade(k: number) {
  const x = spot[0],
    y = spot[1],
    z = spot[2],
    d = spot[6],
    hw = spot[7] * k,
    zz = Math.min(z, f * 0.93),
    w = f / (f - zz),
    px = k * w,
    sx = ex + (x - ex) * w,
    sy = ey + (y - ey) * w,
    w1 = f / (f - Math.min(z + spot[5] * hw, f * 0.93));
  let dx = ex + (x + spot[3] * hw - ex) * w1 - sx,
    dy = ey + (y + spot[4] * hw - ey) * w1 - sy;
  const l = Math.sqrt(dx * dx + dy * dy) || 1e-3,
    e = (l + 1.2) / l,
    R = l / px,
    sharp = px * dpr;
  dx *= e;
  dy *= e;
  vtx(sx + dx, sy + dy, zz, R * e, d, R, 0, -1, 0, sharp);
  vtx(sx - dx, sy - dy, zz, -R * e, d, R, 0, -1, 0, sharp);
}

/** Puts every slice of the body on the path, s being how far along it the head is. The body waves a little on the way. */
function place(s: number, t: number, c: number, k: number, amp: number) {
  for (let j = 0; j <= NR; j++) {
    const d = j * DL,
      q = clamp((s - d * k) / step, 0, M - 1.001),
      i = q | 0,
      e = q - i,
      n = i + 1,
      ux = UX[i] + (UX[n] - UX[i]) * e,
      uy = UY[i] + (UY[n] - UY[i]) * e,
      uz = UZ[i] + (UZ[n] - UZ[i]) * e,
      ax = (PX[n] - PX[i]) / step,
      ay = (PY[n] - PY[i]) / step,
      az = (PZ[n] - PZ[i]) / step,
      w = amp * (7 + 24 * ss(0, 1100, d)),
      a = Math.sin(t * 1.5 - d * 0.0052) * w,
      b = Math.cos(t * 1.5 - d * 0.0052 + 0.5) * w * 0.9;
    X[j] = PX[i] + (PX[n] - PX[i]) * e + ux * a + (ay * uz - az * uy) * b;
    Y[j] = PY[i] + (PY[n] - PY[i]) * e - c + uy * a + (az * ux - ax * uz) * b;
    Z[j] = Math.min(f * 0.93, PZ[i] + (PZ[n] - PZ[i]) * e + uz * a + (ax * uy - ay * ux) * b);
    vx[j] = ux;
    vy[j] = uy;
    vz[j] = uz;
  }
}

/** The body is a ribbon that always faces you. The shader rounds it into a tube and inks the scales, so it needs two points per slice. */
function skin(k: number) {
  let last = 0;
  for (let j = 0; j <= NR; j++) {
    const a = Math.max(0, j - 1),
      b = Math.min(NR, j + 1);
    // along the body
    let x = X[a] - X[b],
      y = Y[a] - Y[b],
      z = Z[a] - Z[b],
      l = Math.sqrt(x * x + y * y + z * z) || 1;
    x /= l;
    y /= l;
    z /= l;
    // towards its spine
    let ux = vx[j],
      uy = vy[j],
      uz = vz[j];
    const q = ux * x + uy * y + uz * z;
    ux -= q * x;
    uy -= q * y;
    uz -= q * z;
    l = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
    vx[j] = ux /= l;
    vy[j] = uy /= l;
    vz[j] = uz /= l;
    // towards the eye
    let gx = ex - X[j],
      gy = ey - Y[j],
      gz = f - Z[j];
    l = Math.sqrt(gx * gx + gy * gy + gz * gz);
    gx /= l;
    gy /= l;
    gz /= l;
    // across the ribbon
    let sx = y * gz - z * gy,
      sy = z * gx - x * gz,
      sz = x * gy - y * gx;
    l = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1e-4;
    sx /= l;
    sy /= l;
    sz /= l;
    const lean = (x * gx + y * gy + z * gz) / Math.max(l, 0.05),
      tan = lean < -3 ? -3 : lean > 3 ? 3 : lean,
      nx = sy * z - sz * y,
      ny = sz * x - sx * z,
      nz = sx * y - sy * x;
    // how far the spine has turned away from you, without jumps
    let rho = Math.atan2(ux * sx + uy * sy + uz * sz, ux * nx + uy * ny + uz * nz);
    if (j) {
      while (rho - last > PI) rho -= 2 * PI;
      while (last - rho > PI) rho += 2 * PI;
    }
    last = rho;
    const px = (k * f) / (f - Z[j]),
      R = rad[j],
      e = 1 + 1.2 / (R * px),
      r = R * k * e,
      w1 = f / (f - Math.min(f * 0.95, Z[j] + sz * r)),
      w2 = f / (f - Math.min(f * 0.95, Z[j] - sz * r)),
      d = j * DL,
      sharp = px * dpr;
    vtx(
      ex + (X[j] + sx * r - ex) * w1,
      ey + (Y[j] + sy * r - ey) * w1,
      Z[j],
      e,
      d,
      R,
      rho,
      brd[j],
      tan,
      sharp,
    );
    vtx(
      ex + (X[j] - sx * r - ex) * w2,
      ey + (Y[j] - sy * r - ey) * w2,
      Z[j],
      -e,
      d,
      R,
      rho,
      brd[j],
      tan,
      sharp,
    );
  }
}

/** Where the head is, which way it looks and which way is up for it. It follows the pointer a little. */
function turnHead(m: number, k: number) {
  hd.x = X[0];
  hd.y = Y[0];
  hd.z = Z[0];
  hd.px = ((k * f) / (f - Z[0])) * 1.12;
  const rx = look.x * 0.16,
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
    bz = HZ[m];
  const q = bx * ax + by * ay + bz * az;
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
    n = k * 1.12,
    side = lx * (ex - hd.x) + ly * (ey - hd.y) + lz * (f - hd.z) > 0 ? n : -n;
  hd.F[0] = ax * n;
  hd.F[1] = ay * n;
  hd.F[2] = az * n;
  hd.U[0] = bx * n;
  hd.U[1] = by * n;
  hd.U[2] = bz * n;
  hd.L[0] = lx * side;
  hd.L[1] = ly * side;
  hd.L[2] = lz * side;
  hd.dir = az >= 0 ? 0 : 1;
  // its net goes from -200 to 340 along it, 256 up and down and 80 to its sides, with the jaw open and the mane moving
  hd.mid = hd.z + 70 * hd.F[2];
  hd.deep = 270 * Math.abs(hd.F[2]) + 256 * Math.abs(hd.U[2]) + 80 * Math.abs(hd.L[2]);
  // outside the window it need not be drawn at all
  const w = f / (f - hd.mid + hd.deep),
    x = hd.x - ex,
    y = hd.y - ey,
    r = 440 * n;
  if (ex + (x + r) * w < 0 || ex + (x - r) * w > vw || ey + (y + r) * w < 0 || ey + (y - r) * w > vh)
    hd.deep = -1e9;
  headKey = hd.z + 90 * k;
}

/** The fins along its spine. `it` is the first shape they may use. */
function fins(it: number, k: number) {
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
      ux = vx[j] + (vx[n] - vx[j]) * e,
      uy = vy[j] + (vy[n] - vy[j]) * e,
      uz = vz[j] + (vz[n] - vz[j]) * e,
      R = rad[j] + (rad[n] - rad[j]) * e;
    let x = X[j] - X[n],
      y = Y[j] - Y[n],
      z = Z[j] - Z[n];
    const l = Math.sqrt(x * x + y * y + z * z) || 1;
    x /= l;
    y /= l;
    z /= l;
    const c1 = Math.cos(tl),
      s1 = Math.sin(tl),
      dx = ux * c1 + (y * uz - z * uy) * s1,
      dy = uy * c1 + (z * ux - x * uz) * s1,
      dz = uz * c1 + (x * uy - y * ux) * s1,
      ox = X[j] + (X[n] - X[j]) * e,
      oy = Y[j] + (Y[n] - Y[j]) * e,
      oz = Z[j] + (Z[n] - Z[j]) * e;
    spot[3] = x;
    spot[4] = y;
    spot[5] = z;
    for (let b = 0; b < 6; b++) {
      const v = b / 5,
        up = (R * 0.86 + h * (1.12 * v - 0.12 * v * v)) * k,
        bk = -(46 * g * v * v) * k;
      spot[0] = ox + dx * up + x * bk;
      spot[1] = oy + dy * up + y * bk;
      spot[2] = oz + dz * up + z * bk;
      spot[6] = v;
      spot[7] = w * (1 - v) ** 0.72 + 0.2;
      blade(k);
    }
    const face = (ux * (ex - ox) + uy * (ey - oy) + uz * (f - oz)) / f;
    key[it] = oz + (face > 0.3 ? 60 : -70) * k;
  }
}

const PLUME_ANGLE = [-0.66, 0.62, -0.34, 0.3, 0],
  PLUME_LENGTH = [104, 96, 142, 130, 176];

/** The plumes at the end of its tail. */
function tail(it: number, t: number, k: number, live: number) {
  const j = NR,
    ux = vx[j],
    uy = vy[j],
    uz = vz[j];
  let x = X[j - 1] - X[j],
    y = Y[j - 1] - Y[j],
    z = Z[j - 1] - Z[j];
  const l = Math.sqrt(x * x + y * y + z * z) || 1;
  x /= l;
  y /= l;
  z /= l;
  for (let i = 0; i < NB; i++, it++) {
    const a = PLUME_ANGLE[i],
      L = (PLUME_LENGTH[i] / 5) * k;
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
        s1 = Math.sin(r);
      if (b) {
        ox += (-x * c1 + ux * s1) * L;
        oy += (-y * c1 + uy * s1) * L;
        oz += (-z * c1 + uz * s1) * L;
      }
      spot[0] = ox;
      spot[1] = oy;
      spot[2] = oz;
      spot[3] = x * s1 + ux * c1;
      spot[4] = y * s1 + uy * c1;
      spot[5] = z * s1 + uz * c1;
      spot[6] = v * 0.9;
      spot[7] = 16 * Math.sin(PI * Math.min(1, 0.16 + 0.84 * v)) ** 0.8 + 0.3;
      blade(k);
    }
  }
}

/** The whole dragon for this frame. s: how far along the path its head is. t: the time. c: where the camera is. */
export function pose(s: number, t: number, c: number, live: number) {
  const here = clamp(s / step, 0, M - 1.001) | 0,
    k = k0 * PM[here];
  KW = k;
  resetBatch();
  place(s, t, c, k, PA[here] * live * k);
  skin(k);
  turnHead(here, k);
  for (let j = 0; j < NR; j++) {
    first[j] = j * 2;
    quads[j] = 1;
    const z = (Z[j] + Z[j + 1]) / 2;
    key[j] = j * DL < 170 ? Math.min(z, headKey - 1) : z; // the neck stays under the head
  }
  fins(NR, k);
  tail(NR + NF, t, k, live);
}
