import { lift, mark, trip } from './curtain';
import { layOutPage } from './layout';
import { letter, measure, tend, wordmark } from './lettering';
import { wakeUp } from './loop';
import { $ } from './maths';
import { now } from './now';
import { enlist, SECTIONS } from './page';
import { fetchPhotos } from './photos';
import { G, prints, seas } from './stage';
import { calm, vh, vw } from './view';
import { breath } from './wait';

/** From page to page: the next page opens inside the sun you touched, so the engine never starts again. */
export /* ---------- from page to page: the next page opens inside the sun you touched, so the engine never starts again ---------- */
function travel() {
  const tidy = (p: string) => p.replace(/(\/index\.html|\/)$/, '') || '/',
    kept = new Map(),
    grab = (href) => {
      const p = tidy(new URL(href, location.href).pathname);
      if (!kept.has(p))
        kept.set(
          p,
          fetch(p)
            .then((r) => (r.ok ? r.text() : Promise.reject()))
            .then((t) => new DOMParser().parseFromString(t, 'text/html'))
            .catch(() => {
              kept.delete(p);
              return null;
            }),
        );
      return kept.get(p);
    };
  let page = tidy(location.pathname),
    busy = false;
  history.scrollRestoration = 'manual';
  const note = () => history.replaceState({ y: Math.round(scrollY) }, '');
  addEventListener('pagehide', note);
  async function go(url: URL, x: number, y: number, back?: { y: number }) {
    busy = true;
    try {
      const doc = await grab(url.href),
        next = doc && document.importNode(doc.querySelector('main'), true);
      if (!next) throw 0;
      const spot = url.hash.length > 1 && next.querySelector(url.hash),
        first = spot ? spot.closest('section') : next.querySelector('section'),
        c = first.classList.contains('r') ? 1 : first.classList.contains('w') ? 2 : 0; // a section's class names its colour
      document.body.classList.add('away');
      await new Promise<void>((done) => {
        now.leaving = { x, y, c, t: performance.now(), done };
        wakeUp();
      });
      now.held = true;
      if (!back) {
        note();
        history.pushState({ y: 0 }, '', url.href);
      }
      page = tidy(url.pathname);
      $('main')!.replaceWith(next);
      document.title = doc.title;
      const d = $<HTMLMetaElement>('meta[name=description]'),
        e = doc.querySelector('meta[name=description]');
      if (d && e) d.content = e.content;
      mark();
      G.state = {};
      seas.length = prints.length = 0;
      await wordmark();
      enlist();
      layOutPage();
      await breath();
      measure();
      const to = $('main')!.querySelector(url.hash.length > 1 ? url.hash : 'nothing');
      scrollTo(0, back ? back.y : to ? to.getBoundingClientRect().top + scrollY : 0);
      now.scroll = scrollY;
      tend(now.scroll / vh);
      await letter(120);
      for (const screen of SECTIONS) screen.wire?.(G, wakeUp);
      lift(false);
      now.born = now.scroll > vh * 0.3 ? -1e5 : performance.now();
      now.leaving = null;
      now.held = null;
      document.body.classList.remove('away');
      next.focus({ preventScroll: true });
      fetchPhotos();
      wakeUp();
    } catch (e) {
      location.href = url.href;
    }
    busy = false;
  }
  trip.go = (href, x, y) => {
    const url = new URL(href, location.href);
    if (tidy(url.pathname) === page) {
      if (url.hash) return false;
      scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
      return true;
    }
    if (!busy) go(url, x, y);
    return true;
  };
  trip.ready = (href) => {
    if (tidy(new URL(href, location.href).pathname) !== page) grab(href);
  };
  addEventListener('popstate', (e) => {
    const y = (e.state && e.state.y) || 0;
    if (tidy(location.pathname) !== page) return void go(new URL(location.href), vw / 2, vh / 2, { y });
    const at = location.hash.length > 1 && $(location.hash);
    e.state ? scrollTo(0, y) : at && at.scrollIntoView();
  });
}
