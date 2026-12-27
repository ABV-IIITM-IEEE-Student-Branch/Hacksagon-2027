/** A kit for things that stand in space: walls, roofs, gables and whole houses, inked like the team's pagoda. docs/3d-guide.md builds something with it, step by step. */

import { RECT } from '../draw/sheet';
import { abs, clamp, max, min, mix } from '../maths';
import type { Model, Part } from '../types';

/** Where the rows of a roof begin and end, from its top at 1 to its eaves at 0. */
const FINE = [1, 0.42, 0],
  COARSE = [1, 0];

/** Writes points into o: across, up, deep. */
type Points = (i: number, o: number[]) => void;

/**
 * Starts a building. Call it once, not in every frame, and draw what it returns with `G.model`.
 *
 * You work on a ground plan, as if the building faced you: `cx` goes to the right, heights go up, `cz` comes towards you. The middle of its foot is 0, 0, 0.
 *
 * Its sides are numbered: 0 front, 1 right, 2 back, 3 left.
 *
 * fine: with small details, for buildings that are seen large.
 */
export const building = (fine = true) => {
  const model: Model = { parts: [], reach: 0 };

  /** The point on the plan that side() and along() found last. */
  let px = 0,
    pz = 0;

  /** Finds a point on the edge of a rectangle around cx, cz that reaches A to each side and B to the front and back. e runs along that side, from -1 to 1. */
  const side = (cx: number, cz: number, A: number, B: number, j: number, e: number) => {
    px = cx + (j === 0 ? e * A : j === 1 ? A : j === 2 ? -e * A : -A);
    pz = cz + (j === 0 ? B : j === 1 ? -e * B : j === 2 ? -B : e * B);
  };

  /** Finds the point d in front of side j, and a to its right. */
  const along = (cx: number, cz: number, j: number, a: number, d: number) => {
    px = cx + (j === 0 ? a : j === 1 ? d : j === 2 ? -a : -d);
    pz = cz + (j === 0 ? d : j === 1 ? -a : j === 2 ? -d : a);
  };

  /** Writes the point found last, at height h, into o from place i. */
  const set = (o: number[], i: number, h: number) => {
    o[i] = px;
    o[i + 1] = h;
    o[i + 2] = pz;
  };

  const add = (
    kind: Part['kind'],
    name: string,
    n: number,
    size: number,
    fn: Points,
    more: Partial<Part>,
  ) => {
    const each = kind === 'surface' ? 6 : 3,
      at = new Float32Array((n + 1) * each),
      o = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i <= n; i++) {
      fn(i, o);
      for (let q = 0; q < each; q++) at[i * each + q] = o[q];
    }
    let lo = 1e9,
      hi = -1e9;
    for (let i = 0; i < at.length; i += 3) {
      model.reach = max(model.reach, Math.hypot(at[i], at[i + 2]));
      lo = min(lo, at[i + 1] - 20);
      hi = max(hi, at[i + 1] + 20);
    }
    const part: Part = {
      kind,
      name,
      n,
      at,
      lo,
      hi,
      side: 0,
      corner: false,
      least: -9,
      near: 0,
      nearer: 0,
      light: '',
      size,
      v0: 0,
      v1: 1,
      held: 0,
      swing: 0,
      pace: 0,
      phase: 0,
      ...more,
    };
    if (kind === 'drawing') {
      const tall = (RECT[name][7] / RECT[name][8]) * size;
      part.lo -= tall * (1 - part.held);
      part.hi += tall * part.held;
    }
    model.parts.push(part);
  };

  /** A strip of a drawing on any surface, in n slices. fn writes the upper edge of slice i to o[0..2] and the lower edge to o[3..5]. */
  const surface = (name: string, n: number, fn: Points, more: Partial<Part> = {}) =>
    add('surface', name, n, 0, fn, more);

  /** An inked edge through n + 1 points, `size` units thick. */
  const edge = (n: number, size: number, fn: Points, more: Partial<Part> = {}, name = 'tLine') =>
    add('edge', name, n, size, fn, more);

  /** A flat drawing that stands or hangs at the point found last, at height h. */
  const drawing = (name: string, h: number, size: number, more: Partial<Part> = {}) =>
    add('drawing', name, 0, size, (_, o) => set(o, 0, h), more);

  /** Four walls, from a rectangle A x B at height h to one of At x Bt at height ht. The drawing repeats about every `rep` units. */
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
  ) => {
    for (let j = 0; j < 4; j++) {
      const R = max(1, Math.round((2 * (j % 2 ? B : A)) / rep));
      for (let r = 0; r < R; r++)
        surface(
          name,
          2,
          (i, o) => {
            const e = -1 + (2 * (r + i / 2)) / R;
            side(cx, cz, At, Bt, j, e);
            set(o, 0, ht);
            side(cx, cz, A, B, j, e);
            set(o, 3, h);
          },
          { side: j, least: -0.15 },
        );
    }
  };

  /** A flat top in one colour, such as a courtyard. What stands on it is drawn over it. */
  const lid = (name: string, cx: number, cz: number, A: number, B: number, h: number) => {
    surface(
      name,
      4,
      (i, o) => {
        const e = -1 + i / 2;
        side(cx, cz, A, B, 2, -e);
        set(o, 0, h);
        side(cx, cz, A, B, 0, e);
        set(o, 3, h);
      },
      { nearer: -B * 1.1 },
    );
    for (const j of [1, 3])
      surface(
        name,
        2,
        (i, o) => {
          const e = -1 + i;
          side(cx, cz, A, B, j === 1 ? 3 : 1, -e);
          set(o, 0, h);
          side(cx, cz, A, B, j, e);
          set(o, 3, h);
        },
        { side: j, least: 0.1, nearer: -A * 1.1 },
      );
  };

  /** A line round the top of a box. 'tLine' is plain ink. 'tRail' has a paper line in it, so it also shows on an ink screen. */
  const rim = (cx: number, cz: number, A: number, B: number, h: number, size = 7, name = 'tLine') => {
    for (let j = 0; j < 4; j++)
      edge(
        4,
        size,
        (i, o) => {
          side(cx, cz, A, B, j, -1 + i / 2);
          set(o, 0, h);
        },
        { side: j, least: -0.2, near: 2 },
        name,
      );
  };

  /** Inked lines along the four corners of a box, from A x B at height h to At x Bt at height ht. */
  const corners = (
    cx: number,
    cz: number,
    A: number,
    B: number,
    h: number,
    At: number,
    Bt: number,
    ht: number,
    size = 6,
  ) => {
    for (let j = 0; j < 4; j++)
      edge(
        1,
        size,
        (i, o) => {
          side(cx, cz, mix(A, At, i), mix(B, Bt, i), j, -1);
          set(o, 0, mix(h, ht, i));
        },
        { side: j, corner: true, least: -0.4, near: 2 },
      );
  };

  /** A tiled roof. Its eaves reach A x B at height h and turn up by `up` at the corners. It narrows to At x Bt, H higher. Aw x Bw is the wall it sits on. */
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
    const m = (e: number, t: number) => mix(0.955 + 0.045 * e * e, 1, t),
      lift = (e: number, t: number) => up * abs(e) ** 3 * (1 - t) ** 2 + H * t ** 1.65,
      rows = fine ? FINE : COARSE;
    for (let j = 0; j < 4; j++) {
      const R = max(1, Math.round((2 * (j % 2 ? B : A)) / 210)),
        n = fine ? (R > 1 ? 3 : 4) : 2;
      for (let r = 0; r < R; r++) {
        const at = (i: number) => -1 + (2 * (r + i / n)) / R;
        surface(
          'tUnder',
          n,
          (i, o) => {
            const e = at(i);
            side(cx, cz, A * m(e, 0), B * m(e, 0), j, e);
            set(o, 0, h + up * abs(e) ** 3);
            side(cx, cz, Aw, Bw, j, e);
            set(o, 3, h - 2);
          },
          { side: j, least: -0.4, v0: 1, v1: 0 },
        );
        for (let row = 1; row < rows.length; row++) {
          const a = rows[row - 1],
            b = rows[row],
            tiles: Points = (i, o) => {
              const e = at(i);
              side(cx, cz, mix(A, At, a) * m(e, a), mix(B, Bt, a) * m(e, a), j, e);
              set(o, 0, h + 8 + lift(e, a));
              side(cx, cz, mix(A, At, b) * m(e, b), mix(B, Bt, b) * m(e, b), j, e);
              set(o, 3, h + 8 + lift(e, b));
            },
            where = { side: j, least: -0.4, v0: 1 - a, v1: 1 - b };
          surface('tDark', n, tiles, { ...where, light: 'dark' });
          surface('tTop', n, tiles, { ...where, light: 'lit', near: 0.3 });
        }
      }
      edge(
        8,
        8.5,
        (i, o) => {
          const e = -1 + i / 4;
          side(cx, cz, A * m(e, 0), B * m(e, 0), j, e);
          set(o, 0, h + 5 + up * abs(e) ** 3);
        },
        { side: j, least: -0.3, near: 1 },
      );
    }
    for (let j = 0; j < 4; j++)
      edge(
        6,
        7,
        (i, o) => {
          const t = i / 6;
          side(cx, cz, mix(A, At, t), mix(B, Bt, t), j, -1);
          set(o, 0, h + 9 + lift(1, t));
        },
        { side: j, corner: true, least: -1.2, near: 1.5 },
      );
  };

  /** A small pointed roof on side j, g wide to each side and H high, that reaches from `back` to d in front of the middle. */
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
    const where = { side: j, least: -0.05 };
    surface(
      'tGable',
      1,
      (i, o) => {
        along(cx, cz, j, i ? g : -g, d);
        set(o, 0, h + H);
        set(o, 3, h);
      },
      { ...where, nearer: 14 },
    );
    for (const q of [-1, 1]) {
      // one of the two is always seen from behind and left out
      for (const flip of [0, 1])
        surface(
          'tTop',
          1,
          (i, o) => {
            const e = flip ? 1 - i : i;
            along(cx, cz, j, 0, mix(back, d + 12, e));
            set(o, 0, h + H + 7);
            along(cx, cz, j, q * (g + 13), mix(back, d + 12, e));
            set(o, 3, h - 5);
          },
          { ...where, nearer: 13, light: q < 0 ? 'left' : 'right' },
        );
      edge(
        2,
        8,
        (i, o) => {
          const t = i / 2;
          along(cx, cz, j, q * (g + 13) * (1 - t), d + 12);
          set(o, 0, mix(h - 5, h + H + 7, t));
        },
        { ...where, nearer: 16 },
      );
    }
    edge(
      1,
      7,
      (i, o) => {
        along(cx, cz, j, 0, mix(back, d + 14, i));
        set(o, 0, h + H + 8);
      },
      { ...where, nearer: 15 },
    );
  };

  /** One house: N floors that step in from A x B to At x Bt as they rise from height h. Returns the height it reaches. */
  const house = (
    cx: number,
    cz: number,
    A: number,
    B: number,
    h: number,
    N: number,
    At: number,
    Bt: number,
    /** big: size of its walls and roofs. lamps: lanterns on the corners. door: on which side. gables: on every second floor. */
    v: { big?: number; lamps?: boolean; door?: number; gables?: boolean } = {},
  ) => {
    const share = (i: number) => (N > 1 ? clamp(i / (N - 1)) ** 0.8 : 0),
      big = v.big || 1;
    for (let i = 0; i < N; i++) {
      const t = share(i),
        t2 = share(i + 1),
        a = mix(A, At, t),
        b = mix(B, Bt, t),
        wh = mix(74, 46, t) * big,
        rh = mix(60, 42, t) * big,
        ov = mix(74, 48, t) * big,
        up = mix(36, 24, t) * big,
        top = i === N - 1,
        a2 = top ? 13 : mix(A, At, t2) + 9,
        b2 = top ? 13 : mix(B, Bt, t2) + 9,
        H = top ? rh * 1.35 : rh;
      wall('tWall', cx, cz, a, b, h, a, b, h + wh, 200 * big);
      if (i === 0 && v.door !== undefined)
        surface(
          'tDoor',
          1,
          (n, o) => {
            along(cx, cz, v.door!, (n ? 1 : -1) * 78 * big, (v.door! % 2 ? a : b) + 2);
            set(o, 0, h + wh);
            set(o, 3, h);
          },
          { side: v.door, nearer: 4 },
        );
      roof(cx, cz, a + ov, b + ov, h + wh * 0.9, a2, b2, H, a, b, up);
      if (!top) {
        // a rail round the foot of the next floor
        wall('ink', cx, cz, a2 + 4, b2 + 4, h + wh + H - 4, a2 + 4, b2 + 4, h + wh + H + 12, 900);
        for (let j = 0; j < 4; j++)
          edge(
            1,
            15,
            (n, o) => {
              side(cx, cz, a2 + 6, b2 + 6, j, -1 + 2 * n);
              set(o, 0, h + wh + H + 5);
            },
            { side: j, least: -0.1, nearer: 2 },
            'tRail',
          );
      }
      if (v.gables && i % 2 === 1 && !top)
        for (let j = 0; j < 4; j++) {
          const w = j % 2 ? b : a,
            d = j % 2 ? a : b;
          gable(cx, cz, j, w * 0.46, h + wh * 0.9 + 12 * big, rh * 1.08, d + ov * 0.62, d - 6);
        }
      if (v.lamps && fine)
        for (let j = 0; j < 4; j++) {
          side(cx, cz, a + ov, b + ov, j, -1);
          drawing('lantern', h + wh * 0.9 + up + 4, 0.24, {
            side: j,
            corner: true,
            least: -0.5,
            nearer: 3,
            swing: 0.12,
            pace: 1.2,
            phase: i * 1.7 + j,
          });
        }
      h += wh + H;
    }
    return h;
  };

  /** The spire on top of a roof. */
  const spire = (cx: number, cz: number, h: number, size: number) => {
    side(cx, cz, 0, 0, 0, 0);
    drawing('spire', h, size, { held: 0.985, swing: 0.006, pace: 0.7 });
  };

  return {
    model,
    side,
    along,
    set,
    surface,
    edge,
    drawing,
    wall,
    lid,
    rim,
    corners,
    roof,
    gable,
    house,
    spire,
  };
};
