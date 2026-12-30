/* The dragon and the words: while a line can be read, the dragon does not lie on top of it. Every page is scrolled from top to end, on a phone and on a desktop. */
import { openBrowser } from '../browser.mjs';
import { openPage, pages, windows } from '../site.mjs';

// a line counts as covered when more than a quarter of it is, and it may be for half a window of scrolling: long enough for the dragon to pass
const covered = `(() => {
  const PART = 0.25, LONGEST = 0.5, STEP = 0.1;
  const { G } = scene, { u } = scene.info(), stops = scene.stops();
  const end = document.documentElement.scrollHeight / innerHeight - 1, times = new Map();
  for (let v = 0; v <= end; v += STEP) {
    scene.at(v, 4);
    // the dragon as a row of discs: its body, and four for its head
    const discs = [];
    const add = (x, y, r, z) => discs.push([x, y, r, z]);
    for (let d = 0; d < 3700; d += 60) {
      const b = G.body(d);
      add(b.x, b.y, b.r * 0.92, b.z);
    }
    const [[x0, y0, , z0], , , [x1, y1]] = discs, w = G.body(0).w * 0.69 * u, long = Math.hypot(x0 - x1, y0 - y1) || 1;
    for (const [far, r] of [[40, 90], [120, 95], [210, 80], [290, 55]])
      add(x0 + ((x0 - x1) / long) * far * w, y0 + ((y0 - y1) / long) * far * w, r * w, z0);
    for (const t of scene.words) {
      if (!t.done || t.show < 0.3 || t.sec < 0 || t.free || t.ans !== undefined || (t.runs && t.runs.length > 3)) continue;
      const left = t.x + t.pad, top = t.y + t.pad - G.oyCam();
      if (top < 60 || top + t.rh > innerHeight - 10 || left > innerWidth) continue;
      const depth = t.runs ? t.runs[2] * 300 * u : 0;
      let points = 0, hits = 0;
      for (let i = 0.5; i < 20; i++)
        for (let j = 0.5; j < 3; j++) {
          const x = left + (i / 20) * t.rw, y = top + (j / 3) * t.rh;
          points++;
          if (discs.some(([a, b, r, z]) => z > depth && (a - x) ** 2 + (b - y) ** 2 < r * r)) hits++;
        }
      if (hits / points < PART) continue;
      const name = stops[t.sec][0] + ' "' + t.txt.trim().slice(0, 40) + '"';
      times.set(name, (times.get(name) || 0) + STEP);
    }
  }
  return [...times].filter(([, long]) => long > LONGEST + 0.001).map(([name, long]) => name + ' for ' + long.toFixed(1) + ' windows');
})()`;

export async function flight(site, check) {
  // two browsers share the work
  await Promise.all(
    ['phone', 'desktop'].map(async (name) => {
      const browser = await openBrowser({ graphics: true });
      const found = [];
      for (const address of pages) {
        const page = await openPage(browser, site.address + address, windows[name]);
        for (const line of await page.run(covered)) found.push(`${address} ${line}`);
        await page.close();
      }
      await browser.close();
      check(`the dragon stays off the words, on ${name}`, !found.length, found.slice(0, 5).join('; '));
    }),
  );
}
