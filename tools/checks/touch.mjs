/* Everything that answers a hand: links, the curtain, the menu and the characters. */
import { openBrowser, wait } from '../browser.mjs';
import { openPage, pages, windows } from '../site.mjs';

const box = (query) =>
  `(() => { const r = document.querySelector(${JSON.stringify(query)}).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height, r.top]; })()`;
const tap = async (page, query) => page.click(...(await page.run(box(query))).slice(0, 2));
const arrived = (page, address, and = 'true') =>
  page.until(
    `location.pathname === '${address}' && !document.body.classList.contains('away') && (${and})`,
    8000,
  );
const still = (page) => page.until(`document.getAnimations().every((a) => a.playState !== 'running')`);
const menuIs = async (page, open) =>
  (await still(page)) && page.until(`document.querySelector('#menu').open === ${open}`);
const toEnd = (page) => page.run('scrollTo(0, document.documentElement.scrollHeight)');
const seen = (page, query) =>
  page.run(`document.querySelector(${JSON.stringify(query)}).scrollIntoView({ block: 'center' })`);
const settled = (page) =>
  page.until('Math.abs(scene.G.oyCam() - window.was) < 1 || void (window.was = scene.G.oyCam())');

async function journey(page, check) {
  await page.run('window.stay = 1');
  await tap(page, '.rail nav a[href="/themes"]');
  const ms = await arrived(page, '/themes', `document.querySelector('main h1').textContent === 'Themes'`);
  check(
    'a link travels to the next page without loading it',
    ms && (await page.run('window.stay === 1')),
    `${ms} ms`,
  );
  check(
    'the title and the current link follow',
    await page.run(
      `document.title.startsWith('Themes') && document.querySelector('.rail [aria-current=page]').textContent === 'Themes'`,
    ),
  );
  await tap(page, '.list a[href="#blockchain"]');
  check(
    'choosing a track opens its scroll',
    await page.until(
      `document.querySelector('#blockchain').classList.contains('on') && document.querySelectorAll('.track.on').length === 1 && location.hash === '#blockchain'`,
    ),
  );
  await toEnd(page);
  check(
    'the curtain lifts while you read down',
    await page.until(`document.querySelector('.rail').classList.contains('up')`),
  );
  await page.run('scrollBy(0, -160)');
  check(
    'and drops when you turn back',
    await page.until(`!document.querySelector('.rail').classList.contains('up')`),
  );
  await toEnd(page);
  await wait(300);
  await tap(page, '.sun');
  check('the sun at the end leads to the next page', await arrived(page, '/rewards'));
  await page.run('history.back()');
  check('back returns to where you were', await arrived(page, '/themes', 'scrollY > 400'));
  await page.run('history.back()');
  check('and back again to the start', await arrived(page, '/', `document.querySelector('.mark')`));

  const more = (open) =>
    page.until(`document.querySelector('.more .flap').getAttribute('aria-expanded') === '${open}'`);
  await page.move(...(await page.run(box('.more .flap'))).slice(0, 2));
  check('More opens when you point at it', await more(true));
  await page.press('Escape', 27);
  await more(false);
  // inside the page, so a slow computer cannot stretch the moment between pointing and clicking
  const after = await page.run(`(async () => {
    const strip = document.querySelector('.more'), button = strip.querySelector('.flap');
    strip.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    await new Promise((r) => setTimeout(r, 150));
    button.click();
    await new Promise((r) => setTimeout(r, 150));
    return button.getAttribute('aria-expanded');
  })()`);
  check('and the click that follows does not close it', after === 'true');
  await page.press('Escape', 27);
  check('Escape does', (await more(false)) && (await wait(200), await more(false)));

  await tap(page, '.sunbutton');
  check('the menu opens', await menuIs(page, true));
  const links = await page.run(
    `[...document.querySelectorAll('#menu li a')].map((a) => [a.getAttribute('href'), Math.round(a.getBoundingClientRect().left)])`,
  );
  check(
    'it lists every page, in one line',
    links
      .map(([href]) => href)
      .sort()
      .join() === pages.join() && new Set(links.map(([, left]) => left)).size === 1,
    links.map(([href]) => href).join(' '),
  );
  await page.press('Escape', 27);
  check('Escape closes it', await menuIs(page, false));
  await tap(page, '.sunbutton');
  await menuIs(page, true);
  await page.click(300, 500);
  check('so does a click beside it', await menuIs(page, false));
  await tap(page, '.sunbutton');
  await menuIs(page, true);
  await page.run(`document.querySelector('#menu a[href="/contact"]').focus()`);
  await page.press('Enter', 13, '\r');
  check(
    'and it works from the keyboard',
    await arrived(
      page,
      '/contact',
      `!document.querySelector('#menu').open && document.activeElement.tagName === 'MAIN'`,
    ),
  );
  await tap(page, '.reg');
  check(
    'Register works from any page',
    await arrived(page, '/', `Math.abs(document.querySelector('#register').getBoundingClientRect().top) < 4`),
  );
  check('nothing was ever loaded twice', await page.run('window.stay === 1'));
}

