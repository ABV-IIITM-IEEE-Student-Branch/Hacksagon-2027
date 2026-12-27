/* The surfaces of the castle: roofs, walls, stones. Each drawing is a function; the list at the end gives its name, width, height and function. */
let sd = 11;
const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
  jit = (a) => (rn() - 0.5) * a,
  slab_ = (w, h, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, w, h);
  };
function tTop() {
  slab_(256, 112, PAPER);
  const rows = [6, 25, 44, 63, 82];
  for (const y of rows) {
    let x = -4;
    while (x < 256) {
      const L = 26 + rn() * 46;
      if (rn() > 0.12)
        line(
          [
            [x, y + jit(2)],
            [x + L * 0.5, y + jit(2.4)],
            [x + L, y + jit(2)],
          ],
          3.1,
        );
      x += L + rn() * 9;
    }
  }
  rows.forEach((y, i) => {
    for (let x = (i % 2) * 11 + 4; x < 256; x += 22) {
      if (rn() < 0.2) continue;
      const a = x + jit(5);
      line(
        [
          [a, y + 1],
          [a + jit(3), y + 18],
        ],
        2.6,
      );
    }
  });
  for (let i = 0; i < 9; i++) {
    const x = rn() * 240,
      y = rows[i % 4] + 3;
    g.fillStyle = INK;
    g.fillRect(x, y, 14 + rn() * 10, 14);
  }
  g.fillStyle = INK;
  g.fillRect(0, 100, 256, 12);
  for (let x = 0; x < 256; x += 16) {
    g.beginPath();
    g.arc(x + 8, 100, 7.4, Math.PI, 0);
    g.fill();
  }
}
function tDark() {
  slab_(256, 112, INK);
  for (let r = 0; r < 6; r++)
    for (let x = (r % 2) * 9; x < 256; x += 20) {
      if (rn() < 0.3) continue;
      const y = 12 + r * 14.5;
      line(
        [
          [x + jit(3), y],
          [x + 11 + jit(3), y + jit(2)],
        ],
        2.2,
        PAPER,
      );
    }
  for (let x = 3; x < 256; x += 16) {
    g.fillStyle = PAPER;
    g.fillRect(x, 102, 9, 5);
  }
}
function tUnder() {
  slab_(256, 72, INK);
  for (let x = 8; x < 256; x += 16) {
    const a = 14 + rn() * 26;
    line(
      [
        [x, 6],
        [x, 6 + a],
      ],
      2,
      PAPER,
    );
  }
  line(
    [
      [0, 3],
      [128, 3],
      [256, 3],
    ],
    2.4,
    PAPER,
  );
}
function tWall() {
  slab_(256, 104, INK);
  g.fillStyle = PAPER;
  for (let x = 3; x < 256; x += 16) g.fillRect(x + jit(1.4), 6 + jit(1.4), 9.5, 13);
  g.fillRect(0, 90, 256, 3.4);
  for (let i = 0; i < 4; i++) {
    const x = 9 + i * 64;
    g.fillStyle = PAPER;
    g.fillRect(x, 31, 46, 47);
    g.fillStyle = INK;
    g.fillRect(x + 6, 37, 15, 35);
    g.fillRect(x + 25, 37, 15, 35);
    g.fillStyle = PAPER;
    g.fillRect(x + 6, 52, 15, 3);
    g.fillRect(x + 25, 52, 15, 3);
  }
}
function tBase() {
  slab_(256, 112, PAPER);
  let y = 0;
  for (const h of [26, 30, 27, 29]) {
    let x = -rn() * 30;
    line(
      [
        [-4, y + jit(3)],
        [64, y + jit(5)],
        [128, y + jit(5)],
        [192, y + jit(5)],
        [260, y + jit(3)],
      ],
      4.6,
    );
    while (x < 256) {
      const w = 30 + rn() * 34;
      line(
        [
          [x + w, y + 1],
          [x + w + jit(9), y + h * 0.5],
          [x + w + jit(9), y + h],
        ],
        4.2,
      );
      if (rn() > 0.45) {
        const a = x + 8 + rn() * 10,
          b = y + 8 + rn() * 6;
        line(
          [
            [a, b],
            [a + 9, b + 3],
          ],
          1.8,
        );
        line(
          [
            [a + 3, b + 6],
            [a + 12, b + 9],
          ],
          1.8,
        );
      }
      if (rn() > 0.8) {
        g.fillStyle = INK;
        g.fillRect(x + 4, y + 4, w - 6, h - 6);
      }
      x += w;
    }
    y += h;
  }
}
function tStep() {
  slab_(128, 96, PAPER);
  for (let i = 0; i <= 8; i++)
    line(
      [
        [0, i * 12],
        [128, i * 12],
      ],
      i % 8 ? 3.6 : 6,
    );
  g.fillStyle = INK;
  g.fillRect(0, 0, 9, 96);
  g.fillRect(119, 0, 9, 96);
}
function tGable() {
  shape(new Path2D('M80 4L156 96H4Z'), INK, 0);
  line(
    [
      [80, 11],
      [45, 53],
      [13, 91],
    ],
    5,
    PAPER,
  );
  line(
    [
      [80, 11],
      [115, 53],
      [147, 91],
    ],
    5,
    PAPER,
  );
  shape(new Path2D('M80 30L122 82H38Z'), PAPER, 3);
  g.fillStyle = RED;
  g.beginPath();
  g.arc(80, 63, 13, 0, 7);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 3.4;
  g.stroke();
  line(
    [
      [20, 92],
      [80, 92],
      [140, 92],
    ],
    3,
    PAPER,
  );
}
function tDoor() {
  slab_(160, 104, INK);
  g.fillStyle = PAPER;
  for (let x = 3; x < 160; x += 16) g.fillRect(x, 5, 9.5, 11);
  g.fillRect(34, 24, 92, 80);
  g.fillStyle = RED;
  g.fillRect(39, 29, 39, 75);
  g.fillRect(82, 29, 39, 75);
  g.fillStyle = INK;
  for (const a of [46, 58, 70, 89, 101, 113])
    for (const b of [38, 52, 66, 80, 94]) {
      g.beginPath();
      g.arc(a, b, 2.7, 0, 7);
      g.fill();
    }
  g.fillStyle = PAPER;
  g.fillRect(8, 30, 18, 44);
  g.fillRect(134, 30, 18, 44);
  g.fillStyle = INK;
  for (const x of [15, 141]) g.fillRect(x, 30, 3.6, 44);
}
function spire() {
  // the team's finial, carried on upwards: more rings, then a jewel
  const x = 70;
  g.strokeStyle = INK;
  g.lineCap = 'round';
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(x, 40);
  g.lineTo(x, 250);
  g.stroke();
  for (const [y, r] of [
    [70, 20],
    [98, 25],
    [126, 30],
    [154, 35],
  ]) {
    g.lineWidth = 8;
    g.beginPath();
    g.ellipse(x, y, r, 9, 0, 0, 7);
    g.stroke();
  }
  g.drawImage(pagodaPicture, 284, 14, 130, 128, x - 73, 176, 130, 128);
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(x, 170);
  g.lineTo(x, 200);
  g.stroke();
  shape(
    blob([
      [x, 2],
      [x - 13, 24],
      [x - 10, 42],
      [x + 10, 42],
      [x + 13, 24],
    ]),
    RED,
    5,
  );
}
function tLine() {
  g.fillStyle = INK;
  g.fillRect(0, 5, 48, 14);
}
function tRail() {
  g.fillStyle = INK;
  g.fillRect(0, 5, 48, 14);
  g.fillStyle = PAPER;
  g.fillRect(0, 9.5, 48, 5);
}
const CASTLE = [
  ['tLine', 48, 24, tLine],
  ['tRail', 48, 24, tRail],
  ['tTop', 256, 112, tTop],
  ['tDark', 256, 112, tDark],
  ['tUnder', 256, 72, tUnder],
  ['tWall', 256, 104, tWall],
  ['tBase', 256, 112, tBase],
  ['tStep', 128, 96, tStep],
  ['tDoor', 160, 104, tDoor],
  ['tGable', 160, 100, tGable],
  ['spire', 140, 306, spire],
];
