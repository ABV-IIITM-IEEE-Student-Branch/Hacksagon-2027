/** The programs that run on the graphics chip: one each for suns, lettering, ink drawings, the dragon's head, seas and photographs. */

import { now, stat } from '../now';
import { S } from '../suns';
import { dpr, gl, vh, vw } from '../view';

/** The size of the drawing sheet. */
export const SW = 2048,
  SH = 1024;
const HP = 'precision highp float;',
  SUN = `uniform vec4 uSun;uniform vec2 uQ;float sun(vec2 p){vec2 d=p-uSun.xy;float r=length(d),R=uSun.z;if(uSun.w>.001){float a=atan(d.y,d.x),t=uQ.y;R*=1.+uSun.w*(.5*sin(a*3.+t)+.34*sin(a*5.-t*1.3+2.)+.22*sin(a*11.+t*1.9)+.13*sin(a*23.-t*2.3+1.)+.07*sin(a*47.+t));}return clamp((R-r)*uQ.x+.5,0.,1.);}`;

const PLACE = 'gl_Position=vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);',
  INKP =
    'const vec3 INK=vec3(.075),PAPER=vec3(.955,.948,.935),RED=vec3(.69,.0706,.106);float K(float v,float k){return clamp((v-.5)/(2.*k)+.5,0.,1.);}';

interface Program {
  p: WebGLProgram;
  parts: WebGLShader[];
  /** Where each of its settings lives. */
  u: Record<string, WebGLUniformLocation>;
  n: number;
}
export let pDisc: Program, pText: Program, pInk: Program, pHead: Program, pSea: Program, pShot: Program;

// all sent off at once, so the graphics driver can compile them while the fonts are still loading
const programs: Program[] = [];
const prog = (vs: string, fs: string, at: string[]): Program => {
  const p = gl.createProgram()!,
    parts = [
      [gl.VERTEX_SHADER, vs] as [number, string],
      [gl.FRAGMENT_SHADER, HP + fs] as [number, string],
    ].map(([t, c]: [number, string]) => {
      const h = gl.createShader(t)!;
      gl.shaderSource(h, c);
      gl.compileShader(h);
      gl.attachShader(p, h);
      return h;
    }),
    o = { p, parts, u: {}, n: at.length };
  at.forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  programs.push(o);
  return o;
};

