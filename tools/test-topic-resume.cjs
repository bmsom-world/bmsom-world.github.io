const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const [file,p] of [['samplex-hub.js','sx'],['usmle-hub.js','us']]){
 const src=fs.readFileSync(file,'utf8');
 const lo=src.indexOf('  function pass(q, skip)'),hi=src.indexOf('  /* ---------- rendering ---------- */',lo);
 const all=src.slice(src.indexOf('  function all(resumeTopic)'),src.indexOf('  function soft()'));
 const chip=src.slice(src.indexOf("    if (t.classList.contains('"+p+"Chip')) {"),src.indexOf("      all(enterTopic ? v : null); return;")+"      all(enterTopic ? v : null); return;".length);
 const D=['a','b','c','d'].map((id,i)=>({id,o:i,tp:'T',search:id,hy:true}));D.push({id:'e',o:4,tp:'Other',search:'e',hy:true},{id:'f',o:5,tp:'Other',search:'f',hy:true});
 function build({ans={},h={},focus=[],mode='',anchor='',query='',shuffle=0}={}){
   const S={tab:'year',f:{as:[],yr:[],sh:[],tp:[],ty:[],src:[],sf:[],more:focus},qx:query,ans,h,star:{},pos:{},reopened:{},shuffle,mode,modeIds:null};
   const c={S,D,answerPick(q,p){return p;},view:[],idx:0,gridPage:-1,shownAt:0,TYPE_ORDER:[],EXO:[],renderFilters(){},renderCard(){},renderGrid(){},scoreView(){},save(){},asking:false,touch(){},sxModifiedErgotamine(){return false;},nextOpen(){return 0;}};
   vm.createContext(c);
   const latest=src.match(/^  function latestRecorded.*$/m)?.[0] || '', visible=src.match(/^  function visibleRecorded.*$/m)?.[0] || '';
   vm.runInContext(latest+'\n'+visible+'\n'+src.slice(lo,hi)+all+'function choose(k,v){const t={dataset:{k,v},classList:{contains:()=>true}};'+chip+'\n}}',c);
   if(anchor){
      S.f.tp=['T'];S.pos[c.posKey()]=anchor;S.f.tp=[];
   }
   return c;
 }
 const id=c=>c.view[c.idx]?.id;
 const ids=c=>c.view.map(v=>v.id).join('');
 let c=build({ans:{a:{p:'B'}},h:{b:{n:1}},anchor:'a'});
 const saved=JSON.stringify([c.S.ans,c.S.h]); c.choose('tp','T');
 assert.equal(id(c),'c'); assert.equal(ids(c),'abcd'); assert.equal(JSON.stringify([c.S.ans,c.S.h]),saved);
 c.idx=0;assert.equal(id(c),'a'); c.all();assert.equal(id(c),'a');
 c=build({ans:{c:{p:'B'},d:{p:'A'}},anchor:'c'});c.choose('tp','T');assert.equal(id(c),'a');
 c=build({anchor:'c'});c.choose('tp','T');assert.equal(id(c),'c');
 c=build({ans:{a:{},b:{},c:{},d:{}},anchor:'c'});c.choose('tp','T');assert.equal(id(c),'c');
 c=build({ans:{a:{ok:false},c:{ok:false}},focus:['Wrong'],anchor:'c'});c.choose('tp','T');assert.equal(id(c),'c');
 c=build({ans:{a:{}},mode:'mistakes',anchor:'a'});c.choose('tp','T');assert.equal(id(c),p==='sx'?'b':'a');
 c=build({query:'z'});c.choose('tp','T');assert.equal(c.view.length,0);assert.equal(c.idx,0);
 c=build({ans:{a:{}},anchor:'a'});c.choose('tp','T');assert.equal(id(c),'b');c.choose('tp','T');assert.equal(id(c),p==='sx'?'b':'a'); // Samplex Hub: a filter change lands on the next unanswered question
 // Never land on an unanswered item in a different still-selected topic.
 c=build({ans:{e:{p:'A'}},h:{b:{n:1}}}); c.choose('tp','T'); assert.equal(id(c),'a');
 const state=JSON.stringify([c.S.ans,c.S.h]);
 c.choose('tp','Other'); assert.equal(id(c),'f'); assert.equal(ids(c),p==='sx'?'beacdf':'abcdef'); // answered items move behind
 assert.equal(JSON.stringify([c.S.ans,c.S.h]),state);
 c=build({ans:{e:{p:'A'},f:{p:'A'}}}); c.choose('tp','T'); c.choose('tp','Other'); assert.equal(id(c),'e');
 c=build({query:'a'}); c.choose('tp','T'); c.choose('tp','Other'); assert.equal(id(c),'a');
 c=build({ans:{e:{p:'A'}},focus:['High-yield ★']}); c.choose('tp','T'); c.choose('tp','Other'); assert.equal(id(c),'f');
 console.log(file+' topic-resume regression checks passed');
}
