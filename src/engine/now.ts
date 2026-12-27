import { calm } from './view';

/** What changes from frame to frame and is used by more than one file. */
export const now = {
  /** Seconds of animation so far. It stands still while the page sleeps. */
  clock: 0,
  /** How lively everything is: 1 while someone is here, 0 once the page sleeps. */
  live: calm ? 0 : 1,
  /** How far the dragon's jaw is open. */
  jaw: 0,
  /** The scroll position, following the real one softly. */
  scroll: 0,
  /** What the camera looks at, in the tall picture all the screens make together. */
  camera: 0,
  /** When this page opened. */
  born: 0,
  /** Set while a page is being changed, and by tests, to stop the drawing. */
  held: null as boolean | null,
  /** The sun that is swallowing the screen on the way to another page. */
  leaving: null as null | { x: number; y: number; c: number; t: number; done: (() => void) | null },
  /** The sheet with every drawing. */
  art: null as WebGLTexture | null,
  /** The page's photographs, and their grid: columns, rows, share of a cell that is picture. */
  photos: null as WebGLTexture | null,
  album: [2, 2, 0.668],
};

/** Where the pointer pulls the view: x and y now, tx and ty where they are heading. */
export const look = { x: 0, y: 0, tx: 0, ty: 0 };

/** Counted for tests: milliseconds of code, draw calls and characters per frame. */
export const stat = { cpu: 0, calls: 0, cast: 0 };