/** Sends every program to the graphics driver. It compiles them while the page does other things. */
export function buildPrograms() {
  pDisc = prog(
    `attribute vec2 a;uniform vec4 uB;uniform vec2 uR;varying vec2 v;void main(){vec2 p=uB.xy+a*uB.zw;v=p;${PLACE}}`,
    SUN +
      'uniform vec3 uC;uniform float uG;varying vec2 v;void main(){float m=sun(v);if(m>=1.||uG<=.001){gl_FragColor=vec4(uC*m,m);return;}vec2 d=v-uSun.xy;float R=max(uSun.z,1.);if(d.y<.26*R){gl_FragColor=vec4(uC*m,m);return;}vec2 q=vec2(d.x/(2.1*R),(d.y-.88*R)/((d.y>.88*R?1.25:.62)*R));float t=max(0.,1.-dot(q,q)),g=t*t*t*uG;vec3 gc=mix(uC,vec3(.92,.22,.18),.18*g);gl_FragColor=vec4(uC*m+gc*g*(1.-m),m+g*(1.-m));}',
    ['a'],
  );
  // lettering: red channel = letter, green = the gap cut round it, blue = its outline. Letters lean as the dragon passes
  pText = prog(
    `attribute vec2 a;uniform vec4 uB,uA,uW[6];uniform vec2 uR;uniform float uG;varying vec2 v,w;void main(){v=uA.xy+a*uA.zw;vec2 p=uB.xy+a*uB.zw,o=vec2(0.);for(int i=0;i<6;i++){vec2 r=p-uW[i].xy;o+=uW[i].zw*exp(-dot(r,r)*uG);}p+=o;w=p;${PLACE}}`,
    SUN +
      'uniform sampler2D uT;uniform vec3 uC0,uC1,uG0,uG1;uniform vec4 uO;varying vec2 v,w;void main(){vec3 t=texture2D(uT,v).rgb;float m=sun(w),f=mix(t.b,t.r,smoothstep(uO.x+1.,uO.x-1.,w.y)),h=max(t.g*uO.z,f);gl_FragColor=vec4(mix(uC0,uC1,m)*f+mix(uG0,uG1,m)*(h-f*h),f+h-f*h)*uO.y;}',
    ['a'],
  );
  // the dragon's body, and with V below -1.5 any drawing from the sheet
  pInk = prog(
    `attribute vec4 a,b;attribute vec2 c;uniform vec2 uR;varying vec4 v,w;varying vec2 s;void main(){v=vec4(a.z,b.xyz);w=vec4(c,b.w,a.w);s=b.w<-1.5?vec2(a.z,b.x):vec2(0.);vec2 p=a.xy;${PLACE}}`,
    INKP +
      `varying vec4 v,w;varying vec2 s;uniform sampler2D uT;uniform vec3 uF;uniform vec4 uS;const float PI=3.14159265;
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
    gl_FragColor=vec4(mix(mix(PAPER,INK,ink),uF,clamp(-z/uS.w-.2,0.,1.)*.5)*al,al);}`,
    ['a', 'b', 'c'],
  );
  // the drawn head, given depth so it can turn. The jaw, mane and beard move
  pHead = prog(
    `attribute vec4 a;uniform vec2 uR,uH;uniform vec3 uO,uX,uU,uL,uM;uniform vec4 uE;varying vec3 v;varying float y;void main(){vec2 q=a.xy;
    float j=uM.x*smoothstep(330.,385.,q.x)*smoothstep(-10.,20.,q.y-250.+(q.x-350.)*.1);vec2 h=q-vec2(350.,250.);q+=vec2(h.x*(cos(j)-1.)-h.y*sin(j),h.x*sin(j)+h.y*(cos(j)-1.));
    q.y+=sin(uM.y*2.3+a.x*.03)*uM.z*7.*smoothstep(170.,40.,a.x);q.x+=sin(uM.y*2.7+a.y*.03)*uM.z*9.*smoothstep(300.,400.,a.y)*smoothstep(340.,380.,a.x);
    vec3 g=uO+uX*(q.x-190.)-uU*(q.y-232.)+uL*(uE.w>0.?a.z+a.w:-a.z);vec2 p=uE.xy+(g.xy-uE.xy)*uE.z/(uE.z-g.z);v=vec3((uH+a.xy)/vec2(${SW}.,${SH}.),g.z);y=a.y;${PLACE}}`,
    INKP +
      'uniform sampler2D uT;uniform vec4 uS;uniform vec3 uF,uK;varying vec3 v;varying float y;void main(){if(v.z<uS.x||v.z>=uS.y||(uK.y<0.&&y<141.))discard;vec2 t=texture2D(uT,v.xy).rg;float l=K(t.r,uK.x),r=max(K(t.g,uK.x),l*uK.z);gl_FragColor=vec4(mix(mix(INK,PAPER,l),uF,clamp(-v.z/uS.w-.2,0.,1.)*.5)*r,r);}',
    ['a'],
  );
  // a sea of overlapping scales, worked out per pixel: the same pattern as the dragon's skin
  pSea = prog(
    `attribute vec2 a;uniform vec4 uB;uniform vec2 uR;varying vec2 v,g;void main(){vec2 p=uB.xy+a*uB.zw;v=a*uB.zw;g=p;${PLACE}}`,
    SUN +
      'varying vec2 v,g;uniform vec3 uC0,uC1,uL0,uL1;uniform vec4 uP,uD;void main(){float M=sun(g),R=uP.x,h=R*.5,A=0.,m=R*.16;vec3 C=vec3(0.),B=mix(uC0,uC1,M),L=mix(uL0,uL1,M);for(int i=0;i<5;i++){float j=floor((v.y+m)/h)-float(i);if(j<0.||A>.99)break;float y=R+j*h+sin(uP.z*1.1+j*1.9)*m,x=mod(v.x+uD.x*(1.+j*.3)+sin(uP.z*.5+j*2.3)*R*.3+mod(j,2.)*R,2.*R)-R,d=length(vec2(x,v.y-y)),q=R-d,a=clamp(q*uP.w+.5,0.,1.);if(a>0.){float w=uP.y,l=min(min(abs(q-w*.5),abs(q-R*.3)),min(abs(q-R*.56),abs(q-R*.8)));C+=(1.-A)*a*mix(B,L,(1.-smoothstep(w*.5-.5/uP.w,w*.5+.5/uP.w,l))*uD.y);A+=(1.-A)*a;}}gl_FragColor=vec4(C,A)*uD.z*smoothstep(0.,uD.w*.45,uD.w-v.y);}',
    ['a'],
  );
  // photographs as three-colour prints that turn back into the real picture when you point at them
  pShot = prog(
    `attribute vec2 a;uniform vec4 uA;uniform vec2 uR,uP[4];varying vec2 v,w;void main(){v=uA.xy+a*uA.zw;w=a;vec2 p=mix(mix(uP[0],uP[1],a.x),mix(uP[2],uP[3],a.x),a.y);${PLACE}}`,
    INKP +
      'uniform sampler2D uT;uniform vec2 uH;varying vec2 v,w;void main(){vec3 c=texture2D(uT,v).rgb;float l=dot(c,vec3(.3,.59,.11));vec2 g=mat2(.707,-.707,.707,.707)*(w*vec2(uH.y,uH.y*.667));float d=(sin(g.x*3.1416)*sin(g.y*3.1416))*.13;vec3 p=mix(INK,RED,smoothstep(-.02,.02,l+d-.3));p=mix(p,PAPER,smoothstep(-.02,.02,l+d-.56));gl_FragColor=vec4(mix(p,c,uH.x),1.);}',
    ['a'],
  );
}

/** Waits until they are all ready. */
export const compiled = async () => {
  const e = gl.getExtension('KHR_parallel_shader_compile');
  if (e)
    for (
      let i = 0;
      i < 300 && !programs.every((o) => gl.getProgramParameter(o.p, e.COMPLETION_STATUS_KHR));
      i++
    )
      await new Promise((r) => setTimeout(r, 12));
  for (const o of programs) {
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS))
      throw new Error(o.parts.map((h) => gl.getShaderInfoLog(h)).join() + gl.getProgramInfoLog(o.p));
    for (let i = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i--;) {
      const n = gl.getActiveUniform(o.p, i)!.name;
      o.u[n.replace('[0]', '')] = gl.getUniformLocation(o.p, n)!;
    }
  }
};

let used = null;

/** The next program starts afresh, after its sun was changed by hand. */
export const forget = () => {
  used = null;
};

export const use = (p) => {
  if (used !== p) {
    used = p;
    stat.calls++;
    gl.useProgram(p.p);
    for (let i = 0; i < 3; i++) i < p.n ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i);
    gl.uniform2f(p.u.uR, vw, vh);
    if (p.u.uSun) {
      gl.uniform4f(p.u.uSun, S.x, S.y, S.r, S.ink);
      gl.uniform2f(p.u.uQ, dpr, now.clock * 0.7);
    }
  }
  return p.u;
};
