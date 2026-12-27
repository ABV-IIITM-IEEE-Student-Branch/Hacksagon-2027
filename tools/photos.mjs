/* npm run photos -- <folder> <name> [across]
   Puts every photograph of a folder, in the order of their names, on one sheet: src/pictures/<name>.webp.
   One sheet is a single download, and the canvas can show all of them at once. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, savePicture } from './browser.mjs';

const [folder, name, acrossText = '4'] = process.argv.slice(2);
const across = Number(acrossText);
if (!folder || !name || ![1, 2, 4].includes(across)) {
  console.error('Use it like this: npm run photos -- path/to/photos winners 4   (1, 2 or 4 across)');
  process.exit(1);
}
const files = readdirSync(folder)
  .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
  .sort();
if (!files.length) {
  console.error('No photographs (.jpg, .png or .webp) in ' + folder);
  process.exit(1);
}

// graphics chips want sheets whose sides are powers of two
const down = Math.ceil(files.length / across);
const height = down === 1 ? 512 : down <= 3 ? 1024 : 2048;
if (down > 6) {
  console.error(
    `${files.length} photographs do not fit on one sheet. The most is ${across * 6} with ${across} across.`,
  );
  process.exit(1);
}

const browser = await openBrowser();
const sheet = await browser.run(`(async () => {
  const c = document.createElement('canvas');
  const pen = c.getContext('2d');
  const across = ${across}, down = ${down}, w = 512, cell = ${height} / down, h = Math.min(cell, w * 2 / 3);
  c.width = across * w;
  c.height = ${height};
  pen.imageSmoothingQuality = 'high';
  for (const [i, address] of ${JSON.stringify(
    files.map((file) => {
      const kind = path.extname(file).slice(1).toLowerCase().replace('jpg', 'jpeg');
      return `data:image/${kind};base64,${readFileSync(path.join(folder, file)).toString('base64')}`;
    }),
  )}.entries()) {
    const photo = new Image();
    photo.src = address;
    await photo.decode();
    const x = (i % across) * w, y = Math.floor(i / across) * cell;
    const size = Math.max(w / photo.naturalWidth, h / photo.naturalHeight);
    const [pw, ph] = [w / size, h / size]; // the middle of the photograph that has the shape of a print
    pen.drawImage(photo, (photo.naturalWidth - pw) / 2, (photo.naturalHeight - ph) / 2, pw, ph, x, y, w, h);
  }
  return c.toDataURL('image/webp', 0.74);
})()`);
await browser.close();

const target = fileURLToPath(new URL(`../src/pictures/${name}.webp`, import.meta.url));
savePicture(target, sheet);
const share = Math.round((Math.min(height / down, 1024 / 3) / (height / down)) * 1000) / 1000;
console.log(
  `${files.length} photographs on src/pictures/${name}.webp, ${Math.round(statSync(target).size / 1024)} KB.`,
);
console.log(`On the page that shows them:
  import sheet from '../pictures/${name}.webp?url';
  photos={{ sheet, grid: [${across}, ${down}, ${share}] }}`);
