/* Year 3 uses the same native Subject Lessons and Samplex Hub as Year 2.
   IDs match the Year 3 database. No private source IDs or data are shipped. */
(function () {
'use strict';
const subjects = [
 ['ophtha','OPHTHA','Ophthalmology','◉'],['surgery-subspecialties','SURG_SUBSPECIALTIES','Surgery Subspecialties','✚'],['rehab-med','REHAB_MED','Rehabilitation Medicine','↗'],
 ['prev-med-3','PREV_MED_3','Preventive Medicine 3','◈'],['ob-2','OB_2','Obstetrics 2','✦'],['med-nutrition','MED_NUTRITION','Medical Nutrition','◇'],
 ['med-ethics-3','MED_ETHICS_3','Medical Ethics 3','⚖'],['ent','ENT','ENT','◉'],['legal-med','LEGAL_MED','Legal Medicine','⚖'],
 ['radiology','RADIO','Radiology','◫'],['derma','DERMA','Dermatology','◌'],['gyne','GYNE','Gynecology','✦'],
 ['clin-epi-3','CLIN_EP_3','Clinical Epidemiology 3','▤'],['beh-med-2','BEH_MED_2','Behavioral Medicine 2','◈'],['clin-neuro','CLIN_NEURO','Clinical Neurology','✧'],
 ['surg-2','SURG_2','Surgery 2','✚'],['pedia-2','PEDIA_2','Pediatrics 2','☆'],['med-2','MED_2','Medicine 2','✚'],['imaty','IMATY','IMATY','◇']
].map(([slug,code,name,sigil],i)=>({slug,code,name,sigil,i}));
const bySlug=new Map(subjects.map(x=>[x.slug,x]));
const byCode=new Map(subjects.map(x=>[x.code,x]));
window.bmsomYear3Subjects=subjects.map(({slug,code,name})=>({slug,code,name}));
// The Year 3 Samplex Hub button reopens the last Year 3 subject used here.
// First visit: start on a subject whose bank already has questions (largest first),
// not Ophthalmology, which has none yet.
const LAST_KEY='bmsom-year3-samplex-last';
const STARTERS=['MED_NUTRITION','PEDIA_2','SURG_2','REHAB_MED','DERMA','MED_2','PREV_MED_3','OB_2'];
function savedCode(){try{const c=localStorage.getItem(LAST_KEY);return c&&byCode.has(c)?c:'';}catch(e){return '';}}
let active='', opening=false, patched=false, explicitExit=false, lastCode=savedCode()||STARTERS.find(c=>byCode.has(c))||subjects[0].code;
function route(){
  const m=/^#year3\/(subject|samplex)(?:\/([a-z0-9-]+))?$/.exec(location.hash);
  if(!m)return null;
  const item=m[2]?bySlug.get(m[2]):m[1]==='samplex'?byCode.get(lastCode):null;
  return item?{kind:m[1],item}:null;
}
function setHash(hash,replace){
  if(location.hash===hash)return;
  history[replace?'replaceState':'pushState'](history.state,'',location.pathname+location.search+hash);
}
function nativeReady(){
  return typeof window.openHomeSubject==='function' &&
    typeof window.selectTopicSubject==='function' && document.getElementById('topicListStep');
}
function setPageLink(item){
  const title=document.getElementById('topicListTitle');
  if(!title)return;
  title.textContent=item.name;
  let guide=document.getElementById('year3SubjectGuide');
  if(!guide){
    guide=document.createElement('a');guide.id='year3SubjectGuide';guide.className='year3Guide';guide.textContent='Study tips';
    title.insertAdjacentElement('afterend',guide);
  }
  guide.href='/study-tips.html#y3-'+item.slug;guide.hidden=false;
}
function patchNative(){
  if(patched||!nativeReady())return;
  patched=true;
  const oldName=window.subjectDisplayName_;
  if(typeof oldName==='function')window.subjectDisplayName_=function(code){
    const item=byCode.get(String(code).toUpperCase());return item?item.name:oldName.apply(this,arguments);
  };
  const oldHome=window.showStudyModeHub;
  if(typeof oldHome==='function')window.showStudyModeHub=function(){
    const res=oldHome.apply(this,arguments);
    if(active&&!opening){
      if(explicitExit||!route()){
        active='';if(route())setHash('#year3',true);
        const guide=document.getElementById('year3SubjectGuide');if(guide)guide.hidden=true;
      }else{
        // Account/bootstrap refreshes may repaint Home after a deep link opened.
        // Keep the route; only an explicit Home/Subjects navigation exits it.
        active='';setTimeout(mount,0);
      }
    }
    explicitExit=false;
    return res;
  };
  const oldOpen=window.openHomeSubject;
  window.openHomeSubject=function(code){
    const item=byCode.get(String(code).toUpperCase());
    if(item&&!opening)return go(item.code,'subject');
    if(!item){
      active='';if(route())setHash('',true);
      const guide=document.getElementById('year3SubjectGuide');if(guide)guide.hidden=true;
    }
    return oldOpen.apply(this,arguments);
  };
}
function focusPage(kind){
  requestAnimationFrame(()=>{
    const target=kind==='samplex'?document.getElementById('sxHub'):document.getElementById('topicListTitle');
    if(target&&target.offsetParent)target.scrollIntoView({block:'start'});
    else window.scrollTo(0,0);
  });
}
function show(item,kind,focus){
  if(!nativeReady())return;
  patchNative();
  if(active===item.code && window.currentTopicSubject===item.code && document.getElementById('topicListStep').offsetParent){
    if(focus)focusPage(kind);
    return;
  }
  opening=true;active=item.code;lastCode=item.code;try{localStorage.setItem(LAST_KEY,item.code);}catch(e){}
  try{
    window.openHomeSubject(item.code);
    setPageLink(item);
    // The native Samplex Hub is mounted above the lessons; both use this same code.
    if(focus)focusPage(kind);
  }finally{opening=false;}
}
function go(code,kind){
  const item=byCode.get(code);if(!item)return false;
  setHash('#year3/'+(kind==='samplex'?'samplex':'subject')+'/'+item.slug);
  show(item,kind,true);
  return true;
}
window.bmsomOpenYear3Subject=function(code){return go(code,'subject');};
function syncHistory(){
  const r=route();
  if(r){show(r.item,r.kind,true);return;}
  if(active&&typeof window.showStudyModeHub==='function'){
    window.showStudyModeHub();active='';
  }
  if(location.hash==='#year3')document.getElementById('year3')?.scrollIntoView({block:'start'});
}
function add(parent,tag,txt,cls){
  const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;parent.append(el);return el;
}
function mount(){
  const grid=document.getElementById('homeSubjectGrid');
  if(!grid||!grid.parentElement)return;
  patchNative();
  // When the backend registry adds Year 3, keep its cards out of the Year 2 roster.
  grid.querySelectorAll('.studySubjectCard[data-subject]').forEach(card=>{if(byCode.has(String(card.dataset.subject||'').toUpperCase()))card.remove();});
  const heading=Array.from(grid.parentElement.children).find(e=>e.tagName==='H3'&&/year\s*2/i.test(e.textContent));
  if(!heading)return;
  if(!document.getElementById('year3')){
    const section=document.createElement('section');section.id='year3';section.setAttribute('aria-labelledby','year3-heading');
    const h=add(section,'h3','YEAR 3');h.id='year3-heading';
    const top=add(section,'div',null,'year3Tools');
    const hub=add(top,'button','Year 3 Samplex Hub','year3Button');hub.type='button';
    hub.addEventListener('click',()=>go(lastCode,'samplex'));
    const tips=add(top,'a','Year 3 study tips','year3Guide');tips.href='/study-tips.html#year-3';
    const clerkship=add(top,'a','Clerkship & Revalida','year3Guide');clerkship.href='/study-tips.html#clerkship';
    const group=add(section,'div',null,'studySubjectGrid year3Grid');
    for(const item of subjects){
      const card=add(group,'a',null,'studySubjectCard year3Card');card.href='#year3/subject/'+item.slug;
      card.dataset.year3Subject=item.slug;card.dataset.sigil=item.sigil;card.setAttribute('aria-label','Open '+item.name);
      const icon=add(card,'span',null,'subjectSigilWrap');icon.setAttribute('aria-hidden','true');
      add(icon,'span',null,'subjectSpark');add(icon,'span',item.sigil,'subjectSigil');
      const layer=add(icon,'span',null,'year3AtlasArt');layer.style.backgroundPosition=((item.i%4)*100/3)+'% '+(Math.floor(item.i/4)*25)+'%';
      const meta=add(card,'span',null,'subjectMeta');add(meta,'span',item.name,'studySubjectCode');add(card,'span','↗','studySubjectArrow').setAttribute('aria-hidden','true');
      card.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();go(item.code,'subject');});
    }
    add(section,'style').textContent=`#year3{margin:0 0 1.4rem;scroll-margin-top:1rem}#year3 .year3Tools{display:flex;align-items:center;flex-wrap:wrap;gap:.6rem;margin:0 0 .7rem}#year3 .year3Button{width:auto;border:1px solid #454367;background:#15143c;color:#edefff;border-radius:4px;padding:8px 13px;font:700 13px Arial,Helvetica,sans-serif;min-height:38px;cursor:pointer}#year3 .year3Card{width:100%;font:inherit;text-transform:none;letter-spacing:normal;text-align:left;cursor:pointer;text-decoration:none;color:inherit}#year3 .year3Card .studySubjectCode{overflow-wrap:normal;word-break:normal}#year3 .year3AtlasArt{position:absolute;inset:0;display:block;z-index:3;border-radius:inherit;background-image:url(/assets/year3-card-atlas.webp);background-size:400% 500%;background-repeat:no-repeat;pointer-events:none}.year3Guide,.bmsomYear2Guide>a{color:inherit;text-underline-offset:.22em;text-decoration:underline;padding:.4rem .2rem}#year3SubjectGuide[hidden]{display:none!important}#year3 a:focus-visible,#year3 button:focus-visible{outline:2px solid #91bfff;outline-offset:2px}`;
    heading.before(section);
    if(!grid.parentElement.querySelector('.bmsomYear2Guide')){
      const guide=document.createElement('p');guide.className='bmsomYear2Guide';add(guide,'a','Year 2 study tips').href='/study-tips.html#year-2';heading.after(guide);
    }
  }
  // First-load deep links are opened only after the real home is available.
  if(!active&&route()&&grid.offsetParent&&nativeReady())syncHistory();
}
document.addEventListener('click',e=>{
  const button=e.target.closest&&e.target.closest('#subjectTopicsPanel button[onclick]');
  if(active&&button&&/\b(showStudyModeHub|renderTopicSubjects)\s*\(/.test(button.getAttribute('onclick')||'')){explicitExit=true;setTimeout(()=>{explicitExit=false;},0);}
},true);
window.addEventListener('hashchange',syncHistory);
window.addEventListener('popstate',syncHistory);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
setInterval(mount,800);
})();
