/** The castle: a keep and four smaller houses on a stone foot. Every piece comes from the kit in ./building. */

import { mix } from '../maths';
import type { Stage } from '../stage';
import type { Model } from '../types';
import { building } from './building';

const build = (floors: number, wings: boolean, fine: boolean) => {
  const { model, side, along, set, surface, edge, wall, lid, gable, house, spire } = building(fine);

  // the stone foot and the courtyard on top of it
  const A = wings ? 640 : 330,
    B = 290,
    H = 104;
  wall('tBase', 0, 0, A + 58, B + 58, -30, A, B, H, 250);
  lid('ink', 0, 0, A, B, H);
  for (let j = 0; j < 4; j++)
    edge(
      4,
      7,
      (i, o) => {
        side(0, 0, A, B, j, -1 + i / 2);
        set(o, 0, H);
      },
      { side: j, least: -0.2, near: 2 },
    );
  for (let j = 0; j < 4; j++)
    edge(
      1,
      6,
      (i, o) => {
        side(0, 0, A + 58 * (1 - i), B + 58 * (1 - i), j, -1);
        set(o, 0, mix(-30, H, i));
      },
      { side: j, corner: true, least: -0.4, near: 2 },
    );

  if (wings) {
    // stairs, with a rail on each side
    surface(
      'tStep',
      3,
      (i, o) => {
        along(0, 0, 0, (-1 + i / 1.5) * 92, B - 4);
        set(o, 0, H + 1);
        along(0, 0, 0, (-1 + i / 1.5) * 104, B + 176);
        set(o, 3, -30);
      },
      { nearer: 30 },
    );
    for (const q of [-1, 1])
      edge(
        2,
        11,
        (i, o) => {
          along(0, 0, 0, q * mix(98, 110, i / 2), mix(B - 4, B + 178, i / 2));
          set(o, 0, mix(H + 8, -24, i / 2));
        },
        { nearer: 32 },
      );
    const left = house(-452, 34, 92, 84, H, 3, 52, 48, { big: 0.92, lamps: true });
    spire(-452, 34, left - 12, 0.42);
    const right = house(462, -26, 98, 90, H, 4, 50, 46, { big: 0.94, lamps: true });
    spire(462, -26, right - 12, 0.44);
    house(-300, 14, 78, 46, H, 1, 78, 46, { big: 0.8 });
    house(312, -6, 74, 46, H, 1, 74, 46, { big: 0.8 });
    // the gatehouse
    house(0, 206, 118, 40, H, 1, 118, 40, { big: 0.82, door: 0 });
    gable(0, 206, 0, 64, H + 60, 52, 78, 30);
  }

  const top = house(0, -24, 236, 172, H, floors, 84, 68, { gables: true, lamps: true });
  spire(0, -24, top - 16, 0.84);
  return model;
};

/** Castles that have been built, by floors, wings and detail. */
const built = new Map<number, Model>();

interface Castle {
  /** Floors of the keep. */
  floors: number;
  /** The houses around it. */
  wings?: boolean;
  /** Which way it faces, in radians. */
  turn: number;
  z?: number;
}

/** Draws the castle. x, y: middle of its foot in the window. k: pixels per unit. */
export const castle = (G: Stage, x: number, y: number, k: number, { floors, wings, turn, z }: Castle) => {
  const fine = k > 0.5,
    which = floors * 4 + (wings ? 2 : 0) + (fine ? 1 : 0);
  if (!built.has(which)) built.set(which, build(floors, !!wings, fine));
  G.model(built.get(which)!, x, y, k, turn, z);
};

/** The whole castle rising past while one screen turns into the next, from q0 to q1. */
export const passCastle = (
  G: Stage,
  q0: number,
  q1: number,
  x: number,
  k: number,
  z: number,
  turn: number,
  floors = 6,
) => {
  const p = (G.q - q0) / (q1 - q0);
  if (p <= 0 || p >= 1) return;
  const u = (G.w / 1440) * (G.tall ? 1.5 : 1) * 0.5 + G.u * 0.5,
    H = (104 + floors * 112 + 250) * k * u;
  castle(G, G.X(x), G.mix(G.h + H + 20, -60 * u, p), k * u, {
    floors,
    wings: true,
    z: z * G.u,
    turn: turn + (p - 0.5) * 1.5,
  });
};
