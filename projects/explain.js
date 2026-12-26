/* Shared engine for the project pages. Each project file calls explain({...}) with:
   ctl    controls: {k,l,type:'range'|'pick'|'text',min,max,step,v,opts,fmt}
   build  (state) => {cols:[{h,p,w,card,n:[node]}], links:[[fromId,toId,weight 0..1,colour,off]], m}
          node: {id,t,s,v,viz,c,off,d}   t and s are plain text; viz and d are HTML, so escape anything typed
   story  [{t, x:(m)=>html, f:[column indexes to focus], set:{control:value}}]                        */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pct=x=>Math.round(x*100)+'%';
const strip=(v,max=Math.max(...v,1e-9))=>`<span class="strip">${v.map(x=>`<i style="opacity:${(.07+.93*Math.max(0,x)/max).toFixed(2)}"></i>`).join('')}</span>`;
const wave=a=>`<svg class="wave" viewBox="0 0 ${a.length-1} 30" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M${a.map((y,i)=>`${i} ${(15-y*13).toFixed(1)}`).join('L')}"/></svg>`;
const heat=(rows,cols,val,{c='blue',win=()=>false,fmt=x=>x.toFixed(2)}={})=>`<table class="grid"><tr><th></th>${cols.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${rows.map((r,i)=>`<tr><th>${esc(r)}</th>${cols.map((_,j)=>{const v=val(i,j);return `<td class="${win(i,j)?'win':''}" style="background:color-mix(in srgb,var(--${c}) ${Math.round(6+50*Math.max(0,Math.min(1,v)))}%,var(--bg))">${fmt(v)}</td>`}).join('')}</tr>`).join('')}</table>`;
const table=(head,rows)=>`<table><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
const cosine=(a,b)=>{let t=0,x=0,y=0;a.forEach((v,i)=>{t+=v*b[i];x+=v*v;y+=b[i]*b[i]});return x&&y?t/Math.sqrt(x*y):0};

function explain(P){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S=Object.fromEntries(P.ctl.map(c=>[c.k,c.v]));let M,step=0,focus=null,run=0;

$('#ctl').innerHTML=P.ctl.map(c=>`<label for="${c.k}" class="${c.type==='range'?'':'wide'}"><span>${c.l}${c.type==='range'?`<output id="o-${c.k}"></output>`:''}</span>${
 c.type==='pick'?`<select id="${c.k}">${Object.entries(c.opts).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`:
 c.type==='text'?`<input type="text" id="${c.k}" maxlength="120" autocomplete="off">`:`<input type="range" id="${c.k}" min="${c.min}" max="${c.max}" step="${c.step||1}">`}</label>`).join('')+'<button class="btn" id="run" type="button">Run</button>';
const sync=()=>P.ctl.forEach(c=>{const e=document.getElementById(c.k);if(e.value!==String(S[c.k]))e.value=S[c.k];const o=document.getElementById('o-'+c.k);if(o)o.textContent=c.fmt?c.fmt(S[c.k]):S[c.k]});
P.ctl.forEach(c=>document.getElementById(c.k).oninput=e=>{S[c.k]=c.type==='range'?+e.target.value:e.target.value;stop();draw();tell()});

const flow=$('#flow'),svg=()=>$('#wires');
const draw=()=>{sync();M=P.build(S);
 flow.innerHTML='<svg id="wires" aria-hidden="true"></svg>'+M.cols.map((c,i)=>`<section class="col ${c.card?'card':''} ${c.tight?'tight':''}" data-i="${i}" style="${c.w?`--w:${c.w}px`:''}"><h2>${c.h}</h2><p>${c.p||''}</p><div>${c.n.map(n=>`<${n.d?'button':'div'} class="n ${n.c||'k'} ${n.off?'off':''}" data-id="${n.id}" ${n.d?'data-d="1"':''}><b>${esc(n.t)}</b>${n.s?`<small>${esc(n.s)}</small>`:''}${n.viz||''}${n.v!=null?`<span class="meter"><i style="width:${Math.max(0,Math.min(1,n.v))*100}%"></i></span>`:''}</${n.d?'button':'div'}>`).join('')}</div></section>`).join('');
 wire();fade()};
const wire=()=>{const o=flow.getBoundingClientRect(),at={},slot={};$$('.n').forEach(e=>at[e.dataset.id]=e.getBoundingClientRect());
 const links=M.links.filter(l=>at[l[0]]&&at[l[1]]);
 // spread ribbon ends along the side of a node, in the order of what they connect to
 const place=(own,other,key)=>{const by={};links.forEach((l,i)=>(by[l[own]]??=[]).push(i));for(const id in by){by[id].sort((a,b)=>at[links[a][other]].top-at[links[b][other]].top).forEach((i,k,all)=>{(slot[i]??={})[key]=at[id].top-o.top+at[id].height*(k+1)/(all.length+1)})}};
 place(0,1,'y1');place(1,0,'y2');
 svg().innerHTML=links.map((l,i)=>{const a=at[l[0]],b=at[l[1]],same=Math.abs(a.left-b.left)<4,x1=a.right-o.left,x2=(same?b.right:b.left)-o.left,{y1,y2}=slot[i],h=same?34:Math.max(24,(x2-x1)/2);
  return `<path class="${l[3]||'k'} ${l[4]?'off':''}" data-a="${esc(l[0])}" data-b="${esc(l[1])}" stroke-width="${(1.5+13*Math.max(0,Math.min(1,l[2]??.3))).toFixed(1)}" d="M${x1} ${y1}C${x1+h} ${y1} ${same?x2+h:x2-h} ${y2} ${x2} ${y2}"/>`}).join('')};
const colOf=id=>+flow.querySelector(`[data-id="${CSS.escape(id)}"]`).closest('.col').dataset.i;
const fade=()=>{$$('.col').forEach(c=>c.classList.toggle('dim',!!focus&&!focus.includes(+c.dataset.i)));$$('#wires path').forEach(p=>p.classList.toggle('dim',!!focus&&!(focus.includes(colOf(p.dataset.a))&&focus.includes(colOf(p.dataset.b)))))};

/* hover or focus a node: trace everything upstream and downstream of it */
const trace=id=>{const on=new Set([id]);for(const [f,t] of [[0,1],[1,0]]){const q=[id],seen=new Set(q);while(q.length){const x=q.pop();M.links.forEach(l=>{if(!l[4]&&l[f]===x&&!seen.has(l[t])){seen.add(l[t]);on.add(l[t]);q.push(l[t])}})}}
 $$('.col').forEach(c=>c.classList.remove('dim'));$$('.n').forEach(e=>e.classList.toggle('dim',!on.has(e.dataset.id)));
 $$('#wires path').forEach(p=>{const y=on.has(p.dataset.a)&&on.has(p.dataset.b);p.classList.toggle('hi',y);p.classList.toggle('dim',!y)})};
const untrace=()=>{$$('.n.dim').forEach(e=>e.classList.remove('dim'));$$('#wires .hi').forEach(e=>e.classList.remove('hi'));fade()};
flow.onmouseover=e=>{const n=e.target.closest('.n');if(n&&!run&&matchMedia('(hover:hover)').matches)trace(n.dataset.id)};
flow.onmouseout=e=>{if(e.target.closest('.n')&&!run)untrace()};
flow.onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const n=M.cols.flatMap(c=>c.n).find(n=>n.id===b.dataset.id);$('#zoom div').innerHTML=`<h2>${esc(n.t)}</h2>${n.d}`;$('#zoom').showModal()};
$('#zoom').onclick=e=>{if(e.target===$('#zoom')||e.target.closest('.btn'))$('#zoom').close()};

/* Run: send dots along the ribbons, one column at a time */
const stop=()=>{cancelAnimationFrame(run);run=0;$('#run').textContent='Run'};
const go=()=>{if(run){stop();draw();return}untrace();focus=null;fade();const ps=$$('#wires path:not(.off)').map(p=>({p,i:Math.min(colOf(p.dataset.a),colOf(p.dataset.b)),len:p.getTotalLength()}));
 const last=M.cols.length-1;if(calm){$$('.n:not(.off)').forEach(n=>n.classList.add('lit'));return}
 $('#run').textContent='Stop';$$('.n').forEach(n=>n.classList.remove('lit'));let dots=[],col=-1,t0;
 const enter=i=>{col=i;dots.forEach(d=>d.c.remove());$$(`.col[data-i="${i}"] .n:not(.off)`).forEach(n=>n.classList.add('lit'));const el=$(`.col[data-i="${i}"]`);show(el);
  dots=ps.filter(x=>x.i===i).flatMap(x=>[0,.12,.24].map(d=>{const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',4.5);c.setAttribute('class',x.p.getAttribute('class').split(' ')[0]);svg().append(c);return{c,d,...x}}))};
 const f=now=>{t0??=now;const u=(now-t0)/1000,i=Math.min(last,Math.floor(u));if(i!==col)enter(i);
  dots.forEach(({c,d,p,len})=>{const q=p.getPointAtLength(len*Math.max(0,Math.min(1,(u-i)*1.3-d)));c.setAttribute('cx',q.x);c.setAttribute('cy',q.y)});
  if(u<last+1)run=requestAnimationFrame(f);else{dots.forEach(d=>d.c.remove());stop()}};run=requestAnimationFrame(f)};
$('#run').onclick=go;
const show=el=>{const s=$('#stage');if(s.scrollWidth>s.clientWidth+4)s.scrollTo({left:el.offsetLeft-24,behavior:calm?'auto':'smooth'})};

/* Guide card */
const tell=()=>{const s=P.story[step];$('#card h2').textContent=s.t;$('#say').innerHTML=s.x(M.m);$('#card progress').value=step+1;$('#card progress').max=P.story.length;$('#count').textContent=`${step+1} / ${P.story.length}`;$('#prev').disabled=step===0;$('#card').classList.toggle('later',step>0);$('#next').textContent=step===P.story.length-1?'Start over':'Next'};
const to=i=>{stop();step=(i+P.story.length)%P.story.length;const s=P.story[step];Object.assign(S,s.set||{});focus=s.f||null;draw();tell();$('#stage').scrollTop=0;if(focus)show($(`.col[data-i="${focus[0]}"]`));else show($('.col'))};
$('#prev').onclick=()=>to(step-1);$('#next').onclick=()=>to(step+1);
const shut=c=>{$('#card').hidden=c;$('#open').hidden=!c;if(c)focus=null;else focus=P.story[step].f||null;fade()};
$('#card .x').onclick=()=>shut(true);$('#open').onclick=()=>shut(false);
addEventListener('keydown',e=>{if(e.target.closest('input,select,dialog')||$('#zoom').open||$('#card').hidden)return;if(e.key==='ArrowRight')to(step+1);if(e.key==='ArrowLeft'&&step)to(step-1)});
$('#note').textContent=P.note;
const hot=self.claude?.hot;hot?.snapshot(()=>({S,step}));
const boot=d=>{for(const k in d?.S||{})if(k in S)S[k]=d.S[k];step=d?.step<P.story.length?d.step:0;focus=P.story[step].f||null;draw();tell()};
hot?.ready?hot.ready(boot):boot({});
const ro=new ResizeObserver(()=>{if(M&&!run){wire();fade()}});ro.observe(flow);document.fonts?.ready.then(()=>{if(M&&!run){wire();fade()}});
}
