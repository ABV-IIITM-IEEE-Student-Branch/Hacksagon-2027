import { abs, max, min, sin } from '../maths';
import type { Stage } from '../stage';
import { INK, RED, type Screen } from '../types';
import { behind, flock, hills, middle, pass, sideBySide, stars } from './kit';

/** A builder in a straw hat, used on the opening screen and for anyone whose photo is not up yet. */
const person = (
  G: Stage,
  x: number,
  y: number,
  k: number,
  i: number,
  tip: number,
  z: number,
  rim: number,
) => {
  const { t, u } = G,
    b = sin(t * 1.7 + i * 2) * 0.8 * k,
    nod = sin(t * (1.1 + i * 0.07) + i) * 0.035;
  G.style(0, 1, rim);
  G.put('cape', x, y + b, z * u, 0.92 * k, 0, 1, 0.5, 1);
  G.put('head', x, y + b - 106 * k, (z + 0.4) * u, 0.74 * k, nod + tip * 0.06, 1, 0.5, 0.9);
  G.put(
    'hat',
    x + tip * 34 * k,
    y + b - 140 * k - tip * 44 * k,
    (z + 0.8) * u,
    k,
    nod * 1.4 + tip * 0.5,
    1,
    0.5,
    0.7,
  );
};

const card = [0, 0, 0, 0, 0, 0, 0, 0];

/** A framed portrait, printed in ink and red until you point at it. */
const portrait = (G: Stage, shot: number, x: number, bottom: number, w: number, h: number, hot: number) => {
  const { u } = G,
    pad = max(5, 7 * u),
    edge = max(2.2, 3.2 * u),
    ph = min(h - 24 * u, (w - pad * 2 - edge * 2) * 1.25),
    pw = ph * 0.8,
    px = x - pw / 2,
    py = bottom - pad - edge - ph,
    z = -20 * u;
  G.style();
  G.box('ink', px - pad - edge, py - pad - edge, pw + (pad + edge) * 2, ph + (pad + edge) * 2, z - 1.2 * u);
  G.box('paper', px - pad, py - pad, pw + pad * 2, ph + pad * 2, z - 0.7 * u);
  card[0] = px;
  card[1] = py;
  card[2] = px + pw;
  card[3] = py;
  card[4] = px;
  card[5] = py + ph;
  card[6] = px + pw;
  card[7] = py + ph;
  G.photo(shot, card, z, hot);
  G.box('ink', x - 8 * u, py - pad - edge - 7 * u, 16 * u, 20 * u, z + 0.5 * u);
  G.box('red', x - 5.5 * u, py - pad - edge - 4.5 * u, 11 * u, 15 * u, z + 0.9 * u);
};

/** Everyone in the boxes with this name: a portrait, or a builder in a straw hat until there is one. Whoever you point at comes to life, on phones whoever is in the middle. */
export const hung = (G: Stage, name: string) => {
  const { u, hand } = G,
    st = G.state[name] || (G.state[name] = []);
  G.boxes(name).forEach((q, i) => {
    const y = q.y - G.oyCam() + q.h - 9 * u;
    if (y < -40 || y - q.h > G.h) return;
    const x = q.x + q.w / 2,
      shot = q.el.dataset.shot,
      over =
        (hand.on && abs(hand.x - x) < q.w / 2 && hand.y > y - q.h && hand.y < y + 100 * u) ||
        (shot && G.tall && abs(y - q.h / 2 - G.h * 0.5) < q.h * 0.7);
    st[i] = (st[i] || 0) + ((over ? 1 : 0) - (st[i] || 0)) * min(1, G.dt * 9);
    if (shot) portrait(G, +shot, x, y - 5 * u, q.w, q.h, st[i]);
    else person(G, x, y, min(q.h / 245, q.w / 190), i, st[i], -40 + (i % 4) * 3, 1);
    G.style();
  });
};

export const open: Screen = {
  intro: 2.8,
  rest: 0.3,
  points: [
    [-100, 300, -3600],
    [300, 240, -2800],
    [820, 220, -2000],
    [1300, 300, -1200],
    [1540, 420, -500],
    [1500, 560, -40],
    [1330, 600, 160, { N: [1300, 640, 140] }],
    [1130, 560, 120, { N: [1060, 640, 120] }],
    [960, 440, -40, { N: [760, 560, -40] }],
    [890, 300, -120, { N: [700, 450, -120] }],
    [950, 200, -60, { N: [800, 372, -60] }],
    [1050, 194, 40, { N: [930, 372, 50] }],
    [1140, 270, 90, { v: 0, look: [0.72, 0.55, 0.42], N: [1040, 440, 90] }],
    [1142, 255, 95, { v: 0.5, look: [0.72, 0.55, 0.42], N: [1042, 428, 95] }],
    [1300, 420, 260],
    // out of the window, and back behind the first row
    [1640, 700, 60, { at: 0.2 }],
  ],
  suns: [
    {
      ground: INK,
      sun: RED,
      x: 1080,
      y: 500,
      r: 270,
      z: -900,
      swell: [0.62, 1.12],
      N: { x: 980, y: 560, r: 185 },
    },
  ],
  draw(G) {
    const { X, Y, u, t } = G;
    if (G.ground() !== INK) return;
    stars(G, 70, 0, 900, 0.9);
    hills(G, Y(905), 0.8, -4000, 0.8, t * 1.6);
    const n = G.tall ? 4 : 5,
      k = (G.tall ? 0.92 : 1.12) * u;
    for (let i = 0; i < n; i++) {
      const x = X(G.tall ? 640 + i * 215 : 838 + i * 140);
      person(
        G,
        x,
        Y(G.tall ? 740 : 862) + (i % 2) * 8 * u,
        k * (1 + 0.06 * ((i % 3) - 1)),
        i,
        G.ss(0.86, 1, sin(t * 0.7 - i * 0.55)),
        6 + i * 2,
        1,
      );
    }
    G.style();
    pass(G, 'cloud', 0.7, 1.7, 420, 660, 420, 80);
  },
};

export const crew: Screen = {
  // behind every row of portraits and figures, once from the left, once from the right
  points: (P) => {
    const seats = P.all('.seat'),
      l = behind(P, seats, 1),
      list = P.all('.crew').pop()!;
    // on its way out it stays below the last names
    l.push(
      P.pin(list, sideBySide(seats).length % 2 ? -0.04 : 1.04, 1 + (0.15 * P.vh) / list.clientHeight, 0),
    );
    return l;
  },
  draw(G) {
    if (middle(G)) {
      hills(G, G.h * 1.01, 0.8, -5000, 0.82, G.t * 1.4);
      flock(G, 3, G.h * 0.14, 0.3, -1, -2400);
    }
    hung(G, 'crew');
  },
};
