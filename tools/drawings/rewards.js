/* The rewards on the line, and the letter. Each drawing is a function; the list at the end gives its name, width, height and function. */
function shirt() {
  line(
    [
      [86, 2],
      [86, 20],
    ],
    3,
  );
  line(
    [
      [40, 30],
      [86, 12],
      [132, 30],
    ],
    4,
  ); // hanger
  shape(
    blob([
      [62, 26],
      [44, 30],
      [24, 42],
      [6, 72],
      [14, 84],
      [34, 92],
      [42, 82],
      [42, 108],
      [40, 146],
      [86, 150],
      [132, 146],
      [130, 108],
      [130, 82],
      [138, 92],
      [158, 84],
      [166, 72],
      [148, 42],
      [128, 30],
      [110, 26],
      [98, 36],
      [86, 39],
      [74, 36],
    ]),
    INK,
    0,
  );
  line(
    [
      [62, 28],
      [73, 40],
      [86, 43],
      [99, 40],
      [110, 28],
    ],
    3,
    PAPER,
  );
  line(
    [
      [42, 82],
      [44, 66],
    ],
    2.4,
    PAPER,
  );
  line(
    [
      [130, 82],
      [128, 66],
    ],
    2.4,
    PAPER,
  );
  line(
    [
      [14, 76],
      [36, 85],
    ],
    2.2,
    PAPER,
  );
  line(
    [
      [158, 76],
      [136, 85],
    ],
    2.2,
    PAPER,
  );
  g.fillStyle = RED;
  g.beginPath();
  g.arc(86, 82, 23, 0, 7);
  g.fill();
  g.strokeStyle = PAPER;
  g.lineWidth = 3.4;
  g.beginPath();
  g.arc(86, 82, 23, 0, 7);
  g.stroke();
  line(
    [
      [58, 96],
      [68, 86],
      [80, 92],
      [92, 84],
      [104, 92],
      [114, 86],
    ],
    4.6,
    PAPER,
  );
  line(
    [
      [46, 138],
      [86, 142],
      [126, 138],
    ],
    2.2,
    PAPER,
  );
  line(
    [
      [60, 112],
      [58, 132],
    ],
    1.8,
    PAPER,
  );
  line(
    [
      [112, 112],
      [114, 132],
    ],
    1.8,
    PAPER,
  );
}
function pouch() {
  line(
    [
      [60, 0],
      [60, 14],
    ],
    3,
  );
  line(
    [
      [60, 12],
      [36, 26],
      [50, 40],
    ],
    3.6,
    RED,
  );
  line(
    [
      [60, 12],
      [84, 26],
      [70, 40],
    ],
    3.6,
    RED,
  );
  shape(
    blob([
      [34, 34],
      [28, 44],
      [42, 54],
      [22, 74],
      [8, 104],
      [14, 136],
      [40, 150],
      [60, 152],
      [80, 150],
      [106, 136],
      [112, 104],
      [98, 74],
      [78, 54],
      [92, 44],
      [86, 34],
      [72, 40],
      [60, 32],
      [48, 40],
    ]),
    PAPER,
    5,
  );
  shape(new Path2D('M40 49Q60 56 80 49L78 60Q60 66 42 60Z'), RED, 3.4);
  g.save();
  g.clip(
    blob([
      [42, 58],
      [22, 76],
      [9, 104],
      [14, 136],
      [40, 149],
      [60, 151],
      [80, 149],
      [106, 136],
      [111, 104],
      [98, 76],
      [78, 58],
      [60, 62],
    ]),
  );
  for (let j = 0; j < 5; j++)
    for (let i = -1; i < 5; i++) {
      const x = i * 28 + (j % 2) * 14 + 4,
        y = 88 + j * 16;
      for (const r of [15, 9.5, 4.5]) {
        g.strokeStyle = INK;
        g.lineWidth = 2.1;
        g.fillStyle = PAPER;
        g.beginPath();
        g.arc(x, y + 8, r, Math.PI, 0);
        if (r === 15) g.fill();
        g.stroke();
      }
    }
  g.restore();
  shape(
    blob(
      [
        [42, 58],
        [22, 76],
        [9, 104],
        [14, 136],
        [40, 149],
        [60, 151],
        [80, 149],
        [106, 136],
        [111, 104],
        [98, 76],
        [78, 58],
      ],
      false,
    ),
    null,
    4.6,
  );
  line(
    [
      [86, 50],
      [100, 60],
      [98, 72],
    ],
    3.4,
    RED,
  );
}
function coin() {
  line(
    [
      [66, 0],
      [66, 12],
    ],
    3,
  );
  g.fillStyle = INK;
  g.beginPath();
  g.arc(66, 78, 63, 0, 7);
  g.fill();
  g.strokeStyle = PAPER;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(66, 78, 55, 0, 7);
  g.stroke();
  g.fillStyle = RED;
  g.beginPath();
  g.arc(66, 78, 45, 0, 7);
  g.fill();
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14;
    line(
      [
        [66 + Math.cos(a) * 49, 78 + Math.sin(a) * 49],
        [66 + Math.cos(a) * 52, 78 + Math.sin(a) * 52],
      ],
      2.4,
      PAPER,
    );
  }
  g.save();
  g.translate(49, 50);
  g.scale(56, 56);
  g.fillStyle = g.strokeStyle = PAPER;
  g.fill(new Path2D('M0 0H.6V.13H0ZM0 .24H.6V.37H0ZM.02 .52H.22L.56 1H.35L.02 .6Z'));
  g.lineWidth = 0.14;
  g.stroke(new Path2D('M.04 .065H.16C.34 .065 .42 .16 .42 .3C.42 .46 .33 .56 .16 .56H.02'));
  g.restore();
  shape(new Path2D('M58 8H74V20H58Z'), PAPER, 3.4);
}
/* A cup on a little swing, so that it can hang on the line like everything else. */
function trophy() {
  line(
    [
      [64, 0],
      [10, 146],
    ],
    3,
  );
  line(
    [
      [64, 0],
      [118, 146],
    ],
    3,
  );
  shape(new Path2D('M4 144H124V157H4Z'), INK, 0);
  line(
    [
      [12, 150],
      [116, 150],
    ],
    2,
    PAPER,
  );
  // the foot and the stem
  shape(new Path2D('M38 128H90V144H38Z'), INK, 0);
  line(
    [
      [45, 136],
      [83, 136],
    ],
    2.4,
    PAPER,
  );
  shape(new Path2D('M46 116H82V129H46Z'), RED, 4);
  shape(new Path2D('M58 98H70L73 117H55Z'), PAPER, 4);
  // the handles
  for (const s of [-1, 1])
    line(
      [
        [64 + s * 33, 47],
        [64 + s * 54, 43],
        [64 + s * 54, 64],
        [64 + s * 40, 80],
        [64 + s * 27, 84],
      ],
      6.5,
    );
  // the cup
  shape(new Path2D('M28 38H100C101 70 90 99 64 101C38 99 27 70 28 38Z'), PAPER, 5);
  g.fillStyle = RED;
  g.beginPath();
  g.arc(64, 65, 16.5, 0, 7);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.stroke();
  line(
    [
      [52, 70],
      [59, 64],
      [66, 69],
      [76, 62],
    ],
    3.4,
    PAPER,
  );
  for (const [x, y, d] of [
    [91, 50, 22],
    [85, 50, 32],
  ])
    line(
      [
        [x, y],
        [x - 3, y + d * 0.55],
        [x - 10, y + d],
      ],
      2.4,
    );
  shape(new Path2D('M23 29H105V41H23Z'), PAPER, 4.6);
}
/* A certificate on a cord, with a seal and its ribbon. */
function certificate() {
  line(
    [
      [82, 0],
      [22, 28],
    ],
    3,
  );
  line(
    [
      [82, 0],
      [142, 28],
    ],
    3,
  );
  shape(new Path2D('M5 28H159V128H5Z'), PAPER, 5);
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.strokeRect(14, 37, 136, 82);
  for (const [x, y] of [
    [14, 37],
    [150, 37],
    [14, 119],
    [150, 119],
  ]) {
    g.fillStyle = INK;
    g.fillRect(x - 4, y - 4, 8, 8);
  }
  line(
    [
      [50, 53],
      [114, 53],
    ],
    7,
  );
  line(
    [
      [30, 69],
      [134, 69],
    ],
    2.6,
  );
  line(
    [
      [38, 80],
      [126, 80],
    ],
    2.6,
  );
  line(
    [
      [27, 104],
      [35, 97],
      [39, 106],
      [48, 98],
      [53, 105],
      [66, 100],
    ],
    2.6,
  );
  line(
    [
      [25, 111],
      [70, 111],
    ],
    2,
  );
  shape(new Path2D('M112 100L105 141L116 134L122 143L124 104Z'), RED, 3.4);
  shape(new Path2D('M130 100L140 140L129 134L122 143L118 104Z'), RED, 3.4);
  const rays = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12,
      r = i % 2 ? 18 : 14.5;
    rays.push([122 + Math.cos(a) * r, 99 + Math.sin(a) * r]);
  }
  shape(blob(rays), RED, 3.4);
  g.fillStyle = PAPER;
  g.beginPath();
  g.arc(122, 99, 6.5, 0, 7);
  g.fill();
}
function letter() {
  shape(new Path2D('M5 9H121V83H5Z'), PAPER, 5);
  line(
    [
      [6, 10],
      [63, 52],
      [120, 10],
    ],
    3.6,
  );
  line(
    [
      [6, 82],
      [46, 42],
    ],
    2.4,
  );
  line(
    [
      [120, 82],
      [80, 42],
    ],
    2.4,
  );
  shape(
    blob([
      [63, 38],
      [74, 42],
      [77, 52],
      [72, 62],
      [62, 64],
      [52, 60],
      [49, 50],
      [54, 41],
    ]),
    RED,
    3,
  );
  line(
    [
      [57, 55],
      [63, 47],
      [69, 54],
    ],
    2.6,
    PAPER,
  );
}
const REWARDS = [
  ['shirt', 172, 156, shirt],
  ['pouch', 120, 158, pouch],
  ['coin', 132, 144, coin],
  ['trophy', 128, 160, trophy],
  ['certificate', 164, 146, certificate],
  ['letter', 126, 90, letter],
];
