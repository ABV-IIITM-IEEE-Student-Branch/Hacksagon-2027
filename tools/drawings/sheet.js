/* Runs in the browser: draws everything and packs it onto one sheet, src/pictures/ink.webp.
   The engine reads the sheet's three colour channels as
     red    paper or ink, and a thin paper edge just outside each shape
     green  the shape
     blue   the red accents
   which is what lets a drawing stay sharp at any size and change colour with the ground. */

const WIDTH = 2048;
const HEIGHT = 1024;
const GAP = 5;

/* How large a drawing is stored. Smaller saves room; the engine corrects for it. */
const SCALE = {
  gate: 0.84,
  pine: 0.7,
  bamboo: 0.76,
  leaves: 0.74,
  boat: 0.8,
  craneUp: 0.82,
  craneMid: 0.82,
  craneDown: 0.82,
  craneBody: 0.82,
  craneNeck: 0.82,
  koi: 0.8,
  koiWhisker: 0.78,
  koiDragon: 0.72,
  enso: 0.72,
  cheer: 0.82,
  rod: 0.8,
  tTop: 0.88,
  tDark: 0.88,
  tUnder: 0.8,
  tWall: 0.88,
  tBase: 0.86,
  tDoor: 0.92,
  tGable: 0.92,
  spire: 0.86,
  shirt: 0.88,
  pouch: 0.88,
  notes: 0.88,
  trophy: 0.88,
  certificate: 0.88,
  letter: 0.94,
  bead: 0.8,
  beadOn: 0.8,
  dot: 0.6,
};
const scaleOf = (name) => (name.startsWith('seal') ? 0.76 : (SCALE[name] ?? 1));

/* Mountains and castle surfaces are laid edge to edge, so they keep their full box and get no paper edge. */
const isSurface = (name) => name === 'ridge' || /^t[A-Z]/.test(name);

/* Words painted on cloth. They get no paper edge either. */
const isSign = (name) => name.startsWith('sign');

const canvas = (width, height) => {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return [c, c.getContext('2d', { willReadFrequently: true })];
};
const soft = (from, to, x) => {
  x = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return x * x * (3 - 2 * x);
};
const trace = (pen, points) => points.forEach((p, i) => (i ? pen.lineTo(...p) : pen.moveTo(...p)));

/* The team's own pictures come with grey edges. This makes them pure ink and paper. */
function pure(c, pen, dark, light) {
  const picture = pen.getImageData(0, 0, c.width, c.height);
  const a = picture.data;
  for (let i = 0; i < a.length; i += 4) {
    const v = 255 * soft(dark, light, (a[i] + a[i + 1] + a[i + 2]) / 3);
    a[i] = a[i + 1] = a[i + 2] = v;
    a[i + 3] = 255 * soft(70, 190, a[i + 3]);
  }
  pen.putImageData(picture, 0, 0);
}

/* The team's dragon: the neck is cut away and a fringe of fur drawn over the cut. */
function dragonHead(picture) {
  const [c, pen] = canvas(524, 490);
  pen.drawImage(picture, 0, 0);
  pen.globalCompositeOperation = 'destination-out';
  pen.beginPath();
  // prettier-ignore
  trace(pen, [[0, 287], [119, 287], [131, 300], [150, 297], [163, 309], [180, 299], [197, 296], [212, 313], [232, 309], [251, 313], [262, 308], [276, 303], [276, 490], [0, 490]]);
  pen.fill();
  pen.globalCompositeOperation = 'source-over';
  pure(c, pen, 70, 150);
  // prettier-ignore
  const tufts = [[127, 284, -20, 40, 17], [147, 291, -15, 52, 16], [170, 297, -20, 42, 17], [193, 296, -13, 56, 17], [216, 303, -19, 40, 16], [240, 304, -12, 50, 17], [262, 302, -15, 34, 14]];
  for (const [x, y, dx, dy, r] of tufts.reverse()) {
    const tuft = new Path2D();
    tuft.moveTo(x - r, y - 16);
    tuft.quadraticCurveTo(x - r * 0.7 + dx * 0.2, y + dy * 0.45, x + dx, y + dy);
    tuft.quadraticCurveTo(x + r * 0.35 + dx * 0.1, y + dy * 0.55, x + r, y - 16);
    const hair = new Path2D();
    hair.moveTo(x - 1, y - 6);
    hair.quadraticCurveTo(x - 1, y + dy * 0.3, x + dx * 0.6, y + dy * 0.66);
    pen.globalCompositeOperation = 'destination-over';
    pen.strokeStyle = '#000';
    pen.lineCap = pen.lineJoin = 'round';
    pen.lineWidth = 3.6;
    pen.stroke(hair);
    pen.lineWidth = 7;
    pen.stroke(tuft);
    pen.fillStyle = '#fff';
    pen.fill(tuft);
  }
  const [cut, pen2] = canvas(530, 424);
  pen2.drawImage(c, 0, 0);
  return { name: 'dragon', canvas: cut, whole: true, edge: 4.6, scale: 1 };
}

