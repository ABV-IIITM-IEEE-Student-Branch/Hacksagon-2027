/** What a character can use. Distances are in screen pixels, sizes in drawing units times k. See src/engine/screens for how it is used. */

import { KW, rad, X, Y, Z } from './dragon';
import { DL, item, NR, nv, rewind, room, vert, VF, vtx, widen } from './draw/batch';
import { SH, SW } from './draw/programs';
import { RECT } from './draw/sheet';
import { NONE, pages, spots, words } from './lettering';
import { clamp, H, mix, ss } from './maths';
import { now } from './now';
import { secs, SECTIONS } from './page';
import { S } from './suns';
import { calm, cx, cy, dpr, ex, ey, f, fx, fy, tall, u, uc, uk, vh, vw } from './view';

const PT = {
  paper: [RECT.ridge[0] + 40, RECT.ridge[1] + 226],
  ink: [RECT.cape[0] + RECT.cape[2] / 2, RECT.cape[1] + 20],
  red: [RECT.seal0[0] + 12, RECT.seal0[1] + RECT.seal0[3] / 2],
};

export const seas: any[] = [];
export const prints: any[] = [];

const out = [0, 0, 0, 0];
const o6 = [0, 0, 0, 0, 0, 0];

const pen2 = { fade: 0, alpha: 1, rim: 0, acc: 0 };

