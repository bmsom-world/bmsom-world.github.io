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
 const info=add(left,'p','Year 3 questions are stored separately. The quiz connection isn’t live yet.');info.setAttribute('role','status');
 const group=add(section,'div',null,'studySubjectGrid year3Grid');
 function syncTips3(){tips3.href='/study-tips.html#'+(select.value?'y3-'+select.value:'year-3');}
 select.addEventListener('change',syncTips3);
 function open(id,moveFocus){if(id!==undefined)select.value=id;syncTips3();hub.hidden=false;hubButton.setAttribute('aria-expanded','true');if(moveFocus){select.focus({preventScroll:true});hub.scrollIntoView({block:'nearest'});}}
 hubButton.addEventListener('click',e=>{e.stopPropagation();if(hub.hidden)open(undefined,true);else{hub.hidden=true;hubButton.setAttribute('aria-expanded','false');}});
 for(const [id,name,sigil] of subjects){
   const card=add(group,'button',null,'studySubjectCard year3Card');card.type='button';card.dataset.year3Subject=id;card.dataset.sigil=sigil;card.setAttribute('aria-label','Open '+name);card.setAttribute('aria-controls','year3Samplex');
   const icon=add(card,'span',null,'subjectSigilWrap');icon.setAttribute('aria-hidden','true');add(icon,'span',null,'subjectSpark');add(icon,'span',sigil,'subjectSigil');
   const meta=add(card,'span',null,'subjectMeta');add(meta,'span',name,'studySubjectCode');add(card,'span','↗','studySubjectArrow').setAttribute('aria-hidden','true');
   card.addEventListener('click',e=>{e.stopPropagation();open(id,true);});
 }
 const css=add(section,'style');css.textContent="#year3Samplex{--p:#ffffff;--p2:#f6f8fb;--ink:#111827;--mute:#44566c;--line:#d8e0e9;--line2:#9fb3d2;--blue:#2a6db0;--blue2:#34539b;--navy:#0f2f57;--soft:#eef4ff;--lbg:#e8efff;--lbd:#b9cdf0;--lfg:#2a4f8f;--okb:#8dd6ae;--okg:#f1fff7;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#eafaf0;--okrt:#1d6b40;--badb:#ef9eae;--badg:#fff3f5;--badl:#fee2e2;--badt:#991b1b;--badln:#e05566;--badrb:#fdeef1;--badrt:#9c3346;--nrb:#f4f6f9;--nrt:#52606d;--nrl:#c7cfd9;--chipb:#eaf6ef;--chipt:#2f6b4c;--chipl:#bcdfca;color:var(--ink);font:15px/1.5 Arial,Helvetica,sans-serif;display:block;margin:0 0 16px}\nbody.darkMode #year3Samplex{--p:#15143c;--p2:#191b20;--ink:#edefff;--mute:#b8bdc8;--line:#454367;--line2:#454367;--blue:#73a8ff;--blue2:#73a8ff;--navy:#0a092d;--soft:#1d1c4d;--lbg:rgba(77,141,255,.16);--lbd:rgba(77,141,255,.28);--lfg:#73a8ff;--okb:#68b7a2;--okg:#173b37;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#133224;--okrt:#baf0cf;--badb:#cc8396;--badg:#422437;--badl:#fee2e2;--badt:#991b1b;--badln:#ff6675;--badrb:#3a1d24;--badrt:#ffc7cd;--nrb:#191b20;--nrt:#b8bdc8;--nrl:#444851;--chipb:#15392a;--chipt:#aee8c5;--chipl:#376f54}\n#year3Samplex .sxHead{display:grid;grid-template-columns:minmax(0,1fr) auto;border:1px solid var(--line);background:var(--p);border-radius:6px;overflow:hidden}\n#year3Samplex .sxHL{padding:14px 16px}\n#year3Samplex .sxHL .sxTitle{margin:0;font:700 clamp(18px,2.6vw,23px)/1.2 Arial,Helvetica,sans-serif;color:var(--ink);letter-spacing:-.2px}\n#year3Samplex .sxHL p{margin:4px 0 0;color:var(--mute);font-size:12.5px}\n#year3Samplex .sxBand{background:linear-gradient(135deg,var(--navy),var(--blue2));color:#fff;font:900 clamp(20px,4vw,30px)/1 Arial,Helvetica,sans-serif;letter-spacing:.04em;display:grid;place-items:center;padding:0 20px;min-width:118px}\n@media(max-width:640px){#year3Samplex .sxHead{grid-template-columns:1fr}#year3Samplex .sxBand{order:-1;padding:9px;min-width:0}#year3Samplex .sxChips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}#year3Samplex .sxChip{flex:none;white-space:nowrap}#year3Samplex .sxLab{width:52px}}\n#year3Samplex .sxSwap{display:inline-flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mute)}\n#year3Samplex .sxSwap select{font:inherit;font-size:13px;text-transform:none;letter-spacing:0;padding:6px 10px;border-radius:4px;border:1px solid var(--line);background:var(--p2);color:var(--ink);max-width:260px}\n#year3{margin:0 0 1.4rem;scroll-margin-top:1rem}#year3 .year3Tools{display:flex;align-items:center;flex-wrap:wrap;gap:.6rem;margin:0 0 .7rem}#year3 .year3Button{border:1px solid #454367;background:#15143c;color:#edefff;border-radius:4px;padding:8px 13px;font:700 13px Arial,Helvetica,sans-serif;min-height:38px;cursor:pointer}#year3 .year3Panel[hidden]{display:none!important}#year3 .year3Card{width:100%;font:inherit;text-transform:none;letter-spacing:normal;text-align:left;cursor:pointer}#year3 button:focus-visible,#year3 select:focus-visible{outline:2px solid #91bfff;outline-offset:2px}";
 const artMap={'ophtha':'MED','surgery-subspecialties':'SURG','rehab-med':'NEURO','prev-med-3':'PREVMED','ob-2':'OB','med-nutrition':'MED','med-ethics-3':'ETH','ent':'MED','legal-med':'ETH','radiology':'CP','derma':'PATHO','gyne':'OB','clin-epi-3':'CLIN EPI','beh-med-2':'BEHMED','clin-neuro':'NEURO','surg-2':'SURG','pedia-2':'PEDIA','med-2':'MED','imaty':'CP'};
 function theme(){const images=Object.create(null);for(const c of grid.querySelectorAll('.studySubjectCard[data-subject]')){const v=c.style.getPropertyValue('--subject-art');if(v)images[c.dataset.subject]=v;}
 for(const c of group.children){const v=images[artMap[c.dataset.year3Subject]]||images.CP||Object.values(images)[0];if(v)c.style.setProperty('--subject-art',v);}return Object.keys(images).length;}
 if(!theme()&&typeof MutationObserver==='function'){const obs=new MutationObserver(()=>{if(theme())obs.disconnect();});obs.observe(grid,{childList:true,subtree:true});setTimeout(()=>obs.disconnect(),5000);}
 const guide2=document.createElement('p');guide2.className='bmsomYear2Guide';
 const tips2=add(guide2,'a','Year 2 study tips');tips2.href='/study-tips.html#year-2';
 const match2=[[/clinical pathology/i,'clin-path'],[/clinical epidemiology/i,'epi'],[/medical ethics/i,'ethics'],[/anesthesiology/i,'anes'],[/behavioral/i,'behmed'],[/microbiology/i,'micro'],[/parasitology/i,'parasito'],[/conference|mpprc/i,'mpprc'],[/pharmac/i,'pharma'],[/neuroscience/i,'neuro'],[/obstetrics/i,'ob'],[/pediatrics/i,'pedia'],[/preventive/i,'prevmed'],[/surgery/i,'surgery'],[/pathology/i,'pathology'],[/medicine/i,'medicine']];
 function syncTips2(){const s=document.getElementById('sxSubj');const name=s&&s.selectedOptions&&s.selectedOptions[0]&&s.selectedOptions[0].textContent;const found=name&&match2.find(x=>x[0].test(name));tips2.href='/study-tips.html#'+(found?'y2-'+found[1]:'year-2');tips2.textContent=found?'Study tips · '+name:'Year 2 study tips';} 
 heading.parentElement.addEventListener('change',e=>{if(e.target.id==='sxSubj')syncTips2();});
 heading.before(section);heading.after(guide2);syncTips2();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
