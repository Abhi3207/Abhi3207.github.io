/* Home page: scroll motion, data-flow pulses, expanding panels and skills. */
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

/* ---------- Skills: the notes live in bot.js, shared with the assistant ---------- */
const out=$('#sk-o'),pick=b=>{const[d,u]=me.skills[b.textContent],ids=u.split(' ').filter(Boolean);$$('.sk button').forEach(x=>x.setAttribute('aria-pressed',x===b));b.closest('.chips').after(out);
  out.innerHTML=`<p><b>${b.textContent}.</b> ${d}</p>`+(ids.length?`<p>See it in ${ids.map(i=>`<a href="projects/${i}.html">${me.names[i]}</a>`).join(', ').replace(/, ([^,]*)$/,' and $1')}</p>`:'<p class="no">None of the projects here shows this one.</p>')};
$('.sk').onclick=e=>{const b=e.target.closest('button');if(b)pick(b)};pick($$('.sk button').find(b=>b.textContent==='GPU inference'));
}