async function phone(page, check) {
  await page.run('window.stay = 1; scrollTo(0, 3000)');
  await wait(500);
  const [x, y, , height, top] = await page.run(box('.burger'));
  check(
    'on a phone the menu stays at the top right',
    x > 300 && top < 30 && height >= 44,
    `${Math.round(height)} px high`,
  );
  await page.click(x, y);
  await menuIs(page, true);
  const line = await page.run(box('#menu a[href="/team"]'));
  check('its lines are large enough for a thumb', line[3] >= 44, `${Math.round(line[3])} px high`);
  await tap(page, '#menu a[href="/team"]');
  check(
    'a tap travels to the page',
    await arrived(page, '/team', `window.stay === 1 && !document.querySelector('#menu').open`),
  );
}

/* page, name, how to bring it about, what is then true */
const characters = [
  [
    '/',
    'a question brings its answer',
    async (page) => {
      await seen(page, '.ask button:nth-child(4)');
      await settled(page);
      await tap(page, '.ask button:nth-child(4)');
    },
    `document.querySelector('#a3').classList.contains('on') && document.querySelectorAll('.ans.on').length === 1`,
  ],
  [
    '/',
    'pointing at a track stamps its seal',
    async (page) => {
      await seen(page, '.tracks li:nth-child(7)');
      await settled(page);
      await page.move(...(await page.run(box('.tracks li:nth-child(7)'))).slice(0, 2));
    },
    'scene.G.state.tracks.on === 6',
  ],
  [
    '/',
    'tapping the sea makes a koi jump',
    async (page) => {
      await page.run(`document.querySelector('#prizes').scrollIntoView()`);
      await settled(page);
      await page.click(500, 820);
    },
    'scene.G.state.prize.j.some((j) => Math.abs(j.x - 500) < 2)',
  ],
  [
    '/',
    'pointing at a photograph develops it',
    async (page) => {
      await page.run(`document.querySelector('#past').scrollIntoView()`);
      await page.until('scene.G.photos()', 8000);
      await settled(page);
      const x = await page.run(`scene.G.state.prints.map((s) => s.x).find((x) => x > 250 && x < 1200)`);
      await page.move(x, 400);
    },
    'scene.G.state.prints.some((s) => s.h > 0.8)',
  ],
  [
    '/rewards',
    'a reward swings when you push it',
    async (page) => {
      await seen(page, '.gifts');
      await settled(page);
      const [x, y] = await page.run(
        `(() => { const r = document.querySelectorAll('.gifts li')[1].getBoundingClientRect(); return [r.left + r.width * 0.32, r.top + 150]; })()`,
      );
      for (let i = -6; i < 7; i++) {
        await page.move(x + i * 14, y);
        await wait(16);
      }
    },
    'Math.abs(scene.G.state.gifts[1].a) > 0.06',
  ],
  [
    '/team',
    'a hat comes off when you point at someone',
    async (page) => {
      await seen(page, '.crew');
      await settled(page);
      await page.move(...(await page.run(box('.crew li:nth-child(2) .seat'))).slice(0, 2));
    },
    'scene.G.state.crew[1] > 0.9',
  ],
  [
    '/sponsors',
    'the brochure turns its pages, and fetches only the ones that are near',
    async (page) => {
      await seen(page, '.turn');
      await settled(page);
      await tap(page, '[data-turn="1"]');
      await page.until(`document.querySelector('.count').textContent === '2 of 21'`);
      await tap(page, '[data-turn="1"]');
    },
    `document.querySelector('.count').textContent === '3 of 21' && [...document.querySelectorAll('img.leaf')].filter((i) => i.currentSrc && i.complete && i.naturalWidth).length < 9`,
  ],
  [
    '/themes#disaster',
    'a link straight to a track opens it',
    async () => {},
    `document.querySelector('#disaster').classList.contains('on')`,
  ],
  [
    '/nowhere',
    'a wrong address says so and leads home',
    async () => {},
    `document.querySelector('.sun[href="/"]')`,
  ],
];

export async function touch(site, check) {
  const browser = await openBrowser({ graphics: true });
  const wrong = [];
  const visit = async (address, size, act) => {
    const page = await openPage(browser, site.address + address, size);
    await act(page);
    wrong.push(...(await page.run('window.wrong')).map((error) => `${address} ${error}`));
    await page.close();
  };
  await visit('/', windows.desktop, (page) => journey(page, check));
  await visit('/', windows.phone, (page) => phone(page, check));
  for (const [address, what, act, then] of characters)
    await visit(address, windows.desktop, async (page) => {
      await act(page);
      check(what, await page.until(then, 3000));
    });
  check('no errors on the way', !wrong.length, wrong.slice(0, 3).join('; '));
  await browser.close();
}
