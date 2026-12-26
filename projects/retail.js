// Source: resume only. The scene is made up; IoU, two-stage matching and counting are computed live in the style of ByteTrack.
{
const W=200,H=150;
const ppl=[['customer',30,40,150,8,.93],['agent',150,30,-20,10,.9],['customer',95,95,120,-10,.84],['security',172,104,0,4,.88],['customer',50,108,95,6,.38]];
const tone={customer:'b',agent:'g',security:'a'};
const iou=(a,b)=>{const w=Math.max(0,Math.min(a.x,b.x)+24-Math.max(a.x,b.x)),h=Math.max(0,Math.min(a.y,b.y)+38-Math.max(a.y,b.y)),i=w*h;return i/(2*24*38-i)};
const scene=(bs,lab)=>`<svg class="scene" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M0 75H${W}" stroke="var(--rule)"/>${bs.map(b=>`<g class="${b.c}"><ellipse cx="${b.x+12}" cy="${b.y+24}" rx="6" ry="12" fill="var(--ink)"/><circle cx="${b.x+12}" cy="${b.y+9}" r="5" fill="var(--ink)"/>${b.hide?'':`<rect x="${b.x}" y="${b.y}" width="24" height="38" fill="none" stroke="var(--c)" stroke-width="2.5"/><text x="${b.x}" y="${b.y-4}">${lab(b)}</text>`}</g>`).join('')}</svg>`;
explain({note:'A simplified view based on my resume. The scene, walking speeds and scores are invented. Box overlap, the two matching passes and the count are computed live.',
ctl:[{k:'fps',l:'Frame rate',type:'range',min:5,max:40,v:36,fmt:x=>x+' fps'},{k:'hi',l:'Confident above',type:'range',min:.3,max:.95,step:.05,v:.6,fmt:x=>x.toFixed(2)},{k:'low',l:'Second pass',type:'pick',v:'on',opts:{on:'On, as in ByteTrack',off:'Off, drop weak boxes'}},{k:'min',l:'Match above IoU',type:'range',min:.1,max:.8,step:.05,v:.3,fmt:x=>x.toFixed(2)}],
build(S){const tr=ppl.map(([k,x,y],i)=>({k,x,y,i,c:tone[k],id:i+1})),det=ppl.map(([k,x,y,vx,vy,p],i)=>({k,x:Math.max(0,Math.min(W-24,x+vx/S.fps)),y:Math.max(12,Math.min(H-38,y+vy/S.fps)),i,c:tone[k],p,strong:p>=S.hi}));
 const m=tr.map(t=>det.map(d=>iou(t,d))),freeT=new Set(tr.map(t=>t.i)),pairs=[];
 const pass=(ds,n)=>{const c=[];ds.forEach(d=>freeT.forEach(t=>{if(m[t][d.i]>=S.min)c.push([m[t][d.i],t,d.i])}));c.sort((a,b)=>b[0]-a[0]).forEach(([v,t,d])=>{if(freeT.has(t)&&det[d].t==null){det[d].t=t;det[d].n=n;freeT.delete(t);pairs.push([t,d])}})};
 pass(det.filter(d=>d.strong),1);if(S.low==='on')pass(det.filter(d=>!d.strong),2);let nid=5;det.forEach(d=>{d.used=d.t!=null||d.strong;d.id=d.t!=null?tr[d.t].id:d.strong?++nid:null});
 const seen=3+det.filter(d=>d.k==='customer'&&d.id>5).length,lost=tr.filter(t=>freeT.has(t.i));
 const links=[['f0','iou',.3,'k'],['f1','d0',.3,'k'],...det.slice(1).map(d=>['f1','d'+d.i,.2,'k']),...det.map(d=>['d'+d.i,'iou',d.p*.5,d.c,!d.used]),...det.filter(d=>d.id).map(d=>['iou','t'+d.i,d.t!=null?m[d.t][d.i]*.6:.1,d.t!=null?d.c:'r']),...det.filter(d=>d.id).map(d=>['t'+d.i,d.k==='customer'?'cnt':'skip',.3,d.k==='customer'?'b':'k'])];
 return{m:{S,det,lost,seen,m,nid},links,cols:[
 {h:'Two frames',p:`${Math.round(1000/S.fps)} ms apart`,w:220,n:[{id:'f0',t:'Previous frame',s:'people already have IDs',c:'k',viz:scene(tr,b=>'#'+b.id)},{id:'f1',t:'New frame',s:'who is who?',c:'k',viz:scene(det.map(d=>({...d,hide:1})),()=>'')}]},
 {h:'Detect and classify',p:'Fine-tuned RF-DETR finds and names people',w:184,n:det.map(d=>({id:'d'+d.i,t:d.k[0].toUpperCase()+d.k.slice(1),s:`${pct(d.p)} sure${d.strong?'':', weak box'}`,v:d.p,c:d.c,off:!d.used}))},
 {h:'Match',p:'Overlap between old and new boxes (IoU)',w:300,card:1,n:[{id:'iou',t:'Old boxes down, new boxes across',s:'outlined cells are matches',c:'k',viz:heat(tr.map(t=>'#'+t.id),det.map((d,i)=>'box '+(i+1)),(i,j)=>m[i][j],{win:(i,j)=>pairs.some(p=>p[0]===i&&p[1]===j)}),d:`<p>IoU is the shared area of two boxes divided by their combined area. 1 means identical, 0 means no overlap.</p><pre>pass 1  boxes at ${S.hi.toFixed(2)} or above against every track\npass 2  ${S.low==='on'?'weaker boxes against the tracks still unmatched':'off'}\nlimit   IoU of at least ${S.min.toFixed(2)}\n\n${det.map(d=>`box ${d.i+1}  ${d.t!=null?`track #${d.id} in pass ${d.n}, IoU ${m[d.t][d.i].toFixed(2)}`:d.strong?`no match, becomes new track #${d.id}`:'no match, dropped'}`).join('\n')}</pre>`}]},
 {h:'Tracks',p:'Same person, same ID',w:150,n:det.filter(d=>d.id).map(d=>({id:'t'+d.i,t:'#'+d.id,s:d.id>5?`new ID, was #${d.i+1}`:d.n===2?'kept by second pass':'kept',c:d.id>5?'r':d.c}))},
 {h:'Visit count',p:'Customers only',w:170,n:[{id:'cnt',t:`${seen} customers`,s:seen===3?'3 people, counted once each':`but only 3 people`,c:seen===3?'b':'r',v:seen/6},{id:'skip',t:'Staff left out',s:'agents and security',c:'k'}]}]}},
story:[
 {t:'Counting people, not boxes',x:()=>'A camera sees boxes, one frame at a time. To count visitors, the system must know that a box in this frame is the same person as in the last. Press Run to see how.'},
 {t:'Find and name each person',f:[0,1],x:()=>'A detector draws the boxes. I fine-tuned RF-DETR to tell customers, agents and security staff apart, so staff walking around do not inflate the count.'},
 {t:'Compare every pair',f:[1,2],x:m=>`At ${m.S.fps} fps people barely move between frames, so old and new boxes overlap strongly. Darker cells mean more overlap.`},
 {t:'Now slow the camera down',f:[0,2,3,4],set:{fps:7},x:m=>`At 7 fps the fast walkers jump too far to overlap. They get new IDs and the count says ${m.seen} for 3 people. This is why raising 12–20 fps to 35–40 mattered.`},
 {t:'Do not throw away weak boxes',f:[1,2,3],set:{fps:36,low:'off'},x:m=>`One customer is half hidden and scores 38%. With the second pass off, that box is dropped and track #${m.lost[0]?m.lost[0].id:5} is lost.`},
 {t:'The second pass recovers it',f:[1,2,3],set:{low:'on'},x:()=>'ByteTrack matches strong boxes first, then tries weak ones against the tracks still waiting. The hidden customer keeps the same ID.'},
 {t:'Small enough for the edge',f:[3,4],x:()=>'All of this ran on an OAK-D camera in the store. The work cut model parameters by 40%, and compute and infrastructure cost by 50%.'}]});
}
