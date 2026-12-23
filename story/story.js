// The scroll story: one 3D scene driven by the reader's scroll and drag. Scroll writes the signature. Approved sample, round 5 (2026-12-09).
import * as THREE from '../vendor/three/three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 700;
const N = small ? 22000 : 60000;
const PR = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
const FN = ['Sales','Marketing','Operations','Invoicing','Finance','People'];

const root = document.documentElement, canvas = document.getElementById('c'), stage = document.getElementById('stage'), track = document.getElementById('track');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:PR<1.5, powerPreference:'high-performance'}); }
catch (e) { root.classList.remove('story'); throw e; }           // no 3D: the page falls back to plain stacked text
canvas.addEventListener('webglcontextlost', ()=>root.classList.remove('story'));
renderer.setPixelRatio(PR); renderer.setClearColor(0xffffff, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 300);

/* ---------- icon sheet: 6 business functions across, 4 kinds of piece down ---------- */
const ac = document.createElement('canvas'); ac.width = 1024; ac.height = 512;
const g = ac.getContext('2d');
g.strokeStyle = g.fillStyle = '#000'; g.lineWidth = 3.6; g.lineJoin = g.lineCap = 'round';
g.textAlign = 'center'; g.textBaseline = 'middle';
const cell = (f, v, fn) => { g.save(); g.translate(f*128, v*128); g.scale(2,2); fn(); g.restore(); };
const rr = (x,y,w,h,r) => { g.beginPath(); g.roundRect(x,y,w,h,r); g.stroke(); };
const ln = (...p) => { g.beginPath(); g.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2) g.lineTo(p[i],p[i+1]); g.stroke(); };
const tx = (s,x,y,px) => { g.font = `700 ${px}px "Helvetica Neue",Arial,sans-serif`; g.fillText(s,x,y); };
const doc = () => rr(17,9,30,46,4);
const circ = (x,y,r,fill) => { g.beginPath(); g.arc(x,y,r,0,7); fill?g.fill():g.stroke(); };
// Sales: quotation, chat message, proposal, phone
cell(0,0,()=>{ doc(); tx('Q',32,33,24); });
cell(0,1,()=>{ g.beginPath(); g.arc(32,29,19,0.9,7.0); g.lineTo(17,53); g.closePath(); g.stroke(); });
cell(0,2,()=>{ doc(); ln(24,22,40,22); ln(24,32,40,32); ln(24,42,34,42); });
cell(0,3,()=>{ rr(20,8,24,48,6); circ(32,47,2.5,true); });
// Marketing: email address, picture, like, video
cell(1,0,()=>{ tx('@',32,33,46); });
cell(1,1,()=>{ rr(10,14,44,36,4); ln(16,44,28,30,36,38,42,32,48,44); });
cell(1,2,()=>{ g.beginPath(); g.moveTo(32,52); g.bezierCurveTo(4,34,14,10,32,24); g.bezierCurveTo(50,10,60,34,32,52); g.stroke(); });
cell(1,3,()=>{ circ(32,32,21); g.beginPath(); g.moveTo(26,22); g.lineTo(43,32); g.lineTo(26,42); g.closePath(); g.fill(); });
// Operations: folder, task ticked, calendar, parcel
cell(2,0,()=>{ g.beginPath(); g.moveTo(9,50); g.lineTo(9,16); g.lineTo(25,16); g.lineTo(30,23); g.lineTo(55,23); g.lineTo(55,50); g.closePath(); g.stroke(); });
cell(2,1,()=>{ rr(12,12,40,40,5); ln(21,33,29,41,44,23); });
cell(2,2,()=>{ rr(10,14,44,40,4); ln(10,26,54,26); ln(21,9,21,18); ln(43,9,43,18); });
cell(2,3,()=>{ rr(11,16,42,36,3); ln(32,16,32,30); ln(11,28,53,28); });
// Invoicing: invoice, receipt, card, emailed bill
cell(3,0,()=>{ doc(); tx('$',32,33,26); });
cell(3,1,()=>{ ln(18,9,46,9,46,52,39,46,32,52,25,46,18,52,18,9); ln(25,22,39,22); ln(25,32,39,32); });
cell(3,2,()=>{ rr(8,17,48,31,5); ln(8,28,56,28); });
cell(3,3,()=>{ rr(9,16,46,33,4); ln(9,18,32,36,55,18); });
// Finance: chart, percent, sheet, cash
cell(4,0,()=>{ ln(11,53,53,53); g.lineWidth=7; ln(19,46,19,34); ln(32,46,32,20); ln(45,46,45,28); g.lineWidth=3.6; });
cell(4,1,()=>{ tx('%',32,34,44); });
cell(4,2,()=>{ rr(10,12,44,40,3); ln(10,25,54,25); ln(10,38,54,38); ln(25,12,25,52); });
cell(4,3,()=>{ circ(32,32,21); tx('$',32,34,26); });
// People: person, staff card, hours, team message
cell(5,0,()=>{ circ(32,22,10); g.beginPath(); g.arc(32,58,20,3.5,5.92); g.stroke(); });
cell(5,1,()=>{ rr(8,15,48,34,5); circ(22,29,5); ln(34,26,48,26); ln(34,36,44,36); });
cell(5,2,()=>{ circ(32,32,21); ln(32,19,32,32,42,38); });
cell(5,3,()=>{ g.beginPath(); g.roundRect(9,11,46,32,6); g.stroke(); ln(20,43,20,54,31,43); });
['$','%','@','#','7','3','&','+'].forEach((ch,i)=>cell(6+(i>>2), i&3, ()=>tx(ch,32,34,40)));
const atlas = new THREE.CanvasTexture(ac); atlas.minFilter = THREE.LinearMipmapLinearFilter; atlas.generateMipmaps = true; atlas.anisotropy = 4;

/* ---------- the signature: the word Approved, sampled from a script font (stand-in for Ben's own hand) ---------- */
const SIGW = 6.2; let WORD;
function sampleWord(n){
  const c = document.createElement('canvas'); c.width = 2200; c.height = 600; const x = c.getContext('2d');
  x.font = 'italic 340px "Snell Roundhand","Savoye LET","Brush Script MT","Segoe Script","Dancing Script",cursive';
  x.textBaseline = 'middle'; x.fillText('Approved', 60, 300);
  const d = x.getImageData(0,0,c.width,c.height).data, pts = [];
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let j=0;j<c.height;j++) for (let i=0;i<c.width;i++) if (d[(j*c.width+i)*4+3] > 120){ pts.push(i,j); if(i<x0)x0=i; if(i>x1)x1=i; if(j<y0)y0=j; if(j>y1)y1=j; }
  const out = new Float32Array(n*3), W = SIGW, sc = W/(x1-x0), cy = (y0+y1)/2, m = pts.length/2;
  for (let k=0;k<n;k++){ const q = (Math.random()*m|0)*2, px = pts[q]+Math.random(), py = pts[q+1]+Math.random();
    out[k*3] = (px-x0)*sc - W/2; out[k*3+1] = -(py-cy)*sc + 0.25; out[k*3+2] = (px-x0)/(x1-x0); }
  const path = [], M = 160;                                               // the height of the ink at each step across the word: the pen follows it
  { const sum = new Float64Array(M+1), cnt = new Float64Array(M+1);
    for (let q=0;q<pts.length;q+=2){ const b = Math.round((pts[q]-x0)/(x1-x0)*M); sum[b]+=pts[q+1]; cnt[b]++; }
    let y = cy; for (let b=0;b<=M;b++){ if (cnt[b]) y += (sum[b]/cnt[b]-y)*.45; path.push(-(y-cy)*sc+.25); } }
  c.word = {W,sc,x0,x1,cy,path}; WORD = c;
  return out;
}

