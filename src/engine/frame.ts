/** Draws one frame. */

import { hd, headKey, HN, KW, pose, sizeAt } from './dragon';
import { at2, cum, gather, hi, hv, ib, ni, ns, pb, QN, quad, quadI, reach, vb } from './draw/batch';
import { forget, pDisc, pHead, pInk, pSea, pShot, use } from './draw/programs';
import { RECT } from './draw/sheet';
import { LIE, lying, papers, plates, type } from './lettering';
import { $, clamp, H, mix, PI } from './maths';
import { look, now, stat } from './now';
import { cam, rise, secs, SECTIONS } from './page';
import { G, plank, prints, seas, unroll } from './stage';
import { S, sunAt } from './suns';
import { calm, COL, cv, cx, cy, dpr, ex, ey, f, gl, lookFrom, slim, tall, u, vh, vw } from './view';
import { s0, sAt } from './path';

export const flat = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadI);
  },
  fill = () => {
    stat.calls++;
    gl.drawElements(gl.TRIANGLES, QN, gl.UNSIGNED_SHORT, 0);
  };

let shown = -1;

const theme = $<HTMLMetaElement>('meta[name=theme-color]'),
  paintGround = () => {
    shown = S.g;
    document.body.dataset.g = String(S.g);
    if (theme) theme.content = ['#0D0D0D', '#B0121B', '#FFFFFF'][S.g];
  };

function slab(z0: number, z1: number) {
  // everything between two depths
  const mg = Math.max(170 * KW, reach + 2),
    a = z0 < -1e8 ? 0 : at2(z0 - mg),
    b = z1 > 1e8 ? ni : at2(z1 + mg),
    head = hd.mid + hd.deep > z0 && hd.mid - hd.deep < z1, // most of the time it is in one of them only
    h = head ? clamp(at2(headKey), a, b) : b,
    S4 = (p) => gl.uniform4f(p.uS, z0, z1, KW, 3400 * u);
  const part = (i: number, j: number) => {
    if (cum[j] <= cum[i]) return;
    const p = use(pInk);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 40, 0);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 40, 16);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 40, 32);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bindTexture(gl.TEXTURE_2D, now.art);
    S4(p);
    gl.uniform3fv(p.uF, COL[S.g]);
    stat.calls++;
    gl.drawElements(gl.TRIANGLES, cum[j] - cum[i], gl.UNSIGNED_SHORT, cum[i] * 2);
  };
  part(a, h);
  if (head) {
    const p = use(pHead);
    gl.bindBuffer(gl.ARRAY_BUFFER, hv);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, now.art);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, hi[hd.dir]);
    S4(p);
    gl.uniform2f(p.uH, RECT.dragon[0] + 4, RECT.dragon[1] + 4);
    gl.uniform3fv(p.uF, COL[S.g]);
    gl.uniform3f(p.uO, hd.x, hd.y, hd.z);
    gl.uniform3fv(p.uX, hd.F);
    gl.uniform3fv(p.uU, hd.U);
    gl.uniform3fv(p.uL, hd.L);
    gl.uniform3f(p.uM, now.jaw, now.clock, now.live);
    const sharp = clamp(0.55 / (hd.px * dpr), 0.14, 0.5);
    for (const e of [-1, 1]) {
      gl.uniform4f(p.uE, ex, ey, f, e);
      gl.uniform3f(p.uK, sharp, e, e > 0 && (S.g === 0 || S.c === 0) ? 1 : 0);
      stat.calls++;
      gl.drawElements(gl.TRIANGLES, HN, gl.UNSIGNED_SHORT, 0);
    }
  }
  part(h, b);
}

function disc() {
  const p = use(pDisc),
    e = S.r * (1 + S.ink * 1.3) + 2;
  flat();
  gl.uniform4f(p.uB, S.x - e, S.y - e, e * 2, e * 2);
  gl.uniform3fv(p.uC, COL[S.c]);
  fill();
}

/** How high a sea stands in the window, or 0 where there is nothing to see of it. */
const height = (o) => {
  const h = (o.end < vh + 60 * u ? o.end : vh + 60 * u + (o.end - vh - 60 * u) * 0.02) - o.y;
  return o.y > vh || h <= 4 || o.y + h < 0 ? 0 : h;
};

function sea(o) {
  const h = height(o),
    p = use(pSea);
  flat();
  gl.uniform4f(p.uB, 0, o.y, vw, h);
  gl.uniform3fv(p.uC0, COL[S.g]);
  gl.uniform3fv(p.uC1, COL[S.c]);
  gl.uniform3fv(p.uL0, COL[S.g === 2 ? 0 : 2]);
  gl.uniform3fv(p.uL1, COL[S.c === 2 ? (S.g === 1 ? 1 : 0) : 2]);
  gl.uniform4f(p.uP, o.R, Math.max(1.1, o.R * 0.055), now.clock, dpr);
  gl.uniform4f(p.uD, o.d, o.a, o.al, o.end < vh * 1.05 ? h : h * 40);
  fill();
}

