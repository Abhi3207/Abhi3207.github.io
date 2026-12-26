// Source: resume only. KPI names, advice text and timings are illustrative. LoRA sizes are computed from the flan-t5-xl shape.
{
const kpi=[['first','First-visit fix rate',85,'Before leaving, run the full line test and confirm it with the customer.'],['time','On-time arrival',90,'Check the next address before closing the current job.'],['notes','Complete job notes',95,'Record the part and the test result while still on site.']];
explain({note:'A simplified view based on my resume. KPI targets, advice and timings are invented. LoRA rank and target layers are assumptions for the arithmetic, which uses the published flan-t5-xl dimensions.',
ctl:[...kpi.map(([k,l],i)=>({k,l,type:'range',min:40,max:100,v:[62,88,79][i],fmt:x=>x+'%'})),{k:'b',l:'Max batch size',type:'range',min:1,max:12,v:4},{k:'rank',l:'LoRA rank',type:'range',min:4,max:64,step:4,v:16}],
build(S){const g=kpi.map(([k,l,t,a])=>({k,l,t,a,v:S[k],gap:Math.max(0,t-S[k])})),need=g.filter(x=>x.gap>0).sort((a,b)=>b.gap-a.gap);
 const N=12,bs=[];for(let i=0;i<N;i+=S.b)bs.push(Math.min(S.b,N-i));let t=0;const bt=bs.map(n=>{const s=t;t+=80+12*n;return{n,s,e:t}}),one=N*92;
 const lora=72*2*4096*S.rank,full=2.85e9;
 const links=[...g.map(x=>[x.k,'prompt',.1+x.gap/50,'a',!x.gap]),['prompt','b0',.3,'g'],...bt.map((x,i)=>['b'+i,'model',x.n/14,'g']),...need.map(x=>['model','o'+x.k,.1+x.gap/50,'a'])];if(!need.length)links.push(['model','ok',.2,'g']);
 return{m:{S,need,bs,t,one,lora,full},links,cols:[
 {h:'Technician KPIs',p:'Compared with a target',w:190,n:g.map(x=>({id:x.k,t:x.l,s:`${x.v}% against ${x.t}%`,v:x.v/100,c:'a',off:!x.gap}))},
 {h:'Prompt',p:'Gaps, largest first',n:[{id:'prompt',t:'Coaching prompt',s:need.length?need.map(x=>`${x.l.toLowerCase()} −${x.gap}`).join(', '):'no gaps',c:'a',d:`<pre>Write a short performance review and one coaching action per gap.\n${need.map(x=>`${x.l}: ${x.v}% (target ${x.t}%)`).join('\n')||'All targets met.'}</pre>`}]},
 {h:'Micro-batches',p:'12 waiting requests, grouped',w:190,n:bt.map((x,i)=>({id:'b'+i,t:i===0?`Batch 1, with this request`:`Batch ${i+1}`,s:`${x.n} request${x.n>1?'s':''}, done at ${x.e} ms`,c:'g',viz:strip(Array.from({length:12},(_,k)=>k<x.n?1:0),1)}))},
 {h:'flan-t5-xl with QLoRA',p:'Frozen model plus a small trained adapter',w:216,card:1,n:[{id:'model',t:`${(lora/1e6).toFixed(1)}M trained weights`,s:`${(lora/full*100).toFixed(2)}% of about 2.85B`,v:lora/full*25,c:'a',d:`<p>The base weights stay frozen in 4-bit form. Training only touches two thin matrices beside each chosen layer.</p><pre>attention blocks   24 encoder + 24 decoder + 24 cross = 72\nadapted per block  query and value = 2\nweights per layer  rank × (2048 in + 2048 out) = ${S.rank} × 4096\ntrained            72 × 2 × ${S.rank} × 4096 = ${lora.toLocaleString('en-US')}\n\nbase in 32-bit     about ${(full*4/1e9).toFixed(1)} GB\nbase in 4-bit      about ${(full*.5/1e9).toFixed(1)} GB</pre>`},
   {id:'gpu',t:`GPU busy for ${t} ms`,s:`${one} ms if sent one by one`,v:t/one,c:'g',d:`<p>Every batch pays a fixed start cost, so fuller batches share it.</p><pre>time per batch = 80 ms + 12 ms × requests   (example values)\n${bs.length} batches, ${N} requests = ${t} ms</pre>`}]},
 {h:'Coaching',p:'One action per gap',w:230,n:need.length?need.map(x=>({id:'o'+x.k,t:x.a,s:x.l,c:'a'})):[{id:'ok',t:'All targets met. Keep going.',c:'g'}]}]}},
story:[
 {t:'A coach for every technician',x:()=>'Smart AI Coach reads each technician\'s numbers and writes personal advice. After deployment, on-field errors fell by 46%.'},
 {t:'Start from the gaps',f:[0,1],x:m=>m.need.length?`Each KPI is compared with its target. The largest gap is ${m.need[0].l.toLowerCase()}, so it leads the prompt. Move the sliders to change who is being coached.`:'Every target is met. Lower a KPI slider to create a gap.'},
 {t:'Teach a model the job',f:[3],x:m=>`Training used synthetic examples written by Gemini. QLoRA freezes the model and trains a thin adapter: ${(m.lora/1e6).toFixed(1)} million weights in place of 2.85 billion.`},
 {t:'Rank sets the size',f:[3],set:{rank:64},x:m=>`At rank 64 the adapter has ${(m.lora/1e6).toFixed(1)} million weights, still only ${(m.lora/m.full*100).toFixed(1)}% of the model. A higher rank learns more detail, but costs memory and can overfit.`},
 {t:'One request at a time wastes a GPU',f:[2,3],set:{rank:16,b:1},x:m=>`With a batch size of 1, twelve requests keep the GPU busy for ${m.t} ms. Most of that is the fixed cost of starting each run.`},
 {t:'Micro-batching shares the cost',f:[2,3],set:{b:4},x:m=>`Groups of four finish in ${m.t} ms. The trade-off is that a request may wait for its batch to fill, so the best size depends on traffic.`},
 {t:'Advice someone can act on',f:[3,4],x:()=>'Each gap turns into one concrete action. ROUGE, recall@K, A/B tests and error analysis showed whether a new model version was better than the last.'}]});
}