/* ---------- the pieces ---------- */
const rnd = new Float32Array(N*4), box = new Float32Array(N*3), meta = new Float32Array(N*4), sg = sampleWord(N);
for (let i=0;i<N;i++){
  for (let k=0;k<4;k++) rnd[i*4+k] = Math.random();
  box[i*3] = (Math.random()-.5)*28; box[i*3+1] = (Math.random()-.5)*16; box[i*3+2] = Math.random()*44;
  const r = Math.random();
  meta[i*4]   = Math.random()*6|0;                        // which function
  meta[i*4+1] = Math.random()*4|0;                        // which kind of piece
  const h = Math.random(); meta[i*4+2] = h<.1 ? 1 : h<.2 ? 2 : 0;   // kept by people: first step, last step
  meta[i*4+3] = r<.10 ? 1 : 0;               // weight: large and clear, medium, small and pale
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(box,3));
geo.setAttribute('aR', new THREE.BufferAttribute(rnd,4));
geo.setAttribute('aM', new THREE.BufferAttribute(meta,4));
geo.setAttribute('aSig', new THREE.BufferAttribute(sg,3));
geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);

// the six groups: one job passes round the outside, and the people in the middle touch every step
const GRP = [[2,9.4,-4],[-8.6,6,-2],[9.9,3.4,0],[7.2,-6.4,3],[-4.6,-6.8,3],[.4,1,0]].map(a=>new THREE.Vector3(...a));
const U = { uAtlas:{value:atlas}, uTime:{value:0}, uPx:{value:PR}, uH:{value:1},
  uOrder:{value:0}, uRing:{value:0}, uWiki:{value:0}, uDigi:{value:0}, uTurb:{value:1}, uTravel:{value:0},
  uShell:{value:0}, uLine:{value:0}, uHold:{value:0}, uDone:{value:0}, uBall:{value:0}, uEye:{value:new THREE.Vector2()},
  uG:{value:GRP}, uTxt:{value:new THREE.Vector4(0,0,1,1)}, uTxtA:{value:0} };
// uBall: the knowledge wiki is a solid ball, so anything behind it is hidden
const OCC = `
  float seen(vec3 mv,float ball){ vec3 C=(viewMatrix*vec4(0.,0.,0.,1.)).xyz, dir=normalize(mv); float tc=dot(C,dir), b2=dot(C,C)-tc*tc, R2=5.57;
    return 1.-ball*step(b2,R2)*step(tc-sqrt(max(R2-b2,0.)),length(mv)); }`;
const RING = `
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
  vec3 ringP(float f,float ang,float R){ vec3 q=vec3(R*cos(ang),0.,R*sin(ang)); q.yz=rot((f-2.5)*.22)*q.yz; q.xy=rot(f*.9+.3)*q.xy; return q; }`;
const mat = new THREE.ShaderMaterial({ uniforms:U, transparent:true, depthWrite:false, depthTest:false,
  vertexShader:`
  attribute vec4 aR; attribute vec4 aM; attribute vec3 aSig;
  uniform float uTime,uPx,uH,uOrder,uRing,uWiki,uDigi,uTurb,uTravel,uShell,uLine,uHold,uDone,uBall,uTxtA; uniform vec2 uEye; uniform vec3 uG[6]; uniform vec4 uTxt;
  varying vec3 vCol; varying float vA,vG,vSq,vSoft; varying vec2 vCell;
  ${RING}${OCC}
  void main(){
    float t=uTime, f=aM.x, tier=aM.w;
    float human=step(.5,aM.z), icon=step(.5,tier), hero=step(1.5,tier);
    // 1. the storm
    float arms=1.;
    vec3 c=position; c.z=mod(c.z+uTravel,44.)-36.;
    c+=uTurb*vec3(sin(t*.7+aR.x*40.),cos(t*.6+aR.y*40.),sin(t*.5+aR.z*40.))*vec3(.9,.7,.9);
    { float zd=max(-c.z,0.); vec2 e=c.xy; float rr=length(e)+.001, th=atan(e.y,e.x)+t*.045;
      float arm=3.*th-5.*log((rr+.4)/(zd+3.))-t*.10; th+=.30*(1.-icon)*sin(arm); arms=.5+.5*cos(3.*th-5.*log((rr+.4)/(zd+3.))-t*.10+3.1416); c.xy=rr*vec2(cos(th),sin(th))+uEye*zd; }
    c.xy+=uTurb*.3*vec2(sin(t*2.1+aR.w*90.),cos(t*1.7+aR.z*70.));
    // 2. groups by function, which then stretch along their own ring
    float dl=(aR.z*2.-1.)*3.14159;
    if(human>.5) dl=(aM.z>1.5?1.5708:-1.5708)+(aR.z-.5)*.24;
    float st=abs(dl)/3.14159;
    float s=smoothstep(st*.55,st*.55+.45,uRing);
    float R=4.8+f*1.5, phi=f*2.4;
    float ang=phi+dl*s+t*(.11/(1.+f*.25))*s;
    float bz=aR.y*2.-1., ba=aR.x*6.2832+t*.22, br=sqrt(max(1.-bz*bz,0.)); vec3 bn=vec3(br*cos(ba),bz,br*sin(ba));
    vec3 blob=bn*(2.05+.35*sin(f*2.1+1.)+step(4.5,f)*.75)*mix(1.,1.+.5*aR.w,step(.95,aR.z));      // a ball of work, with a few loose pieces around it
    float stray=step(aR.w,.02)*uShell*(1.-icon);
    float jt=aR.y*2.-1.; jt*=jt*jt;
    float Rr=mix(R+jt*mix(.30,.10,human)*s, 14.0, stray*(.5+.5*sin(t*.6+aR.z*50.)));
    vec3 q=ringP(f,ang,Rr)+(blob+uG[int(f+.5)]-ringP(f,phi,R))*(1.-s)+vec3(0.,pow(aR.x*2.-1.,3.)*mix(.16,.07,human)*s,0.);
    // 3. the knowledge wiki at the centre: an ordered block, fed by pieces that travel in and out
    float plain=(1.-human)*(1.-icon);
    float isW=step(.5,aR.w)*plain, isS=step(.42,aR.w)*(1.-step(.5,aR.w))*plain;
    float row=floor(aR.y*19.), cy=(row+.5)/19.*2.-1., cr=sqrt(1.-cy*cy), words=floor(3.+16.*cr), wd=floor(aR.z*words);
    float word=step(fract(aR.z*words),.45+.45*fract(sin(row*12.9+wd*78.2)*43758.5));
    float la=aR.z*6.2832+row*.7+t*.12;
    vec3 core=2.4*vec3(cr*cos(la),cy+(fract(aR.w*37.)-.5)*.026,cr*sin(la)); core.yz=rot(.35)*core.yz;
    float wk=smoothstep(aR.x*.5,aR.x*.5+.5,uWiki);
    q=mix(q,core,isW*wk);
    q=mix(q,core*.5,isS*wk*(.5-.5*cos(6.2832*fract(t*.07+aR.x))));
    // storm to order, each piece at its own moment
    float o=smoothstep(aR.y*.55,aR.y*.55+.45,uOrder);
    vec3 p=mix(c,q,o);
    // 4. the line, then the word written from left to right
    vec3 lnp=vec3((aSig.z-.5)*6.8,-.92,0.);
    float w=1.-smoothstep(uHold*1.08-.05,uHold*1.08,aSig.z);
    float l=smoothstep(aR.z*.5,aR.z*.5+.5,uLine);
    p=mix(p,mix(lnp,vec3(aSig.xy,0.),w),l);
    vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
    float d=-mv.z;
    // size: a few large and clear, some medium, most small
    float big=step(.9,aR.x);
    float lead=icon*step(.86,aR.z);
    float storm=mix((1.0+aR.x*1.2+big*1.5)*(.8+.9*arms), 8.2+lead*12., icon)*13./max(d,.6);
    float ring=mix(1.5+human*1.3+isW*wk*.25, 4.6, icon)*clamp(27./d,.55,3.2);
    float digi=uDigi*plain*o*(1.-l);
    float pw=fract((ang-phi)/6.2832*2.-t*.2); float pulse=smoothstep(.07,0.,pw)*digi*(1.-isW);
    float px=mix(storm,ring*(1.+pulse*.9),o);
    px=mix(px,1.6,l);
    gl_PointSize=clamp(px*uPx*uH/900.,1.2*uPx,mix(38.,18.,o)*uPx);
    vG=icon*(1.-l); vSq=digi; vCell=vec2(6.+floor(aR.x*2.),aM.y);
    // colour
    vec3 g1=vec3(.024,.145,.110), g2=vec3(.055,.353,.271), pale=vec3(.50,.68,.61);
    vec3 col=mix(mix(pale,g2,.35*o),mix(g2,g1,max(hero,lead)),icon);
    vec3 dg=mix(vec3(.027,.60,.50),vec3(.10,.84,.68),pulse);
    col=mix(col,dg,digi);
    col=mix(col,mix(g1,vec3(.01,.36,.30),.5),uDigi*(1.-human)*icon*o);
    col=mix(col,vec3(.86,.48,.21),uDigi*human*o);
    col=mix(col,mix(g1,vec3(.66,.90,.81),uBall),isW*wk*uDigi);
    col=mix(col,g1,max(uDone,w*l));
    float fog=smoothstep(10.,44.,d)*(1.-l)*(1.-o)*mix(1.-.6*arms,1.,icon);
    vCol=mix(col,vec3(.90,.95,.92),fog*.8);
    float a=mix(.24+.2*aR.z+big*.4, .8, icon)*smoothstep(.4,2.8,d)*(1.-fog*.8);
    a*=mix(1.,smoothstep(1.5,5.,d),icon*(1.-o))*mix(mix(.10+2.3*arms*arms*arms,1.,icon),1.,o);
    a=mix(a, mix(mix(.42,.62,s),.95,max(icon,max(human,isW*wk))), o);
    a*=mix(1.,.45+.55*step(.35,fract(t*1.3+aR.x*9.)),digi*(1.-pulse));
    a*=mix(1.,word,isW*wk)*mix(seen(mv.xyz,uBall),1.,l);
    a=mix(a,.5*(1.-smoothstep(0.,.05,uHold)),l);      // the drawn ink takes over from the dots
    // each ball is drawn like an engraving: dense dots in the shade, few in the light, none seen through it
    float ballv=o*(1.-s)*(1.-l); vec3 nv=(viewMatrix*vec4(bn,0.)).xyz; float lit=dot(nv,normalize(vec3(-.55,.75,.5)));
    a=mix(a,mix(.95,.0,smoothstep(-.35,.95,lit+(aR.w-.5)*.7))*smoothstep(-.05,.2,nv.z)*(1.-icon),ballv);
    vCol=mix(vCol,mix(g1,vec3(.06,.42,.33),smoothstep(-.5,.7,lit)),ballv);
    // the storm keeps clear of the headline
    vec2 tq=(gl_Position.xy/max(gl_Position.w,.01)-uTxt.xy)/uTxt.zw; tq*=tq; tq*=tq;
    a*=mix(1.,smoothstep(.9,2.6,tq.x+tq.y),uTxtA*(1.-o));
    vSoft=(1.-o)*(1.-icon)*smoothstep(9.,3.,d);
    vA=a*(1.-.35*vSoft);
  }`,
  fragmentShader:`
  uniform sampler2D uAtlas; varying vec3 vCol; varying float vA,vG,vSq,vSoft; varying vec2 vCell;
  void main(){ vec2 pc=gl_PointCoord; float d=length(pc-.5); float disc=smoothstep(.5,mix(.3,.0,vSoft),d);
    vec2 q=abs(pc-.5); float sq=step(max(q.x,q.y),.4);
    float ic=texture2D(uAtlas,vec2((vCell.x+.04+pc.x*.92)/8.,1.-(vCell.y+.04+pc.y*.92)/4.)).a;
    float a=mix(mix(disc,sq,vSq),ic,vG)*vA; if(a<.01)discard; gl_FragColor=vec4(vCol,a); }`
});
scene.add(new THREE.Points(geo, mat));

