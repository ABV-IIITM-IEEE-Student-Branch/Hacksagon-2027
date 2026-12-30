/** What the screens share: small characters and backgrounds. `G` is the stage, see ../stage. */

import { RECT } from '../draw/sheet';
import { abs, cos, floor, H, max, min, PI, sin } from '../maths';
import type { Stage } from '../stage';
import { type About, PAPER, type Point } from '../types';

/** Looks random from 0 to 1, but the same n always gives the same number. */
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 3.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Elements that stand side by side, row by row, whatever the window makes of them. */
export const sideBySide = (all: Element[]) => {
  const rows: Element[][] = [];
  let top = NaN;
  for (const e of all) {
    const y = e.getBoundingClientRect().top;
    if (!(abs(y - top) < 4)) rows.push([]);
    top = y;
    rows[rows.length - 1].push(e);
  }
  return rows;
};

/** A flight behind rows of things, once from the left and once from the right. first: 1 begins on the right. at: how far down the things it passes, from 0 to 1. */
export const behind = (P: About, all: Element[], first = 0, at = 0.48) => {
  const l: Point[] = [];
  sideBySide(all).forEach((row, r) => {
    const back = (r + first) % 2,
      way = back ? [...row].reverse() : row,
      last = way[way.length - 1],
      // in and out beyond the edge of the window
      edge = (e: Element, out: boolean, y: number, z: number, o = {}) => {
        const p = P.pin(e, 0, y, z, o);
        p[0] = out === !back ? 1590 : -150;
        l.push(p);
      };
    edge(way[0], false, at - 0.18, -60, { v: true, early: 0.24 });
    way.forEach((e, i) => l.push(P.pin(e, 0.5, at + (i % 2 ? -0.1 : 0.1), -135)));
    edge(last, true, at + 0.14, -80);
    edge(last, true, at + 0.6, 20);
  });
  return l;
};

/** A flight down the margin beside things that fill the width, where nobody reads. first: 0 begins on the right, 1 on the left. It crosses to the other side below each one, unless it is the last on the page. gap: how far below, in windows. */
export const beside = (P: About, all: Element[], first = 0, last = false, gap = 0.05) => {
  const l: Point[] = [];
  all.forEach((e, i) => {
    const way = (i + first) % 2 ? -1 : 1,
      h = e.clientHeight / P.vh,
      n = max(2, Math.round(h / 0.5));
    for (let j = 0; j <= n; j++) {
      const p = P.pin(e, 0, (j + 0.15) / (n + 0.3), j % 2 ? -150 : -70, { v: true, early: 0.08 });
      p[0] = 720 + way * (P.tall ? 778 : 664 + (j % 2 ? 10 : -10));
      l.push(p);
    }
    if (!last || i < all.length - 1) l.push(P.pin(e, 0.5, 1 + gap / h, 20));
  });
  return l;
};

/** Runs from 0 to 1 and begins again. */
export const wrap = (x: number) => x - Math.floor(x);

const WINGS = ['craneUp', 'craneMid', 'craneDown', 'craneMid'];
/** Which drawing of a crane shows its wings now. */
export const flap = (t: number, p = 0) => WINGS[floor(t * 6 + p) & 3];

/** something that rises past while the page changes: from below the screen at q0 to above it at q1 */
export const pass = (
  G: Stage,
  name: string,
  q0: number,
  q1: number,
  x: number,
  w: number,
  z: number,
  dx = 0,
) => {
  const p = (G.q - q0) / (q1 - q0);
  if (p <= 0 || p >= 1) return;
  const r = RECT[name],
    k = (w * max(G.w / 1440, G.u * 0.8)) / r[6],
    h = r[7] * k;
  G.put(name, G.X(x + dx * (p - 0.5) * 2), G.mix(G.h + h / 2 + 10, -h / 2 - 10, p), z * G.u, k);
};

