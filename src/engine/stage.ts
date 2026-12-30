/** What a character can use. Distances are in screen pixels, sizes in drawing units times k. See src/engine/screens for how it is used. */

import { KW, rad, X, Y, Z } from './dragon';
import { DL, item, NR, nv, rewind, room, vert, VF, vtx, widen } from './draw/batch';
import { SH, SW } from './draw/programs';
import { RECT } from './draw/sheet';
import { LIE, NONE, pages, spots, words } from './lettering';
import { clamp, F32, H, mix, ss } from './maths';
import { now } from './now';
import { secs, SECTIONS } from './page';
import { S } from './suns';
import type { Model } from './types';
import { calm, cx, cy, dpr, ex, ey, f, fx, fy, tall, u, uc, uk, vh, vw } from './view';

const PT = {
  paper: [RECT.ridge[0] + 40, RECT.ridge[1] + 226],
  ink: [RECT.cape[0] + RECT.cape[2] / 2, RECT.cape[1] + 20],
  red: [RECT.seal0[0] + 12, RECT.seal0[1] + RECT.seal0[3] / 2],
};

export const seas: any[] = [];
/** The photographs of this frame, two triangles each. Every corner has its place in the window, its place on the sheet, and how much it is a photograph. */
export const prints = { n: 0, z: 0, at: F32(60 * 30) };

const out = [0, 0, 0, 0];
const o6 = [0, 0, 0, 0, 0, 0];

