/** Small sums used everywhere. */
export const PI = Math.PI;
/** Length of a line that goes x across, y down and z deep. Math.hypot does the same, ten times slower. */
export const H = (x: number, y: number, z = 0) => Math.sqrt(x * x + y * y + z * z);
export const { sin, cos, floor, abs, min, max } = Math;

/** Keeps v between a and b. */
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

/** t of the way from a to b. */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0 before a, 1 after b, a soft curve between them. */
export const ss = (a: number, b: number, x: number) => {
  x = clamp((x - a) / (b - a));
  return x * x * (3 - 2 * x);
};

/** An array of n numbers the graphics chip can read. */
export const F32 = (n: number) => new Float32Array(n);

export const $ = <T extends HTMLElement = HTMLElement>(query: string) => document.querySelector<T>(query);