export const G = {
  // what an actor can use. Distances are in screen pixels, sizes in drawing units times k
  /** How far this screen has been scrolled, in windows: 0 when its top reaches the top. */
  q: 0,
  /** The time in seconds, and since the last frame. Everything that moves by itself uses t. */
  t: 0,
  dt: 0,
  /** Where this screen's top is in the window, and how far the world has sunk while climbing. */
  oy: 0,
  up: 0,
  /** One drawing unit in pixels. Multiply every size by it and drawings fit any window. */
  u: 1,
  /** The window's width and height in pixels. */
  w: 1,
  h: 1,
  /** A phone held upright, and a square or upright window. */
  tall: false,
  slim: false,
  /** How lively things should be: 1, or 0 when the page sleeps or less motion was asked for. */
  live: 1,
  /** The number of this screen on its page, and its height in the picture. */
  i: 0,
  sh: 0,
  /** The pointer: where it is, how fast it moves, whether it is there, and when it last tapped. */
  hand: { x: -1e4, y: -1e4, vx: 0, vy: 0, on: 0, tap: undefined as number | undefined },
  clamp,
  mix,
  ss,
  sin: Math.sin,
  pen: pen2,
  /** Filled by body(): a slice of the dragon on the screen, with its radius. */
  ring: { x: 0, y: 0, z: 0, r: 0, w: 1 },
  /** Anything a screen wants to remember between frames. Emptied when another page opens. */
  state: {} as Record<string, any>,
  /** A fixed depth for sorting, for drawings that lie on one sheet. Set it back to null afterwards. */
  key: null as number | null,
  /** From a place on a 1440 x 900 layout to pixels, stretched to the window. */
  X: (x: number) => cx + (x - 720) * fx * (tall ? 0.88 : 1),
  Y: (y: number) => G.oy + cy + (y - 450) * fy,
  /** The same without stretching, measured from the middle, so circles stay circles. */
  C: (x: number) => cx + (x - 720) * uc,
  D: (y: number) => G.oy + cy + (y - 450) * uc,
  /** The same at the castle's scale. */
  K: (x: number) => cx + (x - 720) * uk,
  /** How the next drawings look: fade towards the ground 0 to 1, opacity, a paper edge round them, red parts turned to paper. Without arguments: plain. */
  style(fade = 0, alpha = 1, rim = 0, acc = 0) {
    pen2.fade = fade;
    pen2.alpha = alpha;
    pen2.rim = rim;
    pen2.acc = acc;
    return G;
  },
  /** Stamps a drawing from the sheet with its anchor (ax, ay: 0 to 1) at x, y. z: depth, 0 is the lettering. k: size. flip: -1 mirrors it. */
  put(name: string, x: number, y: number, z: number, k: number, rot = 0, flip = 1, ax = 0.5, ay = 0.5) {
    const r = RECT[name],
      q = k / r[8],
      l = (r[4] - r[6] * ax) * q,
      t = (r[5] - r[7] * ay) * q,
      w = r[2] * q,
      h = r[3] * q,
      m = Math.max(Math.abs(l), Math.abs(l + w), Math.abs(t), Math.abs(t + h)) * 1.42;
    if (x < -m || x > vw + m || y < -m || y > vh + m || pen2.alpha <= 0.004 || !room(4)) return;
    const c = Math.cos(rot),
      s = Math.sin(rot),
      sh = clamp(0.5 / (q * dpr), 0.1, 0.5),
      code = pen2.acc + (pen2.rim ? 2 : 0),
      at = nv;
    for (let i = 0; i < 4; i++) {
      const px = (i & 1 ? l + w : l) * flip,
        py = i & 2 ? t + h : t;
      vtx(
        x + px * c - py * s,
        y + px * s + py * c,
        z,
        (r[0] + (i & 1 ? r[2] : 0)) / SW,
        (r[1] + (i & 2 ? r[3] : 0)) / SH,
        pen2.fade,
        pen2.alpha,
        -2,
        code,
        sh,
      );
    }
    item(z, 1, at);
  },
  /** Part of a drawing in a plain box, from height share v0 to v1, fading from one strength to another. */
  part(
    name: string,
    x: number,
    y: number,
    w: number,
    h: number,
    v0: number,
    v1: number,
    a0: number,
    a1: number,
    z: number,
  ) {
    if (!room(4) || x > vw || x + w < 0 || y > vh || y + h < 0) return;
    const r = RECT[name],
      at = nv,
      sh = clamp((0.5 * r[2]) / (w * dpr), 0.1, 0.5);
    for (let i = 0; i < 4; i++)
      vtx(
        x + (i & 1 ? w : 0),
        y + (i & 2 ? h : 0),
        z,
        (r[0] + (i & 1 ? r[2] : 0)) / SW,
        (r[1] + r[3] * (i & 2 ? v1 : v0)) / SH,
        pen2.fade,
        pen2.alpha * (i & 2 ? a1 : a0),
        -2,
        pen2.acc,
        sh,
      );
    item(z, 1, at);
  },
  /** A drawing bent along a curve, like a fish. fn(i, out) puts the middle of slice i of n into out, left to right. */
  bend(name: string, n: number, fn, z: number, k: number, flipV = 1) {
    if (!room(n * 2 + 2)) return;
    const r = RECT[name],
      q = k / r[8],
      hh = ((r[3] * q) / 2) * flipV,
      sh = clamp(0.5 / (q * dpr), 0.1, 0.5),
      code = pen2.acc + (pen2.rim ? 2 : 0),
      at = nv;
    let ax, ay, bx, by;
    fn(0, out);
    ax = out[0];
    ay = out[1];
    for (let i = 0; i <= n; i++) {
      fn(Math.min(n, i + 1), out);
      bx = out[0];
      by = out[1];
      fn(i, out);
      const mx = out[0],
        my = out[1];
      let dx = bx - ax,
        dy = by - ay;
      const l = H(dx, dy) || 1;
      dx /= l;
      dy /= l;
      const uu = (r[0] + (r[2] * i) / n) / SW;
      vtx(mx + dy * hh, my - dx * hh, z, uu, r[1] / SH, pen2.fade, pen2.alpha, -2, code, sh);
      vtx(mx - dy * hh, my + dx * hh, z, uu, (r[1] + r[3]) / SH, pen2.fade, pen2.alpha, -2, code, sh);
      ax = mx;
      ay = my;
    }
    item(z, n, at);
  },
  /** Flat colour, 'ink', 'red' or 'paper': a cloth, a board. fn(i, out) puts the left and right edge of slice i of n into out. */
  cloth(col: string, n: number, fn, z: number) {
    if (!room(n * 2 + 2)) return;
    const p = PT[col],
      at = nv;
    for (let i = 0; i <= n; i++) {
      fn(i, out);
      vtx(out[0], out[1], z, p[0] / SW, p[1] / SH, pen2.fade, pen2.alpha, -2, 0, 0.5);
      vtx(out[2], out[3], z, p[0] / SW, p[1] / SH, pen2.fade, pen2.alpha, -2, 0, 0.5);
    }
    item(z, n, at);
  },
  /** A strip of a drawing on a surface in space, like a roof. fn(i, o) puts the upper and lower edge of slice i into o: x, y, z, x, y, z. Surfaces that face away are left out. */
  strip3(name: string, n: number, fn, bias = 0, u0 = 0, u1 = 1, v0 = 0, v1 = 1) {
    if (!room(n * 2 + 2)) return;
    const solid = PT[name],
      r = RECT[name],
      at = nv,
      flat = G.key !== null,
      zk = (G.key ?? 0) + bias;
    let zl = 1e9,
      zh = -1e9,
      area = 0,
      zs = 0,
      ax = 0,
      ay = 0,
      bx = 0,
      by = 0,
      fx0 = 0,
      fy0 = 0,
      lo = 1e9,
      hi = -1e9,
      le = 1e9,
      ri = -1e9;
    for (let i = 0; i <= n; i++) {
      fn(i, o6);
      const za = Math.min(o6[2], f * 0.93),
        zb = Math.min(o6[5], f * 0.93),
        wa = f / (f - za),
        wb = f / (f - zb),
        x0 = ex + (o6[0] - ex) * wa,
        y0 = ey + (o6[1] - ey) * wa,
        x1 = ex + (o6[3] - ex) * wb,
        y1 = ey + (o6[4] - ey) * wb,
        uu = solid ? solid[0] / SW : (r[0] + 0.7 + (r[2] - 1.4) * (u0 + ((u1 - u0) * i) / n)) / SW;
      if (i) area += ax * y0 - x0 * ay + (x0 * y1 - x1 * y0) + (x1 * by - bx * y1) + (bx * ay - ax * by);
      else {
        fx0 = x0;
        fy0 = y0;
      }
      ax = x0;
      ay = y0;
      bx = x1;
      by = y1;
      zs += za + zb;
      zl = Math.min(zl, za, zb);
      zh = Math.max(zh, za, zb);
      lo = Math.min(lo, y0, y1);
      hi = Math.max(hi, y0, y1);
      le = Math.min(le, x0, x1);
      ri = Math.max(ri, x0, x1);
      vtx(
        x0,
        y0,
        flat ? zk : za,
        uu,
        solid ? solid[1] / SH : (r[1] + 0.7 + (r[3] - 1.4) * v0) / SH,
        pen2.fade,
        pen2.alpha,
        -2,
        pen2.acc,
        0.5,
      );
      vtx(
        x1,
        y1,
        flat ? zk : zb,
        uu,
        solid ? solid[1] / SH : (r[1] + 0.7 + (r[3] - 1.4) * v1) / SH,
        pen2.fade,
        pen2.alpha,
        -2,
        pen2.acc,
        0.5,
      );
    }
    if (area <= 0 || hi < 0 || lo > vh || ri < 0 || le > vw) {
      rewind(at);
      return;
    }
    if (!solid) {
      const sh = clamp((0.5 * r[2] * (u1 - u0)) / Math.max(1, H(ax - fx0, ay - fy0)) / dpr, 0.1, 0.5);
      for (let i = at; i < nv; i++) vert[i * VF + 9] = sh;
    }
    if (flat) item(zk, n, at);
    else {
      const m = zs / (2 * n + 2) + bias;
      widen(Math.max(zh - m, m - zl));
      item(m, n, at);
    }
  },
  /** An inked edge along a line in space, w pixels wide. */
  edge3(n: number, fn, w: number, bias = 0, name = 'tLine') {
    let zs = 0;
    for (let i = 0; i <= n; i++) {
      fn(i, o6);
      zs += o6[2];
    }
    G.bend(
      name,
      n,
      (i, o: number[]) => {
        fn(i, o6);
        const s = f / (f - Math.min(o6[2], f * 0.93));
        o[0] = ex + (o6[0] - ex) * s;
        o[1] = ey + (o6[1] - ey) * s;
      },
      zs / (n + 1) + bias,
      w / 14,
    );
  },
  /** Where a point in space lands in the window: x, y and how much bigger things are there. */
  spot(x: number, y: number, z: number) {
    const s = f / (f - Math.min(z, f * 0.93));
    out[0] = ex + (x - ex) * s;
    out[1] = ey + (y - ey) * s;
    out[2] = s;
    return out;
  },
  /** A rope from one place to another, w pixels thick, hanging through by sag. */
  rope(col: string, x0: number, y0: number, x1: number, y1: number, w: number, z: number, sag = 0) {
    const n = sag ? 8 : 1;
    let dx = y0 - y1,
      dy = x1 - x0;
    const l = H(dx, dy) || 1;
    dx *= w / 2 / l;
    dy *= w / 2 / l;
    G.cloth(
      col,
      n,
      (i: number, o: any[]) => {
        const t = i / n,
          s = sag * 4 * t * (1 - t),
          x = x0 + (x1 - x0) * t,
          y = y0 + (y1 - y0) * t + s;
        o[0] = x - dx;
        o[1] = y - dy;
        o[2] = x + dx;
        o[3] = y + dy;
      },
      z,
    );
  },
  /** A plain box in 'ink', 'red' or 'paper'. */
  box(col: string, x: number, y: number, w: number, h: number, z: number) {
    G.cloth(
      col,
      1,
      (i: number, o: any[]) => {
        o[0] = x;
        o[1] = y + h * i;
        o[2] = x + w;
        o[3] = y + h * i;
      },
      z,
    );
  },
  /** A sea from height y down, with waves of radius R. drift moves it sideways. */
  sea(
    y: number,
    R: number,
    z: number,
    o: { last?: number; drift?: number; ink?: number; alpha?: number; h?: number } = {},
  ) {
    seas.push({
      y,
      R,
      z,
      end: o.last ? vh * 1.1 : G.oy + G.sh,
      d: o.drift || 0,
      a: o.ink === undefined ? 1 : o.ink,
      al: o.alpha === undefined ? 1 : o.alpha,
      h: o.h,
    });
  },
  /** Photograph i of the page on the four corners p. hot: 0 a three-colour print, 1 the real picture. */
  photo(i: number, p: number[], z: number, hot) {
    prints.push({ i, p: [...p], z, hot });
  },
  /** The dragon's body, d drawing units behind its head: where it is in the window, its depth and its radius. For things that hang from it. */
  body(d: number) {
    const q = clamp(d / DL, 0, NR - 0.001),
      j = q | 0,
      e = q - j,
      r = G.ring,
      z = mix(Z[j], Z[j + 1], e),
      w = f / (f - z);
    r.x = ex + (mix(X[j], X[j + 1], e) - ex) * w;
    r.y = ey + (mix(Y[j], Y[j + 1], e) - ey) * w;
    r.z = z;
    r.r = rad[j] * KW * w;
    r.w = w;
    return r;
  },
  /** A rod with red ends, for anything that hangs. */
  bar(x0: number, x1: number, y: number, z: number, k = u) {
    G.box('ink', x0, y - 9 * k, x1 - x0, 18 * k, z);
    G.box('paper', x0, y - 4 * k, x1 - x0, 2.2 * k, z + 0.1);
    for (const x of [x0, x1]) {
      G.box('ink', x - 12 * k, y - 17 * k, 24 * k, 34 * k, z + 0.2);
      G.box('red', x - 8.5 * k, y - 13.5 * k, 17 * k, 27 * k, z + 0.3);
    }
  },
  /** The places on this screen marked with data-box. */
  boxes: (name: string) => spots.get(G.i + name) || NONE,
  /** The number of a screen on this page, or -1. */
  find: (id: string) => SECTIONS.findIndex((s) => s.id === id),
  data: () => secs[G.i].el.dataset,
  photos: () => now.photos,
  /** A line of text by its data-id. */
  word: (id: string) => words.find((t) => t.id === id),
  oyCam: () => now.camera,
  /** Every line of a screen. */
  words: (sec: number) => pages[sec + 1].list,
  ground: () => S.g,
  sun: () => S,
};