/** How many slices a surface or a bent drawing may have. */
const SLICES = 96;
/** A surface before it is drawn: x, y, z of the upper and the lower edge of every slice. */
const edges = new Float64Array(6 * (SLICES + 1));
/** A line before it is drawn: x, y of every point in the window. */
const line = new Float64Array(2 * (SLICES + 1));
/** How much each side of a model looks at you. */
const faces = new Float64Array(4);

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
    for (let i = 0; i <= n; i++) {
      fn(i, out);
      line[i * 2] = out[0];
      line[i * 2 + 1] = out[1];
    }
    ribbon(RECT[name], n, z, k, flipV);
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
  /** A strip of a drawing on a surface that moves in space, like the page of a book. fn(i, o) puts the upper and lower edge of slice i into o: x, y, z, x, y, z. Surfaces that face away are left out. For things that keep their shape use model(), which costs far less. */
  strip3(name: string, n: number, fn, bias = 0, u0 = 0, u1 = 1, v0 = 0, v1 = 1) {
    for (let i = 0, j = 0; i <= n; i++) {
      fn(i, o6);
      for (let q = 0; q < 6; q++) edges[j++] = o6[q];
    }
    surface(name, n, bias, u0, u1, v0, v1);
  },
  /** Draws something that stands in space and was built once with building(). x, y: where the middle of its foot is. k: pixels per unit. turn: which way it faces, in radians. z: its depth. */
  model(m: Model, x: number, y: number, k: number, turn = 0, z = 0) {
    const c = Math.cos(turn),
      s = Math.sin(turn),
      // the heights that can be seen, even at its farthest point
      far = (f - z + m.reach * k) / f,
      top = ey - ey * far,
      bottom = ey + (vh - ey) * far;
    faces[0] = c;
    faces[1] = -s;
    faces[2] = -c;
    faces[3] = s;
    G.style(0, 1, 0, S.g === 1 ? 1 : 0);
    for (const p of m.parts) {
      // the light comes from the right, so a side gets as much of it as the side before looks at you
      const look = faces[p.side],
        sun = faces[(p.side + 3) & 3];
      if ((p.corner ? look + sun : look) < p.least || y - p.lo * k < top || y - p.hi * k > bottom) continue;
      let name = p.name;
      pen2.alpha = 1;
      if (p.light) {
        const lit = ss(-0.3, 0.25, sun);
        if (p.light === 'dark') {
          if (lit >= 0.98) continue;
        } else if (p.light === 'lit') {
          if (lit <= 0.02) continue;
          pen2.alpha = lit;
        } else if (sun * 0.3 + (p.light === 'right' ? look : -look) <= 0) name = 'tDark';
      }
      const at = p.at,
        bias = p.near + p.nearer * k;
      if (p.kind === 'surface') {
        for (let i = 0; i < at.length; i += 3) {
          const a = at[i],
            b = at[i + 2];
          edges[i] = x + (a * c + b * s) * k;
          edges[i + 1] = y - at[i + 1] * k;
          edges[i + 2] = z + (b * c - a * s) * k;
        }
        surface(name, p.n, bias, 0, 1, p.v0, p.v1);
        continue;
      }
      let depth = 0,
        w = 1;
      for (let i = 0; i <= p.n; i++) {
        const a = at[i * 3],
          b = at[i * 3 + 2],
          d = z + (b * c - a * s) * k;
        depth += d;
        w = f / (f - Math.min(d, f * 0.93));
        line[i * 2] = ex + (x + (a * c + b * s) * k - ex) * w;
        line[i * 2 + 1] = ey + (y - at[i * 3 + 1] * k - ey) * w;
      }
      if (p.kind === 'edge') ribbon(RECT[name], p.n, depth / (p.n + 1) + bias, (p.size * k) / 14, 1);
      else {
        const sway = Math.sin(G.t * p.pace + p.phase) * p.swing;
        G.put(name, line[0], line[1], depth + bias, p.size * k * w, sway, 1, 0.5, p.held);
      }
    }
    G.style();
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
  /** Photograph i of the page on the four corners p. hot: 0 a print in ink and red, 1 the real picture. */
  photo(i: number, p: number[], z: number, hot: number) {
    const [w, h, part] = now.album,
      { at, n } = prints;
    if (n > 59) return;
    for (let j = 0; j < 6; j++) {
      const k = j < 3 ? j : 6 - j,
        o = (n * 6 + j) * 5;
      at[o] = p[k * 2];
      at[o + 1] = p[k * 2 + 1];
      at[o + 2] = ((i % w) + (k % 2 ? 0.996 : 0.004)) / w;
      at[o + 3] = (((i / w) | 0) + (k > 1 ? part - 0.004 : 0.004)) / h;
      at[o + 4] = hot;
    }
    prints.n++;
    prints.z = z;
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
  photos: () => now.photos,
  /** A line of text by its data-id. */
  word: (id: string) => words.find((t) => t.id === id),
  oyCam: () => now.camera,
  /** Every line of a screen. */
  words: (sec: number) => pages[sec + 1].list,
  ground: () => S.g,
};

export type Stage = typeof G;

/** Draws the points in `line` as a strip of a drawing, in the style of the moment. */
function ribbon(r: number[], n: number, z: number, k: number, flipV: number) {
  if (!room(n * 2 + 2)) return;
  const q = k / r[8],
    hh = ((r[3] * q) / 2) * flipV,
    sh = clamp(0.5 / (q * dpr), 0.1, 0.5),
    code = pen2.acc + (pen2.rim ? 2 : 0),
    at = nv;
  for (let i = 0; i <= n; i++) {
    const a = 2 * Math.max(0, i - 1),
      b = 2 * Math.min(n, i + 1),
      mx = line[i * 2],
      my = line[i * 2 + 1];
    let dx = line[b] - line[a],
      dy = line[b + 1] - line[a + 1];
    const l = H(dx, dy) || 1;
    dx *= hh / l;
    dy *= hh / l;
    const uu = (r[0] + (r[2] * i) / n) / SW;
    vtx(mx + dy, my - dx, z, uu, r[1] / SH, pen2.fade, pen2.alpha, -2, code, sh);
    vtx(mx - dy, my + dx, z, uu, (r[1] + r[3]) / SH, pen2.fade, pen2.alpha, -2, code, sh);
  }
  item(z, n, at);
}

/** Draws the points in `edges` as a surface, unless it faces away or is outside the window. */
function surface(name: string, n: number, bias: number, u0: number, u1: number, v0: number, v1: number) {
  if (!room(n * 2 + 2)) return;
  const solid = PT[name],
    r = RECT[name],
    at = nv,
    flat = G.key !== null,
    zk = (G.key ?? 0) + bias,
    // which part of the sheet it shows
    left = solid ? solid[0] / SW : (r[0] + 0.7 + (r[2] - 1.4) * u0) / SW,
    wide = solid ? 0 : ((r[2] - 1.4) * (u1 - u0)) / SW,
    upper = solid ? solid[1] / SH : (r[1] + 0.7 + (r[3] - 1.4) * v0) / SH,
    lower = solid ? solid[1] / SH : (r[1] + 0.7 + (r[3] - 1.4) * v1) / SH;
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
    const j = i * 6,
      za = Math.min(edges[j + 2], f * 0.93),
      zb = Math.min(edges[j + 5], f * 0.93),
      wa = f / (f - za),
      wb = f / (f - zb),
      x0 = ex + (edges[j] - ex) * wa,
      y0 = ey + (edges[j + 1] - ey) * wa,
      x1 = ex + (edges[j + 3] - ex) * wb,
      y1 = ey + (edges[j + 4] - ey) * wb,
      uu = left + (wide * i) / n;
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
    vtx(x0, y0, flat ? zk : za, uu, upper, pen2.fade, pen2.alpha, -2, pen2.acc, 0.5);
    vtx(x1, y1, flat ? zk : zb, uu, lower, pen2.fade, pen2.alpha, -2, pen2.acc, 0.5);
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
}

/** A button: a wooden plate with red ends under its label, red all over while you point at it. */
export function plank(t, c: number) {
  const [dx, dy, w, h] = t.plate,
    x = t.x + t.pad + dx,
    y = Math.round((t.y - c) * dpr) / dpr + t.pad + dy,
    z = ((t.runs ? LIE : 0) - 2) * u;
  if (y > vh + 4 || y + h < -4) return;
  G.style();
  G.box('paper', x - 2, y - 2, w + 4, h + 4, z);
  G.box('ink', x, y, w, h, z + 0.3);
  G.box(t.on ? 'red' : 'paper', x + 3, y + 3, w - 6, h - 6, z + 0.6);
  if (t.on) return;
  G.box('red', x + 3, y + 3, 11, h - 6, z + 0.9);
  G.box('red', x + w - 14, y + 3, 11, h - 6, z + 0.9);
}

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