/** All photographs at once. */
function hang() {
  use(pShot);
  gl.bindBuffer(gl.ARRAY_BUFFER, pb);
  gl.bufferData(gl.ARRAY_BUFFER, prints.at.subarray(0, prints.n * 30), gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
  gl.bindTexture(gl.TEXTURE_2D, now.photos);
  stat.calls++;
  gl.drawArrays(gl.TRIANGLES, 0, prints.n * 6);
}

function swallow() {
  const gone = now.leaving!;
  const e = calm ? 1 : clamp((performance.now() - gone.t) / 520),
    full = H(Math.max(gone.x, vw - gone.x), Math.max(gone.y, vh - gone.y)) * 1.08,
    r = full * e ** 1.7,
    ink = 0.18 * Math.sin(PI * Math.min(1, e * 1.02)) * (1 - e * 0.5);
  forget();
  const p = use(pDisc),
    q = r * (1 + ink * 1.3) + 2;
  flat();
  gl.uniform4f(p.uSun, gone.x, gone.y, r, ink);
  gl.uniform4f(p.uB, gone.x - q, gone.y - q, q * 2, q * 2);
  gl.uniform3fv(p.uC, COL[gone.c]);
  fill();
  forget();
  if (e >= 1 && gone.done) {
    gone.done();
    gone.done = null;
  }
}

export function paint(v: number, intro: number, dt = 0.016, yc = v * vh) {
  const y = v * vh,
    c = (now.camera = cam(yc)),
    up = rise(yc),
    cw = c - up;
  if (calm) {
    let i = secs.length - 1;
    while (i && y + vh * 0.5 < secs[i].T) i--;
    if (secs[i].h < vh * 1.2)
      v = clamp(
        v,
        secs[i].T / vh + (SECTIONS[i].rest || 0.3),
        secs[i].T / vh + (SECTIONS[i].rest2 || SECTIONS[i].rest || 0.3),
      );
  }
  lookFrom(cx + look.x * 34 * u, cy + look.y * 22 * u);
  let s = sAt(v);
  if (intro < 1) s = mix(s0, s, 1 - (1 - intro) ** 2.4);
  sizeAt(s);
  stat.calls = 0;
  seas.length = prints.n = 0;
  sunAt(v, s, cw);
  if (S.g !== shown) paintGround();
  forget();
  gl.viewport(0, 0, cv.width, cv.height);
  const [red, green, blue] = COL[S.g];
  gl.clearColor(red, green, blue, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  pose(s, now.clock, cw, now.live);
  G.t = now.clock;
  G.dt = dt;
  G.u = u;
  G.w = vw;
  G.h = vh;
  G.tall = tall;
  G.slim = slim;
  G.live = now.live;
  for (let i = 0; i < secs.length; i++) {
    const a = secs[i],
      oy = a.O - c;
    a.on = !(oy > vh * 0.995 || oy + a.h < vh * 0.005);
    if (!a.on) continue;
    const act = SECTIONS[i].draw;
    if (act) {
      G.i = i;
      G.q = v - a.T / vh;
      G.up = up - rise(a.T);
      G.oy = oy;
      G.sh = a.h;
      G.style();
      act(G);
    }
  }
  for (const p of papers) if (secs[p.sec].on) unroll(p, c, dt);
  for (const t of plates) if (secs[t.sec].on) plank(t, c);
  gather();
  stat.cast = ns;
  // what is outside the window makes no layer
  const planes = [{ z: 0, go: () => type(c, 0) }],
    lies = lying(c),
    edge = S.r * 1.5 + 2;
  if (S.r > 0.5 && S.x > -edge && S.x < vw + edge && S.y > -edge && S.y < vh + edge)
    planes.push({ z: S.z, go: disc });
  // behind the dragon, but never behind the sun they are written on
  if (lies & 1) planes.push({ z: Math.max(-LIE * u, S.z + 0.5), go: () => type(c, 0, -1) });
  if (lies & 2) planes.push({ z: LIE * u, go: () => type(c, 0, 1) });
  for (const o of seas) if (height(o)) planes.push({ z: o.z, go: () => sea(o) });
  if (prints.n && now.photos) planes.push({ z: prints.z, go: hang });
  planes.sort((a, b) => a.z - b.z);
  let z = -1e9;
  for (const p of planes) {
    // far back, layers less than a pixel apart share what lies between them
    if (p.z > -1 || p.z - z > 1) {
      slab(z, p.z);
      z = p.z;
    }
    p.go();
  }
  slab(z, 1e9);
  type(c, 1);
  if (now.leaving) swallow();
}
