/* Home page: scroll motion, data-flow pulses, expanding panels and the search. */
{
const hold=$('#hold'),lab=()=>hold.textContent=motion.paused?'Play motion':'Pause motion';hold.onclick=()=>{motion.toggle();lab()};lab();

/* ---------- Scroll: the opening panel shrinks, words fill in, cards settle behind each other ---------- */
const top=$('#top'),words_=$$('#say span'),cards=$$('.card');cards.forEach((c,i)=>c.style.setProperty('--i',i));
let queued=false;const onScroll=()=>{queued=false;const H=innerHeight;
  if(!calm){top.style.transform=`scale(${1-Math.min(1,scrollY/H)*.09})`;
    cards.forEach((c,i)=>{const n=cards[i+1];let s=1;if(n&&getComputedStyle(c).position==='sticky'){const gap=n.getBoundingClientRect().top-c.getBoundingClientRect().top;s=1-.07*(1-Math.max(0,Math.min(1,gap/c.offsetHeight)))}c.style.transform=s===1?'':`scale(${s})`})}
  const r=$('#say').getBoundingClientRect(),u=calm?1:(H*.82-r.top)/(r.height+H*.22);words_.forEach((w,i)=>w.classList.toggle('lit',i/words_.length<u))};
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}},{passive:true});addEventListener('resize',onScroll);onScroll();

/* ---------- Data-flow pulses. Hovering a card speeds its pulse up and moves the drawing with the pointer ---------- */
const live=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?live.add(e.target):live.delete(e.target)));
const F=cards.map(c=>{const w=$('.w',c),n=w.getTotalLength(),stops=[[135,62],[265,142],[135,222],[265,302]].map(([x,y])=>{let b=0,d=1e9;for(let i=0;i<=200;i++){const p=w.getPointAtLength(n*i/200),q=Math.hypot(p.x-x,p.y-y);if(q<d){d=q;b=i/200}}return b});
  const f={c,w,n,stops,p:$$('.p',c),b:$('.b',c),u:0,v:1,on:-1};io.observe(c);c.addEventListener('pointerenter',()=>f.v=2.2);c.addEventListener('pointerleave',()=>{f.v=1;c.style.setProperty('--tx',0);c.style.setProperty('--ty',0)});
  c.addEventListener('pointermove',e=>{if(motion.paused)return;const r=c.getBoundingClientRect();c.style.setProperty('--tx',((e.clientX-r.left)/r.width-.5).toFixed(2));c.style.setProperty('--ty',((e.clientY-r.top)/r.height-.5).toFixed(2))});return f});
const put=f=>{const u=Math.min(1,f.u),p=f.w.getPointAtLength(f.n*u);f.b.setAttribute('cx',p.x);f.b.setAttribute('cy',p.y);let k=0;f.stops.forEach((s,i)=>{if(u>=s-.05)k=i});if(k!==f.on){f.on=k;f.p.forEach((g,i)=>g.classList.toggle('on',i===k))}};
F.forEach(put);let last=0;const run=t=>{const dt=Math.min(50,t-last);last=t;if(!motion.paused)F.forEach(f=>{if(live.has(f.c)){f.u+=dt/4200*f.v;if(f.u>1.25)f.u=0;put(f)}});requestAnimationFrame(run)};requestAnimationFrame(run);

/* ---------- Open-source panels: one is always open ---------- */
const fans=$$('.fan'),open=f=>fans.forEach(x=>x.classList.toggle('open',x===f));
fans.forEach(f=>{f.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY))open(f)});f.addEventListener('focusin',()=>open(f));f.addEventListener('click',e=>{if(!f.classList.contains('open')){e.preventDefault();open(f)}},true)});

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
const ask=text=>{if(!text.trim())return;const hits=search(text,.7);$('#ans').innerHTML=hits.length?'<ul>'+hits.map(h=>`<li><a href="#" data-i="${docs.indexOf(h.d)}">${esc(h.d.box.dataset.doc)}</a><p>${esc([...h.d.el.childNodes].map(n=>n.textContent).filter(Boolean).join(' '))}</p></li>`).join('')+'</ul>':'<p>Nothing on this page matches that. Try a tool, a project name or a topic such as evaluation.</p>'};
$('#ask').onsubmit=e=>{e.preventDefault();ask($('#q').value)};
$('#ans').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();$$('.found').forEach(x=>x.classList.remove('found'));const el=docs[a.dataset.i].el,d=el.closest('details'),f=el.closest('.fan');if(d)d.open=true;if(f)open(f);el.classList.add('found');el.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})};
$('#sugg').innerHTML=['Have you fine-tuned models?','Vector search and RAG','Kubernetes','Any patents?'].map(t=>`<button type="button">${t}</button>`).join('');
$('#sugg').onclick=e=>{const b=e.target.closest('button');if(b){$('#q').value=b.textContent;ask(b.textContent)}};
ask($('#q').value);

/* ---------- Skills: link each to the projects whose text on this page names it ---------- */
const U={'Multi-agent orchestration':'octagon advocate hr','LangGraph':'hr','MCP':'advocate','RAG':'octagon advocate ragapi','LLM evaluation':'advocate coach','QLoRA fine-tuning':'coach','Computer vision':'retail','GCP':'coach','GKE':'coach','Kubernetes':'coach','Docker':'ragapi','CI/CD':'octagon','FastAPI':'hr ragapi','Microservices':'convoiq','Milvus':'advocate','Vector databases':'advocate vocalvault ragapi','Embeddings':'vocalvault','Monitoring dashboards':'hr','Incident triage':'octagon','Token and GPU cost optimization':'coach convoiq'};
const full={octagon:'Octagon',advocate:'Customer Advocate Agent',coach:'Smart AI Coach',convoiq:'ConvoIQ',retail:'Retail Store Visit Count',vocalvault:'VocalVault',hr:'HR-automation',ragapi:'rag-api',buddy:'buddy_msg'};
$$('.sk td:last-child').forEach(td=>{td.innerHTML='<div>'+td.textContent.replace('Logs, metrics and traces','Logs; metrics and traces').split(', ').map(s=>s.replace('Logs;','Logs,')).map(s=>U[s]?`<button type="button" aria-pressed="${s==='Milvus'}">${s}</button>`:`<span>${s}</span>`).join('')+'</div>'});
$('.sk [aria-pressed=true]').closest('td').append($('#sk-o'));
$('.sk').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('.sk button').forEach(x=>x.setAttribute('aria-pressed',x===b));b.closest('td').append($('#sk-o'));$('#sk-o').innerHTML=esc(b.textContent)+': used in '+U[b.textContent].split(' ').map(i=>`<a href="projects/${i}.html">${full[i]}</a>`).join(', ')};
}
