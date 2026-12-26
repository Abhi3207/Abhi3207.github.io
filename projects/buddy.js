// Limits, retry count and backoff follow src/config/index.js, rateLimiter.js, messageQueue.js and NotificationService.js.
{
const names=['Ravi','Sana','Tom','Uma'];
explain({note:'Limits, retry rules and event names are the repository defaults. People and messages are made up.',
ctl:[{k:'text',l:'Message',type:'text',v:'Dinner at 8?'},{k:'n',l:'Friends in chat',type:'range',min:1,max:4,v:3},{k:'req',l:'Request this minute',type:'range',min:1,max:120,v:12},{k:'member',l:'Sender',type:'pick',v:'yes',opts:{yes:'In the conversation',no:'Not in the conversation'}},{k:'fail',l:'Delivery failures',type:'range',min:0,max:4,v:1}],
build(S){const lim=S.req<=100,mem=S.member==='yes',saved=lim&&mem&&!!S.text.trim(),runs=[];let t=0;
 for(let i=1;i<=3;i++){const bad=i<=S.fail;runs.push({i,t,bad});if(!bad)break;t+=1000*2**(i-1)}
 const ok=saved&&!runs.at(-1).bad,dlq=saved&&!ok,fr=names.slice(0,S.n);
 const links=[['msg','lim',.4,'b'],['lim','jwt',.4,'b',!lim],['jwt','svc',.4,'b',!lim],['svc','db',.35,'a',!saved],['svc','t1',.4,'g',!saved]];
 runs.slice(1).forEach(r=>links.push(['t'+(r.i-1),'t'+r.i,.15,'r',!saved]));const last='t'+runs.length;
 if(dlq)links.push([last,'dlq',.3,'r']);else{links.push([last,'room',.4,'g',!ok]);fr.forEach(f=>links.push([last,'u'+f,.2,'g',!ok]));fr.forEach(f=>{links.push(['u'+f,f,.2,'g',!ok]);links.push(['room',f,.12,'g',!ok])})}
 return{m:{S,lim,mem,saved,runs,ok,dlq,t:runs.at(-1).t},links,cols:[
 {h:'Sender',p:'POST /api/v1/messages',n:[{id:'msg',t:S.text||'Empty message',s:'from Abhi',c:'b'}]},
 {h:'Middleware',p:'Cheap checks come first',w:190,n:[{id:'lim',t:'Rate limiter',s:lim?`${100-S.req} of 100 tokens left`:'429, too many requests',v:lim?(100-S.req)/100:0,c:lim?'b':'r',d:`<p>Each client has a bucket of 100 tokens. A request takes one, and the bucket refills every 60 seconds.</p><pre>request number  ${S.req}\ntokens left     ${Math.max(0,100-S.req)}\nresult          ${lim?'allowed':'rejected with 429 and a Retry-After header'}</pre>`},
   {id:'jwt',t:'JWT and validation',s:lim?'token verified, body checked':'never reached',c:'b',off:!lim}]},
 {h:'Message service',p:'The business rules',w:196,card:1,n:[{id:'svc',t:'sendMessage()',s:!lim?'never reached':!mem?'403, not a participant':!S.text.trim()?'400, empty message':'saved, then published to the queue',c:saved?'a':'r',off:!lim,d:'<pre>1. check that the sender is a participant\n2. insert the message\n3. update the conversation\'s last message\n4. publish notification:message to the queue\n5. return to the sender</pre><p>The sender gets a reply after step 5. Delivery happens afterwards.</p>'},{id:'db',t:'SQLite',s:saved?'1 row written':'nothing written',c:'a',off:!saved}]},
 {h:'Queue',p:'Three attempts, with growing waits',w:190,n:[...runs.map(r=>({id:'t'+r.i,t:`Attempt ${r.i}`,s:!saved?'nothing queued':`${r.t/1000} s: ${r.bad?'handler failed':'delivered'}`,c:r.bad?'r':'g',off:!saved})),...(dlq?[{id:'dlq',t:'Dead-letter queue',s:'kept for replay',c:'r',d:'<p>After the third failure the message is set aside with its error. It is not lost: replayFromDLQ() puts it back in the queue with its retry count reset.</p>'}]:[])]},
 {h:'Socket.IO rooms',p:'Who should hear about it',n:[{id:'room',t:'Conversation room',s:'people with the chat open',c:'g',off:!ok},...fr.map(f=>({id:'u'+f,t:`user:${f.toLowerCase()}`,s:'personal room',c:'g',off:!ok}))]},
 {h:'Friends',p:'message:new',w:140,n:fr.map(f=>({id:f,t:f,s:ok?S.text:'waiting',c:'g',off:!ok}))}]}},
story:[
 {t:'What happens when you press send',x:()=>'A chat message looks instant. Behind it are checks, a database write, a queue and a live connection to each friend. Type a message and press Run.'},
 {t:'Limit before anything else',f:[0,1],x:m=>`The rate limiter runs before authentication because it is the cheapest check. This is request ${m.S.req} this minute, out of 100 allowed.`},
 {t:'Too many requests',f:[0,1,2],set:{req:110},x:()=>'Request 110 finds an empty bucket and gets a 429 with a retry time. Nothing after the limiter does any work.'},
 {t:'Save first, deliver later',f:[1,2,3],set:{req:12,member:'yes',fail:0},x:()=>'The service checks membership, writes the message, then publishes to a queue. The sender does not wait for delivery, and a failed delivery cannot lose a saved message.'},
 {t:'Retry with growing waits',f:[3],set:{fail:2},x:m=>`Two failures: the queue waits 1 second, then 2 more. Attempt 3 lands at ${m.t/1000} seconds. Growing waits give a struggling service room to recover.`},
 {t:'When it keeps failing',f:[3,4,5],set:{fail:3},x:()=>'After the third failure the message moves to the dead-letter queue. One bad message cannot block the rest, and it can be replayed once the fault is fixed.'},
 {t:'Reach everyone',f:[3,4,5],set:{fail:1},x:()=>'Delivery goes to the conversation room, and to each friend\'s personal room for anyone who has a different chat open.'}]});
}
