// Chunking, distance filter, merge rule and top-k follow rag/audio_processor.py and rag/retriever.py.
{
const sounds={hum:[9,3,1,0,0,0,0,0],drums:[6,2,3,2,2,3,2,1],voice:[1,5,8,6,3,1,0,0],birds:[0,0,0,1,2,6,9,5],rain:[1,1,2,3,3,3,4,4]};
const files={'forest.wav':[['birds',0,14],['rain',14,34]],'band.wav':[['hum',0,6],['drums',6,26]],'talk.wav':[['voice',0,20],['rain',20,28]]};
const tint={'forest.wav':'g','band.wav':'r','talk.wav':'b'};
const len=f=>Math.max(...files[f].map(e=>e[2]));
const mix=(f,a,b)=>{const v=Array(8).fill(0);files[f].forEach(([s,x,y])=>{const o=Math.max(0,Math.min(b,y)-Math.max(a,x));sounds[s].forEach((q,i)=>v[i]+=q*o/(b-a))});return v};
const sig=(v,seed=1)=>Array.from({length:90},(_,i)=>{const s=v.reduce((t,a,k)=>t+a*Math.sin(i*(.12+k*.33)+k*seed),0);return Math.max(-1,Math.min(1,s/v.reduce((a,b)=>a+b,1)*1.5))});
explain({note:'The chunking, filter and merge rules match the repository. Your browser is not running CLAP: an 8-number frequency fingerprint stands in for its 512 numbers, and the audio files are examples.',
ctl:[{k:'q',l:'Query sound',type:'pick',v:'birds',opts:{birds:'Birdsong',rain:'Rain',voice:'Someone talking',drums:'Drums',hum:'Low hum'}},
 {k:'max',l:'Max distance',type:'range',min:.05,max:1,step:.05,v:.85,fmt:x=>x.toFixed(2)},{k:'ov',l:'Chunk overlap',type:'range',min:0,max:6,v:2,fmt:x=>x+' s'},{k:'top',l:'Top k',type:'range',min:1,max:5,v:3}],
build(S){const q=sounds[S.q],chunks=[];
 for(const f in files)for(let s=0;s<len(f);s+=10-S.ov){const e=Math.min(s+10,len(f));if(e-s<1)break;const v=mix(f,s,e);chunks.push({f,s,e,v,d:1-cosine(q,v),id:f+s})}
 const near=[...chunks].sort((a,b)=>a.d-b.d).slice(0,S.top*3);chunks.forEach(c=>c.keep=near.includes(c)&&c.d<=S.max);
 const merged=[];for(const f in files){let cur=null;chunks.filter(c=>c.f===f&&c.keep).forEach(c=>{if(cur&&c.s<=cur.e+2){cur.e=Math.max(cur.e,c.e);cur.d=Math.min(cur.d,c.d);cur.from.push(c)}else merged.push(cur={f,s:c.s,e:c.e,d:c.d,from:[c]})})}
 merged.sort((a,b)=>a.d-b.d);merged.forEach((m,i)=>{m.id='m'+m.f+m.s;m.hit=i<S.top});
 const links=[];Object.keys(files).forEach(f=>chunks.filter(c=>c.f===f).forEach(c=>links.push([f,c.id,.25,tint[f]])));
 chunks.forEach(c=>links.push([c.id,'q',Math.max(0,1-c.d),tint[c.f],!c.keep]));
 merged.forEach(m=>{links.push(['q',m.id,1-m.d,tint[m.f],!m.hit]);if(m.hit)links.push([m.id,'s'+m.id,1-m.d,tint[m.f]])});
 const hits=merged.filter(m=>m.hit);
 return{m:{chunks,keep:chunks.filter(c=>c.keep).length,merged,hits,S},links,cols:[
 {h:'Audio library',p:'Three example files',n:Object.keys(files).map(f=>({id:f,t:f,s:len(f)+' seconds: '+files[f].map(e=>e[0]).join(', then '),c:tint[f],viz:wave(files[f].flatMap(([s,a,b])=>sig(sounds[s]).slice(0,Math.round(90*(b-a)/len(f)))))}))},
 {h:'Chunk and encode',p:'10-second pieces, each turned into a vector',w:210,tight:1,n:chunks.map(c=>({id:c.id,t:`${c.s}–${c.e} s`,s:'distance '+c.d.toFixed(2),c:tint[c.f],off:!c.keep,viz:strip(c.v),
   d:`<p>This chunk comes from ${esc(c.f)}. Its fingerprint is compared with the query by cosine distance.</p><p>Query</p><div class="k">${strip(q)}</div><p>Chunk</p><div class="${tint[c.f]}">${strip(c.v)}</div><pre>cosine similarity = ${(1-c.d).toFixed(3)}\ndistance          = 1 - similarity = ${c.d.toFixed(3)}\nlimit             = ${S.max.toFixed(2)}\nresult            = ${c.keep?'kept':c.d<=S.max?'outside the '+S.top*3+' nearest':'dropped'}</pre>`}))},
 {h:'Search',p:'Cosine distance to the query in ChromaDB',w:210,card:1,n:[{id:'q',t:{birds:'Birdsong',rain:'Rain',voice:'Someone talking',drums:'Drums',hum:'Low hum'}[S.q],s:`${chunks.filter(c=>c.keep).length} of ${chunks.length} chunks kept`,c:'k',viz:wave(sig(q))+strip(q),
   d:`<p>The store returns three times as many chunks as you asked for, then the distance limit removes weak matches.</p>${table(['Chunk','Distance','Kept'],[...chunks].sort((a,b)=>a.d-b.d).map(c=>[`${c.f} ${c.s}–${c.e} s`,c.d.toFixed(3),c.keep?'yes':'no']))}`}]},
 {h:'Merge',p:'Join neighbouring chunks from the same file',n:merged.length?merged.map(m=>({id:m.id,t:`${m.s}–${m.e} s`,s:`${m.f}, from ${m.from.length} chunk${m.from.length>1?'s':''}`,c:tint[m.f],off:!m.hit,d:`<p>Chunks from one file that overlap, or sit within 2 seconds of each other, become a single span. The span keeps its best distance.</p><pre>${m.from.map(c=>`${c.s}–${c.e} s   distance ${c.d.toFixed(3)}`).join('\n')}\n= ${m.s}–${m.e} s   distance ${m.d.toFixed(3)}</pre>`})):[{id:'none',t:'Nothing left',s:'Raise the distance limit',off:1}]},
 {h:'Audio snippets',p:'Cut from the original files',n:hits.map((m,i)=>({id:'s'+m.id,t:`${i+1}. ${m.f}`,s:`${m.e-m.s} seconds, ${pct(Math.max(0,1-m.d))} similar`,c:tint[m.f],v:1-m.d,viz:wave(sig(mix(m.f,m.s,m.e)))}))}]}},
story:[
 {t:'Search audio with audio',x:()=>'Most audio search turns speech into text first. That loses birdsong, music and tone of voice. VocalVault compares the sound itself. Press Run to watch a query go through, or Next for the tour.'},
 {t:'Cut files into chunks',f:[0,1],x:m=>`Each file is cut into 10-second chunks that overlap by ${m.S.ov} seconds, so a sound on a boundary is not split in half. The three files give ${m.chunks.length} chunks. Try the overlap slider.`},
 {t:'Turn sound into numbers',f:[1],x:()=>'The CLAP model maps each chunk to 512 numbers. Similar sounds get similar numbers. The coloured strips show the idea with 8 bands, from low pitch to high. Click a chunk to see its comparison.'},
 {t:'Find the nearest chunks',f:[1,2],x:m=>`The query goes through the same encoder. Thicker ribbons are closer matches. Chunks beyond distance ${m.S.max.toFixed(2)} are dropped, which leaves ${m.keep}.`},
 {t:'Tighten the limit',f:[1,2,3],set:{max:.25},x:m=>`I moved the limit to 0.25. Now ${m.keep} of ${m.chunks.length} chunks survive, and only strong matches go on.`},
 {t:'Merge the duplicates',f:[2,3],set:{max:.85},x:m=>`Overlapping chunks would return the same moment twice. Neighbours from one file are joined, so ${m.keep} chunks become ${m.merged.length} span${m.merged.length===1?'':'s'}.`},
 {t:'Return playable audio',f:[3,4],x:m=>`The top ${m.hits.length} span${m.hits.length===1?' is':'s are'} cut from the original file and returned as WAV snippets. A text description works as a query too, because CLAP puts text and audio in the same space.`}]});
}
