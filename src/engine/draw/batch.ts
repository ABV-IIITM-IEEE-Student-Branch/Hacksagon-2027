/** One long list of flat shapes, sorted by depth and sent to the graphics chip once per frame. The dragon's body, its fins and every character are in it. */

import { F32 } from '../maths';
import { gl, weak } from '../view';

/** The dragon's length in drawing units. */
export const L0 = 4030;

/** Slices of body, length of one, fins, tail plumes, and room for the characters. */
export const NR = weak ? 120 : 176,
  DL = L0 / NR,
  NF = 58,
  NB = 5,
  ND = NR + NF + NB,
  NS = 1000,
  NI = ND + NS,
  VF = 10,
  NV = (NR + 1) * 2 + NF * 12 + NB * 12 + 9000,
  vert = new Float32Array(NV * VF),
  idx = new Uint16Array((NR + NF * 5 + NB * 5) * 6 + 4500 * 6);

export let vb: WebGLBuffer,
  ib: WebGLBuffer,
  quad: WebGLBuffer,
  quadI: WebGLBuffer,
  hv: WebGLBuffer,
  pb: WebGLBuffer,
  hi: WebGLBuffer[];

/** A flat net of triangles, nx by ny. put(x, y) says where each knot goes. */
export const grid = (
  nx: number,
  ny: number,
  put: (x: number, y: number) => number[],
  flip?: number,
): [Float32Array<ArrayBuffer>, Uint16Array<ArrayBuffer>] => {
  const a: number[] = [],
    t: number[] = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) a.push(...put(i / nx, j / ny));
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const q = (flip ? nx - 1 - i : i) * (ny + 1) + j;
      t.push(q, q + 1, q + ny + 1, q + 1, q + ny + 2, q + ny + 1);
    }
  return [new Float32Array(a), new Uint16Array(t)];
};

export const QN = 24 * 6 * 6;

export function makeBuffers() {
  [vb, ib, quad, quadI, hv, pb] = Array.from({ length: 6 }, () => gl.createBuffer()!);
  hi = [gl.createBuffer()!, gl.createBuffer()!];
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, vert.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx.byteLength, gl.DYNAMIC_DRAW);
  const [a, t] = grid(24, 6, (x, y) => [x, y]);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadI);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.DEPTH_TEST);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
}

/** Puts a picture on the graphics chip, or makes an empty one of w by h. */
export const texture = (src: TexImageSource | null, mip: boolean, w = 0, h = 0) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  src
    ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src)
    : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
  for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  return t;
};

/** Depth of every shape, the order they are drawn in, and which points each one uses. */
export const key = F32(NI);
const ordD = new Uint16Array(ND);
const ordS = new Uint16Array(NS);
const ord = new Uint16Array(NI);
export const first = new Uint16Array(NI);
export const quads = new Uint8Array(NI);
export const cum = new Uint16Array(NI + 1);

for (let i = 0; i < ND; i++) ordD[i] = i;

/** Points, shapes and characters in this frame, and how deep the deepest shape is. */
export let nv = 0,
  ni = 0,
  ns = 0,
  reach = 0;
export const resetBatch = () => {
  nv = ns = reach = 0;
};
/** Takes back the points added since there were n of them. */
export const rewind = (n: number) => {
  nv = n;
};
export const widen = (depth: number) => {
  reach = Math.max(reach, depth);
};

export const vtx = (
  x: number,
  y: number,
  z: number,
  across: number,
  d: number,
  R: number,
  rho: number,
  V: number,
  tan: number,
  px: number,
) => {
  const o = nv++ * VF;
  vert[o] = x;
  vert[o + 1] = y;
  vert[o + 2] = across;
  vert[o + 3] = z;
  vert[o + 4] = d;
  vert[o + 5] = R;
  vert[o + 6] = rho;
  vert[o + 7] = V;
  vert[o + 8] = tan;
  vert[o + 9] = px;
};

/** Is there room for n more points? */
export const room = (n: number) => ns < NS && nv + n < NV;
/** Adds a shape of n quads that starts at point `at`, at depth z. */
export const item = (z: number, n: number, at: number) => {
  const i = ND + ns;
  ordS[ns++] = i;
  key[i] = z;
  first[i] = at;
  quads[i] = n;
};

const BINS = 1024,
  bins = new Uint16Array(BINS + 2);

/** Merges the dragon and the characters by depth and sends them to the graphics chip once. */
export function gather() {
  for (let i = 1; i < ND; i++) {
    const o = ordD[i],
      v = key[o];
    let j = i - 1;
    while (j >= 0 && key[ordD[j]] > v) {
      ordD[j + 1] = ordD[j];
      j--;
    }
    ordD[j + 1] = o;
  }
  if (ns > 48) {
    let lo = 1e9,
      hi = -1e9;
    for (let i = ND; i < ND + ns; i++) {
      const v = key[i];
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    const q = (BINS - 1) / Math.max(1e-6, hi - lo);
    bins.fill(0);
    for (let i = 0; i < ns; i++) bins[(((key[ND + i] - lo) * q) | 0) + 1]++;
    for (let i = 0; i < BINS; i++) bins[i + 1] += bins[i];
    for (let i = 0; i < ns; i++) ordS[bins[((key[ND + i] - lo) * q) | 0]++] = ND + i;
  }
  for (let i = 1; i < ns; i++) {
    const o = ordS[i],
      v = key[o];
    let j = i - 1;
    while (j >= 0 && key[ordS[j]] > v) {
      ordS[j + 1] = ordS[j];
      j--;
    }
    ordS[j + 1] = o;
  }
  let a = 0,
    b = 0,
    c1 = 0;
  ni = ND + ns;
  for (let i = 0; i < ni; i++) {
    const o = b >= ns || (a < ND && key[ordD[a]] <= key[ordS[b]]) ? ordD[a++] : ordS[b++];
    ord[i] = o;
    cum[i] = c1;
    for (let q = 0, v = first[o]; q < quads[o]; q++, v += 2) {
      idx[c1++] = v;
      idx[c1++] = v + 1;
      idx[c1++] = v + 2;
      idx[c1++] = v + 1;
      idx[c1++] = v + 3;
      idx[c1++] = v + 2;
    }
  }
  cum[ni] = c1;
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, vert.subarray(0, nv * VF));
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, idx.subarray(0, c1));
}

/** The first shape at depth z or nearer. */
export const at2 = (z: number) => {
  let a = 0,
    b = ni;
  while (a < b) {
    const c = (a + b) >> 1;
    key[ord[c]] < z ? (a = c + 1) : (b = c);
  }
  return a;
};
