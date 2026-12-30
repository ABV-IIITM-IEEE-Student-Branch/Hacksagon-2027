/** The page's text, drawn on the canvas. Every line is painted once on a picture of its own screen; screens that are far away give their picture back. */

import { X, Y, Z } from './dragon';
import { DL, texture } from './draw/batch';
import { pText, use } from './draw/programs';
import { fill, flat } from './frame';
import { $, clamp, cos, F32, H, mix, PI, sin } from './maths';
import { now } from './now';
import { secs } from './page';
import { M, PX, PY, PZ } from './path';
import { G } from './stage';
import { S } from './suns';
import { calm, COL, cx, cy, dpr, ex, ey, f, gl, tall, u, vh } from './view';
import { breath, ready } from './wait';

const wordart = new Image();

const P1 = new Path2D('M0 0H.5V.118H0ZM0 .228H.5V.342H0ZM.02 .5H.205L.52 1H.33L.02 .57Z');
const P2 = new Path2D('M.04 .059H.16C.32 .059 .385 .15 .385 .285C.385 .43 .31 .535 .15 .535H.02');

interface Pen {
  paper: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
}
/** Two pens to letter with: the graphics chip, which is often far quicker, and the processor, whose letters are exactly as bold as the browser's own. */
const pens = [false, true].map((slow): Pen => {
  const paper = document.createElement('canvas');
  return { paper, g: paper.getContext('2d', { willReadFrequently: slow, alpha: false })! };
});
/** One pen letters everything, because the chip makes letters bolder on ordinary screens. */
let pen: Pen | null = null;
/** The quicker pen, tried out on one line. */
const choose = (t: Word, digit: number) => {
  const [chip, processor] = pens.map((p) => {
    paint(p, t, digit); // the browser gets the pen ready, which does not count
    const from = performance.now();
    paint(p, t, digit);
    paint(p, t, digit);
    return performance.now() - from;
  });
  return pens[chip <= processor ? 0 : 1];
};

/** A line of text and everything the canvas needs to letter it. */
export type Word = Record<string, any>;
interface Sheet {
  i: number;
  list: Word[];
  tex: WebGLTexture | null;
  /** The size of that picture. */
  W: number;
  H: number;
}
export let pages: Sheet[] = [],
  words: Word[] = [],
  queue: Word[] = [];
/** Places marked with data-box, and hanging papers, measured on the page. */
export let spots = new Map<string, any[]>(),
  papers: any[] = [];

export const NONE = [];

/** How far behind and in front of the dragon letters lie where it flies through them. */
export const LIE = 300;
/** The lines the dragon meets. */
let woven: Word[] = [];
/** The labels of buttons. */
export let plates: Word[] = [];

// a paragraph marked data-p is cut into the lines it takes on this screen, so each line can be lettered
const cut = () => {
  const all = [...document.querySelectorAll<any>('main [data-p]')];
  if (!all.length) return;
  const sets = all.map((el) => {
      if (!el.words) el.words = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      return el.words.map((w: string) => {
        const s = document.createElement('span');
        s.textContent = w;
        s.style.whiteSpace = 'nowrap'; // or "T-shirts" would begin on one line and end on the next
        el.append(s, ' ');
        return s;
      });
    }),
    rows = sets.map((s) => {
      const r: string[][] = [];
      let top = null;
      for (const w of s) {
        const t = w.offsetTop;
        if (t !== top) {
          r.push([]);
          top = t;
        }
        r[r.length - 1].push(w.textContent.trim());
      }
      return r;
    });
  all.forEach((el, i) => {
    el.textContent = '';
    for (const r of rows[i]) {
      const s = document.createElement('span');
      s.className = 'l t';
      if (el.dataset.hue) s.dataset.hue = el.dataset.hue;
      s.textContent = r.join(' ');
      el.append(s, ' ');
    }
  });
};

/** Into how many stretches a line is divided to find out where the dragon meets it. */
const BINS = 64;

