/** Gwalior Fort (Man Singh Palace): fortified curtain walls, projecting rounded bastions, open-pillared chhatris, ribbed domes, battlements and stepped gate. Built once from ./building. */

import { cos, mix, PI, sin } from '../maths';
import type { Stage } from '../stage';
import type { Model } from '../types';
import { building } from './building';

/** Dome radial profile: height share (0 base to 1 crown), radius share. */
const DOME = [
  [0, 1],
  [0.28, 1.02],
  [0.6, 0.78],
  [0.84, 0.42],
  [1, 0.1],
];

const build = (fine: boolean) => {
  const { model, along, set, surface, edge, wall, lid, rim, corners } = building(fine);
  const seg = fine ? 2 : 1;

  /** Point on a circle around cx, cz at quadrant j (0 front, 1 right, 2 back, 3 left), t in [-PI/4, PI/4]. */
  const arc = (
    o: number[],
    i: number,
    cx: number,
    cz: number,
    r: number,
    j: number,
    t: number,
    h: number,
  ) => {
    const a = j * (PI / 2) + t;
    o[i] = cx + r * sin(a);
    o[i + 1] = h;
    o[i + 2] = cz + r * cos(a);
  };

  /** Cylindrical or tapered ring split into four shaded quadrants. */
  const ring = (
    name: string,
    cx: number,
    cz: number,
    r0: number,
    h0: number,
    r1: number,
    h1: number,
    light: '' | 'dark' | 'lit' = '',
    near = 0,
    nearer = 0,
  ) => {
    for (let j = 0; j < 4; j++)
      surface(
        name,
        seg,
        (i, o) => {
          const t = (-1 + (2 * i) / seg) * (PI / 4);
          arc(o, 0, cx, cz, r1, j, t, h1);
          arc(o, 3, cx, cz, r0, j, t, h0);
        },
        { side: j, least: -0.28, light, near, nearer },
      );
  };

  /** Horizontal circular ink or paper rim. */
  const band = (cx: number, cz: number, r: number, h: number, size: number, name = 'tLine', near = 1.5) => {
    for (let j = 0; j < 4; j++)
      edge(
        seg,
        size,
        (i, o) => {
          const t = (-1 + (2 * i) / seg) * (PI / 4);
          arc(o, 0, cx, cz, r, j, t, h);
        },
        { side: j, least: -0.28, near },
        name,
      );
  };

  /** Iconic domed chhatri cupola with ribbed shading and pointed kalasha finial. */
  const dome = (cx: number, cz: number, r: number, h: number, H: number) => {
    for (let s = 1; s < DOME.length; s++) {
      const [v0, k0] = DOME[s - 1],
        [v1, k1] = DOME[s];
      ring('tDark', cx, cz, r * k0, h + H * v0, r * k1, h + H * v1, 'dark');
      ring('tTop', cx, cz, r * k0, h + H * v0, r * k1, h + H * v1, 'lit', 0.3);
    }
    // vertical ink ribs accentuate the rounded lotus dome
    for (let j = 0; j < 4; j++)
      edge(
        DOME.length - 1,
        5.5,
        (i, o) => {
          const [v, k] = DOME[i];
          arc(o, 0, cx, cz, r * k * 1.01, j, -PI / 4, h + H * v);
        },
        { side: j, corner: true, least: -0.5, near: 1.5 },
      );
    // kalasha finial: small stepped base, bulb and spire
    const top = h + H;
    edge(
      1,
      9,
      (i, o) => {
        o[0] = cx;
        o[2] = cz;
        o[1] = top - 4 + i * (r * 0.62);
      },
      { near: 2 },
    );
    edge(
      1,
      14,
      (i, o) => {
        o[0] = cx;
        o[2] = cz;
        o[1] = top + r * (0.14 + i * 0.14);
      },
      { near: 2.5 },
      'tRail',
    );
  };

  /** Rounded bastion crowned with projecting chhajja eaves, open pillared chhatri and dome. */
  const bastion = (cx: number, cz: number, r: number, h0: number, shaftTop: number, chH: number) => {
    const mid = h0 + (shaftTop - h0) * 0.56;
    // battered stone base
    ring('tBase', cx, cz, r * 1.12, h0, r * 1.02, h0 + (shaftTop - h0) * 0.24);
    // main wall shaft with horizontal ornamental bands
    ring('tWall', cx, cz, r, h0 + (shaftTop - h0) * 0.24, r, mid);
    ring('paper', cx, cz, r * 1.03, mid, r * 1.03, mid + 24);
    band(cx, cz, r * 1.05, mid, 6, 'tLine');
    band(cx, cz, r * 1.05, mid + 24, 6, 'tLine');
    ring('tWall', cx, cz, r, mid + 24, r, shaftTop - 22);
    // corbelled flare under the balcony
    ring('ink', cx, cz, r, shaftTop - 22, r * 1.18, shaftTop);
    band(cx, cz, r * 1.2, shaftTop, 7, 'tRail');
    // lower sloped chhajja skirt
    ring('tUnder', cx, cz, r * 1.26, shaftTop - 16, r * 1.08, shaftTop + 4);
    band(cx, cz, r * 1.28, shaftTop - 16, 7, 'tLine');
    // open pillared chhatri pavilion: dark interior core + slender outer pillars
    const pTop = shaftTop + chH;
    ring('ink', cx, cz, r * 0.66, shaftTop + 4, r * 0.66, pTop - 12);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2 + PI / 8,
        j = (Math.floor(((a + PI / 4) % (PI * 2)) / (PI / 2)) + 4) & 3;
      edge(
        1,
        10,
        (i, o) => {
          o[0] = cx + r * 0.94 * sin(a);
          o[2] = cz + r * 0.94 * cos(a);
          o[1] = mix(shaftTop + 4, pTop - 6, i);
        },
        { side: j, least: -0.35, near: 2 },
        'tRail',
      );
    }
    // upper projecting chhajja brim
    ring('tUnder', cx, cz, r * 1.32, pTop - 16, r * 0.96, pTop + 12);
    band(cx, cz, r * 1.34, pTop - 16, 8, 'tLine');
    band(cx, cz, r * 0.96, pTop + 12, 7, 'tRail');
    // drum collar + ribbed Indian dome
    ring('paper', cx, cz, r * 0.88, pTop + 12, r * 0.86, pTop + 34);
    band(cx, cz, r * 0.9, pTop + 12, 6, 'tLine');
    band(cx, cz, r * 0.89, pTop + 34, 6, 'tLine');
    dome(cx, cz, r * 0.92, pTop + 34, r * 1.28);
  };

  /** Kangura crenellations along a horizontal wall edge. */
  const merlons = (
    cx: number,
    cz: number,
    A: number,
    B: number,
    h: number,
    sideIdx: number,
    count: number,
  ) => {
    const span = sideIdx % 2 ? B : A;
    for (let k = 0; k < count; k++) {
      const a0 = -span + (2 * span * (k + 0.2)) / count,
        a1 = -span + (2 * span * (k + 0.8)) / count,
        d = (sideIdx % 2 ? A : B) + 2;
      surface(
        'paper',
        1,
        (i, o) => {
          along(cx, cz, sideIdx, i ? a1 : a0, d);
          set(o, 0, h + 28);
          set(o, 3, h);
        },
        { side: sideIdx, least: -0.1, nearer: 2 },
      );
    }
  };

  // --- Fortified plinth and front courtyard (anchored deep behind the water) ---
  const A = 560,
    B = 200,
    baseH = 140,
    footH = -100;
  wall('tBase', 0, 0, A + 44, B + 44, footH, A, B, baseH, 240);
  lid('ink', 0, 0, A, B, baseH);
  rim(0, 0, A, B, baseH, 8, 'tRail');
  corners(0, 0, A + 44, B + 44, footH, A, B, baseH, 7);

  // --- Long main palace curtain wall with arcade bands and battlements ---
  const wA = 530,
    wB = 175,
    wTop = 340;
  wall('tWall', 0, 0, wA, wB, baseH, wA, wB, 224, 195);
  wall('paper', 0, 0, wA + 4, wB + 4, 224, wA + 4, wB + 4, 248, 900);
  rim(0, 0, wA + 6, wB + 6, 224, 6);
  rim(0, 0, wA + 6, wB + 6, 248, 6);
  wall('tWall', 0, 0, wA, wB, 248, wA, wB, wTop, 195);
  rim(0, 0, wA + 4, wB + 4, wTop, 9, 'tRail');
  lid('ink', 0, 0, wA, wB, wTop);
  corners(0, 0, wA, wB, baseH, wA, wB, wTop, 7);
  for (const s of [0, 1, 2, 3]) merlons(0, 0, wA, wB, wTop, s, s % 2 ? 4 : 9);

  // Arched palace entrance gate and stone steps on front wall (left of center)
  surface(
    'tDoor',
    1,
    (i, o) => {
      along(-215, 0, 0, i ? 58 : -58, wB + 3);
      set(o, 0, baseH + 102);
      set(o, 3, baseH);
    },
    { side: 0, least: -0.1, nearer: 6 },
  );
  surface(
    'tStep',
    2,
    (i, o) => {
      along(-215, 0, 0, (-1 + i) * 52, wB + 2);
      set(o, 0, baseH + 2);
      along(-215, 0, 0, (-1 + i) * 64, wB + 92);
      set(o, 3, footH);
    },
    { side: 0, least: -0.1, nearer: 24 },
  );

  // --- Elevated inner palace block behind the twin bastions ---
  const iA = 230,
    iB = 110,
    iTop = 470;
  wall('tWall', 10, -25, iA, iB, wTop, iA, iB, iTop, 175);
  rim(10, -25, iA + 4, iB + 4, iTop, 8, 'tRail');
  lid('ink', 10, -25, iA, iB, iTop);
  corners(10, -25, iA, iB, wTop, iA, iB, iTop, 6);
  for (const s of [0, 1, 2, 3]) merlons(10, -25, iA, iB, iTop, s, s % 2 ? 2 : 5);

  // --- Seven projecting bastions with open chhatri domes (Man Singh Palace silhouette) ---
  // inner tall crown tower behind center
  bastion(10, -25, 86, iTop - 20, 560, 108);
  // iconic twin central hero bastions (dragon coils around these)
  bastion(-100, 175, 72, footH, 490, 96);
  bastion(120, 165, 68, footH, 445, 90);
  // mid flanking bastions
  bastion(-325, 175, 58, footH, 385, 78);
  bastion(335, 165, 58, footH, 395, 80);
  // outer corner bastions
  bastion(-518, 155, 52, footH, 338, 70);
  bastion(518, 145, 52, footH, 345, 72);

  return model;
};

let fineModel: Model | undefined;
let coarseModel: Model | undefined;

interface Fort {
  /** Which way it faces, in radians. */
  turn: number;
  z?: number;
}

/** Draws Gwalior Fort (Man Singh Palace). x, y: middle of its foot in the window. k: pixels per unit. */
export const fort = (G: Stage, x: number, y: number, k: number, { turn, z }: Fort) => {
  const fine = k > 0.45;
  const model = fine ? (fineModel ??= build(true)) : (coarseModel ??= build(false));
  G.model(model, x, y, k, turn, z);
};