/* ---------- how a job runs today: streams of work from group to group ---------- */
const LINK = [[1,0,1],[0,2,1],[2,3,1],[3,4,1],[4,1,1],[5,0,.4],[5,1,.4],[5,2,.4],[5,3,.4],[5,4,.4]];
const FU = { uTime:U.uTime, uPx:U.uPx, uH:U.uH, uG:U.uG, uA:{value:0} };
{ const per = small?260:520, L = []; LINK.forEach(([a,b,w])=>{ for(let i=0;i<per*w;i++) L.push([a,b,w]); });
  const lk = new Float32Array(L.length*3), lr = new Float32Array(L.length*4); L.forEach((l,i)=>lk.set(l,i*3)); for (let i=0;i<lr.length;i++) lr[i] = Math.random();
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position',new THREE.BufferAttribute(lk,3)); fg.setAttribute('aR',new THREE.BufferAttribute(lr,4)); fg.boundingSphere = new THREE.Sphere(new THREE.Vector3(),1e4);
  const flow = new THREE.Points(fg,new THREE.ShaderMaterial({ uniforms:FU, transparent:true, depthWrite:false, depthTest:false,
    vertexShader:`attribute vec4 aR; uniform float uTime,uPx,uH,uA; uniform vec3 uG[6]; varying float vA;
    void main(){ vec3 A=uG[int(position.x+.5)], B=uG[int(position.y+.5)], M=(A+B)*.5; float loop=step(.5,position.z);
      vec3 C=mix(M+vec3(0.,0.,2.),vec3(M.xy*1.5,M.z+1.),loop); float job=step(.955,aR.w)*loop;
      float u=fract(aR.x+uTime*mix(.035,.07,job)); vec3 p=mix(mix(A,C,u),mix(C,B,u),u);
      p+=(aR.yzx-.5)*vec3(.5,.5,.5)*(1.-job)*mix(.4,1.,loop)*(.35+sin(u*3.1416));
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
      float ea=smoothstep(2.4,3.3,distance(p,A))*smoothstep(2.4,3.3,distance(p,B)), grow=smoothstep(aR.y*.4,aR.y*.4+.6,uA);
      gl_PointSize=(1.7+job*5.)*uPx*uH/900.*clamp(36./max(-mv.z,1.),.6,2.); vA=ea*grow*mix(mix(.5,.62,loop),.95,job); }`,
    fragmentShader:`varying float vA; void main(){ float a=smoothstep(.5,.34,length(gl_PointCoord-.5))*vA; if(a<.01)discard; gl_FragColor=vec4(.055,.353,.271,a); }` }));
  flow.renderOrder = -.3; scene.add(flow); }

