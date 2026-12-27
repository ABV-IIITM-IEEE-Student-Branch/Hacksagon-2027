/** Starting up: everything is loaded side by side, and the work is cut into pieces so the phone keeps answering. */

import drawings from '../pictures/ink.webp?url';
import { carve } from './dragon';
import { makeBuffers, texture } from './draw/batch';
import { buildPrograms, compiled } from './draw/programs';
import { paint } from './frame';
import { build, layOutPage } from './layout';
import { draw, letter, measure, papers, queue, tend, wake, wordmark, words } from './lettering';
import { fixSharpness, raf, wakeUp } from './loop';
import { $ } from './maths';
import { look, now, stat } from './now';
import { enlist, secs, SECTIONS } from './page';
import { fetchPhotos } from './photos';
import { G } from './stage';
import { chain } from './suns';
import { travel } from './travel';
import { calm, dpr, u, uc, vh, vw } from './view';
import { breath, ready } from './wait';
import { M, sAt, step, vmax } from './path';

const sheet = new Image();

export function start() {
  buildPrograms();
  makeBuffers();
  sheet.src = drawings;
  if (history.state && history.state.y) scrollTo(0, history.state.y);
  now.scroll = scrollY;
  const fonts = Promise.all([
    document.fonts.load('100px "League Gothic"'),
    document.fonts.load('700 20px Montserrat'),
    document.fonts.load('500 20px Montserrat'),
    document.body.textContent.includes('\u20b9') ? document.fonts.load('700 20px Montserrat', '\u20b9') : 0,
  ]);
  const prepared = breath()
    .then((): unknown => {
      enlist();
      return $('main [data-tight],main[data-tight]') ? fonts : 0;
    })
    .then(() => {
      layOutPage();
      return breath();
    })
    .then(carve);
  Promise.all([prepared, wordmark(), ready(sheet), fonts])
    .then(async () => {
      await compiled();
      await breath();
      now.scroll = scrollY;
      measure();
      await breath();
      const tex = texture(sheet, true);
      tend(now.scroll / vh);
      await letter(900);
      await breath();
      now.art = tex;
      document.body.classList.add('live');
      now.scroll = scrollY;
      now.born = scrollY > vh * 0.3 ? -1e5 : performance.now();
      wakeUp();
      let w = vw,
        h = vh;
      addEventListener('resize', () => {
        const nw = document.documentElement.clientWidth,
          nh = $('#probe')!.offsetHeight;
        if (nw === w && Math.abs(nh - h) < 2) return;
        const at = now.scroll / vh;
        w = nw;
        h = nh;
        build();
        now.scroll = at * vh;
        wakeUp();
      });
      for (const e of ['scroll', 'pointerdown', 'keydown', 'touchstart'])
        addEventListener(e, wakeUp, { passive: true });
      const hand = G.hand,
        move = (e: PointerEvent) => {
          hand.vx += (e.clientX - hand.x) * (hand.on ? 0.3 : 0);
          hand.vy += (e.clientY - hand.y) * (hand.on ? 0.3 : 0);
          hand.x = e.clientX;
          hand.y = e.clientY;
          hand.on = 1;
          look.tx = (e.clientX / vw - 0.5) * 2;
          look.ty = (e.clientY / vh - 0.5) * 2;
          wakeUp();
        };
      addEventListener('pointermove', move, { passive: true });
      addEventListener(
        'pointerdown',
        (e) => {
          move(e);
          hand.tap = now.clock;
        },
        { passive: true },
      );
      document.addEventListener('pointerleave', () => {
        hand.on = 0;
        hand.x = hand.y = -1e4;
      });
      for (const screen of SECTIONS) screen.wire?.(G, wakeUp);
      setTimeout(fetchPhotos, 1200);
      travel();
      (window as any).scene = {
        stat,
        calm,
        G,
        get running() {
          return !!raf;
        },
        at(v: number, t = 1.2, intro = 1) {
          now.held = true;
          wake.fill(0);
          G.hand.on = 0;
          now.scroll = v * vh;
          for (const p of papers) p.o = p.el.classList.contains('off') ? 0 : 1;
          tend(v);
          while (queue.length) draw(queue.shift()!);
          scrollTo(0, v * vh);
          now.clock = t;
          now.live = 1;
          now.jaw = 0.06;
          paint(v, intro);
          return Math.round(sAt(v));
        },
        in(id: string, q: number, t) {
          const i = SECTIONS.findIndex((s) => s.id === id);
          return (window as any).scene.at(secs[i].T / vh + q, t);
        },
        go() {
          now.held = null;
          wakeUp();
        },
        get dpr() {
          return dpr;
        },
        set dpr(v) {
          fixSharpness(v);
        },
        get words() {
          return words;
        },
        suns: chain,
        stops: () => secs.map((s, i) => [SECTIONS[i].id, +(s.T / vh).toFixed(2), +(s.O / vh).toFixed(2)]),
        info: () => ({ path: Math.round(M * step), points: M, vw, vh, u, uc, dpr, end: vmax }),
      };
      (window as any).ok = 1;
    })
    .catch((e) => {
      console.error(e);
      (window as any).lastErr = String((e && e.stack) || e);
      document.body.classList.remove('live');
      document.body.classList.add('flat');
    });
}
