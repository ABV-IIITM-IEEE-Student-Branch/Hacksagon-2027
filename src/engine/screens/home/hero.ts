import { RECT } from '../../draw/sheet';
import { cos, PI, sin } from '../../maths';
import { INK, RED, type Screen, type Stage } from '../../types';
import { passCastle } from '../castle';
import { crane, pass, wrap } from '../kit';

const mountains = (G: Stage, y: number, k: number, z: number, fade: number, drift: number, cut: number) => {
  const r = RECT.ridge,
    w = 1022 * k * G.u,
    h = r[3] * cut * k * G.u;
  G.style(fade);
  for (let x = -wrap(drift / w) * w; x < G.w + w; x += w)
    G.part('ridge', x, y - h, r[2] * k * G.u, h, 0, cut, 1, 1, z * G.u);
  G.style();
};

/** night, a red sun, a quiet sea */
export const hero: Screen = {
  rest: 0.3,
  points: [
    // arrival: from far behind the sun, over the top, round the left edge
    [900, 520, -3300],
    [1020, 460, -3050],
    [1170, 360, -2600],
    [1150, 150, -2000],
    [870, 45, -1400],
    [500, 70, -850],
    [150, 240, -380],
    [-110, 470, 20],
    [-235, 640, 190],
    [-150, 735, 210],
    [10, 690, 130, { n: 1 }],
    // through the wordmark
    [125, 560, 60, { n: 1, N: [25, 560, 60] }],
    [222, 392, -85, { n: 1, N: [105, 390, -85] }],
    [345, 275, -80, { n: 1, N: [300, 275, -80] }],
    [460, 318, -100, { n: 1 }],
    [545, 455, -115, { n: 1 }],
    [632, 600, 45, { n: 1, N: [632, 540, 45] }],
    [770, 705, 45, { n: 1, N: [765, 600, 45] }],
    [930, 726, 0, { n: 1, N: [930, 615, 0] }],
    [1085, 690, -50, { n: 1, N: [1085, 590, -50] }],
    [1190, 600, -90, { n: 1, N: [1190, 525, -90] }],
    [1200, 490, -100, { n: 1 }],
    [1125, 405, -90, { n: 1 }],
    [1062, 318, -50, { n: 1, N: [1000, 318, -50] }],
    [1078, 228, 0, { v: 0, n: 1, look: [1, 0, 0], N: [1010, 228, 0] }],
    [1092, 205, 5, { v: 0.55, n: 1, look: [1, 0, 0], N: [1024, 205, 5] }],
    // off into the sun until it is tiny, then back towards us
    [1150, 165, -40, { N: [1100, 190, -40] }],
    [1255, 135, -260, { N: [1230, 176, -260] }],
    [1300, 230, -760],
    [1190, 350, -1350],
    [1000, 430, -1900],
    [800, 470, -2350],
    [620, 500, -2600],
    [490, 480, -2580],
    [510, 400, -2250],
    [690, 345, -1750],
    [980, 320, -1050],
    [1330, 330, -380],
    [1590, 400, 90],
    [1680, 540, 300],
    [1540, 660, 330, { n: -1 }],
  ],
  suns: [
    { ground: INK, sun: RED, x: 720, y: 450, r: 387, z: -900, swell: [0.62, 1.22], N: { y: 432, r: 480 } },
  ],
  draw(G) {
    const { X, Y, u, t } = G,
      k = G.tall ? u * 1.3 : u,
      mk = G.tall ? 1.2 : G.slim ? 1.22 : 1.05;
    mountains(G, Y(854), mk, -820, 0.78, t * 1.1 + 140 * u, G.tall ? 0.92 : 0.78);
    mountains(G, Y(858), mk * 0.68, -720, 0.86, t * 1.7 + 520 * u, G.tall ? 0.84 : 0.75);
    const cranes = G.tall ? 2 : 3;
    for (let i = 0; i < cranes; i++) {
      const p = wrap(t * 0.021 + 0.3 - i * 0.045);
      G.style(0.1, 1, 1);
      crane(
        G,
        X(-200 + p * 1840),
        Y((G.tall ? 278 : 316) - 150 * sin(p * PI) + i * 40),
        -640 - i,
        (0.24 - i * 0.03) * k,
        1,
        i,
        -0.12 * cos(p * PI),
      );
    }
    G.sea(Y(846), 27 * k, -80 * u, { ink: 0.42, drift: t * 5 });
    G.style(0, 1, 1);
    if (!G.tall)
      G.put(
        'boat',
        X(1150) - ((t * 5) % 240) * u + 60 * u,
        Y(853) + sin(t * 1.1) * 3 * u,
        -60 * u,
        0.36 * k,
        sin(t * 0.9 + 0.6) * 0.035,
        -1,
        0.5,
        0.84,
      );
    G.sea(Y(870), 34 * k, -40 * u, { ink: 0.6, drift: -t * 7 });
    G.style();
    passCastle(G, 1.3, 2.46, 330, 0.56, -420, 0.5);
    pass(G, 'cloud', 1.42, 2.28, 1060, 640, 420, 90);
  },
};
