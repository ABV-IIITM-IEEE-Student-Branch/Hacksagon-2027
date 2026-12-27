/* One small canvas draws everything you see. The real text stays in the page, for screen readers, search and selection.
   Kept light on purpose: no libraries, no depth buffer, no multisampling, no body textures.
   The body is a flat ribbon that a small shader turns into a round, inked tube, so its lines stay sharp at any size. */
(() => {
  'use strict';
  const { POINTS, SUNS, PROPS, L0 } = window.FLIGHT, $ = q => document.querySelector(q), H = Math.hypot;
  const COL = [[13 / 255, 13 / 255, 13 / 255], [176 / 255, 18 / 255, 27 / 255], [1, 1, 1]];
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, weak = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
  const cv = $('#gl'); // sized before the graphics chip is asked for anything, so nothing has to wait for it
  { const w = document.documentElement.clientWidth, h = $('#probe').offsetHeight, d = Math.min(devicePixelRatio || 1, 2.5, Math.max(1, Math.sqrt((weak ? 1.4e6 : 6e6) / (w * h)))); cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) { document.body.classList.add('flat'); return; }
  cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload()); // phones drop the canvas when you switch apps

  /* ---------- shaders ---------- */
  const HP = 'precision highp float;', SUN = `uniform vec4 uSun;uniform vec2 uQ;float sun(vec2 p){vec2 d=p-uSun.xy;float r=length(d),R=uSun.z;if(uSun.w>.001){float a=atan(d.y,d.x),t=uQ.y;R*=1.+uSun.w*(.5*sin(a*3.+t)+.34*sin(a*5.-t*1.3+2.)+.22*sin(a*11.+t*1.9)+.13*sin(a*23.-t*2.3+1.)+.07*sin(a*47.+t));}return clamp((R-r)*uQ.x+.5,0.,1.);}`;
  const PLACE = 'gl_Position=vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);';
  // all sent off at once, so the graphics driver can compile them while the fonts are still loading
  const programs = [], prog = (vs, fs, at) => { const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, HP + fs]].map(([t, c]) => { const h = gl.createShader(t); gl.shaderSource(h, c); gl.compileShader(h); gl.attachShader(p, h); return h; }), o = { p, parts, u: {}, n: at.length }; at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); programs.push(o); return o; };
  const compiled = async () => { const e = gl.getExtension('KHR_parallel_shader_compile'); if (e) for (let i = 0; i < 300 && !programs.every(o => gl.getProgramParameter(o.p, e.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 12)); for (const o of programs) { if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error(o.parts.map(h => gl.getShaderInfoLog(h)).join() + gl.getProgramInfoLog(o.p)); for (let i = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(o.p, i).name; o.u[n.replace('[0]', '')] = gl.getUniformLocation(o.p, n); } } };
  const ART = `float K(float v,float k){return clamp((v-.5)/(2.*k)+.5,0.,1.);}`;
  const pDisc = prog(`attribute vec2 a;uniform vec4 uB;uniform vec2 uR;varying vec2 v;void main(){vec2 p=uB.xy+a*uB.zw;v=p;${PLACE}}`, SUN + 'uniform vec3 uC;varying vec2 v;void main(){float m=sun(v);gl_FragColor=vec4(uC*m,m);}', ['a']);
  // lettering: red channel = letter, green = the gap cut round it, blue = its outline. Letters lean as the dragon passes
  const pText = prog(`attribute vec2 a;uniform vec4 uB,uA,uW[6];uniform vec2 uR;uniform float uG;varying vec2 v,w;void main(){v=uA.xy+a*uA.zw;vec2 p=uB.xy+a*uB.zw,o=vec2(0.);for(int i=0;i<6;i++){vec2 r=p-uW[i].xy;o+=uW[i].zw*exp(-dot(r,r)*uG);}p+=o;w=p;${PLACE}}`,
    SUN + 'uniform sampler2D uT;uniform vec3 uC0,uC1,uG0,uG1,uO;varying vec2 v,w;void main(){vec3 t=texture2D(uT,v).rgb;float m=sun(w),f=mix(t.b,t.r,smoothstep(uO.x+1.,uO.x-1.,w.y))*uO.y,h=max(t.g*uO.z,f);gl_FragColor=vec4(mix(uC0,uC1,m)*f+mix(uG0,uG1,m)*(h-f*h),f+h-f*h);}', ['a']);
  const pBody = prog(`attribute vec4 a,b;attribute vec2 c;uniform vec2 uR;varying vec4 v,w;void main(){v=vec4(a.z,b.xyz);w=vec4(c,b.w,a.w);vec2 p=a.xy;${PLACE}}`,
    `varying vec4 v,w;uniform vec3 uF;uniform vec4 uS;const float PI=3.14159265;
    float line(float d,float t,float a){return(1.-smoothstep(t*.5-a,t*.5+a,d))*min(1.,t/(a*1.8));}
    void main(){float x=clamp(v.x,-1.,1.),d=v.y,R=max(v.z,.01),px=w.y,V=w.z,z=w.w,e=V<0.?R-abs(v.x):(1.-abs(v.x))*R,al=clamp(e*px+.5,0.,1.);if(al<=0.)discard;
    float aa=.75/px,c=sqrt(max(0.,1.-x*x)),ink,lod=smoothstep(.09,.24,px*(V<0.?1.:inversesqrt(1.+w.x*w.x*.8)));
    if(V<0.)ink=line(abs(v.x),2.8,aa)*step(d,.55)*step(.1,d)*lod;
    else{z+=R*uS.z*c*inversesqrt(1.+w.x*w.x);d-=R*c*w.x;float arc=abs(mod(asin(x)-v.w+PI,2.*PI)-PI)*R,ab=V*R,s=aa/max(c,.3);
      if(arc<ab){float u=arc/26.,j=floor(u),t=(u-j)*2.-1.,tt=sqrt(max(.04,1.-t*t)),q=-d/29.-.5*mod(j,2.)+.825*tt;q-=floor(q+.5);float g=.825*t/tt/13.;ink=line(abs(q)/sqrt(1./841.+g*g),3.7,s);}
      else{float m=(arc-ab)/max(PI*R-ab,1.),q=d/25.+.34*sin(m*3.1);ink=line(abs(fract(q)-.5)*25.,3.9,s);}
      ink=max(ink,line(abs(arc-ab),4.8,s))*lod;}
    if(z<uS.x||z>=uS.y)discard;float o=max(V<0.?3.9:5.8,1.2/px);ink=max(ink,1.-smoothstep(o-aa,o+aa,e));
    vec3 k=mix(mix(vec3(.955,.948,.935),vec3(.075),ink),uF,clamp(-z/uS.w-.2,0.,1.)*.5);gl_FragColor=vec4(k*al,al);}`, ['a', 'b', 'c']);
  // the drawn head, given depth so it can turn. The jaw, mane and beard move
  const pHead = prog(`attribute vec4 a;uniform vec2 uR;uniform vec3 uO,uX,uU,uL,uM;uniform vec4 uE;varying vec3 v;void main(){vec2 q=a.xy;
    float j=uM.x*smoothstep(330.,385.,q.x)*smoothstep(-10.,20.,q.y-250.+(q.x-350.)*.1);vec2 h=q-vec2(350.,250.);q+=vec2(h.x*(cos(j)-1.)-h.y*sin(j),h.x*sin(j)+h.y*(cos(j)-1.));
    q.y+=sin(uM.y*2.3+a.x*.03)*uM.z*7.*smoothstep(170.,40.,a.x);q.x+=sin(uM.y*2.7+a.y*.03)*uM.z*9.*smoothstep(300.,400.,a.y)*smoothstep(340.,380.,a.x);
    vec3 g=uO+uX*(q.x-190.)-uU*(q.y-232.)+uL*(uE.w>0.?a.z+a.w:-a.z);vec2 p=uE.xy+(g.xy-uE.xy)*uE.z/(uE.z-g.z);v=vec3((a.xy+4.)/1024.,g.z);${PLACE}}`,
    ART + 'uniform sampler2D uT;uniform vec4 uS;uniform vec3 uF;uniform vec3 uK;varying vec3 v;void main(){if(v.z<uS.x||v.z>=uS.y||(uK.y<0.&&v.y<.142))discard;vec3 t=texture2D(uT,v.xy).rgb,p=vec3(.955,.948,.935);float a=K(t.g,uK.x),r=max(a,K(t.b,uK.x)*uK.z);gl_FragColor=vec4(mix(mix(p,mix(vec3(.075),p,K(t.r,uK.x)),a),uF,clamp(-v.z/uS.w-.2,0.,1.)*.5)*r,r);}', ['a']);
  const pArt = prog(`attribute vec2 a;uniform vec4 uB,uA;uniform vec2 uR;varying vec2 v;void main(){v=uA.xy+a*uA.zw;vec2 p=uB.xy+a*uB.zw;${PLACE}}`,
    ART + 'uniform sampler2D uT;uniform float uK;varying vec2 v;void main(){vec2 t=texture2D(uT,v).rg;float a=K(t.g,uK);gl_FragColor=vec4(mix(vec3(.05),vec3(.955,.948,.935),K(t.r,uK))*a,a);}', ['a']);
  let used = null; const use = p => { if (used !== p) { used = p; gl.useProgram(p.p); for (let i = 0; i < 3; i++) i < p.n ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i); gl.uniform2f(p.u.uR, vw, vh); if (p.u.uSun) { gl.uniform4f(p.u.uSun, S.x, S.y, S.r, S.ink); gl.uniform2f(p.u.uQ, dpr, clock * .7); } } return p.u; };

  /* ---------- buffers, made once and reused every frame ---------- */
  const NR = weak ? 120 : 176, DL = L0 / NR, NF = 58, NB = 5, NI = NR + NF + NB, VF = 10, vert = new Float32Array(((NR + 1) * 2 + NF * 12 + NB * 12) * VF), idx = new Uint16Array((NR + NF * 5 + NB * 5) * 6);
  const vb = gl.createBuffer(), ib = gl.createBuffer(), quad = gl.createBuffer(), quadI = gl.createBuffer(), hv = gl.createBuffer(), hi = [gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, vert.byteLength, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx.byteLength, gl.DYNAMIC_DRAW);
  const grid = (nx, ny, put, flip) => { const a = [], t = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) a.push(...put(i / nx, j / ny)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = (flip ? nx - 1 - i : i) * (ny + 1) + j; t.push(q, q + 1, q + ny + 1, q + 1, q + ny + 2, q + ny + 1); } return [new Float32Array(a), new Uint16Array(t)]; };
  const QN = 24 * 6 * 6; { const [a, t] = grid(24, 6, (x, y) => [x, y]); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
  const texture = (src, mip, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); src ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };

  /* ---------- page layout: a tall poster and a camera that pauses on each screen ---------- */
  let vw = 1, vh = 1, dpr = 1, tall = false, slim = false, fx, fy, u, uc, f, cx, cy, k0, cap = 2.5, secs = [], sprites = [];
  const cam = y => { if (y <= 0) return 0; let i = secs.length - 1; while (i && y < secs[i].T) i--; const s = secs[i], n = s.T - y, st = vh - s.h; return s.O - (n >= st ? n : Math.min(st, s.T + s.H - s.h - y)); };

  /* ---------- the line through space ---------- */
  const STEP = 9; let M = 0, step = 9, PX, PY, PZ, UX, UY, UZ, FX, FY, FZ, HX, HY, HZ, PM, PA, sv, s0, vmax;
  function route() {
    const n = POINTS.length, o = POINTS.map(p => p[3] || {}), keys = []; o.forEach((q, i) => q.v !== undefined && keys.push(i)); vmax = o[keys[keys.length - 1]].v;
    let t = o.map((q, i) => { let a = keys[0], b = a; for (const j of keys) { if (j <= i) a = j; if (j >= i) { b = j; break; } } return i <= keys[0] ? 0 : a === b ? o[a].v : mix(o[a].v, o[b].v, (i - a) / (b - a)); }), D, at, len;
    const SUB = 14, bell = Array.from({ length: 33 }, (_, i) => Math.exp(-((i - 16) ** 2) / 72)), bells = bell.reduce((a, b) => a + b);
    for (let pass = 0; pass < 3; pass++) {
      const P = POINTS.map((p, i) => { const q = o[i]; p = tall && q.N || slim && q.S || p; const gx = q.c === 2 ? Math.min(uc, fx * 1.2) : q.c ? uc : fx * (tall ? .88 : 1), gy = q.c ? uc : fy, z = p[2] * u, w = (f - z) / f; return [cx + (p[0] - 720) * gx * w, (q.at === undefined ? cam(t[i] * vh) : q.at * vh) + cy + (p[1] - 450) * gy * w, z]; });
      P.unshift(P[0].map((v, j) => 2 * v - P[1][j])); P.push(P[n].map((v, j) => 2 * v - P[n - 1][j]));
      D = []; const T = (a, b) => Math.max(1e-3, Math.sqrt(H(a[0] - b[0], a[1] - b[1], a[2] - b[2])));
      for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], d = P[i + 2], p = T(a, b), q = T(b, c), r = T(c, d), m = [], e = []; for (let j = 0; j < 3; j++) { m[j] = c[j] - b[j] + q * ((b[j] - a[j]) / p - (c[j] - a[j]) / (p + q)); e[j] = c[j] - b[j] + q * ((d[j] - c[j]) / r - (d[j] - b[j]) / (q + r)); } for (let h = 0; h < SUB; h++) { const x = h / SUB, x2 = x * x, x3 = x2 * x, g = j => (2 * (b[j] - c[j]) + m[j] + e[j]) * x3 + (3 * (c[j] - b[j]) - 2 * m[j] - e[j]) * x2 + m[j] * x + b[j]; D.push([g(0), g(1), g(2)]); } }
      D.push(P[n]); len = new Float64Array(D.length); for (let i = 1; i < D.length; i++) len[i] = len[i - 1] + H(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1], D[i][2] - D[i - 1][2]); at = i => len[i * SUB];
      // timing: smooth between the fixed points, never backwards
      const kx = keys.map(i => o[i].v), ky = keys.map(at), m = keys.length, dl = [], tg = []; for (let i = 0; i < m - 1; i++) dl[i] = (ky[i + 1] - ky[i]) / (kx[i + 1] - kx[i]); tg[0] = dl[0]; tg[m - 1] = 0; for (let i = 1; i < m - 1; i++) { const a = dl[i - 1], b = dl[i]; tg[i] = 2 * a * b / (a + b); }
      const N = Math.round(vmax * 100) + 1, raw = new Float64Array(N); let j = 0; for (let i = 0; i < N; i++) { const v = i / 100; while (j < m - 2 && v > kx[j + 1]) j++; const h = kx[j + 1] - kx[j], x = clamp((v - kx[j]) / h), x2 = x * x, x3 = x2 * x; raw[i] = (2 * x3 - 3 * x2 + 1) * ky[j] + (x3 - 2 * x2 + x) * h * tg[j] + (3 * x2 - 2 * x3) * ky[j + 1] + (x3 - x2) * h * tg[j + 1]; }
      sv = new Float32Array(N); for (let i = 0; i < N; i++) { let a = 0; for (let q = 0; q < 33; q++) { const k = i + q - 16; a += bell[q] * raw[k < 0 ? 0 : k >= N ? N - 1 : k]; } sv[i] = a / bells; }
      t = POINTS.map((p, i) => { if (i <= keys[0]) return 0; const x = at(i); let a = 0, b = N - 1; while (b - a > 1) { const c = a + b >> 1; sv[c] < x ? a = c : b = c; } return (a + clamp((x - sv[a]) / Math.max(1e-6, sv[b] - sv[a]))) / 100; });
    }
    // even steps along the line, with everything the dragon needs to know at each one
    step = STEP * u; const total = len[len.length - 1]; M = Math.ceil(total / step) + 1; const F = () => new Float32Array(M); PX = F(); PY = F(); PZ = F(); UX = F(); UY = F(); UZ = F(); FX = F(); FY = F(); FZ = F(); HX = F(); HY = F(); HZ = F(); PM = F(); PA = F(); const PN = F(), LW = F(), LX = F(), LY = F(), LZ = F();
    const val = (q, key, d) => q[key] === undefined ? d : q[key], big = q => q.c ? uc / u : 1, oN = o.map(q => val(q, 'n', 0)), oM = o.map(q => val(q, 'm', 1) * big(q)), oA = o.map(q => val(q, 'a', 1)), oL = o.map(q => q.look ? 1 : 0); let j = 0;
    for (let i = 0; i < M; i++) { const s = Math.min(total, i * step); while (j < D.length - 2 && len[j + 1] < s) j++; const x = clamp((s - len[j]) / Math.max(1e-6, len[j + 1] - len[j])), a = D[j], b = D[j + 1]; PX[i] = mix(a[0], b[0], x); PY[i] = mix(a[1], b[1], x); PZ[i] = mix(a[2], b[2], x);
      const w = Math.min(n - 1.0001, (j + x) / SUB), e = w | 0, y = w - e; PN[i] = mix(oN[e], oN[e + 1], y); PM[i] = mix(oM[e], oM[e + 1], y); PA[i] = mix(oA[e], oA[e + 1], y); LW[i] = mix(oL[e], oL[e + 1], y); const p = o[e].look || o[e + 1].look, q = o[e + 1].look || o[e].look; if (p) { LX[i] = mix(p[0], q[0], y); LY[i] = mix(p[1], q[1], y); LZ[i] = mix(p[2], q[2], y); } }
    const tmp = F(), soft = (arr, h) => { const w = 2 * h + 1, z = M - 1; for (const a of arr) for (let t = 0; t < 3; t++) { tmp.set(a); let s = tmp[0] * (h + 1); for (let i = 1; i <= h; i++) s += tmp[i]; for (let i = 0; i < M; i++) { a[i] = s / w; const x = i + h + 1, y = i - h; s += tmp[x > z ? z : x] - tmp[y < 0 ? 0 : y]; } } };
    soft([PX, PY, PZ, LW], 2); soft([PM, PA, PN], 3);
    // which way is up for the body, and where the head looks
    let ax = 0, ay = -1, az = 0; const ahead = 16;
    for (let i = 0; i < M; i++) { const a = Math.max(0, i - 2), b = Math.min(M - 1, i + 2); let x = PX[b] - PX[a], y = PY[b] - PY[a], z = PZ[b] - PZ[a], l = H(x, y, z) || 1; x /= l; y /= l; z /= l; const nn = PN[i], h = Math.abs(nn); let gx = nn * y, gy = -(1 - h) - nn * x, gz = 0, dt = gx * x + gy * y + gz * z; gx -= dt * x; gy -= dt * y; gz -= dt * z; const gl_ = H(gx, gy, gz); dt = ax * x + ay * y + az * z; ax -= dt * x; ay -= dt * y; az -= dt * z; l = H(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; const w = .15 * Math.min(1, gl_ * gl_ * 1.6); ax = mix(ax, gx / (gl_ || 1), w); ay = mix(ay, gy / (gl_ || 1), w); az = mix(az, gz / (gl_ || 1), w); l = H(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; UX[i] = ax; UY[i] = ay; UZ[i] = az;
      const c = Math.min(M - 1, i + ahead); x = PX[c] - PX[a]; y = (PY[c] - PY[a]) * .72; z = PZ[c] - PZ[a]; l = H(x, y, z) || 1; const lw = LW[i]; FX[i] = mix(x / l, LX[i], lw); FY[i] = mix(y / l, LY[i], lw); FZ[i] = mix(z / l, LZ[i], lw); }
    soft([FX, FY, FZ], 4);
    for (let i = 0; i < M; i++) { let x = FX[i], y = FY[i], z = FZ[i], l = H(x, y, z) || 1; x /= l; y /= l; z /= l; const q = H(x, y) || 1e-3, m = .74; if (Math.abs(z) > m) { const g = Math.sqrt(1 - m * m) / q; x *= g; y *= g; z = Math.sign(z) * m; } FX[i] = x; FY[i] = y; FZ[i] = z; const h = Math.max(Math.abs(PN[i]) * (1 - LW[i]), ss(.72, .96, Math.abs(y))); let gx = UX[i] * h, gy = UY[i] * h - (1 - h), gz = UZ[i] * h; const dt = gx * x + gy * y + gz * z; gx -= dt * x; gy -= dt * y; gz -= dt * z; HX[i] = gx; HY[i] = gy; HZ[i] = gz; }
    soft([HX, HY, HZ], 3); s0 = Math.min(at(1), sv[0]);
  }
  const sAt = v => { const x = clamp(v, 0, vmax - .0101) * 100, i = x | 0; return mix(sv[i], sv[i + 1], x - i); };

  /* ---------- lettering: every line of page text is drawn once into one shared picture. What you see first comes first ---------- */
  const wordart = new Image(), sheet = new Image(), P1 = new Path2D('M0 0H.5V.118H0ZM0 .228H.5V.342H0ZM.02 .5H.205L.52 1H.33L.02 .57Z'), P2 = new Path2D('M.04 .059H.16C.32 .059 .385 .15 .385 .285C.385 .43 .31 .535 .15 .535H.02');
  const pen = document.createElement('canvas'), pg = pen.getContext('2d', { willReadFrequently: true }); let words = null, AW = 1, AH = 1, queue = [];
  function layout() {
    const boxes = new Map(), box = e => { if (!boxes.has(e)) boxes.set(e, e.getBoundingClientRect()); return boxes.get(e); };
    sprites = [...document.querySelectorAll('.t')].map(el => { const home = el.closest('.in'), r = el.getBoundingClientRect(), b = home ? box(home) : { left: 0, top: 0 }, cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), mark = el.dataset.img, rs = el.querySelector('.rs'), pad = Math.ceil(mark ? r.height * .1 : fs * .1 + 3), sec = home ? secs.findIndex(s => s.el.contains(el)) : -1; return { el, sec, mark, rs: rs ? rs.getBoundingClientRect().width : -1, out: el.dataset.out !== undefined, txt: el.dataset.text || el.textContent, fs, font: [cs.fontWeight, cs.fontFamily], lead: parseFloat(cs.lineHeight), top: parseFloat(cs.paddingTop), rw: r.width, rh: r.height, pad, x: r.left - b.left - pad, y: r.top - b.top - pad + (sec < 0 ? 0 : secs[sec].O), pw: Math.ceil((r.width + pad * 2) * dpr), ph: Math.ceil((r.height + pad * 2) * dpr), hot: 0, to: 0, done: false }; });
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE); AW = Math.min(max, Math.max(...sprites.map(t => t.pw)) > 2044 ? 4096 : 2048); let x = 0, y = 0, row = 0; for (const t of [...sprites].sort((a, b) => b.ph - a.ph)) { t.pw = Math.min(t.pw, AW); if (x + t.pw > AW) { x = 0; y += row + 2; row = 0; } t.ax = x; t.ay = y; x += t.pw + 2; row = Math.max(row, t.ph); t.w = t.pw / dpr; t.h = t.ph / dpr; } AH = Math.min(max, y + row);
    if (words) gl.deleteTexture(words); words = texture(null, false, AW, AH); const here = Math.max(0, secs.findIndex(s => cur < s.T + s.H)); queue = [...sprites].sort((a, b) => (a.sec < 0 ? 0 : Math.abs(a.sec - here)) - (b.sec < 0 ? 0 : Math.abs(b.sec - here)));
  }
  function draw(t) {
    const q = dpr, g = pg, pad = t.pad, fs = t.fs; pen.width = t.pw; pen.height = t.ph; g.fillStyle = '#000'; g.fillRect(0, 0, t.pw, t.ph); g.globalCompositeOperation = 'lighter';
    if (t.mark) {
      const W = Math.ceil(t.rw * q), Hh = Math.ceil(t.rh * q), side = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }, [full, a] = side(W, Hh), z = 1 / 3, [small, b] = side(Math.ceil(t.pw * z), Math.ceil(t.ph * z)), dye = (c, col) => { c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, W, Hh); }, w = t.rh * .052 * q * z;
      a.imageSmoothingQuality = q > 1.5 ? 'medium' : 'high'; a.drawImage(wordart, 0, 0, W, Hh); dye(a, '#0f0'); for (let i = 0; i < 20; i++) { const h = i / 20 * 6.2832, r = i % 2 ? w : w * .92; b.drawImage(full, pad * q * z + Math.cos(h) * r, pad * q * z + Math.sin(h) * r, W * z, Hh * z); if (i % 4 === 0) b.drawImage(full, pad * q * z + Math.cos(h) * r * .5, pad * q * z + Math.sin(h) * r * .5, W * z, Hh * z); }
      for (let i = 0; i < 3; i++) g.drawImage(small, 0, 0, t.pw, t.ph); dye(a, '#f00'); g.drawImage(full, pad * q, pad * q);
    } else {
      g.font = `${t.font[0]} ${fs * q}px ${t.font[1]}`; g.lineJoin = 'round'; const m = g.measureText('2'), up = m.fontBoundingBoxAscent, base = (pad + t.top) * q + (t.lead * q - up - m.fontBoundingBoxDescent) / 2 + up, x = pad * q + Math.max(0, t.rs) * q, capH = m.actualBoundingBoxAscent, gap = fs * (fs > 40 ? .15 : .34) * q;
      const ink = (col, w) => { g.fillStyle = g.strokeStyle = col; if (w) { g.lineWidth = w; g.strokeText(t.txt, x, base); } g.fillText(t.txt, x, base); if (t.rs >= 0) { g.save(); g.translate(pad * q, base - capH); g.scale(capH, capH); g.lineWidth = .155 + (w || 0) / capH; g.stroke(P2); if (w) { g.lineWidth = w / capH; g.stroke(P1); } g.fill(P1); g.restore(); } };
      ink('#0f0', gap); ink('#f00', 0); if (t.out) { g.strokeStyle = '#00f'; g.lineWidth = 2.4 * q; g.strokeText(t.txt, x, base); } t.base = base / q - pad; }
    gl.bindTexture(gl.TEXTURE_2D, words); gl.texSubImage2D(gl.TEXTURE_2D, 0, t.ax, t.ay, gl.RGB, gl.UNSIGNED_BYTE, pen); t.done = true;
  }
  const tone = (sec, g) => g === 2 ? (sec === 1 || sec === 4 ? 1 : 0) : 2;

  /* ---------- head: a flat drawing laid over a skull, a snout and a jaw. Horns, whiskers and beard stay flat ---------- */
  function carve() {
    const dome = (x, y, cx, cy, rx, ry, h) => h * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)), put = (x, y) => { x *= 520; y *= 420; const z = Math.max(dome(x, y, 225, 222, 185, 92, 80), dome(x, y, 385, 196, 135, 52, 46), dome(x, y, 400, 290, 78, 62, 36)), up = Math.max(0, 150 - y); return [x, y, z, up ? up * .24 * clamp((x - 180 - (y - 13) * .71) / 20, -1, 1) : 0]; };
    const [v, i] = grid(26, 22, put), [, r] = grid(26, 22, put, 1); HN = i.length; gl.bindBuffer(gl.ARRAY_BUFFER, hv); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);[i, r].forEach((t, n) => { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, hi[n]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW); });
  }
  let HN = 0;

  /* ---------- the dragon, every frame ---------- */
  const F32 = n => new Float32Array(n), X = F32(NR + 1), Y = F32(NR + 1), Z = F32(NR + 1), vx = F32(NR + 1), vy = F32(NR + 1), vz = F32(NR + 1), rad = F32(NR + 1), brd = F32(NR + 1), key = F32(NI), ord = new Uint16Array(NI), first = new Uint16Array(NI), quads = new Uint8Array(NI), cum = new Uint16Array(NI + 1), wake = F32(24), was = F32(12); for (let i = 0; i < NI; i++) ord[i] = i;
  for (let j = 0; j <= NR; j++) { const d = j * DL, r = j / NR, q = .24 + .36 * ss(60, 420, d) + .16 * ss(500, 900, d) + .1 * ss(1100, 1500, d); rad[j] = .5 * mix(113, 104 + 50 * ss(120, 900, d), ss(0, 320, d)) * (.08 + .92 * ss(0, .42, 1 - r)); brd[j] = Math.acos(1 - 2 * q); }
  const hd = { x: 0, y: 0, z: 0, F: [1, 0, 0], U: [0, -1, 0], L: [0, 0, 1], k: 1, px: 1, side: 1, dir: 0 }; let ex, ey, nv = 0, headKey = 0, KW = 1, tx, ty, tz;
  const vtx = (x, y, z, across, d, R, rho, V, tan, px) => { const o = nv++ * VF; vert[o] = x; vert[o + 1] = y; vert[o + 2] = across; vert[o + 3] = z; vert[o + 4] = d; vert[o + 5] = R; vert[o + 6] = rho; vert[o + 7] = V; vert[o + 8] = tan; vert[o + 9] = px; };
  function blade(item, x, y, z, wx, wy, wz, d, hw, k) { // a pair of points across a fin or tail plume
    const zz = Math.min(z, f * .93), w = f / (f - zz), px = k * w, sx = ex + (x - ex) * w, sy = ey + (y - ey) * w, z1 = Math.min(z + wz * hw * k, f * .93), w1 = f / (f - z1); let dx = ex + (x + wx * hw * k - ex) * w1 - sx, dy = ey + (y + wy * hw * k - ey) * w1 - sy, l = H(dx, dy) || 1e-3; const e = (l + 1.2) / l, R = l / px; dx *= e; dy *= e; vtx(sx + dx, sy + dy, zz, R * e, d, R, 0, -1, 0, px); vtx(sx - dx, sy - dy, zz, -R * e, d, R, 0, -1, 0, px);
  }
  function pose(s, t, c, live) {
    const at = clamp(s / step, 0, M - 1.001), hi_ = at | 0, k = k0 * PM[hi_], amp = PA[hi_] * live * k; KW = k; nv = 0; const mg = 1.2;
    for (let j = 0; j <= NR; j++) { const d = j * DL, q = clamp((s - d * k) / step, 0, M - 1.001), i = q | 0, e = q - i, n = i + 1; let ux = mix(UX[i], UX[n], e), uy = mix(UY[i], UY[n], e), uz = mix(UZ[i], UZ[n], e); const ax = (PX[n] - PX[i]) / step, ay = (PY[n] - PY[i]) / step, az = (PZ[n] - PZ[i]) / step, w = amp * (7 + 24 * ss(0, 1100, d)), a = Math.sin(t * 1.5 - d * .0052) * w, b = Math.cos(t * 1.5 - d * .0052 + .5) * w * .9; X[j] = mix(PX[i], PX[n], e) + ux * a + (ay * uz - az * uy) * b; Y[j] = mix(PY[i], PY[n], e) - c + uy * a + (az * ux - ax * uz) * b; Z[j] = Math.min(f * .93, mix(PZ[i], PZ[n], e) + uz * a + (ax * uy - ay * ux) * b); vx[j] = ux; vy[j] = uy; vz[j] = uz; }
    let last = 0, px0 = 0; const E = 1e-4;
    for (let j = 0; j <= NR; j++) {
      const a = Math.max(0, j - 1), b = Math.min(NR, j + 1); let x = X[a] - X[b], y = Y[a] - Y[b], z = Z[a] - Z[b], l = H(x, y, z) || 1; x /= l; y /= l; z /= l; let ux = vx[j], uy = vy[j], uz = vz[j], q = ux * x + uy * y + uz * z; ux -= q * x; uy -= q * y; uz -= q * z; l = H(ux, uy, uz) || 1; vx[j] = ux /= l; vy[j] = uy /= l; vz[j] = uz /= l;
      let gx = ex - X[j], gy = ey - Y[j], gz = f - Z[j]; l = H(gx, gy, gz); gx /= l; gy /= l; gz /= l; let sx = y * gz - z * gy, sy = z * gx - x * gz, sz = x * gy - y * gx; l = H(sx, sy, sz) || E; sx /= l; sy /= l; sz /= l; const tan = clamp((x * gx + y * gy + z * gz) / Math.max(l, .05), -3, 3), nx = sy * z - sz * y, ny = sz * x - sx * z, nz = sx * y - sy * x;
      let rho = Math.atan2(ux * sx + uy * sy + uz * sz, ux * nx + uy * ny + uz * nz); if (j) { while (rho - last > Math.PI) rho -= 2 * Math.PI; while (last - rho > Math.PI) rho += 2 * Math.PI; } last = rho;
      const w = f / (f - Z[j]), px = k * w, R = rad[j], e = 1 + mg / (R * px), r = R * k * e, w1 = f / (f - Math.min(f * .95, Z[j] + sz * r)), w2 = f / (f - Math.min(f * .95, Z[j] - sz * r)), d = j * DL; vtx(ex + (X[j] + sx * r - ex) * w1, ey + (Y[j] + sy * r - ey) * w1, Z[j], e, d, R, rho, brd[j], tan, px); vtx(ex + (X[j] - sx * r - ex) * w2, ey + (Y[j] - sy * r - ey) * w2, Z[j], -e, d, R, rho, brd[j], tan, px);
      if (!j) { hd.x = X[0]; hd.y = Y[0]; hd.z = Z[0]; px0 = px; tx = x; ty = y; tz = z; }
    }
    // head
    const m = hi_, rx = look.x * .16, ry = look.y * .13; let ax = FX[m] + rx * .3, ay = FY[m] + ry, az = FZ[m] + Math.abs(rx) * .5, l = H(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; let bx = HX[m], by = HY[m], bz = HZ[m], q = bx * ax + by * ay + bz * az; bx -= q * ax; by -= q * ay; bz -= q * az; l = H(bx, by, bz) || 1; bx /= l; by /= l; bz /= l; const lx = ay * bz - az * by, ly = az * bx - ax * bz, lz = ax * by - ay * bx, side = lx * (ex - hd.x) + ly * (ey - hd.y) + lz * (f - hd.z) > 0 ? 1 : -1; { const q = k * 1.12; hd.F = [ax * q, ay * q, az * q]; hd.U = [bx * q, by * q, bz * q]; hd.L = [lx * q * side, ly * q * side, lz * q * side]; hd.px = px0 * 1.12; } hd.dir = az >= 0 ? 0 : 1; headKey = hd.z + 90 * k;
    for (let j = 0; j < NR; j++) { first[j] = j * 2; quads[j] = 1; const z = (Z[j] + Z[j + 1]) / 2; key[j] = j * DL < 170 ? Math.min(z, headKey - 1) : z; }
    // fins
    let it = NR; for (let i = 0; i < NF; i++, it++) {
      const d = 560 + i * 58, g = ((.74 + .3 * Math.sin(i * 2.3)) * ss(0, .3, 1 - d / L0) + .2) * ss(560, 1300, d); first[it] = nv; if (d > L0 - 50 || g < .36) { quads[it] = 0; key[it] = -1e9; continue; } quads[it] = 5; const p = d / DL, j = p | 0, e = p - j, n = j + 1, h = 56 * g, w = 20 * g + 7, tl = (i % 2 ? 1 : -1) * .24, ux = mix(vx[j], vx[n], e), uy = mix(vy[j], vy[n], e), uz = mix(vz[j], vz[n], e), R = mix(rad[j], rad[n], e); let x = X[j] - X[n], y = Y[j] - Y[n], z = Z[j] - Z[n], l = H(x, y, z) || 1; x /= l; y /= l; z /= l; const c1 = Math.cos(tl), s1 = Math.sin(tl), dx = ux * c1 + (y * uz - z * uy) * s1, dy = uy * c1 + (z * ux - x * uz) * s1, dz = uz * c1 + (x * uy - y * ux) * s1, ox = mix(X[j], X[n], e), oy = mix(Y[j], Y[n], e), oz = mix(Z[j], Z[n], e);
      for (let b = 0; b < 6; b++) { const v = b / 5, up = (R * .86 + h * (1.12 * v - .12 * v * v)) * k, bk = -(46 * g * v * v) * k; blade(it, ox + dx * up + x * bk, oy + dy * up + y * bk, oz + dz * up + z * bk, x, y, z, v, w * (1 - v) ** .72 + .2, k); }
      const face = (ux * (ex - ox) + uy * (ey - oy) + uz * (f - oz)) / f; key[it] = oz + (face > .3 ? 60 : -70) * k;
    }
    // tail
    { const j = NR; let x = X[j - 1] - X[j], y = Y[j - 1] - Y[j], z = Z[j - 1] - Z[j], l = H(x, y, z) || 1; x /= l; y /= l; z /= l; const ux = vx[j], uy = vy[j], uz = vz[j]; for (let i = 0; i < NB; i++, it++) { const a = [-.66, .62, -.34, .3, 0][i], L = [104, 96, 142, 130, 176][i]; first[it] = nv; quads[it] = 5; key[it] = Z[j] - (60 - i) * k; let ox = X[j] + x * 10 * k, oy = Y[j] + y * 10 * k, oz = Z[j] + z * 10 * k; for (let b = 0; b < 6; b++) { const v = b / 5, r = a * (.75 + .5 * v) + Math.sin(t * 2.1 + i * .7 - v * 1.6) * .16 * v * live, c1 = Math.cos(r), s1 = Math.sin(r), dx = -x * c1 + ux * s1, dy = -y * c1 + uy * s1, dz = -z * c1 + uz * s1; if (b) { ox += dx * L / 5 * k; oy += dy * L / 5 * k; oz += dz * L / 5 * k; } blade(it, ox, oy, oz, x * s1 + ux * c1, y * s1 + uy * c1, z * s1 + uz * c1, v * .9, 16 * Math.sin(Math.PI * Math.min(1, .16 + .84 * v)) ** .8 + .3, k); } } }
    // far things first. The order barely changes between frames, so this is almost free
    for (let i = 1; i < NI; i++) { const o = ord[i], v = key[o]; let j = i - 1; while (j >= 0 && key[ord[j]] > v) { ord[j + 1] = ord[j]; j--; } ord[j + 1] = o; }
    let c1 = 0; for (let i = 0; i < NI; i++) { const o = ord[i]; cum[i] = c1; for (let q = 0, v = first[o]; q < quads[o]; q++, v += 2) { idx[c1++] = v; idx[c1++] = v + 1; idx[c1++] = v + 2; idx[c1++] = v + 1; idx[c1++] = v + 3; idx[c1++] = v + 2; } } cum[NI] = c1;
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vert.subarray(0, nv * VF)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, idx.subarray(0, c1));
  }
  const at2 = z => { let a = 0, b = NI; while (a < b) { const c = a + b >> 1; key[ord[c]] < z ? a = c + 1 : b = c; } return a; };
  function slab(z0, z1) { // the part of the dragon between two depths
    const mg = 170 * KW, a = z0 < -1e8 ? 0 : at2(z0 - mg), b = z1 > 1e8 ? NI : at2(z1 + mg), h = clamp(at2(headKey), a, b), S4 = p => gl.uniform4f(p.uS, z0, z1, KW, 3400 * u);
    const part = (i, j) => { if (cum[j] <= cum[i]) return; const p = use(pBody); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 40, 16); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 40, 32); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); S4(p); gl.uniform3fv(p.uF, COL[S.g]); gl.drawElements(gl.TRIANGLES, cum[j] - cum[i], gl.UNSIGNED_SHORT, cum[i] * 2); };
    part(a, h);
    if (hd.z > z0 - 420 * KW && hd.z < z1 + 420 * KW) { const p = use(pHead); gl.bindBuffer(gl.ARRAY_BUFFER, hv); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, art); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, hi[hd.dir]); S4(p); gl.uniform3fv(p.uF, COL[S.g]); gl.uniform3f(p.uO, hd.x, hd.y, hd.z); gl.uniform3fv(p.uX, hd.F); gl.uniform3fv(p.uU, hd.U); gl.uniform3fv(p.uL, hd.L); gl.uniform3f(p.uM, jaw, clock, live); const sharp = clamp(.55 / (hd.px * dpr), .14, .5); for (const e of [-1, 1]) { gl.uniform4f(p.uE, ex, ey, f, e); gl.uniform3f(p.uK, sharp, e, e > 0 && (S.g === 0 || S.c === 0) ? 1 : 0); gl.drawElements(gl.TRIANGLES, HN, gl.UNSIGNED_SHORT, 0); } }
    part(h, b);
  }

  /* ---------- sun ---------- */
  const S = { x: 0, y: 0, r: 0, z: 0, ink: 0, g: 0, c: 1, i: 0 };
  function sunAt(v, s, c) {
    let i = SUNS.length - 1; while (i && v < SUNS[i].ball[0]) i--; const a = tall && SUNS[i].N ? { ...SUNS[i], ...SUNS[i].N } : SUNS[i], g = a.c ? uc : Math.min(fy, fx * 1.32), rx = cx + (a.x - 720) * (a.c ? uc : fx), ry = cy + (a.y - 450) * (a.c ? uc : fy), rr = a.r * g; let x = rx, y = ry, r = rr, z = a.z * u, ink = 0;
    if (a.ball) { const [b0, b1, b2] = a.ball, e = ss(b1, b2, v); if (e < 1) { const m = clamp((s + 540 * KW) / step, 0, M - 1.001), j = m | 0, q = m - j, pz = Math.min(f * .8, mix(PZ[j], PZ[j + 1], q)), w = f / (f - pz); x = mix(ex + (mix(PX[j], PX[j + 1], q) - ex) * w, rx, e); y = mix(ey + (mix(PY[j], PY[j + 1], q) - c - ey) * w, ry, e); r = mix(46 * u * w * ss(b0, b0 + .22, v), rr, e * e); z = mix(pz, z, ss(0, .3, e)); } }
    if (a.swell) { const e = clamp((v - a.swell[0]) / (a.swell[1] - a.swell[0])); if (e > 0) { const q = e ** 2.3, full = H(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.06; r = mix(r, full, q); ink = .2 * Math.sin(Math.PI * Math.min(1, e * 1.02)) * (1 - e * .4); z = mix(z, -9000 * u, ss(0, .7, e)); } }
    S.x = x; S.y = y; S.r = r; S.z = z; S.ink = ink; S.g = a.ground; S.c = a.sun; S.i = i;
  }

  /* ---------- one frame ---------- */
  const look = { x: 0, y: 0, tx: 0, ty: 0 }, ATLAS = { pagoda: [540, 4, 330, 483], cloud: [4, 510, 704, 256] }, stat = { cpu: 0, calls: 0 }; let art, cur = 0, clock = 0, live = calm ? 0 : 1, jaw = 0, born = 0, held = null, quads_ = 0;
  const flat = () => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadI); }, fill = () => gl.drawElements(gl.TRIANGLES, QN, gl.UNSIGNED_SHORT, 0);
  const REST = [.3, 3, 5.45, 8.42, 10.6, 13.3];
  function paint(v, intro) {
    const y = v * vh, c = cam(y); if (calm) { let i = secs.length - 1; while (i && y + vh * .5 < secs[i].T) i--; v = REST[i]; } ex = cx + look.x * 34 * u; ey = cy + look.y * 22 * u; let s = sAt(v); if (intro < 1) s = mix(s0, s, 1 - (1 - intro) ** 2.4); KW = k0 * PM[clamp(s / step, 0, M - 1) | 0];
    sunAt(v, s, c); used = null; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...COL[S.g], 1); gl.clear(gl.COLOR_BUFFER_BIT); pose(s, clock, c, live);
    const planes = [{ z: S.z, go: disc }, { z: 0, go: () => type(c, 0) }]; for (const p of PROPS) if (v > p.v[0] && v < p.v[1]) planes.push({ z: p.z * u, go: () => prop(p, (v - p.v[0]) / (p.v[1] - p.v[0])) }); planes.sort((a, b) => a.z - b.z); let z = -1e9; for (const p of planes) { slab(z, p.z); p.go(); z = p.z; } slab(z, 1e9); type(c, 1);
  }
  function disc() { if (S.r < .5) return; const p = use(pDisc), e = S.r * (1 + S.ink * 1.3) + 2; flat(); gl.uniform4f(p.uB, S.x - e, S.y - e, e * 2, e * 2); gl.uniform3fv(p.uC, COL[S.c]); fill(); }
  function prop(o, q) { const p = use(pArt), a = ATLAS[o.art], w = o.w * Math.max(fx, u * .8), h = w * a[3] / a[2], x = cx + (o.x - 720) * fx + (o.dx || 0) * fx * (q - .5) * 2 - w / 2, y = mix(vh + 10, -h - 10, q); flat(); gl.bindTexture(gl.TEXTURE_2D, art); gl.uniform4f(p.uB, x, y, w, h); gl.uniform4f(p.uA, a[0] / 1024, a[1] / 1024, a[2] / 1024, a[3] / 1024); gl.uniform1f(p.uK, clamp(.5 * a[2] / (w * dpr), .1, .5)); fill(); }
  function type(c, bar) {
    let p; for (const t of sprites) { if ((t.sec < 0) !== !!bar || !t.done) continue; const y = bar ? t.y : t.y - c; if (y > vh || y + t.h < 0) continue; if (!p) { p = use(pText); flat(); gl.bindTexture(gl.TEXTURE_2D, words); gl.uniform1f(p.uG, 1 / (2 * (95 * u) ** 2)); bar ? gl.uniform4fv(p.uW, zero) : gl.uniform4fv(p.uW, wake); gl.uniform3fv(p.uG0, COL[S.g]); gl.uniform3fv(p.uG1, COL[S.c]); }
      t.hot += (t.to - t.hot) * .2; const a = COL[tone(t.sec, S.g)], b = COL[tone(t.sec, S.c)]; if (t.hot > .01) { const h = t.hot, r = COL[S.g === 1 ? 2 : 1]; gl.uniform3f(p.uC0, mix(a[0], r[0], h), mix(a[1], r[1], h), mix(a[2], r[2], h)); } else gl.uniform3fv(p.uC0, a); gl.uniform3fv(p.uC1, b); gl.uniform4f(p.uB, Math.round((t.x + t.hot * 26 * u) * dpr) / dpr, Math.round(y * dpr) / dpr, t.w, t.h); gl.uniform4f(p.uA, t.ax / AW, t.ay / AH, t.pw / AW, t.ph / AH); gl.uniform3f(p.uO, t.out && S.i === 3 ? S.y : 1e6, 1, 1); fill(); }
  }
  const zero = F32(24);
  function stir(dt) { // letters lean with whatever swims past them
    for (let i = 0; i < 6; i++) { const j = Math.round((i * 90 + 40) / DL), w = f / (f - Z[j]), x = ex + (X[j] - ex) * w, y = ey + (Y[j] - ey) * w, near = Math.exp(-((Z[j] / (190 * u)) ** 2)), g = .017 * near, q = Math.min(1, dt * 9), lim = 15 * u; let dx = (x - was[i * 2]) / dt * g, dy = (y - was[i * 2 + 1]) / dt * g; const l = H(dx, dy); if (l > lim) { dx *= lim / l; dy *= lim / l; } if (l > 400 || calm) dx = dy = 0; wake[i * 4] = x; wake[i * 4 + 1] = y; wake[i * 4 + 2] += (dx - wake[i * 4 + 2]) * q; wake[i * 4 + 3] += (dy - wake[i * 4 + 3]) * q; was[i * 2] = x; was[i * 2 + 1] = y; }
  }

  /* ---------- running: full speed while you move, half speed while you read, nothing at all once you stop ---------- */
  let raf = 0, last = 0, touched = 0, sum = 0, seen = 0, skip = false, trial = null, settled = false; const INTRO = 3.8;
  function tick(now) {
    raf = 0; if (held) return; const idle = (now - touched) / 1000, intro = calm ? 1 : (now - born) / 1000 / INTRO, moving = Math.abs(scrollY - cur) > .3 || intro < 1; if (idle > 24 && !moving) { live = 0; return; }
    raf = requestAnimationFrame(tick); if (idle > 5 && !moving && (skip = !skip)) return;
    const real = clamp((now - last) / 1000, .001, .25), dt = Math.min(real, .05); last = now; const a = performance.now(); clock += dt; live += ((calm || idle > 20 ? 0 : 1) - live) * Math.min(1, dt * 2); if (Math.abs(scrollY - cur) > vh * 2.2) cur = scrollY - Math.sign(scrollY - cur) * vh * .45; // long jumps cut across, so the colours never strobe
    cur = calm ? scrollY : cur + (scrollY - cur) * (1 - Math.exp(-dt * 8)); if (Math.abs(scrollY - cur) < .3) cur = scrollY; look.x += (look.tx - look.x) * Math.min(1, dt * 4); look.y += (look.ty - look.y) * Math.min(1, dt * 4); jaw = (.05 + .07 * Math.sin(clock * 1.1)) * live;
    paint(cur / vh, clamp(intro)); stir(dt); if (queue.length) draw(queue.shift()); stat.cpu += (performance.now() - a - stat.cpu) * .05;
    // too slow for this device? draw fewer pixels, not fewer frames. If that does not help (a phone saving battery draws 30 a second whatever you do), put them back
    if (moving && now - born > 1500) { seen++; sum += real; if (seen > 20 && sum > .8) { const avg = sum / seen; if (trial) { if (avg > trial.avg * .88) { cap = trial.cap; settled = true; fit(); } trial = null; } else if (!settled && avg > .0205 && dpr > .8) { trial = { avg, cap }; cap = Math.max(.8, dpr * clamp(Math.sqrt(.0167 / avg), .5, .85)); fit(); } seen = sum = 0; } }
  }
  const wakeUp = () => { if (!art) return; touched = performance.now(); if (!raf && !held) { last = touched; raf = requestAnimationFrame(tick); } };
  function fit() { dpr = Math.min(devicePixelRatio || 1, cap, Math.max(1, Math.sqrt((weak ? 1.4e6 : 6e6) / (vw * vh)))); // a budget of pixels, so small screens stay sharp and huge ones stay fast
    const w = Math.round(vw * dpr), h = Math.round(vh * dpr); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; }
  const breath = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); // lets the phone scroll between jobs
  function shape() {
    vw = document.documentElement.clientWidth; vh = $('#probe').offsetHeight; fx = vw / 1440; fy = vh / 900; const lo = Math.min(fx, fy), hi = Math.max(fx, fy); u = lo ** .6 * hi ** .4; uc = Math.min(fx * 1.72, fy); tall = vw / vh < .75; slim = vw / vh < 1.1; f = 1200 * u; cx = vw / 2; cy = vh / 2; k0 = .62 * u; fit(); let O = 0; secs = [...document.querySelectorAll('section')].map(el => { const h = el.querySelector('.in').offsetHeight, s = { el, T: el.offsetTop, H: el.offsetHeight, h, O }; O += h; return s; }); route();
  }
  const build = () => { shape(); layout(); };
  const ready = i => i.decode ? i.decode().catch(() => { }) : new Promise(r => i.onload = r); wordart.src = 'assets/wordmark.webp'; sheet.src = 'assets/ink.webp';
  cur = scrollY;
  const prepared = breath().then(() => { shape(); return breath(); }).then(carve);
  Promise.all([prepared, ready(wordart), ready(sheet), document.fonts.load('100px "League Gothic"'), document.fonts.load('700 20px Montserrat')]).then(async () => {
    await compiled(); await breath(); cur = scrollY; layout(); await breath(); const tex = texture(sheet, true), until = performance.now() + 900, first = () => queue.length && Math.max(0, queue[0].sec) <= Math.max(0, secs.findIndex(q => cur < q.T + q.H)); while (queue.length && (first() || performance.now() < until)) { await breath(); draw(queue.shift()); } await breath(); art = tex; document.body.classList.add('live'); cur = scrollY; born = scrollY > vh * .3 ? -1e5 : performance.now(); wakeUp();
    let w = vw, h = vh; addEventListener('resize', () => { const nw = document.documentElement.clientWidth, nh = $('#probe').offsetHeight; if (nw === w && Math.abs(nh - h) < 2) return; const at = cur / vh; w = nw; h = nh; build(); cur = at * vh; wakeUp(); });
    for (const e of ['scroll', 'pointerdown', 'keydown', 'touchstart']) addEventListener(e, wakeUp, { passive: true }); addEventListener('pointermove', e => { look.tx = (e.clientX / vw - .5) * 2; look.ty = (e.clientY / vh - .5) * 2; wakeUp(); }, { passive: true });
    for (const t of sprites) if (t.el.tagName === 'LI') { t.el.onpointerenter = () => { sprites.find(q => q.el === t.el).to = 1; wakeUp(); }; t.el.onpointerleave = () => { sprites.find(q => q.el === t.el).to = 0; wakeUp(); }; }
    window.scene = { stat, calm, get running() { return !!raf; }, at(v, t = 1.2, intro = 1) { held = true; while (queue.length) draw(queue.shift()); scrollTo(0, v * vh); cur = v * vh; clock = t; live = 1; jaw = .06; paint(v, intro); return Math.round(sAt(v)); }, go() { held = null; wakeUp(); }, get dpr() { return dpr; }, set dpr(v) { settled = true; trial = null; cap = v; fit(); }, get words() { return sprites; }, info: () => ({ path: Math.round(M * step), points: M, vw, vh, u, uc, dpr, sprites: sprites.length }) }; window.ok = 1;
  }).catch(e => { console.error(e); document.body.classList.remove('live'); document.body.classList.add('flat'); });
})();