/* ---------- the shell, and the link out to a company AI plan ---------- */
const SN = small?3500:7000, sr = new Float32Array(SN*4), sp0 = new Float32Array(SN*3);
for (let i=0;i<SN*4;i++) sr[i] = Math.random();
const sgeo = new THREE.BufferGeometry();
sgeo.setAttribute('position', new THREE.BufferAttribute(sp0,3)); sgeo.setAttribute('aR', new THREE.BufferAttribute(sr,4));
sgeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
const SU = { uTime:U.uTime, uPx:U.uPx, uH:U.uH, uK:{value:0}, uA:{value:0}, uOpen:{value:0} };
SU.uSeal = {value:0};
scene.add(new THREE.Points(sgeo, new THREE.ShaderMaterial({ uniforms:SU, transparent:true, depthWrite:false, depthTest:false,
  vertexShader:`
  attribute vec4 aR; uniform float uTime,uPx,uH,uK,uA,uSeal; varying float vA,vSq; varying vec3 vC;
  void main(){
    vec3 B=vec3(13.,13.6,13.); float led=step(.9,aR.w);
    // the sphere: the company AI plan
    float sa=aR.x*6.2832+uTime*.03, sy=aR.z*2.-1.;
    vec3 sph=14.6*vec3(sqrt(1.-sy*sy)*cos(sa),sy,sqrt(1.-sy*sy)*sin(sa));
    // the server cabinet: frame, shelves, and status lights on the front
    vec3 bx;
    if(led>.5){ float lv=(floor(aR.y*9.)+.5)/9.; bx=vec3(-B.x+1.5+floor(aR.x*4.)*.9, mix(-B.y,B.y,lv), B.z); }
    else if(aR.z<.55){ float e=floor(aR.y*12.), u=aR.x*2.-1., s1=mod(e,2.)*2.-1., s2=mod(floor(e/2.),2.)*2.-1.;
      if(e<4.) bx=vec3(u*B.x,s1*B.y,s2*B.z); else if(e<8.) bx=vec3(s1*B.x,u*B.y,s2*B.z); else bx=vec3(s1*B.x,s2*B.y,u*B.z); }
    else { float y=mix(-B.y,B.y,floor(aR.y*10.)/9.), sd=floor(aR.x*4.), u=fract(aR.x*4.)*2.-1.;
      if(sd<1.) bx=vec3(u*B.x,y,B.z); else if(sd<2.) bx=vec3(B.x,y,u*B.z); else if(sd<3.) bx=vec3(u*B.x,y,-B.z); else bx=vec3(-B.x,y,u*B.z); }
    float m=smoothstep(aR.y*.4,aR.y*.4+.6,uSeal);
    vec3 p=mix(sph,bx,m);
    vec3 nv=normalize((viewMatrix*vec4(sph,0.)).xyz); float rim=max(0.,1.-abs(dot(nv,normalize((modelViewMatrix*vec4(sph,1.)).xyz))));   // never below 0: pow() of a negative number draws stray dots
    float a=mix((.05+.75*pow(rim,2.5))*smoothstep(sy-.1,sy+.1,uK*2.2-1.1), mix(.55,1.,step(aR.z,.55)), m)*uA*(1.-led);
    float blink=.35+.65*step(.4,fract(uTime*(.4+aR.z)+aR.x*7.));
    a+=led*m*uA*blink;
    vC=mix(mix(vec3(.20,.52,.43),vec3(.03,.22,.17),m), mix(vec3(.05,.75,.5),vec3(.86,.48,.21),step(.85,aR.z)), led);
    vSq=led;
    vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((2.2+led*3.6+m*.8)*uPx*uH/900.*27./max(-mv.z,1.),1.2*uPx,12.*uPx); vA=a;
  }`,
  fragmentShader:`varying float vA,vSq; varying vec3 vC; void main(){ vec2 q=abs(gl_PointCoord-.5); float d=length(gl_PointCoord-.5);
    float a=mix(smoothstep(.5,.3,d),step(max(q.x,q.y),.42),vSq)*vA; if(a<.01)discard; gl_FragColor=vec4(vC,a); }`
})));

/* ---------- small lights that fly in and catch the pieces ---------- */
const AN = 48, ar = new Float32Array(AN*4);
for (let i=0;i<AN*4;i++) ar[i] = Math.random();
const ageo = new THREE.BufferGeometry();
ageo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(AN*3),3)); ageo.setAttribute('aR', new THREE.BufferAttribute(ar,4));
ageo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
const AU = { uTime:U.uTime, uPx:U.uPx, uH:U.uH, uIn:{value:0}, uOut:{value:0}, uRing:U.uRing };
scene.add(new THREE.Points(ageo, new THREE.ShaderMaterial({ uniforms:AU, transparent:true, depthWrite:false, depthTest:false,
  vertexShader:`
  attribute vec4 aR; uniform float uTime,uPx,uH,uIn,uOut,uRing; varying float vA;
  ${RING}
  void main(){
    float f=floor(aR.x*6.), R=4.8+f*1.5, phi=f*2.4;
    float ang=phi+(aR.z*2.-1.)*3.14159*max(uRing,.12)+uTime*(.42/(1.+f*.3));
    vec3 q=ringP(f,ang,R)+vec3(0.,sin(uTime*.9+aR.w*20.)*.3,0.);
    vec3 far=vec3((aR.y-.5)*34.,(aR.w-.5)*20.,-70.-aR.z*30.);
    float e=smoothstep(aR.w*.5,aR.w*.5+.5,uIn);
    vec4 mv=modelViewMatrix*vec4(mix(far,q,e),1.); gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(uPx*uH/900.*230./max(-mv.z,.8),7.*uPx,46.*uPx);
    vA=smoothstep(0.,.15,uIn)*(1.-uOut);
  }`,
  fragmentShader:`varying float vA; void main(){ float d=length(gl_PointCoord-.5);
    float core=smoothstep(.17,.11,d), halo=smoothstep(.5,.1,d)*.3;
    vec3 col=mix(vec3(.08,.72,.52),vec3(.02,.42,.32),core);
    float a=(core+halo)*vA; if(a<.01)discard; gl_FragColor=vec4(col,a); }`
})));

/* ---------- four little agents who stand inside the rings and shape the flow around them ---------- */
const ringP = (f, ang, R) => { let x=R*Math.cos(ang), y=0, z=R*Math.sin(ang);
  let a=(f-2.5)*.22, c=Math.cos(a), s=Math.sin(a); [y,z]=[c*y+s*z, -s*y+c*z];
  a=f*.9+.3; c=Math.cos(a); s=Math.sin(a); [x,y]=[c*x+s*y, -s*x+c*y]; return new THREE.Vector3(x,y,z); };
const AA = [2.93,.27,3.58,2.9,5.99,6.02];
const fnPos = FN.map((_,f)=>ringP(f, f*2.4, 4.8+f*1.5));
const hc = document.createElement('canvas'); hc.width = hc.height = 128; { const x = hc.getContext('2d');
  const gr = x.createRadialGradient(64,64,6,64,64,62); gr.addColorStop(0,'rgba(140,200,175,.85)'); gr.addColorStop(.6,'rgba(203,231,218,.5)'); gr.addColorStop(1,'rgba(203,231,218,0)');
  x.fillStyle = gr; x.fillRect(0,0,128,128); }
