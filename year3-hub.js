/* Year 3 navigation only. No workbook IDs, question text or credentials. */
(function(){
'use strict';
const subjects=[
 ['ophtha','Ophthalmology','◉'],['surgery-subspecialties','Surgery Subspecialties','✚'],['rehab-med','Rehabilitation Medicine','↗'],
 ['prev-med-3','Preventive Medicine 3','◈'],['ob-2','Obstetrics 2','✦'],['med-nutrition','Medical Nutrition','◇'],
 ['med-ethics-3','Medical Ethics 3','⚖'],['ent','ENT','◉'],['legal-med','Legal Medicine','⚖'],
 ['radiology','Radiology','◫'],['derma','Dermatology','◌'],['gyne','Gynecology','✦'],
 ['clin-epi-3','Clinical Epidemiology 3','▤'],['beh-med-2','Behavioral Medicine 2','◈'],['clin-neuro','Clinical Neurology','✧'],
 ['surg-2','Surgery 2','✚'],['pedia-2','Pediatrics 2','☆'],['med-2','Medicine 2','✚'],['imaty','IMATY','◇']
];
function add(parent,tag,txt,cls){const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;parent.append(n);return n;}
// Explicit release config, supplied only after guest-denial and owner tests.
function year3Launcher(subject){
 try {
   const root=new URL("https://script.google.com/macros/s/AKfycbzHmwdVhhQbmhps-C_KOLdCHqQK1QS0p7ZSLKaAmeBGbfIa8XoBAkxTN4txRuRMND8v/exec");
   if(root.origin!=='https://script.google.com'||root.username||root.password||root.search||root.hash||
     !/^\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(root.pathname))return null;
   if(subject&&!subjects.some(x=>x[0]===subject))return null;
   root.searchParams.set('practice','year3');
   if(subject)root.searchParams.set('subject',subject);
   return root.href;
 }catch(_){return null;}
}
function mount(){
 const grid=document.getElementById('homeSubjectGrid');
 if(!grid||grid.parentElement.querySelector('#year3'))return;
 const heading=Array.from(grid.parentElement.children).find(e=>e.tagName==='H3'&&/year\s*2/i.test(e.textContent)); if(!heading)return;
 const section=document.createElement('section');section.id='year3';section.setAttribute('aria-labelledby','year3-heading');
 const h=add(section,'h3','YEAR 3');h.id='year3-heading';
 const top=add(section,'div',null,'year3Tools');const hubButton=add(top,'button','Year 3 Samplex Hub','year3Button');hubButton.type='button';
 const tips3=add(top,'a','Year 3 study tips','year3Guide');tips3.href='/study-tips.html#year-3';
 const tips4=add(top,'a','Clerkship & Revalida','year3Guide');tips4.href='/study-tips.html#clerkship';
 hubButton.setAttribute('aria-controls','year3Samplex');hubButton.setAttribute('aria-expanded','false');
 const hub=add(section,'section',null,'year3Panel');hub.id='year3Samplex';hub.hidden=false;hubButton.setAttribute('aria-expanded','true');hub.setAttribute('aria-labelledby','year3HubTitle');
 const head=add(hub,'div',null,'sxHead'),left=add(head,'div',null,'sxHL');
 const title=add(left,'div','Samplex Hub · Year 3','sxTitle');title.id='year3HubTitle';title.setAttribute('role','heading');title.setAttribute('aria-level','2');
 add(head,'div','YL3','sxBand').setAttribute('aria-hidden','true');
 const label=add(left,'label',null,'sxSwap');add(label,'span','Subject');const select=add(label,'select');select.setAttribute('aria-label','Year 3 subject');
 const all=add(select,'option','All Year 3 subjects');all.value='';
 for(const [id,name] of subjects){const o=add(select,'option',name);o.value=id;}
 const info=add(left,'p','Choose a subject or open the private Year 3 Samplex Hub.');info.setAttribute('role','status');
 const launch=add(left,'a','Open Year 3 Samplex','year3Button');
 const group=add(section,'div',null,'studySubjectGrid year3Grid');
 const page=add(section,'section',null,'year3Panel year3SubjectPage');page.hidden=true;page.id='year3SubjectPage';page.setAttribute('aria-labelledby','year3SubjectTitle');
 const back=add(page,'a','← All Year 3 subjects','year3Guide');back.href='#year3';
 const badge=add(page,'div',null,'year3SubjectBadge');
 const subjectTitle=add(page,'h4','');subjectTitle.id='year3SubjectTitle';subjectTitle.tabIndex=-1;
 const pageTips=add(page,'a','Subject study tips','year3Guide');
 const pageSamplex=add(page,'a','Subject Samplex','year3Button');
 const pageState=add(page,'p','');pageState.setAttribute('role','status');
 const roster=new Map(subjects.map(([id,name,sigil])=>[id,{name,sigil}]));
 function route(){
   const h=location.hash.slice(1);
   if(h==='year3')return {kind:'roster',id:''};
   if(h==='year3/samplex')return {kind:'samplex',id:''};
   const m=/^year3\/(subject|samplex)\/([a-z0-9-]+)$/.exec(h);
   return m&&roster.has(m[2])?{kind:m[1],id:m[2]}:{kind:'',id:''};
 }
 function go(kind,id){const next=kind==='roster'?'#year3':'#year3/'+kind+(id?'/'+id:'');if(location.hash!==next){try{history.pushState(null,'',next);}catch(_){location.hash=next;}}sync(true);}
 function sync(focus){
   const r=route(), record=roster.get(r.id), subject=r.kind==='subject', samplex=r.kind==='samplex';
   page.hidden=!subject;group.hidden=subject||samplex;hub.hidden=!samplex;
   hubButton.setAttribute('aria-expanded',String(samplex));
   select.value=r.id;
   tips3.href='/study-tips.html#'+(r.id?'y3-'+r.id:'year-3');
   if(subject&&record){
     subjectTitle.textContent=record.name;badge.replaceChildren();atlasMark(badge,r.id);pageTips.href='/study-tips.html#y3-'+r.id;
     pageSamplex.href='#year3/samplex/'+r.id;
     pageState.textContent='Open Subject Samplex for private practice and answer rationales.';
     if(focus)subjectTitle.focus({preventScroll:true});
   }
   if(samplex){
     const href=year3Launcher(r.id);launch.hidden=!href;
     if(href){launch.href=href;launch.referrerPolicy='no-referrer';}
     else launch.removeAttribute('href');
     info.textContent=href?'Sign in with your owner account to practice.':'Private Year 3 practice is not available from this page yet.';
     if(focus)select.focus({preventScroll:true});
   }
 }
 select.addEventListener('change',()=>go('samplex',select.value));
 hubButton.addEventListener('click',e=>{e.stopPropagation();go(route().kind==='samplex'?'roster':'samplex','');});
 const syncFromHistory=()=>{if(section.isConnected)sync(true);};window.addEventListener('hashchange',syncFromHistory);window.addEventListener('popstate',syncFromHistory);
 for(const [id,name,sigil] of subjects){
   const card=add(group,'a',null,'studySubjectCard year3Card');card.href='#year3/subject/'+id;card.dataset.year3Subject=id;card.dataset.sigil=sigil;card.setAttribute('aria-label','Open '+name);card.setAttribute('aria-controls','year3SubjectPage');
   const icon=add(card,'span',null,'subjectSigilWrap');icon.setAttribute('aria-hidden','true');add(icon,'span',null,'subjectSpark');add(icon,'span',sigil,'subjectSigil');atlasMark(icon,id);
   const meta=add(card,'span',null,'subjectMeta');add(meta,'span',name,'studySubjectCode');add(card,'span','↗','studySubjectArrow').setAttribute('aria-hidden','true');
   card.addEventListener('click',e=>{if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopPropagation();go('subject',id);});
 }
 const css=add(section,'style');css.textContent="#year3Samplex{--p:#ffffff;--p2:#f6f8fb;--ink:#111827;--mute:#44566c;--line:#d8e0e9;--line2:#9fb3d2;--blue:#2a6db0;--blue2:#34539b;--navy:#0f2f57;--soft:#eef4ff;--lbg:#e8efff;--lbd:#b9cdf0;--lfg:#2a4f8f;--okb:#8dd6ae;--okg:#f1fff7;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#eafaf0;--okrt:#1d6b40;--badb:#ef9eae;--badg:#fff3f5;--badl:#fee2e2;--badt:#991b1b;--badln:#e05566;--badrb:#fdeef1;--badrt:#9c3346;--nrb:#f4f6f9;--nrt:#52606d;--nrl:#c7cfd9;--chipb:#eaf6ef;--chipt:#2f6b4c;--chipl:#bcdfca;color:var(--ink);font:15px/1.5 Arial,Helvetica,sans-serif;display:block;margin:0 0 16px}\nbody.darkMode #year3Samplex{--p:#15143c;--p2:#191b20;--ink:#edefff;--mute:#b8bdc8;--line:#454367;--line2:#454367;--blue:#73a8ff;--blue2:#73a8ff;--navy:#0a092d;--soft:#1d1c4d;--lbg:rgba(77,141,255,.16);--lbd:rgba(77,141,255,.28);--lfg:#73a8ff;--okb:#68b7a2;--okg:#173b37;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#133224;--okrt:#baf0cf;--badb:#cc8396;--badg:#422437;--badl:#fee2e2;--badt:#991b1b;--badln:#ff6675;--badrb:#3a1d24;--badrt:#ffc7cd;--nrb:#191b20;--nrt:#b8bdc8;--nrl:#444851;--chipb:#15392a;--chipt:#aee8c5;--chipl:#376f54}\n#year3Samplex .sxHead{display:grid;grid-template-columns:minmax(0,1fr) auto;border:1px solid var(--line);background:var(--p);border-radius:6px;overflow:hidden}\n#year3Samplex .sxHL{padding:14px 16px}\n#year3Samplex .sxHL .sxTitle{margin:0;font:700 clamp(18px,2.6vw,23px)/1.2 Arial,Helvetica,sans-serif;color:var(--ink);letter-spacing:-.2px}\n#year3Samplex .sxHL p{margin:4px 0 0;color:var(--mute);font-size:12.5px}\n#year3Samplex .sxBand{background:linear-gradient(135deg,var(--navy),var(--blue2));color:#fff;font:900 clamp(20px,4vw,30px)/1 Arial,Helvetica,sans-serif;letter-spacing:.04em;display:grid;place-items:center;padding:0 20px;min-width:118px}\n@media(max-width:640px){#year3Samplex .sxHead{grid-template-columns:1fr}#year3Samplex .sxBand{order:-1;padding:9px;min-width:0}#year3Samplex .sxChips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}#year3Samplex .sxChip{flex:none;white-space:nowrap}#year3Samplex .sxLab{width:52px}}\n#year3Samplex .sxSwap{display:inline-flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mute)}\n#year3Samplex .sxSwap select{font:inherit;font-size:13px;text-transform:none;letter-spacing:0;padding:6px 10px;border-radius:4px;border:1px solid var(--line);background:var(--p2);color:var(--ink);max-width:260px}\n#year3{margin:0 0 1.4rem;scroll-margin-top:1rem}#year3 .year3Tools{display:flex;align-items:center;flex-wrap:wrap;gap:.6rem;margin:0 0 .7rem}#year3 .year3Button{border:1px solid #454367;background:#15143c;color:#edefff;border-radius:4px;padding:8px 13px;font:700 13px Arial,Helvetica,sans-serif;min-height:38px;cursor:pointer}#year3 .year3Panel[hidden]{display:none!important}#year3 .year3Card{width:100%;font:inherit;text-transform:none;letter-spacing:normal;text-align:left;cursor:pointer}#year3 button:focus-visible,#year3 select:focus-visible{outline:2px solid #91bfff;outline-offset:2px}";
 function atlasMark(parent,slug){const at=subjects.findIndex(s=>s[0]===slug);if(at<0)return;const layer=add(parent,'span',null,'year3AtlasArt');layer.setAttribute('aria-hidden','true');layer.style.backgroundPosition=((at%4)*100/3)+'% '+(Math.floor(at/4)*25)+'%';}
 const moreCSS=add(section,'style');moreCSS.textContent='#year3 .year3Grid[hidden],#year3 .year3SubjectPage[hidden]{display:none!important}#year3 .year3AtlasArt{position:absolute;inset:0;display:block;z-index:3;border-radius:inherit;background-image:url(/assets/year3-card-atlas.webp);background-size:400% 500%;background-repeat:no-repeat;pointer-events:none}#year3 .year3SubjectBadge{position:relative;width:clamp(80px,18vw,128px);aspect-ratio:1;border-radius:8px}#year3 .year3SubjectPage{color:inherit;border:1px solid #454367;padding:1rem;background:#15143c;border-radius:6px}#year3 .year3SubjectPage>*{margin:.45rem .65rem .45rem 0}#year3 .year3Guide,#year3 .year3Button[href],.bmsomYear2Guide>a{color:#a9c9ff;text-underline-offset:.22em}#year3 .year3Button[href]{display:inline-block;margin:0 .3rem .3rem 0}#year3 .year3Guide{padding:.4rem .2rem}#year3 .year3Tools button{width:auto}#year3 .year3Card[href]{text-decoration:none;color:inherit}#year3 .year3Card .studySubjectCode{overflow-wrap:normal;word-break:normal}';
 heading.before(section);heading.after(guide2);syncTips2();sync(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
