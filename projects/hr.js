// Retry, skip and routing rules follow graph/supervisor.py; the score follows tools/ranking_tools.py.
{
const stages=['Job posting','Resume selection','Interview scheduling','Feedback collection','Candidate ranking','Final selection'];
const people=[['Asha',88,8.1],['Ben',74,9.0],['Chitra',91,6.2],['Dev',55,8.8],['Elena',67,7.4]];
explain({note:'Retry limit (2), shortlist threshold (60) and score weights (0.3 and 0.7) are the repository defaults. Candidates are made up. In the project a language model makes the decisions; here the top-ranked candidate simply gets the offer.',
ctl:[{k:'bad',l:'Stage that fails',type:'pick',v:'2',opts:{'-1':'None',...stages}},{k:'fails',l:'Failures in a row',type:'range',min:0,max:4,v:1},{k:'max',l:'Max retries',type:'range',min:0,max:3,v:2},
 {k:'cut',l:'Shortlist at',type:'range',min:40,max:95,step:5,v:60},{k:'w',l:'Resume weight',type:'range',min:0,max:1,step:.1,v:.3,fmt:x=>x.toFixed(1)}],
build(S){const st=stages.map((t,i)=>{const f=i===+S.bad?S.fails:0;return{t,i,fail:f>S.max,tries:Math.min(f,S.max)+(f>S.max?0:1),f}});
 const dead=i=>st[i].fail,noPeople=dead(1),noTalk=dead(2)||dead(3);
 const c=people.map(([n,r,iv])=>{const short=!noPeople&&r>=S.cut,score=r/10*S.w+(noTalk?0:iv)*(1-S.w);return{n,r,iv:noTalk?0:iv,short,score}});
 const rank=dead(4)?[]:c.filter(x=>x.short).sort((a,b)=>b.score-a.score);rank.forEach((x,i)=>x.rank=i+1);
 const log=[];st.forEach(s=>{for(let k=1;k<=s.tries;k++)log.push(`supervisor -> ${s.t.toLowerCase()}${k>1?` (retry ${k-1} of ${S.max})`:''}: ${k<=s.f?'error':'ok'}`);if(s.fail)log.push(`supervisor: retries used up, recorded in failed_stages, moving on`)});log.push('supervisor -> END');
 const links=st.map(s=>['sup','a'+s.i,s.fail?.1:.35,s.fail?'r':s.tries>1?'a':'g',s.fail]);
 c.forEach(x=>{links.push(['a1','r'+x.n,.15,'b',noPeople]);links.push(['r'+x.n,'i'+x.n,x.r/140,'b',!x.short]);if(x.short&&rank.length)links.push(['i'+x.n,'s'+x.n,x.iv/14,'b',noTalk])});
 rank.forEach(x=>links.push(['s'+x.n,'d'+x.n,x.score/10,x.rank===1?'g':'k',dead(5)]));
 return{m:{S,st,c,rank,bad:st[+S.bad],log,noTalk},links,cols:[
 {h:'Supervisor',p:'Picks the next agent, handles errors',n:[{id:'sup',t:'Supervisor',s:`${log.length} routing decisions`,c:'r',d:`<p>After every agent, control returns here. This is the routing log for the current settings.</p><pre>${log.map(esc).join('\n')}</pre>`}]},
 {h:'Six agents',p:'Each is its own LangGraph sub-graph',w:204,card:1,n:st.map(s=>({id:'a'+s.i,t:s.t,s:s.fail?`failed ${s.tries+(s.f>S.max?1:0)} times, skipped`:s.tries>1?`ok after ${s.tries-1} retr${s.tries>2?'ies':'y'}`:'ok first time',c:s.fail?'r':s.tries>1?'a':'g',off:s.fail}))},
 {h:'Resume screening',p:`Shortlist at ${S.cut} or more`,n:c.map(x=>({id:'r'+x.n,t:x.n,s:noPeople?'not scored':`${x.r} / 100`,v:noPeople?0:x.r/100,c:'b',off:!x.short}))},
 {h:'Interviews',p:'Average interviewer rating',n:c.map(x=>({id:'i'+x.n,t:x.n,s:!x.short?'not shortlisted':noTalk?'no ratings, counts as 0':`${x.iv.toFixed(1)} / 10`,v:x.short?x.iv/10:0,c:'b',off:!x.short}))},
 {h:'Composite score',p:`${S.w.toFixed(1)} resume + ${(1-S.w).toFixed(1)} interview`,n:rank.length?rank.map(x=>({id:'s'+x.n,t:`${x.rank}. ${x.n}`,s:x.score.toFixed(2)+' / 10',v:x.score/10,c:x.rank===1?'g':'b',d:`<pre>resume     ${x.r} / 10 = ${(x.r/10).toFixed(1)}\ninterview  ${x.iv.toFixed(1)}\nscore      ${(x.r/10).toFixed(1)} × ${S.w.toFixed(1)} + ${x.iv.toFixed(1)} × ${(1-S.w).toFixed(1)} = ${x.score.toFixed(2)}</pre>`})):[{id:'none',t:'No ranking',s:dead(4)?'Ranking was skipped':'Nobody was shortlisted',off:1}]},
 {h:'Decision',p:'Offer, waitlist or reject',n:rank.map(x=>({id:'d'+x.n,t:x.n,s:dead(5)?'no decision, stage skipped':x.rank===1?'offer':x.rank===2?'waitlist':'reject',c:x.rank===1?'g':'k',off:dead(5)}))}]}},
story:[
 {t:'Hiring, run by agents',x:()=>'Six agents each own one stage of recruitment. A supervisor decides who runs next and what to do when something breaks. Press Run to follow a hiring round.'},
 {t:'Everything returns to the supervisor',f:[0,1],x:()=>'Agents never call each other. Each one updates a shared state and hands control back. That gives one place to route, retry and log. Click the supervisor to read its log.'},
 {t:'An error means a retry',f:[0,1],set:{bad:'2',fails:1,max:2},x:m=>`Interview scheduling fails ${m.S.fails===1?'once':m.S.fails+' times'}. The supervisor clears the error and sends the same agent again, up to ${m.S.max} retries.`},
 {t:'Too many errors means a skip',f:[0,1,3,4],set:{bad:'2',fails:3,max:2},x:()=>'Three failures use up both retries. The stage goes into failed_stages and the pipeline moves on. Now interviews count as zero, so scores fall. The run finishes, but the damage is visible.'},
 {t:'Screen the resumes',f:[1,2,3],set:{bad:'-1',fails:0},x:m=>`Candidates at ${m.S.cut} or above are shortlisted: ${m.c.filter(x=>x.short).map(x=>x.n).join(', ')||'nobody'}. Dev interviews well but never gets the chance. Lower the threshold to 55 to see where Dev would land.`},
 {t:'Weigh resume against interview',f:[2,3,4],x:m=>`The score is ${pct(m.S.w)} resume and ${pct(1-m.S.w)} interview. Slide the weight to 0.9 and Chitra, with the best resume and the weakest interview, takes first place.`},
 {t:'Decide, with a reason',f:[4,5],x:m=>m.rank[0]?`${m.rank[0].n} leads with ${m.rank[0].score.toFixed(2)}. The final agent must decide on every ranked candidate and write a justification for each.`:'Nobody reached this stage with these settings.'}]});
}
