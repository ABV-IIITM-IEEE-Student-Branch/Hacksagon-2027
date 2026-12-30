/* npm run drawings: draws every character and writes src/pictures/ink.webp, src/engine/draw/sheet.ts and the catalogue in docs/pictures */
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openBrowser, savePicture } from '../browser.mjs';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const code = [
  'pen.js',
  'animals.js',
  'people.js',
  'castle.js',
  'rewards.js',
  'signs.js',
  'sheet.js',
  'catalogue.js',
]
  .map((file) => readFileSync(here(file), 'utf8'))
  .join('\n');
const pictures = Object.fromEntries(
  ['head', 'pagoda', 'cloud'].map((name) => [
    name,
    'data:image/png;base64,' + readFileSync(here(`source/${name}.png`)).toString('base64'),
  ]),
);

const typeface = readFileSync(here('../../src/fonts/league-gothic.woff2')).toString('base64');

const browser = await openBrowser();
const { sheet, places, left, full, catalogue } = await browser.run(`(async () => {
  ${code}
  document.fonts.add(await new FontFace('League Gothic', 'url(data:font/woff2;base64,${typeface})').load());
  const pictures = {};
  for (const [name, address] of Object.entries(${JSON.stringify(pictures)})) {
    pictures[name] = new Image();
    pictures[name].src = address;
    await pictures[name].decode();
  }
  const made = await makeSheet(pictures);
  return { ...made, catalogue: await makeCatalogue(made.sheet, made.places) };
})()`);
await browser.close();

if (left.length) {
  console.error(
    'No room on the sheet for: ' + left.join(', ') + '. Make something smaller in SCALE, in sheet.js.',
  );
  process.exit(1);
}
savePicture(here('../../src/pictures/ink.webp'), sheet);
savePicture(here('../../docs/pictures/drawings.webp'), catalogue);
writeFileSync(
  here('../../src/engine/draw/sheet.ts'),
  `/** Where each drawing is on src/pictures/ink.webp: x, y, width, height on the sheet; left, top of that cut in the drawing; width, height of the whole drawing; scale. Written by \`npm run drawings\`. */
export const RECT: Record<string, number[]> = {
${Object.entries(places)
  .map(([name, place]) => `  ${name}: [${place.join(', ')}],`)
  .join('\n')}
};
`,
);
const size = Math.round(statSync(here('../../src/pictures/ink.webp')).size / 1024);
console.log(`${Object.keys(places).length} drawings, sheet ${full}% full, ${size} KB`);
