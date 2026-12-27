/* What one frame costs, on every page. The code is timed at phone size, the way it matters most. */
import { openBrowser, wait } from '../browser.mjs';
import { openPage, pages, windows } from '../site.mjs';

const limits = {
  average: 0.6, // ms of code in an average frame
  heaviest: 1.2, // ms of code in the heaviest moment of a page
  calls: 52, // draw calls in one frame
  shapes: 650, // shapes in one frame, besides the dragon
  late: 3, // % of frames too late for 60 a second, on a processor four times slower
  start: 1000, // ms until the home page draws, on a processor four times slower
};
// Times are measured on this computer and then read as if it were the one the limits were set on, which needed 9 ms for the yardstick.
const REFERENCE = 9;

// asking the page for sizes or places in the middle of a frame makes the browser lay everything out again
const spy = `{
  window.asked = new Map();
  const note = (what) => asked.set(what, (asked.get(what) || 0) + 1);
  const wrap = (thing, name) => {
    const old = Object.getOwnPropertyDescriptor(thing, name);
    if (old && old.get) Object.defineProperty(thing, name, { ...old, get() { note(name); return old.get.call(this); } });
    else if (old) Object.defineProperty(thing, name, { ...old, value(...all) { note(name); return old.value.apply(this, all); } });
  };
  for (const name of ['getBoundingClientRect', 'getClientRects', 'clientWidth', 'clientHeight', 'scrollHeight', 'scrollWidth']) wrap(Element.prototype, name);
  for (const name of ['offsetWidth', 'offsetHeight', 'offsetTop', 'offsetLeft', 'innerText']) wrap(HTMLElement.prototype, name);
  wrap(window, 'getComputedStyle');
}`;

// the code of a frame, at 14 moments of the page: the quickest of five tries, so other programs do not count
const measure = `(async () => {
  const end = document.documentElement.scrollHeight / innerHeight - 1, code = [], reads = {};
  for (let k = 0; k < 14; k++) {
    const v = (k / 13) * end;
    scene.at(v, 3);
    await new Promise((r) => setTimeout(r, 4));
    asked.clear();
    let best = 1e9;
    for (let j = 0; j < 5; j++) {
      const from = performance.now();
      for (let n = 0; n < 8; n++) scene.at(v, 3 + n * 0.016);
      best = Math.min(best, (performance.now() - from) / 8);
    }
    code.push(best);
    for (const [name, times] of asked) reads[name] = (reads[name] || 0) + times;
  }
  return { code, reads };
})()`;

// what the graphics card is asked to do, at 60 moments
const count = `(() => {
  const end = document.documentElement.scrollHeight / innerHeight - 1;
  let calls = 0, shapes = 0;
  for (let k = 0; k < 60; k++) {
    scene.at((k / 59) * end, 3);
    calls = Math.max(calls, scene.stat.calls);
    shapes = Math.max(shapes, scene.stat.cast);
  }
  return { calls, shapes };
})()`;

// real frames, while the page scrolls from top to end
const film = `(async () => {
  scene.go();
  const late = [], end = document.documentElement.scrollHeight - innerHeight, from = performance.now();
  await new Promise((done) => {
    let last = from;
    const next = (time) => {
      late.push(time - last > 17.5);
      last = time;
      scrollTo(0, Math.min(end, ((time - from) / 4500) * end));
      time - from < 4500 ? requestAnimationFrame(next) : done();
    };
    requestAnimationFrame(next);
  });
  return (100 * late.slice(4).filter(Boolean).length) / (late.length - 4);
})()`;

const clock = `Object.defineProperty(window, 'ok', { get() { return this.drew; }, set(v) { this.drew = v; this.drewAt = performance.now(); } });`;
const cardName = `(() => { const gl = document.createElement('canvas').getContext('webgl'), more = gl.getExtension('WEBGL_debug_renderer_info'); return more ? gl.getParameter(more.UNMASKED_RENDERER_WEBGL) : ''; })()`;

// the same sum on every computer, so the limits mean the same on all of them
const yardstick = `(() => {
  let best = 1e9;
  for (let j = 0; j < 12; j++) {
    const from = performance.now();
    let a = 0;
    for (let i = 1; i < 3e5; i++) a += Math.sin(i) * Math.sqrt(i) + Math.hypot(a, i) * 1e-9;
    if (a !== 0.5) best = Math.min(best, performance.now() - from);
  }
  return best;
})()`;

export async function speed(site, check) {
  const browser = await openBrowser({ graphics: true });
  let page = await openPage(browser, `${site.address}/brochure`, windows.phone);
  const pace = (await page.run(yardstick)) / REFERENCE;
  const name = await page.run(cardName);
  await page.close();

  const list = [];
  for (const address of pages) {
    page = await openPage(browser, site.address + address, windows.phone, { before: spy });
    const { code, reads } = await page.run(measure);
    const small = await page.run(count);
    await page.size(...windows.desktop);
    await page.until(`scene.info().vw === ${windows.desktop[0]}`);
    const large = await page.run(count);
    list.push({
      address,
      average: code.reduce((a, b) => a + b) / code.length / pace,
      heaviest: Math.max(...code) / pace,
      calls: Math.max(small.calls, large.calls),
      shapes: Math.max(small.shapes, large.shapes),
      reads: Object.entries(reads).map(([what, times]) => `${address} ${what} ${times} times`),
    });
    await page.close();
  }
  const most = (what, unit, digits = 0) => {
    const worst = list.reduce((a, b) => (b[what] > a[what] ? b : a));
    return [
      worst[what] <= limits[what],
      `${worst[what].toFixed(digits)}${unit} on ${worst.address}, ${limits[what]}${unit} at most`,
    ];
  };
  check('the code of an average frame', ...most('average', ' ms', 2));
  check('the code of the heaviest moment', ...most('heaviest', ' ms', 2));
  check('draw calls', ...most('calls', ''));
  check('shapes', ...most('shapes', ''));
  const reads = list.flatMap((one) => one.reads);
  check('no frame asks the page for its layout', !reads.length, reads.join(', '));

  if (/SwiftShader|llvmpipe|Basic Render/i.test(name)) {
    check('real frames were not timed: this computer draws without a graphics card', true);
  } else {
    for (const address of [...list]
      .sort((a, b) => b.average - a.average)
      .slice(0, 2)
      .map((one) => one.address)) {
      page = await openPage(browser, site.address + address, windows.phone, { slow: 4 });
      await wait(1200);
      const late = await page.run(film);
      check(
        `${address} on a processor four times slower`,
        late <= limits.late,
        `${late.toFixed(1)}% of frames late, ${limits.late}% at most`,
      );
      await page.close();
    }
  }
  page = await openPage(browser, `${site.address}/`, windows.phone, { slow: 4, before: clock });
  const start = (await page.run('drewAt')) / pace;
  check(
    'the home page draws, on a processor four times slower',
    start <= limits.start,
    `after ${Math.round(start)} ms, ${limits.start} at most`,
  );
  await browser.close();
}
