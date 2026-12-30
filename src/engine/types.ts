/** What a screen is made of. Hover any of these names in your editor to read what it means. */
import type { Stage } from './stage';
import type { about } from './page';

export type { Stage };

/** The three colours. */
export const INK = 0;
export const RED = 1;
export const PAPER = 2;
export type Colour = typeof INK | typeof RED | typeof PAPER;

export type Place3 = [x: number, y: number, z: number];

export interface PointOptions {
  /** How far this screen has been scrolled, in windows, when the head must be here. Points without one are timed automatically. `true`: when the element it is pinned to is mid-window. */
  v?: number | boolean;
  /** With `v: true`: how much earlier, in windows. */
  early?: number;
  /** Read x and y as seen when this screen has come this far, instead of when the head arrives. */
  at?: number;
  /** The way the head faces while it hovers: x, y, z. */
  look?: Place3;
  /** Which side the spine is on: 1 left of travel, -1 right of it, 0 up. */
  n?: number;
  /** 1: measured from the middle of the window, so circles stay circles. 2: the same, squeezed to fit narrow windows. */
  c?: number;
  /** Another place for squarish windows, and for tall ones such as phones. */
  S?: Place3;
  N?: Place3;
  /** Another place for tall windows, drawn on a sheet of 390 x 844 like a phone, so that a loop there keeps its shape. */
  P?: Place3;
  /** The dragon's size here, 1 is normal. */
  m?: number;
  /** How much the body waves here. */
  a?: number;
  /** 1: count `v` and `at` from the last window of a tall screen. */
  b?: number;
  /** 1: a true place in space, for flying round a building. */
  w?: number;
  /** 1: fixed to the world while the camera climbs. */
  fix?: number;
}

/** Where the dragon's head passes. x and y on a window of 1440 x 900; z is depth: 0 is the lettering, minus is behind it and smaller, plus in front and bigger. */
export type Point = [x: number, y: number, z: number, options?: PointOptions];

/** A sun. It swells until it is the ground of the next screen. */
export interface Sun {
  ground: Colour;
  sun: Colour;
  z: number;
  x?: number;
  y?: number;
  r?: number;
  /** 1: measured from the middle of the window. */
  c?: number;
  /** Where it travels: [windows scrolled, x, y, radius]. */
  way?: number[][];
  /** It rides ahead of the dragon as a pearl: when it starts to settle, and when it has. */
  ball?: number[];
  /** When it starts to swell, and when it fills the window. */
  swell?: number[];
  /** When it takes over from the sun before it, if that one does not swell. */
  from?: number;
  /** Changes for tall and for squarish windows. */
  N?: Partial<Sun>;
  S?: Partial<Sun>;
}

/** One piece of a model: a surface, an inked edge, or a flat drawing that stands in space. */
export interface Part {
  kind: 'surface' | 'edge' | 'drawing';
  /** Its drawing on the sheet, or the plain colour 'ink', 'red' or 'paper'. */
  name: string;
  /** How many slices a surface has, or stretches an edge. */
  n: number;
  /** Points: across, up and deep, in the model's own units. A surface has two for every slice, its upper and its lower edge. */
  at: Float32Array;
  /** Its lowest and highest point, so it can be skipped when it is outside the window. */
  lo: number;
  hi: number;
  /** The side it belongs to: 0 front, 1 right, 2 back, 3 left. On a corner: this side and the one before it. */
  side: number;
  corner: boolean;
  /** It is drawn while its side looks at you at least this much: 1 straight at you, 0 edge on, -1 away. */
  least: number;
  /** How much nearer than its real depth it is sorted, in pixels and in units. */
  near: number;
  nearer: number;
  /** 'dark' tiles and the 'lit' ones over them follow the light. The 'left' and 'right' slope of a gable are either one or the other. */
  light: '' | 'dark' | 'lit' | 'left' | 'right';
  /** How thick an edge is, or how large a drawing. */
  size: number;
  /** The part of the drawing a surface shows, from top 0 to bottom 1. */
  v0: number;
  v1: number;
  /** For drawings: where it is held (0 top, 1 bottom), how far it swings, how fast, and where in the swing it starts. */
  held: number;
  swing: number;
  pace: number;
  phase: number;
}

/** Something that stands in space. It is worked out once, then only turned and placed. */
export interface Model {
  parts: Part[];
  /** How far it reaches from its middle, in units. */
  reach: number;
}

/** What a flight can ask about its own page, for screens as long as their text. */
export type About = ReturnType<typeof about>;

export interface Screen {
  points: Point[] | ((page: About) => Point[]);
  suns?: Sun[] | ((page: About) => Sun[]);
  /** Seconds the dragon takes to arrive when this is the first screen. */
  intro?: number;
  /** For people who asked for less motion: the moments, in windows scrolled, shown as still pictures. */
  rest?: number;
  rest2?: number;
  /** The camera climbs here: from, to, and how many pixels the world sinks. */
  lift?: (page: About) => number[];
  /** Draws the characters, every frame this screen is in view. G.q is how far it has been scrolled, G.t the time in seconds. */
  draw?(G: Stage): void;
  /** Runs once when the page opens: what people can touch. */
  wire?(G: Stage, wake: () => void): void;
}
