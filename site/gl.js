(() => {
  const D = document, W = window;
  const hero = D.querySelector('[data-gl="hero"]');
  if (!hero) return;
  const Q = new URLSearchParams(location.search);
  const CAP = Q.has('capture');
  const cv = D.createElement('canvas');
  cv.className = 'gl';
  cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: CAP, powerPreference: 'high-performance' });
  if (!gl) return;
  D.body.prepend(cv);
  const SMALL = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const DPRMAX = CAP ? +(Q.get('dpr') || 1) : Math.min(W.devicePixelRatio || 1, SMALL ? 1.5 : 2);
  let dpr = DPRMAX;

  const PI = Math.PI, TAU = PI * 2, LOOP = 10;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; };
  const rotAxis = (v, k, a) => {
    const c = Math.cos(a), s = Math.sin(a), kv = cross(k, v), kd = dot(k, v) * (1 - c);
    return [v[0] * c + kv[0] * s + k[0] * kd, v[1] * c + kv[1] * s + k[1] * kd, v[2] * c + kv[2] * s + k[2] * kd];
  };
  const frustum = (l, r, b, t, n, f) => new Float32Array([
    2 * n / (r - l), 0, 0, 0, 0, 2 * n / (t - b), 0, 0,
    (r + l) / (r - l), (t + b) / (t - b), -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]);
  const lookAt = (e, c, u) => {
    const z = nrm(sub(e, c)), x = nrm(cross(u, z)), y = cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
  };
  const mm = (a, b) => {
    const o = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
      o[i * 4 + j] = s;
    }
    return o;
  };
  const basis = (x, y, z, p) => new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]);
  const ID = basis([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]);

  const HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n';
  const COMMON = `
uniform vec4 uView;
uniform vec4 uFade;
uniform vec3 uBg;
out vec4 o;
float h12(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 tone(vec3 x){x=max(x,0.);x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);return pow(x,vec3(1./2.2));}
float edge(){vec2 q=gl_FragCoord.xy-uView.xy;vec2 r=uView.zw-q;
return smoothstep(0.,uFade.x+1e-3,q.x)*smoothstep(0.,uFade.y+1e-3,r.x)*smoothstep(0.,uFade.z+1e-3,q.y)*smoothstep(0.,uFade.w+1e-3,r.y);}
vec3 fin(vec3 lin){vec3 c=tone(lin)+(h12(gl_FragCoord.xy)-.5)/255.;return mix(uBg,c,edge());}
`;
  const LIGHT = `
uniform vec3 uCam,uApex,uConeDir;
uniform vec2 uCone;
uniform float uKey;
const float PI=3.14159265,TAU=6.2831853;
float spotf(vec3 P){return smoothstep(uCone.x,uCone.y,dot(normalize(P-uApex),uConeDir));}
vec3 light(vec3 P,vec3 N,vec3 V,vec3 alb,float rough,float f0,float ao){
vec3 L=normalize(uApex-P);
float sp=spotf(P);
vec3 kc=vec3(.80,1.,.86)*uKey*sp;
float nl=max(dot(N,L),0.),nv=max(dot(N,V),1e-3);
vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
float a=max(rough*rough,.002),a2=a*a;
float F=f0+(1.-f0)*pow(1.-vh,5.);
float dd=nh*nh*(a2-1.)+1.;float Dg=a2/(PI*dd*dd);
float k=a*.5;float G=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));
float spec=Dg*F*G/(4.*nl*nv+1e-3);
vec3 col=alb*kc*nl*(1.-F)+kc*spec*nl;
col+=alb*kc*.10*(dot(N,L)*.5+.5);
vec3 L2=normalize(vec3(.55,.35,-.75));
float fr=pow(1.-nv,3.);
col+=vec3(1.,.70,.36)*fr*max(dot(N,L2)*.6+.4,0.)*.45*ao;
col+=vec3(.25,.75,.5)*fr*.05*ao;
vec3 L3=normalize(vec3(-.5,.35,.8));
col+=alb*vec3(.06,.085,.075)*max(dot(N,L3),0.)*ao;
col+=alb*mix(vec3(.010,.008,.005),vec3(.016,.03,.025),N.y*.5+.5)*ao;
vec3 R=reflect(-V,N);
col+=vec3(.35,.7,.52)*pow(max(dot(R,L),0.),14.)*(f0+.4*fr)*.9*sp;
return col;}
`;
  const sh = (t, s) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    return o;
  };
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, HEAD + vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + COMMON + fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i);
      u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name);
    }
    return { p, u };
  };

  const SPINE = `
uniform sampler2D uSp;
uniform int uRow;
const int NS=512;
void fetchS(float s,out vec3 c,out vec3 d,out vec3 l,out float r,out float k){
float x=clamp(s,0.,1.)*float(NS-1);int i=min(int(x),NS-2);float f=x-float(i);
vec4 a=mix(texelFetch(uSp,ivec2(i,uRow),0),texelFetch(uSp,ivec2(i+1,uRow),0),f);
vec4 b=mix(texelFetch(uSp,ivec2(i,uRow+1),0),texelFetch(uSp,ivec2(i+1,uRow+1),0),f);
vec4 e=mix(texelFetch(uSp,ivec2(i,uRow+2),0),texelFetch(uSp,ivec2(i+1,uRow+2),0),f);
c=a.xyz;r=a.w;d=normalize(b.xyz);k=b.w;l=normalize(e.xyz);}
`;

  const SNAKE_VS = `
layout(location=0) in vec2 aUV;
uniform mat4 uVP,uM;
uniform float uHead,uRat,uBreath;
${SPINE}
out vec3 vP;out vec3 vN;out vec3 vT;out vec3 vB;out vec4 vA;
float hW(float a){return .096+.13*smoothstep(0.,.36,a)-.14*pow(clamp((a-.36)/.64,0.,1.),1.2);}
float hT(float a){return .086+.065*smoothstep(0.,.32,a)-.075*smoothstep(.32,1.04,a);}
float hB(float a){return .06+.035*smoothstep(0.,.3,a)-.045*smoothstep(.3,1.04,a);}
vec3 surf(float s,float th,out float ha,out float k){
vec3 c,d,l;float r;fetchS(s,c,d,l,r,k);
float cs=cos(th),sn=sin(th);
ha=-1.;
if(s>=uHead){
float a=(s-uHead)/(1.-uHead);ha=a;
float cap=sqrt(max(0.,1.-pow(max(0.,a-.8)/.2,2.)));
vec2 se=vec2(sign(cs)*pow(abs(cs),.7),sn>0.?pow(sn,.75):-pow(-sn,.9));
vec2 hq=vec2(se.x*hW(a),se.y*(sn>0.?hT(a):hB(a)));
hq.y+=smoothstep(.36,.52,a)*(1.-smoothstep(.62,.8,a))*smoothstep(.45,.85,abs(cs))*step(0.,sn)*.026;
hq.y-=smoothstep(.75,.15,abs(cs))*step(0.,sn)*smoothstep(.4,.6,a)*.008;
hq.x*=1.+.08*smoothstep(.12,.3,a)*(1.-smoothstep(.3,.52,a))*step(sn,.4);
vec2 bq=vec2(cs*1.07,sn*(sn>0.?.9:.62))*r;
vec2 q=mix(bq,hq,smoothstep(0.,.16,a))*cap;
return c+l*q.x+d*q.y;}
vec2 q=s<uRat?vec2(cs*.8,sn):vec2(cs*1.07,sn*(sn>0.?.9:.62)*(1.-.08*cs*cs*step(sn,0.)));
float br=s>uRat?uBreath:1.;
return c+(l*q.x+d*q.y)*r*br;}
void main(){
float s=aUV.x,th=aUV.y,ha,hb,k,kb;
vec3 p=surf(s,th,ha,k);
float sc=clamp(s,.002,.998);
vec3 p0=surf(sc-.0012,th,hb,kb),p1=surf(sc+.0012,th,hb,kb),q0=surf(sc,th-.03,hb,kb),q1=surf(sc,th+.03,hb,kb);
vec3 T=p1-p0,B=q1-q0;
vec3 n=normalize(cross(T,B));
vec4 wp=uM*vec4(p,1.);
vP=wp.xyz;vN=normalize(mat3(uM)*n);vT=normalize(mat3(uM)*T);vB=normalize(mat3(uM)*B);
vA=vec4(s,th,k,ha);
gl_Position=uVP*wp;}
`;

  const SNAKE_FS = `
${LIGHT}
uniform sampler2D uSp;
uniform int uRow,uAoN;
uniform float uHead,uRat,uT,uLift;
in vec3 vP;in vec3 vN;in vec3 vT;in vec3 vB;in vec4 vA;
float selfAo(float s,vec3 P){
float o=1.;
for(int i=0;i<48;i++){if(i>=uAoN)break;
float si=(float(i)+.5)/float(uAoN);
if(abs(si-s)<.1)continue;
vec4 c=texelFetch(uSp,ivec2(int(si*511.),uRow),0);
float d=max(length(P-c.xyz)-c.w,0.);
o=min(o,1.-.55*exp(-d*d/(c.w*c.w*.7)));}
return o;}
void main(){
float s=vA.x,th=vA.y,k=vA.z,ha=vA.w;
vec3 N=normalize(vN),T=normalize(vT),B=normalize(vB);
vec3 V=normalize(uCam-vP);
float sn=sin(th),cs=cos(th);
vec3 alb;float rough=.34,f0=.045;vec2 gp=vec2(0.);
float ao=mix(.28,1.,smoothstep(-.02,.2,vP.y-uLift+.05*N.y));
ao*=uAoN>0?selfAo(s,vP):1.;
if(s<uRat){
float u=s/uRat;float seg=u*7.;float f=fract(seg);
float bead=pow(sin(PI*f),.6);
alb=mix(vec3(.14,.07,.02),vec3(.62,.40,.15),smoothstep(.0,.8,bead))*(.8+.3*u);
alb*=.9+.2*vn(vec2(f*5.,th*3.));
gp=vec2(cos(PI*f)*1.6,0.);
rough=.42;f0=.04;
}else if(ha>=0.){
float a=ha;
vec2 g=vec2(a*15.,th/TAU*30.);
g+=vec2(vn(vec2(g.x*.3+sn*1.4,cs*1.9)),vn(vec2(g.x*.27+cs*1.6,sn*1.3+4.)))*.6;
vec2 q=vec2(g.x-g.y,g.x+g.y)*.5;vec2 ci=floor(q);vec2 f=fract(q)-.5;
float m=max(abs(f.x),abs(f.y));
float rnd=h12(ci+3.);
vec3 c=mix(vec3(.018,.08,.03),vec3(.045,.16,.06),rnd)*(.85+.3*vn(vec2(a*6.,th*2.)));
float mouth=-.14+.16*(1.-smoothstep(.05,.42,a));
float jaw=smoothstep(mouth+.01,mouth-.06,sn);
float lab=smoothstep(mouth+.24,mouth+.07,sn)*(1.-jaw);
c=mix(c,vec3(.34,.34,.17)*(.85+.3*rnd),lab*.75);
c=mix(c,vec3(.52,.36,.12)*(.9+.2*rnd),jaw);
vec2 pp=vec2(a,sn),pa=vec2(.58,.55),pb=vec2(.16,-.08);
float hs=clamp(dot(pp-pa,pb-pa)/dot(pb-pa,pb-pa),0.,1.);
float dst=length((pp-(pa+(pb-pa)*hs))*vec2(1.,.75));
float wdt=mix(.05,.075,hs);
c=mix(c,vec3(.008,.03,.014),(1.-smoothstep(wdt*.7,wdt*.7+.02,dst))*step(a,.62)*.85);
c=mix(c,vec3(.30,.32,.16),smoothstep(wdt*.7+.005,wdt*.7+.025,dst)*(1.-smoothstep(wdt*.7+.03,wdt*.7+.05,dst))*.5*step(a,.6));
float cap=(1.-smoothstep(.0,.25,abs(sn-.95)))*smoothstep(.2,.45,a)*(1.-smoothstep(.75,.9,a));
float ml=(1.-smoothstep(.008,.024,abs(sn-mouth)))*smoothstep(.1,.2,a)*(1.-smoothstep(.97,1.,a));
c*=1.-.85*ml;
float nos=1.-smoothstep(.016,.028,length(vec2((a-.935)*1.3,sn-.32)));
float pit=1.-smoothstep(.016,.03,length(vec2(a-.79,(sn-.12)*.9)));
float sock=1.-smoothstep(.07,.12,length(vec2(a-.56,(sn-.66)*.8)));
c*=1.-.9*max(nos,pit);
c*=1.-.3*sock;
alb=c*mix(.65,1.08,1.-smoothstep(.1,.5,m));
vec2 gq=-f*2.;gp=vec2(gq.x+gq.y,-gq.x+gq.y)*.5*(1.-smoothstep(.15,.5,m))*.45;
rough=.32;
}else{
float rows=30.,ka=rows/TAU*1.1;
vec2 g=vec2(k*ka,th/TAU*rows);
vec2 wj=vec2(vn(vec2(g.x*.23+sn*1.5,cs*1.8)),vn(vec2(g.x*.19+cs*1.7,sn*1.4+4.)))-.5;
g+=wj*.9;
vec2 q=vec2(g.x-g.y,g.x+g.y)*.5;vec2 ci=floor(q);vec2 f=fract(q)-.5;
float aa=clamp(fwidth(g.x)*1.4,0.,1.);
f+=vec2(h12(ci+.3),h12(ci+7.1))*.08-.04;
float m=max(abs(f.x),abs(f.y))*(1.+.12*h12(ci+2.));
float dome=1.-smoothstep(.1,.52,m);
float crev=mix(smoothstep(.52,.40,m),.85,aa);
float keel=(1.-smoothstep(.0,.07,abs(f.x-f.y)*.7))*dome;
float rnd=h12(ci);
vec2 cc=ci+.5;vec2 gc=vec2(cc.x+cc.y,cc.y-cc.x)-wj*.9;
float kc=gc.x/ka,thc=gc.y/rows*TAU;
float dth=atan(sin(thc-PI*.5),cos(thc-PI*.5));
float bx=fract(kc*.36+.25)-.5;
float dm=abs(bx)*2.3+abs(dth)/1.35;
dm+=(vn(vec2(kc*1.3,dth*3.))-.5)*.12;
float blotch=1.-smoothstep(.5,.55,dm);
float rim=smoothstep(.50,.55,dm)*(1.-smoothstep(.60,.67,dm));
float bx2=fract(kc*.36+.75)-.5;
float side=1.-smoothstep(.2,.27,length(vec2(bx2*1.5,(abs(dth)-1.5)*.55)));
vec3 green=mix(vec3(.014,.066,.026),vec3(.034,.125,.048),rnd)*(.8+.4*vn(vec2(kc*.6,thc*2.)));
vec3 c=green;
c=mix(c,vec3(.002,.008,.004)*(.8+.4*rnd),blotch);
c=mix(c,vec3(.15,.21,.085)*(.85+.3*rnd),rim*.9);
c=mix(c,vec3(.005,.022,.01),side*.8);
float bel=smoothstep(-.6,-.78,sn);
float pk=k*1.5;float pf=fract(pk);
float plate=smoothstep(0.,.06,pf)*smoothstep(1.,.88,pf);
vec3 gold=mix(vec3(.30,.14,.035),vec3(.80,.50,.16),plate)*(.9+.14*h12(vec2(floor(pk),3.)));
float pl=smoothstep(-.42,-.6,sn)*(1.-bel);
c=mix(c,vec3(.16,.13,.05)*(.8+.4*rnd),pl*.5);
alb=mix(c*mix(.62,1.12,mix(dome,.6,aa))*mix(.74,1.,crev)*(1.+keel*.12),gold,bel);
vec2 gq=-f*2.;vec2 gg=vec2(gq.x+gq.y,-gq.x+gq.y)*.5*dome;
gp=mix(gg*(1.-aa)*.75,vec2(cos(PI*pf)*.45,0.),bel);
rough=mix(mix(.46,.3,crev),.34,bel);
f0=.04;
}
N=normalize(N-(T*gp.x+B*gp.y)*.35);
vec3 col=light(vP,N,V,alb,rough,f0,ao);
float lum=dot(col,vec3(.3,.55,.15));
col=mix(vec3(lum),col,mix(.55,1.,smoothstep(.0,.06,lum)));
o=vec4(fin(col),1.);}
`;

  const EYE_VS = `
layout(location=0) in vec3 aP;
uniform mat4 uVP,uM;
out vec3 vL;out vec3 vP;out vec3 vN;
void main(){vL=aP;vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=normalize(mat3(uM)*aP);gl_Position=uVP*w;}
`;
  const EYE_FS = `
${LIGHT}
in vec3 vL;in vec3 vP;in vec3 vN;
void main(){
vec3 l=normalize(vL);vec3 N=normalize(vN),V=normalize(uCam-vP);
float ang=acos(clamp(l.z,-1.,1.));
float rad=vn(vec2(atan(l.y,l.x)*7.,ang*9.));
vec3 iris=mix(vec3(.30,.13,.01),vec3(.90,.55,.10),smoothstep(1.2,.3,ang))*(.7+.55*rad);
float w=.14*sqrt(max(0.,1.-l.y*l.y/.6));
float pup=(1.-smoothstep(w-.02,w+.02,abs(l.x)))*step(.0,l.z);
vec3 alb=mix(iris,vec3(.002),pup);
alb=mix(alb,vec3(.01,.02,.008),smoothstep(1.15,1.45,ang));
vec3 col=light(vP,N,V,alb,.06,.07,1.);
col+=vec3(.9,1.,.92)*pow(max(dot(reflect(-V,N),normalize(uApex-vP)),0.),180.)*7.;
col+=vec3(.8,.95,.85)*pow(max(dot(reflect(-V,N),normalize(vec3(-.5,.6,.9))),0.),400.)*3.;
o=vec4(fin(col),1.);}
`;

  const TONGUE_VS = `
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
uniform mat4 uVP;
uniform vec3 uMouth,uF,uU,uL;
uniform float uExt,uT,uS;
out vec3 vP;out vec3 vN;
void main(){
float x=aP.x*uExt;
float wv=sin(aP.x*9.-uT*42.)*.03*aP.x*aP.x*uExt;
vec3 p=uMouth+(uF*(x*.34)+uU*(aP.y+wv-x*.025)+uL*aP.z*(.4+.6*uExt))*uS;
vP=p;vN=normalize(uF*aN.x+uU*aN.y+uL*aN.z);
gl_Position=uVP*vec4(p,1.);}
`;
  const TONGUE_FS = `
${LIGHT}
in vec3 vP;in vec3 vN;
void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);
vec3 col=light(vP,N,V,vec3(.07,.004,.012),.35,.04,1.);
o=vec4(fin(col),1.);}
`;

  const QUAD_VS = `
layout(location=0) in vec2 aQ;
void main(){gl_Position=vec4(aQ,.9999,1.);}
`;
  const BG_FS = `
uniform vec2 uApexS,uFootS;
uniform float uT;
void main(){
vec2 uv=(gl_FragCoord.xy-uView.xy)/uView.zw;
float asp=uView.z/uView.w;
vec3 c=vec3(.0010,.0019,.0015);
vec2 p=uv*vec2(asp,1.),a=uApexS*vec2(asp,1.),b=uFootS*vec2(asp,1.);
c+=vec3(.006,.026,.019)*exp(-length(p-a)*1.5);
vec2 ab=b-a;float h=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.5);
float w=mix(.05,.36,h);float dist=length(p-(a+ab*h));
float beam=exp(-pow(dist/w,2.)*1.6)*(1.-smoothstep(.7,1.4,h));
float ray=.6+.4*fbm(vec2(atan(p.x-a.x,a.y-p.y)*16.,uT*.04));
c+=vec3(.010,.042,.030)*beam*ray;
c+=vec3(.003,.007,.005)*fbm(uv*vec2(3.,2.)+vec2(uT*.01,0.));
o=vec4(fin(c),1.);}
`;

  const GROUND_VS = `
layout(location=0) in vec2 aQ;
uniform mat4 uVP;
out vec3 vP;
void main(){vP=vec3(aQ.x*7.,0.,aQ.y*7.);gl_Position=uVP*vec4(vP,1.);}
`;
  const GROUND_FS = `
${LIGHT}
uniform sampler2D uSp;
uniform int uRow,uSh,uStep;
uniform float uT;
in vec3 vP;
void main(){
vec2 x=vP.xz;
float n1=fbm(x*1.1+7.),n2=fbm(x*4.),n3=vn(x*34.),n4=vn(x*95.);
vec3 soil=mix(vec3(.020,.012,.006),vec3(.055,.036,.018),n2)*(.7+.6*n3);
float moss=smoothstep(.55,.68,n1+n3*.07);
vec3 mc=mix(vec3(.006,.018,.004),vec3(.03,.08,.014),clamp(n4*.7+n2*.5,0.,1.));
vec3 alb=mix(soil,mc,moss);
vec2 g=x*4.5;vec2 gi=floor(g);float pd=9.;vec2 pc=gi;
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=gi+vec2(i,j);vec2 oo=vec2(h12(c),h12(c+7.3));float d=length(g-c-oo);if(d<pd){pd=d;pc=c;}}
float pr=.08+.1*h12(pc+1.7);
float peb=smoothstep(pr,pr-.03,pd)*step(.7,h12(pc+3.1))*(1.-moss*.8);
alb=mix(alb,vec3(.075,.068,.055)*(.6+.7*h12(pc)),peb);
float hgt=n2*.5+n3*.25+peb*.8*sqrt(max(0.,1.-pd/pr))+moss*n4*.4;
vec3 P=vP+vec3(0.,hgt*.03,0.);
vec3 N=normalize(cross(dFdx(P),dFdy(P)));if(N.y<0.)N=-N;
float shd=1.,ao=1.;
for(int i=0;i<64;i++){if(i>=uSh)break;
vec4 s=texelFetch(uSp,ivec2(i*uStep,uRow),0);
vec3 c=s.xyz;float r=s.w;
float dg=max(length(x-c.xz)-r*.9,0.);
ao=min(ao,1.-.7*exp(-dg*dg/.012)*exp(-max(c.y-r,0.)*4.));
float t=c.y/max(uApex.y-c.y,.05);vec2 sp=c.xz+(c.xz-uApex.xz)*t;
float rs=r*(1.+t*.6)+c.y*.10;
shd=min(shd,1.-.8*smoothstep(rs,rs*.25,length(x-sp)));}
vec3 L=normalize(uApex-P);
float sp=spotf(P);
vec3 col=alb*vec3(.8,1.,.86)*uKey*1.5*sp*max(dot(N,L),0.)*shd*ao;
col+=alb*vec3(.02,.04,.03)*ao;
col+=moss*n4*n4*vec3(.03,.08,.015)*sp*shd;
float fall=1.-smoothstep(1.3,3.3,length((x-vec2(.15,-.1))*vec2(1.,1.25)));
o=vec4(fin(col)*fall,fall);}
`;

  const CONE_VS = `
layout(location=0) in vec2 aC;
uniform mat4 uVP;
uniform vec3 uApex;
uniform float uR;
out vec3 vP;out vec3 vN;out vec2 vC;
void main(){
float a=aC.x*6.2831853,h=aC.y;
vec3 base=vec3(cos(a)*uR,0.,sin(a)*uR)+vec3(uApex.x*.15,0.,uApex.z*.15);
vec3 p=mix(uApex,base,h);
vec3 sideT=normalize(base-uApex);
vN=normalize(vec3(cos(a),0.,sin(a))-sideT*dot(vec3(cos(a),0.,sin(a)),sideT));
vP=p;vC=aC;gl_Position=uVP*vec4(p,1.);}
`;
  const CONE_FS = `
uniform vec3 uCam;
uniform float uT,uI;
in vec3 vP;in vec3 vN;in vec2 vC;
void main(){
vec3 V=normalize(uCam-vP);
float nv=abs(dot(normalize(vN),V));
float h=vC.y;
float streak=.55+.45*vn(vec2(vC.x*42.,h*1.5-uT*.06))*vn(vec2(vC.x*17.+3.,uT*.03));
float a=pow(nv,2.2)*streak*smoothstep(0.,.25,h)*(1.-smoothstep(.55,1.,h))*(1.-.45*h);
vec3 c=vec3(.10,.30,.21)*a*uI*edge();
o=vec4(c,0.);}
`;

  const MIST_VS = `
layout(location=0) in vec2 aQ;
layout(location=1) in vec4 aS;
uniform mat4 uVP;
uniform vec3 uRt,uUp,uApex;
uniform float uT,uLoop,uMote;
out vec2 vQ;out vec3 vP;out float vA;
void main(){
float ph=6.2831853*uT/uLoop;
vec3 c;float sz;
if(uMote>.5){
float h=fract(aS.y+.06*sin(ph+aS.x*6.28));
float y=mix(.15,3.4,h);
float rr=sqrt(aS.z)*mix(.2,1.6,1.-y/3.6);
float an=aS.x*6.2831853+.25*sin(ph+aS.w*6.28);
c=vec3(uApex.x*.6+cos(an)*rr,y,uApex.z*.6+sin(an)*rr);
c+=vec3(.08*sin(ph*2.+aS.z*9.),0.,.08*cos(ph+aS.y*7.));
sz=mix(.006,.016,aS.w);
vA=(.45+.55*sin(ph*3.+aS.x*40.))*smoothstep(0.,.3,h)*(1.-smoothstep(.75,1.,h));
}else{
c=vec3(mix(-3.2,3.4,aS.x)+.55*sin(ph+aS.w*6.28),.05+aS.y*.5+.05*sin(ph*2.+aS.x*9.),mix(-2.6,1.9,aS.z)+.3*cos(ph+aS.y*6.28));
sz=mix(.55,1.35,aS.w);
vec2 dq=c.xz/vec2(1.85,1.6);float dl=length(dq);
if(dl<1.)c.xz=c.xz/max(dl,.05);
vA=(.5+.5*sin(ph+aS.z*6.28));
}
vec3 p=c+(uRt*aQ.x+uUp*aQ.y)*sz;
vQ=aQ;vP=p;gl_Position=uVP*vec4(p,1.);}
`;
  const MIST_FS = `
${LIGHT}
uniform float uMote,uI,uT;
in vec2 vQ;in vec3 vP;in float vA;
void main(){
float r=dot(vQ,vQ);
float sp=spotf(vP);
vec3 c;
if(uMote>.5){
float f=exp(-r*7.);
c=vec3(.55,1.,.75)*f*vA*(.02+sp)*.55;
}else{
float f=exp(-r*2.6)*(1.-smoothstep(.6,1.,r));
f*=smoothstep(.0,.35,vP.y)*(.55+.45*vn(vQ*1.7+vP.xz*.8+uT*.02));
c=mix(vec3(.016,.040,.032),vec3(.09,.20,.15),sp)*f*vA*uI;
}
o=vec4(c*edge(),0.);}
`;


  const OBJ_FS = `
${LIGHT}
uniform int uKind;
uniform mat3 uR;
uniform float uS,uT,uEnter;
uniform vec4 uWin;
uniform vec3 uRt,uUpv,uFwd;
uniform mat4 uVP;
float sdBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdB2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float sdC2(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float ext(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
vec2 U2(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 book(vec3 p){
float pages=sdBox(p-vec3(.03,0.,0.),vec3(.53,.72,.106),.012);
float fc=sdBox(p-vec3(.02,0.,.125),vec3(.565,.755,.021),.014);
float bc=sdBox(p-vec3(.02,0.,-.125),vec3(.565,.755,.021),.014);
float sp=max(max(length(p.xz-vec2(-.50,0.))-.146,p.x+.5),abs(p.y)-.755);
sp=smin(sp,min(fc,bc),.02);
float rib=sdBox(p-vec3(.12,-.80,0.),vec3(.028,.09,.004),.003);
return U2(U2(vec2(sp,1.),vec2(pages,2.)),vec2(rib,9.));}
vec2 wrench(vec3 p){
vec2 q=p.xy;
float handle=sdC2(q,vec2(-.44,0.),vec2(.30,0.),.072);
vec2 hq=q-vec2(.53,0.);
float head=length(hq)-.215;
vec2 jq=mat2(.966,.259,-.259,.966)*hq;
head=max(head,-sdB2(jq-vec2(.17,0.),vec2(.2,.082)));
vec2 rq=q-vec2(-.6,0.);
float ring=length(rq)-.165;
vec2 hx=abs(rq);ring=max(ring,-(max(hx.x*.866+hx.y*.5,hx.y)-.08));
float d2=smin(smin(handle,head,.09),ring,.09);
float groove=sdC2(q,vec2(-.34,0.),vec2(.22,0.),.026);
float d=ext(d2,p.z,.052,.02);
d=max(d,-(ext(groove,p.z-.06,.03,.005)));
return vec2(d,3.);}
vec2 pad(vec3 p){
vec2 q=p.xy;
float body=sdB2(q-vec2(0.,.03),vec2(.34,.1))-.17;
float g=min(length(q-vec2(-.42,-.2))-.235,length(q-vec2(.42,-.2))-.235);
float d2=smin(body,g,.17);
vec2 r=U2(vec2(ext(d2,p.z,.115,.095),4.),vec2(1e9,0.));
vec2 dp=q-vec2(-.37,.04);
float cr=min(sdB2(dp,vec2(.078,.027)),sdB2(dp,vec2(.027,.078)))-.008;
r=U2(r,vec2(ext(cr,p.z-.1,.035,.012),5.));
float bt=1e9;
bt=min(bt,length(p-vec3(.37,.115,.105))-.04);
bt=min(bt,length(p-vec3(.37,-.035,.105))-.04);
bt=min(bt,length(p-vec3(.295,.04,.105))-.04);
bt=min(bt,length(p-vec3(.445,.04,.105))-.04);
r=U2(r,vec2(bt,6.));
float st=min(length(q-vec2(-.15,-.16)),length(q-vec2(.15,-.16)))-.062;
r=U2(r,vec2(ext(st,p.z-.12,.04,.025),5.));
return r;}
vec2 seal(vec3 p){
vec2 q=p.xy;float a=atan(q.y,q.x);
float rr=.56+.028*cos(a*18.);
vec2 r=vec2(ext((length(q)-rr)*.8,p.z,.045,.025),7.);
float ring=length(vec2(length(q)-.43,p.z-.045))-.02;
r=U2(r,vec2(ring,8.));
float ck=min(sdC2(q,vec2(-.21,.0),vec2(-.07,-.15),.052),sdC2(q,vec2(-.07,-.15),vec2(.23,.2),.052));
r=U2(r,vec2(ext(ck,p.z-.05,.045,.02),8.));
vec2 l=mat2(.95,-.31,.31,.95)*(q-vec2(-.2,-.62));
vec2 rq=mat2(.95,.31,-.31,.95)*(q-vec2(.2,-.62));
float r1=max(sdB2(l,vec2(.1,.28)),(-.19-.9*abs(l.x)-l.y)*.7);
float r2=max(sdB2(rq,vec2(.1,.28)),(-.19-.9*abs(rq.x)-rq.y)*.7);
float rb=ext(min(r1,r2),p.z+.035,.012,.004);
r=U2(r,vec2(rb,9.));
return r;}
float land(vec3 q){vec3 n=normalize(q);float f=.5*(vn(n.xy*3.3+vec2(n.z*1.6,0.))+vn(n.zy*3.3+vec2(5.,n.x*1.6)));f+=.14*(vn(n.xz*7.+2.)-.5);return smoothstep(.6,.63,f);}
vec2 globe(vec3 p){
vec3 q=p-vec3(0.,.1,0.);
float s=(length(q)-.5-.007*land(q))*.9;
vec2 r=vec2(s,10.);
vec3 rq=vec3(.917*q.x+.398*q.y,-.398*q.x+.917*q.y,q.z);
vec3 n=vec3(.765,0.,.644);
float dn=dot(rq,n);
float mer=length(vec2(length(rq-n*dn)-.71,dn))-.017;
float piv=min(length(rq-vec3(0.,.71,0.)),length(rq-vec3(0.,-.71,0.)))-.032;
r=U2(r,vec2(min(mer,piv),7.));
vec3 pa=p-vec3(.283,-.551,0.),ba=vec3(-.283,-.25,0.);
float stem=length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-.03;
float base=ext(length(p.xz)-.3,p.y+.84,.03,.022);
r=U2(r,vec2(smin(stem,base,.04),7.));
return r;}
vec2 map(vec3 p){if(uKind==0)return book(p);if(uKind==1)return wrench(p);if(uKind==2)return pad(p);if(uKind==3)return seal(p);return globe(p);}
vec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float occ(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=4;i++){float h=.025*float(i);o+=(h-map(p+n*h).x)*s;s*=.6;}return clamp(1.-2.5*o,0.,1.);}
vec3 env(vec3 R){return mix(vec3(.006,.010,.008),vec3(.36,.74,.54),smoothstep(.3,.95,R.y))+vec3(.62,.44,.22)*smoothstep(.2,1.,R.z)*smoothstep(-.6,.3,R.y)*.45+vec3(.55,.34,.12)*smoothstep(.1,.9,-R.z)*.22+vec3(.02,.04,.03)*smoothstep(.2,-.6,R.y);}
vec3 metal(vec3 P,vec3 N,vec3 V,vec3 F0,float rough){
vec3 L=normalize(uApex-P),H=normalize(L+V);
float nl=max(dot(N,L),0.),nv=max(dot(N,V),1e-3),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
float a=rough*rough,a2=a*a,dd=nh*nh*(a2-1.)+1.,Dg=a2/(PI*dd*dd),k=a*.5;
float G=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));
vec3 c=vec3(.8,1.,.86)*uKey*spotf(P)*Dg*F*G/(4.*nl*nv+1e-3)*nl;
vec3 Fe=F0+(1.-F0)*pow(1.-nv,5.);
return c+env(reflect(-V,N))*Fe*mix(1.2,.55,rough);}
void main(){
vec2 uv=(gl_FragCoord.xy-uView.xy)/uView.zw;
vec3 rd=normalize(uFwd+uRt*mix(uWin.x,uWin.y,uv.x)+uUpv*mix(uWin.z,uWin.w,uv.y));
mat3 Rt=transpose(uR);
vec3 ro=Rt*uCam/uS,rdo=Rt*rd;
float b=dot(ro,rdo),c=dot(ro,ro)-1.25,h=b*b-c;
if(h<0.)discard;
float t=max(-b-sqrt(h),0.),tmax=-b+sqrt(h);
float pa=(uWin.y-uWin.x)/uView.z;
float best=1e9,bt=t;bool hit=false;
for(int i=0;i<96;i++){
vec2 m=map(ro+rdo*t);
float r=m.x/(t*pa);
if(r<best){best=r;bt=t;}
if(m.x<.0004*t){hit=true;bt=t;break;}
t+=m.x*.9;
if(t>tmax)break;}
float cov=hit?1.:clamp(1.-best,0.,1.);
if(cov<.01)discard;
vec3 po=ro+rdo*bt;
float mat=map(po).y;
vec3 no=nor(po);
float ao=occ(po,no);
vec3 P=uR*(po*uS),N=normalize(uR*no),V=normalize(uCam-P);
vec3 col;
if(mat==3.){vec3 F0=vec3(.62,.68,.66)*(.9+.12*vn(po.xy*vec2(6.,260.)));col=metal(P,N,V,F0,.24);}
else if(mat==7.){col=metal(P,N,V,vec3(.95,.64,.24)*(.88+.15*vn(po.xy*90.)),.34);}
else if(mat==8.){col=metal(P,N,V,vec3(1.,.74,.30),.16);}
else{
vec3 alb;float rough=.4,f0=.04;
if(mat==1.){
alb=vec3(.016,.075,.040)*(.75+.5*vn(po.xy*70.)*vn(po.yz*50.+3.));rough=.5;
float frame=abs(max(abs(po.x-.03)/.44,abs(po.y)/.62)-1.);
float band=(1.-smoothstep(.016,.026,abs(abs(po.y)-.5)))*step(po.x,-.4);
if((po.z>.13&&frame<.022)||band>.5){col=metal(P,N,V,vec3(.95,.68,.28),.25);col*=ao;o=vec4(fin(col)*cov*uEnter,cov*uEnter);vec4 cl=uVP*vec4(P,1.);gl_FragDepth=cl.z/cl.w*.5+.5;return;}
}
else if(mat==2.){alb=vec3(.60,.53,.38)*(.82+.18*sin(po.z*700.))*(.9+.1*vn(po.xy*30.));rough=.7;}
else if(mat==4.){alb=vec3(.012,.055,.032)*(.9+.2*vn(po.xy*120.));rough=.34;f0=.045;}
else if(mat==5.){alb=vec3(.008,.011,.01);rough=.45;}
else if(mat==6.){alb=vec3(.70,.42,.09);rough=.18;f0=.06;}
else if(mat==10.){vec3 q=po-vec3(0.,.1,0.);vec3 rq=vec3(.917*q.x+.398*q.y,-.398*q.x+.917*q.y,q.z);vec3 n=normalize(rq);float ld=land(q);
float lon=atan(n.z,n.x),lat=asin(clamp(n.y,-1.,1.));
float gr=min(abs(fract(lon/.5236+.5)-.5)*.5236*cos(lat),abs(fract(lat/.5236+.5)-.5)*.5236);
float line=(1.-smoothstep(.003,.009,gr))*(1.-ld);
alb=mix(vec3(.004,.04,.03)*(.85+.3*vn(n.xz*9.)),vec3(.36,.21,.05)*(.85+.25*vn(n.xy*24.+n.z*9.)),ld);
alb=mix(alb,vec3(.46,.33,.13),line*.55);
rough=mix(.18,.5,ld);f0=mix(.05,.04,ld);}
else{alb=vec3(.016,.15,.07)*(.75+.35*vn(po.xy*vec2(50.,220.)));rough=.65;}
col=light(P,N,V,alb,rough,f0,ao);}
col*=mix(.4,1.,ao);
o=vec4(fin(col)*cov*uEnter,cov*uEnter);
vec4 cl=uVP*vec4(P,1.);gl_FragDepth=clamp(cl.z/cl.w*.5+.5,0.,1.);}
`;
  const POOL_VS = `
layout(location=0) in vec2 aQ;
uniform mat4 uVP;
uniform float uY,uRad;
out vec2 vQ;
void main(){vQ=aQ;gl_Position=uVP*vec4(aQ.x*uRad,uY,aQ.y*uRad,1.);}
`;
  const POOL_FS = `
uniform float uI;
in vec2 vQ;
void main(){float r=dot(vQ,vQ);vec3 c=vec3(.03,.11,.075)*exp(-r*3.2)*uI;o=vec4(c*(1.-smoothstep(.6,1.,r))*edge(),0.);}
`;

  const P = {
    snake: prog(SNAKE_VS, SNAKE_FS),
    eye: prog(EYE_VS, EYE_FS),
    tongue: prog(TONGUE_VS, TONGUE_FS),
    bg: prog(QUAD_VS, BG_FS),
    ground: prog(GROUND_VS, GROUND_FS),
    cone: prog(CONE_VS, CONE_FS),
    mist: prog(MIST_VS, MIST_FS),
    obj: prog(QUAD_VS, OBJ_FS),
    pool: prog(POOL_VS, POOL_FS),
  };

  const vao = (attrs, index) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    for (const a of attrs) {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, a.data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(a.loc);
      gl.vertexAttribPointer(a.loc, a.size, gl.FLOAT, false, 0, 0);
      if (a.inst) gl.vertexAttribDivisor(a.loc, 1);
    }
    if (index) {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return v;
  };
  const grid = (cols, rows, fn, closed) => {
    const pos = [], idx = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) pos.push(...fn(j / cols, i / rows));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const a = i * (cols + 1) + j, b = a + cols + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return { pos: new Float32Array(pos), idx: new Uint16Array(idx), n: idx.length };
  };

  const ringS = count => {
    const M = 2000, cdf = [0];
    const dens = s => 1 + 4 * Math.exp(-(((1 - s) / 0.07) ** 2)) + 2.5 * Math.exp(-((s / 0.05) ** 2));
    for (let i = 1; i <= M; i++) cdf.push(cdf[i - 1] + dens(i / M));
    const out = [];
    let j = 0;
    for (let r = 0; r < count; r++) {
      const target = (r / (count - 1)) * cdf[M];
      while (j < M && cdf[j + 1] < target) j++;
      const f = (target - cdf[j]) / Math.max(cdf[j + 1] - cdf[j], 1e-9);
      out.push(clamp((j + f) / M, 0, 1));
    }
    return out;
  };
  const tubeGeo = (rings, segs) => {
    const s = ringS(rings);
    const g = grid(segs, rings - 1, (u, v) => [s[Math.round(v * (rings - 1))], u * TAU]);
    return g;
  };

  const RINGS = SMALL ? 460 : 760, SEGS = SMALL ? 30 : 44;
  const tube = tubeGeo(RINGS, SEGS);
  const snakeVao = vao([{ loc: 0, size: 2, data: tube.pos }], tube.idx);
  const sph = grid(28, 18, (u, v) => {
    const a = u * TAU, b = v * PI;
    return [Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)];
  });
  const eyeVao = vao([{ loc: 0, size: 3, data: sph.pos }], sph.idx);
  const quadVao = vao([{ loc: 0, size: 2, data: new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]) }], new Uint16Array([0, 1, 2, 2, 1, 3]));
  const coneG = grid(64, 16, (u, v) => [u, v]);
  const coneVao = vao([{ loc: 0, size: 2, data: coneG.pos }], coneG.idx);

  const tongueGeo = (() => {
    const pos = [], nor = [], idx = [];
    const strand = (path, r0, r1) => {
      const base = pos.length / 3, S = 7, n = path.length;
      for (let i = 0; i < n; i++) {
        const p = path[i], q = path[Math.min(i + 1, n - 1)], pr = path[Math.max(i - 1, 0)];
        const t = nrm(sub(q, pr)), u0 = nrm(sub([0, 1, 0], mul(t, t[1]))), w0 = cross(t, u0);
        const r = r0 + (r1 - r0) * (i / (n - 1));
        for (let j = 0; j <= S; j++) {
          const a = (j / S) * TAU, nn = add(mul(u0, Math.cos(a)), mul(w0, Math.sin(a)));
          pos.push(...add(p, mul(nn, r)));
          nor.push(...nn);
        }
      }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < S; j++) {
        const a = base + i * (S + 1) + j, b = a + S + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    };
    const stem = [], f1 = [], f2 = [];
    for (let i = 0; i <= 10; i++) stem.push([i / 10 * 0.62, 0, 0]);
    for (let i = 0; i <= 8; i++) {
      const x = 0.6 + i / 8 * 0.4, sp = ((x - 0.6) / 0.4) ** 1.2 * 0.045;
      f1.push([x, -sp * 0.2, sp]);
      f2.push([x, -sp * 0.2, -sp]);
    }
    strand(stem, 0.0085, 0.0065);
    strand(f1, 0.0062, 0.0018);
    strand(f2, 0.0062, 0.0018);
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(idx), n: idx.length };
  })();
  const tongueVao = vao([{ loc: 0, size: 3, data: tongueGeo.pos }, { loc: 1, size: 3, data: tongueGeo.nor }], tongueGeo.idx);

  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const MISTN = SMALL ? 36 : 70, MOTEN = SMALL ? 60 : 130;
  const seeds = n => { const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; };
  const qv = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), qi = new Uint16Array([0, 1, 2, 2, 1, 3]);
  const mistVao = vao([{ loc: 0, size: 2, data: qv }, { loc: 1, size: 4, data: seeds(MISTN), inst: 1 }], qi);
  const moteVao = vao([{ loc: 0, size: 2, data: qv }, { loc: 1, size: 4, data: seeds(MOTEN), inst: 1 }], qi);

  const NS = 512, ROWS = 18;
  const spTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, spTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, NS, ROWS, 0, gl.RGBA, gl.FLOAT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const R0 = 0.15, HEADLEN = 0.58, RATLEN = 0.3, RN = 0.09;
  const hW = a => 0.096 + 0.13 * sstep(0, 0.36, a) - 0.14 * Math.pow(clamp((a - 0.36) / 0.64, 0, 1), 1.2);
  const hT = a => 0.086 + 0.065 * sstep(0, 0.32, a) - 0.075 * sstep(0.32, 1.04, a);
  const radius = (x, L) => {
    if (x < RATLEN) {
      const u = x / RATLEN, f = (u * 7) % 1;
      return (0.034 + 0.034 * u) * (0.72 + 0.28 * Math.sqrt(Math.sin(PI * f))) * Math.sqrt(Math.min(1, x / 0.014));
    }
    const xh = L - HEADLEN, u = (x - RATLEN) / (xh - RATLEN);
    if (x >= xh) return RN;
    const grow = 0.05 + (R0 - 0.05) * (1 - Math.pow(1 - clamp(u / 0.3, 0, 1), 2.2));
    const neck = 1 - (1 - RN / R0) * sstep(0.62, 1, u);
    return grow * neck;
  };

  const catmull = (pts, ups, segs) => {
    const P = [], U = [];
    const lt = (a, b, ta, tb, t) => mix(a, b, tb === ta ? 0 : (t - ta) / (tb - ta));
    for (let i = 0; i < pts.length - 3; i++) {
      const p0 = pts[i], p1 = pts[i + 1], p2 = pts[i + 2], p3 = pts[i + 3];
      const t1 = Math.sqrt(len(sub(p1, p0))) || 1e-4, t2 = t1 + (Math.sqrt(len(sub(p2, p1))) || 1e-4), t3 = t2 + (Math.sqrt(len(sub(p3, p2))) || 1e-4);
      for (let j = 0; j < segs; j++) {
        const f = j / segs, t = t1 + (t2 - t1) * f;
        const a1 = lt(p0, p1, 0, t1, t), a2 = lt(p1, p2, t1, t2, t), a3 = lt(p2, p3, t2, t3, t);
        const b1 = lt(a1, a2, 0, t2, t), b2 = lt(a2, a3, t1, t3, t);
        P.push(lt(b1, b2, t1, t2, t));
        U.push(mix(ups[i + 1], ups[i + 2], f * f * (3 - 2 * f)));
      }
    }
    P.push(pts[pts.length - 2]);
    U.push(ups[ups.length - 2]);
    return [P, U];
  };

  const spineBuf = new Float32Array(NS * 4 * ROWS);
  const build = (ctrl, ups, head, row, ground = false, shake = 0, t = 0) => {
    const [P, U] = catmull(ctrl, ups, 10);
    for (let j = 1; j <= 24; j++) { P.push(add(head.p, mul(head.f, (j / 24) * HEADLEN))); U.push(head.u); }
    const cum = [0];
    for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + len(sub(P[i], P[i - 1])));
    const L = cum[cum.length - 1];
    const pos = [], up = [];
    let j = 0;
    for (let i = 0; i < NS; i++) {
      const x = (i / (NS - 1)) * L;
      while (j < P.length - 2 && cum[j + 1] < x) j++;
      const f = (x - cum[j]) / Math.max(cum[j + 1] - cum[j], 1e-9);
      pos.push(mix(P[j], P[j + 1], f));
      up.push(mix(U[j], U[j + 1], f));
    }
    if (ground) for (let i = 0; i < NS; i++) pos[i][1] = Math.max(pos[i][1], 0.62 * radius((i / (NS - 1)) * L, L) + 0.002);
    if (shake > 1e-3) {
      const zone = RATLEN + 0.3, s = shake * 0.03 * Math.sin(t * TAU * 21);
      for (let i = 0; i < NS; i++) {
        const x = (i / (NS - 1)) * L;
        if (x >= zone) break;
        const g = s * Math.pow(1 - x / zone, 1.5);
        pos[i] = [pos[i][0] + g * 0.85, pos[i][1], pos[i][2] + g * 0.53];
      }
    }
    const sHead = (L - HEADLEN) / L, iHead = Math.floor(sHead * (NS - 1));
    const T = [], Dd = [];
    for (let i = 0; i < NS; i++) {
      const t = i > iHead ? head.f : nrm(sub(pos[Math.min(i + 1, NS - 1)], pos[Math.max(i - 1, 0)]));
      T.push(t);
      const u = i > iHead ? head.u : up[i];
      Dd.push(nrm(sub(u, mul(t, dot(u, t)))));
    }
    for (let pass = 0; pass < 6; pass++) for (let i = 1; i < Math.min(iHead, NS - 1); i++) {
      const d = nrm(add(add(Dd[i - 1], mul(Dd[i], 2)), Dd[i + 1]));
      Dd[i] = nrm(sub(d, mul(T[i], dot(d, T[i]))));
    }
    let k = 0;
    const o = row * NS * 4;
    for (let i = 0; i < NS; i++) {
      const x = (i / (NS - 1)) * L, r = radius(x, L);
      if (i > 0) k += (L / (NS - 1)) / Math.max(x >= L - HEADLEN ? RN : r, 0.03);
      const l = cross(T[i], Dd[i]);
      spineBuf.set([pos[i][0], pos[i][1], pos[i][2], r], o + i * 4);
      spineBuf.set([Dd[i][0], Dd[i][1], Dd[i][2], k], o + NS * 4 + i * 4);
      spineBuf.set([l[0], l[1], l[2], 0], o + NS * 8 + i * 4);
    }
    return { L, sHead, sRat: RATLEN / L, pos };
  };

  const st = {
    yaw: 0, pitch: 0, vy: 0, vp: 0, dragging: false, lastDrag: -1e9,
    look: [0, 0], lookT: [0, 0], shake: 0, shakeT: 0, hover: false,
    scroll: 0, px: -1, py: -1, tongue: 0, nextFlick: 2.2, flickAt: -9,
  };
  const BASE = { yaw: -0.42, pitch: 0.17, target: [0.0, 0.6, 0.12], dist: 5.9 };

  const POSE = (() => {
    const out = [];
    const add_ = (p, u) => out.push([p, u]);
    add_([1.52, 0.98, -0.36], [-0.6, 0.2, 0.8]);
    add_([1.52, 0.82, -0.4], [-0.6, 0.25, 0.8]);
    add_([1.5, 0.6, -0.5], [-0.5, 0.4, 0.8]);
    add_([1.42, 0.36, -0.64], [-0.3, 0.7, 0.6]);
    add_([1.24, 0.14, -0.82], [0, 0.9, 0.4]);
    const th0 = -55, turns = 2.75;
    for (let th = th0; th >= th0 - turns * 360; th -= 22) {
      const a = th * PI / 180, u = (th0 - th) / 360;
      const w = 0.04 * Math.sin((2 * th + 70) * PI / 180);
      const lift = 0.12 * Math.max(0, u - 0.75);
      add_([(1.42 - 0.27 * u + w) * Math.cos(a), lift > 0 ? 0.62 * R0 + lift : 0, (1.16 - 0.27 * u + w) * Math.sin(a)], [0, 1, 0]);
    }
    add_([0.3, 0.66, 0.5], [0, 0.55, -1]);
    add_([0.04, 0.94, 0.6], [0.15, 0.3, -1]);
    add_([0.22, 1.18, 0.6], [-0.1, 0.35, -1]);
    add_([0.26, 1.38, 0.72], [0, 0.6, -0.8]);
    return out;
  })();
  const HEADPOS = [0.04, 1.56, 0.8], HEADDIR = nrm([-0.9, -0.08, 0.42]);
  const pose = (t, look) => {
    const w = TAU / LOOP;
    const ctrl = [], ups = [];
    const n = POSE.length;
    const breath = Math.sin(t * w * 2);
    POSE.forEach(([p, u], i) => {
      let [x, y, z] = p;
      const f = i / (n - 1);
      if (i >= 5 && i < n - 4) {
        const ph = f * 11;
        x += 0.018 * Math.sin(t * w + ph);
        z += 0.014 * Math.cos(t * w + ph * 1.3);
        if (y > 0) y += 0.006 * breath;
      }
      if (i < 5) {
        const k = 1 - i / 5;
        const sh = 0.025 * Math.sin(t * w * 2 + 0.6) * k;
        x += sh * 0.8; z += sh * 0.5;
      }
      if (i >= n - 4) { const k = (i - n + 5) / 5; x += 0.035 * Math.sin(t * w + 0.4) * k; y += 0.022 * Math.sin(t * w * 2 + 1.3) * k; z += 0.02 * Math.cos(t * w + 0.9) * k; }
      ctrl.push([x, y, z]);
      ups.push(nrm(u));
    });
    ctrl.unshift(add(ctrl[0], sub(ctrl[0], ctrl[1])));
    ups.unshift(ups[0]);
    let F = rotY(HEADDIR, look[0] * 0.5);
    F = nrm(rotAxis(F, nrm(cross(F, [0, 1, 0])), -look[1] * 0.28));
    const bob = [0.035 * Math.sin(t * w + 0.4), 0.024 * Math.sin(t * w * 2 + 1.3), 0.025 * Math.cos(t * w + 0.9)];
    const H = add(add(HEADPOS, bob), [look[0] * 0.05, -look[1] * 0.035, 0]);
    const U = nrm(sub([0, 1, 0], mul(F, F[1])));
    ctrl.push(H); ups.push(U);
    ctrl.push(add(H, mul(F, 0.3))); ups.push(U);
    return { ctrl, ups, head: { p: H, f: F, u: U } };
  };

  let cw = 0, ch = 0;
  const resize = () => {
    const w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
    if (w !== cw || h !== ch) { cv.width = cw = w; cv.height = ch = h; }
  };

  const BG = [5 / 255, 8 / 255, 6 / 255];
  const view = el => {
    const r = el.getBoundingClientRect(), H = cv.clientHeight;
    return { x: r.left * dpr, y: (H - r.bottom) * dpr, w: r.width * dpr, h: r.height * dpr, r };
  };
  const camFrame = (v, base, el) => {
    const pos = getComputedStyle(el).getPropertyValue('--focus').trim().split(/\s+/).map(parseFloat);
    const fx = isNaN(pos[0]) ? 0.5 : pos[0], fy = isNaN(pos[1]) ? 0.5 : pos[1];
    const A0 = 16 / 9, ty0 = Math.tan((28 * PI) / 360), tx0 = ty0 * A0;
    const l0 = -0.7 * 2 * tx0, r0 = 0.3 * 2 * tx0, b0 = -0.46 * 2 * ty0, t0 = 0.54 * 2 * ty0;
    const W0 = r0 - l0, H0 = t0 - b0, A = v.w / v.h;
    let l, r, b, t;
    if (A > A0) { const h = W0 / A; l = l0; r = r0; t = t0 - (H0 - h) * fy; b = t - h; }
    else { const w = H0 * A; l = l0 + (W0 - w) * fx; r = l + w; b = b0; t = t0; }
    const yaw = base.yaw + st.yaw + st.scroll * 0.75, pitch = clamp(base.pitch + st.pitch + st.scroll * 0.22, -0.05, 0.75);
    const tg = base.target;
    const eye = add(tg, mul([Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)], base.dist * (1 + st.scroll * 0.08)));
    const n = 0.1, f = 40;
    const proj = frustum(l * n, r * n, b * n, t * n, n, f);
    const vm = lookAt(eye, tg, [0, 1, 0]);
    const fwd = nrm(sub(tg, eye)), rt = nrm(cross(fwd, [0, 1, 0])), up = cross(rt, fwd);
    return { vp: mm(proj, vm), eye, fwd, rt, up, win: [l, r, b, t] };
  };
  const project = (vp, p, v) => {
    const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
    const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
    const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    return [v.r.left + (x / w * 0.5 + 0.5) * v.r.width, v.r.top + (0.5 - y / w * 0.5) * v.r.height];
  };

  const APEX = [0.3, 4.6, 0.3], CONEDIR = nrm([-0.05, -1, -0.02]);
  const common = (pr, v, fade) => {
    gl.useProgram(pr.p);
    const u = pr.u;
    if (u.uView) gl.uniform4f(u.uView, v.x, v.y, v.w, v.h);
    if (u.uFade) gl.uniform4f(u.uFade, fade[0], fade[1], fade[2], fade[3]);
    if (u.uBg) gl.uniform3f(u.uBg, BG[0], BG[1], BG[2]);
  };

  const tf = (M, p) => [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]];
  const td = (M, d) => nrm([M[0] * d[0] + M[4] * d[1] + M[8] * d[2], M[1] * d[0] + M[5] * d[1] + M[9] * d[2], M[2] * d[0] + M[6] * d[1] + M[10] * d[2]]);
  let apex = APEX, coneDir = CONEDIR, coneCos = [Math.cos(0.5), Math.cos(0.14)];
  const lightU = (pr, cam, key) => {
    const u = pr.u;
    if (u.uCam) gl.uniform3fv(u.uCam, cam.eye);
    if (u.uApex) gl.uniform3fv(u.uApex, apex);
    if (u.uConeDir) gl.uniform3fv(u.uConeDir, coneDir);
    if (u.uCone) gl.uniform2f(u.uCone, coneCos[0], coneCos[1]);
    if (u.uKey) gl.uniform1f(u.uKey, key);
  };
  const clipView = v => {
    gl.viewport(v.x, v.y, v.w, v.h);
    gl.enable(gl.SCISSOR_TEST);
    const sx = Math.max(0, Math.floor(v.x)), sy = Math.max(0, Math.floor(v.y));
    gl.scissor(sx, sy, Math.max(0, Math.min(cw, Math.ceil(v.x + v.w)) - sx), Math.max(0, Math.min(ch, Math.ceil(v.y + v.h)) - sy));
    gl.clear(gl.DEPTH_BUFFER_BIT);
  };

  const drawSnake = (cam, v, fade, key, row, sp, head, M, S, tongue, t, lift, aoN = 0) => {
    common(P.snake, v, fade);
    lightU(P.snake, cam, key);
    const u = P.snake.u;
    gl.uniformMatrix4fv(u.uVP, false, cam.vp);
    gl.uniformMatrix4fv(u.uM, false, M);
    gl.uniform1i(u.uSp, 0);
    gl.uniform1i(u.uRow, row);
    gl.uniform1f(u.uHead, sp.sHead);
    gl.uniform1f(u.uRat, sp.sRat);
    gl.uniform1f(u.uBreath, 1 + 0.028 * Math.sin((t * TAU) / LOOP * 2));
    gl.uniform1f(u.uT, t);
    gl.uniform1f(u.uLift, lift);
    gl.uniform1i(u.uAoN, aoN);
    gl.bindVertexArray(snakeVao);
    gl.drawElements(gl.TRIANGLES, tube.n, gl.UNSIGNED_SHORT, 0);
    const h = head, lat = cross(h.f, h.u);
    common(P.eye, v, fade);
    lightU(P.eye, cam, key);
    gl.uniformMatrix4fv(P.eye.u.uVP, false, cam.vp);
    gl.bindVertexArray(eyeVao);
    const a = 0.56, ex = 0.848 * hW(a) * 0.86, ey = 0.76 * hT(a) * 0.86 + 0.014;
    for (const sd of [-1, 1]) {
      const c = add(add(add(h.p, mul(h.f, a * HEADLEN)), mul(lat, ex * sd)), mul(h.u, ey));
      const z = nrm(add(add(mul(lat, sd * 0.85), mul(h.f, 0.42)), mul(h.u, 0.3)));
      const x = nrm(cross(h.u, z)), y = cross(z, x), r = 0.036;
      gl.uniformMatrix4fv(P.eye.u.uM, false, mm(M, basis(mul(x, r), mul(y, r), mul(z, r), c)));
      gl.drawElements(gl.TRIANGLES, sph.n, gl.UNSIGNED_SHORT, 0);
    }
    if (tongue > 0.01) {
      common(P.tongue, v, fade);
      lightU(P.tongue, cam, key);
      const tu = P.tongue.u;
      gl.uniformMatrix4fv(tu.uVP, false, cam.vp);
      gl.uniform3fv(tu.uMouth, tf(M, add(add(h.p, mul(h.f, HEADLEN * 0.94)), mul(h.u, -0.03))));
      gl.uniform3fv(tu.uF, td(M, h.f));
      gl.uniform3fv(tu.uU, td(M, h.u));
      gl.uniform3fv(tu.uL, td(M, lat));
      gl.uniform1f(tu.uExt, tongue);
      gl.uniform1f(tu.uT, t);
      gl.uniform1f(tu.uS, S);
      gl.bindVertexArray(tongueVao);
      gl.drawElements(gl.TRIANGLES, tongueGeo.n, gl.UNSIGNED_SHORT, 0);
    }
  };

  const drawMist = (cam, v, fade, key, t, mistI, motes) => {
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.depthMask(false);
    common(P.mist, v, fade);
    lightU(P.mist, cam, key);
    const mu = P.mist.u;
    gl.uniformMatrix4fv(mu.uVP, false, cam.vp);
    gl.uniform3fv(mu.uRt, cam.rt);
    gl.uniform3fv(mu.uUp, cam.up);
    gl.uniform1f(mu.uT, t);
    gl.uniform1f(mu.uLoop, LOOP);
    gl.uniform1f(mu.uI, mistI);
    if (mistI > 0) {
      gl.uniform1f(mu.uMote, 0);
      gl.bindVertexArray(mistVao);
      gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, MISTN);
    }
    gl.uniform1f(mu.uMote, 1);
    gl.bindVertexArray(moteVao);
    gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, motes);
  };

  let lastSpine = null, lastCam = null, lastView = null, lastHead = null;
  const drawHero = (t, v) => {
    apex = APEX; coneDir = CONEDIR; coneCos = [Math.cos(0.43), Math.cos(0.1)];
    const fade = [0, 0, Math.min(220 * dpr, v.h * 0.25), hero.offsetTop > 20 ? Math.min(160 * dpr, v.h * 0.2) : 0];
    const cam = camFrame(v, BASE, hero);
    lastCam = cam;
    lastView = v;
    const ps = pose(t, st.look);
    const sp = build(ps.ctrl, ps.ups, ps.head, 0, true, st.shake, t);
    lastSpine = sp;
    lastHead = ps.head;
    gl.bindTexture(gl.TEXTURE_2D, spTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NS, 3, gl.RGBA, gl.FLOAT, spineBuf, 0);
    clipView(v);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    const apexS = project(cam.vp, APEX, v), footS = project(cam.vp, [0.1, 0.3, 0], v);
    common(P.bg, v, fade);
    gl.uniform2f(P.bg.u.uApexS, (apexS[0] - v.r.left) / v.r.width, 1 - (apexS[1] - v.r.top) / v.r.height);
    gl.uniform2f(P.bg.u.uFootS, (footS[0] - v.r.left) / v.r.width, 1 - (footS[1] - v.r.top) / v.r.height);
    gl.uniform1f(P.bg.u.uT, t);
    gl.bindVertexArray(quadVao);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    const key = 1.75;
    common(P.ground, v, fade);
    lightU(P.ground, cam, key);
    gl.uniformMatrix4fv(P.ground.u.uVP, false, cam.vp);
    gl.uniform1i(P.ground.u.uSp, 0);
    gl.uniform1i(P.ground.u.uRow, 0);
    const shN = SMALL ? 28 : 56;
    gl.uniform1i(P.ground.u.uSh, shN);
    gl.uniform1i(P.ground.u.uStep, Math.floor(NS / shN));
    gl.uniform1f(P.ground.u.uT, t);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(quadVao);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.BLEND);
    drawSnake(cam, v, fade, key, 0, sp, ps.head, ID, 1, st.tongue, t, 0, SMALL ? 20 : 40);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.depthMask(false);
    common(P.cone, v, fade);
    gl.uniformMatrix4fv(P.cone.u.uVP, false, cam.vp);
    gl.uniform3fv(P.cone.u.uApex, APEX);
    gl.uniform3fv(P.cone.u.uCam, cam.eye);
    gl.uniform1f(P.cone.u.uR, 1.75);
    gl.uniform1f(P.cone.u.uT, t);
    gl.uniform1f(P.cone.u.uI, 1);
    gl.bindVertexArray(coneVao);
    gl.drawElements(gl.TRIANGLES, coneG.n, gl.UNSIGNED_SHORT, 0);
    drawMist(cam, v, fade, key, t, 1, MOTEN);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.disable(gl.SCISSOR_TEST);
  };

  const OS = 0.5;
  const ell = (cx, rx, rz, phi, y) => [cx + rx * Math.cos(phi), y, rz * Math.sin(phi)];
  const coil = (kind, t, look, ph) => {
    const ctrl = [], ups = [], w = TAU / LOOP;
    const push = (p, u) => { ctrl.push(mul(p, 1 / OS)); ups.push(nrm(u)); };
    const br = 0.012 * Math.sin(t * w + ph);
    let H, F;
    if (kind === 0) {
      const tail = [[-1.02, -0.12, -0.1], [-0.99, -0.2, -0.12], [-0.96, -0.28, -0.14], [-0.9, -0.38, -0.16], [-0.83, -0.45, -0.15]];
      push(add(tail[0], [-0.03, 0.12, 0]), [-1, 0.2, 0]);
      tail.forEach(p => push(add(p, [0, 0, br]), [-0.4, 0.6, -0.6]));
      const a = PI + 0.3, b = PI / 2 - TAU, n = 18;
      for (let i = 0; i <= n; i++) {
        const f = i / n, phi = a + (b - a) * f, rx = 0.705 + br, rz = 0.24 + br * 0.5;
        push(ell(-0.03, rx, rz, phi, -0.42 + 0.78 * f), [Math.cos(phi) / rx, 0.05, Math.sin(phi) / rz]);
      }
      push([0.2, 0.46, 0.28], [0.1, 0.4, 1]);
      push([0.3, 0.68, 0.36], [0.2, 0.3, -1]);
      push([0.22, 0.86, 0.42], [0, 0.7, -0.7]);
      H = [0.06, 0.94, 0.46]; F = [-0.42, -0.12, 1];
    } else if (kind === 1) {
      const tail = [[-0.66, -0.5, 0.14], [-0.63, -0.42, 0.14], [-0.6, -0.34, 0.13], [-0.53, -0.25, 0.11], [-0.44, -0.18, 0.07]];
      push(add(tail[0], [-0.02, -0.12, 0]), [-1, 0, 0.3]);
      tail.forEach(p => push(add(p, [br, 0, 0]), [-0.6, 0.2, 0.8]));
      const n = 30, a = PI, b = PI + 2.5 * TAU;
      for (let i = 0; i <= n; i++) {
        const f = i / n, phi = a + (b - a) * f;
        push([-0.34 + 0.52 * f, (0.148 + br * 0.3) * Math.cos(phi), (0.13 + br * 0.3) * Math.sin(phi)], [0, Math.cos(phi), Math.sin(phi)]);
      }
      push([0.27, 0.3, 0.1], [0, 0.5, -1]);
      push([0.36, 0.48, 0.18], [0, 0.6, -0.8]);
      H = [0.3, 0.58, 0.3]; F = [-0.45, -0.2, 1];
    } else if (kind === 2) {
      const tail = [[-0.86, -0.66, 0.0], [-0.81, -0.6, -0.02], [-0.76, -0.54, -0.04], [-0.66, -0.45, -0.12], [-0.5, -0.36, -0.2]];
      push(add(tail[0], [-0.06, -0.08, 0.02]), [-0.5, 0.5, 0.7]);
      tail.forEach(p => push(add(p, [0, br, 0]), [-0.3, 0.6, 0.7]));
      push([-0.25, -0.22, -0.24], [0, 0.4, -1]);
      push([0.05, -0.05, -0.25], [0, 0.4, -1]);
      push([0.38, 0.08, -0.24], [0.2, 0.4, -1]);
      push([0.62, 0.22, -0.16], [0.6, 0.4, -0.6]);
      push([0.68, 0.4, -0.02], [0.8, 0.5, 0]);
      push([0.56, 0.54, 0.12], [0.4, 0.6, -0.6]);
      H = [0.38, 0.58, 0.24]; F = [-0.6, -0.22, 0.8];
    } else if (kind === 4) {
      const tail = [[-0.97, 0.06, 0.2], [-0.93, -0.06, 0.19], [-0.88, -0.17, 0.17], [-0.8, -0.26, 0.15], [-0.68, -0.3, 0.12]];
      push(add(tail[0], [-0.02, 0.12, 0.01]), [-0.6, -0.2, 0.8]);
      tail.forEach(p => push(add(p, [0, br, 0]), [-0.5, 0.3, 0.8]));
      const a = PI * 0.95, b = a - 2.6 * PI, n = 30, Rg = 0.592 + br * 0.3;
      for (let i = 0; i <= n; i++) {
        const f = i / n, phi = a + (b - a) * f, la = -0.62 + 1.24 * f;
        const d = [Math.cos(phi) * Math.cos(la), Math.sin(la), Math.sin(phi) * Math.cos(la)];
        push(add([0, 0.1, 0], mul(d, Rg)), d);
      }
      push([0.14, 0.62, 0.5], [0.2, 0.5, -0.8]);
      push([0.04, 0.78, 0.52], [0, 0.6, -0.8]);
      H = [-0.04, 0.86, 0.54]; F = [-0.45, -0.16, 1];
    } else {
      const tail = [[-0.52, -0.95, 0.05], [-0.47, -0.88, 0.04], [-0.42, -0.81, 0.03], [-0.38, -0.73, 0.02], [-0.33, -0.66, 0.01]];
      push(add(tail[0], [-0.05, -0.1, 0.02]), [-1, -0.3, 0.3]);
      tail.forEach(p => push(add(p, [0, 0, br]), [-0.85, 0.3, 0.4]));
      const a = -PI / 2 - 0.55, b = PI / 2 + 0.62, n = 24, R = 0.668;
      for (let i = 0; i <= n; i++) {
        const f = i / n, phi = a + (b - a) * f, r = R + br * 0.4;
        push([r * Math.cos(phi), r * Math.sin(phi), 0.012 * Math.sin(f * PI)], [Math.cos(phi), Math.sin(phi), 0.12]);
      }
      push([-0.42, 0.62, 0.12], [-0.4, 0.6, -0.7]);
      push([-0.4, 0.74, 0.26], [0, 0.7, -0.7]);
      H = [-0.3, 0.8, 0.38]; F = [0.35, -0.3, 1];
    }
    F = rotY(nrm(F), look[0] * 0.55);
    F = nrm(rotAxis(F, nrm(cross(F, [0, 1, 0])), -look[1] * 0.3));
    const U = nrm(sub([0, 1, 0], mul(F, F[1])));
    H = add(H, [0.018 * Math.sin(t * w * 2 + ph), 0.015 * Math.sin(t * w + ph), 0]);
    push(H, U);
    push(add(H, mul(F, 0.15)), U);
    return { ctrl, ups, head: { p: mul(H, 1 / OS), f: F, u: U } };
  };

  const KINDS = { learn: 0, tools: 1, projects: 2, proofs: 3, elsewhere: 4 };
  const views = CAP && Q.get('solo') && Q.get('solo') !== 'hero'
    ? [D.querySelector(`[data-gl="${Q.get('solo')}"]`)].filter(Boolean)
    : CAP ? [] : [...D.querySelectorAll('[data-gl]')].filter(e => e !== hero && e.dataset.gl in KINDS);
  const objs = views.map((el, i) => ({ el, kind: KINDS[el.dataset.gl], vis: false, enter: 0, look: [0, 0], lookT: [0, 0], tilt: [0, 0], hov: false, flickAt: -9, next: 1 + i * 0.9 + rnd() * 2, ph: i * 1.7, spin: 0 }));
  const OCAM = { dist: 4.55, fov: 30 };
  const drawObj = (ob, t, dt) => {
    const v = view(ob.el);
    if (v.r.bottom < -40 || v.r.top > cv.clientHeight + 40) return;
    const fade = [0, 0, 0, 0];
    const asp = v.w / v.h, ty = Math.tan((OCAM.fov * PI) / 360), tx = ty * asp;
    const eye = [0, 0.55, OCAM.dist];
    const fwd = nrm(sub([0, 0.02, 0], eye)), rt = nrm(cross(fwd, [0, 1, 0])), up = cross(rt, fwd);
    const n = 0.1, f = 30;
    const vp = mm(frustum(-tx * n, tx * n, -ty * n, ty * n, n, f), lookAt(eye, [0, 0.02, 0], [0, 1, 0]));
    const cam = { vp, eye, fwd, rt, up };
    const e = ob.enter, ee = 1 - Math.pow(1 - e, 3);
    const mid = (v.r.top + v.r.height / 2) / cv.clientHeight - 0.5;
    const yaw = (ob.fixed !== undefined ? ob.fixed : 0.42 * Math.sin(t * 0.32 + ob.ph) - mid * 1.1) + ob.tilt[0] * 0.45 + (1 - ee) * 1.4 + ob.spin;
    const pit = 0.08 + ob.tilt[1] * 0.22 - mid * 0.25;
    const sc = 0.86 + 0.14 * ee;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), spp = Math.sin(pit);
    const Rm = [cy, sy * spp, -sy * cp, 0, cp, spp, sy, -cy * spp, cy * cp];
    const M = new Float32Array([Rm[0] * sc, Rm[1] * sc, Rm[2] * sc, 0, Rm[3] * sc, Rm[4] * sc, Rm[5] * sc, 0, Rm[6] * sc, Rm[7] * sc, Rm[8] * sc, 0, 0, 0, 0, 1]);
    apex = [0.4, 3.4, 1.2]; coneDir = nrm(sub([0, 0, 0], apex)); coneCos = [Math.cos(0.42), Math.cos(0.05)];
    const key = 2.6 * (0.35 + 0.65 * ee);
    clipView(v);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    common(P.pool, v, [v.w * 0.22, v.w * 0.22, v.h * 0.26, v.h * 0.26]);
    gl.uniformMatrix4fv(P.pool.u.uVP, false, vp);
    gl.uniform1f(P.pool.u.uY, -1.02);
    gl.uniform1f(P.pool.u.uRad, 1.5);
    gl.uniform1f(P.pool.u.uI, ee);
    gl.bindVertexArray(quadVao);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    const ps = coil(ob.kind, t, ob.look, ob.ph);
    const row = 3 + ob.kind * 3;
    const sp = build(ps.ctrl, ps.ups, ps.head, row);
    gl.bindTexture(gl.TEXTURE_2D, spTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, NS, 3, gl.RGBA, gl.FLOAT, spineBuf, row * NS * 4);
    const SM = mm(M, basis([OS, 0, 0], [0, OS, 0], [0, 0, OS], [0, 0, 0]));
    if (e > 0.02) drawSnake(cam, v, fade, key, row, sp, ps.head, SM, OS * sc, tongueOf(ob, t), t, -5);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    common(P.obj, v, fade);
    lightU(P.obj, cam, key);
    const u = P.obj.u;
    gl.uniform1i(u.uKind, ob.kind);
    gl.uniformMatrix3fv(u.uR, false, new Float32Array(Rm));
    gl.uniform1f(u.uS, sc);
    gl.uniform1f(u.uT, t);
    gl.uniform1f(u.uEnter, Math.min(1, e * 2));
    gl.uniform4f(u.uWin, -tx, tx, -ty, ty);
    gl.uniform3fv(u.uRt, rt);
    gl.uniform3fv(u.uUpv, up);
    gl.uniform3fv(u.uFwd, fwd);
    gl.uniformMatrix4fv(u.uVP, false, vp);
    gl.bindVertexArray(quadVao);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    drawMist(cam, v, fade, key, t, 0, SMALL ? 30 : 60);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.disable(gl.SCISSOR_TEST);
  };
  const tongueOf = (ob, t) => {
    const d = t - ob.flickAt;
    if (d < 0 || d > 0.95) return 0;
    if (d < 0.12) return sstep(0, 0.12, d);
    if (d < 0.75) return 1;
    return 1 - sstep(0.75, 0.95, d);
  };

  const flick = t => {
    const d = t - st.flickAt;
    if (d < 0 || d > 0.95) return 0;
    if (d < 0.12) return sstep(0, 0.12, d);
    if (d < 0.75) return 1;
    return 1 - sstep(0.75, 0.95, d);
  };

  const update = (t, dt) => {
    if (CAP) return;
    if (t > st.nextFlick) { st.flickAt = t; st.nextFlick = t + 3.2 + rnd() * 3.8; }
    st.tongue = flick(t);
    if (!st.dragging) {
      st.yaw += st.vy * dt; st.pitch += st.vp * dt;
      st.vy *= Math.exp(-dt * 3.2); st.vp *= Math.exp(-dt * 3.2);
      if (performance.now() - st.lastDrag > 3500) {
        const k = 1 - Math.exp(-dt * 0.9);
        st.yaw += (Math.atan2(Math.sin(-st.yaw), Math.cos(-st.yaw))) * k;
        st.pitch -= st.pitch * k;
      }
    }
    st.pitch = clamp(st.pitch, -0.2, 0.5);
    st.scroll = clamp(W.scrollY / Math.max(hero.offsetHeight, 1), 0, 1.4);
    if (st.px >= 0 && lastCam && lastView && lastHead && visible) {
      const hs = project(lastCam.vp, lastHead.p, lastView);
      st.lookT = [clamp((st.px - hs[0]) / (lastView.r.width * 0.45), -1, 1), clamp((st.py - hs[1]) / (lastView.r.height * 0.5), -1, 1)];
      let best = 1e9;
      const pts = lastSpine.pos;
      for (let i = 0; i < pts.length; i += 6) {
        const q = project(lastCam.vp, pts[i], lastView);
        best = Math.min(best, Math.hypot(q[0] - st.px, q[1] - st.py));
      }
      st.hover = best < 46;
    }
    const k = 1 - Math.exp(-dt * 3);
    st.look[0] += (st.lookT[0] - st.look[0]) * k;
    st.look[1] += (st.lookT[1] - st.look[1]) * k;
    st.shake += ((st.hover ? 1 : 0) - st.shake) * (1 - Math.exp(-dt * (st.hover ? 9 : 2.5)));
    for (const ob of objs) {
      if (!ob.vis) continue;
      ob.enter = Math.min(1, ob.enter + dt / 1.6);
      if (t > ob.next) { ob.flickAt = t; ob.next = t + 4 + rnd() * 5; }
      if (st.px >= 0) {
        const r = ob.el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
        const near = st.px > r.left - 60 && st.px < r.right + 60 && st.py > r.top - 60 && st.py < r.bottom + 60;
        if (near && !ob.hov && t - ob.flickAt > 1.2) { ob.flickAt = t; ob.spin += 0; }
        ob.hov = near;
        ob.lookT = [clamp((st.px - cx) / (innerWidth * 0.4), -1, 1), clamp((st.py - cy) / (innerHeight * 0.5), -1, 1)];
        const tt = near ? [clamp((st.px - cx) / (r.width * 0.5), -1, 1), clamp((st.py - cy) / (r.height * 0.5), -1, 1)] : [0, 0];
        ob.tilt[0] += (tt[0] - ob.tilt[0]) * (1 - Math.exp(-dt * 4));
        ob.tilt[1] += (tt[1] - ob.tilt[1]) * (1 - Math.exp(-dt * 4));
      }
      ob.look[0] += (ob.lookT[0] - ob.look[0]) * k;
      ob.look[1] += (ob.lookT[1] - ob.look[1]) * k;
    }
  };

  let visible = !CAP || !Q.get('solo') || Q.get('solo') === 'hero', running = false, raf = 0, last = 0, t0 = performance.now(), first = true;
  let acc = 0, frames = 0;
  const frame = now => {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const t = (now - t0) / 1000;
    acc += dt; frames++;
    if (acc > 1.2) {
      const avg = acc / frames;
      if (avg > 0.024 && dpr > (SMALL ? 0.75 : 1)) dpr = Math.max(SMALL ? 0.75 : 1, dpr - 0.25);
      acc = 0; frames = 0;
    }
    update(t, dt);
    render(t, dt);
    if (running) raf = requestAnimationFrame(frame);
  };
  const render = (t, dt) => {
    resize();
    gl.viewport(0, 0, cw, ch);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (visible) drawHero(t, view(hero));
    for (const ob of objs) if (ob.vis) drawObj(ob, t, dt);
    if (first) {
      first = false;
      requestAnimationFrame(() => { if (visible) hero.classList.add('live'); });
    }
    for (const ob of objs) if (ob.vis && ob.enter > 0 && !ob.live) { ob.live = true; requestAnimationFrame(() => ob.el.classList.add('live')); }
  };
  const go = () => {
    const want = (visible || objs.some(o => o.vis)) && !D.hidden;
    if (want && !running) { running = true; last = 0; raf = requestAnimationFrame(frame); }
    if (!want && running) {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      gl.clearColor(0, 0, 0, 0);
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  };

  if (CAP) {
    const flickLoop = t => {
      const m = ((t % LOOP) + LOOP) % LOOP;
      for (const at of [2.1, 6.7]) { st.flickAt = at; const f = flick(m); if (f > 0) return f; }
      return 0;
    };
    const solo = Q.get('solo');
    if (solo && solo !== 'hero') {
      const el = objs[0] && objs[0].el;
      if (el) { el.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;max-width:none;z-index:9;aspect-ratio:auto;margin:0'; el.innerHTML = ''; D.body.style.background = 'transparent'; D.documentElement.style.background = 'transparent'; }
    }
    W.__gl = {
      info: () => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; },
      render: (t, o = {}) => {
        st.look = o.look || [0, 0];
        st.yaw = o.yaw || 0;
        st.pitch = o.pitch || 0;
        st.scroll = o.scroll || 0;
        st.shake = o.shake || 0;
        st.tongue = o.tongue !== undefined ? o.tongue : flickLoop(t);
        for (const ob of objs) {
          ob.vis = true;
          ob.enter = o.enter !== undefined ? o.enter : 1;
          ob.look = o.look || [0, 0];
          ob.tilt = o.tilt || [0, 0];
          const m = ((t % LOOP) + LOOP) % LOOP;
          ob.flickAt = o.tongue === 0 ? -9 : (m > 4.5 && m < 5.6 ? 4.5 : -9);
          ob.ph = 0;
          ob.fixed = o.objYaw;
        }
        render(t, 0);
        gl.finish();
        return true;
      },
      png: () => cv.toDataURL('image/png'),
      bench: (n = 90) => {
        const px = new Uint8Array(4), ms = [];
        for (let i = 0; i < n; i++) {
          const a = performance.now();
          st.tongue = flickLoop(i / 60);
          render(i / 60, 1 / 60);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          ms.push(performance.now() - a);
        }
        ms.sort((x, y) => x - y);
        return { med: +ms[n >> 1].toFixed(2), p90: +ms[Math.floor(n * 0.9)].toFixed(2), w: cv.width, h: cv.height };
      },
    };
    hero.classList.add('live');
    return;
  }

  new IntersectionObserver(es => { visible = es[0].isIntersecting; go(); }, { rootMargin: '80px' }).observe(hero);
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      const ob = objs.find(o => o.el === e.target);
      if (ob) ob.vis = e.isIntersecting;
    }
    go();
  }, { rootMargin: '60px' });
  objs.forEach(o => io.observe(o.el));
  D.addEventListener('visibilitychange', go);
  addEventListener('resize', () => { if (!running) render((performance.now() - t0) / 1000, 0); });
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { st.px = e.clientX; st.py = e.clientY; } }, { passive: true });
  D.documentElement.addEventListener('pointerleave', () => { st.hover = false; st.px = -1; st.lookT = [0, 0]; for (const o of objs) o.lookT = [0, 0]; });
  let dx0 = 0, dy0 = 0, tPrev = 0;
  hero.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('a,button,input')) return;
    st.dragging = true; dx0 = e.clientX; dy0 = e.clientY; tPrev = performance.now();
    hero.setPointerCapture(e.pointerId);
    hero.classList.add('grabbing');
  });
  hero.addEventListener('pointermove', e => {
    if (!st.dragging) return;
    const now = performance.now(), dt = Math.max((now - tPrev) / 1000, 0.001);
    const ddx = e.clientX - dx0, ddy = e.clientY - dy0;
    st.yaw -= ddx * 0.0065; st.pitch += ddy * 0.004;
    st.vy = -ddx * 0.0065 / dt * 0.6; st.vp = ddy * 0.004 / dt * 0.6;
    dx0 = e.clientX; dy0 = e.clientY; tPrev = now; st.lastDrag = now;
  });
  const end = () => { st.dragging = false; st.lastDrag = performance.now(); hero.classList.remove('grabbing'); };
  hero.addEventListener('pointerup', end);
  hero.addEventListener('pointercancel', end);
  go();
})();
