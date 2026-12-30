/* Takes pictures of the built site and puts them side by side, so you can see a change on every kind of window.

   npm run look                                every page, on a desktop and a phone
   npm run look -- /team                       one page, from top to end
   npm run look -- /team 0.3 0.35              at these moments: 0 is the top, 1 the end
   npm run look -- /team --on=tablet,sideways  in these windows
   npm run look -- / --on=360x640 --time=7     in a window of your own, after 7 seconds of animation

   The pictures go to looks/. */
import { mkdirSync } from 'node:fs';
import { openBrowser, savePicture, wait } from './browser.mjs';
import { openPage, openSite, pages, windows } from './site.mjs';

const words = process.argv.slice(2);
const option = (name, otherwise) =>
  words.find((word) => word.startsWith(`--${name}=`))?.slice(name.length + 3) ?? otherwise;
// Git Bash on Windows turns /team into C:/Program Files/Git/team, so only the last part counts
const asked = words.filter((word) => /[/\\]/.test(word) && !word.startsWith('--'));
const which = asked.map((word) => pages.find((page) => page !== '/' && word.endsWith(page)) ?? '/');
const moments = words.filter((word) => /^[\d.]+$/.test(word)).map(Number);
const list = which.length ? which : pages;
const evenly = (n) => Array.from({ length: n }, (_, i) => +(i / (n - 1)).toFixed(3));
const seconds = +option('time', 4);

const site = await openSite(option('site'));
const browser = await openBrowser({ graphics: true });
mkdirSync('looks', { recursive: true });

for (const name of option('on', 'desktop,phone').split(',')) {
  const size = windows[name] ?? [...name.split('x').map(Number), 1];
  const rows = [];
  for (const address of list) {
    const page = await openPage(browser, site.address + address, size, { guests: true });
    const row = [];
    for (const moment of moments.length ? moments : evenly(list.length > 1 ? 5 : 8)) {
      const show = `scene.at(${moment} * (document.documentElement.scrollHeight / innerHeight - 1), ${seconds})`;
      await page.run(show);
      // photographs arrive a little later than the rest
      await page.until(`!document.querySelector('main').dataset.shots || scene.G.photos()`, 4000);
      await wait(260);
      await page.run(show);
      row.push([`${address}  ${moment}`, await page.picture()]);
    }
    const wrong = await page.run('window.wrong.join(" | ")');
    if (wrong) console.log(`${address} on ${name}: ${wrong}`);
    rows.push(row);
    await page.close();
  }

  // as large as fits in about 1900 pixels across
  const across = Math.min(rows[0].length, size[0] > size[1] ? (list.length > 1 ? 5 : 3) : 8);
  const width = Math.min(size[0], Math.floor(1900 / across));
  const sheet = await browser.page();
  await sheet.size(across * (width + 8) + 8, 800);
  await sheet.run(`document.body.style.cssText = 'margin:0;padding:4px;background:#777;font:13px sans-serif;color:#fff';
    document.body.innerHTML = ${JSON.stringify(
      `<div style="display:grid;grid-template-columns:repeat(${across},${width}px);gap:8px">` +
        rows
          .flat()
          .map(
            ([label, data]) =>
              `<figure style="margin:0"><img width=${width} src="data:image/jpeg;base64,${data}"><figcaption>${label}</figcaption></figure>`,
          )
          .join('') +
        '</div>',
    )};
    Promise.all([...document.images].map((image) => image.decode()))`);
  const height = 8 + (await sheet.run('Math.ceil(document.body.firstChild.getBoundingClientRect().height)'));
  const { data } = await sheet.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: across * (width + 8) + 8, height, scale: 1 },
  });
  const file = `looks/${which.length === 1 ? which[0].slice(1) || 'home' : 'pages'}-${name}.png`;
  savePicture(file, 'data:,' + data);
  console.log(file);
  await sheet.close();
}
await browser.close();
site.close();
