// Source: resume only. The confidence rule, calls, costs and speeds are illustrative.
{
const calls=[['Bill doubled this month','Billing',.97],['Cancel my second line','Cancel',.93],['Phone says no service','Network',.95],['Charged after I cancelled','Billing or cancel',.52],['When does my order arrive','Order',.98],['Agent promised a credit','Billing',.71],['Works at home, not at work','Network',.64],['It is about what we discussed','Unclear',.31]];
const final={3:'Billing dispute',5:'Missed promise',6:'Coverage gap',7:'Repeat contact'};
const total=150000;
explain({note:'A simplified view based on my resume, which describes combining small models, Gemini and a semantic layer. The rule for choosing between them, the calls, the speeds and the costs are invented for this page.',
ctl:[{k:'cut',l:'Confidence needed',type:'range',min:0,max:1,step:.05,v:.75,fmt:x=>x.toFixed(2)},{k:'sw',l:'SLM workers',type:'range',min:4,max:64,step:4,v:24},{k:'lw',l:'Gemini calls at once',type:'range',min:4,max:128,step:4,v:64}],
build(S){const c=calls.map(([t,l,p],i)=>({t,l,p,i,big:p<S.cut})),share=c.filter(x=>x.big).length/8,slm=total*.4/S.sw/3600,llm=total*share*4/S.lw/3600,h=Math.max(slm,llm),cost=total*(.0002+share*.004);
 const right=c.filter(x=>x.big||x.p>.75).length;
 const links=[...c.map(x=>['c'+x.i,'slm',.15,'a']),...c.map(x=>['slm','r'+x.i,x.p*.5,x.big?'r':'a']),...c.map(x=>['r'+x.i,x.big?'llm':'sem',.25,x.big?'r':'g']),['llm','sem',share,'r',!share],['sem','i1',.4,'g'],['sem','i2',.4,'g'],['sem','i3',.4,'g']];
 return{m:{S,c,share,slm,llm,h,cost,right},links,cols:[
 {h:'Calls',p:'Eight samples of 150,000 a day',w:200,n:c.map(x=>({id:'c'+x.i,t:x.t,c:'a'}))},
 {h:'Small model',p:'Reads every call, cheap and fast',w:160,n:[{id:'slm',t:'Custom SLM',s:`${slm.toFixed(1)} hours for all calls`,c:'a',d:`<pre>150,000 calls × 0.4 s ÷ ${S.sw} workers = ${slm.toFixed(2)} hours   (example speed)</pre>`}]},
 {h:'Label and confidence',p:`Below ${S.cut.toFixed(2)} needs a second look`,w:190,tight:1,n:c.map(x=>({id:'r'+x.i,t:x.l,s:`${pct(x.p)} sure`,v:x.p,c:x.big?'r':'a'}))},
 {h:'Large model',p:'Only for the hard ones',w:170,card:1,n:[{id:'llm',t:'Gemini',s:share?`${pct(share)} of calls, ${llm.toFixed(1)} hours`:'not used',v:share,c:'r',off:!share,d:`<pre>${Math.round(total*share).toLocaleString('en-US')} calls × 4 s ÷ ${S.lw} at once = ${llm.toFixed(2)} hours   (example speed)</pre>${table(['Call','Small model','After Gemini'],c.filter(x=>x.big).map(x=>[x.t,x.l,final[x.i]||x.l]))}`}]},
 {h:'Semantic layer',p:'One set of definitions for all teams',w:180,n:[{id:'sem',t:'Shared meanings',s:'intent, reason, outcome',c:'g',d:table(['Call','Stored intent','Decided by'],c.map(x=>[x.t,x.big?final[x.i]||x.l:x.l,x.big?'Gemini':'SLM']))}]},
 {h:'Result',p:'Quality, latency and cost',w:180,n:[{id:'i1',t:`${right} of 8 labels usable`,s:'quality',v:right/8,c:right>6?'g':'r'},{id:'i2',t:`${h.toFixed(1)} of 4 hours`,s:h<=4?'latency, inside the window':'latency, too slow',v:h/4,c:h<=4?'g':'r'},{id:'i3',t:`$${Math.round(cost)} a day`,s:'cost, at example prices',v:cost/700,c:'g'}]}]}},
story:[
 {t:'150,000 calls in four hours',x:()=>'Every day\'s calls must be read, labelled and summarised inside a four-hour window. ConvoIQ mixes small and large models to do it. Press Run to follow eight calls.'},
 {t:'Small model first',f:[0,1,2],x:()=>'A small custom model labels every call and says how sure it is. Clear calls score high. "It is about what we discussed" does not.'},
 {t:'Only small models',f:[2,3,5],set:{cut:0},x:m=>`Accept every answer and the large model is never used. It costs $${Math.round(m.cost)} a day, but only ${m.right} of 8 labels are usable.`},
 {t:'Only large models',f:[2,3,5],set:{cut:1},x:m=>`Send everything to the large model and quality is best. Now it costs $${Math.round(m.cost)} a day and takes ${m.h.toFixed(1)} hours.`},
 {t:'The balance',f:[2,3,5],set:{cut:.75},x:m=>`Send only the unsure calls. ${pct(m.share)} go to the large model, ${m.right} of 8 labels are usable, and the run takes ${m.h.toFixed(1)} hours for $${Math.round(m.cost)}.`},
 {t:'Agree on the words',f:[3,4,5],x:()=>'A semantic layer maps every label to one shared definition. A new use case can plug in without redefining what a "repeat contact" is, which shortens onboarding.'}]});
}
