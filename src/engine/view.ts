import { $ } from './maths';

/** The window: its size, the units everything is measured in, and the canvas. */

/** Someone asked their device for less motion. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A device with little memory or few cores gets fewer pixels and fewer slices. */
const memory = (navigator as { deviceMemory?: number }).deviceMemory;
export const weak = (memory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;

/** The three colours: ink, red, paper. */
export const COL = [
  [13 / 255, 13 / 255, 13 / 255],
  [176 / 255, 18 / 255, 27 / 255],
  [1, 1, 1],
];

/** The window in pixels, and how many canvas pixels each of them gets. */
export let vw = 1,
  vh = 1,
  dpr = 1;
/** Tall like a phone, and square or tall. */
export let tall = false,
  slim = false;
/** Pages are laid out on 1440 x 900. fx and fy stretch that to the window; u is the size of drawings, uc the size of things measured from the middle, uk the castle's. */
export let fx = 1,
  fy = 1,
  u = 1,
  uc = 1,
  uk = 1;
/** The middle of the window, how far the eye is from the page, and the dragon's size. */
export let cx = 0,
  cy = 0,
  f = 1200,
  k0 = 0.62;
/** Where the eye is. It leans a little with the pointer. */
export let ex = 0,
  ey = 0;
export const lookFrom = (x: number, y: number) => {
  ex = x;
  ey = y;
};

// a budget of pixels, so small screens stay sharp and huge ones stay fast
const budget = weak ? 1.4e6 : 6e6;
const sharpest = (w: number, h: number) => Math.max(1, Math.sqrt(budget / (w * h)));
export let cap = 2.5;
export const setCap = (sharpness: number) => {
  cap = sharpness;
};

export const cv = $<HTMLCanvasElement>('#gl')!; // sized before the graphics chip is asked for anything, so nothing has to wait for it
{
  const w = document.documentElement.clientWidth,
    h = $('#probe')!.offsetHeight,
    d = Math.min(devicePixelRatio || 1, cap, sharpest(w, h));
  cv.width = Math.round(w * d);
  cv.height = Math.round(h * d);
}

/** Missing on devices that cannot draw. main.ts then leaves the plain page as it is. */
export const gl = cv.getContext('webgl', {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
  powerPreference: 'low-power',
})!;
cv.addEventListener('webglcontextlost', (e) => e.preventDefault());
cv.addEventListener('webglcontextrestored', () => location.reload()); // phones drop the canvas when you switch apps

export function fit() {
  dpr = Math.min(devicePixelRatio || 1, cap, sharpest(vw, vh));
  const w = Math.round(vw * dpr),
    h = Math.round(vh * dpr);
  if (cv.width !== w) cv.width = w;
  if (cv.height !== h) cv.height = h;
}

export function measureWindow() {
  vw = document.documentElement.clientWidth;
  vh = $('#probe')!.offsetHeight;
  fx = vw / 1440;
  fy = vh / 900;
  const lo = Math.min(fx, fy),
    hi = Math.max(fx, fy);
  u = lo ** 0.6 * hi ** 0.4;
  uc = Math.min(fx * 1.72, fy);
  tall = vw / vh < 0.75;
  slim = vw / vh < 1.1;
  uk = tall ? Math.min(uc, fy * 0.5) : uc;
  f = 1200 * u;
  cx = vw / 2;
  cy = vh / 2;
  k0 = 0.62 * u;
  fit();
}
