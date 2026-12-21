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
 const h=add(section,'h3','✦ YEAR 3');h.id='year3-heading';
 const top=add(section,'div',null,'year3Tools');const hubButton=add(top,'button','Year 3 Samplex Hub','year3Button');hubButton.type='button';
 hubButton.setAttribute('aria-controls','year3Samplex');hubButton.setAttribute('aria-expanded','false');
 const hub=add(section,'section',null,'year3Panel');hub.id='year3Samplex';hub.hidden=true;hub.setAttribute('aria-labelledby','year3HubTitle');
 const title=add(hub,'h4','Samplex Hub · Year 3');title.id='year3HubTitle';
 const label=add(hub,'label','Subject ');const select=add(label,'select');select.setAttribute('aria-label','Year 3 subject');
 const all=add(select,'option','All Year 3 subjects');all.value='';
 for(const [id,name] of subjects){const o=add(select,'option',name);o.value=id;}
 const info=add(hub,'p','Year 3 questions are stored separately. The quiz connection isn’t live yet.');info.setAttribute('role','status');
 const group=add(section,'div',null,'year3Grid');
 function open(id,moveFocus){if(id!==undefined)select.value=id;hub.hidden=false;hubButton.setAttribute('aria-expanded','true');if(moveFocus){select.focus({preventScroll:true});hub.scrollIntoView({block:'nearest'});}}
 hubButton.addEventListener('click',()=>{if(hub.hidden)open(undefined,true);else{hub.hidden=true;hubButton.setAttribute('aria-expanded','false');}});
 for(const [id,name,sigil] of subjects){
   const card=add(group,'button',null,'year3Card');card.type='button';card.setAttribute('aria-controls','year3Samplex');
   add(card,'span',sigil,'year3Sigil').setAttribute('aria-hidden','true');add(card,'span',name,'year3Name');add(card,'span','↗','year3Arrow').setAttribute('aria-hidden','true');
   card.addEventListener('click',()=>open(id,true));
 }
 const css=add(section,'style');css.textContent='#year3{margin:0 0 1.4rem;scroll-margin-top:1rem}#year3 .year3Tools{margin:0 0 .7rem}#year3 .year3Button,#year3 .year3Card{cursor:pointer;border:1px solid #524832;border-radius:9px;background:#161d25;color:#f2e3bc;font:inherit}#year3 button:focus-visible,#year3 select:focus-visible{outline:2px solid #91bfff;outline-offset:2px}#year3 .year3Button{padding:.65rem 1rem}#year3 .year3Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr));gap:.7rem}#year3 .year3Card{display:flex;align-items:center;text-align:left;gap:.55rem;min-height:3.6rem;padding:.6rem .7rem}#year3 .year3Card:hover,#year3 .year3Button:hover{background:#222d3a}#year3 .year3Name{flex:1;overflow-wrap:anywhere}#year3 .year3Sigil,#year3 .year3Arrow{color:#c6a768}#year3 .year3Panel{border:1px solid #524832;border-radius:9px;padding:.75rem 1rem;margin-bottom:.9rem;background:#161d25;color:#f2e3bc}#year3 .year3Panel[hidden]{display:none!important}#year3 h4{margin:.15rem 0 .65rem;color:inherit}#year3 select{max-width:100%;font:inherit}#year3 p{margin:.7rem 0 .2rem;font-size:.9rem}';
 heading.before(section);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
