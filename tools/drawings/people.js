/* People, things and places: builders, robot, lanterns, gate, pine, bamboo, the ten seals. Each drawing is a function; the list at the end gives its name, width, height and function. */
function straw(rows) {
  for (const [y, x0, x1, L, n, sp] of rows)
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        x = lerp(x0, x1, t);
      line(
        [
          [x, y + Math.sin(t * 3.14) * 5],
          [x + (t - 0.5) * sp, y + L * 0.55],
          [x + (t - 0.5) * sp * 1.7, y + L + Math.sin(t * 3.14) * 6],
        ],
        2.3,
        PAPER,
      );
    }
}
function cape() {
  shape(
    blob([
      [88, 10],
      [62, 20],
      [40, 56],
      [24, 104],
      [14, 150],
      [162, 150],
      [152, 104],
      [136, 56],
      [114, 20],
    ]),
    INK,
    0,
  );
  straw([
    [34, 62, 114, 40, 7, 16],
    [84, 40, 136, 54, 9, 18],
  ]);
  line(
    [
      [36, 82],
      [88, 92],
      [140, 82],
    ],
    3.4,
    PAPER,
  );
}
function hat() {
  shape(new Path2D('M76 8L144 64Q76 88 8 64Z'), PAPER, 5);
  for (let i = 0; i < 9; i++) {
    const x = lerp(20, 132, i / 8);
    line(
      [
        [76, 11],
        [x, 72 - Math.pow(Math.abs(i - 4) / 4, 2) * 9],
      ],
      2,
    );
  }
  line(
    [
      [44, 38],
      [76, 46],
      [108, 38],
    ],
    2,
  );
  line(
    [
      [26, 52],
      [76, 64],
      [126, 52],
    ],
    2,
  );
}
function head() {
  shape(
    blob([
      [36, 30],
      [16, 40],
      [12, 62],
      [26, 80],
      [46, 82],
      [60, 64],
      [56, 40],
    ]),
    INK,
    0,
  );
  shape(
    blob([
      [36, 8],
      [24, 14],
      [25, 26],
      [36, 31],
      [47, 26],
      [48, 14],
    ]),
    INK,
    0,
  );
  line(
    [
      [27, 29],
      [36, 33],
      [45, 29],
    ],
    3,
    RED,
  );
  line(
    [
      [20, 52],
      [24, 66],
      [32, 74],
    ],
    2,
    PAPER,
  );
  line(
    [
      [52, 52],
      [48, 66],
      [40, 74],
    ],
    2,
    PAPER,
  );
}
function cheer() {
  for (const s of [-1, 1]) {
    const X = (a) => 110 + s * a;
    shape(
      blob([
        [X(26), 96],
        [X(62), 58],
        [X(78), 22],
        [X(98), 28],
        [X(86), 74],
        [X(48), 124],
      ]),
      INK,
      0,
    );
    line(
      [
        [X(38), 104],
        [X(70), 66],
        [X(84), 34],
      ],
      2.3,
      PAPER,
    );
    shape(
      blob([
        [X(76), 24],
        [X(80), 6],
        [X(93), 3],
        [X(101), 14],
        [X(98), 29],
      ]),
      PAPER,
      4,
    );
  }
  g.save();
  g.translate(22, 60);
  cape();
  g.restore();
}
function laptop(k) {
  shape(new Path2D('M14 8H116Q122 8 122 14V76H8V14Q8 8 14 8Z'), PAPER, 6);
  const L = [
    [
      [20, 56, 20],
      [20, 84, 32],
      [32, 70, 44],
      [32, 96, 56],
    ],
    [
      [20, 72, 20],
      [32, 62, 32],
      [32, 92, 44],
      [20, 50, 56],
    ],
  ][k];
  for (const [a, b, y] of L)
    line(
      [
        [a, y],
        [b, y],
      ],
      4.4,
    );
  shape(new Path2D('M2 78H128L120 90H10Z'), INK, 3);
}
function robot(k) {
  line(
    [
      [52, 24],
      [52, 8],
    ],
    4,
  );
  g.fillStyle = RED;
  g.beginPath();
  g.arc(52, 8, 7, 0, 7);
  g.fill();
  shape(new Path2D('M24 24H80Q86 24 86 30V58Q86 64 80 64H24Q18 64 18 58V30Q18 24 24 24Z'), PAPER, 5);
  for (const x of [38, 66]) {
    g.fillStyle = INK;
    g.beginPath();
    g.arc(x, 43, k ? 5.4 : 6, 0, 7);
    g.fill();
  }
  line(
    [
      [45, 54],
      [52, 57],
      [59, 54],
    ],
    2.6,
  );
  shape(new Path2D('M28 70H76L84 116H20Z'), INK, 3);
  g.fillStyle = PAPER;
  g.beginPath();
  g.arc(52, 90, 9, 0, 7);
  g.fill();
  g.fillStyle = RED;
  g.beginPath();
  g.arc(52, 90, 4.6, 0, 7);
  g.fill();
  const a = k
    ? [
        [80, 78],
        [104, 64],
        [112, 40],
      ]
    : [
        [80, 78],
        [106, 82],
        [120, 66],
      ];
  line(a, 6);
  const [x, y] = a[2];
  line(
    [
      [x - 8, y - 4],
      [x - 5, y - 13],
    ],
    4,
  );
  line(
    [
      [x + 6, y - 3],
      [x + 8, y - 12],
    ],
    4,
  );
  line(
    [
      [24, 78],
      [8, 96],
      [12, 112],
    ],
    6,
  );
  for (const q of [34, 70])
    line(
      [
        [q, 116],
        [q, 126],
      ],
      7,
    );
}
function drone() {
  for (const s of [-1, 1]) {
    line(
      [
        [84, 40],
        [84 + s * 40, 28],
        [84 + s * 56, 28],
      ],
      5,
    );
    line(
      [
        [84 + s * 56, 28],
        [84 + s * 56, 16],
      ],
      4,
    );
    shape(
      blob([
        [84 + s * 56 - 26, 14],
        [84 + s * 56, 9],
        [84 + s * 56 + 26, 14],
        [84 + s * 56, 19],
      ]),
      PAPER,
      2.6,
    );
  }
  shape(
    blob([
      [52, 42],
      [84, 30],
      [116, 42],
      [108, 58],
      [84, 63],
      [60, 58],
    ]),
    INK,
    0,
  );
  line(
    [
      [62, 46],
      [84, 42],
      [106, 46],
    ],
    2.6,
    PAPER,
  );
  g.fillStyle = RED;
  g.beginPath();
  g.arc(84, 53, 4.6, 0, 7);
  g.fill();
  line(
    [
      [64, 60],
      [56, 74],
    ],
    4,
  );
  line(
    [
      [104, 60],
      [112, 74],
    ],
    4,
  );
}
function tea() {
  line(
    [
      [84, 34],
      [106, 24],
      [112, 44],
      [92, 56],
    ],
    5,
  );
  shape(
    blob([
      [22, 46],
      [34, 30],
      [62, 26],
      [88, 32],
      [98, 50],
      [88, 70],
      [60, 76],
      [34, 70],
    ]),
    INK,
    0,
  );
  line(
    [
      [34, 42],
      [60, 37],
      [86, 42],
    ],
    2.6,
    PAPER,
  );
  shape(
    blob([
      [26, 48],
      [8, 34],
      [2, 38],
      [14, 60],
      [30, 64],
    ]),
    INK,
    0,
  );
  shape(
    blob([
      [50, 26],
      [60, 16],
      [70, 26],
    ]),
    RED,
    3.4,
  );
  shape(new Path2D('M122 48H156Q154 74 139 74Q124 74 122 48Z'), PAPER, 4.4);
}
function steam() {
  brush(
    [
      [14, 92],
      [24, 72],
      [10, 52],
      [22, 30],
      [12, 8],
    ],
    7,
    PAPER,
    0.1,
    0.05,
  );
  brush(
    [
      [34, 88],
      [44, 68],
      [32, 50],
      [42, 32],
    ],
    6,
    PAPER,
    0.1,
    0.05,
  );
}
function lantern() {
  line(
    [
      [48, 0],
      [48, 34],
    ],
    3,
  );
  shape(new Path2D('M30 34H66V44H30Z'), INK, 3);
  shape(
    blob([
      [32, 46],
      [14, 64],
      [8, 92],
      [14, 120],
      [32, 138],
      [64, 138],
      [82, 120],
      [88, 92],
      [82, 64],
      [64, 46],
    ]),
    RED,
    5,
  );
  for (const y of [62, 78, 94, 110, 125]) {
    const w = 40 * Math.sin(Math.acos((y - 92) / 54));
    line(
      [
        [48 - w, y],
        [48, y + 7],
        [48 + w, y],
      ],
      2.4,
    );
  }
  shape(new Path2D('M32 138H64V147H32Z'), INK, 3);
  for (const [x, L] of [
    [40, 30],
    [48, 38],
    [56, 30],
  ])
    line(
      [
        [x, 148],
        [x + (x - 48) * 0.2, 148 + L],
      ],
      3,
    );
}
function skyLantern() {
  shape(
    blob([
      [16, 58],
      [8, 34],
      [14, 14],
      [34, 6],
      [54, 14],
      [60, 34],
      [52, 58],
    ]),
    PAPER,
    4.6,
  );
  line(
    [
      [24, 56],
      [20, 34],
      [26, 12],
    ],
    2,
  );
  line(
    [
      [44, 56],
      [48, 34],
      [42, 12],
    ],
    2,
  );
  shape(
    blob([
      [26, 64],
      [34, 52],
      [42, 64],
      [34, 71],
    ]),
    RED,
    0,
  );
  line(
    [
      [16, 58],
      [34, 63],
      [52, 58],
    ],
    3.4,
  );
}
function gate() {
  for (const x of [66, 250]) {
    shape(new Path2D(`M${x} 96H${x + 28}V300H${x}Z`), RED, 5);
    shape(new Path2D(`M${x - 9} 296H${x + 37}V318H${x - 9}Z`), INK, 0);
    line(
      [
        [x + 9, 112],
        [x + 9, 288],
      ],
      2.2,
    );
  }
  shape(new Path2D('M52 108H292V130H52Z'), PAPER, 5);
  shape(new Path2D('M60 166H284V184H60Z'), PAPER, 5);
  shape(new Path2D('M146 112H198V178H146Z'), INK, 3);
  g.fillStyle = RED;
  g.beginPath();
  g.arc(172, 145, 17, 0, 7);
  g.fill();
  const roof = (y, w, h) => {
    const c = 172;
    shape(
      blob([
        [c, y],
        [c - w * 0.42, y + h * 0.34],
        [c - w * 0.78, y + h * 0.5],
        [c - w, y + h * 0.18],
        [c - w * 0.94, y + h * 0.62],
        [c - w * 0.7, y + h * 0.98],
        [c, y + h * 1.05],
        [c + w * 0.7, y + h * 0.98],
        [c + w * 0.94, y + h * 0.62],
        [c + w, y + h * 0.18],
        [c + w * 0.78, y + h * 0.5],
        [c + w * 0.42, y + h * 0.34],
      ]),
      INK,
      0,
    );
    for (let i = -8; i <= 8; i++) {
      const t = i / 8.6;
      line(
        [
          [c + t * w * 0.36, y + h * 0.3 + Math.abs(t) * h * 0.12],
          [c + t * w * 0.72, y + h * 0.9],
        ],
        2.1,
        PAPER,
      );
    }
    line(
      [
        [c - w * 0.72, y + h * 0.86],
        [c, y + h * 0.94],
        [c + w * 0.72, y + h * 0.86],
      ],
      2.6,
      PAPER,
    );
  };
  roof(52, 166, 50);
  shape(new Path2D('M132 44H212V60H132Z'), PAPER, 4);
  roof(4, 112, 42);
}
function pine() {
  brush(
    [
      [4, 250],
      [70, 214],
      [150, 206],
      [232, 164],
      [330, 150],
      [420, 108],
    ],
    26,
    INK,
    0.9,
    0.2,
  );
  brush(
    [
      [150, 206],
      [190, 232],
      [262, 238],
      [330, 226],
    ],
    15,
    INK,
    0.6,
    0.2,
  );
  brush(
    [
      [232, 164],
      [250, 120],
      [300, 88],
    ],
    13,
    INK,
    0.6,
    0.2,
  );
  line(
    [
      [20, 240],
      [80, 214],
      [150, 205],
    ],
    2.4,
    PAPER,
  );
  const pad = (cx, cy, rx, ry) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (i / 10) * Math.PI;
      pts.push([
        cx + Math.cos(a) * rx * (1 + 0.05 * Math.sin(i * 2.4)),
        cy + Math.sin(a) * ry * (1 + 0.13 * Math.sin(i * 3.1)),
      ]);
    }
    pts.push([cx + rx * 0.5, cy + ry * 0.24], [cx, cy + ry * 0.14], [cx - rx * 0.5, cy + ry * 0.24]);
    shape(blob(pts), PAPER, 5);
    for (let i = 0; i < 15; i++) {
      const a = Math.PI + ((i + 0.5) / 15) * Math.PI,
        r = 0.52 + 0.12 * (i % 2);
      line(
        [
          [cx + Math.cos(a) * rx * 0.2, cy - 2 + Math.sin(a) * ry * 0.2],
          [cx + Math.cos(a) * rx * (r + 0.24), cy + Math.sin(a) * ry * (r + 0.24)],
        ],
        2.3,
      );
    }
  };
  pad(300, 92, 74, 48);
  pad(396, 112, 66, 42);
  pad(208, 146, 60, 38);
  pad(318, 214, 70, 40);
  pad(112, 190, 52, 32);
}
function bambooStalk() {
  for (let i = 0; i < 4; i++) {
    const y = i * 128;
    shape(new Path2D(`M17 ${y + 5}Q21 ${y + 64} 17 ${y + 123}H51Q47 ${y + 64} 51 ${y + 5}Z`), PAPER, 5);
    line(
      [
        [26, y + 18],
        [28, y + 64],
        [26, y + 108],
      ],
      2.2,
    );
    shape(new Path2D(`M12 ${y - 5}H56V${y + 5}H12Z`), INK, 0);
  }
  shape(new Path2D('M12 507H56V517H12Z'), INK, 0);
}
function bambooLeaves() {
  line(
    [
      [6, 20],
      [70, 44],
      [132, 84],
    ],
    5,
  );
  for (const [x, y, a, L, w] of [
    [52, 36, 18, 96, 22],
    [56, 38, 66, 88, 20],
    [82, 52, 96, 92, 22],
    [92, 58, 34, 104, 22],
    [112, 72, 70, 94, 22],
    [130, 84, 20, 74, 18],
    [128, 84, 106, 80, 18],
    [34, 30, 100, 76, 18],
  ]) {
    const q = rad(a),
      c = Math.cos(q),
      s = Math.sin(q),
      T = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    shape(
      blob([
        T(0, 0),
        T(L * 0.32, -w * 0.5),
        T(L * 0.7, -w * 0.3),
        T(L, 0),
        T(L * 0.7, w * 0.3),
        T(L * 0.32, w * 0.5),
      ]),
      INK,
      0,
    );
    line([T(L * 0.12, 0), T(L * 0.8, 0)], 1.9, PAPER);
  }
}
function ridge() {
  const W = 1024,
    f = (x) => {
      const a = (x / W) * 6.28318;
      return (
        118 -
        46 * Math.pow(Math.abs(Math.sin(a * 1.5 + 0.6)), 1.5) -
        34 * Math.pow(Math.abs(Math.sin(a * 2.5 + 2)), 1.4) -
        11 * Math.abs(Math.sin(a * 6)) -
        5 * Math.sin(a * 17)
      );
    };
  const p = new Path2D();
  p.moveTo(-8, 240);
  for (let x = -8; x <= W + 8; x += 4) p.lineTo(x, f(x));
  p.lineTo(W + 8, 240);
  p.closePath();
  g.fillStyle = PAPER;
  g.fill(p);
  g.save();
  g.clip(p);
  let s = 7;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 430; i++) {
    const x = R() * W,
      d = R() * R() * 96 + 7,
      y = f(x) + d,
      sl = (f(x + 6) - f(x - 6)) / 12,
      L = 12 + R() * 26;
    for (const o of [0, -W, W])
      line(
        [
          [x + o, y],
          [x + o + L * 0.5 * Math.sign(sl || 1), y + L * (0.55 + Math.abs(sl) * 0.4)],
          [x + o + L * 0.62 * Math.sign(sl || 1), y + L],
        ],
        1.6 + R() * 1.3,
      );
  }
  g.restore();
  const q = new Path2D();
  for (let x = -8; x <= W + 8; x += 4) x < -7 ? q.moveTo(x, f(x)) : q.lineTo(x, f(x));
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.lineJoin = 'round';
  g.stroke(q);
}
function petal() {
  shape(
    blob([
      [6, 22],
      [14, 8],
      [30, 6],
      [34, 14],
      [26, 28],
      [12, 32],
    ]),
    RED,
    3,
  );
}
const round = (r, fill) => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(32, 32, r, 0, 7);
  g.fill();
};
/* A bead on a thread. The chosen one shows its red heart. */
const bead = (chosen) => () => {
  round(29, INK);
  round(23, PAPER);
  if (!chosen) return;
  round(19.5, INK);
  round(15.8, RED);
};
function enso() {
  const n = 70,
    L = [],
    R2 = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = rad(-62 + t * 338),
      w = (t < 0.06 ? t / 0.06 : 1) * lerp(13, 3.2, Math.pow(t, 1.5)),
      r = 80 + 1.6 * Math.sin(t * 9);
    L.push([100 + Math.cos(a) * (r + w), 100 + Math.sin(a) * (r + w)]);
    R2.unshift([100 + Math.cos(a) * (r - w), 100 + Math.sin(a) * (r - w)]);
  }
  const p = new Path2D();
  [...L, ...R2].forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q)));
  p.closePath();
  shape(p, INK, 0);
  for (const [r, a, b] of [
    [76, 120, 262],
    [83, 150, 268],
    [80, 190, 274],
  ]) {
    const q = [];
    for (let i = 0; i <= 8; i++) {
      const t = rad(lerp(a, b, i / 8));
      q.push([100 + Math.cos(t) * r, 100 + Math.sin(t) * r]);
    }
    line(q, 1.7, PAPER);
  }
}
function rod() {
  shape(new Path2D('M26 8H274V28H26Z'), INK, 0);
  for (const x of [4, 274]) shape(new Path2D(`M${x} 3H${x + 22}V33H${x}Z`), RED, 4);
  line(
    [
      [34, 14],
      [266, 14],
    ],
    2,
    PAPER,
  );
}
const SEAL = [
  // ten track seals, white line on red
  () => {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.2;
      W(
        [
          [75, 75],
          [75 + Math.cos(a) * 50, 75 + Math.sin(a) * 50],
        ],
        4.5,
      );
    }
    for (const r of [17, 32, 46])
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.2,
          b = a + Math.PI / 4,
          m = (a + b) / 2;
        W(
          [
            [75 + Math.cos(a) * r, 75 + Math.sin(a) * r],
            [75 + Math.cos(m) * r * 0.82, 75 + Math.sin(m) * r * 0.82],
            [75 + Math.cos(b) * r, 75 + Math.sin(b) * r],
          ],
          4,
        );
      }
  },
  () => {
    Y('M48 90L73 26L102 90ZM48 90L75 118L102 90M48 90L20 46L64 104M102 90L124 48L136 60M73 26L75 118', 5.4);
  },
  () => {
    Y('M28 34H122V116H28ZM28 62H122', 5.5);
    for (const x of [47, 75, 103]) Y(`M${x} 34V116`, 3.4);
    for (const [x, y] of [
      [47, 48],
      [75, 53],
      [103, 46],
      [47, 78],
      [47, 90],
      [75, 92],
      [75, 104],
      [103, 76],
      [103, 102],
    ]) {
      g.fillStyle = PAPER;
      g.beginPath();
      g.ellipse(x, y, 10.5, 5.6, 0, 0, 7);
      g.fill();
    }
  },
  () => {
    for (const [x, y] of [
      [50, 54],
      [75, 75],
      [100, 96],
    ]) {
      g.save();
      g.translate(x, y);
      g.rotate(rad(45));
      Y('M-15 -10H15A10 10 0 0 1 15 10H-15A10 10 0 0 1 -15 -10Z', 7);
      g.restore();
    }
  },
  () => {
    Y('M24 44Q75 30 126 44', 9);
    Y('M34 62H116', 6);
    Y('M46 48V120M104 48V120', 8);
    g.fillStyle = PAPER;
    g.beginPath();
    g.arc(75, 96, 15, 0, 7);
    g.fill();
  },
  () => {
    Y('M44 62Q75 58 106 62M36 88Q75 82 114 88M28 116Q75 108 122 116', 7);
    Y('M58 62V84M92 62V84M52 90V112M98 90V112', 5);
    Y('M75 60V44', 5);
    Y('M60 40A21 21 0 0 1 90 40M50 30A35 35 0 0 1 100 30', 4.6);
  },
  () => {
    shape(
      blob([
        [75, 28],
        [62, 38],
        [60, 54],
        [66, 62],
        [46, 78],
        [42, 102],
        [58, 120],
        [92, 120],
        [108, 102],
        [104, 78],
        [84, 62],
        [90, 54],
        [88, 38],
      ]),
      null,
      0,
    );
    g.strokeStyle = PAPER;
    g.lineWidth = 6;
    g.stroke(
      blob([
        [75, 32],
        [62, 40],
        [61, 54],
        [66, 63],
        [47, 78],
        [43, 101],
        [58, 119],
        [92, 119],
        [107, 101],
        [103, 78],
        [84, 63],
        [89, 54],
        [88, 40],
      ]),
    );
    Y('M75 32Q78 22 88 22', 5);
    Y('M44 92H62L69 78L80 106L87 92H106', 4.6);
  },
  () => {
    Y('M34 96Q34 42 75 42Q116 42 116 96', 7);
    Y('M34 96H116M44 80Q75 70 106 80', 5);
    Y('M75 42V68M56 48L62 72M94 48L88 72', 3.6);
    Y('M75 40Q60 30 54 18M75 40Q90 30 96 18', 7);
    Y('M34 96L24 118M116 96L126 118', 6);
    Y('M54 98V114M96 98V114', 5);
  },
  () => {
    Y('M22 108Q30 48 80 42Q114 40 118 66Q118 84 100 82Q88 78 94 68', 7);
    Y('M34 112Q42 66 78 62M50 114Q56 84 80 80', 4.6);
    Y('M22 122Q36 112 50 122T78 122T106 122T128 120', 5.5);
    for (const [x, y] of [
      [104, 30],
      [120, 42],
      [90, 28],
    ]) {
      g.fillStyle = PAPER;
      g.beginPath();
      g.arc(x, y, 4, 0, 7);
      g.fill();
    }
  },
  () => {
    Y('M62 126Q70 84 92 40M86 126Q84 100 74 76', 5);
    for (const [x, y, a] of [
      [92, 38, -70],
      [84, 54, -120],
      [98, 56, -20],
      [78, 70, -128],
      [92, 74, -14],
      [70, 86, -140],
      [66, 64, -110],
      [60, 76, -160],
    ]) {
      const q = rad(a),
        T = (u, v) => [x + u * Math.cos(q) - v * Math.sin(q), y + u * Math.sin(q) + v * Math.cos(q)];
      shape(blob([T(0, 0), T(9, -6), T(22, 0), T(9, 6)]), PAPER, 0);
    }
    Y('M62 126Q44 108 30 104M86 126Q104 108 122 106', 4.6);
  },
];
const W = (p, w) => line(p, w, PAPER),
  Y = (d, w) => {
    g.strokeStyle = PAPER;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(new Path2D(d));
  };