/** How the dragon lies to a line between x0 and x1, measured from the line's left: -1 it passes in front, 1 behind, 0 they never meet. */
const side = (t: Word, x0: number, x1: number) => {
  const k = BINS / t.rw,
    b = clamp(Math.ceil(x1 * k), 0, BINS);
  let sum = 0,
    n = 0;
  for (let i = clamp(x0 * k, 0, BINS) | 0; i < b; i++)
    if (t.meets[i]) {
      sum += t.meets[i];
      n++;
    }
  // titles and small text are there to be read, so the dragon goes behind them unless it is well in front
  return !n ? 0 : sum > (t.whole ? 0.9 * n : 0) ? -1 : 1;
};

/** The dragon never cuts through a letter. Where it meets a line, every large letter lies wholly behind it or wholly in front of it, and a title or a line of small text does so as one. */
function weave() {
  const range = document.createRange(),
    deep = LIE * u;
  for (const t of words) {
    if (t.sec < 0 || t.ans !== undefined) continue;
    const q = secs[t.sec],
      left = t.x + t.pad,
      top = t.y + t.pad,
      c = clamp(top + t.rh / 2 - vh / 2, q.O, Math.max(q.O, q.O + q.h - vh)),
      meets = new Float32Array(BINS),
      hits = new Float32Array(BINS);
    for (let i = 0; i < M; i += 2) {
      const z = PZ[i];
      if (z < -deep || z > deep) continue;
      const w = f / (f - z),
        r = 38 * u * w + (t.plate ? 24 : 0),
        y = cy + (PY[i] - c - cy) * w - top + c;
      if (y < -r || y > t.rh + r) continue;
      const x = cx + (PX[i] - cx) * w - left,
        a = Math.floor(((x - r) * BINS) / t.rw),
        b = Math.ceil(((x + r) * BINS) / t.rw);
      for (let j = Math.max(0, a); j < Math.min(BINS, b); j++) {
        meets[j] += clamp(z / (150 * u), -1, 1);
        hits[j]++;
      }
    }
    if (!hits.some(Boolean)) continue;
    for (let j = 0; j < BINS; j++) if (hits[j]) meets[j] = meets[j] / hits[j] || 0.001;
    t.meets = meets;
    if (t.plate) {
      // buttons are always there to be seen
      t.runs = [-t.pad, t.rw + t.pad, 1];
      continue;
    }
    t.whole = t.fs < 150 * u || !!t.el.closest('.title');
    if (t.digits) continue; // figures that count choose for every digit as they draw it
    // the edges of its letters
    const edges = [0],
      cuts = t.el.dataset.cuts;
    if (t.rs > 0) edges.push(t.rs);
    if (cuts) for (const v of cuts.split(' ')) edges.push(+v * t.rw);
    else if (!t.whole)
      for (const node of t.el.childNodes)
        for (let i = 0; node.nodeType === 3 && i < node.length; i++) {
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const b = range.getBoundingClientRect();
          if (b.width) edges.push(b.right - t.at);
        }
    if (edges.length < 2) edges.push(t.rw);
    const runs: number[] = [];
    let last = 0;
    for (let i = 1; i < edges.length; i++) {
      const s = side(t, edges[i - 1], edges[i]) || last;
      // letters the dragon does not touch stay with the ones beside them
      if (runs.length && (s === last || !last)) {
        runs[runs.length - 2] = edges[i];
        runs[runs.length - 1] = s;
      } else runs.push(edges[i - 1], edges[i], s);
      last = s;
    }
    runs[0] = -t.pad;
    runs[runs.length - 2] = t.rw + t.pad;
    t.runs = runs;
  }
  woven = words.filter((t) => t.meets);
}

