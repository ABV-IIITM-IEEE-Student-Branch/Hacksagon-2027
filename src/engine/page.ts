/** The page as the engine sees it: its screens one under the other, and a camera that waits on each of them. */

import type { Point, PointOptions, Screen } from './types';
import { $, clamp } from './maths';
import { screens } from './screens/index';
import { cx, cy, fx, fy, slim, tall, uk, vh } from './view';

/** A screen on the page. T and H: where it starts and how long it is, in the page. O and h: the same in the picture. */
export interface Place {
  el: HTMLElement;
  T: number;
  H: number;
  h: number;
  O: number;
  on?: boolean;
}
export let SECTIONS: (Screen & { id: string; paint: number[] | null })[] = [];
/** The page has ordinary text over the canvas, so the camera follows the scroll exactly. */
export let tight = false;

// tight: the page has ordinary text over the canvas, so the camera follows the scroll exactly
/** Reads which screens this page has. */
export const enlist = () => {
  tight = $('main')!.dataset.tight !== undefined;
  SECTIONS = [...document.querySelectorAll<HTMLElement>('main section')].map((el) => {
    const d = el.dataset,
      q = screens[d.s!] || { points: [] };
    return { ...q, id: d.s!, suns: q.suns || [], paint: d.g === undefined ? null : [+d.g, +d.n!] };
  });
};

export let secs: Place[] = [];

/** Where the camera is when the page is scrolled to y. */
export const cam = (y: number) => {
  if (y <= 0) return 0;
  let i = secs.length - 1;
  while (i && y < secs[i].T) i--;
  const s = secs[i],
    n = s.T - y,
    st = vh - s.h;
  return s.O - (n >= st ? n : Math.min(st, s.T + s.H - s.h - y));
};

/** Stretches where the world sinks while the text scrolls on, as on the way up the castle: from, to, how far. */
let climbs: number[][] = [];

export const ramp = (t: number) =>
    t <= 0
      ? 0
      : t >= 1
        ? 1
        : t < 0.12
          ? (t * t) / 0.2112
          : t > 0.88
            ? 1 - (1 - t) ** 2 / 0.2112
            : (t - 0.06) / 0.88,
  rise = (y: number) => {
    let r = 0;
    for (const k of climbs) r += k[2] * ramp((y - k[0]) / (k[1] - k[0]));
    return r;
  };

export function layOut() {
  let O = 0;
  secs = [...document.querySelectorAll<HTMLElement>('main section')].map((el) => {
    const h = el.querySelector<HTMLElement>('.in')!.offsetHeight,
      s = { el, T: el.offsetTop, H: el.offsetHeight, h, O };
    O += h;
    return s;
  });
  climbs = [];
  SECTIONS.forEach((q, i) => {
    if (q.lift) {
      const [a, b, sink] = q.lift(about(i));
      climbs.push([secs[i].T + a * vh, secs[i].T + b * vh, (b - a) * vh + sink]);
    }
  });
}

/** What a screen can ask about itself when its flight depends on its text. */
export // for screens whose length depends on their text: pin(element, across, down, depth) is a point on that element, reached when it is mid-screen
const about = (i: number) => {
  const s = secs[i],
    top = s.el.querySelector('.in')!.getBoundingClientRect().top;
  return {
    /** The screen's own height and how long it stays, in windows. */
    n: s.h / vh,
    H: s.H / vh,
    tall,
    slim,
    uk,
    vh,
    /** Longer than the window: it scrolls instead of waiting. */
    flow: s.h > vh * 1.2,
    /** How far the world has sunk when this screen is scrolled q windows. */
    fall: (q: number) => rise(s.T + q * vh) - rise(s.T) - cam(s.T + q * vh) + s.O,
    /** Every element of this screen that fits a CSS selector. */
    all: (q: string) => [...s.el.querySelectorAll(q)],
    /** A point on an element: across and down it from 0 to 1, at depth z, reached when it is mid-window. */
    pin: (el: Element, ax: number, ay: number, z: number, o: PointOptions = {}) => {
      const r = el.getBoundingClientRect(),
        y = r.top - top + ay * r.height,
        k = o.at === undefined ? clamp(y / vh - 0.5, -0.45, s.h / vh - 0.55) : o.at,
        q: PointOptions = { at: k, ...o };
      if (o.v === true) q.v = k - (o.early || 0);
      return <Point>[
        (r.left + ax * r.width - cx) / (fx * (tall ? 0.88 : 1)) + 720,
        (y - k * vh - cy) / fy + 450,
        z,
        q,
      ];
    },
  };
};
