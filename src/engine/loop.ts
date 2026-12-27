/** Running: full speed while you move, half speed while you read, nothing at all once you stop. */

import { paint } from './frame';
import { draw, queue, stir, tend, type Word } from './lettering';
import { clamp, mix } from './maths';
import { look, now, stat } from './now';
import { secs, SECTIONS, tight } from './page';
import { calm, cap, dpr, fit, setCap, vh } from './view';

export let raf = 0,
  last = 0,
  touched = 0,
  sum = 0,
  seen = 0,
  skip = false,
  trial: null | { avg: number; cap: number } = null,
  settled = false,
  beat = 0;

const INTRO = 3.8;

function tick(time: number) {
  raf = 0;
  if (now.held) return;
  const idle = (time - touched) / 1000,
    intro = calm ? 1 : (time - now.born) / 1000 / (SECTIONS[0].intro || INTRO),
    moving = Math.abs(scrollY - now.scroll) > 0.3 || intro < 1 || !!now.leaving;
  if (idle > 24 && !moving) {
    now.live = 0;
    return;
  }
  raf = requestAnimationFrame(tick);
  if (idle > 5 && !moving && (skip = !skip)) return;
  const real = clamp((time - last) / 1000, 0.001, 0.25),
    dt = Math.min(real, 0.05);
  last = time;
  const a = performance.now();
  now.clock += dt * (calm ? 0 : mix(0.2, 1, now.live));
  now.live += ((calm || idle > 20 ? 0 : 1) - now.live) * Math.min(1, dt * 2);
  if (Math.abs(scrollY - now.scroll) > vh * 2.2)
    now.scroll = scrollY - Math.sign(scrollY - now.scroll) * vh * 0.45; // long jumps cut across, so the colours never strobe
  now.scroll = calm ? scrollY : now.scroll + (scrollY - now.scroll) * (1 - Math.exp(-dt * 8));
  if (Math.abs(scrollY - now.scroll) < 0.3) now.scroll = scrollY;
  look.x += (look.tx - look.x) * Math.min(1, dt * 4);
  look.y += (look.ty - look.y) * Math.min(1, dt * 4);
  now.jaw = (0.05 + 0.07 * Math.sin(now.clock * 1.1)) * now.live;
  if (!(beat++ % 12)) tend(now.scroll / vh);
  paint(now.scroll / vh, clamp(intro), dt, tight ? scrollY : now.scroll);
  stir(dt);
  if (queue.length) {
    // one line of text at a time, the nearest first. What is not in the window yet can wait for every third frame
    const away = (t: Word) => {
      const s = secs[Math.max(0, t.sec)];
      return Math.max(s.T - now.scroll - vh, now.scroll - s.T - s.H, 0);
    };
    let next = 0;
    queue.forEach((t, i) => away(t) < away(queue[next]) && (next = i));
    if (!away(queue[next]) || beat % 3 === 0) draw(queue.splice(next, 1)[0]);
  }
  stat.cpu += (performance.now() - a - stat.cpu) * 0.05;
  // too slow for this device? draw fewer pixels, not fewer frames. If that does not help (a phone saving battery draws 30 a second whatever you do), put them back
  if (moving && time - now.born > 1500) {
    seen++;
    sum += real;
    if (seen > 20 && sum > 0.8) {
      const avg = sum / seen;
      if (trial) {
        if (avg > trial.avg * 0.88) {
          setCap(trial.cap);
          settled = true;
          fit();
        }
        trial = null;
      } else if (!settled && avg > 0.0205 && dpr > 0.8) {
        trial = { avg, cap };
        setCap(Math.max(0.8, dpr * clamp(Math.sqrt(0.0167 / avg), 0.5, 0.85)));
        fit();
      }
      seen = sum = 0;
    }
  }
}

export const wakeUp = () => {
  if (!now.art) return;
  touched = performance.now();
  if (!raf && !now.held) {
    last = touched;
    raf = requestAnimationFrame(tick);
  }
};

/** For tests: a fixed sharpness, and whether anything is being drawn. */
export const fixSharpness = (sharpness: number) => {
  settled = true;
  trial = null;
  setCap(sharpness);
  fit();
};
export const running = () => !!raf;
