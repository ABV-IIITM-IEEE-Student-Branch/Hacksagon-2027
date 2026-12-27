/* What a visitor downloads, in KB as it travels, and whether every link leads somewhere. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const limits = {
  engine: 45, // all the JavaScript
  page: 12, // the words and styles of one page
  fonts: 60,
  drawings: 200, // the sheet with every character
  photographs: 300, // one sheet of photographs
  logo: 16,
  visit: 450, // a first visit to the home page, everything included
};

const KB = (bytes) => +(bytes / 1024).toFixed(1);
const size = (file) => statSync(`dist/${file}`).size;
const packed = (file) => gzipSync(readFileSync(`dist/${file}`), { level: 9 }).length;

export async function files(site, check) {
  const all = readdirSync('dist', { recursive: true }).map((file) => String(file).replaceAll('\\', '/'));
  const ending = (...ends) => all.filter((file) => ends.some((end) => file.endsWith(end)));
  const html = ending('.html');
  const total = (list, measure) => list.reduce((sum, file) => sum + measure(file), 0);
  const within = (what, bytes, limit) =>
    check(what, KB(bytes) <= limit, `${KB(bytes)} of ${limit} KB at most`);

  const scripts = ending('.js');
  const engine = total(scripts, packed);
  check('one script, shared by every page', scripts.length === 1, scripts.length);
  within('the engine', engine, limits.engine);
  const largest = html.sort((a, b) => packed(b) - packed(a))[0];
  within(`the largest page, ${largest}`, packed(largest), limits.page);
  const fonts = total(ending('.woff2'), size);
  within('fonts', fonts, limits.fonts);
  within('the drawings', size('assets/ink.webp'), limits.drawings);
  for (const sheet of ['prints', 'winners'])
    within(`photographs, ${sheet}`, size(`assets/${sheet}.webp`), limits.photographs);
  const logo = all.filter((file) => file.startsWith('assets/logos/') && /\.\w+$/.test(file));
  const heaviest = logo.sort((a, b) => size(b) - size(a))[0];
  within(`the heaviest logo, ${heaviest.split('/').pop()}`, size(heaviest), limits.logo);
  const pictures = ['ink', 'wordmark', 'prints'].reduce((sum, name) => sum + size(`assets/${name}.webp`), 0);
  within('a first visit to the home page', packed('index.html') + engine + fonts + pictures, limits.visit);

  const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'));
  const names = Object.keys(dependencies);
  check('no library but Astro', names.join() === 'astro', names.join(', '));

  const lost = [];
  const markup = Object.fromEntries(html.map((file) => [file, readFileSync(`dist/${file}`, 'utf8')]));
  for (const [file, text] of Object.entries(markup))
    for (const [, address] of text.matchAll(/(?:href|src|data-img|data-shots)="(\/[^"]*|#[^"]*)"/g)) {
      const [path, id] = address.split('#');
      const target = !path ? file : /\.\w+$/.test(path) ? path.slice(1) : `${path.slice(1)}/index.html`;
      const name = target.replace(/^\//, '');
      if (!all.includes(name) || (id && !markup[name].includes(`id="${id}"`)))
        lost.push(`${address} in ${file}`);
    }
  // the sun at the end of a page fills the window, so the next page must open on its colour
  const wrong = [];
  const opening = (text) => text.match(/<body[^>]* data-g="(\d)"/)?.[1];
  for (const [file, text] of Object.entries(markup)) {
    const last = text.match(/<section[^>]*data-s="next"[^>]*>/)?.[0];
    const leads = last && text.slice(text.indexOf(last)).match(/href="([^"#]*)"/)?.[1];
    if (!leads) continue;
    const target = markup[leads === '/' ? 'index.html' : `${leads.slice(1)}/index.html`];
    if (target && last.match(/data-n="(\d)"/)?.[1] !== opening(target)) wrong.push(`${file} to ${leads}`);
  }
  check('every last sun has the colour of the next page', !wrong.length, wrong.join(', '));
  check('every link leads somewhere', !lost.length, lost.slice(0, 4).join(', '));
}
