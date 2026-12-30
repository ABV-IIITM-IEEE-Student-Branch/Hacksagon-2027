import { max, min } from '../maths';
import { PAPER, type Point, type PointOptions, RED, type Screen } from '../types';
import { flock, hills, middle } from './kit';

/** themes: the dragon holds the scroll while you read it */
export const bench: Screen = {
  intro: 2.4,
  rest: 0.3,
  points: (P) => {
    if (P.flow) {
      const l: Point[] = [
        [1500, 200, -900],
        [1250, 130, -300],
        [1000, 190, 60, { v: 0 }],
        [1480, 420, 130],
        [1660, 520, 60],
      ];
      P.all('.track').forEach((e, i) => {
        const a = (x: number) => (i % 2 ? x : 1 - x);
        const lift = i === 0 ? 0.06 : 0;
        l.push(
          P.pin(e, a(-0.1), -0.09 + lift, -40),
          P.pin(e, a(0.3), -0.075 + lift, 40, { v: true }),
          P.pin(e, a(0.72), -0.085 + lift, 20),
          P.pin(e, a(1.08), -0.03, -60),
          P.pin(e, a(1.0), 0.3, -200),
          P.pin(e, a(1.02), 0.74, -200),
        );
      });
      return l;
    }
    const e = P.all('.track.on')[0],
      p = (x: number, y: number, z: number, o?: PointOptions) => P.pin(e, x, y, z, { at: 0, ...o });
    return [
      [1240, 260, -3400],
      [1440, 200, -2300],
      [1500, 90, -1200],
      p(1.2, 0.02, -420),
      p(0.95, 0.14, -330),
      p(0.55, 0.24, -300),
      p(0.16, 0.3, -260),
      p(-0.07, 0.42, -130),
      p(-0.125, 0.7, 40, { n: 1 }),
      p(-0.02, 0.97, 180, { n: 1 }),
      p(0.24, 1.065, 210, { n: 1 }),
      p(0.52, 1.075, 200, { n: 1 }),
      p(0.84, 1.04, 180, { n: 1 }),
      p(1.12, 0.92, 150, { n: 1 }),
      p(1.24, 0.69, 130, { v: 0, n: 1, look: [-0.86, -0.32, 0.4] }),
      p(1.235, 0.67, 135, { v: 0.5, n: 1, look: [-0.86, -0.32, 0.4] }),
      // round, and down the margin, so it never crosses the list
      p(1.29, 0.5, 150),
      p(1.4, 0.6, 120),
      p(1.38, 0.92, 60),
      [1390, 860, 0, { at: 0.35 }],
      [1100, 980, -60, { at: 0.7 }],
    ];
  },
  suns: (P) => [
    {
      ground: RED,
      sun: PAPER,
      z: -600,
      way: P.flow
        ? [
            [-1, 1130, 200, 84],
            [0.1, 1130, 200, 84],
            [0.5, 1130, 60, 0],
          ]
        : [
            [-1, 1330, 590, 152],
            [0.35, 1330, 590, 152],
            [0.85, 1330, 500, 0],
          ],
    },
  ],
  draw(G) {
    const { u, t } = G,
      st = G.state.bench,
      box = G.boxes('track');
    if (middle(G)) {
      hills(G, G.h * 1.01, 0.8, -5000, 0.82, t * 1.4);
      flock(G, 3, G.h * 0.2, 0.3, 1, -2400);
    }
    if (!st || !box.length) return;
    const e = t - st.at;
    if (G.sh < G.h * 1.2) {
      const b = box[st.on],
        k = G.mix(2.1, 1.05, G.ss(0.12, 0.3, e)) * u * 0.7;
      G.style(0, G.ss(0.12, 0.2, e));
      G.put(
        'seal' + st.on,
        b.x + b.w - 10 * u,
        b.y - G.oyCam() + 70 * u,
        -27 * u,
        k,
        0.1 - 0.03 * (st.on % 4),
      );
      G.style();
    }
    const flow = G.sh > G.h * 1.2;
    for (const w of G.words(G.i)) {
      const i = w.track;
      if (i === undefined) continue;
      const on = i === st.on && !flow;
      w.show += ((on || flow ? 1 : 0.55) - w.show) * min(1, G.dt * 9);
    }
  },

  /** Choosing a track unrolls its paper. On phones every paper is open and the list jumps to it. */
  wire(G, wake) {
    const rows = [...document.querySelectorAll<HTMLAnchorElement>('.list a')];
    const papers = [...document.querySelectorAll<HTMLElement>('.track')];
    const stacked = () => getComputedStyle(papers[0]).position === 'relative';
    const word = (row: Element) => G.words(G.find('t-bench')).find((w) => row.contains(w.el));

    const pick = (n: number, first = false) => {
      G.state.bench = { on: n, at: G.live ? G.t : -9 };
      papers.forEach((paper, i) => {
        paper.classList.toggle('on', i === n);
        paper.classList.toggle('off', i !== n && !stacked());
      });
      rows.forEach((row, i) => {
        row.setAttribute('aria-current', String(i === n));
        const w = word(row);
        if (w) {
          w.track = i;
          w.still = true;
          w.to = i === n && !stacked() ? 1 : 0;
        }
      });
      if (!first) history.replaceState(history.state, '', '#' + papers[n].id);
      wake();
    };

    rows.forEach((row, i) => {
      row.onclick = (e) => {
        if (stacked()) return;
        e.preventDefault();
        pick(i);
      };
    });
    const linked = papers.findIndex((paper) => '#' + paper.id === location.hash);
    pick(max(0, linked), true);
    addEventListener('resize', () =>
      setTimeout(() => rows[0].isConnected && pick(G.state.bench ? G.state.bench.on : 0, true), 80),
    );
  },
};
