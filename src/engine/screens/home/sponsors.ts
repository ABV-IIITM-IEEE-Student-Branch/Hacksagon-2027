import { min, sin } from '../../maths';
import { INK, RED, type Screen } from '../../types';
import { stars } from '../kit';

/** Banners along the road: which line of text, size, side, and how far down the road. */
const tiers: [string, number, number, number][] = [
  ['s5', 1, 0, -900],
  ['s4', 1.05, 1, -1500],
  ['s3', 1.15, 0, -2100],
  ['s2', 1.3, 1, -2750],
  ['s1', 1.45, 0, -3400],
];

/** Top-to-bottom order of tier banners on narrow portrait screens. */
const mobileTiers = ['s0', 's1', 's2', 's3', 's4', 's5'];

/** down the road of banners towards the sun */
export const sponsors: Screen = {
  rest: 0.8,
  points: [
    // we ride behind it down the road, towards the sun at the end
    [700, 870, 560, { at: 0 }],
    [900, 720, 180, { at: 0 }],
    [860, 636, -260, { at: 0, v: -0.05 }],
    [690, 586, -700, { at: 0 }],
    [600, 551, -1150, { at: 0 }],
    [700, 526, -1600, { at: 0, v: 0.8 }],
    [830, 501, -2050, { at: 0 }],
    [800, 476, -2500, { at: 0 }],
    [700, 451, -3000, { at: 0, v: 1.6 }],
    [720, 426, -3800, { at: 0 }],
    [820, 345, -4300, { at: 0.3 }],
  ],
  suns: [{ ground: INK, sun: RED, x: 720, y: 424, r: 58, z: -6000, ball: [-0.4, 0.1], swell: [1.9, 2.5] }],
  draw(G) {
    const { Y, u, t, q } = G,
      f = 1200,
      go = G.clamp((q + 0.35) / 2.3) * 2900,
      hx = G.w / 2,
      hy = Y(424),
      P = (x: number, y: number, z: number) => {
        const s = f / (f - z);
        return [hx + x * u * s, hy + y * u * s, s];
      };
    stars(G, 40, 20, 420, 0.8);
    if (G.tall) {
      // Portrait screens: stack the sponsor flags cleanly in one vertical column
      // below "Put your name on a banner", with the dragon and road behind them.
      G.style(0.3);
      for (const s of [-1, 1]) {
        const a = P(s * 240, 420, 500),
          b = P(s * 240, 420, -7000);
        G.rope('paper', a[0], a[1], b[0], b[1], 2 * u, -7400 * u);
      }
      const w = min(G.w * 0.62, 280),
        topY = G.h * 0.3,
        zoneH = G.h * 0.48,
        step = zoneH / mobileTiers.length,
        h = min(48, step * 0.72),
        x0 = hx - w / 2,
        edge = 3 * u,
        poleX = x0 - 10 * u,
        stripe = 8 * u;
      G.style(0.25, 1, 1);
      G.box('ink', poleX - 2.5 * u, topY - 10 * u, 5 * u, zoneH - (step - h) + 22 * u, -24 * u);
      G.box('paper', poleX - 0.8 * u, topY - 10 * u, 1.6 * u, zoneH - (step - h) + 22 * u, -23 * u);
      const show = G.clamp((q + 0.3) / 0.35);
      for (let i = 0; i < mobileTiers.length; i++) {
        const id = mobileTiers[i],
          y0 = topY + i * step,
          sway = sin(t * 1.9 - i * 0.65) * 4 * u,
          left = x0 + sway * 0.25,
          right = x0 + w + sway * 0.25,
          z = -20;
        G.style(0, show, 1);
        G.box('ink', left - edge, y0 - edge, w + edge * 2, h + edge * 2, z * u);
        G.box('paper', left, y0, w, h, (z + 0.5) * u);
        G.box('red', left, y0, stripe, h, (z + 1) * u);
        G.box('red', right - stripe, y0, stripe, h, (z + 1) * u);
        G.rope('paper', poleX, y0 + h * 0.25, left, y0 + h * 0.25, 1.6 * u, (z - 0.5) * u);
        G.rope('paper', poleX, y0 + h * 0.75, left, y0 + h * 0.75, 1.6 * u, (z - 0.5) * u);
        const word = G.word(id);
        if (word) {
          word.free = [left + w / 2, y0 + h / 2];
          word.scale = min(((w - stripe * 2) * 0.8) / word.w, (h * 0.64) / word.h);
          word.show = show;
        }
      }
      const gateY = G.h * 0.94,
        gateK = min(G.w / 420, 0.85);
      G.style(0.15, 1, 1);
      G.put('gate', hx, gateY, -1200 * u, 1.05 * gateK, 0, 1, 0.5, 1);
      G.style();
      return;
    }
    G.style(0.35);
    for (const s of [-1, 1]) {
      const a = P(s * 330, 380, 500),
        b = P(s * 330, 380, -7000);
      G.rope('paper', a[0], a[1], b[0], b[1], 2 * u, -7400 * u);
    }
    for (let i = 0; i < 16; i++) {
      const z = 420 - ((i * 330 - ((go * 1.0) % 330) + 5280) % 5280),
        a = P(-330, 380, z),
        b = P(330, 380, z);
      G.style(G.clamp(0.3 - z / 5200));
      G.rope('paper', a[0], a[1], b[0], b[1], 2.6 * u * a[2], -7390 * u);
    }
    const flag = (id: string, size: number, side: number, z: number, label: boolean) => {
      if (z > 860 || z < -6400) return false;
      const a = G.clamp((860 - z) / 60),
        [px, py, s] = P(side * (520 + 40 * size), 380, z),
        top = P(side * (520 + 40 * size), 380 - 640 * size, z),
        k = s * u,
        w = 200 * size * k,
        h = 390 * size * k;
      G.style(G.clamp(-z / 9000), a, 1);
      G.box('ink', px - 5 * k, top[1], 10 * k, py - top[1], (z - 2) * u);
      G.box('paper', px - 1.6 * k, top[1], 3.2 * k, py - top[1], (z - 1) * u);
      const x0 = px - side * 6 * k,
        y0 = top[1] + 18 * k,
        dir = -side,
        cl = (m: number, col: string, zz: number) =>
          G.cloth(
            col,
            10,
            (j: number, o: number[]) => {
              const e = j / 10,
                r = sin(t * 2.1 - e * 4 + z * 0.01) * 13 * k * e;
              o[0] = x0 - m + r * 0.3;
              o[2] = x0 + dir * w + dir * m + r;
              if (dir < 0) {
                const c = o[0];
                o[0] = o[2];
                o[2] = c + 2 * m;
              }
              o[1] = o[3] = y0 - m + (h + 2 * m) * e;
            },
            zz * u,
          );
      cl(4 * k, 'ink', z);
      cl(0, 'paper', z + 0.5);
      G.style(G.clamp(-z / 9000), a);
      G.box('red', min(x0, x0 + dir * w), y0 + h * 0.1, w, h * 0.035, (z + 1) * u);
      G.box('red', min(x0, x0 + dir * w), y0 + h * 0.82, w, h * 0.035, (z + 1) * u);
      const word = label && G.word(id);
      if (word) {
        word.free = [x0 + (dir * w) / 2 + sin(t * 2.1 - 2 + z * 0.01) * 5 * k, y0 + h * 0.47];
        word.scale = (w * 0.8) / word.w;
        word.show = a * G.clamp((z + 5200) / 900);
      }
      return true;
    };
    for (const [id, size, left, z0] of tiers) {
      const z = z0 + go;
      const seen = flag(id, size, left ? -1 : 1, z, true);
      flag(id, size, left ? 1 : -1, z - 40, false);
      if (!seen) {
        const w = G.word(id);
        if (w) w.show = 0;
      }
    }
    {
      const z = -4700 + go,
        [px, py, s] = P(0, 380, z);
      G.style(G.clamp(-z / 12000), 1, 1);
      G.put('gate', px, py, z * u, 3.1 * s * u, 0, 1, 0.5, 1);
      const w = G.word('s0');
      if (w) {
        w.free = [px, py - 3.1 * 205 * s * u];
        w.scale = min(1.2, s * 1.5);
        w.show = G.clamp((z + 4300) / 700);
      }
    }
    G.style();
  },
};
