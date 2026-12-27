/* The pen: ink lines, brush strokes and shapes every drawing is made of. `g` is the canvas being drawn on. */
const INK = '#000',
  PAPER = '#fff',
  RED = '#f00';
let g;
const lerp = (a, b, t) => a + (b - a) * t,
  rad = (d) => (d * Math.PI) / 180;
function blob(pts, closed = true) {
  const p = new Path2D(),
    n = pts.length,
    at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  p.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1),
      b = at(i),
      c = at(i + 1),
      d = at(i + 2);
    p.bezierCurveTo(
      b[0] + (c[0] - a[0]) / 6,
      b[1] + (c[1] - a[1]) / 6,
      c[0] - (d[0] - b[0]) / 6,
      c[1] - (d[1] - b[1]) / 6,
      c[0],
      c[1],
    );
  }
  if (closed) p.closePath();
  return p;
}
function shape(p, fill, lw = 5) {
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (lw) {
    g.strokeStyle = INK;
    g.lineWidth = lw;
    g.lineJoin = g.lineCap = 'round';
    g.stroke(p);
  }
}
function line(pts, lw = 3, col = INK) {
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.lineJoin = g.lineCap = 'round';
  g.stroke(blob(pts, false));
}
// a brush stroke that swells in the middle and tapers at both ends
function brush(pts, w, col = INK, t0 = 0.12, t1 = 0.05) {
  const q = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[i],
      c = pts[i + 1],
      d = pts[Math.min(n - 1, i + 2)];
    for (let j = 0; j < 10; j++) {
      const t = j / 10,
        t2 = t * t,
        t3 = t2 * t;
      q.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3),
        ),
      );
    }
  }
  q.push(pts[n - 1]);
  const L = [],
    R = [];
  q.forEach((p, i) => {
    const a = q[Math.max(0, i - 1)],
      b = q[Math.min(q.length - 1, i + 1)];
    let dx = b[0] - a[0],
      dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1,
      t = i / (q.length - 1),
      h =
        (w / 2) *
        (t0 + (1 - t0) * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7 * (1 - t * 0.25)) *
        (t > 0.85 ? lerp(1, t1 / 0.3, (t - 0.85) / 0.15) : 1);
    dx /= l;
    dy /= l;
    L.push([p[0] - dy * h, p[1] + dx * h]);
    R.unshift([p[0] + dy * h, p[1] - dx * h]);
  });
  g.fillStyle = col;
  g.fill(blob([...L, ...R]));
}
function feather(x, y, a, L, w, fill = PAPER, lw = 3.6, rib = true) {
  const c = Math.cos(a),
    s = Math.sin(a),
    T = (u, v) => [x + u * c - v * s, y + u * s + v * c],
    p = new Path2D();
  p.moveTo(...T(0, -w * 0.18));
  p.bezierCurveTo(...T(L * 0.3, -w * 0.62), ...T(L * 0.8, -w * 0.6), ...T(L, -w * 0.02));
  p.bezierCurveTo(...T(L * 0.86, w * 0.5), ...T(L * 0.35, w * 0.5), ...T(0, w * 0.22));
  p.closePath();
  g.fillStyle = fill;
  g.fill(p);
  g.strokeStyle = fill === INK ? PAPER : INK;
  g.lineWidth = lw;
  g.lineJoin = 'round';
  if (lw) g.stroke(p);
  if (rib && fill === PAPER) {
    g.lineWidth = lw * 0.55;
    g.beginPath();
    g.moveTo(...T(L * 0.2, 0));
    g.quadraticCurveTo(...T(L * 0.55, -w * 0.1), ...T(L * 0.86, -w * 0.02));
    g.stroke();
  }
}
