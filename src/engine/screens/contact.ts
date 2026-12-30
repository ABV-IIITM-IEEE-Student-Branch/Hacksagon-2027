import { cos, max, PI, sin } from '../maths';
import { PAPER, RED, type Screen } from '../types';
import { castle } from './castle';
import { crane, flock, hills, wrap } from './kit';
import { hung } from './team';

/** Whom to write to, and a crane that takes your letter to the castle at the foot of the page. */
export const open: Screen = {
  intro: 2.8,
  rest: 0.2,
  points: (P) => {
    const [a, b] = P.all('.seat'),
      h = P.all('h2')[0],
      n = P.n; // the castle stands at the end of the screen
    return P.tall
      ? [
          // it looks in beside the title, then flies down behind the portraits
          [200, 300, -3600],
          [900, 200, -2200],
          [1500, 320, -900],
          [0, 0, 0, { P: [440, 420, -200], at: 0 }],
          [0, 0, 0, { P: [398, 330, -20], at: 0 }],
          [0, 0, 0, { P: [364, 246, 50], at: 0 }],
          [0, 0, 0, { P: [318, 184, 60], at: 0, v: 0, look: [-1, 0.06, 0.12] }],
          [0, 0, 0, { P: [312, 178, 62], at: 0, v: 0.06, look: [-1, 0.06, 0.12] }],
          [0, 0, 0, { P: [300, 96, 110], at: 0.05 }],
          [0, 0, 0, { P: [380, 70, 120], at: 0.12 }],
          [0, 0, 0, { P: [440, 190, 20], at: 0.18 }],
          P.pin(h, 1.5, -0.95, -100, { at: 0.2 }),
          P.pin(h, 0.5, -0.9, -120, { at: 0.2 }),
          P.pin(h, -0.12, -0.3, -110, { at: 0.24 }),
          P.pin(a, -0.16, 0.7, -110),
          P.pin(b, -0.16, 0.5, -110, { v: true }),
          P.pin(b, 0.4, 1.3, -60),
          P.pin(b, 1.9, 1.5, 20),
          [0, 0, 0, { P: [350, 520, 60], at: n - 1 }],
          [0, 0, 0, { P: [250, 640, 110], at: n - 1, v: n - 1 }],
          [0, 0, 0, { P: [60, 660, 120], at: n - 0.9 }],
        ]
      : [
          [200, 300, -3600],
          [600, 220, -2700],
          [1100, 200, -1700],
          [1540, 260, -700],
          [1620, 440, -260],
          P.pin(a, 4.4, 1.12, -150, { at: 0 }),
          P.pin(a, 2.6, 1.07, -140, { at: 0 }),
          P.pin(a, 1.3, 1.02, -150, { at: 0 }),
          P.pin(a, 0.5, 0.72, -150, { at: 0 }),
          P.pin(a, -0.28, 0.82, -100, { at: 0 }),
          P.pin(b, -0.5, 0.26, -30, { at: 0 }),
          P.pin(b, -0.48, 0.86, 40, { at: 0, v: 0, look: [-1, 0.1, 0.14] }),
          P.pin(b, -0.5, 0.82, 45, { at: 0, v: 0.2, look: [-1, 0.1, 0.14] }),
          [420, 640, 100, { at: n - 1 }],
          [250, 760, 90, { at: n - 1, v: n - 0.9 }],
        ];
  },
  suns: [{ ground: RED, sun: PAPER, x: 720, y: 450, r: 0, z: -900 }],
  draw(G) {
    const { X, u, t } = G,
      foot = G.oy + G.sh - 0.085 * G.h,
      k = (G.tall ? 0.46 : 0.52) * u,
      cx = X(G.tall ? 720 : 940);
    hung(G, 'person');
    flock(G, 3, G.h * 0.12, 0.3, 1, -2400);
    if (foot > G.h * 1.7) return;
    hills(G, foot + 60 * u, 0.86, -4000, 0.8, t * 1.6);
    G.style();
    castle(G, cx, foot, k, { floors: 6, wings: true, turn: -0.42 + sin(t * 0.13) * 0.03, z: -220 * u });
    G.sea(foot + 14 * u, 34 * u, 420 * u, { ink: 0.85, drift: t * 8 });
    // in from the left, over the water, down to the castle
    const p = wrap(t * 0.085),
      e = G.ss(0, 1, p),
      from = max(foot - 250 * u, G.oy + G.sh * 0.62),
      x = G.mix(X(-160), cx - 20 * u, e),
      y = G.mix(from, foot - 330 * k, e) - sin(p * PI) * 60 * u,
      s = G.mix(0.62, 0.26, e) * u * (G.tall ? 1.15 : 1);
    G.style(0, G.clamp(p * 14) * G.clamp((1 - p) * 14));
    crane(G, x, y, -30 - 60 * e, s, 1, 1, -0.12 * cos(p * PI));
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
