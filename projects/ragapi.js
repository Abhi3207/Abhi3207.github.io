// The three chunkers are ports of src/rag_api/services/chunking.py; prompt and events follow llm.py and routes/rag.py.
{
const DOC=`Mira runs a small bakery in Pune. She opened it in 2019 after ten years as a pastry chef. The shop sells sourdough, buns and seasonal cakes.

The bakery opens at 7 in the morning. It closes at 2 in the afternoon, or earlier if the bread sells out. It is closed on Mondays.

Orders for birthday cakes need three days of notice. Customers can order by phone or in the shop. A deposit of 30 percent is required for every cake order.

Mira teaches a sourdough class on the first Sunday of each month. The class has eight places and costs 1500 rupees. Students take home a starter and a loaf.`;
const paragraph=t=>t.split('\n\n').map(s=>s.trim()).filter(Boolean);
const recursive=(t,size,ov)=>{const out=[],cut=(x,seps)=>{if(x.length<=size){out.push(x.trim());return}if(!seps.length){out.push(x.slice(0,size).trim());cut(x.slice(size),[]);return}
  x.split(seps[0]).filter(Boolean).forEach(p=>p.length<=size?out.push(p.trim()):cut(p,seps.slice(1)))};cut(t,['\n\n','\n','. ',' ','']);
 const m=[];let cur=out[0];out.slice(1).forEach(p=>{if((cur+' '+p).length<=size)cur+=' '+p;else{m.push(cur.trim());cur=ov>0?cur.slice(-ov)+' '+p:p}});if(cur.trim())m.push(cur.trim());return m};
const sentence=(t,size)=>{const out=[];let cur=[],n=0;t.trim().split(/(?<=[.!?])\s+/).forEach(s=>{const k=n+s.length+(cur.length?1:0);if(k>size&&cur.length){out.push(cur.join(' '));cur=[s];n=s.length}else{cur.push(s);n=k}});if(cur.length)out.push(cur.join(' '));return out};
const stop=new Set('a an and are as at be by can do does for from has have how i if in is it its my of on or she the that to was what when where which who will with you much many each every'.split(' '));
const toks=s=>(s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!stop.has(w)).map(w=>w.replace(/(ies|es|s|ing|ed)$/,'').replace(/e$/,'')||w);
const near=Object.fromEntries(Object.entries({cost:'rupees deposit percent',price:'rupees costs deposit',hours:'morning afternoon closes',time:'morning afternoon',teach:'class',learn:'class',lesson:'class',course:'class',open:'morning',own:'runs',bread:'sourdough loaf'}).map(([k,v])=>[toks(k)[0],toks(v)]));
const vec=(s,q)=>{const v={};toks(s).forEach(w=>{v[w]=(v[w]||0)+1;if(q)(near[w]||[]).forEach(x=>v[x]=(v[x]||0)+.5)});return v};
explain({note:'The chunkers, prompt and event order are ported from the repository. Your browser is not running a model: word overlap stands in for nomic-embed-text, and the most relevant sentence stands in for the answer from qwen2.5. The document is made up.',
ctl:[{k:'q',l:'Question',type:'text',v:'How much does the sourdough class cost?'},{k:'how',l:'Chunking',type:'pick',v:'paragraph',opts:{paragraph:'Paragraph',recursive:'Recursive',semantic:'Semantic (sentence groups)'}},
 {k:'size',l:'Chunk size',type:'range',min:60,max:500,step:20,v:200},{k:'ov',l:'Overlap',type:'range',min:0,max:60,step:10,v:50},{k:'k',l:'Results',type:'range',min:1,max:5,v:2}],
build(S){const ch=S.how==='paragraph'?paragraph(DOC):S.how==='recursive'?recursive(DOC,S.size,S.ov):sentence(DOC,S.size),df={};
 ch.forEach(c=>new Set(toks(c)).forEach(w=>df[w]=(df[w]||0)+1));const w=x=>Math.log(1+ch.length/(df[x]||.5));
 const sim=(a,b)=>{let t=0,x=0,y=0;for(const k in a){x+=(a[k]*w(k))**2;if(b[k])t+=a[k]*b[k]*w(k)**2}for(const k in b)y+=(b[k]*w(k))**2;return x&&y?t/Math.sqrt(x*y):0};
 const qv=vec(S.q,1),c=ch.map((t,i)=>({t,i,s:sim(qv,vec(t))}));const top=[...c].sort((a,b)=>b.s-a.s).slice(0,S.k);top.forEach(x=>x.top=1);
 const best=top.flatMap(x=>x.t.split(/(?<=[.!?])\s+/)).map(t=>({t,s:sim(qv,vec(t))})).sort((a,b)=>b.s-a.s)[0];
 const ans=best&&best.s>0?best.t:"The context doesn't contain relevant information.";
 const prompt=`You are a helpful assistant. Use the following context to answer the question. If the context doesn't contain relevant information, say so clearly.\n\nContext:\n${top.map(x=>x.t).join('\n\n')}\n\nQuestion: ${S.q}`;
 const links=[...c.map(x=>['doc','c'+x.i,.15+x.t.length/900,'b']),...c.map(x=>['c'+x.i,'q',x.s,x.top?'b':'k',!x.top]),['q','p',.6,'b'],['p','e0',.3,'g'],['p','e1',.6,'g'],['p','e2',.15,'g']];
 return{m:{S,c,top,ans,prompt},links,cols:[
 {h:'Document',p:'Added through POST /documents',w:200,n:[{id:'doc',t:'Bakery profile',s:`${DOC.length} characters`,c:'b',d:`<pre>${esc(DOC)}</pre>`}]},
 {h:'Chunks',p:`${ch.length} pieces stored in ChromaDB`,w:230,n:c.map(x=>({id:'c'+x.i,t:x.t.length>58?x.t.slice(0,56)+'…':x.t,s:`${x.t.length} characters, similarity ${x.s.toFixed(2)}`,v:x.s,c:x.top?'b':'k',off:!x.top,d:`<pre>${esc(x.t)}</pre><p>${x.top?'Among the top results, so it goes into the prompt.':'Not among the top results, so the model never sees it.'}</p>`}))},
 {h:'Retrieve',p:'Embed the question, take the closest',w:200,card:1,n:[{id:'q',t:S.q||'Type a question',s:`top ${top.length} of ${ch.length} chunks`,c:'b',viz:strip(c.map(x=>x.s)),d:table(['Chunk','Similarity','Used'],[...c].sort((a,b)=>b.s-a.s).map(x=>[x.t.slice(0,60),x.s.toFixed(3),x.top?'yes':'no']))}]},
 {h:'Prompt',p:'Context and question combined',n:[{id:'p',t:'Augmented prompt',s:`${prompt.length} characters`,c:'a',v:prompt.length/1200,d:`<pre>${esc(prompt)}</pre>`}]},
 {h:'Stream',p:'Server-sent events from /ask/stream',w:220,n:[{id:'e0',t:'event: context',s:`${top.length} chunk${top.length===1?'':'s'}, sent first so sources show early`,c:'g'},{id:'e1',t:'event: token',s:ans,c:'g'},{id:'e2',t:'event: done',s:'Stream closed',c:'g'}]}]}},
story:[
 {t:'Answers from your own documents',x:()=>'A language model has never read your files. rag-api finds the relevant passages first, then asks a local model to answer from them. Type your own question above, then press Run.'},
 {t:'Split the document',f:[0,1],x:m=>`Searching works better on small passages. Paragraph chunking follows blank lines. This document gives ${m.c.length} chunks.`},
 {t:'Chunks that are too small',f:[0,1],set:{how:'recursive',size:80,ov:0},x:m=>`Recursive splitting at 80 characters gives ${m.c.length} chunks. Matches get sharper, but each piece loses its surroundings. "The class has eight places" no longer says which class.`},
 {t:'Overlap keeps the thread',f:[0,1],set:{how:'recursive',size:160,ov:50},x:()=>'With overlap, each chunk repeats the last 50 characters of the one before. Click two neighbouring chunks to compare them. The cost is storing some text twice.'},
 {t:'Find the closest chunks',f:[1,2],set:{how:'paragraph'},x:m=>`The question becomes a vector as well. The ${m.top.length} closest chunk${m.top.length===1?' is':'s are'} kept, and the dotted ones never reach the model.`},
 {t:'Build the prompt',f:[2,3],x:()=>'The chosen chunks and the question go into one prompt, with an instruction to say so when the context has no answer. Click the prompt to read all of it.'},
 {t:'Stream the answer',f:[3,4],x:()=>'The API sends the sources first, then the answer token by token, so readers see progress at once. Try asking something the document does not cover, such as "Where can I park?"'}]});
}
