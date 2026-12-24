(function(){
'use strict';
const ids=['start-here','year-2','year-3','comprehensive','clerkship','revalida'],navs=['Start here','Year 2','Year 3','Comprehensive exams','Clerkship','Revalida'];
const keys=[[/clinical pathology|^cp$/i,'clin-path'],[/clinical epi/i,'epi'],[/medical ethics|^eth$/i,'ethics'],[/anesthesiology|^anes$/i,'anes'],[/behavioral|^behmed$/i,'behmed'],[/microbiology|^mcb$/i,'micro'],[/parasitology|^para$/i,'parasito'],[/conference|mpprc/i,'mpprc'],[/pharmac|^pharma$/i,'pharma'],[/neuro/i,'neuro'],[/obstetrics|^ob$/i,'ob'],[/pediatrics|^pedia$/i,'pedia'],[/preventive|^prevmed$/i,'prevmed'],[/surgery|^surg$/i,'surgery'],[/pathology|^patho$/i,'pathology'],[/medicine|^med$/i,'medicine']];
const tags=new Set(['SECTION','ARTICLE','DIV','H2','H3','H4','P','UL','OL','LI','A','EM','STRONG','CITE','SMALL']);
function add(p,t,s,c){const n=document.createElement(t);if(s)n.textContent=s;if(c)n.className=c;p.append(n);return n;}
let fetched,dialog,body,tabs,active=0;
function doc(){return fetched||(fetched=fetch('/study-tips.html?panel=4',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error();return r.text();}).then(h=>new DOMParser().parseFromString(h,'text/html')).catch(e=>{fetched=null;throw e;}));}
function safe(n){
 if(n.nodeType===3)return document.createTextNode(n.textContent);
 if(n.nodeType!==1||!tags.has(n.tagName))return null;
 const e=document.createElement(n.tagName.toLowerCase());
 if(n.tagName==='A'){try{const u=new URL(n.getAttribute('href'),location.origin);if(u.protocol==='https:'&&u.origin!==location.origin){e.href=u.href;e.rel='noopener noreferrer';e.target='_blank';}}catch(_){}}
 for(const y of n.childNodes){const out=safe(y);if(out)e.append(out);}return e;
}
function idOK(id){return ids.includes(id)||/^y[23]-[a-z0-9-]{1,48}$/.test(id);}
function load(id,target,serial){target.replaceChildren();add(target,'p','Loading study tips…');
 return doc().then(d=>{if(serial&&serial!==active)return;if(!target.isConnected)return;
   const from=d.getElementById(id);if(!from)throw Error();const piece=safe(from);target.replaceChildren(piece);
 }).catch(()=>{if(serial&&serial!==active)return;if(!target.isConnected)return;target.replaceChildren();add(target,'a','Open the study guide').href='/study-tips.html#'+id;});
}
function panel(){
 if(dialog)return;
 dialog=add(document.body,'dialog',null,'bmsomTipsDialog');dialog.setAttribute('aria-label','BMSOM study tips');
 const head=add(dialog,'header');add(head,'h2','BMSOM study tips');
 const close=add(head,'button','Close');close.type='button';close.addEventListener('click',()=>dialog.close());
 tabs=add(dialog,'nav');tabs.setAttribute('aria-label','Study tip sections');
 ids.forEach((id,i)=>{const b=add(tabs,'button',navs[i]);b.type='button';b.dataset.tipsTab=id;b.addEventListener('click',()=>open(id));});
 body=add(dialog,'div');body.setAttribute('aria-live','polite');
 const style=add(document.head,'style');style.textContent='.bmsomTipsDialog{width:min(56rem,calc(100vw - 1.5rem));max-height:84dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #615773;border-radius:.85rem;color:#eee9e1;background:#171725;padding:clamp(1rem,2.8vw,1.55rem);box-shadow:0 16px 60px #0008}.bmsomTipsDialog::backdrop{background:#0b0b16bf}.bmsomTipsDialog header{display:flex;align-items:center;justify-content:space-between;gap:.65rem}.bmsomTipsDialog h2{color:#ecd292;margin:.25rem 0 .7rem}.bmsomTipsDialog nav{display:flex;flex-wrap:wrap;gap:.35rem;margin:0 0 .9rem}.bmsomTipsDialog button,.bmsomTipsInline summary{width:auto;font:inherit;cursor:pointer;border:1px solid #656184;border-radius:5px;background:#21213e;color:#eeeaff;padding:.38rem .65rem}.bmsomTipsDialog button[aria-current=true]{outline:2px solid #86acff}.bmsomTipsDialog article,.bmsomTipsInline article{border:1px solid #474462;border-radius:.45rem;padding:.52rem .75rem;margin:.55rem 0;background:#202035}.bmsomTipsDialog h3,.bmsomTipsInline h3{margin:.15rem 0 .3rem;color:#eed7a0}.bmsomTipsDialog p,.bmsomTipsInline p{margin:.3rem 0 .55rem}.bmsomTipsDialog a,.bmsomTipsInline a{color:#a9c9ff}.bmsomTipsInline{margin:.65rem 0}.bmsomTipsInline summary{display:inline-block}.bmsomTipsInline summary::before{content:"▸ ";color:#a9c9ff}.bmsomTipsInline[open] summary::before{content:"▾ "}';
}
function open(id){if(!idOK(id))return;panel();if(!dialog.open)dialog.showModal();const cur=id.startsWith('y2-')?'year-2':id.startsWith('y3-')?'year-3':id;for(const b of tabs.children)b.setAttribute('aria-current',String(b.dataset.tipsTab===cur));load(id,body,++active);}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="/study-tips.html#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!('HTMLDialogElement'in window))return;const id=a.getAttribute('href').split('#')[1];if(!idOK(id))return;e.preventDefault();open(id);});
function inline(host,id,label,anchor,after){
 let p=Array.from(host.children).find(x=>x.classList.contains('bmsomTipsInline'));if(p&&p.dataset.tipId===id)return;if(p)p.remove();
 p=document.createElement('details');p.className='bmsomTipsInline';p.dataset.tipId=id;add(p,'summary',label);const content=add(p,'div');
 p.addEventListener('toggle',()=>{if(p.open&&!content.firstChild)load(id,content);});
 if(anchor){if(after)anchor.after(p);else anchor.before(p);}else host.append(p);
}
function sync(){
 const year3=document.getElementById('year3SubjectPage');const m=/^#year3\/subject\/([a-z0-9-]+)$/.exec(location.hash);
 if(year3&&!year3.hidden&&m)inline(year3,'y3-'+m[1],'Study tips for this subject');
 const yl2=document.getElementById('topicListStep'), ph=yl2&&yl2.querySelector('.studyPanelHeader');
 if(yl2&&ph&&yl2.offsetParent){const code=String(window.currentTopicSubject||'');const data=window.bootstrapData&&Array.isArray(window.bootstrapData.subjects)?window.bootstrapData.subjects:[];const info=data.find(s=>String(s.code||'')===code);const k=keys.find(x=>x[0].test(info&&info.displayName||code));if(k)inline(yl2,'y2-'+k[1],'Study tips for this subject',ph,false);}
}
let frame=0;function wake(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});}
window.addEventListener('hashchange',wake);document.addEventListener('click',wake);
function boot(){new MutationObserver(ms=>{if(ms.some(m=>Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.id==='topicListStep'||n.id==='year3SubjectPage'||(n.querySelector&&n.querySelector('#topicListStep,#year3SubjectPage,.studyPanelHeader'))))))wake();}).observe(document.body,{childList:true,subtree:true});wake();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();