const seal = (i) => () => {
  shape(
    blob([
      [14, 8],
      [75, 5],
      [136, 9],
      [144, 40],
      [142, 76],
      [145, 112],
      [137, 142],
      [76, 145],
      [13, 141],
      [6, 108],
      [8, 74],
      [5, 38],
    ]),
    RED,
    0,
  );
  SEAL[i]();
};
const PEOPLE = [
  ['cape', 176, 160, cape],
  ['hat', 152, 86, hat],
  ['head', 72, 90, head],
  ['cheer', 220, 216, cheer],
  ['laptopA', 130, 96, () => laptop(0)],
  ['laptopB', 130, 96, () => laptop(1)],
  ['robotA', 138, 130, () => robot(0)],
  ['robotB', 138, 130, () => robot(1)],
  ['drone', 168, 80, drone],
  ['tea', 160, 82, tea],
  ['steam', 56, 100, steam],
  ['lantern', 96, 190, lantern],
  ['skyLantern', 68, 76, skyLantern],
  ['gate', 344, 322, gate],
  ['pine', 470, 280, pine],
  ['bamboo', 68, 520, bambooStalk],
  ['leaves', 220, 190, bambooLeaves],
  ['petal', 40, 40, petal],
  ['bead', 64, 64, bead(false)],
  ['beadOn', 64, 64, bead(true)],
  ['dot', 64, 64, () => round(26, RED)],
  ['enso', 200, 200, enso],
  ['rod', 300, 38, rod],
  ...SEAL.map((_, i) => ['seal' + i, 150, 150, seal(i)]),
  ['ridge', 1024, 240, ridge],
];