/* The team's cloud, with its cut-off end drawn to a point. */
function cloud(picture) {
  const [c, pen] = canvas(704, 256);
  pen.drawImage(picture, 0, 0);
  pen.globalCompositeOperation = 'destination-out';
  // prettier-ignore
  const away = [
    [[0, 0], [132, 0], [118, 92], [76, 118], [34, 138], [8, 146], [0, 146]],
    [[0, 146], [8, 147], [40, 160], [80, 182], [118, 193], [132, 256], [0, 256]],
  ];
  for (const points of away) {
    pen.beginPath();
    trace(pen, points);
    pen.fill();
  }
  pen.globalCompositeOperation = 'source-over';
  pen.strokeStyle = '#000';
  pen.lineWidth = 5;
  pen.lineCap = pen.lineJoin = 'round';
  // prettier-ignore
  const ends = [[[120, 93], [78, 118], [36, 137], [9, 146]], [[9, 147], [42, 161], [82, 181], [120, 192]]];
  for (const points of ends) {
    pen.beginPath();
    trace(pen, points);
    pen.stroke();
  }
  pure(c, pen, 90, 130);
  const [small, pen2] = canvas(576, 210);
  pen2.imageSmoothingQuality = 'high';
  pen2.drawImage(c, 0, 0, 576, 210);
  return { name: 'cloud', canvas: small, edge: 3.3 };
}

/* Everything drawn with the pen, at twice the size and then shrunk, for clean lines. */
function drawn([name, width, height, draw]) {
  const scale = scaleOf(name);
  const [big, pen] = canvas(Math.ceil(width * scale * 2), Math.ceil(height * scale * 2));
  pen.scale(scale * 2, scale * 2);
  g = pen;
  draw();
  const [c, pen2] = canvas(Math.ceil(width * scale), Math.ceil(height * scale));
  pen2.imageSmoothingQuality = 'high';
  pen2.drawImage(big, 0, 0, c.width, c.height);
  return {
    name,
    scale,
    canvas: c,
    edge: isSurface(name) || isSign(name) ? 0 : 3.3,
    whole: isSurface(name) || name === 'bamboo',
  };
}

