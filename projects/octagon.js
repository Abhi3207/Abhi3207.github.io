// Source: resume only. Agent names come from it; requests, policies and routing words are illustrative.
{
const agents=[['PA','Prior authorization','authorization approve mri scan policy criteria request'],['ICM','Case management','case discharge care plan follow patient'],['RAG','Guideline answers','policy guideline criteria evidence mri scan discharge'],['ServiceNow','Incident mapping','error login portal incident down upload'],['Trending Issues','Spots repeat problems','error portal down again many upload'],['Resolution','Applies known fixes','error fix portal upload login resolve']];
const asks={mri:['Does this MRI request meet the policy criteria?','request mri policy criteria'],care:['What follow-up does this discharge case need?','discharge case follow care guideline'],portal:['The portal shows an upload error again','portal upload error again']};
const docs=[['Imaging policy, section 2','clinical','mri scan policy criteria','Six weeks of conservative treatment before imaging.'],['Imaging policy, section 5','clinical','mri request policy','Urgent symptoms skip the waiting period.'],['Discharge guideline, section 1','clinical','discharge care follow guideline','Contact the patient within seven days.'],['Case record','clinical','case care discharge request','Notes for the current case.'],['Known issue: uploads','support','upload error portal','Large files time out. Split the upload.'],['Last 7 days of incidents','support','error portal again upload','Nine similar reports since Monday.']];
const roles={nurse:['Registered Nurse','clinical'],md:['Medical Director','clinical'],it:['Support analyst','support']};
const over=(a,b)=>{const A=a.split(' '),B=b.split(' ');return A.filter(x=>B.includes(x)).length/A.length};
explain({note:'A simplified view based on my resume. The policies, incidents, scores and the support analyst role are invented, and nothing here is Optum data or an actual clinical policy.',
ctl:[{k:'q',l:'Request',type:'pick',v:'mri',opts:Object.fromEntries(Object.entries(asks).map(([k,v])=>[k,v[0]]))},{k:'role',l:'Who is asking',type:'pick',v:'nurse',opts:{nurse:'Registered Nurse',md:'Medical Director',it:'Support analyst'}},{k:'cut',l:'Agent threshold',type:'range',min:.25,max:.75,step:.05,v:.5,fmt:x=>x.toFixed(2)}],
build(S){const [text,w]=asks[S.q],[role,sees]=roles[S.role],a=agents.map(([t,s,k],i)=>({t,s,i,v:over(w,k)}));a.forEach(x=>x.on=x.v>=S.cut);
 const d=docs.map(([t,z,k,x],i)=>({t,z,x,i,v:over(w,k)}));d.forEach(x=>{x.want=x.v>=.5;x.ok=x.z===sees;x.on=x.want&&x.ok&&a.some(y=>y.on)});
 const cites=d.filter(x=>x.on),blocked=d.filter(x=>x.want&&!x.ok),on=a.filter(x=>x.on);
 const links=[['ask','orc',.5,'r'],...a.map(x=>['orc','a'+x.i,x.v,'r',!x.on])];
 a.filter(x=>x.on).forEach(x=>d.filter(y=>y.want).forEach(y=>links.push(['a'+x.i,'d'+y.i,.15,'b',!y.on])));cites.forEach(x=>links.push(['d'+x.i,'ans',.35,'b']));links.push(['ans','log',.3,'g']);
 return{m:{S,a,on,cites,blocked,role},links,cols:[
 {h:'Request',p:'With the role of the person asking',w:200,n:[{id:'ask',t:text,s:role,c:'r'}]},
 {h:'Orchestrator',p:'Scores each agent for this request',n:[{id:'orc',t:'Orchestrator',s:`calls ${on.length} of 6 agents`,c:'r',viz:strip(a.map(x=>x.v)),d:`<p>In this demo the score is the share of request keywords an agent covers.</p>${table(['Agent','Score','Called'],a.map(x=>[x.t,x.v.toFixed(2),x.on?'yes':'no']))}`}]},
 {h:'Six agents',p:'Each owns one job',w:200,card:1,n:a.map(x=>({id:'a'+x.i,t:x.t,s:x.s,v:x.v,c:'r',off:!x.on}))},
 {h:'Evidence',p:'Filtered by role before anyone reads it',w:220,n:d.map(x=>({id:'d'+x.i,t:x.t,s:x.want&&!x.ok?'blocked for this role':x.on?x.x:'not relevant',c:x.want&&!x.ok?'a':'b',off:!x.on}))},
 {h:'Answer',p:'Every claim carries its source',w:220,n:[{id:'ans',t:cites.length?cites.map((x,i)=>`${x.x} [${i+1}]`).join(' '):'No permitted source answers this, so the request goes to a person.',s:cites.map((x,i)=>`[${i+1}] ${x.t}`).join('; '),c:cites.length?'b':'a'}]},
 {h:'Audit trail',p:'What happened, and why',n:[{id:'log',t:'Trace saved',s:`${on.length} agents, ${cites.length} sources, ${blocked.length} blocked`,c:'g',d:`<pre>role      ${role}\nrequest   ${esc(text)}\nagents    ${on.map(x=>x.t).join(', ')||'none'}\nsources   ${cites.map(x=>x.t).join(', ')||'none'}\nblocked   ${blocked.map(x=>x.t).join(', ')||'none'}</pre>`}]}]}},
story:[
 {t:'Six agents, one front door',x:()=>'Octagon helps Registered Nurses and Medical Directors with prior authorization and case management. They ask in one place, and an orchestrator finds the right specialists. Press Run to follow a request.'},
 {t:'Pick the right agents',f:[0,1,2],x:m=>`The orchestrator scores every agent and calls those above ${m.S.cut.toFixed(2)}: ${m.on.map(x=>x.t).join(', ')||'none'}. Raise the threshold to call fewer.`},
 {t:'The same door for incidents',f:[0,1,2],set:{q:'portal',role:'it'},x:m=>`A portal error takes another path: ${m.on.map(x=>x.t).join(', ')}. Together they map the incident, spot the pattern and apply a known fix.`},
 {t:'Check access before reading',f:[2,3],set:{q:'mri',role:'it'},x:m=>`A support analyst asks the clinical question. ${m.blocked.length} relevant documents are blocked before any agent sees them, so they cannot leak into an answer.`},
 {t:'Answer with citations',f:[3,4],set:{q:'mri',role:'nurse'},x:m=>`For a nurse, the same question returns ${m.cites.length} sources. Each statement points to its section, so the reader can check it.`},
 {t:'Leave a trail',f:[4,5],x:()=>'Agents called, sources used and anything blocked are recorded. That makes a decision reviewable later. Click the trace to read one.'}]});
}