const haloTex = new THREE.CanvasTexture(hc), loader = new THREE.TextureLoader(), guides = [];
// where each agent stands on its ring. Chosen by measurement: the widest gaps between agents, wiki and text over the whole slow sway
const AGENT = [['clerk',0,AA[0]],['reader',1,AA[1]],['courier',2,AA[2]],['drafter',3,AA[3]],['reporter',4,AA[4]],['handler',5,AA[5]]];
const AS = small ? 4.6 : 3.9;                                             // sprite size; the figure fills 79% of it
AGENT.forEach(([name,f,ang],i)=>{
  const pos = ringP(f, ang, 4.8+f*1.5); pos.y += .5;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,transparent:true,depthTest:false,depthWrite:false,opacity:0}));
  halo.scale.set(AS*1.9,AS*1.9,1); halo.position.copy(pos); halo.renderOrder = 2; scene.add(halo);
  const tex = loader.load('story/agents/'+name+'-fly.webp'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,opacity:0}));
  sp.scale.set(AS,AS,1); sp.position.copy(pos); sp.renderOrder = 3; scene.add(sp);
  guides.push({sp,halo,base:pos.clone(),i});
});
/* ---------- thin drawn lines: the six rings, the server cabinet, the line to sign on ---------- */
const lineMat = (col)=>new THREE.ShaderMaterial({ uniforms:{uA:{value:0},uBall:U.uBall,uC:{value:new THREE.Color(col)}}, transparent:true, depthTest:false, depthWrite:false,
  vertexShader:`uniform float uBall; varying float vS; ${OCC} void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vS=seen(mv.xyz,uBall); gl_Position=projectionMatrix*mv; }`,
  fragmentShader:`uniform float uA; uniform vec3 uC; varying float vS; void main(){ gl_FragColor=vec4(uC,uA*vS); }` });