export type Stage = typeof G;

/** Reading text sits on hanging paper. The paper is cloth in the same space as the dragon, the text on it is ordinary page text. */
export function unroll(p, c: number, dt: number) {
  const y = p.y - c,
    want = y < vh * 0.9 && !p.el.classList.contains('off') ? 1 : 0;
  p.o = calm ? want : p.o + (want - p.o) * Math.min(1, dt * (want ? 5.5 : 14));
  if (Math.abs(want - p.o) < 0.004) p.o = want;
  const read = p.o > 0.8;
  if (read !== p.read) {
    p.read = read;
    p.el.classList.toggle('read', read);
  }
  if (p.o < 0.01 || y > vh + 80 || y + p.h < -80) return;
  const z = p.z,
    L = p.h * p.o,
    m = 4.5 * u,
    sw = (i: number) => Math.sin(now.clock * 1.1 + p.y * 0.01 + i * 0.5) * 2.2 * u * (i / 8) * now.live,
    face = (col: string, m: number, z: number) =>
      G.cloth(
        col,
        8,
        (i: number, o: number[]) => {
          const s = sw(i);
          o[0] = p.x - m + s;
          o[2] = p.x + p.w + m + s;
          o[1] = o[3] = y - m + ((L + 2 * m) * i) / 8;
        },
        z * u,
      );
  G.style();
  face('ink', m, z);
  face('paper', 0, z + 0.5);
  G.bar(p.x - 16 * u, p.x + p.w + 16 * u, y, (z + 1) * u);
  G.bar(p.x - 16 * u + sw(8), p.x + p.w + 16 * u + sw(8), y + L, (z + 1) * u);
}
