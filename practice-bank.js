(function(){
  'use strict';

  function usLocalPracticeValidate(doc, bank) {
    function fail() { throw new Error('Invalid practice bundle.'); }
    const obj = x => x && typeof x === 'object' && !Array.isArray(x);
    const str = (x,n) => typeof x === 'string' && !!x.trim() && x.length <= n && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(x);
    const int = n => Number.isSafeInteger(n) && n >= 1 && n <= 999;
    if (!obj(doc) || doc.version !== 1 || doc.bank !== bank || !['nbme-practice','mock-practice'].includes(bank) || !Array.isArray(doc.items) || !doc.items.length || doc.items.length > 5000) fail();
    const ids = new Set(), slots = new Set();
    return doc.items.map(x => {
      if (!obj(x) || !str(x.id,100) || !/^[\w.-]+$/.test(x.id) || ids.has(x.id) || !str(x.edition,100) ||
          !int(x.block) || !int(x.item) || !str(x.stem,15000) || !obj(x.choices) ||
          typeof x.key !== 'string' || !/^[A-J]$/.test(x.key) || (x.reference !== undefined && !str(x.reference,300)) ||
          (x.rationale !== undefined && (bank !== 'mock-practice' || !str(x.rationale,20000)))) fail();
      const letters=Object.keys(x.choices).sort();
      if (letters.length<2||letters.length>10||!letters.every((l,i)=>l===String.fromCharCode(65+i)&&str(x.choices[l],5000))||!letters.includes(x.key))fail();
      const slot = JSON.stringify([x.edition,x.block,x.item]);
      if (slots.has(slot)) fail();
      slots.add(slot); ids.add(x.id);
      return {id:x.id,edition:x.edition,block:x.block,item:x.item,stem:x.stem,choices:letters.map(l=>x.choices[l]),key:x.key,reference:x.reference||'',rationale:x.rationale||''};
    });
  }

  function usPracticeBundleDb(bank, op, doc) {
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('bmsom-practice-private-v1',1);
      req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('bundles'))req.result.createObjectStore('bundles');};
      req.onerror=()=>reject(req.error); req.onblocked=()=>reject(new Error('Storage blocked'));
      req.onsuccess=()=>{
        const connection=req.result;
        connection.onversionchange=()=>connection.close();
        try {
          const tx=connection.transaction('bundles',op==='get'?'readonly':'readwrite');
          const store=tx.objectStore('bundles');
          const work=op==='get'?store.get(bank):op==='put'?store.put(doc,bank):store.delete(bank);
          tx.oncomplete=()=>{connection.close();resolve(op==='get'?work.result:undefined);};
          tx.onerror=tx.onabort=()=>{connection.close();reject(tx.error||new Error('Storage unavailable'));};
        }catch(e){connection.close();reject(e);}
      };
    });
  }
  function usLocalPracticeMount(host, bank) {
    if (!host || host.dataset.localNbme) return;
    host.dataset.localNbme = '1';
    const add = (parent,tag,text) => {const el=document.createElement(tag); if(text!==undefined)el.textContent=text; parent.append(el);return el;};
    const btn = (parent,text,fn) => {const el=add(parent,'button',text);el.type='button';el.className='usBtn';el.addEventListener('click',fn);return el;};
    add(host,'h4',bank==='mock-practice'?'Private Mock quiz':'Private NBME / official USMLE sample quiz');
    add(host,'p',bank==='mock-practice'?'Only your locally selected mock edition is shown here.':'Numbered NBME self-assessments and official USMLE sample questions are distinct editions.');
    add(host,'p','Choose a local practice bundle. It is not uploaded. The file stays here. You can save it on this browser for next time or use it for this session only. On shared devices, leave Remember unchecked.');
    const input=add(add(host,'label','Practice bundle: '),'input');
    input.type='file'; input.accept='.json,application/json';
    const remember=add(add(host,'label','Remember the next imported bundle on this browser '),'input');
    remember.type='checkbox'; remember.checked=typeof indexedDB!=='undefined'; remember.disabled=!remember.checked;
    const removed=btn(host,'Remove from this browser',async()=>{
      const ticket=++live; input.value=''; removed.disabled=true;
      try{
        await usPracticeBundleDb(bank,'delete');
        if(ticket!==live)return;
        all=[]; view=[]; key=''; picks=Object.create(null); run.hidden=true;card.replaceChildren();
        status.textContent='No local bundle loaded.';
        localNote.textContent='Bundle removed from this browser. Practice progress is kept for reimporting the same bundle.';
        input.focus();
      }catch(_){if(ticket===live){removed.disabled=false;localNote.textContent='Could not remove the stored bundle. Browser storage did not confirm deletion.';}}
    });
    removed.disabled=true;
    const localNote=add(host,'p','Removing a saved bundle leaves its answer history for an exact reimport.');
    localNote.setAttribute('role','status');
    const status=add(host,'p','No local bundle loaded.'); status.setAttribute('role','status');
    const run=add(host,'div'); run.hidden=true;
    const select=add(add(run,'label','Edition: '),'select');
    const nav=add(run,'div'); nav.className='usBtns';
    const card=add(run,'div');
    let all=[], view=[], picks={}, at=0, key='', live=0, revealed=false;
    const assure=()=>view.length&&view[at];
    const persist=()=>{if(key)try{localStorage.setItem(key,JSON.stringify({picks,edition:select.value,id:assure()?.id||''}));}catch(_){}};
    const move=(n)=>{at=n;revealed=false;paint(true);persist();};
    const prev=btn(nav,'Previous',()=>{if(at>0)move(at-1);});
    const next=btn(nav,'Next',()=>{if(at<view.length-1)move(at+1);});
    const unseen=btn(nav,'Next unanswered',()=>{for(let i=1;i<=view.length;i++){const n=(at+i)%view.length;if(picks[view[n].id]===undefined){move(n);return;}}});
    const rebase=(id)=>{view=all.filter(x=>x.edition===select.value);at=Math.max(0,view.findIndex(x=>x.id===id));revealed=false;paint(false);};
    select.addEventListener('change',()=>{rebase();persist();});
    function paint(focus) {
      const q=assure(); card.replaceChildren(); if(!q)return;
      const answered=view.filter(x=>picks[x.id]!==undefined).length;
      const graded=view.filter(x=>picks[x.id]>=0).length;
      const correct=view.filter(x=>picks[x.id]===x.key.charCodeAt(0)-65).length;
      status.textContent=answered+' of '+view.length+' reviewed in this edition; '+correct+' of '+graded+' answered correctly.'+(!key?' Progress is session-only.':'');
      const title=add(card,'h5','Block '+q.block+', question '+q.item+' ('+(at+1)+' of '+view.length+')');title.tabIndex=-1;
      add(card,'p',q.stem).style.whiteSpace='pre-wrap';
      const options=add(card,'ol'); options.type='A';
      const prior=picks[q.id], shown=prior!==undefined||revealed;
      q.choices.forEach((v,i)=>{
        const li=add(options,'li');
        const c=btn(li,v,()=>{if(picks[q.id]!==undefined||revealed)return;picks[q.id]=i;persist(); paint(false);card.querySelector('[role=status]')?.focus();});
        c.disabled=shown;
        if(shown && i===q.key.charCodeAt(0)-65)add(li,'span',' Correct answer');
        if(prior===i)add(li,'span',' Your choice');
      });
      if(!shown)btn(card,'Show answer',()=>{revealed=true;picks[q.id]=-1;persist();paint(false);card.querySelector('[role=status]')?.focus();});
      if(shown) {
        const result=add(card,'p','Answer: '+q.key+(prior===-1?' (revealed, not scored).':'.'));result.setAttribute('role','status');result.tabIndex=-1;
        if(q.rationale)add(card,'p',q.rationale).style.whiteSpace='pre-wrap';
        if(q.reference)add(card,'p','Reference: '+q.reference);
      }
      prev.disabled=at===0; next.disabled=at>=view.length-1; unseen.disabled=answered>=view.length;
      if(focus)title.focus();
    }
    async function activate(items,ticket) {
      let savedKey='', saved=null;
      try{
        const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(items)));
        savedKey='bmsom.practice-local.'+bank+'.v1.'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
        saved=JSON.parse(localStorage.getItem(savedKey)||'null');
      }catch(_){savedKey='';}
      if(ticket!==live||!host.isConnected)return false;
      all=items; key=savedKey; picks=Object.create(null);
      all.forEach(q=>{const v=saved?.picks?.[q.id];if(Number.isSafeInteger(v)&&v>=-1&&v<q.choices.length)picks[q.id]=v;});
      select.replaceChildren();
      [...new Set(all.map(x=>x.edition))].forEach(x=>{const o=add(select,'option',x);o.value=x;});
      if([...select.options].some(o=>o.value===saved?.edition))select.value=saved.edition;
      run.hidden=false;rebase(saved?.id); return true;
    }
    async function rememberBundle(ticket,doc) {
      if(ticket!==live)return;
      if(remember.checked){
        try {await usPracticeBundleDb(bank,'put',doc);if(ticket===live){removed.disabled=false; localNote.textContent='Bundle remembered on this browser.';}}
        catch(_){if(ticket===live)localNote.textContent='Browser storage is unavailable. This bundle is session-only; any previously remembered bundle may still be present.';}
      } else if(!removed.disabled) {
        localNote.textContent='The selected bundle is session-only. Use Remove from this browser to delete any previously remembered bundle for this bank.';
      } else localNote.textContent='Bundle is session-only.';
    }
    input.addEventListener('change',async ()=>{
      const file=input.files?.[0]; if(!file)return;
      const ticket=++live;
      try{
        if(file.size>10*1024*1024)throw new Error('big');
        const doc=JSON.parse(await file.text());
        const items=usLocalPracticeValidate(doc,bank);
        if(await activate(items,ticket)) {
          const allowed={version:1,bank,items:items.map(q=>{
            const clean={id:q.id,edition:q.edition,block:q.block,item:q.item,stem:q.stem,
              choices:Object.fromEntries(q.choices.map((v,i)=>[String.fromCharCode(65+i),v])),key:q.key};
            if(q.reference)clean.reference=q.reference;
            if(q.rationale)clean.rationale=q.rationale;
            return clean;
          })};
          await rememberBundle(ticket,allowed);
        }
      }catch(_){if(ticket===live)status.textContent='This file could not be opened as a valid local practice bundle. Existing practice, if any, is unchanged.';}
      finally{if(ticket===live)input.value='';}
    });
    if (remember.checked) usPracticeBundleDb(bank,'get').then(async(doc)=>{
      if(!doc||live||!host.isConnected)return;
      const ticket=++live;
      try{if(await activate(usLocalPracticeValidate(doc,bank),ticket)){removed.disabled=false;localNote.textContent='Remembered bundle restored from this browser.';}}
      catch(_){if(ticket===live){removed.disabled=false;localNote.textContent='The remembered bundle could not be validated. Remove it or choose a new file.';}}
    }).catch(()=>{if(!live){remember.checked=false;remember.disabled=true;localNote.textContent='Browser storage unavailable. Bundles are session-only.';}});
  }

  function watch() {
    const targets=[['usNbmeQuizMount','nbme-practice'],['usMockQuizMount','mock-practice']];
    const mount=()=>targets.forEach(([id,bank])=>{
      const host=document.getElementById(id);
      if(host&&host.dataset.practiceBank===bank)usLocalPracticeMount(host,bank);
    });
    const observer=new MutationObserver(mount);
    observer.observe(document.body,{childList:true,subtree:true});
    mount();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});
  else watch();
})();

