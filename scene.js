/* One small canvas draws everything you see. The real text stays in the page, for screen readers, search and selection.
   Kept light on purpose: no libraries, no depth buffer, no multisampling. The dragon and every character share one sheet of
   ink drawings, one shader and one list sorted by depth, so a whole screen of life costs a handful of draw calls.
   The dragon's body is a flat ribbon that the shader turns into a round, inked tube, so its lines stay sharp at any size. */
(() => {
  'use strict';
  const { SECTIONS, L0 } = window.FLIGHT, { RECT, ACTORS } = window.CAST, $ = q => document.querySelector(q), H = Math.hypot, PI = Math.PI;
  const COL = [[13 / 255, 13 / 255, 13 / 255], [176 / 255, 18 / 255, 27 / 255], [1, 1, 1]];
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, weak = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
  const cv = $('#gl'); // sized before the graphics chip is asked for anything, so nothing has to wait for it
  { const w = document.documentElement.clientWidth, h = $('#probe').offsetHeight, d = Math.min(devicePixelRatio || 1, 2.5, Math.max(1, Math.sqrt((weak ? 1.4e6 : 6e6) / (w * h)))); cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) { document.body.classList.add('flat'); return; }
  cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload()); // phones drop the canvas when you switch apps

  /* ---------- shaders ---------- */
  const SW = 2048, SH = 1024, HP = 'precision highp float;', SUN = `uniform vec4 uSun;uniform vec2 uQ;float sun(vec2 p){vec2 d=p-uSun.xy;float r=length(d),R=uSun.z;if(uSun.w>.001){float a=atan(d.y,d.x),t=uQ.y;R*=1.+uSun.w*(.5*sin(a*3.+t)+.34*sin(a*5.-t*1.3+2.)+.22*sin(a*11.+t*1.9)+.13*sin(a*23.-t*2.3+1.)+.07*sin(a*47.+t));}return clamp((R-r)*uQ.x+.5,0.,1.);}`;
  const PLACE = 'gl_Position=vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);', INKP = 'const vec3 INK=vec3(.075),PAPER=vec3(.955,.948,.935),RED=vec3(.69,.0706,.106);float K(float v,float k){return clamp((v-.5)/(2.*k)+.5,0.,1.);}';
  // all sent off at once, so the graphics driver can compile them while the fonts are still loading
  const programs = [], prog = (vs, fs, at) => { const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, HP + fs]].map(([t, c]) => { const h = gl.createShader(t); gl.shaderSource(h, c); gl.compileShader(h); gl.attachShader(p, h); return h; }), o = { p, parts, u: {}, n: at.length }; at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); programs.push(o); return o; };
  const compiled = async () => { const e = gl.getExtension('KHR_parallel_shader_compile'); if (e) for (let i = 0; i < 300 && !programs.every(o => gl.getProgramParameter(o.p, e.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 12)); for (const o of programs) { if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error(o.parts.map(h => gl.getShaderInfoLog(h)).join() + gl.getProgramInfoLog(o.p)); for (let i = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(o.p, i).name; o.u[n.replace('[0]', '')] = gl.getUniformLocation(o.p, n); } } };
  const pDisc = prog(`attribute vec2 a;uniform vec4 uB;uniform vec2 uR;varying vec2 v;void main(){vec2 p=uB.xy+a*uB.zw;v=p;${PLACE}}`, SUN + 'uniform vec3 uC;varying vec2 v;void main(){float m=sun(v);gl_FragColor=vec4(uC*m,m);}', ['a']);
  // lettering: red channel = letter, green = the gap cut round it, blue = its outline. Letters lean as the dragon passes
  const pText = prog(`attribute vec2 a;uniform vec4 uB,uA,uW[6];uniform vec2 uR;uniform float uG;varying vec2 v,w;void main(){v=uA.xy+a*uA.zw;vec2 p=uB.xy+a*uB.zw,o=vec2(0.);for(int i=0;i<6;i++){vec2 r=p-uW[i].xy;o+=uW[i].zw*exp(-dot(r,r)*uG);}p+=o;w=p;${PLACE}}`,
    SUN + 'uniform sampler2D uT;uniform vec3 uC0,uC1,uG0,uG1;uniform vec4 uO;varying vec2 v,w;void main(){vec3 t=texture2D(uT,v).rgb;float m=sun(w),f=mix(t.b,t.r,smoothstep(uO.x+1.,uO.x-1.,w.y)),h=max(t.g*uO.z,f);gl_FragColor=vec4(mix(uC0,uC1,m)*f+mix(uG0,uG1,m)*(h-f*h),f+h-f*h)*uO.y;}', ['a']);
  // the dragon's body, and with V below -1.5 any drawing from the sheet
  const pInk = prog(`attribute vec4 a,b;attribute vec2 c;uniform vec2 uR;varying vec4 v,w;varying vec2 s;void main(){v=vec4(a.z,b.xyz);w=vec4(c,b.w,a.w);s=b.w<-1.5?vec2(a.z,b.x):vec2(0.);vec2 p=a.xy;${PLACE}}`,
    INKP + `varying vec4 v,w;varying vec2 s;uniform sampler2D uT;uniform vec3 uF;uniform vec4 uS;const float PI=3.14159265;
    float line(float d,float t,float a){return(1.-smoothstep(t*.5-a,t*.5+a,d))*min(1.,t/(a*1.8));}
    void main(){vec3 t3=texture2D(uT,s).rgb;float V=w.z,z=w.w;
    if(V<-1.5){if(z<uS.x||z>=uS.y)discard;float k=w.y,e=step(1.5,w.x),q=K(t3.r,k),al=max(K(t3.g,k),q*e)*v.w;if(al<=.004)discard;gl_FragColor=vec4(mix(mix(mix(INK,PAPER,q),mix(RED,PAPER,w.x-2.*e),K(t3.b,k)),uF,v.z)*al,al);return;}
    float x=clamp(v.x,-1.,1.),d=v.y,R=max(v.z,.01),px=w.y,e=V<0.?R-abs(v.x):(1.-abs(v.x))*R,al=clamp(e*px+.5,0.,1.);if(al<=0.)discard;
    float aa=.75/px,c=sqrt(max(0.,1.-x*x)),ink,lod=smoothstep(.09,.24,px*(V<0.?1.:inversesqrt(1.+w.x*w.x*.8)));
    if(V<0.)ink=line(abs(v.x),2.8,aa)*step(d,.55)*step(.1,d)*lod;
    else{z+=R*uS.z*c*inversesqrt(1.+w.x*w.x);d-=R*c*w.x;float arc=abs(mod(asin(x)-v.w+PI,2.*PI)-PI)*R,ab=V*R,s=aa/max(c,.3);
      if(arc<ab){float u=arc/26.,j=floor(u),t=(u-j)*2.-1.,tt=sqrt(max(.04,1.-t*t)),q=-d/29.-.5*mod(j,2.)+.825*tt;q-=floor(q+.5);float g=.825*t/tt/13.;ink=line(abs(q)/sqrt(1./841.+g*g),3.7,s);}
      else{float m=(arc-ab)/max(PI*R-ab,1.),q=d/25.+.34*sin(m*3.1);ink=line(abs(fract(q)-.5)*25.,3.9,s);}
      ink=max(ink,line(abs(arc-ab),4.8,s))*lod;}
    if(z<uS.x||z>=uS.y)discard;float o=max(V<0.?3.9:5.8,1.2/px);ink=max(ink,1.-smoothstep(o-aa,o+aa,e));
    gl_FragColor=vec4(mix(mix(PAPER,INK,ink),uF,clamp(-z/uS.w-.2,0.,1.)*.5)*al,al);}`, ['a', 'b', 'c']);
  // the drawn head, given depth so it can turn. The jaw, mane and beard move
  const pHead = prog(`attribute vec4 a;uniform vec2 uR,uH;uniform vec3 uO,uX,uU,uL,uM;uniform vec4 uE;varying vec3 v;varying float y;void main(){vec2 q=a.xy;
    float j=uM.x*smoothstep(330.,385.,q.x)*smoothstep(-10.,20.,q.y-250.+(q.x-350.)*.1);vec2 h=q-vec2(350.,250.);q+=vec2(h.x*(cos(j)-1.)-h.y*sin(j),h.x*sin(j)+h.y*(cos(j)-1.));
    q.y+=sin(uM.y*2.3+a.x*.03)*uM.z*7.*smoothstep(170.,40.,a.x);q.x+=sin(uM.y*2.7+a.y*.03)*uM.z*9.*smoothstep(300.,400.,a.y)*smoothstep(340.,380.,a.x);
    vec3 g=uO+uX*(q.x-190.)-uU*(q.y-232.)+uL*(uE.w>0.?a.z+a.w:-a.z);vec2 p=uE.xy+(g.xy-uE.xy)*uE.z/(uE.z-g.z);v=vec3((uH+a.xy)/vec2(${SW}.,${SH}.),g.z);y=a.y;${PLACE}}`,
    INKP + 'uniform sampler2D uT;uniform vec4 uS;uniform vec3 uF,uK;varying vec3 v;varying float y;void main(){if(v.z<uS.x||v.z>=uS.y||(uK.y<0.&&y<141.))discard;vec2 t=texture2D(uT,v.xy).rg;float l=K(t.r,uK.x),r=max(K(t.g,uK.x),l*uK.z);gl_FragColor=vec4(mix(mix(INK,PAPER,l),uF,clamp(-v.z/uS.w-.2,0.,1.)*.5)*r,r);}', ['a']);
  // a sea of overlapping scales, worked out per pixel: the same pattern as the dragon's skin
  const pSea = prog(`attribute vec2 a;uniform vec4 uB;uniform vec2 uR;varying vec2 v,g;void main(){vec2 p=uB.xy+a*uB.zw;v=a*uB.zw;g=p;${PLACE}}`,
    SUN + 'varying vec2 v,g;uniform vec3 uC0,uC1,uL0,uL1;uniform vec4 uP,uD;void main(){float M=sun(g),R=uP.x,h=R*.5,A=0.,m=R*.16;vec3 C=vec3(0.),B=mix(uC0,uC1,M),L=mix(uL0,uL1,M);for(int i=0;i<5;i++){float j=floor((v.y+m)/h)-float(i);if(j<0.||A>.99)break;float y=R+j*h+sin(uP.z*1.1+j*1.9)*m,x=mod(v.x+uD.x*(1.+j*.3)+sin(uP.z*.5+j*2.3)*R*.3+mod(j,2.)*R,2.*R)-R,d=length(vec2(x,v.y-y)),q=R-d,a=clamp(q*uP.w+.5,0.,1.);if(a>0.){float w=uP.y,l=min(min(abs(q-w*.5),abs(q-R*.3)),min(abs(q-R*.56),abs(q-R*.8)));C+=(1.-A)*a*mix(B,L,(1.-smoothstep(w*.5-.5/uP.w,w*.5+.5/uP.w,l))*uD.y);A+=(1.-A)*a;}}gl_FragColor=vec4(C,A)*uD.z*smoothstep(0.,uD.w*.45,uD.w-v.y);}', ['a']);
  // photographs as three-colour prints that turn back into the real picture when you point at them
  const pShot = prog(`attribute vec2 a;uniform vec4 uA;uniform vec2 uR,uP[4];varying vec2 v,w;void main(){v=uA.xy+a*uA.zw;w=a;vec2 p=mix(mix(uP[0],uP[1],a.x),mix(uP[2],uP[3],a.x),a.y);${PLACE}}`,
    INKP + 'uniform sampler2D uT;uniform vec2 uH;varying vec2 v,w;void main(){vec3 c=texture2D(uT,v).rgb;float l=dot(c,vec3(.3,.59,.11));vec2 g=mat2(.707,-.707,.707,.707)*(w*vec2(uH.y,uH.y*.667));float d=(sin(g.x*3.1416)*sin(g.y*3.1416))*.13;vec3 p=mix(INK,RED,smoothstep(-.02,.02,l+d-.3));p=mix(p,PAPER,smoothstep(-.02,.02,l+d-.56));gl_FragColor=vec4(mix(p,c,uH.x),1.);}', ['a']);
  let used = null; const use = p => { if (used !== p) { used = p; calls++; gl.useProgram(p.p); for (let i = 0; i < 3; i++) i < p.n ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i); gl.uniform2f(p.u.uR, vw, vh); if (p.u.uSun) { gl.uniform4f(p.u.uSun, S.x, S.y, S.r, S.ink); gl.uniform2f(p.u.uQ, dpr, clock * .7); } } return p.u; };

  /* ---------- buffers, made once and reused every frame ---------- */
  const NR = weak ? 120 : 176, DL = L0 / NR, NF = 58, NB = 5, ND = NR + NF + NB, NS = 1000, NI = ND + NS, VF = 10, NV = (NR + 1) * 2 + NF * 12 + NB * 12 + 9000, vert = new Float32Array(NV * VF), idx = new Uint16Array((NR + NF * 5 + NB * 5) * 6 + 4500 * 6);
  const vb = gl.createBuffer(), ib = gl.createBuffer(), quad = gl.createBuffer(), quadI = gl.createBuffer(), hv = gl.createBuffer(), hi = [gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, vert.byteLength, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx.byteLength, gl.DYNAMIC_DRAW);
  const grid = (nx, ny, put, flip) => { const a = [], t = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) a.push(...put(i / nx, j / ny)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = (flip ? nx - 1 - i : i) * (ny + 1) + j; t.push(q, q + 1, q + ny + 1, q + 1, q + ny + 2, q + ny + 1); } return [new Float32Array(a), new Uint16Array(t)]; };
  const QN = 24 * 6 * 6; { const [a, t] = grid(24, 6, (x, y) => [x, y]); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const texture = (src, mip, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); src ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };

  /* ---------- page layout: a tall poster and a camera that pauses on each screen ---------- */
  let vw = 1, vh = 1, dpr = 1, tall = false, slim = false, fx, fy, u, uc, uk, f, cx, cy, k0, cap = 2.5, secs = [], suns = [];
  const cam = y => { if (y <= 0) return 0; let i = secs.length - 1; while (i && y < secs[i].T) i--; const s = secs[i], n = s.T - y, st = vh - s.h; return s.O - (n >= st ? n : Math.min(st, s.T + s.H - s.h - y)); };

  /* ---------- the line through space ---------- */
  const STEP = 9; let M = 0, step = 9, PX, PY, PZ, UX, UY, UZ, FX, FY, FZ, HX, HY, HZ, PM, PA, sv, s0, vmax;
  function route() {
    const pts = [], o = []; SECTIONS.forEach((q, i) => q.points.forEach(p => { const e = { ...(p[3] || {}) }; if (e.b) { const z = secs[i].h / vh - 1; if (e.v !== undefined) e.v += z; if (e.at !== undefined) e.at += z; } if (e.v !== undefined) e.v += secs[i].T / vh; if (e.at !== undefined) e.at += secs[i].O / vh; pts.push(p); o.push(e); }));
    const n = pts.length, keys = []; o.forEach((q, i) => q.v !== undefined && keys.push(i)); vmax = o[keys[keys.length - 1]].v;
    let t = o.map((q, i) => { let a = keys[0], b = a; for (const j of keys) { if (j <= i) a = j; if (j >= i) { b = j; break; } } return i <= keys[0] ? 0 : a === b ? o[a].v : mix(o[a].v, o[b].v, (i - a) / (b - a)); }), D, at, len;
    const SUB = 14, bell = Array.from({ length: 33 }, (_, i) => Math.exp(-((i - 16) ** 2) / 72)), bells = bell.reduce((a, b) => a + b);
    for (let pass = 0; pass < 3; pass++) {
      const P = pts.map((p, i) => { const q = o[i]; p = tall && q.N || slim && q.S || p; const gx = q.w ? uk : q.c === 2 ? Math.min(uc, fx * 1.2) : q.c ? uc : fx * (tall ? .88 : 1), gy = q.w ? uk : q.c ? uc : fy, z = p[2] * (q.w ? uk : u), w = q.w ? 1 : (f - z) / f; return [cx + (p[0] - 720) * gx * w, (q.at === undefined ? cam(t[i] * vh) : q.at * vh) + cy + (p[1] - 450) * gy * w, z]; });
      P.unshift(P[0].map((v, j) => 2 * v - P[1][j])); P.push(P[n].map((v, j) => 2 * v - P[n - 1][j]));
      D = []; const T = (a, b) => Math.max(1e-3, Math.sqrt(H(a[0] - b[0], a[1] - b[1], a[2] - b[2])));
      for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], d = P[i + 2], p = T(a, b), q = T(b, c), r = T(c, d), m = [], e = []; for (let j = 0; j < 3; j++) { m[j] = c[j] - b[j] + q * ((b[j] - a[j]) / p - (c[j] - a[j]) / (p + q)); e[j] = c[j] - b[j] + q * ((d[j] - c[j]) / r - (d[j] - b[j]) / (q + r)); } for (let h = 0; h < SUB; h++) { const x = h / SUB, x2 = x * x, x3 = x2 * x, g = j => (2 * (b[j] - c[j]) + m[j] + e[j]) * x3 + (3 * (c[j] - b[j]) - 2 * m[j] - e[j]) * x2 + m[j] * x + b[j]; D.push([g(0), g(1), g(2)]); } }
      D.push(P[n]); len = new Float64Array(D.length); for (let i = 1; i < D.length; i++) len[i] = len[i - 1] + H(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1], D[i][2] - D[i - 1][2]); at = i => len[i * SUB];
      // timing: smooth between the fixed points, never backwards
      const kx = keys.map(i => o[i].v), ky = keys.map(at), m = keys.length, dl = [], tg = []; for (let i = 0; i < m - 1; i++) dl[i] = (ky[i + 1] - ky[i]) / (kx[i + 1] - kx[i]); tg[0] = dl[0]; tg[m - 1] = 0; for (let i = 1; i < m - 1; i++) { const a = dl[i - 1], b = dl[i]; tg[i] = 2 * a * b / (a + b); }
      const N = Math.round(vmax * 100) + 1, raw = new Float64Array(N); let j = 0; for (let i = 0; i < N; i++) { const v = i / 100; while (j < m - 2 && v > kx[j + 1]) j++; const h = kx[j + 1] - kx[j], x = clamp((v - kx[j]) / h), x2 = x * x, x3 = x2 * x; raw[i] = (2 * x3 - 3 * x2 + 1) * ky[j] + (x3 - 2 * x2 + x) * h * tg[j] + (3 * x2 - 2 * x3) * ky[j + 1] + (x3 - x2) * h * tg[j + 1]; }
      sv = new Float32Array(N); for (let i = 0; i < N; i++) { let a = 0; for (let q = 0; q < 33; q++) { const k = i + q - 16; a += bell[q] * raw[k < 0 ? 0 : k >= N ? N - 1 : k]; } sv[i] = a / bells; }
      t = pts.map((p, i) => { if (i <= keys[0]) return 0; const x = at(i); let a = 0, b = N - 1; while (b - a > 1) { const c = a + b >> 1; sv[c] < x ? a = c : b = c; } return (a + clamp((x - sv[a]) / Math.max(1e-6, sv[b] - sv[a]))) / 100; });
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

  /* ---------- lettering: every line of page text is drawn once into its screen's own picture. Near screens are kept, far ones are let go ---------- */
  const wordart = new Image(), sheet = new Image(), shots = new Image(), P1 = new Path2D('M0 0H.5V.118H0ZM0 .228H.5V.342H0ZM.02 .5H.205L.52 1H.33L.02 .57Z'), P2 = new Path2D('M.04 .059H.16C.32 .059 .385 .15 .385 .285C.385 .43 .31 .535 .15 .535H.02');
  const pen = document.createElement('canvas'), pg = pen.getContext('2d', { willReadFrequently: true }); let pages = [], words = [], queue = [];
  function measure() {
    pages.forEach(p => p.tex && gl.deleteTexture(p.tex)); queue = []; const boxes = new Map(), box = e => { if (!boxes.has(e)) boxes.set(e, e.getBoundingClientRect()); return boxes.get(e); };
    words = [...document.querySelectorAll('.t')].map(el => { const home = el.closest('.in'), r = el.getBoundingClientRect(), b = home ? box(home) : { left: 0, top: 0 }, cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), mark = el.dataset.img, rs = el.querySelector('.rs'), pad = Math.ceil(mark ? r.height * .1 : fs * .1 + 3), sec = home ? secs.findIndex(s => s.el.contains(el)) : -1; return { el, id: el.dataset.id, sec, mark, rs: rs ? rs.getBoundingClientRect().width : -1, out: el.dataset.out !== undefined, digits: el.dataset.digits !== undefined, txt: el.dataset.text || el.textContent, fs, font: [cs.fontWeight, cs.fontFamily], lead: parseFloat(cs.lineHeight), top: parseFloat(cs.paddingTop), rw: r.width, rh: r.height, pad, x: r.left - b.left - pad, y: r.top - b.top - pad + (sec < 0 ? 0 : secs[sec].O), hue: el.dataset.hue, on: el.dataset.on === undefined ? undefined : +el.dataset.on, ans: el.closest('.ans') ? [...document.querySelectorAll('.ans')].indexOf(el.closest('.ans')) : undefined, free: null, scale: 1, hot: 0, to: 0, show: 1, dy: 0, dx: 0, done: false }; });
    pages = Array.from({ length: secs.length + 1 }, (_, i) => ({ i, list: words.filter(t => t.sec === i - 1), tex: null }));
  }
  function open(p) { // lay one screen's lines out on a picture of their own
    if (p.tex || !p.list.length) return; const q = dpr, max = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)); for (const t of p.list) { t.done = false; if (t.digits) { pg.font = `${t.font[0]} ${t.fs * q}px ${t.font[1]}`; t.cell = Math.ceil(Math.max(...'0123456789'.split('').map(c => pg.measureText(c).width)) + t.fs * .16 * q); t.pw = t.cell * 10; } else t.pw = Math.ceil((t.rw + t.pad * 2) * q); t.pw = Math.min(max, t.pw); t.ph = Math.ceil((t.rh + t.pad * 2) * q); }
    const W = Math.max(...p.list.map(t => t.pw)) > 2044 ? max : 2048; let x = 0, y = 0, row = 0; for (const t of [...p.list].sort((a, b) => b.ph - a.ph)) { if (x + t.pw > W) { x = 0; y += row + 2; row = 0; } t.ax = x; t.ay = y; x += t.pw + 2; row = Math.max(row, t.ph); t.w = t.pw / q; t.h = t.ph / q; } p.W = W; p.H = Math.min(max, y + row); p.tex = texture(null, false, p.W, p.H); for (const t of p.list) { t.page = p; queue.push(t); }
  }
  function tend(v) { // which screens to keep ready
    for (const p of pages) { if (!p.i) { open(p); continue; } const s = secs[p.i - 1], a = v * vh - s.T, near = a > -2.6 * vh && a < s.H + 1.2 * vh, far = a < -5 * vh || a > s.H + 3.5 * vh; if (near) open(p); else if (far && p.tex) { gl.deleteTexture(p.tex); p.tex = null; queue = queue.filter(t => t.page !== p); for (const t of p.list) t.done = false; } }
  }
  function draw(t) {
    const q = dpr, g = pg, pad = t.pad, fs = t.fs; pen.width = t.pw; pen.height = t.ph; g.fillStyle = '#000'; g.fillRect(0, 0, t.pw, t.ph); g.globalCompositeOperation = 'lighter';
    if (t.mark) {
      const W = Math.ceil(t.rw * q), Hh = Math.ceil(t.rh * q), side = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }, [full, a] = side(W, Hh), z = 1 / 3, [small, b] = side(Math.ceil(t.pw * z), Math.ceil(t.ph * z)), dye = (c, col) => { c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, W, Hh); }, w = t.rh * .052 * q * z;
      a.imageSmoothingQuality = q > 1.5 ? 'medium' : 'high'; a.drawImage(wordart, 0, 0, W, Hh); dye(a, '#0f0'); for (let i = 0; i < 20; i++) { const h = i / 20 * 6.2832, r = i % 2 ? w : w * .92; b.drawImage(full, pad * q * z + Math.cos(h) * r, pad * q * z + Math.sin(h) * r, W * z, Hh * z); if (i % 4 === 0) b.drawImage(full, pad * q * z + Math.cos(h) * r * .5, pad * q * z + Math.sin(h) * r * .5, W * z, Hh * z); }
      for (let i = 0; i < 3; i++) g.drawImage(small, 0, 0, t.pw, t.ph); dye(a, '#f00'); g.drawImage(full, pad * q, pad * q);
    } else {
      g.font = `${t.font[0]} ${fs * q}px ${t.font[1]}`; g.lineJoin = 'round'; const m = g.measureText('2'), up = m.fontBoundingBoxAscent, base = (pad + t.top) * q + (t.lead * q - up - m.fontBoundingBoxDescent) / 2 + up, x = pad * q + Math.max(0, t.rs) * q, capH = m.actualBoundingBoxAscent, gap = fs * (fs > 40 ? .15 : .34) * q;
      const each = fn => { if (t.digits) for (let i = 0; i < 10; i++) { const c = String(i); fn(c, t.cell * (i + .5) - g.measureText(c).width / 2); } else fn(t.txt, x); };
      const ink = (col, w) => { g.fillStyle = g.strokeStyle = col; each((s, x) => { if (w) { g.lineWidth = w; g.strokeText(s, x, base); } g.fillText(s, x, base); }); if (t.rs >= 0) { g.save(); g.translate(pad * q, base - capH); g.scale(capH, capH); g.lineWidth = .155 + (w || 0) / capH; g.stroke(P2); if (w) { g.lineWidth = w / capH; g.stroke(P1); } g.fill(P1); g.restore(); } };
      ink('#0f0', gap); ink('#f00', 0); if (t.out) { g.strokeStyle = '#00f'; g.lineWidth = 2.4 * q; g.strokeText(t.txt, x, base); } t.base = base / q - pad; }
    gl.bindTexture(gl.TEXTURE_2D, t.page.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, t.ax, t.ay, gl.RGB, gl.UNSIGNED_BYTE, pen); t.done = true;
  }
  const tone = (t, g) => g === 2 ? (t.hue === 'red' ? 1 : 0) : 2;

  /* ---------- head: a flat drawing laid over a skull, a snout and a jaw. Horns, whiskers and beard stay flat ---------- */
  function carve() {
    const dome = (x, y, cx, cy, rx, ry, h) => h * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)), put = (x, y) => { x *= 520; y *= 420; const z = Math.max(dome(x, y, 225, 222, 185, 92, 80), dome(x, y, 385, 196, 135, 52, 46), dome(x, y, 400, 290, 78, 62, 36)), up = Math.max(0, 150 - y); return [x, y, z, up ? up * .24 * clamp((x - 180 - (y - 13) * .71) / 20, -1, 1) : 0]; };
    const [v, i] = grid(26, 22, put), [, r] = grid(26, 22, put, 1); HN = i.length; gl.bindBuffer(gl.ARRAY_BUFFER, hv); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);[i, r].forEach((t, n) => { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, hi[n]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, t, gl.STATIC_DRAW); });
  }
  let HN = 0;

  /* ---------- the dragon, every frame ---------- */
  let camY = 0; const F32 = n => new Float32Array(n), X = F32(NR + 1), Y = F32(NR + 1), Z = F32(NR + 1), vx = F32(NR + 1), vy = F32(NR + 1), vz = F32(NR + 1), rad = F32(NR + 1), brd = F32(NR + 1), key = F32(NI), ordD = new Uint16Array(ND), ordS = new Uint16Array(NS), ord = new Uint16Array(NI), first = new Uint16Array(NI), quads = new Uint8Array(NI), cum = new Uint16Array(NI + 1), wake = F32(24), was = F32(12); for (let i = 0; i < ND; i++) ordD[i] = i;
  for (let j = 0; j <= NR; j++) { const d = j * DL, r = j / NR, q = .24 + .36 * ss(60, 420, d) + .16 * ss(500, 900, d) + .1 * ss(1100, 1500, d); rad[j] = .5 * mix(113, 104 + 50 * ss(120, 900, d), ss(0, 320, d)) * (.08 + .92 * ss(0, .42, 1 - r)); brd[j] = Math.acos(1 - 2 * q); }
  const hd = { x: 0, y: 0, z: 0, F: [1, 0, 0], U: [0, -1, 0], L: [0, 0, 1], k: 1, px: 1, side: 1, dir: 0 }; let ex, ey, nv = 0, ni = 0, ns = 0, headKey = 0, KW = 1, calls = 0;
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
      let rho = Math.atan2(ux * sx + uy * sy + uz * sz, ux * nx + uy * ny + uz * nz); if (j) { while (rho - last > PI) rho -= 2 * PI; while (last - rho > PI) rho += 2 * PI; } last = rho;
      const w = f / (f - Z[j]), px = k * w, R = rad[j], e = 1 + mg / (R * px), r = R * k * e, w1 = f / (f - Math.min(f * .95, Z[j] + sz * r)), w2 = f / (f - Math.min(f * .95, Z[j] - sz * r)), d = j * DL; vtx(ex + (X[j] + sx * r - ex) * w1, ey + (Y[j] + sy * r - ey) * w1, Z[j], e, d, R, rho, brd[j], tan, px); vtx(ex + (X[j] - sx * r - ex) * w2, ey + (Y[j] - sy * r - ey) * w2, Z[j], -e, d, R, rho, brd[j], tan, px);
      if (!j) { hd.x = X[0]; hd.y = Y[0]; hd.z = Z[0]; px0 = px; }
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
    { const j = NR; let x = X[j - 1] - X[j], y = Y[j - 1] - Y[j], z = Z[j - 1] - Z[j], l = H(x, y, z) || 1; x /= l; y /= l; z /= l; const ux = vx[j], uy = vy[j], uz = vz[j]; for (let i = 0; i < NB; i++, it++) { const a = [-.66, .62, -.34, .3, 0][i], L = [104, 96, 142, 130, 176][i]; first[it] = nv; quads[it] = 5; key[it] = Z[j] - (60 - i) * k; let ox = X[j] + x * 10 * k, oy = Y[j] + y * 10 * k, oz = Z[j] + z * 10 * k; for (let b = 0; b < 6; b++) { const v = b / 5, r = a * (.75 + .5 * v) + Math.sin(t * 2.1 + i * .7 - v * 1.6) * .16 * v * live, c1 = Math.cos(r), s1 = Math.sin(r), dx = -x * c1 + ux * s1, dy = -y * c1 + uy * s1, dz = -z * c1 + uz * s1; if (b) { ox += dx * L / 5 * k; oy += dy * L / 5 * k; oz += dz * L / 5 * k; } blade(it, ox, oy, oz, x * s1 + ux * c1, y * s1 + uy * c1, z * s1 + uz * c1, v * .9, 16 * Math.sin(PI * Math.min(1, .16 + .84 * v)) ** .8 + .3, k); } } }
    ns = 0; reach = 0; seas.length = prints.length = 0;
  }

  /* ---------- the cast: characters are stamped from the sheet into the same list as the dragon ---------- */
  const PT = { paper: [RECT.ridge[0] + 40, RECT.ridge[1] + 226], ink: [RECT.cape[0] + RECT.cape[2] / 2, RECT.cape[1] + 20], red: [RECT.seal0[0] + 12, RECT.seal0[1] + RECT.seal0[3] / 2] }, seas = [], prints = [], out = [0, 0, 0, 0], o6 = [0, 0, 0, 0, 0, 0];
  const BINS = 1024, bins = new Uint16Array(BINS + 2); let reach = 0; const pen2 = { fade: 0, alpha: 1, rim: 0, acc: 0 }, room = n => ns < NS && nv + n < NV, item = (z, n, at) => { const i = ND + ns; ordS[ns++] = i; key[i] = z; first[i] = at; quads[i] = n; };
  const G = { // what an actor can use. Distances are in screen pixels, sizes in drawing units times k
    q: 0, t: 0, dt: 0, oy: 0, u: 1, w: 1, h: 1, tall: false, hand: { x: -1e4, y: -1e4, vx: 0, vy: 0, on: 0 }, clamp, mix, ss, sin: Math.sin, pen: pen2, ring: { x: 0, y: 0, z: 0, r: 0, a: 0 }, state: {},
    X: x => cx + (x - 720) * fx * (tall ? .88 : 1), Y: y => G.oy + cy + (y - 450) * fy, C: x => cx + (x - 720) * uc, D: y => G.oy + cy + (y - 450) * uc, K: x => cx + (x - 720) * uk,
    style(fade = 0, alpha = 1, rim = 0, acc = 0) { pen2.fade = fade; pen2.alpha = alpha; pen2.rim = rim; pen2.acc = acc; return G; },
    put(name, x, y, z, k, rot = 0, flip = 1, ax = .5, ay = .5) { const r = RECT[name], q = k / r[8], l = (r[4] - r[6] * ax) * q, t = (r[5] - r[7] * ay) * q, w = r[2] * q, h = r[3] * q, m = Math.max(Math.abs(l), Math.abs(l + w), Math.abs(t), Math.abs(t + h)) * 1.42; if (x < -m || x > vw + m || y < -m || y > vh + m || pen2.alpha <= .004 || !room(4)) return; const c = Math.cos(rot), s = Math.sin(rot), sh = clamp(.5 / (q * dpr), .1, .5), code = pen2.acc + (pen2.rim ? 2 : 0), at = nv; for (let i = 0; i < 4; i++) { const px = (i & 1 ? l + w : l) * flip, py = i & 2 ? t + h : t; vtx(x + px * c - py * s, y + px * s + py * c, z, (r[0] + (i & 1 ? r[2] : 0)) / SW, (r[1] + (i & 2 ? r[3] : 0)) / SH, pen2.fade, pen2.alpha, -2, code, sh); } item(z, 1, at); },
    // part of a drawing in a plain box, from height share v0 to v1, fading from one strength to another
    part(name, x, y, w, h, v0, v1, a0, a1, z) { if (!room(4) || x > vw || x + w < 0 || y > vh || y + h < 0) return; const r = RECT[name], at = nv, sh = clamp(.5 * r[2] / (w * dpr), .1, .5); for (let i = 0; i < 4; i++) vtx(x + (i & 1 ? w : 0), y + (i & 2 ? h : 0), z, (r[0] + (i & 1 ? r[2] : 0)) / SW, (r[1] + r[3] * (i & 2 ? v1 : v0)) / SH, pen2.fade, pen2.alpha * (i & 2 ? a1 : a0), -2, pen2.acc, sh); item(z, 1, at); },
    // a drawing bent along a curve: fn(i, out) gives the middle of slice i of n, left to right
    bend(name, n, fn, z, k, flipV = 1) { if (!room(n * 2 + 2)) return; const r = RECT[name], q = k / r[8], hh = r[3] * q / 2 * flipV, sh = clamp(.5 / (q * dpr), .1, .5), code = pen2.acc + (pen2.rim ? 2 : 0), at = nv; let ax, ay, bx, by; fn(0, out); ax = out[0]; ay = out[1]; for (let i = 0; i <= n; i++) { fn(Math.min(n, i + 1), out); bx = out[0]; by = out[1]; fn(i, out); const mx = out[0], my = out[1]; let dx = bx - ax, dy = by - ay; const l = H(dx, dy) || 1; dx /= l; dy /= l; const uu = (r[0] + r[2] * i / n) / SW; vtx(mx + dy * hh, my - dx * hh, z, uu, r[1] / SH, pen2.fade, pen2.alpha, -2, code, sh); vtx(mx - dy * hh, my + dx * hh, z, uu, (r[1] + r[3]) / SH, pen2.fade, pen2.alpha, -2, code, sh); ax = mx; ay = my; } item(z, n, at); },
    // flat colour: a cloth, a board, a rope. fn(i, out) gives the left and right edge of slice i of n
    cloth(col, n, fn, z) { if (!room(n * 2 + 2)) return; const p = PT[col], at = nv; for (let i = 0; i <= n; i++) { fn(i, out); vtx(out[0], out[1], z, p[0] / SW, p[1] / SH, pen2.fade, pen2.alpha, -2, 0, .5); vtx(out[2], out[3], z, p[0] / SW, p[1] / SH, pen2.fade, pen2.alpha, -2, 0, .5); } item(z, n, at); },
    // a strip of a drawing laid on a surface in space: fn(i, o) gives the upper and lower edge of slice i, left to right. Surfaces turned away are left out
    strip3(name, n, fn, bias = 0, u0 = 0, u1 = 1, v0 = 0, v1 = 1) {
      if (!room(n * 2 + 2)) return; const solid = PT[name], r = RECT[name], at = nv; let zl = 1e9, zh = -1e9, area = 0, zs = 0, ax = 0, ay = 0, bx = 0, by = 0, fx0 = 0, fy0 = 0, lo = 1e9, hi = -1e9, le = 1e9, ri = -1e9;
      for (let i = 0; i <= n; i++) { fn(i, o6); const za = Math.min(o6[2], f * .93), zb = Math.min(o6[5], f * .93), wa = f / (f - za), wb = f / (f - zb), x0 = ex + (o6[0] - ex) * wa, y0 = ey + (o6[1] - ey) * wa, x1 = ex + (o6[3] - ex) * wb, y1 = ey + (o6[4] - ey) * wb, uu = solid ? solid[0] / SW : (r[0] + .7 + (r[2] - 1.4) * (u0 + (u1 - u0) * i / n)) / SW; if (i) area += (ax * y0 - x0 * ay) + (x0 * y1 - x1 * y0) + (x1 * by - bx * y1) + (bx * ay - ax * by); else { fx0 = x0; fy0 = y0; } ax = x0; ay = y0; bx = x1; by = y1; zs += za + zb; zl = Math.min(zl, za, zb); zh = Math.max(zh, za, zb); lo = Math.min(lo, y0, y1); hi = Math.max(hi, y0, y1); le = Math.min(le, x0, x1); ri = Math.max(ri, x0, x1); vtx(x0, y0, za, uu, solid ? solid[1] / SH : (r[1] + .7 + (r[3] - 1.4) * v0) / SH, pen2.fade, pen2.alpha, -2, pen2.acc, .5); vtx(x1, y1, zb, uu, solid ? solid[1] / SH : (r[1] + .7 + (r[3] - 1.4) * v1) / SH, pen2.fade, pen2.alpha, -2, pen2.acc, .5); }
      if (area <= 0 || hi < 0 || lo > vh || ri < 0 || le > vw) { nv = at; return; } if (!solid) { const sh = clamp(.5 * r[2] * (u1 - u0) / Math.max(1, H(ax - fx0, ay - fy0)) / dpr, .1, .5); for (let i = at; i < nv; i++) vert[i * VF + 9] = sh; } { const m = zs / (2 * n + 2) + bias; reach = Math.max(reach, zh - m, m - zl); item(m, n, at); }
    },
    // an inked edge along a line in space, w pixels wide
    edge3(n, fn, w, bias = 0, name = 'tLine') { let zs = 0; for (let i = 0; i <= n; i++) { fn(i, o6); zs += o6[2]; } G.bend(name, n, (i, o) => { fn(i, o6); const s = f / (f - Math.min(o6[2], f * .93)); o[0] = ex + (o6[0] - ex) * s; o[1] = ey + (o6[1] - ey) * s; }, zs / (n + 1) + bias, w / 14); },
    spot(x, y, z) { const s = f / (f - Math.min(z, f * .93)); out[0] = ex + (x - ex) * s; out[1] = ey + (y - ey) * s; out[2] = s; return out; },
    rope(col, x0, y0, x1, y1, w, z, sag = 0) { const n = sag ? 8 : 1; let dx = y0 - y1, dy = x1 - x0; const l = H(dx, dy) || 1; dx *= w / 2 / l; dy *= w / 2 / l; G.cloth(col, n, (i, o) => { const t = i / n, s = sag * 4 * t * (1 - t), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + s; o[0] = x - dx; o[1] = y - dy; o[2] = x + dx; o[3] = y + dy; }, z); },
    box(col, x, y, w, h, z) { G.cloth(col, 1, (i, o) => { o[0] = x; o[1] = y + h * i; o[2] = x + w; o[3] = y + h * i; }, z); },
    sea(y, R, z, o = {}) { seas.push({ y, R, z, end: o.last ? vh * 1.1 : G.oy + G.sh, d: o.drift || 0, a: o.ink === undefined ? 1 : o.ink, al: o.alpha === undefined ? 1 : o.alpha, h: o.h }); },
    photo(i, p, z, hot) { prints.push({ i, p: [...p], z, hot }); },
    body(d) { const q = clamp(d / DL, 0, NR - .001), j = q | 0, e = q - j, r = G.ring, z = mix(Z[j], Z[j + 1], e), w = f / (f - z); r.x = ex + (mix(X[j], X[j + 1], e) - ex) * w; r.y = ey + (mix(Y[j], Y[j + 1], e) - ey) * w; r.z = z; r.r = rad[j] * KW * w; r.w = w; return r; },
    word: id => words.find(t => t.id === id), oyCam: () => camY, words: sec => pages[sec + 1].list, ground: () => S.g, sun: () => S
  };
  function gather() { // merge the dragon and the cast by depth and send them to the graphics chip once
    for (let i = 1; i < ND; i++) { const o = ordD[i], v = key[o]; let j = i - 1; while (j >= 0 && key[ordD[j]] > v) { ordD[j + 1] = ordD[j]; j--; } ordD[j + 1] = o; }
    if (ns > 48) { let lo = 1e9, hi = -1e9; for (let i = ND; i < ND + ns; i++) { const v = key[i]; if (v < lo) lo = v; if (v > hi) hi = v; } const q = (BINS - 1) / Math.max(1e-6, hi - lo); bins.fill(0); for (let i = 0; i < ns; i++) bins[((key[ND + i] - lo) * q | 0) + 1]++; for (let i = 0; i < BINS; i++) bins[i + 1] += bins[i]; for (let i = 0; i < ns; i++) ordS[bins[(key[ND + i] - lo) * q | 0]++] = ND + i; }
    for (let i = 1; i < ns; i++) { const o = ordS[i], v = key[o]; let j = i - 1; while (j >= 0 && key[ordS[j]] > v) { ordS[j + 1] = ordS[j]; j--; } ordS[j + 1] = o; }
    let a = 0, b = 0, c1 = 0; ni = ND + ns; for (let i = 0; i < ni; i++) { const o = b >= ns || (a < ND && key[ordD[a]] <= key[ordS[b]]) ? ordD[a++] : ordS[b++]; ord[i] = o; cum[i] = c1; for (let q = 0, v = first[o]; q < quads[o]; q++, v += 2) { idx[c1++] = v; idx[c1++] = v + 1; idx[c1++] = v + 2; idx[c1++] = v + 1; idx[c1++] = v + 3; idx[c1++] = v + 2; } } cum[ni] = c1;
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vert.subarray(0, nv * VF)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, idx.subarray(0, c1));
  }
  const at2 = z => { let a = 0, b = ni; while (a < b) { const c = a + b >> 1; key[ord[c]] < z ? a = c + 1 : b = c; } return a; };
  function slab(z0, z1) { // everything between two depths
    const mg = Math.max(170 * KW, reach + 2), a = z0 < -1e8 ? 0 : at2(z0 - mg), b = z1 > 1e8 ? ni : at2(z1 + mg), h = clamp(at2(headKey), a, b), S4 = p => gl.uniform4f(p.uS, z0, z1, KW, 3400 * u);
    const part = (i, j) => { if (cum[j] <= cum[i]) return; const p = use(pInk); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 40, 16); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 40, 32); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindTexture(gl.TEXTURE_2D, art); S4(p); gl.uniform3fv(p.uF, COL[S.g]); calls++; gl.drawElements(gl.TRIANGLES, cum[j] - cum[i], gl.UNSIGNED_SHORT, cum[i] * 2); };
    part(a, h);
    if (hd.z > z0 - 420 * KW && hd.z < z1 + 420 * KW) { const p = use(pHead); gl.bindBuffer(gl.ARRAY_BUFFER, hv); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, art); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, hi[hd.dir]); S4(p); gl.uniform2f(p.uH, RECT.dragon[0] + 4, RECT.dragon[1] + 4); gl.uniform3fv(p.uF, COL[S.g]); gl.uniform3f(p.uO, hd.x, hd.y, hd.z); gl.uniform3fv(p.uX, hd.F); gl.uniform3fv(p.uU, hd.U); gl.uniform3fv(p.uL, hd.L); gl.uniform3f(p.uM, jaw, clock, live); const sharp = clamp(.55 / (hd.px * dpr), .14, .5); for (const e of [-1, 1]) { gl.uniform4f(p.uE, ex, ey, f, e); gl.uniform3f(p.uK, sharp, e, e > 0 && (S.g === 0 || S.c === 0) ? 1 : 0); calls++; gl.drawElements(gl.TRIANGLES, HN, gl.UNSIGNED_SHORT, 0); } }
    part(h, b);
  }

  /* ---------- sun: each one swells into the next page ---------- */
  const S = { x: 0, y: 0, r: 0, z: 0, ink: 0, g: 0, c: 1, i: 0 };
  function sunAt(v, s, c) {
    let i = suns.length - 1; while (i && v < suns[i].from) i--; const e0 = suns[i], a = tall && e0.N ? { ...e0, ...e0.N } : slim && e0.S ? { ...e0, ...e0.S } : e0, g = a.c ? uc : Math.min(fy, fx * 1.32); let px = a.x, py = a.y, pr = a.r; if (a.way) { const w = a.way; let j = 0; while (j < w.length - 2 && v > w[j + 1][0] + a.V) j++; const e = ss(0, 1, (v - a.V - w[j][0]) / (w[j + 1][0] - w[j][0])); px = mix(w[j][1], w[j + 1][1], e); py = mix(w[j][2], w[j + 1][2], e); pr = mix(w[j][3], w[j + 1][3], e); }
    const rx = cx + (px - 720) * (a.c ? uc : fx * (tall ? .88 : 1)), ry = cy + (py - 450) * (a.c ? uc : fy), rr = pr * g; let x = rx, y = ry, r = rr, z = a.z * u, ink = 0;
    if (a.ball) { const [b1, b2] = a.ball, e = ss(b1, b2, v); if (e < 1) { const m = clamp((s + 540 * KW) / step, 0, M - 1.001), j = m | 0, q = m - j, pz = Math.min(f * .8, mix(PZ[j], PZ[j + 1], q)), w = f / (f - pz); x = mix(ex + (mix(PX[j], PX[j + 1], q) - ex) * w, rx, e); y = mix(ey + (mix(PY[j], PY[j + 1], q) - c - ey) * w, ry, e); r = mix(46 * u * w * ss(a.from, a.from + .22, v), rr, e * e); z = mix(pz, z, ss(0, .3, e)); } }
    if (a.swell) { const e = clamp((v - a.swell[0]) / (a.swell[1] - a.swell[0])); if (e > 0) { const q = e ** 2.3, full = H(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.06; r = mix(r, full, q); ink = .2 * Math.sin(PI * Math.min(1, e * 1.02)) * (1 - e * .4); z = mix(z, -9000 * u, ss(0, .7, e)); } }
    S.x = x; S.y = y; S.r = r; S.z = z; S.ink = ink; S.g = a.ground; S.c = a.sun; S.i = i;
  }

  /* ---------- one frame ---------- */
  const look = { x: 0, y: 0, tx: 0, ty: 0 }, stat = { cpu: 0, calls: 0, cast: 0 }; let art, shotT = null, cur = 0, clock = 0, live = calm ? 0 : 1, jaw = 0, born = 0, held = null;
  const flat = () => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadI); }, fill = () => { calls++; gl.drawElements(gl.TRIANGLES, QN, gl.UNSIGNED_SHORT, 0); };
  function paint(v, intro, dt = .016) {
    const y = v * vh, c = camY = cam(y); if (calm) { let i = secs.length - 1; while (i && y + vh * .5 < secs[i].T) i--; v = clamp(v, secs[i].T / vh + (SECTIONS[i].rest || .3), secs[i].T / vh + (SECTIONS[i].rest2 || SECTIONS[i].rest || .3)); } ex = cx + look.x * 34 * u; ey = cy + look.y * 22 * u; let s = sAt(v); if (intro < 1) s = mix(s0, s, 1 - (1 - intro) ** 2.4); KW = k0 * PM[clamp(s / step, 0, M - 1) | 0]; calls = 0;
    sunAt(v, s, c); used = null; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...COL[S.g], 1); gl.clear(gl.COLOR_BUFFER_BIT); pose(s, clock, c, live);
    G.t = clock; G.dt = dt; G.u = u; G.w = vw; G.h = vh; G.tall = tall; G.slim = slim; G.live = live; for (let i = 0; i < secs.length; i++) { const a = secs[i], oy = a.O - c; a.on = !(oy > vh * .995 || oy + a.h < vh * .005); if (!a.on) continue; const act = ACTORS[SECTIONS[i].id]; if (act) { G.i = i; G.q = v - a.T / vh; G.oy = oy; G.sh = a.h; G.style(); act(G); } }
    gather(); stat.cast = ns;
    const planes = [{ z: S.z, go: disc }, { z: 0, go: () => type(c, 0) }]; for (const o of seas) planes.push({ z: o.z, go: () => sea(o) }); if (prints.length && shotT) planes.push({ z: prints[0].z, go: hang }); planes.sort((a, b) => a.z - b.z); let z = -1e9; for (const p of planes) { slab(z, p.z); p.go(); z = p.z; } slab(z, 1e9); type(c, 1); stat.calls = calls;
  }
  function disc() { if (S.r < .5) return; const p = use(pDisc), e = S.r * (1 + S.ink * 1.3) + 2; flat(); gl.uniform4f(p.uB, S.x - e, S.y - e, e * 2, e * 2); gl.uniform3fv(p.uC, COL[S.c]); fill(); }
  function sea(o) { const h = (o.end < vh + 60 * u ? o.end : vh + 60 * u + (o.end - vh - 60 * u) * .02) - o.y; if (o.y > vh || h <= 4 || o.y + h < 0) return; const p = use(pSea); flat(); gl.uniform4f(p.uB, 0, o.y, vw, h); gl.uniform3fv(p.uC0, COL[S.g]); gl.uniform3fv(p.uC1, COL[S.c]); gl.uniform3fv(p.uL0, COL[S.g === 2 ? 0 : 2]); gl.uniform3fv(p.uL1, COL[S.c === 2 ? (S.g === 1 ? 1 : 0) : 2]); gl.uniform4f(p.uP, o.R, Math.max(1.1, o.R * .055), clock, dpr); gl.uniform4f(p.uD, o.d, o.a, o.al, o.end < vh * 1.05 ? h : h * 40); fill(); }
  function hang() { const p = use(pShot); flat(); gl.bindTexture(gl.TEXTURE_2D, shotT); for (const o of prints) { gl.uniform2fv(p.uP, o.p); gl.uniform4f(p.uA, o.i % 2 * .5 + .002, (o.i >> 1) * .5 + .002, .496, .33); gl.uniform2f(p.uH, o.hot, clamp(H(o.p[2] - o.p[0], o.p[3] - o.p[1]) / 4.4, 20, 120)); fill(); } }
  function type(c, bar) {
    let p; for (const g of pages) { if (!g.tex || (g.i < 1) !== !!bar) continue; let bound = false; for (const t of g.list) {
      if (!t.done || t.show <= .004 || (t.free && !secs[t.sec].on)) continue; const sc = t.scale, w = t.w * sc, h = t.h * sc, y = t.free ? t.free[1] - h / 2 : (bar ? t.y : t.y - c) + t.dy; if (y > vh || y + h < 0) continue; if (!p) { p = use(pText); flat(); gl.uniform1f(p.uG, 1 / (2 * (95 * u) ** 2)); gl.uniform4fv(p.uW, bar ? zero : wake); gl.uniform3fv(p.uG0, COL[S.g]); gl.uniform3fv(p.uG1, COL[S.c]); } if (!bound) { gl.bindTexture(gl.TEXTURE_2D, g.tex); bound = true; }
      t.hot += (t.to - t.hot) * .2; const paperText = t.on !== undefined, a = COL[paperText ? t.on : tone(t, S.g)], b = COL[paperText ? t.on : tone(t, S.c)]; if (t.hot > .01) { const h = t.hot, r = COL[S.g === 1 && !paperText ? 2 : 1]; gl.uniform3f(p.uC0, mix(a[0], r[0], h), mix(a[1], r[1], h), mix(a[2], r[2], h)); } else gl.uniform3fv(p.uC0, a); gl.uniform3fv(p.uC1, b);
      gl.uniform4f(p.uO, t.out && S.g === 0 && !calm ? (t.lit === undefined ? S.y : t.lit) : 1e6, t.show, paperText ? 0 : 1, 0); const x = t.free ? t.free[0] - w / 2 : t.x + t.dx + (t.still ? 0 : t.hot * 26 * u);
      if (t.digits) { const n = String(t.value | 0), cw = t.cell / dpr, st = cw - t.fs * .13; for (let i = 0; i < n.length; i++) { const d = +n[i]; gl.uniform4f(p.uA, (t.ax + d * t.cell) / g.W, t.ay / g.H, t.cell / g.W, t.ph / g.H); gl.uniform4f(p.uB, Math.round((x + i * st) * dpr) / dpr, Math.round(y * dpr) / dpr, cw, t.h); fill(); } }
      else { gl.uniform4f(p.uA, t.ax / g.W, t.ay / g.H, t.pw / g.W, t.ph / g.H); gl.uniform4f(p.uB, Math.round(x * dpr) / dpr, Math.round(y * dpr) / dpr, w, h); fill(); } } }
  }
  const zero = F32(24);
  function stir(dt) { // letters lean with whatever swims past them
    for (let i = 0; i < 6; i++) { const j = Math.round((i * 90 + 40) / DL), w = f / (f - Z[j]), x = ex + (X[j] - ex) * w, y = ey + (Y[j] - ey) * w, near = Math.exp(-((Z[j] / (190 * u)) ** 2)), g = .017 * near, q = Math.min(1, dt * 9), lim = 15 * u; let dx = (x - was[i * 2]) / dt * g, dy = (y - was[i * 2 + 1]) / dt * g; const l = H(dx, dy); if (l > lim) { dx *= lim / l; dy *= lim / l; } if (l > 400 || calm) dx = dy = 0; wake[i * 4] = x; wake[i * 4 + 1] = y; wake[i * 4 + 2] += (dx - wake[i * 4 + 2]) * q; wake[i * 4 + 3] += (dy - wake[i * 4 + 3]) * q; was[i * 2] = x; was[i * 2 + 1] = y; }
    const h = G.hand; h.vx *= .9; h.vy *= .9;
  }

  /* ---------- running: full speed while you move, half speed while you read, nothing at all once you stop ---------- */
  let raf = 0, last = 0, touched = 0, sum = 0, seen = 0, skip = false, trial = null, settled = false, beat = 0; const INTRO = 3.8;
  function tick(now) {
    raf = 0; if (held) return; const idle = (now - touched) / 1000, intro = calm ? 1 : (now - born) / 1000 / INTRO, moving = Math.abs(scrollY - cur) > .3 || intro < 1; if (idle > 24 && !moving) { live = 0; return; }
    raf = requestAnimationFrame(tick); if (idle > 5 && !moving && (skip = !skip)) return;
    const real = clamp((now - last) / 1000, .001, .25), dt = Math.min(real, .05); last = now; const a = performance.now(); clock += dt * (calm ? 0 : mix(.2, 1, live)); live += ((calm || idle > 20 ? 0 : 1) - live) * Math.min(1, dt * 2); if (Math.abs(scrollY - cur) > vh * 2.2) cur = scrollY - Math.sign(scrollY - cur) * vh * .45; // long jumps cut across, so the colours never strobe
    cur = calm ? scrollY : cur + (scrollY - cur) * (1 - Math.exp(-dt * 8)); if (Math.abs(scrollY - cur) < .3) cur = scrollY; look.x += (look.tx - look.x) * Math.min(1, dt * 4); look.y += (look.ty - look.y) * Math.min(1, dt * 4); jaw = (.05 + .07 * Math.sin(clock * 1.1)) * live;
    if (!(beat++ % 12)) tend(cur / vh); paint(cur / vh, clamp(intro), dt); stir(dt); if (queue.length) { const n = Math.max(0, secs.findIndex(s => cur < s.T + s.H)); let b = 0; queue.forEach((t, i) => { if (Math.abs(t.sec - n) < Math.abs(queue[b].sec - n)) b = i; }); draw(queue.splice(b, 1)[0]); } stat.cpu += (performance.now() - a - stat.cpu) * .05;
    // too slow for this device? draw fewer pixels, not fewer frames. If that does not help (a phone saving battery draws 30 a second whatever you do), put them back
    if (moving && now - born > 1500) { seen++; sum += real; if (seen > 20 && sum > .8) { const avg = sum / seen; if (trial) { if (avg > trial.avg * .88) { cap = trial.cap; settled = true; fit(); } trial = null; } else if (!settled && avg > .0205 && dpr > .8) { trial = { avg, cap }; cap = Math.max(.8, dpr * clamp(Math.sqrt(.0167 / avg), .5, .85)); fit(); } seen = sum = 0; } }
  }
  const wakeUp = () => { if (!art) return; touched = performance.now(); if (!raf && !held) { last = touched; raf = requestAnimationFrame(tick); } };
  function fit() { dpr = Math.min(devicePixelRatio || 1, cap, Math.max(1, Math.sqrt((weak ? 1.4e6 : 6e6) / (vw * vh)))); // a budget of pixels, so small screens stay sharp and huge ones stay fast
    const w = Math.round(vw * dpr), h = Math.round(vh * dpr); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; }
  const breath = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); // lets the phone scroll between jobs
  function shape() {
    vw = document.documentElement.clientWidth; vh = $('#probe').offsetHeight; fx = vw / 1440; fy = vh / 900; const lo = Math.min(fx, fy), hi = Math.max(fx, fy); u = lo ** .6 * hi ** .4; uc = Math.min(fx * 1.72, fy); tall = vw / vh < .75; slim = vw / vh < 1.1; uk = tall ? Math.min(uc, fy * .5) : uc; f = 1200 * u; cx = vw / 2; cy = vh / 2; k0 = .62 * u; fit(); let O = 0; secs = [...document.querySelectorAll('section')].map(el => { const h = el.querySelector('.in').offsetHeight, s = { el, T: el.offsetTop, H: el.offsetHeight, h, O }; O += h; return s; }); route();
    suns = []; SECTIONS.forEach((q, i) => (q.suns || []).forEach(a => { const V = secs[i].T / vh, p = suns[suns.length - 1]; suns.push({ ...a, V, from: p ? p.swell[1] : -1e9, ball: a.ball && a.ball.map(x => x + V), swell: a.swell && a.swell.map(x => x + V) }); }));
  }
  const build = () => { shape(); measure(); tend(cur / vh); };
  const ready = i => i.decode ? i.decode().catch(() => { }) : new Promise(r => i.onload = r); wordart.src = 'assets/wordmark.webp'; sheet.src = 'assets/ink.webp'; cur = scrollY;
  const prepared = breath().then(() => { shape(); return breath(); }).then(carve);
  Promise.all([prepared, ready(wordart), ready(sheet), document.fonts.load('100px "League Gothic"'), document.fonts.load('700 20px Montserrat')]).then(async () => {
    await compiled(); await breath(); cur = scrollY; measure(); await breath(); const tex = texture(sheet, true); tend(cur / vh); const until = performance.now() + 900, here = Math.max(0, secs.findIndex(q => cur < q.T + q.H)); queue.sort((a, b) => Math.abs(Math.max(0, a.sec) - here) - Math.abs(Math.max(0, b.sec) - here)); const first = () => queue.length && Math.abs(Math.max(0, queue[0].sec) - here) < 1; while (queue.length && (first() || performance.now() < until)) { await breath(); draw(queue.shift()); } await breath(); art = tex; document.body.classList.add('live'); cur = scrollY; born = scrollY > vh * .3 ? -1e5 : performance.now(); wakeUp();
    let w = vw, h = vh; addEventListener('resize', () => { const nw = document.documentElement.clientWidth, nh = $('#probe').offsetHeight; if (nw === w && Math.abs(nh - h) < 2) return; const at = cur / vh; w = nw; h = nh; build(); cur = at * vh; wakeUp(); });
    for (const e of ['scroll', 'pointerdown', 'keydown', 'touchstart']) addEventListener(e, wakeUp, { passive: true }); const hand = G.hand, move = e => { hand.vx += (e.clientX - hand.x) * (hand.on ? .3 : 0); hand.vy += (e.clientY - hand.y) * (hand.on ? .3 : 0); hand.x = e.clientX; hand.y = e.clientY; hand.on = 1; look.tx = (e.clientX / vw - .5) * 2; look.ty = (e.clientY / vh - .5) * 2; wakeUp(); }; addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', e => { move(e); hand.tap = clock; }, { passive: true }); document.addEventListener('pointerleave', () => { hand.on = 0; hand.x = hand.y = -1e4; });
    window.CAST.wire && window.CAST.wire(G, wakeUp); setTimeout(() => { shots.src = 'assets/prints.webp'; ready(shots).then(() => { if (shots.naturalWidth) shotT = texture(shots, true); }); }, 1200);
    window.scene = { stat, calm, G, get running() { return !!raf; }, at(v, t = 1.2, intro = 1) { held = true; cur = v * vh; tend(v); while (queue.length) draw(queue.shift()); scrollTo(0, v * vh); clock = t; live = 1; jaw = .06; paint(v, intro); return Math.round(sAt(v)); }, in(id, q, t) { const i = SECTIONS.findIndex(s => s.id === id); return window.scene.at(secs[i].T / vh + q, t); }, go() { held = null; wakeUp(); }, get dpr() { return dpr; }, set dpr(v) { settled = true; trial = null; cap = v; fit(); }, get words() { return words; }, stops: () => secs.map((s, i) => [SECTIONS[i].id, +(s.T / vh).toFixed(2), +(s.O / vh).toFixed(2)]), info: () => ({ path: Math.round(M * step), points: M, vw, vh, u, uc, dpr, end: vmax }) }; window.ok = 1;
  }).catch(e => { console.error(e); window.lastErr = String(e && e.stack || e); document.body.classList.remove('live'); document.body.classList.add('flat'); });
})();
