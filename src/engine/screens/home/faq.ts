import { min, sin } from '../../maths';
import { PAPER, RED, type Screen } from '../../types';
import { hills } from '../kit';

/** a quiet page: the crane listens, the paper answers */
export const faq: Screen = {
  rest: 0.6,
  points: [
    // far off while you read
    [1000, 250, -4200, { at: 0 }],
    [1200, 190, -3700, { at: 0 }],
    [1330, 150, -3000, { at: 0, v: 0.1 }],
    [1180, 110, -2600, { at: 0 }],
    [960, 140, -2500, { at: 0 }],
    [740, 95, -2500, { at: 0, v: 1.0 }],
    [480, 140, -2300, { at: 0 }],
    [240, 120, -1800, { at: 0.1 }],
    [60, 260, -1200, { at: 0.4 }],
    [40, 420, -700, { at: 0.7 }],
  ],
  suns: [
    {
      ground: RED,
      sun: PAPER,
      x: 1262,
      y: 168,
      r: 70,
      z: -6000,
      ball: [-0.4, 0.1],
      swell: [0.95, 1.5],
      N: { x: 1180, y: 120, r: 60 },
    },
  ],
  draw(G) {
    const { X, Y, u, t, q } = G,
      st = G.state.faq || (G.state.faq = { on: 0, at: -9 }),
      e = t - st.at,
      // the paper rolls up, and down again with the next answer
      open = G.ss(-0.35, 0.15, q) * (1 - 0.86 * G.ss(0, 0.13, e) * (1 - G.ss(0.13, 0.5, e))),
      nod = G.ss(0, 0.18, e) * (1 - G.ss(0.25, 0.7, e)),
      read = G.ss(0.36, 0.52, e) * G.ss(-0.2, 0.15, q);
    hills(G, Y(905), 0.6, -6500, 0.8, t * 1.5);
    const b = G.boxes('answers')[0],
      x0 = b.x,
      x1 = b.x + b.w,
      y0 = b.y - G.oyCam(),
      H = b.h * open,
      sway = sin(t * 0.9) * 2.5 * u * open;
    const sheet = (m: number, col: string, z: number) =>
      G.cloth(
        col,
        8,
        (j: number, o: number[]) => {
          const p = j / 8,
            s = sway * p * p;
          o[0] = x0 - m + s;
          o[2] = x1 + m + s;
          o[1] = o[3] = y0 + H * p;
        },
        z * u,
      );
    sheet(4.5 * u, 'ink', -30);
    sheet(0, 'paper', -29);
    const rod = min(((x1 - x0) * 1.12) / 300, 2);
    G.put('rod', (x0 + x1) / 2, y0, -28 * u, rod);
    G.put('rod', (x0 + x1) / 2 + sway, y0 + H, -28 * u, rod);
    // every question has its bead on the thread
    let first = NaN;
    for (const w of G.words(G.i)) {
      if (w.ans !== undefined) w.show = w.ans === st.on ? read : 0;
      else if (w.ask !== undefined) {
        const on = w.ask === st.on,
          x = w.x + w.pad - 38,
          y = w.y - G.oyCam() + w.h / 2;
        w.show += ((on || w.to ? 1 : 0.62) - w.show) * min(1, G.dt * 9);
        w.bead ??= 0.72;
        w.bead += ((on ? 1.12 : w.to ? 0.9 : 0.72) - w.bead) * min(1, G.dt * 12);
        G.put(on ? 'beadOn' : 'bead', x, y, -4 * u, w.bead / 2);
        if (!w.ask) first = y;
        else G.box('ink', x - 1.5, first, 3, y - first, -6 * u);
      }
    }
    if (!G.tall) {
      const k = 0.98 * u,
        x = X(G.slim ? 1340 : 1296),
        y = Y(866),
        b = sin(t * 1.3) * 1.5 * u;
      G.style();
      G.put(
        'craneNeck',
        x - 23 * k,
        y - 204 * k + b,
        -20 * u,
        k,
        -(sin(t * 0.8) * 0.04 + nod * 0.32 + G.clamp((G.hand.y - y + 260 * u) / 900, -0.1, 0.1)),
        -1,
        40 / 170,
        168 / 190,
      );
      G.put('craneBody', x, y + b * 0.3, -21 * u, k, 0, -1, 0.5, 1);
    }
  },

  /** Choosing a question brings its answer. */
  wire(G, wake) {
    const buttons = [...document.querySelectorAll<HTMLElement>('.ask button')],
      answers = [...document.querySelectorAll('.ans')];
    const mark = () =>
      buttons.forEach((button, i) => {
        const word = G.words(G.find('faq')).find((w) => button.contains(w.el));
        if (!word) return;
        word.ask = i;
        word.still = true;
        word.to = button.matches(':hover') ? 1 : 0;
      });
    const pick = (n: number, first = false) => {
      const state = G.state.faq || (G.state.faq = { on: 0, at: -9 });
      if (state.on !== n) {
        state.on = n;
        state.at = G.live ? G.t : -9; // time stands still for people who asked for less motion
      }
      buttons.forEach((button, i) => button.setAttribute('aria-expanded', String(i === n)));
      answers.forEach((answer, i) => answer.classList.toggle('on', i === n));
      mark();
      if (!first) wake();
    };
    buttons.forEach((button, i) => {
      button.onclick = () => pick(i);
      button.onpointerenter = button.onpointerleave = () => {
        mark();
        wake();
      };
    });
    pick(0, true);
    addEventListener('resize', () => setTimeout(() => buttons[0].isConnected && mark(), 80));
  },
};