/** mountains along the bottom, side by side. y: their foot. fade: how much they melt into the ground */
export const hills = (G: Stage, y: number, k: number, z: number, fade, drift = 0) => {
  const w = 1022 * k * G.u;
  const r = RECT.ridge,
    hh = r[3] * k * G.u;
  for (let x = -wrap(drift / w) * w; x < G.w + w; x += w) {
    G.style(fade);
    G.part('ridge', x, y - hh, r[2] * k * G.u, hh * 0.62, 0, 0.62, 1, 1, z * G.u);
    G.part(
      'ridge',
      x,
      y - hh * 0.38,
      r[2] * k * G.u,
      hh * 0.38,
      0.62,
      1,
      1,
      G.ground() === 2 ? 0 : 1,
      z * G.u,
    );
  }
  G.style();
};

/** n stars between y0 and y1, twinkling */
export const stars = (G: Stage, n: number, y0: number, y1: number, a = 1) => {
  for (let i = 0; i < n; i++) {
    const s = (1 + rnd(i + 9) * 1.6) * (G.tall ? 0.8 : 1);
    G.style(0, a * (0.35 + 0.65 * abs(sin(G.t * (0.4 + rnd(i) * 0.8) + i * 2.1))));
    G.box('paper', rnd(i * 3) * G.w, G.Y(G.mix(y0, y1, rnd(i * 5 + 1))), s, s, -8000 * G.u);
  }
  G.style();
};

/** a crane on the wing. dir: 1 flies to the right, -1 to the left */
export const crane = (G: Stage, x: number, y: number, z: number, k: number, dir, i: number, tilt = 0) => {
  const glide = sin(G.t * 0.5 + i * 1.7) > 0.55;
  G.put(
    glide ? 'craneMid' : flap(G.t, i * 1.3),
    x,
    y + (glide ? 0 : sin(G.t * 6 * 1.57 + i) * 3 * k),
    z * G.u,
    k,
    tilt * dir,
    dir,
  );
};

/** a paper lantern hanging from x, y. The wind and the pointer move it */
export const lantern = (G: Stage, x: number, y: number, z: number, k: number, i: number, lit: boolean) => {
  G.style(0, 1, G.ground() === 0 ? 1 : 0, lit ? 0 : 1);
  G.put(
    'lantern',
    x,
    y,
    z * G.u,
    k,
    sin(G.t * 1.1 + i * 1.3) * 0.07 +
      G.hand.vx * 0.0006 * max(0, 1 - H(G.hand.x - x, G.hand.y - y - 60 * k) / (190 * G.u)),
    1,
    0.5,
    0,
  );
};

/** a fish that follows its own nose along a curve */
export const swim = (
  G: Stage,
  name: string,
  x: number,
  y: number,
  z: number,
  k: number,
  a: number,
  i: number,
  wag = 1,
) => {
  const r = RECT[name],
    L = (r[2] * k) / r[8],
    c = cos(a),
    s = sin(a);
  G.bend(
    name,
    10,
    (j: number, o: any[]) => {
      const p = j / 10 - 0.5,
        w = sin(G.t * 5.2 * wag + i - (1 - j / 10) * 3.4) * (1 - j / 10) ** 1.5 * L * 0.085;
      o[0] = x + c * p * L - s * w;
      o[1] = y + s * p * L + c * w;
    },
    z * G.u,
    k,
  );
};

/** only the screen in the middle of the window draws the far background */
export const middle = (G: Stage) => G.oy <= G.h / 2 && G.oy + G.sh > G.h / 2;

