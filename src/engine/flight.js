/* The choreography, and nothing else. Change a number here and the flight changes.

   Each screen of the page has its own list of points. Together they make one continuous line through space:
   the dragon's head leads along it and the body follows through the same curve.
   [x, y, z, options]   x, y: where the head is on a 1440 x 900 screen when it gets there
                        z: depth. 0 is the lettering, minus is behind it and smaller, plus is in front and bigger
   v     how far this screen has been scrolled, in screens, when the head must be here. Points without one are timed automatically
   at    read x and y as seen when this screen is in place (0), or the next one (1), instead of when the head arrives
   look  the way the head faces while it hovers
   n     which side the spine is on: 1 left of travel, -1 right of travel, 0 up
   c     1 = measured from the centre of the screen, so circles stay circles. 2 = the same, squeezed to fit narrow screens
   S, N  another [x, y, z] for squarish windows, and for tall ones such as phones
   m     size of the dragon here
   b, w  1 = count v and at from the last screen of a tall section, 1 = the point is a true position in space

   suns  each sun swells until it is the next page.  way: where it travels.  ball: [starts to settle, settled].  swell: [starts, fills the screen] */
/** The dragon's length in drawing units, and every screen's flight by name. */
export const L0 = 4030, SCREENS = {};
{
  const K = 0, R = 1, W = 2;
  const ring = (from, to, step, z0, z1, o) => { const l = []; for (let a = from; a <= to + .01; a += step) { const q = (a - from) / (to - from), r = a * Math.PI / 180; l.push([720 + 325 * Math.cos(r), 500 + 325 * Math.sin(r), z0 + (z1 - z0) * q, { c: 1, at: 0, n: 1, m: .8, a: .3, ...o }]); } return l; };
  const closed = ring(-88, 278, 18.3, -40, 40); closed[closed.length - 1][3].v = .72;
  // down and round the castle keep. w: 1 = true position in space, b: 1 = measured from the last screen of this section
  const coil = []; for (let i = 0; i <= 22; i++) { const t = i / 22, y = -640 + 850 * t, a = 2.62 - (22 - i) * .62, rx = 156 + 128 * t, rz = 146 + 100 * t, o = { b: 1, w: 1, c: 1, at: 0, m: .76, a: .35, S: [1010 + rx * .78 * Math.cos(a), y, rz * .78 * Math.sin(a)], N: [800 + rx * .84 * Math.cos(a), -70 + 730 * t, rz * .84 * Math.sin(a)] }; if (i === 0) o.v = -1.3; if (i === 11) o.v = -.86; if (i === 22) o.v = -.16; coil.push([1010 + rx * Math.cos(a), y, rz * Math.sin(a), o]); }

  const SECTIONS = [
    { id: 'hero', rest: .3, points: [
      // arrival: from far behind the sun, over the top, round the left edge
      [900, 520, -3300], [1020, 460, -3050], [1170, 360, -2600], [1150, 150, -2000], [870, 45, -1400], [500, 70, -850], [150, 240, -380], [-110, 470, 20], [-235, 640, 190], [-150, 735, 210], [10, 690, 130, { n: 1 }],
      // through the wordmark
      [125, 560, 60, { n: 1 }], [222, 392, -85, { n: 1 }], [345, 275, -80, { n: 1 }], [460, 318, -100, { n: 1 }], [545, 455, -115, { n: 1 }], [632, 600, 45, { n: 1, N: [632, 560, 45] }], [770, 705, 45, { n: 1, N: [765, 628, 45] }], [930, 726, 0, { n: 1, N: [930, 645, 0] }], [1085, 690, -50, { n: 1, N: [1085, 615, -50] }], [1190, 600, -90, { n: 1, N: [1190, 542, -90] }], [1200, 490, -100, { n: 1 }], [1125, 405, -90, { n: 1 }], [1062, 318, -50, { n: 1 }],
      [1078, 228, 0, { v: 0, n: 1, look: [1, 0, 0] }], [1092, 205, 5, { v: .55, n: 1, look: [1, 0, 0] }],
      // off into the sun until it is tiny, then back towards us
      [1150, 165, -40], [1255, 135, -260], [1300, 230, -760], [1190, 350, -1350], [1000, 430, -1900], [800, 470, -2350], [620, 500, -2600], [490, 480, -2580], [510, 400, -2250], [690, 345, -1750], [980, 320, -1050], [1330, 330, -380], [1590, 400, 90], [1680, 540, 300], [1540, 660, 330, { n: -1 }]],
      suns: [{ ground: K, sun: R, x: 720, y: 450, r: 387, z: -900, swell: [.62, 1.22] }] },

    { id: 'crowd', rest: .7, points: [
      // back the other way, round 4,900+
      [1330, 645, 240, { at: 0, n: -1, S: [1330, 380, 200] }], [1165, 575, 120, { at: 0, n: -1, S: [1165, 392, 120] }], [1035, 470, -30, { at: 0, n: -1, S: [1035, 340, 20] }], [918, 330, -110, { at: 0, n: -1, S: [918, 245, -30] }], [800, 192, -110, { at: 0, n: -1, S: [800, 160, -40] }], [672, 122, -90, { at: 0, n: -1, S: [680, 118, -40] }], [545, 180, -100, { at: 0, n: -1, S: [570, 160, -40] }], [478, 320, -95, { at: 0, n: -1, S: [500, 250, -40] }], [462, 485, -60, { at: 0, n: -1, S: [470, 340, -40] }], [408, 628, -70, { at: 0, n: -1, S: [400, 400, -40] }], [305, 690, -80, { at: 0, n: -1, S: [290, 420, -40] }], [208, 622, -80, { at: 0, n: -1, S: [195, 385, -40] }], [206, 508, -80, { at: 0, n: -1, S: [178, 318, -30] }], [285, 425, -70, { at: 0, n: -1, S: [232, 272, -20] }], [352, 340, -40, { at: 0, n: -1, S: [290, 240, -10] }],
      [345, 245, 0, { v: .6, at: 0, n: -1, look: [-1, 0, 0], S: [345, 205, 0] }], [333, 222, 5, { v: .95, at: 0, n: -1, look: [-1, 0, 0], S: [340, 190, 5] }],
      // out past the left edge, then straight across the screen, huge, right in front of you
      [262, 140, 60, { at: 0 }], [140, 110, 240, { at: 0 }], [-20, 220, 450, { at: 0 }], [-170, 420, 620, { at: .15 }], [-90, 640, 690, { at: .3 }], [240, 650, 700, { at: .4 }], [650, 540, 660, { at: .5 }], [1080, 480, 560, { at: .58 }], [1480, 520, 400, { at: .7 }], [1680, 440, 60, { at: .9 }]],
      suns: [{ ground: R, sun: W, x: 275, y: 262, r: 168, z: -260, ball: [.15, .65], swell: [.82, 1.36] }] },

    { id: 'hours', rest: .5, rest2: 2.4, points: [
      // day: a kite in the far sky, right to left. Night: back again behind the moon
      [1560, 250, -700, { at: 0 }], [1290, 190, -1600, { at: 0 }], [1000, 215, -2350, { at: 0 }], [700, 165, -2600, { at: 0, v: .55 }], [400, 225, -2500, { at: 0 }], [170, 175, -2200, { at: 0 }], [40, 240, -1950, { at: 0 }], [150, 335, -2050, { at: 0 }], [450, 315, -2400, { at: 0 }], [760, 245, -2600, { at: 0, v: 1.75 }], [1080, 300, -2500, { at: 0 }], [1340, 235, -2100, { at: 0 }], [1490, 165, -1400, { at: 0 }],
      // dawn: down over the builders, close enough to take their hats off
      [1400, 160, -700, { at: 0 }], [1150, 250, -200, { at: 0 }], [850, 385, 130, { at: 0, v: 2.74 }], [520, 440, 320, { at: 0 }], [180, 410, 450, { at: 0 }], [-170, 330, 540, { at: .1 }], [-420, 420, 500, { at: .45 }]],
      suns: [{ ground: W, sun: K, z: -3800, way: [[-.4, 1290, 230, 60], [.1, 1200, 205, 74], [1.0, 330, 240, 88]], ball: [-.45, .1], swell: [.98, 1.42] },
        { ground: K, sun: R, z: -3800, way: [[1.4, 260, 330, 60], [1.85, 640, 205, 92], [2.35, 1040, 250, 100]], ball: [1.45, 1.75], swell: [2.3, 2.72] },
        { ground: R, sun: K, z: -3800, x: 1180, y: 210, r: 78, ball: [2.8, 3.15], swell: [3.2, 3.8] }] },

    { id: 'prints', rest: .9, points: [
      // the dragon is the rope: the photographs hang from it as it flies through
      [-420, 330, 330, { at: 0 }], [-190, 240, 150, { at: 0 }], [90, 205, 60, { at: 0 }], [400, 182, 40, { at: 0 }], [720, 206, 40, { at: 0, v: -.12 }], [1040, 182, 40, { at: 0 }], [1380, 205, 50, { at: 0 }], [1700, 240, 90, { at: 0 }], [1960, 420, 170, { at: 0 }], [2000, 700, 260, { at: 0 }], [1800, 960, 330, { at: 0, v: 1.35 }]],
      suns: [{ ground: K, sun: W, x: 1262, y: 742, r: 80, z: -300, ball: [.1, .55], swell: [1.45, 2.05], N: { x: 1190, y: 560, r: 64 }, S: { x: 1250, y: 610, r: 72 } }] },

    { id: 'tracks', rest: .7, points: [
      [1740, 420, 330, { at: 0 }], [1640, 800, 340, { at: 0 }], [1520, 1070, 370, { at: 0 }], [1240, 1210, 430, { at: 0 }], [930, 1190, 460, { at: 0 }], [810, 1060, 450, { at: 0, n: 1 }], [930, 935, 410, { at: 0, n: 1 }], [1140, 810, 340, { at: 0, n: 1, N: [1420, 820, 150] }], [1262, 650, 275, { at: 0, n: 1, N: [1530, 600, 120] }], [1240, 490, 240, { at: 0, n: 1, S: [1190, 490, 215], N: [1500, 400, 120] }], [1160, 400, 235, { at: 0, n: 1, S: [1080, 392, 205], N: [1250, 290, 110] }],
      [1118, 310, 230, { v: .55, at: 0, n: 1, S: [1024, 305, 195], N: [1075, 212, 90], look: [1, 0, 0] }], [1128, 288, 225, { v: .95, at: 0, n: 1, S: [1034, 285, 190], N: [1066, 202, 90], look: [1, 0, 0] }],
      [1185, 185, 160], [1275, 200, 20], [1315, 340, -150], [1240, 470, -180], [1110, 510, -60], [930, 570, 220]],
      suns: [{ ground: W, sun: K, x: 1100, y: 372, r: 262, z: -300, ball: [.1, .6], swell: [.8, 1.35], N: { x: 1060, y: 205, r: 150 } }] },

    { id: 'dates', rest: 1.35, points: [
      // the dive: round the dates, in front of one and behind the next
      [720, 605, 350, { v: .02 }], [500, 575, 210], [400, 530, 0, { v: .26 }], [480, 560, -260], [720, 590, -470, { v: .49 }], [960, 330, -300, { at: 1 }], [1150, 420, -120, { at: 1 }], [1290, 450, 10, { at: 1 }], [1372, 380, 60, { at: 1 }], [1345, 285, 70, { at: 1 }], [1252, 238, 60, { at: 1 }],
      [1155, 235, 45, { v: 1.22, at: 1, look: [-.86, .4, .3] }], [1132, 232, 45, { v: 1.6, at: 1, look: [-.86, .4, .3] }],
      [1010, 215, 20, { at: 1 }], [860, 250, -60, { at: 1.2 }], [540, 330, -160, { at: 1.4 }], [240, 460, -120, { at: 1.6 }], [40, 570, 60, { at: 1.8 }]],
      suns: [{ ground: K, sun: R, x: 300, y: 775, r: 64, z: -300, ball: [.75, 1.25], swell: [1.4, 1.95], S: { x: 196, y: 802, r: 50 } }] },

    { id: 'prize', rest: .6, points: [
      // round the pearl: across the front, behind it, and out the other side to guard it
      [70, 680, 230, { at: 0 }], [270, 715, 330, { c: 2, at: 0 }], [500, 722, 360, { c: 2, at: 0 }], [720, 722, 370, { c: 2, at: 0 }], [950, 700, 320, { c: 2, at: 0 }], [1150, 625, 180, { c: 2, at: 0 }], [1210, 510, -40, { c: 2, at: 0 }], [1130, 405, -260, { c: 2, at: 0 }], [940, 330, -400, { c: 2, at: 0 }], [700, 295, -440, { c: 2, at: 0 }], [460, 290, -380, { c: 2, at: 0 }], [250, 290, -260, { c: 2, at: 0 }], [118, 318, -110, { c: 2, at: 0 }], [66, 385, 50, { c: 2, at: 0 }], [100, 448, 160, { c: 2, at: 0, S: [90, 390, 120] }], [176, 428, 205, { c: 2, at: 0, S: [170, 330, 130] }],
      [218, 340, 205, { v: .4, c: 2, at: 0, n: 1, look: [.94, -.05, .3], S: [240, 235, 120] }], [226, 316, 205, { v: .85, c: 2, at: 0, n: 1, look: [.94, -.05, .3], S: [250, 215, 120] }],
      [420, 270, 190, { at: 0 }], [660, 240, 240, { at: 0 }], [930, 300, 270, { at: .1 }], [1200, 420, 260, { at: .3 }], [1440, 560, 220, { at: .55 }], [1620, 700, 160, { at: .85 }]],
      suns: [{ ground: R, sun: W, x: 720, y: 450, r: 285, z: -2, c: 1, ball: [-.4, .2], swell: [.8, 1.4] }] },

    { id: 'masters', rest: .75, points: [
      // in and out of the hanging scrolls
      [1600, 610, 40, { at: 0, n: -1 }], [1450, 585, -70, { at: 0, n: -1 }], [1268, 545, -120, { at: 0, n: -1 }], [1070, 585, 110, { at: 0, n: -1 }], [868, 545, -120, { at: 0, n: -1 }], [668, 600, 105, { at: 0, n: -1 }], [510, 735, 40, { at: 0, n: -1 }], [372, 845, 10, { at: 0, n: -1 }], [236, 822, 0, { at: 0, n: -1 }], [194, 728, 0, { at: 0, n: -1 }], [256, 664, 0, { at: 0, n: -1 }],
      [318, 602, 0, { v: .6, at: 0, n: -1, look: [-1, 0, 0] }], [312, 584, 5, { v: .95, at: 0, n: -1, look: [-1, 0, 0] }],
      [250, 500, 80, { at: 0 }], [120, 440, 260, { at: .1 }], [-20, 480, 460, { at: .3 }], [60, 700, 620, { at: .55 }], [360, 860, 700, { at: .85 }]],
      suns: [{ ground: W, sun: K, x: 276, y: 596, r: 146, z: -260, ball: [.1, .6], swell: [.88, 1.42] }] },

    { id: 'sponsors', rest: .8, points: [
      // we ride behind it down the road, towards the sun at the end
      [700, 870, 560, { at: 0 }], [900, 720, 180, { at: 0 }], [860, 636, -260, { at: 0, v: -.05 }], [690, 586, -700, { at: 0 }], [600, 551, -1150, { at: 0 }], [700, 526, -1600, { at: 0, v: .8 }], [830, 501, -2050, { at: 0 }], [800, 476, -2500, { at: 0 }], [700, 451, -3000, { at: 0, v: 1.6 }], [720, 426, -3800, { at: 0 }], [820, 345, -4300, { at: .3 }]],
      suns: [{ ground: K, sun: R, x: 720, y: 424, r: 58, z: -6000, ball: [-.4, .1], swell: [1.9, 2.5] }] },

    { id: 'faq', rest: .6, points: [
      // far off while you read
      [1000, 250, -4200, { at: 0 }], [1200, 190, -3700, { at: 0 }], [1330, 150, -3000, { at: 0, v: .1 }], [1180, 110, -2600, { at: 0 }], [960, 140, -2500, { at: 0 }], [740, 95, -2500, { at: 0, v: 1.0 }], [480, 140, -2300, { at: 0 }], [240, 120, -1800, { at: .1 }], [60, 260, -1200, { at: .4 }], [40, 420, -700, { at: .7 }]],
      suns: [{ ground: R, sun: W, x: 1262, y: 168, r: 70, z: -6000, ball: [-.4, .1], swell: [.95, 1.5], N: { x: 1180, y: 120, r: 60 } }] },

    { id: 'register', rest: .8, points: [
      // closed round the last sun
      [120, 440, -320, { at: 0 }], [300, 290, -150, { at: 0 }], [500, 205, -70, { at: 0, n: 1 }], ...closed, [800, 172, 50, { at: 0, v: 1.0, c: 1, n: 1, m: .8 }],
      [980, 210, 70, { at: 0 }], [1220, 330, 60, { at: .1 }], [1400, 520, 20, { at: .35 }], [1480, 760, -40, { at: .7 }]],
      suns: [{ ground: W, sun: R, x: 720, y: 500, r: 268, z: -900, c: 1, ball: [-.35, .25], swell: [1.02, 1.56] }] },

    { id: 'end', rest: 1.5, points: [
      [1560, -520, -60, { b: 1, at: 0, m: .76 }], [1400, -660, 40, { b: 1, at: 0, m: .76 }], [1210, -668, 130, { b: 1, at: 0, w: 1, c: 1, m: .76, N: [960, -170, 110] }], ...coil,
      [716, 202, 110, { b: 1, at: 0, v: .2, m: .76, look: [-1, .04, .1], n: -1, S: [846, 202, 130], N: [397, 512, 90] }], [690, 188, 105, { b: 1, at: 0, v: .6, m: .76, look: [-1, .04, .1], n: -1, S: [824, 188, 125], N: [376, 500, 90] }]],
      suns: [{ ground: R, sun: W, z: -2500, ball: [-.4, .1], way: [[-.3, 1010, 380, 230], [.45, 1010, 360, 220], [1.1, 650, 214, 132]], N: { way: [[-.3, 740, 400, 230], [.4, 740, 440, 220], [1.05, 237, 512, 145]] }, S: { way: [[-.3, 1060, 380, 210], [.45, 1060, 360, 200], [1.1, 880, 215, 150]] } }] }
  ];
  for (const s of SECTIONS) SCREENS[s.id] = s;
}
