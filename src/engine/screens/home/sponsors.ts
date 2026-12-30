import { RECT } from '../../draw/sheet';
import { min, sin } from '../../maths';
import type { Stage } from '../../stage';
import { INK, RED, type Screen } from '../../types';
import { stars } from '../kit';

/** The banners along the road, from the first you pass to the last before the gate. Their words are drawings on the sheet, see tools/drawings/signs.js. */
const WORDS = ['signPartners', 'signSilver', 'signGold', 'signDiamond', 'signPlatinum', 'signTitle'];

/** The road. Wide windows have a pair of banners for every word, phones one at a time, left and right in turn, because two would not leave room between them.
    half: from the middle of the road to a pole. long, wide: the cloth. step: from one banner to the next. far: where the first one stands. way: how far we travel. */
const WIDE = {
  k: 1,
  half: 560,
  ground: 380,
  pole: 660,
  long: 400,
  wide: 208,
  step: 640,
  far: -800,
  way: 3500,
};
const TALL = {
  k: 1.5,
  half: 285,
  ground: 350,
  pole: 580,
  long: 400,
  wide: 180,
  step: 520,
  far: -230,
  way: 2750,
};

const EYE = 1200;
/** The middle of the road at the horizon, one unit in pixels, and the road itself. Set once in every frame. */
let hx = 0,
  hy = 0,
  k = 1,
  road = WIDE;

/** A cloth that waves on its pole. e0, e1: from which height to which, 0 its top and 1 its foot. m: a margin round it. */
const wave = (
  G: Stage,
  col: string,
  x: number,
  y: number,
  s: number,
  dir: number,
  e0: number,
  e1: number,
  m: number,
  z: number,
  at: number,
) =>
  G.cloth(
    col,
    e1 - e0 > 0.5 ? 10 : 1,
    (j: number, o: number[]) => {
      const e = e0 + ((e1 - e0) * j) / (e1 - e0 > 0.5 ? 10 : 1),
        blow = sin(G.t * 2.1 - e * 4 + z * 0.01) * 12 * s * e,
        pole = x - dir * m + blow * 0.25,
        free = x + dir * (road.wide * s + m) + blow;
      o[0] = min(pole, free);
      o[2] = pole + free - o[0];
      o[1] = o[3] = y + (road.long * e + (j ? m / s : -m / s) * (m ? 1 : 0)) * s;
    },
    at,
  );

const banner = (G: Stage, word: string, side: number, z: number) => {
  if (z > EYE * 0.72 || z < -7200) return;
  const s = (k * EYE) / (EYE - z),
    { u } = G,
    x = hx + side * road.half * s,
    foot = hy + road.ground * s,
    top = foot - road.pole * s,
    dir = -side,
    cloth = x + dir * 9 * s,
    y = top + 26 * s,
    fade = G.clamp((-z - 500) / 9000),
    d = z * u;
  if (x - road.wide * s > G.w || x + road.wide * s < 0) return;
  G.style(fade, 1, 1);
  G.box('ink', x - 5.5 * s, top - 8 * s, 11 * s, foot - top + 8 * s, d - 3);
  G.box('paper', x - 1.8 * s, top - 4 * s, 3.6 * s, foot - top, d - 2.9);
  // the bar that holds the cloth open, and its red knobs
  G.box('ink', min(x, x + dir * (road.wide + 22) * s), y - 9 * s, (road.wide + 22) * s, 7 * s, d - 2);
  G.box('red', x - 9 * s, top - 14 * s, 18 * s, 14 * s, d - 1);
  G.box('red', x + dir * (road.wide + 20) * s - 5 * s, y - 13 * s, 10 * s, 15 * s, d - 1);
  wave(G, 'ink', cloth, y, s, dir, 0, 1, 4.5 * s, z, d);
  wave(G, 'paper', cloth, y, s, dir, 0, 1, 0, z, d + 0.3);
  G.style(fade);
  wave(G, 'red', cloth, y, s, dir, 0.075, 0.11, 0, z, d + 0.6);
  wave(G, 'red', cloth, y, s, dir, 0.865, 0.9, 0, z, d + 0.6);
  const e = 0.485,
    blow = sin(G.t * 2.1 - e * 4 + z * 0.01) * 12 * s * e;
  G.put(
    word,
    cloth + (dir * road.wide * s) / 2 + blow * 0.62,
    y + road.long * e * s,
    d + 0.9,
    (road.wide * 0.8 * s) / (RECT.signPlatinum[6] / RECT.signPlatinum[8]),
  );
};

/** down the road of banners, through the gate, towards the sun */
export const sponsors: Screen = {
  rest: 0.8,
  points: [
    // we ride behind it down the road
    [1010, 1010, 300, { at: 0, N: [1240, 980, 260] }],
    [985, 800, 60, { at: 0, N: [1130, 810, 40] }],
    [860, 672, -340, { at: 0, v: -0.05, N: [880, 700, -340] }],
    [690, 606, -800, { at: 0, N: [610, 630, -800] }],
    [600, 560, -1300, { at: 0, N: [520, 575, -1300] }],
    [700, 530, -1800, { at: 0, v: 0.8, N: [700, 536, -1800] }],
    [830, 506, -2300, { at: 0, N: [860, 510, -2300] }],
    [800, 484, -2800, { at: 0, N: [820, 486, -2800] }],
    [700, 462, -3300, { at: 0, v: 1.6, N: [690, 464, -3300] }],
    [720, 432, -4100, { at: 0 }],
    [820, 345, -4300, { at: 0.3 }],
  ],
  suns: [{ ground: INK, sun: RED, x: 720, y: 424, r: 58, z: -6600, ball: [-0.4, 0.1], swell: [1.9, 2.5] }],
  draw(G) {
    const { u, q } = G,
      go = G.clamp((q + 0.35) / 2.3);
    road = G.tall ? TALL : WIDE;
    k = u * road.k;
    hx = G.w / 2;
    hy = G.Y(424);
    stars(G, 40, 20, 420, 0.8);
    // the road: two edges that meet at the horizon, and boards that pass below us
    const edge = road.half * 0.62,
      way = go * road.way;
    G.style(0.35);
    for (const s of [-1, 1])
      G.rope(
        'paper',
        hx + s * edge * k * 1.8,
        hy + road.ground * k * 1.8,
        hx + s * edge * k * 0.14,
        hy + road.ground * k * 0.14,
        2 * u,
        -7400 * u,
      );
    for (let i = 0; i < 16; i++) {
      const z = 420 - ((i * 330 - (way % 330) + 5280) % 5280),
        s = (k * EYE) / (EYE - z);
      G.style(G.clamp(0.3 - z / 5200));
      G.box('paper', hx - edge * s, hy + road.ground * s, 2 * edge * s, 2.4 * s, -7390 * u);
    }
    for (let i = 0; i < WORDS.length; i++) {
      const z = road.far - i * road.step + way;
      if (G.tall) banner(G, WORDS[i], i % 2 ? 1 : -1, z);
      else for (const side of [-1, 1]) banner(G, WORDS[i], side, z - (side > 0 ? 60 : 0));
    }
    // the gate stands behind the last banner
    const z = road.far - WORDS.length * road.step - 500 + way,
      s = (k * EYE) / (EYE - z);
    G.style(G.clamp(-z / 12000), 1, 1);
    G.put('gate', hx, hy + road.ground * s, z * u, 2.5 * s, 0, 1, 0.5, 1);
    G.style();
  },
};
