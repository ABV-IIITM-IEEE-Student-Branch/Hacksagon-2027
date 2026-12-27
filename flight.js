/* The choreography, and nothing else. Change a number here and the flight changes.

   POINTS is one continuous line through space. The head leads along it, the body follows through the same curve.
   [x, y, z, options]   x, y: where the head is on a 1440 x 900 screen when it gets there
                        z: depth. 0 is the lettering, minus is behind it and smaller, plus is in front and bigger
   v     scroll position in screens at which the head must be here (points without one are timed automatically)
   look  the way the head faces while it hovers
   n     which side the spine is on: 1 left of travel, -1 right of travel, 0 up
   c     1 = measured from the centre of the screen, so circles stay circles on any screen. 2 = the same, squeezed to fit narrow ones
   at    read x and y as seen from this screen (0 hero, 1 numbers, 2 tracks ...) instead of when the head arrives
   S, N  another [x, y, z] for squarish windows, and for tall ones such as phones
   m     size of the dragon here                                                                                  */
window.FLIGHT = (() => {
  const ring = (from, to, step, z0, z1) => { const o = []; for (let a = from; a <= to; a += step) { const q = (a - from) / (to - from), r = a * Math.PI / 180; o.push([720 + 325 * Math.cos(r), 500 + 325 * Math.sin(r), z0 + (z1 - z0) * q, { c: 1, at: 6, n: 1, m: .8, a: .3 }]); } return o; };
  const end = ring(20, 636, 22, -40, 40); end[end.length - 1][3].v = 13.3;

  const POINTS = [
    // arrival: from far behind the sun, over the top, round the left edge
    [900, 520, -3300], [1020, 460, -3050], [1170, 360, -2600], [1150, 150, -2000], [870, 45, -1400], [500, 70, -850], [150, 240, -380], [-110, 470, 20], [-235, 640, 190], [-150, 735, 210], [10, 690, 130, { n: 1 }],
    // through the wordmark: in front of the H, over the A, behind the C and K, under the S A G, up behind the N
    [125, 560, 60, { n: 1 }], [222, 392, -85, { n: 1 }], [345, 275, -80, { n: 1 }], [460, 318, -100, { n: 1 }], [545, 455, -115, { n: 1 }], [632, 600, 45, { n: 1, N: [632, 560, 45] }], [770, 705, 45, { n: 1, N: [765, 628, 45] }], [930, 726, 0, { n: 1, N: [930, 645, 0] }], [1085, 690, -50, { n: 1, N: [1085, 615, -50] }], [1190, 600, -90, { n: 1, N: [1190, 542, -90] }], [1200, 490, -100, { n: 1 }], [1125, 405, -90, { n: 1 }], [1062, 318, -50, { n: 1 }],
    [1078, 228, 0, { v: 0, n: 1, look: [1, 0, 0] }], [1092, 205, 5, { v: .55, n: 1, look: [1, 0, 0] }],
    // off into the sun until it is tiny, then back towards us
    [1150, 165, -40], [1255, 135, -260], [1300, 230, -760], [1190, 350, -1350], [1000, 430, -1900], [800, 470, -2350], [620, 500, -2600], [490, 480, -2580], [510, 400, -2250], [690, 345, -1750], [980, 320, -1050], [1330, 330, -380], [1590, 400, 90], [1680, 540, 300], [1540, 660, 330, { n: -1 }],
    // back the other way through 4,900+
    [1330, 645, 240, { S: [1330, 380, 200], at: 1, n: -1 }], [1165, 575, 120, { S: [1165, 392, 120], at: 1, n: -1 }], [1035, 470, -30, { S: [1035, 340, 20], at: 1, n: -1 }], [918, 330, -110, { S: [918, 245, -30], at: 1, n: -1 }], [800, 192, -110, { S: [800, 160, -40], at: 1, n: -1 }], [672, 122, -90, { S: [680, 118, -40], at: 1, n: -1 }], [545, 180, -100, { S: [570, 160, -40], at: 1, n: -1 }], [478, 320, -95, { S: [500, 250, -40], at: 1, n: -1 }], [462, 485, -60, { S: [470, 340, -40], at: 1, n: -1 }], [408, 628, -70, { S: [400, 400, -40], at: 1, n: -1 }], [305, 690, -80, { S: [290, 420, -40], at: 1, n: -1 }], [208, 622, -80, { S: [195, 385, -40], at: 1, n: -1 }], [206, 508, -80, { S: [178, 318, -30], at: 1, n: -1 }], [285, 425, -70, { S: [232, 272, -20], at: 1, n: -1 }], [352, 340, -40, { S: [290, 240, -10], at: 1, n: -1 }],
    [345, 245, 0, { S: [345, 205, 0], v: 2.9, n: -1, look: [-1, 0, 0] }], [333, 222, 5, { S: [340, 190, 5], v: 3.25, n: -1, look: [-1, 0, 0] }],
    // out past the left edge, then straight across the screen, huge, right in front of you, and up before the black sun
    [262, 140, 60, { at: 1 }], [140, 110, 240, { at: 1 }], [-20, 220, 450, { at: 1 }], [-170, 420, 620, { at: 1.15 }], [-90, 640, 690, { at: 1.3 }], [240, 650, 700, { at: 1.4 }], [650, 540, 660, { at: 1.5 }], [1080, 480, 560, { at: 1.58 }], [1480, 560, 420, { at: 1.68 }], [1680, 800, 330, { at: 1.85 }], [1560, 1060, 360, { at: 2 }], [1240, 1210, 430, { at: 2 }], [930, 1190, 460, { at: 2 }], [810, 1060, 450, { at: 2, n: 1 }], [930, 935, 410, { at: 2, n: 1 }], [1140, 810, 340, { at: 2, n: 1, N: [1420, 820, 150] }], [1262, 650, 275, { at: 2, n: 1, N: [1530, 600, 120] }], [1240, 490, 240, { at: 2, n: 1, S: [1190, 490, 215], N: [1500, 400, 120] }], [1160, 400, 235, { at: 2, n: 1, S: [1080, 392, 205], N: [1250, 290, 110] }],
    [1118, 310, 230, { v: 5.25, n: 1, S: [1024, 305, 195], N: [1075, 212, 90], look: [1, 0, 0] }], [1128, 288, 225, { v: 5.65, n: 1, S: [1034, 285, 190], N: [1066, 202, 90], look: [1, 0, 0] }],
    // the dive: round the dates, in front of one and behind the next
    [1185, 185, 160], [1275, 200, 20], [1315, 340, -150], [1240, 470, -180], [1110, 510, -60], [930, 570, 220], [720, 605, 350, { v: 7.12 }], [500, 575, 210], [400, 530, 0, { v: 7.36 }], [480, 560, -260], [720, 590, -470, { v: 7.59 }], [960, 330, -300, { at: 4 }], [1150, 420, -120, { at: 4 }], [1290, 450, 10, { at: 4 }], [1372, 380, 60, { at: 4 }], [1345, 285, 70, { at: 4 }], [1252, 238, 60, { at: 4 }],
    [1155, 235, 45, { v: 8.32, look: [-.86, .4, .3] }], [1132, 232, 45, { v: 8.7, look: [-.86, .4, .3] }],
    // round the pearl: across the front, behind it, and out the other side to guard it
    [1010, 215, 20, { at: 4 }], [860, 250, -60, { at: 4.2 }], [540, 330, -160, { at: 4.4 }], [240, 460, -120, { at: 4.6 }], [40, 570, 60, { at: 4.8 }], [70, 680, 230, { at: 5 }], [270, 715, 330, { c: 2, at: 5 }], [500, 722, 360, { c: 2, at: 5 }], [720, 722, 370, { c: 2, at: 5 }], [950, 700, 320, { c: 2, at: 5 }], [1150, 625, 180, { c: 2, at: 5 }], [1210, 510, -40, { c: 2, at: 5 }], [1130, 405, -260, { c: 2, at: 5 }], [940, 330, -400, { c: 2, at: 5 }], [700, 295, -440, { c: 2, at: 5 }], [460, 290, -380, { c: 2, at: 5 }], [250, 290, -260, { c: 2, at: 5 }], [118, 318, -110, { c: 2, at: 5 }], [66, 385, 50, { c: 2, at: 5 }], [100, 448, 160, { c: 2, at: 5, S: [90, 390, 120] }], [176, 428, 205, { c: 2, at: 5, S: [170, 330, 130] }],
    [218, 340, 205, { v: 10.4, c: 2, at: 5, n: 1, look: [.94, -.05, .3], S: [240, 235, 120] }], [226, 316, 205, { v: 10.85, c: 2, at: 5, n: 1, look: [.94, -.05, .3], S: [250, 215, 120] }],
    // over the top, down after the last sun, and closed round it
    [420, 290, 190, { at: 5 }], [660, 260, 240, { at: 5 }], [930, 320, 270, { at: 5.1 }], [1150, 450, 240, { at: 5.35 }], [1230, 520, 120, { at: 5.7, n: 1 }],
    ...end
  ];

  // each sun becomes the next page. ball: small sun flying ahead of the dragon [from, starts to settle, settled]. swell: [starts, fills the screen]
  const K = 0, R = 1, W = 2;
  const SUNS = [
    { ground: K, sun: R, x: 720, y: 450, r: 387, z: -900, swell: [.62, 1.22] },
    { ground: R, sun: W, x: 275, y: 262, r: 168, z: -260, ball: [1.22, 2.45, 2.95], swell: [3.12, 3.66] },
    { ground: W, sun: K, x: 1100, y: 372, r: 262, z: -300, ball: [3.66, 4.8, 5.3], swell: [5.5, 6.05], N: { x: 1060, y: 205, r: 150 } },
    { ground: K, sun: R, x: 300, y: 775, r: 64, z: -300, ball: [6.05, 7.85, 8.35], swell: [8.5, 9.05] },
    { ground: R, sun: W, x: 720, y: 450, r: 285, z: -2, c: 1, ball: [9.05, 9.6, 10.2], swell: [10.8, 11.4] },
    { ground: W, sun: R, x: 720, y: 500, r: 268, z: -900, c: 1, ball: [11.4, 12.0, 12.7] }
  ];

  // ink pieces that cross while the page is changing: they rise past at their own speed. x, width and drift in 1440ths of the screen
  const PROPS = [
    { art: 'pagoda', x: 250, w: 330, z: 200, v: [1.3, 2.42] },
    { art: 'cloud', x: 1060, w: 640, z: 420, v: [1.42, 2.28], dx: 90 },
    { art: 'cloud', x: 330, w: 820, z: 760, v: [3.78, 4.62], dx: -60 },
    { art: 'cloud', x: 1120, w: 380, z: -240, v: [3.7, 4.8], dx: 70 },
    { art: 'cloud', x: 330, w: 560, z: 420, v: [6.12, 7.0], dx: -40 },
    { art: 'cloud', x: 700, w: 520, z: 620, v: [6.2, 6.92], dx: 60 },
    { art: 'cloud', x: 760, w: 300, z: -600, v: [6.2, 7.55] },
    { art: 'cloud', x: 300, w: 700, z: 640, v: [9.06, 9.9], dx: -80 },
    { art: 'cloud', x: 1180, w: 420, z: -300, v: [8.95, 10.05], dx: 60 },
    { art: 'pagoda', x: 1210, w: 300, z: -400, v: [11.5, 12.62] },
    { art: 'cloud', x: 420, w: 680, z: 520, v: [11.62, 12.5], dx: 80 }
  ];
  return { POINTS, SUNS, PROPS, L0: 4030 };
})();
