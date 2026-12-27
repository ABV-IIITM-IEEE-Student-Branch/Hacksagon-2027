/* The page when nobody is there, after a long visit, when the battery is low, when less motion is wanted, and when nothing can be drawn. */
import { openBrowser, wait } from '../browser.mjs';
import { openPage, pages, windows } from '../site.mjs';

// time runs eight times faster, so nobody has to wait for the page to fall asleep
const hurry = `{
  const frame = requestAnimationFrame.bind(window), now = performance.now.bind(performance);
  window.requestAnimationFrame = (f) => frame((t) => f(t * 8));
  performance.now = () => now() * 8;
}`;
const tired = `{ const frame = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => setTimeout(() => frame(f), 27); }`;
const blind = `{
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...more) { return /webgl/.test(kind) ? null : get.call(this, kind, ...more); };
}`;

const pictures = `{
  const { createTexture, deleteTexture } = WebGLRenderingContext.prototype;
  window.pictures = 0;
  WebGLRenderingContext.prototype.createTexture = function () { pictures++; return createTexture.call(this); };
  WebGLRenderingContext.prototype.deleteTexture = function (t) { if (t) pictures--; return deleteTexture.call(this, t); };
}`;

export async function quiet(site, check) {
  const browser = await openBrowser({ graphics: true });

  let page = await openPage(browser, `${site.address}/`, windows.desktop, { before: hurry });
  check(
    'a page left alone stops drawing',
    (await page.run('scene.running')) && (await page.until('!scene.running', 8000)),
  );
  const moving = await page.run(`document.getAnimations().filter((a) => a.playState === 'running').length`);
  check('and nothing else on it keeps moving', !moving, moving || '');
  await page.run('scrollTo(0, 300)');
  check('and wakes when you scroll', await page.until('scene.running', 1000));
  await page.close();

  page = await openPage(browser, `${site.address}/`, windows.phone, { before: hurry + pictures });
  const round = async () => {
    for (const address of [...pages.slice(1), pages[0]]) {
      await page.run(`document.querySelector('#menu a[href="${address}"]').click()`);
      await page.until(
        `location.pathname === '${address}' && !document.body.classList.contains('away')`,
        8000,
      );
    }
    // the photographs and the last lines of text arrive a little later
    await page.until(`!document.querySelector('main').dataset.shots || scene.G.photos()`, 4000);
    await wait(400);
    await page.send('HeapProfiler.collectGarbage');
    return [(await page.send('Runtime.getHeapUsage')).usedSize / 1048576, await page.run('window.pictures')];
  };
  const [memory, held] = await round();
  await round();
  const [memoryLater, heldLater] = await round();
  check(
    'a long visit does not pile up memory',
    memoryLater - memory < 1 && heldLater <= held + 1,
    `${memory.toFixed(1)} MB and ${held} pictures after one round of the site, ${memoryLater.toFixed(1)} MB and ${heldLater} after three`,
  );
  await page.close();

  page = await openPage(browser, `${site.address}/`, [390, 844, 2.5], { before: tired });
  const sharp = await page.run('scene.dpr');
  const seen = await page.run(`(async () => {
    const all = new Set();
    for (let y = 0, end = performance.now() + 5500; performance.now() < end; ) {
      scrollTo(0, (y += 26));
      await new Promise((r) => setTimeout(r, 16));
      all.add(scene.dpr);
    }
    return [...all];
  })()`);
  check(
    'a phone that only draws 30 times a second stays sharp',
    (await page.run('scene.dpr')) === sharp,
    seen.join(' then '),
  );
  await page.close();

  page = await openPage(browser, `${site.address}/`, windows.desktop, { calm: true });
  const before = await page.run('scene.G.t');
  await wait(700);
  check(
    'with less motion nothing moves by itself',
    (await page.run('scene.calm')) && (await page.run('scene.G.t')) === before,
  );
  await page.close();

  page = await openPage(browser, `${site.address}/themes`, windows.desktop, { before: blind });
  check(
    'without graphics every word is still there',
    await page.run(`document.body.classList.contains('flat') && [...document.querySelectorAll('main h1, main .track p')].every((e) => {
      const s = getComputedStyle(e);
      return s.visibility === 'visible' && e.getBoundingClientRect().height > 0 && !/, 0\\)$/.test(s.color);
    })`),
  );
  await browser.close();
}
