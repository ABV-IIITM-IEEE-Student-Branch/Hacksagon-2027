/* Every page, in every kind of window: it starts without errors, never scrolls sideways, no text leaves the window, and nothing floats. */
import { openBrowser, wait } from '../browser.mjs';
import { openPage, pages as all, windows } from '../site.mjs';

const look = `(() => {
  const found = [], w = innerWidth, wide = document.documentElement.scrollWidth - w;
  if (!document.body.classList.contains('live')) found.push('is not drawn');
  if (wide > 0) found.push('scrolls sideways by ' + wide + ' px');
  if (document.querySelectorAll('h1').length !== 1) found.push('needs exactly one h1');
  for (const t of scene.words) if (t.digits && t.pw && t.pw < t.cell * t.digits.length) found.push('the figure "' + t.txt + '" loses its last signs');
  const texts = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT), range = document.createRange();
  while (texts.nextNode()) {
    if (!texts.currentNode.data.trim()) continue;
    // the pages of a brochure lie side by side in a strip you can swipe, so there the strip itself must fit
    const strip = texts.currentNode.parentElement.closest('.leaves');
    if (!strip) range.selectNodeContents(texts.currentNode);
    if ([...(strip || range).getClientRects()].some((r) => r.width > 1 && (r.left < -1 || r.right > w + 1)))
      found.push('"' + texts.currentNode.data.trim().slice(0, 50) + '" leaves the window');
  }
  // The drawing follows the scroll a moment after the browser has moved the page. So what can be seen must be part of the drawing, or lie on a paper. Anything else floats
  const clear = (colour) => colour.endsWith(', 0)');
  const shows = (el, part) => {
    const s = getComputedStyle(el, part);
    if (s.visibility === 'hidden' || (part && /^(none|normal)$/.test(s.content))) return false;
    return !clear(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none'
      || (parseFloat(s.borderTopWidth) > 0 && !clear(s.borderTopColor))
      || (s.textDecorationLine !== 'none' && !clear(s.textDecorationColor));
  };
  for (const el of document.querySelectorAll('main *')) {
    const { width, height } = el.getBoundingClientRect();
    if (width < 2 || height < 2 || el.closest('.paper')) continue;
    const written = [...el.childNodes].some((node) => node.nodeType === 3 && node.data.trim()) && !clear(getComputedStyle(el).color);
    if (written || /^(img|svg|iframe|video)$/i.test(el.tagName) || [null, '::before', '::after'].some((part) => shows(el, part)))
      found.push('<' + el.tagName.toLowerCase() + ' class="' + el.className + '"> floats while you scroll');
  }
  return found.concat(window.wrong.splice(0)).slice(0, 3);
})()`;

// a sun that swells becomes the next ground, and a page opens on the colour of its first screen
const colours = `(() => {
  const name = ['ink', 'red', 'paper'], suns = scene.suns(), list = document.querySelector('main section').classList;
  const opens = list.contains('r') ? 1 : list.contains('w') ? 2 : 0;
  if (suns.length && suns[0][1] !== opens) return ['opens on ' + name[opens] + ', but its first sun stands on ' + name[suns[0][1]]];
  return suns.slice(1).flatMap(([id, ground], i) => {
    const [, before, sun, swells] = suns[i], left = swells ? sun : before;
    return ground === left ? [] : ['jumps from ' + name[left] + ' to ' + name[ground] + ' at the screen "' + id + '"'];
  });
})()`;

export async function pages(site, check) {
  const sizes = Object.entries(windows);
  const jumps = [];
  const troubles = Object.fromEntries(sizes.map(([name]) => [name, []]));
  // two browsers share the work
  await Promise.all(
    [0, 1].map(async (half) => {
      const browser = await openBrowser({ graphics: true });
      for (const address of [...all, '/nowhere'].filter((_, i) => i % 2 === half)) {
        const page = await openPage(browser, site.address + address, sizes[0][1]);
        for (const jump of await page.run(colours)) jumps.push(`${address} ${jump}`);
        for (const [name, size] of sizes) {
          await page.size(...size);
          await page.until(
            `Math.abs(scene.info().vw - ${size[0]}) < 1 && Math.abs(scene.info().vh - ${size[1]}) < 1`,
          );
          await wait(60);
          for (const moment of [0, 0.5, 1])
            await page.run(
              `scene.at(${moment} * (document.documentElement.scrollHeight / innerHeight - 1), 3)`,
            );
          for (const trouble of await page.run(look)) troubles[name].push(`${address} ${trouble}`);
        }
        await page.close();
      }
      await browser.close();
    }),
  );
  check('the colours of the screens follow each other', !jumps.length, jumps.join('; '));
  for (const [name, [width, height]] of sizes)
    check(
      `every page on ${name}, ${width} x ${height}`,
      !troubles[name].length,
      troubles[name].slice(0, 5).join('; '),
    );
}
