/* Small helpers shared by the case-study pages. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pct=x=>Math.round(x*100)+'%',lerp=(a,b,t)=>a+(b-a)*t;
const cosine=(a,b)=>{let t=0,x=0,y=0;a.forEach((v,i)=>{t+=v*b[i];x+=v*v;y+=b[i]*b[i]});return x&&y?t/Math.sqrt(x*y):0};
/* controls: {key:{l:label, v:value, opts:{value:text}} | {l,v,min,max,step,fmt} | {l,v,text:1}} ; returns live state */
function controls(box,defs,draw){box=$(box);const S={},paint=()=>{for(const k in defs){const d=defs[k];if(d.opts)$$(`[data-k=${k}] button`,box).forEach(b=>b.setAttribute('aria-pressed',b.value===S[k]));else{const i=$('#'+k);if(i.value!==String(S[k]))i.value=S[k];const o=$('#o-'+k);if(o)o.textContent=d.fmt?d.fmt(S[k]):S[k]}}};
 for(const k in defs)S[k]=defs[k].v;
 box.innerHTML=Object.entries(defs).map(([k,d])=>d.opts?`<div class="f" data-k="${k}" role="group" aria-label="${d.l}"><span>${d.l}</span><div class="seg">${Object.entries(d.opts).map(([v,t])=>`<button type="button" value="${v}">${t}</button>`).join('')}</div></div>`:d.text?`<label class="f txt" for="${k}"><span>${d.l}</span><input type="text" id="${k}" maxlength="120" autocomplete="off"></label>`:`<label class="f rng" for="${k}"><span>${d.l}<output id="o-${k}"></output></span><input type="range" id="${k}" min="${d.min}" max="${d.max}" step="${d.step||1}"></label>`).join('');
 const go=()=>{paint();draw(S)};
 box.addEventListener('click',e=>{const b=e.target.closest('[data-k] button');if(b){S[b.closest('[data-k]').dataset.k]=b.value;go()}});
 box.addEventListener('input',e=>{const d=defs[e.target.id];if(d){S[e.target.id]=d.text?e.target.value:+e.target.value;go()}});
 S.set=o=>{Object.assign(S,o);go()};paint();return S}
/* architecture drawing: nodes {id:[x,y,title,sub,note]}, edges [from,to,dashed], groups [x,y,w,h,label] */
function system(box,{w=1060,h,nodes,edges,groups=[],nh=52}){box=$(box);const nw=172;
 const route=([a,b,dash])=>{const [x1,y1]=nodes[a],[x2,y2]=nodes[b],r=x2>x1?1:-1,d=y2>y1?1:-1;let p;
  if(Math.abs(y1-y2)<8)p=`M${x1+r*nw/2} ${y1}H${x2-r*(nw/2+3)}`;
  else if(Math.abs(x1-x2)<90)p=`M${x1} ${y1+d*nh/2}V${y2-d*(nh/2+3)}`;
  else{const m=(x1+x2)/2;p=`M${x1+r*nw/2} ${y1}H${m}V${y2}H${x2-r*(nw/2+3)}`}
  return `<path class="e" data-a="${a}" data-b="${b}" d="${p}" marker-end="url(#ar)" ${dash?'stroke-dasharray="4 5"':''}/>`};
 box.innerHTML=`<div class="sys" tabindex="-1"><svg viewBox="0 0 ${w} ${h}" role="group" aria-label="Architecture diagram"><defs><marker id="ar" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8Z" fill="context-stroke"/></marker></defs>${groups.map(([x,y,gw,gh,l])=>`<rect class="g" x="${x}" y="${y}" width="${gw}" height="${gh}"/><text class="gl" x="${x+12}" y="${y+20}">${l}</text>`).join('')}${edges.map(route).join('')}${Object.entries(nodes).map(([id,[x,y,t,s]])=>`<g class="n" data-id="${id}" tabindex="0" role="button" aria-label="${t}"><rect x="${x-nw/2}" y="${y-nh/2}" width="${nw}" height="${nh}" rx="3"/><text x="${x}" y="${y+(s?-3:5)}">${t}</text>${s?`<text class="s" x="${x}" y="${y+15}">${s}</text>`:''}</g>`).join('')}</svg></div><div class="sysnote" aria-live="polite"></div>`;
 const pick=id=>{$$('.n',box).forEach(n=>n.classList.toggle('on',n.dataset.id===id));$$('.e',box).forEach(e=>e.classList.toggle('on',e.dataset.a===id||e.dataset.b===id));$('.sysnote',box).innerHTML=`<b>${nodes[id][2]}</b><p>${nodes[id][4]}</p>`};
 box.onclick=e=>{const n=e.target.closest('.n');if(n)pick(n.dataset.id)};box.onkeydown=e=>{const n=e.target.closest('.n');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(n.dataset.id)}};
 pick(Object.keys(nodes)[1])}