export function measure() {
  cut();
  document.body.classList.toggle('cloth', !tall);
  pages.forEach((p) => p.tex && gl.deleteTexture(p.tex));
  queue = [];
  const boxes = new Map(),
    box = (e) => {
      if (!boxes.has(e)) boxes.set(e, e.getBoundingClientRect());
      return boxes.get(e);
    };
  words = [...document.querySelectorAll<any>('.t')].map((el) => {
    const home = el.closest('.in'),
      r = el.getBoundingClientRect(),
      b = home ? box(home) : { left: 0, top: 0 },
      cs = getComputedStyle(el),
      fs = parseFloat(cs.fontSize),
      mark = el.dataset.img,
      rs = el.querySelector('.rs'),
      pad = Math.ceil(mark ? r.height * 0.1 : fs * 0.1 + 3),
      sec = home ? secs.findIndex((s) => s.el.contains(el)) : -1;
    return {
      el,
      id: el.dataset.id,
      sec,
      mark,
      rs: rs ? rs.getBoundingClientRect().width : -1,
      out: el.dataset.out !== undefined,
      digits:
        el.dataset.digits === undefined ? '' : '0123456789' + (el.dataset.digits === 'inr' ? ',\u20b9' : ''),
      txt: el.dataset.text || el.textContent.trim(),
      fs,
      font: [cs.fontWeight, cs.fontFamily],
      lead: parseFloat(cs.lineHeight),
      line: cs.textDecorationLine !== 'none',
      top: parseFloat(cs.paddingTop),
      rw: r.width,
      rh: r.height,
      pad,
      x: r.left - b.left - pad,
      y: r.top - b.top - pad + (sec < 0 ? 0 : secs[sec].O),
      at: r.left,
      hue: el.dataset.hue,
      on: el.dataset.on === undefined ? undefined : +el.dataset.on,
      ans: el.closest('.ans')
        ? [...document.querySelectorAll<any>('.ans')].indexOf(el.closest('.ans'))
        : undefined,
      free: null,
      scale: 1,
      hot: 0,
      to: 0,
      show: 1,
      dy: 0,
      dx: 0,
      done: false,
    };
  });
  plates = words.filter((t) => t.el.parentNode.matches('.plate'));
  for (const t of plates) {
    const a = t.el.parentNode,
      r = a.getBoundingClientRect();
    // where the plate lies, measured from its label
    t.plate = [r.left - t.at, r.top - t.el.getBoundingClientRect().top, r.width, r.height];
    a.onpointerenter = a.onpointerleave = (e: Event) => {
      t.on = e.type === 'pointerenter' ? 2 : 0;
    };
  }
  const was = new Map(papers.map((p) => [p.el, p.o]));
  papers = tall
    ? []
    : [...document.querySelectorAll<any>('main .paper')].map((el) => {
        const r = el.getBoundingClientRect(),
          b = box(el.closest('.in')),
          sec = secs.findIndex((s) => s.el.contains(el));
        return {
          el,
          sec,
          x: r.left,
          y: r.top - b.top + secs[sec].O,
          w: r.width,
          h: r.height,
          z: +(el.dataset.z || 290),
          o: was.get(el) || 0,
          read: false,
        };
      });
  weave();
  spots = new Map();
  document.querySelectorAll<any>('main [data-box]').forEach((el) => {
    const r = el.getBoundingClientRect(),
      b = box(el.closest('.in')),
      sec = secs.findIndex((s) => s.el.contains(el)),
      key = sec + el.dataset.box;
    if (!spots.has(key)) spots.set(key, []);
    spots.get(key)!.push({ el, x: r.left, y: r.top - b.top + secs[sec].O, w: r.width, h: r.height });
  });
  pages = Array.from({ length: secs.length + 1 }, (_, i) => ({
    i,
    list: words.filter((t) => t.sec === i - 1),
    tex: null,
    W: 1,
    H: 1,
  }));
}

function open(p) {
  // lay one screen's lines out on a picture of their own
  if (p.tex || !p.list.length) return;
  const q = dpr,
    max = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE)); // large figures on sharp laptops need more than 4096
  for (const t of p.list) {
    t.done = false;
    if (t.digits) {
      const { g } = pens[0];
      g.font = `${t.font[0]} ${t.fs * q}px ${t.font[1]}`;
      t.cell = Math.ceil(
        Math.max(...'0123456789'.split('').map((c) => g.measureText(c).width)) + t.fs * 0.16 * q,
      );
      t.pw = t.cell * t.digits.length;
    } else t.pw = Math.ceil((t.rw + t.pad * 2) * q);
    t.pw = Math.min(max, t.pw);
    t.ph = Math.ceil((t.rh + t.pad * 2) * q);
  }
  const widest = Math.max(...p.list.map((t) => t.pw));
  let W = 2048;
  while (W < widest) W *= 2;
  let x = 0,
    y = 0,
    row = 0;
  for (const t of [...p.list].sort((a, b) => b.ph - a.ph)) {
    if (x + t.pw > W) {
      x = 0;
      y += row + 2;
      row = 0;
    }
    t.ax = x;
    t.ay = y;
    x += t.pw + 2;
    row = Math.max(row, t.ph);
    t.w = t.pw / q;
    t.h = t.ph / q;
  }
  p.W = W;
  p.H = Math.min(max, y + row);
  p.tex = texture(null, false, p.W, p.H);
  for (const t of p.list) {
    t.page = p;
    // counting figures are huge, so each digit is a job of its own
    t.left = t.digits.length || 1;
    for (let i = 0; i < t.left; i++) queue.push(t);
  }
}

