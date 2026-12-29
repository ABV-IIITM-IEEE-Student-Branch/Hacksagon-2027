import { cos, PI, sin } from '../maths';
import { PAPER, RED, type Screen } from '../types';
import { castle } from './castle';
import { crane, hills, middle, wrap } from './kit';

/** contact: a crane takes your letter to the castle */
export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  points: [
    [200, 300, -3600],
    [500, 220, -2900],
    [900, 200, -2200],
    [1280, 280, -1500],
    [1500, 420, -900],
    [1440, 560, -520, { N: [1420, 660, -520] }],
    [1220, 610, -300, { N: [1180, 735, -300] }],
    [980, 560, -180, { N: [900, 720, -180] }],
    [860, 420, -160, { N: [700, 650, -160] }],
    [900, 270, -120, { N: [780, 570, -120] }],
    [1040, 190, -40, { N: [920, 536, -40] }],
    [1160, 214, 40, { v: 0, look: [0.9, 0.3, 0.3], N: [1040, 560, 40] }],
    [1166, 198, 45, { v: 0.5, look: [0.9, 0.3, 0.3], N: [1046, 548, 45] }],
    [1330, 260, 60],
  ],
  suns: (P) => [
    {
      ground: RED,
      sun: PAPER,
      z: -900,
      way: P.tall
        ? [
            [-1, 1090, 640, 170],
            [0.35, 1090, 640, 170],
            [0.8, 1090, 560, 0],
          ]
        : [
            [-1, 1130, 400, 222],
            [0.35, 1130, 400, 222],
            [0.8, 1130, 340, 0],
          ],
    },
  ],
  draw(G) {
    const { X, Y, u, t } = G,
      k = (G.tall ? 0.42 : 0.5) * u,
      cx = X(G.tall ? 1100 : 1150),
      foot = Y(G.tall ? 850 : 842);
    hills(G, Y(905), 0.86, -4000, 0.8, t * 1.6);
    G.style();
    castle(G, cx, foot, k, { floors: 6, wings: true, turn: -0.42 + sin(t * 0.13) * 0.03, z: -120 * u });
    G.sea(Y(858), 34 * u, 420 * u, { ink: 0.85, drift: t * 8, last: 1 });
    // out of the letter box at the left, across the page, down to the castle
    const p = wrap(t * 0.085),
      e = G.ss(0, 1, p),
      x = G.mix(X(-160), cx - 20 * u, e),
      y = G.mix(Y(G.tall ? 800 : 700), foot - 330 * k, e) - sin(p * PI) * 250 * u,
      s = G.mix(0.62, 0.26, e) * u * (G.tall ? 1.15 : 1),
      a = -0.2 * cos(p * PI);
    G.style(0, G.clamp(p * 14) * G.clamp((1 - p) * 14));
    crane(G, x, y, -30 - 60 * e, s, 1, 1, a);
    G.put(
      'letter',
      x + 128 * s,
      y + 46 * s + sin(t * 3) * 3 * s,
      (-29 - 60 * e) * u,
      0.5 * s,
      sin(t * 2.4) * 0.12,
      1,
      0.5,
      0,
    );
    G.style();
  },
};

export const people: Screen = {
  points: (P) => {
    const h = P.all('.title .l')[0],
      cards = P.all('.contact-card'),
      last = cards[cards.length - 1];
    return [
      P.pin(h, 1.3, 0.2, -160),
      P.pin(last, 1.15, 0.4, -220),
      P.pin(last, 0.5, 1.15, -180),
      P.pin(last, -0.25, 1.05, -120),
    ];
  },
  draw(G) {
    if (middle(G)) hills(G, G.h * 1.01, 0.8, -5000, 0.82, G.t * 1.4);
  },
};
