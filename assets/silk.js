/* Flowing silk artwork. One hidden WebGL canvas draws every [data-silk] canvas on the page,
   each with its own colours and folds. The cloth bends towards the pointer. */
{
const PAL={ /* deep, body, warm, light */
home:['#22062f','#d11f6a','#ff6a3d','#ffc65c'],octagon:['#080d38','#2438e0','#3fa9ff','#ffd9c2'],advocate:['#36051d','#d81e4e','#ff7a59','#ffd0a8'],
coach:['#3a1203','#d9480f','#ff9a3d','#ffe2a0'],convoiq:['#02282c','#087f86','#37c9b4','#e4f7c8'],retail:['#14171c','#4d5a6e','#ff7a3d','#ffd3b0'],
vocalvault:['#1c0b40','#6a32d0','#ff5fa8','#ffcfdf'],hr:['#04233d','#1470b8','#58c4f5','#e8f7ff'],ragapi:['#06291a','#0e7a43','#8ccf4d','#f5f0a4'],buddy:['#420a22','#e0357c','#ff8f6b','#ffe0cc']};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const all=[...document.querySelectorAll('[data-silk]')].map((c,i)=>{const k=c.dataset.silk,p=PAL[k];c.style.background=`linear-gradient(60deg,${p[0]} 25%,${p[1]} 60%,${p[2]} 85%,${p[3]})`;
  const s={c,p:p.map(hex),seed:Object.keys(PAL).indexOf(k)*3.7+(c.dataset.end?9:0),mx:.7,my:.6,tx:.7,ty:.6,f:0,on:true,shown:false};
  const zone=c.closest('[data-zone]')||c.parentElement;zone.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();s.tx=(e.clientX-r.left)/r.width;s.ty=1-(e.clientY-r.top)/r.height;s.f=1});zone.addEventListener('pointerleave',()=>s.f=0);s.k=0;return s});
const cv=document.createElement('canvas'),gl=cv.getContext('webgl',{preserveDrawingBuffer:true,antialias:false});
let paused=still;
if(gl){
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform vec2 r,m;uniform float t,s,k;uniform vec3 A,B,C,D;
float h(vec2 p){for(int i=0;i<4;i++){float f=float(i);p+=vec2(sin(p.y*1.25+t*.22+s+f*1.9),cos(p.x*1.05-t*.17+s*1.3+f*1.3))*.62;}return sin(p.x*2.3+p.y*1.5)*.5+.5;}
void main(){vec2 u=gl_FragCoord.xy/r,p=u*vec2(r.x/r.y,1.)*2.1;vec2 d=(u-m)*vec2(r.x/r.y,1.);p+=d*exp(-dot(d,d)*7.)*k*1.1;
float e=.012,q=h(p),x=(h(p+vec2(e,0.))-q)/e,y=(h(p+vec2(0.,e))-q)/e;vec3 n=normalize(vec3(-x,-y,1.25));
float l=max(dot(n,normalize(vec3(-.5,.75,.6))),0.),g=pow(max(dot(n,normalize(vec3(-.25,.5,1.))),0.),18.);
vec3 c=mix(A,B,smoothstep(.02,.5,q));c=mix(c,C,smoothstep(.42,.82,q));c=mix(c,D,smoothstep(.8,1.,q)*.85);
c=c*(.34+.86*l)+D*g*.34;
float z=smoothstep(.12,.95,u.x*.78+u.y*.62);c=mix(A,c,z);
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.028;gl_FragColor=vec4(c,1.);}`));
gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
const U=Object.fromEntries([...'rmtskABCD'].map(n=>[n,gl.getUniformLocation(pr,n)]));
const paint=(s,t)=>{const w=s.c.clientWidth,h=s.c.clientHeight;if(!w||!h)return;const q=Math.min(1,760/w),W=Math.round(w*q),H=Math.round(h*q);
  if(s.c.width!==W||s.c.height!==H){s.c.width=W;s.c.height=H}if(cv.width<W)cv.width=W;if(cv.height<H)cv.height=H; /* only ever grows: resizing it is slow */
  gl.viewport(0,0,W,H);gl.uniform2f(U.r,W,H);gl.uniform2f(U.m,s.mx,s.my);gl.uniform1f(U.t,t);gl.uniform1f(U.s,s.seed);gl.uniform1f(U.k,s.k);['A','B','C','D'].forEach((n,i)=>gl.uniform3fv(U[n],s.p[i]));gl.drawArrays(gl.TRIANGLES,0,3);
  s.c.getContext('2d').drawImage(cv,0,cv.height-H,W,H,0,0,W,H);s.shown=true};
const io=new IntersectionObserver(es=>es.forEach(e=>{const s=all.find(s=>s.c===e.target);s.on=e.isIntersecting}),{rootMargin:'80px'});all.forEach(s=>io.observe(s.c));
let last=0,T=14;const run=now=>{requestAnimationFrame(run);if(now-last<30)return;const dt=Math.min(.06,(now-last)/1000);last=now;if(!paused)T+=dt;
  for(const s of all){if(!s.on||s.c.closest('[inert]'))continue;if(paused&&s.shown&&s.c.clientWidth===s.w)continue;s.w=s.c.clientWidth;s.mx+=(s.tx-s.mx)*.09;s.my+=(s.ty-s.my)*.09;s.k+=((paused?0:s.f)-s.k)*.07;paint(s,T)}};
all.forEach(s=>paint(s,T));requestAnimationFrame(run)}
window.motion={get paused(){return paused},toggle(){paused=!paused;document.documentElement.classList.toggle('still',paused);return paused}};
/* the highlight in the floating menu follows the pointer, then returns to the current section */
const nav=document.querySelector('.dock');
if(nav){const L=[...nav.querySelectorAll('a')];let cur=nav.querySelector('[aria-current]');const to=a=>{nav.style.setProperty('--o',a?1:0);if(a){nav.style.setProperty('--x',a.offsetLeft+'px');nav.style.setProperty('--w',a.offsetWidth+'px')}L.forEach(x=>x.classList.toggle('hot',x===a))};
L.forEach(a=>{a.onpointerenter=a.onfocus=()=>to(a)});nav.onpointerleave=()=>to(cur);nav.addEventListener('focusout',()=>to(cur));to(cur);
const S=L.map(a=>[a,a.getAttribute('href')[0]==='#'&&document.querySelector(a.getAttribute('href'))]).filter(x=>x[1]);
if(S.length)addEventListener('scroll',()=>{let c=null;S.forEach(([a,s])=>{if(s.getBoundingClientRect().top<innerHeight*.45)c=a});if(c!==cur){cur=c;L.forEach(a=>a===c?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(!nav.matches(':hover'))to(c)}},{passive:true})}
}
