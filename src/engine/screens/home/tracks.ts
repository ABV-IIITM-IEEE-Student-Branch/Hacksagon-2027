import { floor, sin } from '../../maths';
import { INK, PAPER, type Screen } from '../../types';
import { pass } from '../kit';

/** every track has a seal. Point at one, or wait and they come round by themselves */
export const tracks: Screen = {
  rest: 0.7,
  points: [
    [1740, 420, 330, { at: 0 }],
    [1640, 800, 340, { at: 0 }],
    [1520, 1070, 370, { at: 0 }],
    [1240, 1210, 430, { at: 0 }],
    [930, 1190, 460, { at: 0 }],
    [810, 1060, 450, { at: 0, n: 1 }],
    [930, 935, 410, { at: 0, n: 1 }],
    [1140, 810, 340, { at: 0, n: 1, N: [1420, 820, 150] }],
    [1262, 650, 275, { at: 0, n: 1, N: [1530, 600, 120] }],
    [1240, 490, 240, { at: 0, n: 1, S: [1190, 490, 215], N: [1500, 400, 120] }],
    [1160, 400, 235, { at: 0, n: 1, S: [1080, 392, 205], N: [1250, 290, 110] }],
    [1118, 310, 230, { v: 0.55, at: 0, n: 1, S: [1024, 305, 195], N: [1075, 212, 90], look: [1, 0, 0] }],
    [1128, 288, 225, { v: 0.95, at: 0, n: 1, S: [1034, 285, 190], N: [1066, 202, 90], look: [1, 0, 0] }],
    [1185, 185, 160],
    [1275, 200, 20],
    [1315, 340, -150],
    [1240, 470, -180],
    [1110, 510, -60, { P: [322, 480, -60] }],
    [930, 570, 220, { P: [324, 535, 200] }],
  ],
  suns: [
    {
      ground: PAPER,
      sun: INK,
      x: 1100,
      y: 372,
      r: 262,
      z: -300,
      ball: [0.1, 0.6],
      swell: [0.8, 1.35],
      N: { x: 1060, y: 205, r: 150 },
    },
  ],
  draw(G) {
    const { u, t } = G,
      st = G.state.tracks || (G.state.tracks = { on: -1, at: 0, hold: -1 }),
      all = G.words(G.i),
      want = st.hold >= 0 ? st.hold : floor(t / 2.1) % 10;
    if (want !== st.on) {
      st.at = st.on < 0 || !G.live ? t - 1 : t;
      st.on = want;
    }
    // the lines are measured again when the window changes, and only then
    if (st.all !== all) {
      st.all = all;
      st.list = all.filter((w) => w.el.tagName === 'A');
    }
    const w = st.list[st.on];
    if (w) {
      const e = t - st.at,
        k = G.mix(1.9, 1, G.ss(0, 0.15, e)) * (G.tall ? 0.34 : 0.68) * G.mix(u, G.h / 900, 0.5);
      G.style(0, G.ss(0, 0.07, e));
      G.put(
        'seal' + st.on,
        w.x + w.rw + w.pad + (st.hold >= 0 ? 26 * u : 0) + (G.tall ? 62 : 70) * u,
        w.y - (w.page ? 0 : 0) - G.oyCam() + w.h / 2,
        -5 * u,
        k,
        -0.09 + 0.05 * sin(st.on * 5),
      );
    }
    G.style();
    pass(G, 'cloud', 1.42, 2.3, 330, 560, 420, -40);
    pass(G, 'cloud', 1.5, 2.2, 700, 520, 620, 60);
    pass(G, 'cloud', 1.5, 2.85, 760, 300, -600);
  },

  /** Pointing at a track holds its seal. Clicking opens its explanation on /themes. */
  wire(G, wake) {
    const state = G.state.tracks || (G.state.tracks = { on: -1, at: 0, hold: -1 });
    document.querySelectorAll<HTMLElement>('.tracks li').forEach((li, i) => {
      const a = li.querySelector('a');
      const set = (on: boolean) => {
        const word = G.words(G.find('tracks')).find((w) => w.el === (a || li));
        if (word) word.to = on ? 1 : 0;
        state.hold = on ? i : -1;
        wake();
      };
      li.onpointerenter = () => set(true);
      li.onpointerleave = () => set(false);
      if (a) {
        a.onfocus = () => set(true);
        a.onblur = () => set(false);
      }
    });
  },
};
