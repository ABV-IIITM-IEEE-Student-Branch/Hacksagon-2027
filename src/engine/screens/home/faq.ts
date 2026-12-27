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
      open = G.ss(-0.35, 0.15, q),
      nod = G.ss(0, 0.18, t - st.at) * (1 - G.ss(0.25, 0.7, t - st.at));
    hills(G, Y(905), 0.6, -6500, 0.8, t * 1.5);
    const L = G.tall
        ? [G.w * 0.08, G.w * 0.92, 556, 786]
        : G.slim
          ? [G.w * 0.52, G.w * 0.95, 330, 720]
          : [X(742), X(1196), 300, 716],
      x0 = L[0],
      x1 = L[1],
      y0 = Y(L[2]),
      H = (Y(L[3]) - y0) * open,
      lift = sin((t - st.at) * 14) * 5 * u * nod;
    const sheet = (m: number, col: string, z: number) =>
      G.cloth(
        col,
        6,
        (j: number, o: number[]) => {
          const e = j / 6;
          o[0] = x0 - m;
          o[2] = x1 + m;
          o[1] = o[3] = y0 + H * e + (j === 6 ? lift : 0);
        },
        z * u,
      );
    sheet(4.5 * u, 'ink', -30);
    sheet(0, 'paper', -29);
    const rk = ((x1 - x0) * 1.14) / 300;
    G.put('rod', (x0 + x1) / 2, y0, -28 * u, min(rk, 2), 0, 1);
    G.put('rod', (x0 + x1) / 2, y0 + H + lift, -28 * u, min(rk, 2), 0, 1);
    for (const w of G.words(G.i))
      if (w.ans !== undefined) w.show = (w.ans === st.on ? G.ss(0.1, 0.3, t - st.at) : 0) * open;
    if (!G.tall) {
      const k = 0.98 * u,
        x = X(G.slim ? 1340 : 1296),
        y = Y(866),
        b = sin(t * 1.3) * 1.5 * u;
      G.style();
      G.put(
        'craneNeck',
        x + (115 - 138) * k * 1 * -1 * -1 * -1,
        y - (300 - 96) * k + b,
        -20 * u,
        k,
        (sin(t * 0.8) * 0.04 + nod * 0.32 + G.clamp((G.hand.y - y + 260 * u) / 900, -0.1, 0.1)) * -1,
        -1,
        40 / 170,
        168 / 190,
      );
      G.put('craneBody', x, y + b * 0.3, -21 * u, k, 0, -1, 0.5, 1);
    }
  },

  /** Choosing a question brings its answer. */
  wire(G, wake) {
    const buttons = [...document.querySelectorAll<HTMLElement>('.ask button')];
    const answers = [...document.querySelectorAll('.ans')];
    const mark = () =>
      buttons.forEach((button) => {
        const word = G.words(G.find('faq')).find((w) => button.contains(w.el));
        if (word)
          word.to = button.getAttribute('aria-expanded') === 'true' || button.matches(':hover') ? 1 : 0;
      });
    const pick = (n: number) => {
      const state = G.state.faq || (G.state.faq = { on: 0, at: -9 });
      if (state.on !== n) {
        state.on = n;
        state.at = G.t;
      }
      buttons.forEach((button, i) => button.setAttribute('aria-expanded', String(i === n)));
      answers.forEach((answer, i) => answer.classList.toggle('on', i === n));
      mark();
      wake();
    };
    buttons.forEach((button, i) => {
      button.onclick = () => pick(i);
      button.onpointerenter = button.onpointerleave = () => {
        mark();
        wake();
      };
    });
    pick(0);
  },
};
