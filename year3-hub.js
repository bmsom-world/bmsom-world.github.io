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
 const info=add(left,'p','Choose a subject to open its lessons and Samplex area.');info.setAttribute('role','status');
 const group=add(section,'div',null,'studySubjectGrid year3Grid');
 const nativeTemplate=document.getElementById('topicListStep');
 const nativeTitle=document.getElementById('topicListTitle');
 const nativePanel=nativeTemplate&&nativeTemplate.closest('.studyModePanel');
 const panelClasses=nativePanel?Array.from(nativePanel.classList).filter(x=>x!=='hidden').join(' '):'studyModePanel';
 const page=add(section,'section',null,panelClasses+' year3SubjectPage');
 page.hidden=true;page.id='year3SubjectPage';page.setAttribute('aria-labelledby','year3SubjectTitle');
 const outerHead=add(page,'header',null,'studyPanelHeader year3OuterHead');
 add(outerHead,'h2','Subject Lessons',(nativeTitle&&nativeTitle.className)||'studyPanelTitle');
 const home=add(outerHead,'a','← Home','studyBtn year3PageLink');home.href='/';
 const panelHead=add(page,'header',null,'studyPanelHeader year3SubjectHead');
 const panelNav=add(panelHead,'nav',null,'year3PanelActions');panelNav.setAttribute('aria-label','Subject navigation');
 const back=add(panelNav,'a','← Subjects','studyBtn year3PageLink');back.href='#year3';
 const badge=add(panelHead,'div',null,'year3SubjectBadge');
 const subjectTitle=add(panelHead,'h2','',(nativeTitle&&nativeTitle.className)||'studyPanelTitle');subjectTitle.id='year3SubjectTitle';subjectTitle.tabIndex=-1;
 const pageTips=add(panelNav,'a','Study tips','year3Guide');
 const pageSamplex=add(panelNav,'a','Samplex Hub','year3Button');
 const samplexSlot=add(page,'section',null,'year3NativeSamplexSlot');samplexSlot.id='year3SubjectSamplex';samplexSlot.tabIndex=-1;samplexSlot.setAttribute('aria-label','Subject Samplex');
 const subjectQuizHead=add(samplexSlot,'header',null,'year3QuizHeader');
 const subjectQuizTitle=add(subjectQuizHead,'h3','Samplex Hub');
 add(subjectQuizHead,'span','YL3','year3QuizBand').setAttribute('aria-hidden','true');
 const nativeMount=add(samplexSlot,'div');nativeMount.id='year3NativeSamplexMount';
 const nativeStatus=add(samplexSlot,'p','No publicly cleared questions are available for this subject yet.');nativeStatus.setAttribute('role','status');
 const lessons=add(page,'section',null,'lessonList year3LessonList');lessons.id='year3SubjectLessons';lessons.setAttribute('aria-labelledby','year3LessonsTitle');
 const lessonsTitle=add(lessons,'h3','Lesson materials');lessonsTitle.id='year3LessonsTitle';
 const lessonGuide=add(lessons,'a','Open the subject study guide','year3Guide');
 const pageState=add(lessons,'p','No verified public lesson materials have been added for this subject.');pageState.setAttribute('role','status');
 const allSamplexSlot=add(hub,'div',null,'year3NativeSamplexSlot');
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
   const r=route(), record=roster.get(r.id), subject=!!record, samplex=r.kind==='samplex'&&!record;
   page.hidden=!subject;group.hidden=subject||samplex;hub.hidden=!samplex;
   section.classList.toggle('year3DetailMode',subject);
   grid.parentElement.classList.toggle('year3DedicatedHome',subject);
   const native=window.bmsomNativeYear3Samplex;
   if(!subject&&!samplex)native?.close(nativeMount);
   if(subject||samplex){
     const host=subject?samplexSlot:allSamplexSlot;
     if(nativeMount.parentElement!==host)host.prepend(nativeMount);
     const accepted=native?.open(nativeMount,r.id,subjects,id=>go('samplex',id),()=>go(r.id?'subject':'roster',r.id));
     nativeStatus.hidden=!!accepted;
     subjectQuizHead.hidden=!!accepted;
     head.hidden=!!accepted&&samplex;
   }else head.hidden=false;
   hubButton.setAttribute('aria-expanded',String(samplex));
   select.value=r.id;
   tips3.href='/study-tips.html#'+(r.id?'y3-'+r.id:'year-3');
   if(subject&&record){
     subjectTitle.textContent=record.name;subjectQuizTitle.textContent='Samplex Hub · '+record.name;badge.replaceChildren();atlasMark(badge,r.id);pageTips.href='/study-tips.html#y3-'+r.id;lessonGuide.href=pageTips.href;
     pageSamplex.href='#year3SubjectSamplex';
     pageState.textContent='The study guide is available. Lesson files have not been added to this subject page yet.';
     if(focus){subjectTitle.focus({preventScroll:true});page.scrollIntoView({block:'start'});}
   }
   if(samplex){
     if(focus)select.focus({preventScroll:true});
   }
 }
 select.addEventListener('change',()=>go(select.value?'subject':'samplex',select.value));
 hubButton.addEventListener('click',e=>{e.stopPropagation();go(route().kind==='samplex'?'roster':'samplex','');});
 const syncFromHistory=()=>{if(section.isConnected)sync(true);};window.addEventListener('hashchange',syncFromHistory);window.addEventListener('popstate',syncFromHistory);
 back.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();go('roster','');});
 pageSamplex.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const r=route();if(!r.id)return;e.preventDefault();samplexSlot.focus({preventScroll:true});samplexSlot.scrollIntoView({block:'start'});});
 for(const [id,name,sigil] of subjects){
   const card=add(group,'a',null,'studySubjectCard year3Card');card.href='#year3/subject/'+id;card.dataset.year3Subject=id;card.dataset.sigil=sigil;card.setAttribute('aria-label','Open '+name);card.setAttribute('aria-controls','year3SubjectPage');
   const icon=add(card,'span',null,'subjectSigilWrap');icon.setAttribute('aria-hidden','true');add(icon,'span',null,'subjectSpark');add(icon,'span',sigil,'subjectSigil');atlasMark(icon,id);
   const meta=add(card,'span',null,'subjectMeta');add(meta,'span',name,'studySubjectCode');add(card,'span','↗','studySubjectArrow').setAttribute('aria-hidden','true');
   card.addEventListener('click',e=>{if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopPropagation();go('subject',id);});
 }
 const css=add(section,'style');css.textContent="#year3Samplex{--p:#ffffff;--p2:#f6f8fb;--ink:#111827;--mute:#44566c;--line:#d8e0e9;--line2:#9fb3d2;--blue:#2a6db0;--blue2:#34539b;--navy:#0f2f57;--soft:#eef4ff;--lbg:#e8efff;--lbd:#b9cdf0;--lfg:#2a4f8f;--okb:#8dd6ae;--okg:#f1fff7;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#eafaf0;--okrt:#1d6b40;--badb:#ef9eae;--badg:#fff3f5;--badl:#fee2e2;--badt:#991b1b;--badln:#e05566;--badrb:#fdeef1;--badrt:#9c3346;--nrb:#f4f6f9;--nrt:#52606d;--nrl:#c7cfd9;--chipb:#eaf6ef;--chipt:#2f6b4c;--chipl:#bcdfca;color:var(--ink);font:15px/1.5 Arial,Helvetica,sans-serif;display:block;margin:0 0 16px}\nbody.darkMode #year3Samplex{--p:#15143c;--p2:#191b20;--ink:#edefff;--mute:#b8bdc8;--line:#454367;--line2:#454367;--blue:#73a8ff;--blue2:#73a8ff;--navy:#0a092d;--soft:#1d1c4d;--lbg:rgba(77,141,255,.16);--lbd:rgba(77,141,255,.28);--lfg:#73a8ff;--okb:#68b7a2;--okg:#173b37;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#133224;--okrt:#baf0cf;--badb:#cc8396;--badg:#422437;--badl:#fee2e2;--badt:#991b1b;--badln:#ff6675;--badrb:#3a1d24;--badrt:#ffc7cd;--nrb:#191b20;--nrt:#b8bdc8;--nrl:#444851;--chipb:#15392a;--chipt:#aee8c5;--chipl:#376f54}\n#year3Samplex .sxHead{display:grid;grid-template-columns:minmax(0,1fr) auto;border:1px solid var(--line);background:var(--p);border-radius:6px;overflow:hidden}\n#year3Samplex .sxHL{padding:14px 16px}\n#year3Samplex .sxHL .sxTitle{margin:0;font:700 clamp(18px,2.6vw,23px)/1.2 Arial,Helvetica,sans-serif;color:var(--ink);letter-spacing:-.2px}\n#year3Samplex .sxHL p{margin:4px 0 0;color:var(--mute);font-size:12.5px}\n#year3Samplex .sxBand{background:linear-gradient(135deg,var(--navy),var(--blue2));color:#fff;font:900 clamp(20px,4vw,30px)/1 Arial,Helvetica,sans-serif;letter-spacing:.04em;display:grid;place-items:center;padding:0 20px;min-width:118px}\n@media(max-width:640px){#year3Samplex .sxHead{grid-template-columns:1fr}#year3Samplex .sxBand{order:-1;padding:9px;min-width:0}#year3Samplex .sxChips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}#year3Samplex .sxChip{flex:none;white-space:nowrap}#year3Samplex .sxLab{width:52px}}\n#year3Samplex .sxSwap{display:inline-flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mute)}\n#year3Samplex .sxSwap select{font:inherit;font-size:13px;text-transform:none;letter-spacing:0;padding:6px 10px;border-radius:4px;border:1px solid var(--line);background:var(--p2);color:var(--ink);max-width:260px}\n#year3{margin:0 0 1.4rem;scroll-margin-top:1rem}#year3 .year3Tools{display:flex;align-items:center;flex-wrap:wrap;gap:.6rem;margin:0 0 .7rem}#year3 .year3Button{border:1px solid #454367;background:#15143c;color:#edefff;border-radius:4px;padding:8px 13px;font:700 13px Arial,Helvetica,sans-serif;min-height:38px;cursor:pointer}#year3 .year3Panel[hidden]{display:none!important}#year3 .year3Card{width:100%;font:inherit;text-transform:none;letter-spacing:normal;text-align:left;cursor:pointer}#year3 button:focus-visible,#year3 select:focus-visible{outline:2px solid #91bfff;outline-offset:2px}";
 function atlasMark(parent,slug){const at=subjects.findIndex(s=>s[0]===slug);if(at<0)return;const layer=add(parent,'span',null,'year3AtlasArt');layer.setAttribute('aria-hidden','true');layer.style.backgroundPosition=((at%4)*100/3)+'% '+(Math.floor(at/4)*25)+'%';}
 const routeCSS=add(section,'style');routeCSS.textContent='.homeSubjects.year3DedicatedHome>:not(#year3){display:none!important}#year3.year3DetailMode>h3,#year3.year3DetailMode>.year3Tools{display:none!important}#year3SubjectPage[hidden],#year3Samplex .sxHead[hidden]{display:none!important}#year3SubjectPage:not([hidden]){display:block}#year3SubjectPage .year3PanelActions{display:flex;flex-wrap:wrap;gap:.6rem}#year3SubjectPage .year3LessonList{margin-top:1rem}#year3SubjectPage .year3SubjectBadge{position:relative}';
 const detailCSS=add(section,'style');detailCSS.textContent=`#year3SubjectPage .year3OuterHead,#year3SubjectPage .year3SubjectHead{display:flex;align-items:center;gap:1rem;justify-content:space-between;flex-wrap:wrap}#year3SubjectPage .year3SubjectHead{justify-content:flex-start;margin-top:.8rem}#year3SubjectPage .year3PanelActions{margin-left:auto}#year3SubjectPage .year3OuterHead h2,#year3SubjectPage .year3SubjectHead h2{margin:0}#year3SubjectPage .year3SubjectBadge{width:clamp(62px,12vw,88px);flex:none}#year3SubjectPage .year3PageLink{display:inline-flex;align-items:center;padding:.55rem .8rem;border:1px solid var(--line,#454367);border-radius:5px;text-decoration:none}#year3SubjectSamplex{margin-top:1.3rem;scroll-margin-top:1rem}#year3SubjectSamplex .year3QuizHeader:not([hidden]){display:flex;align-items:stretch;justify-content:space-between;background:#15143c;border:1px solid #454367;color:#edefff;border-radius:6px;overflow:hidden}#year3SubjectSamplex .year3QuizHeader h3{font:700 clamp(18px,2.6vw,23px)/1.2 Arial,Helvetica,sans-serif;color:inherit;letter-spacing:0;margin:0;padding:16px}#year3SubjectSamplex .year3QuizBand{display:grid;place-items:center;font:900 clamp(18px,3.2vw,28px)/1 Arial,Helvetica,sans-serif;min-width:80px;background:linear-gradient(135deg,#0a092d,#73a8ff);padding:0 16px}@media(max-width:640px){#year3SubjectPage .year3PanelActions{margin-left:0}}`;
 const moreCSS=add(section,'style');moreCSS.textContent='#year3 .year3Grid[hidden],#year3 .year3SubjectPage[hidden]{display:none!important}#year3 .year3AtlasArt{position:absolute;inset:0;display:block;z-index:3;border-radius:inherit;background-image:url(/assets/year3-card-atlas.webp);background-size:400% 500%;background-repeat:no-repeat;pointer-events:none}#year3 .year3SubjectBadge{position:relative;width:clamp(80px,18vw,128px);aspect-ratio:1;border-radius:8px}#year3 .year3SubjectPage{color:inherit;scroll-margin-top:1rem}#year3 .year3SubjectPage>*{margin:.45rem .65rem .45rem 0}#year3 .year3Guide,#year3 .year3Button[href],.bmsomYear2Guide>a{color:#a9c9ff;text-underline-offset:.22em}#year3 .year3Button[href]{display:inline-block;margin:0 .3rem .3rem 0}#year3 .year3Guide{padding:.4rem .2rem}#year3 .year3Tools button{width:auto}#year3 .year3Card[href]{text-decoration:none;color:inherit}#year3 .year3Card .studySubjectCode{overflow-wrap:normal;word-break:normal}';
 const guide2=document.createElement('p');guide2.className='bmsomYear2Guide';const year2Tips=add(guide2,'a','Year 2 study tips');year2Tips.href='/study-tips.html#year-2';heading.before(section);heading.after(guide2);sync(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
