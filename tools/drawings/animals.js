/* Cranes, koi and the boat. Each drawing is a function; the list at the end gives its name, width, height and function. */
function craneFly(f) {
  // 320 x 260, facing right. f: 0 wings up, 1 level, 2 down
  const B = [
      { e: [158, 84], w: [138, 38], p: [-100, -168], s: [-160, -188], lp: 98, ls: 70 },
      { e: [140, 108], w: [92, 92], p: [-158, -206], s: [-184, -206], lp: 92, ls: 64 },
      { e: [150, 164], w: [128, 206], p: [-262, -196], s: [-200, -186], lp: 70, ls: 62 },
    ][f],
    S = [176, 132];
  const wing = (dx, dy, k, far) => {
    const M = (p) => [S[0] + dx + (p[0] - S[0]) * k, S[1] + dy + (p[1] - S[1]) * k],
      E = M(B.e),
      W = M(B.w),
      A = [S[0] + dx, S[1] + dy];
    for (let i = 0; i < 8; i++) {
      const t = i / 7,
        b =
          t < 0.5
            ? [lerp(A[0], E[0], t * 2), lerp(A[1], E[1], t * 2)]
            : [lerp(E[0], W[0], t * 2 - 1), lerp(E[1], W[1], t * 2 - 1)];
      feather(
        b[0],
        b[1],
        rad(lerp(B.s[1], B.s[0], t)),
        B.ls * k * (1 + 0.12 * Math.sin(t * 3)),
        21 * k,
        PAPER,
        3.4,
      );
    }
    for (let i = 7; i >= 0; i--) {
      const t = i / 7;
      feather(
        lerp(W[0], E[0], t * 0.35),
        lerp(W[1], E[1], t * 0.35),
        rad(lerp(B.p[0], B.p[1], t)),
        B.lp * k * (1 - 0.22 * t * t),
        15 * k,
        INK,
        2.2,
        false,
      );
    }
    const n = [W[0] - E[0], W[1] - E[1]],
      l = Math.hypot(...n) || 1,
      u = [-n[1] / l, n[0] / l],
      sg = f === 2 ? 1 : -1;
    shape(
      blob([
        A,
        [E[0] - u[0] * 7 * sg, E[1] - u[1] * 7 * sg],
        [W[0] - u[0] * 2 * sg, W[1] - u[1] * 2 * sg],
        [W[0] + u[0] * 15 * sg, W[1] + u[1] * 15 * sg],
        [E[0] + u[0] * 20 * sg, E[1] + u[1] * 20 * sg],
        [A[0] - 16, A[1] + (f === 2 ? -12 : 12)],
      ]),
      PAPER,
      far ? 3.6 : 4.4,
    );
  };
  if (f !== 2) wing(17, -5, 0.9, true);
  line(
    [
      [122, 150],
      [78, 164],
      [20, 172],
    ],
    4,
  );
  line(
    [
      [126, 156],
      [84, 172],
      [30, 184],
    ],
    4,
  );
  for (const [a, L] of [
    [168, 54],
    [180, 60],
    [192, 52],
  ])
    feather(116, 140, rad(a), L, 17, INK, 2, false);
  shape(
    blob([
      [206, 124],
      [176, 112],
      [138, 120],
      [104, 140],
      [136, 160],
      [178, 158],
      [208, 142],
    ]),
    PAPER,
    4.8,
  );
  // neck and head
  {
    const p = blob([
      [196, 120],
      [226, 112],
      [254, 96],
      [276, 90],
      [280, 99],
      [258, 108],
      [232, 126],
      [206, 142],
    ]);
    shape(p, INK, 0);
    line(
      [
        [204, 121],
        [232, 110],
        [256, 96],
      ],
      3.4,
      PAPER,
    );
    shape(
      blob([
        [270, 88],
        [284, 82],
        [297, 87],
        [298, 96],
        [284, 102],
        [271, 99],
      ]),
      PAPER,
      3.8,
    );
    shape(
      blob([
        [277, 85],
        [286, 79],
        [295, 85],
        [286, 88],
      ]),
      RED,
      0,
    );
    g.fillStyle = INK;
    g.beginPath();
    g.arc(289, 92, 2.3, 0, 7);
    g.fill();
    const k = new Path2D('M297 89L319 97L297 97Z');
    shape(k, INK, 2.4);
  }
  wing(0, 0, 1, false);
}
function craneBody() {
  // 230 x 300: standing on one leg, no neck. neck joint at 138,96
  line(
    [
      [104, 150],
      [101, 214],
      [104, 284],
    ],
    5,
  );
  line(
    [
      [104, 284],
      [84, 293],
    ],
    4.4,
  );
  line(
    [
      [104, 284],
      [124, 293],
    ],
    4.4,
  );
  line(
    [
      [104, 284],
      [106, 296],
    ],
    4.4,
  );
  line(
    [
      [122, 150],
      [150, 196],
      [118, 226],
    ],
    5,
  );
  line(
    [
      [118, 226],
      [104, 232],
    ],
    4.2,
  );
  for (const [a, L, w] of [
    [118, 92, 26],
    [130, 98, 26],
    [143, 96, 25],
    [157, 84, 22],
  ])
    feather(78, 104, rad(a), L, w, INK, 2.4, false);
  shape(
    blob([
      [150, 84],
      [120, 66],
      [78, 74],
      [44, 104],
      [36, 132],
      [72, 150],
      [116, 156],
      [150, 134],
      [160, 106],
    ]),
    PAPER,
    5,
  );
  for (const [x, y, a, L] of [
    [116, 96, 158, 62],
    [122, 110, 150, 66],
    [122, 124, 146, 60],
  ])
    feather(x, y, rad(a), L, 24, PAPER, 3.2);
}
function craneNeck() {
  // 170 x 190: pivot at 40,168
  const p = blob([
    [18, 164],
    [34, 138],
    [58, 112],
    [66, 84],
    [60, 56],
    [70, 34],
    [90, 30],
    [94, 42],
    [84, 58],
    [90, 86],
    [84, 120],
    [66, 150],
    [58, 180],
    [34, 184],
  ]);
  shape(p, INK, 0);
  line(
    [
      [40, 150],
      [70, 112],
      [76, 84],
      [72, 54],
    ],
    4.4,
    PAPER,
  );
  shape(
    blob([
      [72, 42],
      [78, 24],
      [98, 18],
      [114, 26],
      [114, 38],
      [98, 48],
      [82, 50],
    ]),
    PAPER,
    4.4,
  );
  shape(
    blob([
      [82, 24],
      [95, 14],
      [108, 22],
      [96, 27],
    ]),
    RED,
    0,
  );
  g.fillStyle = INK;
  g.beginPath();
  g.arc(102, 32, 2.8, 0, 7);
  g.fill();
  shape(new Path2D('M113 28L156 40L112 40Z'), INK, 2.6);
}
function koi(k) {
  // facing right along the middle. 0 koi 360x150, 1 whiskers and first horns, 2 half dragon 470x170
  const L = [340, 370, 440][k],
    cy = [75, 80, 85][k],
    hw = (t) => [34, 33, 31][k] * Math.pow(Math.sin(Math.PI * Math.pow(1 - t, 0.6) * 0.97 + 0.02), 0.72),
    x = (t) => 14 + 74 + (L - 74) * t; // t 0 tail root, 1 nose
  const edge = [];
  for (let i = 0; i <= 16; i++) edge.push([x(i / 16), i === 16 ? 0 : hw(i / 16)]);
  const fan = (bx, by, pts, rays) => {
    for (const s of [1, -1]) {
      shape(blob(pts.map(([a, b]) => [bx + a, cy + s * (by + b)])), PAPER, 3.8);
      for (const [a, b] of rays)
        line(
          [
            [bx, cy + s * by],
            [bx + a * 0.55, cy + s * (by + b * 0.52)],
            [bx + a, cy + s * (by + b)],
          ],
          2,
        );
    }
  };
  // tail
  shape(
    blob([
      [x(0) + 10, cy - 8],
      [x(0) - 26, cy - 26],
      [12, cy - 46],
      [30, cy - 14],
      [44, cy],
      [30, cy + 14],
      [12, cy + 46],
      [x(0) - 26, cy + 26],
      [x(0) + 10, cy + 8],
    ]),
    PAPER,
    4.2,
  );
  for (const s of [1, -1])
    for (const [a, b] of [
      [18, 38],
      [28, 27],
      [36, 14],
    ])
      line(
        [
          [x(0), cy + s * 4],
          [x(0) - 34, cy + s * b * 0.55],
          [a + 4, cy + s * b],
        ],
        2,
      );
  fan(
    x(0.72),
    26,
    [
      [4, -4],
      [-14, 34],
      [-50, 44],
      [-40, 18],
      [-20, -4],
    ],
    [
      [-36, 34],
      [-42, 24],
      [-26, 38],
    ],
  );
  fan(
    x(0.42),
    18,
    [
      [4, -4],
      [-14, 20],
      [-38, 26],
      [-30, 8],
    ],
    [
      [-30, 20],
      [-24, 22],
    ],
  );
  const body = blob([
    ...edge.map(([a, b]) => [a, cy - b]),
    ...edge
      .slice(1, -1)
      .reverse()
      .map(([a, b]) => [a, cy + b]),
  ]);
  shape(body, PAPER, 0);
  g.save();
  g.clip(body);
  const spot = (t, dy, rx, ry, col, seed) => {
    const p = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283,
        r = 1 + 0.2 * Math.sin(a * 3 + seed) + 0.12 * Math.sin(a * 5 + seed * 2);
      p.push([x(t) + Math.cos(a) * rx * r, cy + dy + Math.sin(a) * ry * r]);
    }
    shape(blob(p), col, 0);
  };
  spot(0.84, 0, 17, 17, RED, 1);
  spot(0.55, -6, 38, 26, RED, 2);
  spot(0.2, 5, 28, 17, RED, 4);
  spot(0.68, 20, 11, 9, INK, 1);
  spot(0.38, 15, 13, 9, INK, 3);
  spot(0.4, -20, 10, 8, INK, 5);
  spot(0.08, -4, 10, 7, INK, 2);
  g.strokeStyle = INK;
  g.lineWidth = 1.9;
  for (let i = 0; i < 13 + k * 4; i++)
    for (let j = -2; j <= 2; j++) {
      const a = x(0.12 + i * (0.6 / (13 + k * 4))),
        b = cy + j * 12 + (i % 2 ? 6 : 0);
      g.beginPath();
      g.arc(a, b, 7, rad(118), rad(242));
      g.stroke();
    }
  g.restore();
  shape(body, null, 5);
  line(
    [
      [x(0.8), cy - hw(0.8) + 3],
      [x(0.775), cy - 12],
      [x(0.77), cy],
      [x(0.775), cy + 12],
      [x(0.8), cy + hw(0.8) - 3],
    ],
    3,
  );
  // back fin, or a dragon's crest
  if (k < 2) {
    shape(
      blob([
        [x(0.62), cy],
        [x(0.5), cy - 8],
        [x(0.3), cy - 3],
        [x(0.27), cy + 3],
        [x(0.48), cy + 6],
      ]),
      PAPER,
      3.4,
    );
    for (let i = 0; i < 5; i++)
      line(
        [
          [x(0.56 - i * 0.055), cy - 4],
          [x(0.52 - i * 0.055), cy + 4],
        ],
        1.9,
      );
  } else
    for (let i = 0; i < 9; i++) {
      const t = 0.7 - i * 0.07;
      shape(
        blob([
          [x(t) + 9, cy - 5],
          [x(t) - 20, cy - 1],
          [x(t) + 9, cy + 6],
        ]),
        i % 2 ? RED : PAPER,
        3.2,
      );
    }
  for (const s of [1, -1]) {
    g.fillStyle = INK;
    g.beginPath();
    g.arc(x(0.915), cy + s * 15, 4.6, 0, 7);
    g.fill();
    g.fillStyle = PAPER;
    g.beginPath();
    g.arc(x(0.915) + 1.4, cy + s * 15 - 1.2, 1.5, 0, 7);
    g.fill();
    if (k === 0)
      line(
        [
          [x(0.975), cy + s * 9],
          [x(1) + 6, cy + s * 18],
        ],
        2.6,
      );
    else {
      line(
        [
          [x(0.975), cy + s * 9],
          [x(1) + 4, cy + s * 30],
          [x(0.9), cy + s * 46],
          [x(0.76), cy + s * (50 + k * 8)],
        ],
        3.2,
      );
      brush(
        [
          [x(0.83), cy + s * 10],
          [x(0.74), cy + s * (20 + k * 4)],
          [x(0.64), cy + s * (20 + k * 10)],
        ],
        [0, 9, 13][k],
      );
      if (k === 2) {
        brush(
          [
            [x(0.72), cy + s * 15],
            [x(0.68), cy + s * 26],
            [x(0.6), cy + s * 34],
          ],
          8,
        );
      }
    }
  }
}
function boat() {
  // 380 x 250, facing right
  line(
    [
      [318, 150],
      [330, 96],
      [342, 66],
    ],
    5,
  );
  line(
    [
      [342, 66],
      [352, 72],
      [352, 82],
    ],
    3,
  );
  {
    const y = 106;
    shape(
      blob([
        [336, y - 20],
        [352, y - 25],
        [368, y - 20],
        [373, y],
        [368, y + 18],
        [352, y + 23],
        [336, y + 18],
        [331, y],
      ]),
      RED,
      4,
    );
    for (const d of [-9, 2, 12])
      line(
        [
          [332, y + d],
          [352, y + d + 4],
          [372, y + d],
        ],
        2.2,
      );
    g.fillStyle = INK;
    g.fillRect(343, y - 29, 18, 6);
    g.fillRect(344, y + 22, 16, 5);
    line(
      [
        [352, y + 27],
        [352, y + 40],
      ],
      2.6,
    );
  }
  // boatman
  shape(
    blob([
      [70, 64],
      [52, 78],
      [42, 112],
      [36, 156],
      [104, 156],
      [98, 112],
      [90, 78],
    ]),
    INK,
    0,
  );
  for (const [a, b, c] of [
    [52, 108, 34],
    [62, 96, 48],
    [72, 92, 52],
    [82, 96, 48],
    [92, 108, 34],
  ])
    line(
      [
        [a, b],
        [a - 2, b + c * 0.5],
        [a - 3, b + c],
      ],
      2.2,
      PAPER,
    );
  for (const y of [104, 128])
    line(
      [
        [46, y],
        [70, y + 6],
        [96, y],
      ],
      2.2,
      PAPER,
    );
  shape(new Path2D('M70 22L112 66Q70 82 28 66Z'), PAPER, 4.6);
  for (const a of [40, 52, 64, 76, 88, 100])
    line(
      [
        [70, 25],
        [a, 72 - Math.abs(a - 70) * 0.12],
      ],
      1.9,
    );
  line(
    [
      [50, 46],
      [70, 52],
      [90, 46],
    ],
    1.9,
  );
  brush(
    [
      [104, 86],
      [72, 150],
      [22, 244],
    ],
    8,
    INK,
    0.5,
    0.3,
  );
  shape(
    blob([
      [30, 218],
      [12, 246],
      [24, 250],
      [40, 224],
    ]),
    INK,
    0,
  );
  // mat roof
  shape(
    blob([
      [140, 154],
      [146, 112],
      [186, 92],
      [232, 96],
      [262, 122],
      [266, 154],
    ]),
    PAPER,
    5,
  );
  for (const [a, b, c, d] of [
    [164, 154, 168, 101],
    [190, 154, 192, 93],
    [216, 154, 216, 93],
    [241, 154, 240, 102],
  ])
    line(
      [
        [a, b],
        [lerp(a, c, 0.5), lerp(b, d, 0.5)],
        [c, d],
      ],
      2.6,
    );
  for (const y of [112, 126, 140])
    line(
      [
        [146, y + 4],
        [204, y - 7],
        [262, y + 4],
      ],
      2,
    );
  // hull
  shape(
    blob([
      [14, 132],
      [34, 150],
      [96, 158],
      [210, 160],
      [306, 152],
      [352, 122],
      [366, 118],
      [350, 162],
      [312, 200],
      [230, 214],
      [130, 214],
      [58, 196],
      [24, 162],
    ]),
    INK,
    0,
  );
  line(
    [
      [24, 146],
      [96, 166],
      [210, 169],
      [306, 161],
      [354, 130],
    ],
    6.5,
    PAPER,
  );
  line(
    [
      [46, 176],
      [120, 190],
      [220, 192],
      [320, 176],
    ],
    2.6,
    PAPER,
  );
  line(
    [
      [80, 198],
      [150, 205],
      [240, 205],
      [292, 197],
    ],
    2.2,
    PAPER,
  );
}
const ANIMALS = [
  ...[0, 1, 2].map((f) => [
    ['craneUp', 'craneMid', 'craneDown'][f],
    324,
    330,
    () => {
      g.translate(0, 62);
      craneFly(f);
    },
  ]),
  ['craneBody', 230, 300, craneBody],
  ['craneNeck', 170, 190, craneNeck],
  ['koi', 366, 150, () => koi(0)],
  ['koiWhisker', 400, 160, () => koi(1)],
  ['koiDragon', 470, 170, () => koi(2)],
  ['boat', 380, 250, boat],
];
