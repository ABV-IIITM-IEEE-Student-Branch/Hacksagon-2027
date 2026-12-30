/* The built site, served the way Vercel does it, and its pages opened in a hidden browser. */
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { wait } from './browser.mjs';

const kinds = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

/** Every page there is, from the files in src/pages. */
export const pages = readdirSync('src/pages')
  .filter((file) => file.endsWith('.astro') && file !== '404.astro')
  .map((file) => '/' + path.basename(file, '.astro'))
  .map((page) => (page === '/index' ? '/' : page))
  .sort();

/** Windows the site must work in: width, height, sharpness. */
export const windows = {
  desktop: [1440, 900, 1],
  sharp: [1440, 900, 2], // a laptop with a fine screen
  square: [1000, 1000, 1],
  tablet: [820, 1180, 1],
  phone: [390, 844, 2],
  small: [360, 640, 2],
  tiny: [320, 568, 2], // old phones, and new ones set to show everything larger
  sideways: [844, 390, 2],
};

/** Serves dist/, or uses a site that is already running somewhere. */
export async function openSite(address) {
  if (address) return { address: address.replace(/\/$/, ''), close() {} };
  if (!existsSync('dist/index.html')) throw new Error('Nothing is built yet. Run npm run build first.');
  const server = createServer((request, response) => {
    let file = path.join('dist', decodeURIComponent(request.url.split('?')[0]));
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    const found = existsSync(file);
    if (!found) file = 'dist/404.html';
    response.writeHead(found ? 200 : 404, {
      'content-type': kinds[path.extname(file)] ?? 'application/octet-stream',
    });
    response.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, done));
  return { address: `http://localhost:${server.address().port}`, close: () => server.close() };
}

const listen = `
  window.wrong = [];
  addEventListener('error', (e) => wrong.push(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', (e) => wrong.push(String((e.reason && e.reason.stack) || e.reason).slice(0, 300)));
  const say = console.error;
  console.error = (...all) => { wrong.push(all.map((x) => (x && x.stack) || x).join(' ').slice(0, 400)); say(...all); };`;

/** Opens a page and waits until it draws. slow: how many times slower the processor should be. before: code to run first. calm: someone who asked for less motion. guests: let the brochure come from Google Drive, which no test should depend on. */
export async function openPage(
  browser,
  address,
  [width, height, sharpness],
  { slow = 1, before, calm, guests } = {},
) {
  const page = await browser.page();
  await page.size(width, height, sharpness);
  await page.before(listen);
  if (before) await page.before(before);
  if (!guests) {
    await page.send('Network.enable');
    await page.send('Network.setBlockedURLs', { urls: ['*://drive.google.com/*'] });
  }
  if (slow > 1) await page.send('Emulation.setCPUThrottlingRate', { rate: slow });
  if (calm)
    await page.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
  await page.send('Page.navigate', { url: address });
  const drawn = await page.until(
    `!!window.ok || !!(document.body && document.body.classList.contains('flat'))`,
    20000,
  );
  if (!drawn) throw new Error(`${address} did not start: ${await page.run('window.wrong.join(" | ")')}`);
  await wait(120);
  return page;
}
