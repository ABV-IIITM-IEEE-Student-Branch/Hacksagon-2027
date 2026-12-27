/* Every page, in every kind of window: it starts without errors, never scrolls sideways, and no text leaves the window. */
import { openBrowser, wait } from '../browser.mjs';
import { openPage, pages as all, windows } from '../site.mjs';

const look = `(() => {
  const found = [], w = innerWidth, wide = document.documentElement.scrollWidth - w;
  if (!document.body.classList.contains('live')) found.push('is not drawn');
  if (wide > 0) found.push('scrolls sideways by ' + wide + ' px');
  if (document.querySelectorAll('h1').length !== 1) found.push('needs exactly one h1');
  const texts = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT), range = document.createRange();
  while (texts.nextNode()) {
    if (!texts.currentNode.data.trim()) continue;
    range.selectNodeContents(texts.currentNode);
    if ([...range.getClientRects()].some((r) => r.width > 1 && (r.left < -1 || r.right > w + 1)))
      found.push('"' + texts.currentNode.data.trim().slice(0, 50) + '" leaves the window');
  }
  return found.concat(window.wrong.splice(0)).slice(0, 3);
})()`;

export async function pages(site, check) {
  const sizes = Object.entries(windows);
  const troubles = Object.fromEntries(sizes.map(([name]) => [name, []]));
  // two browsers share the work
  await Promise.all(
    [0, 1].map(async (half) => {
      const browser = await openBrowser({ graphics: true });
      for (const address of [...all, '/nowhere'].filter((_, i) => i % 2 === half)) {
        const page = await openPage(browser, site.address + address, sizes[0][1]);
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
  for (const [name, [width, height]] of sizes)
    check(
      `every page on ${name}, ${width} x ${height}`,
      !troubles[name].length,
      troubles[name].slice(0, 5).join('; '),
    );
}
