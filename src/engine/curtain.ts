/** What the curtain across the top and its menu do. Their links come from src/content/pages. */

import { $ } from './maths';
import { calm } from './view';

/** Set by the engine once it runs: go(href, x, y) travels to a page, ready(href) fetches it beforehand. */
export const trip = {
  go: null as null | ((href: string, x: number, y: number) => boolean),
  ready: null as null | ((href: string) => void),
};

const rail = $('.rail')!,
  more = $('.more')!,
  knob = $('.more .flap')!,
  drop = $('#drop')!,
  menu = $<HTMLDialogElement>('#menu')!;
const here = () => location.pathname.replace(/(\/index\.html|\/)$/, '') || '/';

// where you are
export const mark = () => {
  const at = here();
  document
    .querySelectorAll('.rail nav a, #menu a')
    .forEach((a) =>
      a.getAttribute('href') === at
        ? a.setAttribute('aria-current', 'page')
        : a.removeAttribute('aria-current'),
    );
  knob.classList.toggle(
    'here',
    [...drop.children].some((a) => a.getAttribute('href') === at && getComputedStyle(a).display !== 'none'),
  );
  $('.brand')!.textContent = at === '/' ? 'Dragonverse 2027' : 'Hacksagon 2027';
};

// it lifts out of the way while you read down, and drops back when you turn round
let last = scrollY,
  run = 0,
  rest = 0;

/** How far the strips are blown back, in degrees. Only a few values, never one per frame: every change makes the browser style the whole curtain again. */
let wind = 0;
const blow = (degrees: number) => {
  if (degrees !== wind) rail.style.setProperty('--w', String((wind = degrees)));
};

export const lift = (on) => {
  rail.classList.toggle('up', on);
  if (on) fold(false);
};
addEventListener(
  'scroll',
  () => {
    const y = scrollY,
      d = y - last;
    last = y;
    run = d * run > 0 ? run + d : d;
    if (y < 80 || run < -60) lift(false);
    else if (run > 80) lift(true);
    if (calm) return;
    if (Math.abs(d) > 10) blow(d > 0 ? 24 : -18);
    clearTimeout(rest);
    rest = setTimeout(() => blow(0), 110);
  },
  { passive: true },
);
rail.addEventListener('pointerenter', () => lift(false));

const fold = (on) => {
  drop.classList.toggle('on', on);
  knob.setAttribute('aria-expanded', on);
};
let soon = 0,
  opened = 0;
knob.onclick = () => {
  clearTimeout(soon);
  // a mouse opens it on the way to the click. That click must not close it again
  if (performance.now() - opened > 500) fold(!drop.classList.contains('on'));
};
more.onpointerenter = (e) => {
  clearTimeout(soon);
  if (e.pointerType !== 'mouse') return;
  soon = setTimeout(() => {
    if (!drop.classList.contains('on')) opened = performance.now();
    fold(true);
  }, 90);
};
more.onpointerleave = () => {
  clearTimeout(soon);
  soon = setTimeout(() => fold(false), 260);
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drop.classList.contains('on')) {
    clearTimeout(soon);
    fold(false);
    knob.focus();
  }
});
addEventListener('pointerdown', (e) => {
  if (!more.contains(e.target as Node)) fold(false);
});

// the menu falls from the rod like a longer curtain, and is pulled up again
const drape = $('.drape')!;
const above = { transform: 'translateY(-101%)' };
let rising: Animation | null = null;
const open = () => {
  if (menu.open) return;
  menu.showModal();
  const page = (menu.querySelector<HTMLElement>('[aria-current]') || menu.querySelector('a'))!;
  const list = page.closest('ul')!;
  list.scrollTop = page.offsetTop - list.clientHeight / 2; // for windows too low to show every page
  page.focus({ preventScroll: true });
  if (!calm)
    drape.animate([above, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2, 1.1, .35, 1)' });
};
const close = () => {
  if (!menu.open || rising) return;
  if (calm) return menu.close();
  rising = drape.animate([{ transform: 'none' }, above], {
    duration: 220,
    easing: 'cubic-bezier(.5, 0, .9, .6)',
    fill: 'forwards',
  });
  rising.onfinish = () => {
    menu.close();
    rising!.cancel();
    rising = null;
  };
};
document.querySelectorAll<HTMLElement>('[data-menu]').forEach((button) => (button.onclick = open));
menu.addEventListener('cancel', (e) => {
  e.preventDefault(); // Escape
  close();
});
menu.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('.drape') || (e.target as Element).closest('.shut')) close();
});

// links inside the site travel through a sun instead of loading a new page. If anything is missing, they are ordinary links
const ours = (t) => {
  const a = t.closest && t.closest('a[href]');
  return a && a.origin === location.origin && !a.target && !a.hasAttribute('download') ? a : null;
};
addEventListener('click', (e) => {
  const a = ours(e.target);
  if (!a) return;
  if (menu.contains(a)) close();
  fold(false);
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !trip.go) return;
  const r = a.getBoundingClientRect();
  if (trip.go(a.href, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2))
    e.preventDefault();
});
for (const n of ['pointerover', 'touchstart', 'focusin'])
  addEventListener(
    n,
    (e) => {
      const a = ours(e.target);
      if (a && trip.ready) trip.ready(a.href);
    },
    { passive: true },
  );
mark();