/* Cuts away the empty margin, adds the paper edge and turns the colours into the three channels. */
function trim(item) {
  const { width: w, height: h } = item.canvas;
  const a = item.canvas.getContext('2d').getImageData(0, 0, w, h).data;
  let [left, top, right, bottom] = item.whole ? [0, 0, w - 1, h - 1] : [w, h, 0, 0];
  if (!item.whole)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (a[(y * w + x) * 4 + 3] > 20) {
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
  const margin = isSurface(item.name) ? 0 : 4;
  item.w = right - left + 1 + margin * 2;
  item.h = bottom - top + 1 + margin * 2;
  item.x = left - margin;
  item.y = top - margin;

  const [cut, pen] = canvas(item.w, item.h);
  const [halo, pen2] = canvas(item.w, item.h);
  pen.drawImage(item.canvas, -item.x, -item.y);
  if (item.edge)
    for (let i = 0; i < 24; i++)
      for (const r of [item.edge * 0.5, item.edge])
        pen2.drawImage(cut, Math.cos(i * 0.2618) * r, Math.sin(i * 0.2618) * r);

  item.pixels = pen.getImageData(0, 0, item.w, item.h);
  const p = item.pixels.data;
  const around = halo.getContext('2d').getImageData(0, 0, item.w, item.h).data;
  const step = (v) => (v < 9 ? 0 : v > 246 ? 255 : (Math.round((v / 255) * 7) * 255) / 7); // few shades, small file
  for (let i = 0; i < p.length; i += 4) {
    const [red, green] = [p[i], p[i + 1]];
    const shape = p[i + 3] / 255;
    p[i] = step(red * shape + 255 * (around[i + 3] / 255) * (1 - shape));
    p[i + 1] = step(shape * 255);
    p[i + 2] = step((red - green) * shape);
    p[i + 3] = 255;
  }
  return item;
}

/* Puts them on the sheet, largest first, each where it wastes the least room. */
function pack(items) {
  const [c, pen] = canvas(WIDTH, HEIGHT);
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  const places = {};
  const left = [];
  let free = [[0, 0, WIDTH, HEIGHT]];
  let used = 0;
  items.sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h);
  for (const item of items) {
    const w = item.w + GAP;
    const h = item.h + GAP;
    const [spot] = free
      .filter((f) => f[2] >= w && f[3] >= h)
      .map((f) => [f, Math.min(f[2] - w, f[3] - h), Math.max(f[2] - w, f[3] - h)])
      .sort((a, b) => a[1] - b[1] || a[2] - b[2]);
    if (!spot) {
      left.push(item.name);
      continue;
    }
    const [x, y] = spot[0];
    used += w * h;
    pen.putImageData(item.pixels, x, y);
    places[item.name] = [
      x,
      y,
      item.w,
      item.h,
      item.x,
      item.y,
      item.canvas.width,
      item.canvas.height,
      item.scale || 1,
    ];
    const next = [];
    for (const f of free) {
      const [fx, fy, fw, fh] = f;
      if (x >= fx + fw || x + w <= fx || y >= fy + fh || y + h <= fy) {
        next.push(f);
        continue;
      }
      if (x > fx) next.push([fx, fy, x - fx, fh]);
      if (x + w < fx + fw) next.push([x + w, fy, fx + fw - x - w, fh]);
      if (y > fy) next.push([fx, fy, fw, y - fy]);
      if (y + h < fy + fh) next.push([fx, y + h, fw, fy + fh - y - h]);
    }
    const inside = (a, b) =>
      a[0] >= b[0] && a[1] >= b[1] && a[0] + a[2] <= b[0] + b[2] && a[1] + a[3] <= b[1] + b[3];
    const same = (a, b) => a.every((v, i) => v === b[i]);
    free = next.filter((a, i) => !next.some((b, j) => i !== j && inside(a, b) && (j < i || !same(a, b))));
  }
  return {
    sheet: c.toDataURL('image/webp', 1),
    places,
    left,
    full: Math.round((used / WIDTH / HEIGHT) * 100),
  };
}

/* head, pagoda, cloud: the team's pictures, loaded. */
function makeSheet({ head, pagoda, cloud: cloudPicture }) {
  const [clean, pen] = canvas(pagoda.naturalWidth, pagoda.naturalHeight);
  pen.drawImage(pagoda, 0, 0);
  pure(clean, pen, 80, 140);
  window.pagodaPicture = clean; // the castle's spire is cut from it
  const items = [
    dragonHead(head),
    cloud(cloudPicture),
    ...[...ANIMALS, ...PEOPLE, ...CASTLE, ...REWARDS, ...signs()].map(drawn),
  ];
  return pack(items.map(trim));
}