export function tend(v: number) {
  // which screens to keep ready
  for (const p of pages) {
    if (!p.i) {
      open(p);
      continue;
    }
    const s = secs[p.i - 1],
      a = v * vh - s.T,
      near = a > -2.6 * vh && a < s.H + 1.2 * vh,
      far = a < -5 * vh || a > s.H + 3.5 * vh;
    if (near) open(p);
    else if (far && p.tex) {
      gl.deleteTexture(p.tex);
      p.tex = null;
      queue = queue.filter((t) => t.page !== p);
      for (const t of p.list) t.done = false;
    }
  }
}

/** Letters one line, or one digit of a counting figure. */
export function draw(t: Word) {
  const digit = --t.left;
  // on sharp screens, as on phones, nobody can tell the two apart, so there the quicker one may do it
  if (!pen && !t.mark) pen = devicePixelRatio < 2 ? pens[1] : choose(t, digit);
  paint(pen || pens[0], t, digit);
  t.done = !t.left;
}

/** Paints a line and puts it on the picture of its screen. Red: the letters. Green: the gap cut round them. Blue: their outline. */
function paint({ g, paper }: Pen, t: Word, digit: number) {
  const q = dpr,
    pad = t.pad,
    fs = t.fs,
    width = t.digits ? t.cell : t.pw;
  paper.width = width;
  paper.height = t.ph;
  g.fillStyle = '#000';
  g.fillRect(0, 0, width, t.ph);
  g.globalCompositeOperation = 'lighter';
  if (t.mark) {
    const W = Math.ceil(t.rw * q),
      Hh = Math.ceil(t.rh * q),
      side = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return [c, c.getContext('2d', { willReadFrequently: true })!];
      },
      [full, a] = side(W, Hh),
      z = 1 / 3,
      [small, b] = side(Math.ceil(t.pw * z), Math.ceil(t.ph * z)),
      dye = (c, col: string) => {
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = col;
        c.fillRect(0, 0, W, Hh);
      },
      w = t.rh * 0.052 * q * z;
    a.imageSmoothingQuality = q > 1.5 ? 'medium' : 'high';
    a.drawImage(wordart, 0, 0, W, Hh);
    dye(a, '#0f0');
    for (let i = 0; i < 20; i++) {
      const h = (i / 20) * 6.2832,
        r = i % 2 ? w : w * 0.92;
      b.drawImage(full, pad * q * z + Math.cos(h) * r, pad * q * z + Math.sin(h) * r, W * z, Hh * z);
      if (i % 4 === 0)
        b.drawImage(
          full,
          pad * q * z + Math.cos(h) * r * 0.5,
          pad * q * z + Math.sin(h) * r * 0.5,
          W * z,
          Hh * z,
        );
    }
    for (let i = 0; i < 3; i++) g.drawImage(small, 0, 0, t.pw, t.ph);
    dye(a, '#f00');
    g.drawImage(full, pad * q, pad * q);
  } else {
    g.font = `${t.font[0]} ${fs * q}px ${t.font[1]}`;
    g.lineJoin = 'round';
    const m = g.measureText('2'),
      up = m.fontBoundingBoxAscent,
      base = (pad + t.top) * q + (t.lead * q - up - m.fontBoundingBoxDescent) / 2 + up,
      capH = m.actualBoundingBoxAscent,
      gap = fs * (fs > 40 ? 0.15 : 0.34) * q,
      text = t.digits ? t.digits[digit] : t.txt,
      rupee = t.digits ? text === '\u20b9' : t.rs >= 0,
      x = t.digits ? (width - g.measureText(text).width) / 2 : pad * q + Math.max(0, t.rs) * q,
      // The gap is a wide line round the letters. A circle of copies draws it in half the time, but only up to the size of which browsers keep letters ready
      copies = t.digits || fs * q > 200 ? 0 : fs > 40 ? 16 : 24;
    const ink = (colour: string, w: number) => {
      g.fillStyle = g.strokeStyle = colour;
      g.lineWidth = w || 1;
      if (!t.digits || !rupee) {
        if (w && copies)
          for (let i = 0; i < copies; i++) {
            const far = i < 16 ? w / 2 : w / 4,
              turn = (i / (i < 16 ? 16 : 8)) * 2 * PI;
            g.fillText(text, x + cos(turn) * far, base + sin(turn) * far);
          }
        else {
          if (w) g.strokeText(text, x, base);
          g.fillText(text, x, base);
        }
      }
      if (t.line)
        g.fillRect(x - w / 2, base + fs * 0.34 * q - w / 2, g.measureText(text).width + w, 2 * q + w);
      if (rupee) {
        // drawn by hand, because the display typeface has none
        g.save();
        g.translate(t.digits ? width / 2 - capH * 0.26 : pad * q, base - capH);
        g.scale(capH, capH);
        g.lineWidth = 0.155 + w / capH;
        g.stroke(P2);
        if (w) {
          g.lineWidth = w / capH;
          g.stroke(P1);
        }
        g.fill(P1);
        g.restore();
      }
    };
    g.globalCompositeOperation = 'lighten'; // red, green and blue are kept apart, whatever overlaps
    ink('#0f0', gap);
    ink('#f00', 0);
    if (t.out) {
      g.strokeStyle = '#00f';
      g.lineWidth = 2.4 * q;
      g.strokeText(text, x, base);
    }
    t.base = base / q - pad;
  }
  gl.bindTexture(gl.TEXTURE_2D, t.page.tex);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, t.ax + digit * width, t.ay, gl.RGB, gl.UNSIGNED_BYTE, paper);
}