/** paper lanterns rising through a long stretch of page. thick(p) says how many there are at p, from 0 (top) to 1 (end) */
export const lights = (G: Stage, n: number, thick, seed = 0, acc = 1) => {
  const { u, t } = G,
    span = G.sh + G.h * 0.6;
  for (let i = 0; i < n; i++) {
    const p = rnd(i * 5 + seed),
      d = rnd(i * 3 + seed + 1);
    if (rnd(i * 7 + seed) > thick(p)) continue;
    const y = G.oy + p * span - wrap(t * 0.004 * (1.4 - d) + rnd(i)) * G.h * 0.5 + G.oy * -0.25 * d,
      x = G.w * (rnd(i * 11 + seed) * 1.1 - 0.05) + sin(t * 0.5 + i) * 14 * u;
    if (y < -80 * u || y > G.h + 80 * u) continue;
    G.style(0.12 + 0.62 * d, 1, 0, acc);
    G.put(
      'skyLantern',
      x,
      y,
      (-1500 + 1250 * (1 - d)) * u,
      (0.28 + 0.62 * (1 - d)) * u,
      sin(t * 0.7 + i * 2) * 0.1,
    );
  }
  G.style();
};

/** n cranes crossing the window, far away */
export const flock = (G: Stage, n: number, y0: number, k: number, dir = 1, z = -1200) => {
  for (let i = 0; i < n; i++) {
    const p = wrap(G.t * 0.018 + i * 0.07 + (i % 3) * 0.21);
    G.style(0.06 + 0.1 * (i % 3));
    crane(
      G,
      G.X(dir > 0 ? -200 + p * 1840 : 1640 - p * 1840),
      y0 + (i % 3) * 52 * G.u - 90 * G.u * sin(p * PI),
      z - i,
      k * (1 - 0.12 * (i % 3)) * G.u,
      dir,
      i,
      -0.1 * cos(p * PI),
    );
  }
  G.style();
};

/** something that hangs and swings: remembers itself in st, push moves it. Returns its angle */
export const swing = (st, i: number, push: number, dt: number, live: number) => {
  const s = st[i] || (st[i] = { a: 0, v: 0 });
  s.v += (push - s.a) * 26 * dt - s.v * 2.4 * dt;
  s.a = max(-0.8, min(0.8, s.a + s.v * dt));
  return live ? s.a : 0;
};

/** a rope right across the window, to hang things from */
export const line = (G: Stage, y: number, x0 = -20, x1 = G.w + 20, sag = 26) =>
  G.rope(G.ground() === PAPER ? 'ink' : 'paper', x0, y, x1, y, 2.6 * G.u, -24 * G.u, sag * G.u);

/** Photograph i on a white card with an ink edge. P turns a place on the card into one in the window, because it hangs at an angle. w: half its width. y: its upper edge. The cards of one screen share the depth z. */
export const print = (
  G: Stage,
  i: number,
  P: (x: number, y: number) => number[],
  w: number,
  y: number,
  h: number,
  pad: number,
  z: number,
  hot: number,
) => {
  const at = z + i * 0.1,
    sheet = (col: string, m: number, z: number) => {
      const p = [...P(-w - m, y - m), ...P(w + m, y - m), ...P(-w - m, y + h + m), ...P(w + m, y + h + m)];
      G.cloth(
        col,
        1,
        (j: number, o: number[]) => {
          for (let n = 0; n < 4; n++) o[n] = p[j * 4 + n];
        },
        z * G.u,
      );
      return p;
    };
  sheet('ink', pad + 3.2 * G.u, at);
  sheet('paper', pad, at + 0.02);
  G.photo(i, sheet('ink', 0, at + 0.03), (z + 1.3) * G.u, hot);
};

/** Google's viewer is heavy, so the brochure is fetched when somebody stops at it, and never while the page moves. */
export const fetchBook = () => {
  const frame = document.querySelector<HTMLIFrameElement>('.reader iframe'),
    src = frame?.src;
  if (!src) return;
  let soon = 0;
  frame.removeAttribute('src');
  new IntersectionObserver(
    ([seen]) => {
      clearTimeout(soon);
      if (seen.isIntersecting && !frame.src) soon = window.setTimeout(() => (frame.src = src), 600);
    },
    { threshold: 0.6 },
  ).observe(frame);
};