const ringMat = lineMat(0x4FA98B), boxMat = lineMat(0x0E5A45), penMat = lineMat(0x06251C);
[ringMat,boxMat,penMat].forEach(m=>{ m.uniforms.uC.value.convertLinearToSRGB(); });   // the shader writes screen colours directly
FN.forEach((_,f)=>{ const pts=[]; for(let i=0;i<240;i++) pts.push(ringP(f,i/240*Math.PI*2,4.8+f*1.5));
  const L = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),ringMat); L.renderOrder = -.4; scene.add(L); });
{ const Pn = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.4,-.92,0),new THREE.Vector3(3.4,-.92,0)]),penMat); scene.add(Pn); }
/* ---------- glass: the globe is the company AI plan, the cabinet is your own server ---------- */
const glass = (geo,side,frag,order)=>{ const m = new THREE.Mesh(geo,new THREE.ShaderMaterial({ uniforms:{uA:{value:0},uK:SU.uK}, side, transparent:true, depthTest:false, depthWrite:false,
  vertexShader:`varying vec3 vN,vP,vV; varying vec2 vU; void main(){ vP=position; vU=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader:`uniform float uA,uK; varying vec3 vN,vP,vV; varying vec2 vU; void main(){ ${frag} }` })); m.renderOrder = order; scene.add(m); return m; };
const globe = glass(new THREE.SphereGeometry(14.6,72,48),THREE.FrontSide,`
  float n=abs(dot(normalize(vN),normalize(vV))), rim=pow(max(1.-n,0.),2.6), h=vP.y/14.6, up=smoothstep(h-.12,h+.12,uK*2.4-1.2);
  vec3 L=normalize(vec3(-.5,.72,.48));
  float win=smoothstep(.62,.86,dot(normalize(vN),L))*(1.-smoothstep(.86,.97,dot(normalize(vN),L)))*.32;
  vec3 c=mix(vec3(.06,.52,.40),vec3(1.),clamp(win*2.2,0.,1.)); float a=(rim*.62+.035+win*.55)*up*uA; gl_FragColor=vec4(c,a);`,-.8);
const boxGeo = new THREE.BoxGeometry(26,27.2,26);
const wallIn = glass(boxGeo,THREE.BackSide,`float e=max(abs(vU.x-.5),abs(vU.y-.5))*2.; gl_FragColor=vec4(.42,.70,.60,(.10+.16*(1.-vU.y)+.12*pow(e,6.))*uA);`,-.9);
const wallOut = glass(boxGeo,THREE.FrontSide,`float up=step(.5,abs(vN.y)), d=vU.x*.8+vU.y; float sh=smoothstep(.72,.74,d)*(1.-smoothstep(.98,1.,d))+.6*smoothstep(1.05,1.07,d)*(1.-smoothstep(1.13,1.15,d));
  gl_FragColor=vec4(1.,1.,1.,(.015+.20*sh)*uA);`,4);
const floorTex = (()=>{ const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g2 = x.createRadialGradient(128,128,8,128,128,126);
  g2.addColorStop(0,'rgba(6,37,28,.42)'); g2.addColorStop(.55,'rgba(6,37,28,.20)'); g2.addColorStop(1,'rgba(6,37,28,0)'); x.fillStyle = g2; x.fillRect(0,0,256,256); return new THREE.CanvasTexture(c); })();
const floorSh = new THREE.Mesh(new THREE.PlaneGeometry(46,46),new THREE.MeshBasicMaterial({map:floorTex,transparent:true,opacity:0,depthTest:false,depthWrite:false})); floorSh.rotation.x = -Math.PI/2; floorSh.position.y = -14.4; floorSh.renderOrder = -1.5; scene.add(floorSh);
// the cabinet's frame: twelve solid bars and thin shelf rails. Near bars are painted last, far bars first
const barMat = new THREE.ShaderMaterial({ uniforms:{uA:{value:0}}, transparent:true, depthTest:false, depthWrite:false,
  vertexShader:`varying vec3 vN; void main(){ vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform float uA; varying vec3 vN; void main(){ float k=clamp(.42+.5*vN.y+.18*vN.z-.10*vN.x,0.,1.); gl_FragColor=vec4(mix(vec3(.024,.145,.110),vec3(.10,.46,.36),k),uA); }` });
const bars = []; { const X=13,Y=13.6,T=.5, add=(w,h,d,x,y,z)=>{ const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),barMat); m.position.set(x,y,z); scene.add(m); bars.push(m); };
  for (const y of [-Y,Y]) for (const e of [-X,X]){ add(2*X+T,T*1.5,T,0,y,e); add(T,T*1.5,2*X-T,e,y,0); }
  for (const a of [-X,X]) for (const b of [-X,X]) add(T,2*Y-T,T,a,0,b); }
{ const q=[]; for (let i=1;i<9;i++){ const y=-13.6+27.2*i/9; for (const [a,b] of [[[-13,-13],[13,-13]],[[13,-13],[13,13]],[[13,13],[-13,13]],[[-13,13],[-13,-13]]]) q.push(new THREE.Vector3(a[0],y,a[1]),new THREE.Vector3(b[0],y,b[1])); }
  const B = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(q),boxMat); B.renderOrder = -.45; scene.add(B); }

/* ---------- the finished document, and the pen that signs it ---------- */
const PAGE = {w:8.5,top:2.62,bot:-1.62};
const sheetTex = (()=>{ const c = document.createElement('canvas'), k = 200, w = PAGE.w*k, h = (PAGE.top-PAGE.bot)*k; c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0,0,w,h); const g2 = x.createLinearGradient(0,0,w,h); g2.addColorStop(0,'rgba(233,243,236,0)'); g2.addColorStop(1,'rgba(233,243,236,.75)'); x.fillStyle = g2; x.fillRect(0,0,w,h);
  x.strokeStyle = 'rgba(14,90,69,.2)'; x.lineWidth = 3; x.strokeRect(1.5,1.5,w-3,h-3);
  const m = 110; x.fillStyle = '#0E5A45'; x.fillRect(m,86,300,20); let seed = 7; const rd = ()=>(seed = (seed*16807)%2147483647)/2147483647;
  for (let j=0;j<4;j++){ let px = m; const end = j===3 ? w*.52 : w-m; x.fillStyle = 'rgba(14,90,69,.26)'; while (px<end-30){ const l = Math.min(26+rd()*92,end-px); x.fillRect(px,146+j*38,l,9); px += l+15; } }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; })();
const shTex = (()=>{ const c = document.createElement('canvas'); c.width = 512; c.height = 300; const x = c.getContext('2d'); x.shadowColor = 'rgba(6,37,28,1)'; x.shadowBlur = 44; x.shadowOffsetY = 600; x.fillRect(56,56-600,400,188); return new THREE.CanvasTexture(c); })();
const flat = (geo,map,order,op=1)=>{ const m = new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,transparent:true,opacity:0,depthTest:false,depthWrite:false})); m.userData.op = op; m.renderOrder = order; scene.add(m); return m; };
const pageH = PAGE.top-PAGE.bot, pageY = (PAGE.top+PAGE.bot)/2, pageGeo = new THREE.PlaneGeometry(PAGE.w,pageH);
const papers = [ flat(new THREE.PlaneGeometry(PAGE.w*1.28,pageH*1.596),shTex,-3,.30), flat(pageGeo,sheetTex,-2.8,.9), flat(pageGeo,sheetTex,-2.6,.95), flat(pageGeo,sheetTex,-2.4) ];
papers[0].position.set(.1,pageY-.22,-.3); papers[1].position.set(.16,pageY-.1,-.2); papers[1].rotation.z = -.042; papers[2].position.set(-.08,pageY-.05,-.1); papers[2].rotation.z = .026; papers[3].position.set(0,pageY,-.01);
const pen = new THREE.Group(), penMats = []; { const lat = (pts,col,metal,rough)=>{ const m = new THREE.MeshStandardMaterial({color:col,metalness:metal,roughness:rough,transparent:true,opacity:0}); penMats.push(m);
    const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(...a)),40),m); o.renderOrder = 6; pen.add(o); };
  lat([[.004,0],[.03,.10],[.062,.27],[.075,.36]],0xD9B08A,.35,.32);
  lat([[.078,.35],[.098,.40],[.128,.85],[.136,1.0]],0x0A4636,.1,.34);
  lat([[.137,1.0],[.146,1.01],[.146,1.09],[.137,1.10]],0xDC9A66,.4,.3);
  lat([[.136,1.10],[.146,1.6],[.142,2.5],[.122,3.05],[.085,3.14],[0,3.16]],0x0E5A45,.1,.3);
  scene.add(pen, new THREE.HemisphereLight(0xffffff,0x9CCDB9,2.1)); const sunL = new THREE.DirectionalLight(0xffffff,3.4); sunL.position.set(-4,6,7); scene.add(sunL); }
const UP = new THREE.Vector3(0,1,0), penQ = [[.60,.62,.50],[.20,.92,.30]].map(a=>new THREE.Quaternion().setFromUnitVectors(UP,new THREE.Vector3(...a).normalize()));   // writing, then at rest beside the word
const penSh = flat(new THREE.PlaneGeometry(3,.62),floorTex,-2.2,.55);
function setPen(h,a,up){                                                 // h: how much is written. up: 1 once the pen has lifted away
  const W = WORD.word, e = Math.min(1,Math.max(0,h*1.08-.056)), i = e*(W.path.length-1), i0 = i|0, y0 = W.path[i0], y1 = W.path[Math.min(i0+1,W.path.length-1)];
  const wr = (h>0&&h<1)?1:0, x = e*W.W-W.W/2, y = y0+(y1-y0)*(i-i0)+Math.sin(e*95)*.09*wr, u = up*up*(3-2*up);
  pen.position.set(x+.42*u, y-1.72*u, .015+.12*u+(h<=0?.18:0)); pen.quaternion.slerpQuaternions(penQ[0],penQ[1],u);
  penSh.position.set(pen.position.x+1.28-.42*u, pen.position.y+.42+.55*u, .005); penSh.rotation.z = .36+.62*u;
  for (const m of penMats) m.opacity = a; penSh.material.opacity = a*penSh.userData.op*(1-.35*u); pen.visible = penSh.visible = a>.01; }
const inkU = { uT:{value:null}, uHold:U.uHold, uA:{value:0}, uX:{value:new THREE.Vector2()} };
{ const {W,sc,x0,x1,cy} = WORD.word, w = WORD.width, h = WORD.height, t = new THREE.CanvasTexture(WORD); t.anisotropy = 8;
  inkU.uT.value = t; inkU.uX.value.set(x0/w,x1/w);
  const ink = new THREE.Mesh(new THREE.PlaneGeometry(w*sc,h*sc), new THREE.ShaderMaterial({ uniforms:inkU, transparent:true, depthTest:false, depthWrite:false,
    vertexShader:`varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform sampler2D uT; uniform float uHold,uA; uniform vec2 uX; varying vec2 vU;
      void main(){ float x=(vU.x-uX.x)/(uX.y-uX.x), e=uHold*1.08; float a=texture2D(uT,vU).a*uA*(1.-smoothstep(e-.07,e-.045,x)); if(a<.01)discard; gl_FragColor=vec4(.024,.145,.110,a); }` }));
  ink.position.set((w/2-x0)*sc-W/2, -(h/2-cy)*sc+.25, 0); scene.add(ink); }
/* ---------- the knowledge wiki's body: a dark, lit ball under the written lines ---------- */
const bc = document.createElement('canvas'); bc.width = bc.height = 512; { const x = bc.getContext('2d');
  const gr = x.createRadialGradient(186,150,10,250,250,262); gr.addColorStop(0,'#1F7E64'); gr.addColorStop(.38,'#0E5A45'); gr.addColorStop(.78,'#08352A'); gr.addColorStop(1,'#06251C');
  x.fillStyle = gr; x.beginPath(); x.arc(256,256,254,0,7); x.fill(); }
const ballTex = new THREE.CanvasTexture(bc); ballTex.colorSpace = THREE.SRGBColorSpace;
const ball = new THREE.Sprite(new THREE.SpriteMaterial({map:ballTex,transparent:true,depthTest:false,depthWrite:false,opacity:0})); ball.renderOrder = -.5; scene.add(ball);
const sun = new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,transparent:true,depthTest:false,depthWrite:false,opacity:0})); sun.scale.set(12,12,1); sun.renderOrder = -1; scene.add(sun);
const WN = guides.length*(small?160:320), wr = new Float32Array(WN*4), wc = new Float32Array(WN*3);
for (let i=0;i<WN;i++){ for(let k=0;k<4;k++) wr[i*4+k]=Math.random(); const b = guides[i%guides.length].base; wc[i*3]=b.x; wc[i*3+1]=b.y; wc[i*3+2]=b.z; }
const wgeo = new THREE.BufferGeometry();
wgeo.setAttribute('position', new THREE.BufferAttribute(wc,3)); wgeo.setAttribute('aR', new THREE.BufferAttribute(wr,4));
wgeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
const WU = { uTime:U.uTime, uPx:U.uPx, uH:U.uH, uA:{value:0} };
const swirl = new THREE.Points(wgeo, new THREE.ShaderMaterial({ uniforms:WU, transparent:true, depthWrite:false, depthTest:false,
  vertexShader:`
  attribute vec4 aR; uniform float uTime,uPx,uH,uA; varying float vA;
  void main(){
    float dir=aR.y<.5?1.:-1.;                                   // two arms that turn against each other
    float a=aR.x*6.2832+uTime*.75*dir;
    float r=1.75+.75*sin(a*2.+aR.z*1.5)+(aR.w-.5)*.16;
    vec3 off=vec3(r*cos(a),.7*sin(a*2.*dir+1.)+(aR.z-.5)*.1,r*sin(a)*.55);
    vec4 mv=modelViewMatrix*vec4(position+off,1.); gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(2.6*uPx*uH/900.*27./max(-mv.z,1.),1.4*uPx,9.*uPx);
    vA=uA*(.35+.65*smoothstep(-1.,1.,sin(a*2.-uTime*1.5)));
  }`,
  fragmentShader:`varying float vA; void main(){ vec2 q=abs(gl_PointCoord-.5); float a=step(max(q.x,q.y),.4)*vA; if(a<.01)discard; gl_FragColor=vec4(.027,.60,.50,a); }`
}));
swirl.renderOrder = 1; scene.add(swirl);

/* ---------- labels fixed to places in the scene ---------- */
const labs = [], labRoot = document.getElementById('labs');
const lab = (html, cls, pos, a, b, move) => { const el = document.createElement('div'); el.className = 'lab '+cls; el.innerHTML = html; labRoot.appendChild(el); labs.push({el,pos,a,b,move}); };
FN.forEach((n,f)=>lab(n,'fn',GRP[f].clone(),[.19,.225],small?[.48,.50]:[.572,.592],{from:GRP[f].clone().add(new THREE.Vector3(0,f===5?-3.5:-2.9,0)),to:guides[f].base.clone().add(new THREE.Vector3(0,-AS*.44,0))}));
if (!small) lab('Knowledge wiki','big',new THREE.Vector3(0,3.5,0),[.40,.44],[.485,.505]);
lab('Your company AI plan','big',new THREE.Vector3(0,16.8,0),[.505,.53],[.565,.585]);
lab('Your own server','big',new THREE.Vector3(0,17.4,0),[.62,.64],[.68,.70]);
[['<img src="story/logos/calibre.png" alt="Calibr:e">',4,.46],['<img src="story/logos/goshen-consultancy.png" alt="Goshen Consultancy">',4,3.77],
 ['<img src="story/logos/elevate-digital.png" class="tall" alt="Elevate Digital">',5,2.21],
 ['<img src="story/logos/one-stop-delivery.png" class="tall" alt="One Stop Delivery">',3,.72],['<b>JITTA</b>',4,2.44]].forEach(([h,f,a])=>lab(h,'logo',ringP(f,a,4.8+f*1.5),[.715,.74],[.79,.815]));

/* ---------- camera path ---------- */
const A0 = fnPos[2];
const KEYS = [
  [0.00,[0,0,0],[0,0,-1]], [0.08,[0,0,0],[0,0,-1]],
  [0.20,[0,9,30],[0,0,0]], [0.27,[0,9,30],[0,0,0]], [0.34,[0,7,29],[0,0,0]], [0.45,[0,7,29],[0,0,0]],
  [0.51,[0,5,40],[0,0,0]], [0.565,[0,5,40],[0,0,0]], [0.61,[15,10,48],[0,-.6,0]], [0.685,[15,10,48],[0,-.6,0]],
  [0.73,[6,6.5,28],[0,0,0]], [0.81,[6.5,6.2,27.5],[0,0,0]],
  [0.895,[-.9,-1.5,7.6],[0,-.32,0]], [1.01,[.5,-1.0,7.6],[0,-.32,0]]
];
const ss = (a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
const vP = new THREE.Vector3(), vT = new THREE.Vector3(), v = new THREE.Vector3();
function cam(p){
  let i=0; while(i<KEYS.length-2 && p>KEYS[i+1][0]) i++;
  const A=KEYS[i], B=KEYS[i+1], t=ss(A[0],B[0],p);
  vP.set(A[1][0]+(B[1][0]-A[1][0])*t, A[1][1]+(B[1][1]-A[1][1])*t, A[1][2]+(B[1][2]-A[1][2])*t);
  vT.set(A[2][0]+(B[2][0]-A[2][0])*t, A[2][1]+(B[2][1]-A[2][1])*t, A[2][2]+(B[2][2]-A[2][2])*t);
  const asp = VW/VH, w = VW, h = VH;
  const k = ss(.09,.19,p)*(1-ss(.81,.89,p)), k2 = ss(.11,.20,p)*(1-ss(.81,.89,p));
  if (asp<1) vP.multiplyScalar(1+((1/asp-1)*.95+(asp>.6?.16:0))*k2);                      // narrow screens stand back
  if (asp>=1) vP.multiplyScalar(1+.12*k2);                                 // the whole outer ring clears the top bar
  if (asp<1.4) vP.multiplyScalar(1+(1.4/asp*(asp<.7?.87:1)-1)*ss(.81,.89,p));          // narrow screens: the whole signature stays in view
  const kd = ss(.34,.38,p)*(1-ss(.81,.89,p)), r = vP.length();
  if (r>.001 && k2>0){                                                    // slow sway, plus the reader's own drag
    const el = Math.max(-1.35,Math.min(1.35, Math.asin(vP.y/r) + drag.pitch*kd));
    const az = Math.atan2(vP.x,vP.z) + .65*Math.sin(time*.09)*k2*ss(.27,.38,p)*(1-.85*ss(.565,.61,p)*(1-ss(.685,.73,p))) + drag.yaw*kd;
    vP.set(r*Math.cos(el)*Math.sin(az), r*Math.sin(el), r*Math.cos(el)*Math.cos(az));
  }
  camera.position.copy(vP); camera.lookAt(vT);
  if (asp<1) camera.setViewOffset(w,h,0,(h*(asp>.6?.115:.15)-navH*.5)*k2,w,h); else camera.setViewOffset(w,h,-w*.232*k,-navH*.5*k2,w,h);   // scene sits beside or above the text
}

/* ---------- scroll, hold, loop ---------- */
let VW = innerWidth, VH = innerHeight;
let navH = 0;                                                            // the fixed top bar covers the top of the scene on phones
function size(){ navH = document.querySelector('.nav')?.offsetHeight || 0; VW = stage.clientWidth; VH = stage.clientHeight; renderer.setSize(VW,VH,false); camera.aspect=VW/VH; camera.updateProjectionMatrix(); U.uH.value=VH;
  const asp = VW/VH; if (VW>700) U.uEye.value.set(.44*.488*asp,.06*.488); else U.uEye.value.set(.35*.488*asp,.5*.488); }   // the storm's eye: right of the headline, or above it on phones
addEventListener('resize',size); size();
const chapterEls = [...document.querySelectorAll('.ch')].slice(0,2);
const clearA = new THREE.Vector4(0,0,1,1), clearB = new THREE.Vector4(0,0,1,1);
function clearText(){ const t = stage.getBoundingClientRect().top; chapterEls.forEach((e,i)=>{ const x = e.offsetLeft, b = e.getBoundingClientRect();
    const w = Math.max(...[...e.children].map(c=>{ const R = document.createRange(); R.selectNodeContents(c); return R.getBoundingClientRect().right; }))-x;
    (i?clearB:clearA).set((x+w/2)/VW*2-1, 1-(b.top-t+b.height/2)/VH*2, (w/2+26)/VW*2, (b.height/2+22)/VH*2); }); }
addEventListener('resize',clearText); clearText(); document.fonts?.ready.then(clearText);
const chapters = [...document.querySelectorAll('.ch')].map(el=>({el,a:+el.dataset.in,b:+el.dataset.out}));
const hazeB = document.getElementById('hazeB'), hint = document.getElementById('hint'), signEl = document.getElementById('sign');
let target=0, p=0, hold=0, done=false, doneT=0, signedOnce=false;
let past = false;
const readScroll = ()=>{ const max=track.offsetHeight-innerHeight; target = max>0 ? Math.min(1,Math.max(0,scrollY/max)) : 0; past = scrollY > track.offsetHeight; };
addEventListener('scroll',readScroll,{passive:true}); readScroll();

const drag = {yaw:0,pitch:0,vx:0,on:false,x:0,y:0,used:false}, canDrag = ()=>p>.34 && p<.86;
addEventListener('pointerdown',e=>{ if(!canDrag() || e.target.closest('a,button')) return; drag.on=true; drag.x=e.clientX; drag.y=e.clientY; drag.vx=0; });
addEventListener('pointermove',e=>{ if(!drag.on) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY;
  drag.vx=-dx*.006; drag.yaw+=drag.vx; if(e.pointerType!=='touch') drag.pitch=Math.max(-1,Math.min(1,drag.pitch+dy*.004)); if(Math.abs(dx)+Math.abs(dy)>2) drag.used=true; });
const dragEnd = ()=>{ drag.on=false; };
addEventListener('pointerup',dragEnd); addEventListener('pointercancel',dragEnd);
let released = false;
const barEl = document.getElementById('bar'), bookEl = document.getElementById('book');
const rowEl = document.querySelector('.btnrow');
function bar(){ const r = bookEl.getBoundingClientRect(), q = rowEl.getBoundingClientRect();
  barEl.classList.toggle('on', past && r.top > innerHeight*.8 && !(q.top < innerHeight && q.bottom > 0)); }
let last = performance.now(), time = reduce ? 10 : 0;      // with motion off, the still view is one where no ring is seen edge-on
function frame(now){
  const dt = Math.min(.05,(now-last)/1000); last = now;
  if (past || !root.classList.contains('story')){ bar(); requestAnimationFrame(frame); return; }      // the scene is off screen: draw nothing
  if (!reduce) time += dt;
  p += (target-p)*(reduce?1:Math.min(1,dt*5));
  // the reader's scroll writes the signature, and scrolling back unwrites it
  hold = (p-.905)/.07; hold = Math.min(1,Math.max(0,hold));
  const nowDone = hold>=1;
  if (nowDone!==done){ done = nowDone; signEl.classList.toggle('signed',done);
    if (done && !signedOnce){ signedOnce = true; (window.dataLayer=window.dataLayer||[]).push({event:'sign_complete',page_path:location.pathname}); } }
  doneT = Math.min(1,Math.max(0,doneT+(done?dt/0.9:-dt/0.5)));

  const order = ss(.07,.25,p), ring = ss(.27,.40,p);
  U.uTime.value = time;
  U.uOrder.value = order; U.uRing.value = ring;
  U.uTurb.value = 1-.9*order;
  U.uTravel.value = 60*ss(0,.2,p) + time*1.4*(1-order);
  U.uWiki.value = ss(.36,.47,p);
  U.uDigi.value = ss(.33,.41,p);
  const shellOut = 1-ss(.80,.86,p);
  U.uTxt.value.copy(p<.1 ? clearA : clearB); U.uTxtA.value = p<.1 ? 1-ss(.07,.09,p) : ss(.10,.13,p); FU.uA.value = ss(.15,.23,p)*(1-ss(.27,.31,p));
  U.uShell.value = ss(.585,.63,p)*shellOut; sun.material.opacity = ss(.36,.47,p)*shellOut;
  SU.uK.value = ss(.478,.522,p); SU.uA.value = ss(.475,.49,p)*shellOut; SU.uSeal.value = ss(.592,.632,p)*(1-ss(.68,.70,p));
  SU.uOpen.value = 0;
  U.uLine.value = ss(.81,.90,p); U.uHold.value = hold; U.uDone.value = doneT;
  AU.uIn.value = ss(.29,.40,p); AU.uOut.value = ss(.78,.86,p);
  const ga = ss(.31,.37,p)*(1-ss(.78,.84,p)); WU.uA.value = ga*.9;
  for (const gd of guides){ gd.sp.material.opacity = ga; gd.halo.material.opacity = ga;
    gd.sp.position.y = gd.base.y + Math.sin(time*1.1+gd.i*1.7)*.14; const sc = AS*(.6+.4*ga); gd.sp.scale.set(sc,sc,1); }
  const wb = ss(.42,.48,p)*shellOut; U.uBall.value = wb; ball.material.opacity = wb; const bs = 4.84*(.8+.2*wb); ball.scale.set(bs,bs,1);
  ringMat.uniforms.uA.value = .5*ss(.33,.42,p)*shellOut; boxMat.uniforms.uA.value = .22*SU.uSeal.value*shellOut; penMat.uniforms.uA.value = .55*ss(.86,.90,p);
  { const sl = SU.uSeal.value, sa = sl*shellOut; globe.material.uniforms.uA.value = SU.uA.value*(1-sl)*(1-.45*ss(.70,.74,p)); globe.visible = globe.material.uniforms.uA.value>.01;
    wallIn.material.uniforms.uA.value = wallOut.material.uniforms.uA.value = barMat.uniforms.uA.value = sa; floorSh.material.opacity = sa*.8; wallIn.visible = wallOut.visible = floorSh.visible = sa>.01;
    const cd = camera.position.length(); for (const b of bars){ b.visible = sa>.01; b.renderOrder = b.position.distanceTo(camera.position)>cd ? -.5 : 5; } }
  { const pa = ss(.855,.90,p); for (const m of papers){ m.material.opacity = pa*m.userData.op; m.visible = pa>.01; } setPen(hold,ss(.89,.91,p),doneT); }
  inkU.uA.value = ss(.88,.905,p);
  hazeB.style.opacity = ss(.2,.34,p)*(1-ss(.82,.9,p));
  cam(p); camera.updateMatrixWorld();
  renderer.render(scene,camera);

  for (const c of chapters){
    const o = ss(c.a,c.a+.02,p)*(1-ss(c.b-.02,c.b,p)), y = (1-o)*14, cl = c.el.classList;
    c.el.style.opacity = o; c.el.style.visibility = o<.01 ? 'hidden' : 'visible';
    const bottom = cl.contains('bl') || cl.contains('low') || (VW<=700 && !cl.contains('mid') && !cl.contains('first'));
    c.el.style.transform = (cl.contains('mid')?'translateX(-50%) ':'') + (bottom ? `translateY(${y}px)` : `translateY(calc(-50% + ${y}px))`);
  }
  for (const L of labs){
    const o = ss(L.a[0],L.a[1],p)*(1-ss(L.b[0],L.b[1],p))*(L.move ? 1-ss(.268,.285,p)*(1-ss(.35,.375,p)) : 1);
    if (o<.01){ L.el.style.opacity = 0; continue; }
    if (L.move) L.pos.copy(p<.32 ? L.move.from : L.move.to);                 // a name leaves with its group, then comes back under its agent
    v.copy(L.pos).project(camera);
    if (v.z>1 || Math.abs(v.x)>1.05 || Math.abs(v.y)>1.05){ L.el.style.opacity = 0; continue; }
    L.el.style.opacity = o;
    L.el.style.transform = `translate(${(v.x*.5+.5)*VW}px,${(-v.y*.5+.5)*VH}px) translate(-50%,${L.move?'0':'-50%'})`;
  }
  if (!drag.on){ drag.yaw += drag.vx; drag.vx *= .94; if(!canDrag()){ drag.yaw = Math.atan2(Math.sin(drag.yaw),Math.cos(drag.yaw)); drag.vx = 0; } }
  document.body.classList.toggle('can-drag',canDrag()); document.body.classList.toggle('dragging',drag.on);
  hint.style.opacity = p<.02 ? 1 : 0;
  if (p>.995 && !released){ released = true; (window.dataLayer=window.dataLayer||[]).push({event:'hero_pin_release',page_path:location.pathname}); }
  bar();
  requestAnimationFrame(frame);
}
/* ---------- below the story: each block rises once ---------- */
if (!reduce && 'IntersectionObserver' in window){
  const io = new IntersectionObserver(es=>{ for (const e of es) if (e.isIntersecting){ e.target.classList.add('is-in'); io.unobserve(e.target); } },{rootMargin:'0px 0px -12% 0px'});
  document.querySelectorAll('.after [data-rise]').forEach(el=>{ el.classList.add('reveal'); io.observe(el); });
}
document.addEventListener('visibilitychange',()=>{ last = performance.now(); });
requestAnimationFrame(frame);