/** Paints the lines of the screen you are on, then the others while there is time. */
export const letter = async (ms: number) => {
  const until = performance.now() + ms,
    here = Math.max(
      0,
      secs.findIndex((q) => now.scroll < q.T + q.H),
    ),
    far = (t) => Math.abs(Math.max(0, t.sec) - here);
  queue.sort((a, b) => far(a) - far(b));
  while (queue.length && (far(queue[0]) < 1 || performance.now() < until)) {
    await breath();
    draw(queue.shift()!);
  }
};

/** The big wordmark, for pages that have one. */
export const wordmark = () => {
  if (!$('[data-img]')) return;
  if (!wordart.src) wordart.src = $('[data-img]')!.dataset.img!;
  return ready(wordart);
};

const tone = (t, g: number) => (g === 2 ? (t.hue === 'red' ? 1 : 0) : 2);

export const wake = F32(24);
const was = F32(12);

const zero = F32(24);

/** Which lines are needed in this frame besides the ordinary ones: 1 those behind the dragon, 2 those in front of it. */
export function lying(c: number) {
  let which = 0;
  for (const t of woven) {
    if (!t.done || t.free || t.y - c > vh || t.y - c + t.h < 0) continue;
    if (t.digits) which = 3;
    else for (let i = 2; i < t.runs.length; i += 3) which |= t.runs[i] < 0 ? 1 : 2;
  }
  return which;
}

