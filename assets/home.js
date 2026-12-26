/* Home page: the throwable projects, the search that makes them jump, and one small toy per tile. */
{
let paused=calm;const seen=new Set(),frames=[];
const watch=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)));
const loop=(el,fn)=>{watch.observe(el);frames.push([el,fn]);queueMicrotask(()=>fn(0))};           /* fn(dt) runs only while el is on screen */
let last=0;const tick=t=>{const dt=Math.min(50,t-last);last=t;frames.forEach(([el,fn])=>{if(seen.has(el))fn(dt)});requestAnimationFrame(tick)};requestAnimationFrame(tick);
const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));

/* ---------- Throwable projects ---------- */
const oct=[...Array(8)].map((_,i)=>[0,1].map(k=>66+(k?Math.sin:Math.cos)((22.5+i*45)*Math.PI/180)*70).map(v=>v.toFixed(1)).join(' ')).join('L');
const T=[
['octagon','Octagon','6 agents, one orchestrator',132,132,'oct',`<path d="M${oct}Z" fill="#2233dd"/><path d="M66 66L66 20M66 66L106 43M66 66L106 89M66 66L66 112M66 66L26 89M66 66L26 43" stroke="#8f9aff" stroke-width="4"/>${[[66,20],[106,43],[106,89],[66,112],[26,89],[26,43]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#fff"/>`).join('')}<rect x="17" y="50" width="98" height="33" rx="16" fill="#fff"/><text x="66" y="73" fill="#2233dd">Octagon</text>`],
['advocate','Customer Advocate Agent','helps before the customer calls',134,134,'c',`<circle cx="67" cy="67" r="67" fill="#fff"/><g stroke="#d81e4e" stroke-width="27" fill="none"><circle cx="67" cy="67" r="53.5" stroke-dasharray="42 42.03" stroke-dashoffset="21"/></g><circle cx="67" cy="67" r="40" fill="#fff" stroke="#e4d9c8" stroke-width="2"/><text x="67" y="73" fill="#b3173f" style="font-size:18px">Advocate</text>`],
['convoiq','ConvoIQ','150,000+ calls a day',150,112,'r',`<path d="M24 40h102l20 60a10 10 0 0 1-10 12H14A10 10 0 0 1 4 100Z" fill="#0b7f86"/><path d="M4 100a10 10 0 0 0 10 12h122a10 10 0 0 0 10-12Z" fill="#075b61"/><path d="M2 34C2 -8 148 -8 148 34v8a6 6 0 0 1-6 6h-24a6 6 0 0 1-6-6V32H38v10a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6Z" fill="#0a4b50"/><circle cx="75" cy="56" r="15" fill="#fff"/><circle cx="75" cy="56" r="6" fill="#0b7f86"/><text x="75" y="93" fill="#fff">ConvoIQ</text>`],
['coach','Smart AI Coach','46% lower field error rate',158,100,'r',`<path d="M16 78C16 -24 142 -24 142 78Z" fill="#f4561b"/><path d="M100 8C132 20 142 46 142 78h-26C116 48 112 24 100 8Z" fill="#c93f0c"/><path d="M66 4h26v36H66Z" fill="#ff8a55"/><rect y="74" width="158" height="26" rx="13" fill="#c93f0c"/><text x="79" y="67" fill="#fff">Coach</text>`],
['retail','Retail Store Visit Count','35–40 fps at the edge',148,104,'r',`<rect x="18" width="40" height="22" rx="6" fill="#4a515c"/><rect y="12" width="148" height="92" rx="14" fill="#23272e"/><circle cx="104" cy="58" r="35" fill="#4a515c"/><circle cx="104" cy="58" r="26" fill="#7cc4ff"/><circle cx="104" cy="58" r="13" fill="#0f2a44"/><circle cx="95" cy="48" r="6" fill="#fff"/><circle cx="18" cy="30" r="5" fill="#ff4d2e"/><text x="35" y="70" fill="#fff" style="font-size:19px">Retail</text>`],
['vocalvault','VocalVault','audio search without text',158,104,'r',`<rect width="158" height="104" rx="10" fill="#5a32b0"/><rect x="12" y="10" width="134" height="66" rx="5" fill="#fff"/><rect x="12" y="38" width="134" height="38" fill="#ff8fc0"/><text x="79" y="31" fill="#5a32b0">VocalVault</text><rect x="36" y="42" width="86" height="28" rx="14" fill="#3c1f80"/><g fill="#fff"><circle cx="52" cy="56" r="10"/><circle cx="106" cy="56" r="10"/></g><g fill="#3c1f80"><circle cx="52" cy="56" r="4"/><circle cx="106" cy="56" r="4"/></g><path d="M36 104l8-18h70l8 18Z" fill="#3c1f80"/>`],
['hr','HR-automation','six agents and a supervisor',104,136,'r',`<rect width="104" height="136" rx="10" fill="#fff"/><path d="M0 44V10A10 10 0 0 1 10 0H94a10 10 0 0 1 10 10V44Z" fill="#1787d4"/><rect x="36" y="8" width="32" height="8" rx="4" fill="#0b2740"/><circle cx="52" cy="50" r="19" fill="#0b2740"/><circle cx="52" cy="45" r="8" fill="#ffd9b8"/><path d="M38 62a14 11 0 0 1 28 0a19 19 0 0 1-28 0" fill="#ffd9b8"/><text x="52" y="98" fill="#0b2740" style="font-size:18px">HR-auto</text><path d="M18 112H86M30 123H74" stroke="#b9c9d6" stroke-width="5" stroke-linecap="round"/>`],
['ragapi','rag-api','private question answering',108,134,'r',`<path d="M8 0H100a8 8 0 0 1 8 8V126a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V8A8 8 0 0 1 8 0" fill="#0e7a43"/><path d="M0 8A8 8 0 0 1 8 0H18V134H8a8 8 0 0 1-8-8Z" fill="#085a30"/><path d="M78 0h16v40l-8-8-8 8Z" fill="#ff5a36"/><rect x="26" y="50" width="74" height="40" rx="3" fill="#fff"/><text x="63" y="77" fill="#0e7a43">rag-api</text>`],
['buddy','buddy_msg','real-time messaging',150,112,'r',`<path d="M24 0H126a24 24 0 0 1 24 24V66a24 24 0 0 1-24 24H56L30 112V90H24A24 24 0 0 1 0 66V24A24 24 0 0 1 24 0" fill="#e8337f"/><text x="75" y="42" fill="#fff" style="font-size:22px">buddy_msg</text><g fill="#fff"><circle cx="55" cy="64" r="6"/><circle cx="75" cy="64" r="6"/><circle cx="95" cy="64" r="6"/></g>`]];
const {Engine,Bodies,Body,Composite,Constraint,Sleeping,Query}=Matter;
const top=$('#top'),name=$('#name'),box=$('#toys'),cap=$('#cap'),cap0=cap.textContent;
box.innerHTML=T.map(([i,n,f,w,h,,s])=>`<a href="projects/${i}.html" data-i="${i}" draggable="false" aria-label="${n}, ${f}"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg></a>`).join('');
const eng=Engine.create({enableSleeping:true,positionIterations:10});eng.gravity.y=1.1;
let toys=[],W=0;
const wake=()=>toys.forEach(t=>Sleeping.set(t.b,false));
const paint=()=>toys.forEach(t=>{t.el.style.transform=`translate(${(t.b.position.x-t.w/2-t.dx).toFixed(1)}px,${(t.b.position.y-t.h/2-t.dy).toFixed(1)}px) rotate(${t.b.angle.toFixed(3)}rad)`});
const step=()=>{for(const t of toys){const b=t.b;if(!b.isSleeping&&b!==grab?.body){let a=Math.atan2(Math.sin(b.angle),Math.cos(b.angle));Body.setAngularVelocity(b,b.angularVelocity*.97-a*.006)}  /* keeps the names readable */
  if(b.position.y>H0+200||b.position.x<-200||b.position.x>W+200){Body.setPosition(b,{x:W/2,y:-100});Body.setVelocity(b,{x:0,y:0})}
  if(b.speed>38)Body.setVelocity(b,{x:b.velocity.x*.6,y:b.velocity.y*.6})}
  Engine.update(eng,1000/60)};
let grab=null,H0=0;
const build=()=>{W=top.clientWidth;Composite.clear(eng.world,false);grab=null;
  const o=top.getBoundingClientRect(),cs=getComputedStyle(name),g=document.createElement('canvas').getContext('2d');g.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const node=name.firstChild,r=document.createRange(),nr=name.getBoundingClientRect(),fs=parseFloat(cs.fontSize),lh=parseFloat(cs.lineHeight),m=g.measureText('A'),
   base=nr.bottom-o.top-lh/2+(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2,fixed=[];H0=base;
  [...node.data].forEach((c,i)=>{if(c===' ')return;r.setStart(node,i);r.setEnd(node,i+1);const q=r.getBoundingClientRect(),up=g.measureText(c).actualBoundingBoxAscent;fixed.push(Bodies.rectangle(q.left-o.left+q.width/2,base-up/2,q.width-fs*.02,up,{isStatic:true,chamfer:{radius:Math.min(q.width,up)*.12}}))});
  const S={isStatic:true};fixed.push(Bodies.rectangle(W/2,base+100,W+800,200,S),Bodies.rectangle(-100,base-1500,200,4000,S),Bodies.rectangle(W+100,base-1500,200,4000,S),Bodies.rectangle(W/2,-1300,W+800,200,S));
  const k=Math.max(.6,Math.min(1.12,W/1290));
  toys=T.map(([i,n,f,w,h,kind],j)=>{const el=box.children[j],sw=w*k,sh=h*k,x=W*(((j*5)%9)+.7)/9.4,y=-120-j*95,opt={restitution:.42,friction:.35,frictionAir:.008,density:.0012,sleepThreshold:50};
   const b=kind==='c'?Bodies.circle(x,y,sw/2,opt):kind==='oct'?Bodies.polygon(x,y,8,70*k,opt):Bodies.rectangle(x,y,sw,sh,{...opt,chamfer:{radius:12*k}});
   Body.setAngle(b,(j%3-1)*.35);el.style.width=sw+'px';el.style.height=sh+'px';return{id:i,el,b,w:sw,h:sh,dx:0,dy:0,cap:`${n}: ${f}`}});
  Composite.add(eng.world,[...fixed,...toys.map(t=>t.b)]);
  if(paused)for(let i=0;i<700;i++)step();paint()};
let idle=0,acc=0;loop(top,dt=>{if(paused&&!grab)return;acc+=dt;while(acc>=1000/60){step();acc-=1000/60}paint();
  if((idle+=dt)>4500&&!grab){idle=0;hop([toys[Math.random()*toys.length|0]],.7)}});

const hop=(ts,p=1)=>{ts.forEach(t=>{Sleeping.set(t.b,false);Body.setVelocity(t.b,{x:(Math.random()-.5)*5*p,y:-(11+Math.random()*3)*p});Body.setAngularVelocity(t.b,(Math.random()-.5)*.16)})};
/* still mode: work out where things land, then show only the result */
const settle=()=>{if(paused){for(let i=0;i<500;i++)step();paint()}};
let moved=0;
box.addEventListener('pointerdown',e=>{const el=e.target.closest('a');if(!el||e.button)return;const t=toys.find(t=>t.el===el),o=top.getBoundingClientRect(),p={x:e.clientX-o.left,y:e.clientY-o.top};wake();moved=0;
  const c=Math.cos(-t.b.angle),s=Math.sin(-t.b.angle),dx=p.x-t.b.position.x,dy=p.y-t.b.position.y;
  grab={body:t.b,id:e.pointerId,sx:p.x,sy:p.y,c:Constraint.create({pointA:p,bodyB:t.b,pointB:{x:dx,y:dy},length:0,stiffness:.12,damping:.08})};Composite.add(eng.world,grab.c)});
addEventListener('pointermove',e=>{if(!grab||e.pointerId!==grab.id)return;const o=top.getBoundingClientRect();grab.c.pointA={x:Math.max(10,Math.min(W-10,e.clientX-o.left)),y:Math.min(H0-10,e.clientY-o.top)};moved=Math.max(moved,Math.hypot(e.clientX-o.left-grab.sx,e.clientY-o.top-grab.sy))});
const drop=e=>{if(!grab||e.pointerId!==grab.id)return;Composite.remove(eng.world,grab.c);grab=null;idle=0;settle()};addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
box.addEventListener('click',e=>{if(moved>7){e.preventDefault();moved=0}});box.addEventListener('dragstart',e=>e.preventDefault());
const tell=e=>{const el=e.target.closest('a');cap.textContent=el?toys.find(t=>t.el===el).cap:cap0};box.addEventListener('pointerover',tell);box.addEventListener('focusin',tell);box.addEventListener('pointerout',()=>cap.textContent=cap0);box.addEventListener('focusout',()=>cap.textContent=cap0);
$('#toss').onclick=()=>{toys.forEach(t=>t.el.classList.remove('dim'));wake();hop(toys,1.25);settle()};
const hold=$('#hold'),lab=()=>{hold.textContent=paused?'Play motion':'Pause motion'};hold.removeAttribute('aria-pressed');hold.onclick=()=>{paused=!paused;lab()};lab();
document.fonts.load('700 100px Gabarito').catch(()=>{}).finally(()=>{build();let w=W;new ResizeObserver(()=>{if(top.clientWidth!==w){w=top.clientWidth;build()}}).observe(top)});

/* ---------- Search: BM25, then MMR. The corpus is this page's own bullet points ---------- */
const stop=new Set('a an and are as at be by did do does for from has have he her his how i in is it its me my of on or she tell that the their they this to use used using was what when where which who why with work worked works you your about any can show system systems experience project projects built build'.split(' '));
const stem=w=>w.length>4?w.replace(/(ations|ation|ings|ing|ers|er|ed|es|s|e)$/,''):w.replace(/s$/,'');
const words=s=>(s.toLowerCase().replace(/c[iI]\/cd/g,'cicd').match(/[a-z0-9]+/g)||[]).filter(w=>!stop.has(w)).map(stem);
const docs=$$('[data-doc] li,li[data-doc]').map(el=>{const box=el.closest('[data-doc]'),w=words(el.textContent+' '+box.dataset.doc+' '+(el.dataset.k||'')+' '+(box.dataset.tags||'')),tf={};
  w.forEach(x=>tf[x]=(tf[x]||0)+1);return{el,box,tf,n:w.length}});
const avg=docs.reduce((s,d)=>s+d.n,0)/docs.length,df={};
docs.forEach(d=>Object.keys(d.tf).forEach(w=>df[w]=(df[w]||0)+1));
const idf=w=>df[w]?Math.log(1+(docs.length-df[w]+.5)/(df[w]+.5)):0;
const bm=(q,d)=>q.reduce((s,w)=>{const f=d.tf[w]||0;return s+idf(w)*f*2.2/(f+1.2*(.25+.75*d.n/avg))},0);
const cos=(a,b)=>{let t=0,x=0,y=0;for(const w in a.tf){const v=a.tf[w]*idf(w);x+=v*v;if(b.tf[w])t+=v*b.tf[w]*idf(w)}for(const w in b.tf)y+=(b.tf[w]*idf(w))**2;return t/Math.sqrt(x*y)};
const search=(text,lam)=>{const q=[...new Set(words(text))];
  let pool=docs.map(d=>({d,s:bm(q,d)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,12);
  if(!pool.length)return[];const top=pool[0].s;pool=pool.filter(x=>x.s>top*.3);const out=[];
  while(pool.length&&out.length<3){let best=0,bv=-9;pool.forEach((x,i)=>{const v=lam*x.s/top-(1-lam)*Math.max(0,...out.map(o=>cos(o.d,x.d)));if(v>bv){bv=v;best=i}});out.push(pool.splice(best,1)[0])}
  return out};
const ask=async text=>{if(!text.trim())return;const hits=search(text,.7),ids=new Set(hits.map(h=>h.d.box.id));
  $('#ans').innerHTML=hits.length?'<ul>'+hits.map(h=>`<li><a href="#" data-d="${docs.indexOf(h.d)}">${esc(h.d.box.dataset.doc)}</a><p>${esc([...h.d.el.childNodes].map(n=>n.textContent).filter(Boolean).join(' '))}</p></li>`).join('')+'</ul>':'<p>Nothing on this page matches that. Try a tool, a project name or a topic such as evaluation.</p>';
  const up=toys.filter(t=>ids.has(t.id));toys.forEach(t=>t.el.classList.toggle('dim',up.length>0&&!up.includes(t)));wake();hop(up);settle()};
$('#ask').onsubmit=e=>{e.preventDefault();ask($('#q').value)};
$('#ans').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();$$('.found').forEach(x=>x.classList.remove('found'));const el=docs[a.dataset.d].el,d=el.closest('details');if(d)d.open=true;el.classList.add('found');el.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})};
$('#sugg').innerHTML=['Fine-tuning','Vision','Evaluation','Kubernetes','Audio'].map(t=>`<button type="button">${t}</button>`).join('');
$('#sugg').onclick=e=>{const b=e.target.closest('button');if(b){$('#q').value=b.textContent;ask(b.textContent)}};

/* ---------- Toys ---------- */
const picks=(id,names,fn)=>{const b=$(id);b.innerHTML=names.map(n=>`<button type="button">${n}</button>`).join('');const go=i=>{[...b.children].forEach((x,j)=>x.setAttribute('aria-pressed',i===j));fn(i)};b.onclick=e=>{const x=e.target.closest('button');if(x)go([...b.children].indexOf(x))};go(0)};
/* fit a canvas to its box and return a context in CSS pixels */
const fit=c=>{const w=c.clientWidth,h=c.clientHeight,d=devicePixelRatio||1;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h]};

{/* Octagon: a request travels to the agents that handle it */
const N=[['Prior authorization',320,34],['Case management',535,95],['Cited answers',535,235],['Incident mapping',320,296],['Trending issues',105,235],['Known fixes',105,95]];
const R=[['Is this covered by policy?',[2],'The RAG agent answers from guidelines and policies, with a citation.'],['Authorize a procedure',[0,2],'Prior authorization works with cited policy text.'],['The system is down',[3,4,5],'Matched to a ServiceNow incident, checked for a trend, fixed at first contact.']];
$('#oc').innerHTML=N.map(([,x,y])=>`<path class="l" d="M320 165L${x} ${y}"/>`).join('')+'<circle cx="320" cy="165" r="52" fill="#fff"/><text x="320" y="171" style="fill:#2233dd;font-size:15px">Orchestrator</text>'+N.map(([t,x,y])=>`<g class="n"><rect x="${x-98}" y="${y-25}" width="196" height="50" rx="25"/><text x="${x}" y="${y+6}">${t}</text></g>`).join('')+'<g id="oc-p"></g>';
let live=[],k=0;
picks('#oc-b',R.map(r=>r[0]),i=>{const on=R[i][1];$$('#oc .l').forEach((l,j)=>l.classList.toggle('on',on.includes(j)));$$('#oc .n').forEach((n,j)=>n.classList.toggle('on',on.includes(j)));$('#oc-o').textContent=R[i][2];live=on;$('#oc-p').innerHTML=on.map(()=>'<circle r="9" fill="#ffd34d"/>').join('');put()});
function put(){[...$('#oc-p').children].forEach((c,j)=>{const [,x,y]=N[live[j]],u=k<1?k:2-k,v=.3+u*.42;c.setAttribute('cx',320+(x-320)*v);c.setAttribute('cy',165+(y-165)*v)})}
loop($('#oc'),dt=>{if(!paused){k=(k+dt/900)%2;put()}});put()}

{/* Advocate: reason, act, observe, then step in */
const N=[['Reason',70,125],['Use a tool',200,52],['Observe',330,125],['Step in',200,198]],say=['Reads what happened and decides what to check.','Runs a tool over MCP to read live customer context.','Looks at the result. Enough to act on?','The customer gets help first. No call needed.'];
$('#ad').innerHTML='<path d="M70 125Q90 52 200 52T330 125Q310 198 200 198" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>'+N.map(([t,x,y])=>`<g class="n"><circle cx="${x}" cy="${y}" r="48"/><text x="${x}" y="${y+6}">${t}</text></g>`).join('');
const n=$$('#ad .n'),b=$('#ad-b');b.onclick=async()=>{if(b.disabled)return;b.disabled=true;for(const i of [0,1,2,0,1,2,3]){n.forEach((x,j)=>x.classList.toggle('on',i===j));$('#ad-o').textContent=say[i];await wait(850)}b.disabled=false;b.textContent='Run it again'}}

{/* ConvoIQ: 150,000 calls in 4 hours = 10.4 a second */
const c=$('#cv'),rate=150000/14400;let n=0,shown=-1;const draw=()=>{const [g,w,h]=fit(c),s=19,cols=Math.floor(w/s),rows=Math.floor(h/s),cap=cols*rows,k=Math.floor(n),fill=k%cap;
  for(let i=0;i<cap;i++){const x=(i%cols)*s+s/2,y=(Math.floor(i/cols))*s+s/2,age=i<fill?(n-(k-fill+i))/6:9,on=i<fill;g.globalAlpha=on?1:.22;g.fillStyle=on&&age<1?'#ffd34d':'#fff';g.beginPath();g.arc(x,y,on?6.5+Math.max(0,1-age)*3:3,0,7);g.fill()}
  if(k!==shown)$('#cv-n').textContent=(shown=k).toLocaleString('en-US')};
loop(c,dt=>{if(!paused)n+=rate*dt/1000;draw()})}

{/* Coach: 100 errors before, 54 after */
const c=$('#co');c.innerHTML='<i></i>'.repeat(100);const a=[...c.children],gone=[...Array(100).keys()].sort((x,y)=>(x*37+11)%101-(y*37+11)%101).slice(0,46);gone.forEach((g,i)=>a[g].style.transitionDelay=i*14+'ms');let on=false;
$('#co-b').onclick=e=>{on=!on;gone.forEach(g=>a[g].classList.toggle('off',on));e.target.textContent=on?'Turn it off':'Turn the coach on';$('#co-o').textContent=on?'54 remain with the coach':'For every 100 errors before'}}

{/* Retail: the box updates only once per frame, the person never stops */
const c=$('#re'),f=$('#re-f');let t=0,bx=0,since=1e9;const man=(g,x,y)=>{g.fillStyle='#fff';g.beginPath();g.arc(x,y-34,11,0,7);g.fill();g.beginPath();g.roundRect(x-14,y-20,28,46,12);g.fill();const s=paused?0:Math.sin(t/70)*9;g.strokeStyle='#fff';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(x-4,y+24);g.lineTo(x-4+s,y+50);g.moveTo(x+4,y+24);g.lineTo(x+4-s,y+50);g.stroke()};
loop(c,dt=>{const [g,w,h]=fit(c);if(!paused){t+=dt;since+=dt}const span=w+100,x=paused&&!t?w/2:(t*.62)%span-50,y=h/2-4;if(since>=1000/f.value){bx=x;since=0}
  g.fillStyle='#343a44';g.fillRect(0,y+54,w,3);man(g,x,y);g.strokeStyle='#ff9d66';g.lineWidth=4;g.strokeRect(bx-27,y-52,54,110);g.fillStyle='#ff9d66';g.font='600 14px Inter,sans-serif';g.fillText('visitor',bx-27,y-60)});
f.oninput=()=>$('#re-o').textContent=f.value+' fps'}

{/* VocalVault: play the bars (sound starts only after a press) */
const v=$('#vv'),n=28,scale=[0,3,5,7,10];v.innerHTML=[...Array(n)].map((_,i)=>`<button type="button" aria-label="Note ${i+1}" ${i?'tabindex="-1"':''}><i style="height:${(18+Math.abs(Math.sin(i*.33)*Math.cos(i*.9+.4))*52).toFixed(0)}%"></i></button>`).join('');
let ac,prev=-1,down=false;const play=(i,sound)=>{const b=v.children[i];if(!b)return;b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),130);if(!sound)return;ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.value=196*2**((scale[i%5]+12*Math.floor(i/5)/2)/12);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.5)};
const at=e=>{const r=v.getBoundingClientRect();return Math.floor((e.clientX-r.left)/r.width*n)};
v.onpointerdown=e=>{down=true;prev=at(e);play(prev,true)};v.onpointermove=e=>{const i=at(e);if(i!==prev){prev=i;play(i,down)}};addEventListener('pointerup',()=>down=false);addEventListener('pointercancel',()=>down=false);
v.onkeydown=e=>{const i=[...v.children].indexOf(document.activeElement),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const j=(i+d+n)%n;v.children[j].focus();play(j,true)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();play(i,true)}}}

{/* HR: sample candidates re-rank by role */
const L=$('#hr-l'),C=[['Sample A',[91,48,63]],['Sample B',[72,88,40]],['Sample C',[55,67,94]],['Sample D',[83,35,71]],['Sample E',[38,76,58]]];L.innerHTML=C.map(([n])=>`<div><span>${n}</span><i></i><b></b></div>`).join('');
picks('#hr-b',['Backend','Data science','Design'],r=>{const o=C.map((_,i)=>i).sort((a,b)=>C[b][1][r]-C[a][1][r]);C.forEach(([,s],i)=>{const d=L.children[i],p=o.indexOf(i);d.style.transform=`translateY(${p*50}px)`;d.classList.toggle('top',!p);d.children[1].style.width=s[r]+'%';d.children[2].textContent=s[r]})})}

{/* rag-api: the passage that answers the question lights up */
const D=['Text is split by paragraph, recursively or by sentence.','Chunks are stored in ChromaDB.','Answers come from a local model through Ollama.','They can be single-turn, multi-turn or streamed.','Every request needs an API key, and rate limits apply.'];
$('#ra-d').innerHTML=D.map(s=>`<span>${s}</span>`).join(' ');
picks('#ra-b',['Where does the model run?','Is it protected?','Can it stream?'],i=>[...$('#ra-d').children].forEach((s,j)=>s.classList.toggle('on',j===[2,4,3][i])))}

{/* buddy_msg: sent, read, typing, reply */
const m=$('#bu-m'),add=(t,c='',tag='p')=>{const p=document.createElement(tag);p.className=c;p.textContent=t;m.append(p);while(m.children.length>9)m.firstChild.remove();return p};
const R=['Got it. That took one socket and no refresh.','Read you loud and clear.','Ha, I was about to say the same.'];let k=0;add('Hey, are you there?');add('Always online.','me');
$('#bu-f').onsubmit=async e=>{e.preventDefault();const i=$('#bu-i'),t=i.value.trim();if(!t)return;i.value='';add(t,'me');const s=add('Sent','','small');await wait(500);s.textContent='Read';await wait(400);const d=add('typing…');await wait(1100);d.remove();add(R[k++%3])}}

/* ---------- Skills: link each to the projects whose text on this page names it ---------- */
const U={'Multi-agent orchestration':'octagon advocate hr','LangGraph':'hr','MCP':'advocate','RAG':'octagon advocate ragapi','LLM evaluation':'advocate coach','QLoRA fine-tuning':'coach','Computer vision':'retail','GCP':'coach','GKE':'coach','Kubernetes':'coach','Docker':'ragapi','CI/CD':'octagon','FastAPI':'hr ragapi','Microservices':'convoiq','Milvus':'advocate','Vector databases':'advocate vocalvault ragapi','Embeddings':'vocalvault','Monitoring dashboards':'hr','Incident triage':'octagon','Token and GPU cost optimization':'coach convoiq'};
const full=Object.fromEntries(T.map(t=>[t[0],t[1]]));
$$('.sk td:last-child').forEach(td=>{td.innerHTML='<div>'+td.textContent.replace('Logs, metrics and traces','Logs; metrics and traces').split(', ').map(s=>s.replace('Logs;','Logs,')).map(s=>U[s]?`<button type="button" aria-pressed="${s==='Milvus'}">${s}</button>`:`<span>${s}</span>`).join('')+'</div>'});
$('.sk [aria-pressed=true]').closest('td').append($('#sk-o'));
$('.sk').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('.sk button').forEach(x=>x.setAttribute('aria-pressed',x===b));b.closest('td').append($('#sk-o'));$('#sk-o').innerHTML=esc(b.textContent)+': used in '+U[b.textContent].split(' ').map(i=>`<a href="projects/${i}.html">${full[i]}</a>`).join(', ')};
}
