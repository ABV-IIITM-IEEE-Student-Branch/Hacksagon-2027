/* npm run brochure -- <folder> <name>
   Turns the pages of a brochure into pictures a phone can load quickly, one by one: src/pictures/<name>/01.webp, 02.webp and so on.
   In Canva: Share, Download, PNG, all pages. Put the files in a folder of their own; they are taken in the order of their names. */
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, savePicture } from './browser.mjs';

const WIDE = 1000; // as sharp as they are ever shown
const [folder, name] = process.argv.slice(2);
if (!folder || !/^[\w-]+$/.test(name ?? '')) {
  console.error('Use it like this: npm run brochure -- path/to/pages sponsor-brochure');
  process.exit(1);
}
const number = new Intl.Collator('en', { numeric: true }); // 2 before 10
const files = readdirSync(folder)
  .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
  .sort(number.compare);
if (!files.length) {
  console.error('No pages (.png, .jpg or .webp) in ' + folder);
  process.exit(1);
}

const target = fileURLToPath(new URL(`../src/pictures/${name}/`, import.meta.url));
mkdirSync(target, { recursive: true });
for (const old of readdirSync(target)) if (/^\d+\.webp$/.test(old)) rmSync(path.join(target, old));

const browser = await openBrowser();
let total = 0;
for (const [i, file] of files.entries()) {
  const kind = path.extname(file).slice(1).toLowerCase().replace('jpg', 'jpeg');
  const address = `data:image/${kind};base64,${readFileSync(path.join(folder, file)).toString('base64')}`;
  const picture = await browser.run(`(async () => {
    const page = new Image();
    page.src = ${JSON.stringify(address)};
    await page.decode();
    const c = document.createElement('canvas');
    c.width = ${WIDE};
    c.height = Math.round((${WIDE} * page.naturalHeight) / page.naturalWidth);
    const pen = c.getContext('2d');
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(page, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', 0.7);
  })()`);
  const out = path.join(target, `${String(i + 1).padStart(2, '0')}.webp`);
  savePicture(out, picture);
  total += statSync(out).size;
}
await browser.close();
console.log(
  `${files.length} pages in src/pictures/${name}, ${Math.round(total / files.length / 1024)} KB each on average.`,
);