/** Draws the lines that lie at one depth. lie: 0 the ordinary ones, -1 behind the dragon, 1 in front of it. */
export function type(c: number, bar: number, lie = 0) {
  let p;
  for (const g of pages) {
    if (!g.tex || g.i < 1 !== !!bar) continue;
    let bound = false;
    for (const t of g.list) {
      if (!t.done || t.show <= 0.004 || (t.free && !secs[t.sec].on)) continue;
      const split = !!t.meets && !t.free;
      if (!split && lie) continue;
      const sc = t.scale,
        w = t.w * sc,
        h = t.h * sc,
        y = t.free ? t.free[1] - h / 2 : (bar ? t.y : t.y - c) + t.dy;
      if (y > vh || y + h < 0) continue;
      if (!p) {
        p = use(pText);
        flat();
        gl.uniform1f(p.uG, 1 / (2 * (95 * u) ** 2));
        gl.uniform4fv(p.uW, bar ? zero : wake);
        gl.uniform3fv(p.uG0, COL[S.g]);
        gl.uniform3fv(p.uG1, COL[S.c]);
      }
      if (!bound) {
        gl.bindTexture(gl.TEXTURE_2D, g.tex);
        bound = true;
      }
      t.hot += (t.to - t.hot) * 0.2;
      const paperText = t.on !== undefined,
        a = COL[paperText ? t.on : tone(t, S.g)],
        b = COL[paperText ? t.on : tone(t, S.c)];
      if (t.hot > 0.01) {
        const h = t.hot,
          r = COL[S.g === 1 && !paperText ? 2 : 1];
        gl.uniform3f(p.uC0, mix(a[0], r[0], h), mix(a[1], r[1], h), mix(a[2], r[2], h));
      } else gl.uniform3fv(p.uC0, a);
      gl.uniform3fv(p.uC1, b);
      gl.uniform4f(
        p.uO,
        t.out && S.g === 0 && !calm ? (t.lit === undefined ? S.y : t.lit) : 1e6,
        t.show,
        paperText ? 0 : 1,
        0,
      );
      const x = t.free ? t.free[0] - w / 2 : t.x + t.dx + (t.still ? 0 : t.hot * 26 * u);
      if (t.digits) {
        let n = String(t.value | 0),
          at = x;
        if (t.digits.length > 10)
          n =
            '\u20b9' +
            (n.length > 3 ? n.slice(0, -3).replace(/\B(?=(\d\d)+$)/g, ',') + ',' + n.slice(-3) : n);
        const cw = t.cell / dpr,
          st = cw - t.fs * 0.13;
        for (const c of n) {
          const d = t.digits.indexOf(c),
            lean = c === ',' ? st * 0.27 : 0;
          at -= lean;
          if (!split || side(t, at - x, at - x + st) === lie) {
            gl.uniform4f(p.uA, (t.ax + d * t.cell) / g.W, t.ay / g.H, t.cell / g.W, t.ph / g.H);
            gl.uniform4f(p.uB, Math.round(at * dpr) / dpr, Math.round(y * dpr) / dpr, cw, t.h);
            fill();
          }
          at += st - lean;
        }
      } else if (split) {
        // some of its letters
        for (let i = 0; i < t.runs.length; i += 3) {
          if (t.runs[i + 2] !== lie) continue;
          const a = (t.runs[i] + t.pad) / w,
            b = (t.runs[i + 1] + t.pad) / w;
          gl.uniform4f(p.uA, (t.ax + a * t.pw) / g.W, t.ay / g.H, ((b - a) * t.pw) / g.W, t.ph / g.H);
          gl.uniform4f(p.uB, Math.round(x * dpr) / dpr + a * w, Math.round(y * dpr) / dpr, (b - a) * w, h);
          fill();
        }
      } else {
        gl.uniform4f(p.uA, t.ax / g.W, t.ay / g.H, t.pw / g.W, t.ph / g.H);
        gl.uniform4f(p.uB, Math.round(x * dpr) / dpr, Math.round(y * dpr) / dpr, w, h);
        fill();
      }
    }
  }
}

export function stir(dt: number) {
  // letters lean with whatever swims past them
  for (let i = 0; i < 6; i++) {
    const j = Math.round((i * 90 + 40) / DL),
      w = f / (f - Z[j]),
      x = ex + (X[j] - ex) * w,
      y = ey + (Y[j] - ey) * w,
      near = Math.exp(-((Z[j] / (190 * u)) ** 2)),
      g = 0.017 * near,
      q = Math.min(1, dt * 9),
      lim = 15 * u;
    let dx = ((x - was[i * 2]) / dt) * g,
      dy = ((y - was[i * 2 + 1]) / dt) * g;
    const l = H(dx, dy);
    if (l > lim) {
      dx *= lim / l;
      dy *= lim / l;
    }
    if (l > 400 || calm) dx = dy = 0;
    wake[i * 4] = x;
    wake[i * 4 + 1] = y;
    wake[i * 4 + 2] += (dx - wake[i * 4 + 2]) * q;
    wake[i * 4 + 3] += (dy - wake[i * 4 + 3]) * q;
    was[i * 2] = x;
    was[i * 2 + 1] = y;
  }
  const h = G.hand;
  h.vx *= 0.9;
  h.vy *= 0.9;
}
