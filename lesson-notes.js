/* BMSOM World \u2014 Lecture notes (full trans) for lesson pages.
   - Lesson page: tabs (Lecture notes \u00b7 Practice \u00b7 Video & more); the notes render inline.
   - Full page view at #notes/<slug>/<unit> (used by Samplex Hub ratio links; Back returns to the quiz).
   - Samplex Hub: each ratio / explanation gets a link to the part of the notes that covers it.
   Notes data: /lesson-notes/<SUBJECT>/index.json and <slug>.json, figures in img/<slug>/. */
(function () {
  'use strict';
  if (window.__bmsomLessonNotes) return;
  window.__bmsomLessonNotes = true;
  var VER = '77';
  var BASE = '/lesson-notes/';
  var IDX = {}, LES = {}, SRCH = {};
  /* Katzung 16e chapters for each lesson (Drive file ids) */
  var BOOK = {"pk":[[3,"Pharmacokinetics Pharmacodynamics Rational Dosing the Time Course of Dru","1D3Lfto95-mDOPicdzZkhC_t2L7lFag6W"],[4,"Drug Biotransformation","1_CpHLO3-cTFv4yNKQzf6a9YiQtogu29f"],[5,"Pharmacogenomics","1yJ7wKtJN4jxgFVpX8ZChnoAW1Vw_0get"]],"pd":[[2,"Drug Receptors Pharmacodynamics","1VpRH0ZcCCkyeMU7RV6HwER2qoxvs2IEl"]],"ans":[[6,"Introduction to Autonomic Pharmacology","1SgxF9ntR9bMewaESvs7BB7gaOdIkQTFg"],[7,"Cholinoceptor Activating Cholinesterase Inhibiting Drugs","15Tx5JOsWLuDhmDfmuhMQiSPB8tdsC4u3"],[8,"Cholinoceptor Blocking Drugs","1Bj-dpYLCSSPGJK8ODiHAaNSFWPHVoNrv"],[9,"Adrenoceptor Agonists Sympathomimetic Drugs","15CTH6Qd-0wu0cXjk1fqws-U7djezYAMC"],[10,"Adrenoceptor Antagonist Drugs","1j6bltCTBNkUfhM_VreK8E1wFzFeE0FqQ"]],"aut":[[16,"Histamine Serotonin Anti Obesity Drugs the Ergot Alkaloids","1dtWR79cTQGG0DBvzc79GcNLof_sw8ypF"],[17,"Vasoactive Peptides","1USVuhwBiK1Ld9u_H-u8zWtvtydiL5DfY"],[18,"The Eicosanoids Prostaglandins Thromboxanes Leukotrienes Related Compoun","1f0wJ6sVEKS4_YBw7i2FkcVlk3GkfEUCx"]],"rx":[[66,"Rational Prescribing Prescription Writing","1mGLnJihQAHmB3y0YyMsc8u4teT_gfkrA"]],"nsaid":[[36,"Nonsteroidal Anti Inflammatory Drugs Disease Modifying Antirheumatic Dru","10NHUHih7dp0Icfpx7JXGEroWjs0qGudn"],[31,"Opioid Agonists Antagonists","1ym5KmlGix09zz88CJ0FZ1dH-sS4k_gfL"],[25,"General Anesthetics","1uZc8Y9-TjUkSkgUOuWR6_mkusFc7Ymmd"],[26,"Local Anesthetics","1EC0LdO3MfJZNY-Z8tp307cpn9oSiG77H"]],"acv":[[24,"Antiseizure Medications","1k2rtDRWajzu4oUd7OHPFgqzmwuYVXfuW"],[28,"Pharmacologic Management of Parkinsonism Other Movement Disorders","1YxHC5fi8V5NfBkMiK5mszLbCaqu4pUiV"],[60,"Special Aspects of Geriatric Pharmacology","1nBwaqTpGqO7n0ixdZkn3vXHBWZbs3MVl"]],"psy":[[22,"Sedative Hypnotic Drugs","1NUE7dF1XB3-4s13OaI-2jSUjQm7DrkGQ"],[29,"Antipsychotic Agents Lithium","1EVo8z8nBYADnrUGlkU0X2Yltq79EIpsD"],[30,"Antidepressant Agents","1vyxNouPYBt42x0tGo3kSP0-AitDIgouP"]],"ster":[[39,"Adrenocorticosteroids Adrenocortical Antagonists","14u-sLyYQoANPRhwEA8ND0G7qs7PIT8ZL"]],"dmard":[[36,"Nonsteroidal Anti Inflammatory Drugs Disease Modifying Antirheumatic Dru","10NHUHih7dp0Icfpx7JXGEroWjs0qGudn"]],"gout":[[36,"Nonsteroidal Anti Inflammatory Drugs Disease Modifying Antirheumatic Dru","10NHUHih7dp0Icfpx7JXGEroWjs0qGudn"]],"diu":[[15,"Diuretic Agents","1FMDk0bcRByg6-GoviciLVk9oXJsElvls"]],"resp":[[20,"Drugs Used in Asthma Chronic Obstructive Pulmonary Disease","1iWVKUqzJyMajp7vXe3rERCmmLpi-E3_n"]],"ahtn":[[11,"Antihypertensive Agents","17hWt0bMK4gz0gPfWIHsfts_lBWVnzeph"]],"ang":[[12,"Vasodilators the Treatment of Angina Pectoris Coronary Syndromes","1wR9MM0Aso9uRXQtTe_3x6xH-J3hM2VVV"],[34,"Drugs Used in Disorders of Coagulation","11FQoMYduCeefVAAPzXRPdfE0r4UGPkVL"],[35,"Agents Used in Dyslipidemia","1W9E4ljXrNYl_Xw3FHdeAszhWET42GQTa"]],"hf":[[13,"Drugs Used in Heart Failure","1dhMdhOOMCQTGO82urYUnRcrs6VK7Udvq"]],"arr":[[14,"Agents Used in Cardiac Arrhythmias","1ZVz_ZFswDTtIsUx0e1Kq6T0uoY40dQht"]],"abx":[[51,"Clinical Use of Antimicrobial Agents","1VQIGyPSHhym3Q7cQMIn9PqEMZycQi2pn"]],"spec":[[43,"Beta Lactam Other Cell Wall Membrane Active Antibiotics","1CTyRtdU_Rf4KcoztJpj0weYKt6viThBX"],[44,"Tetracyclines Macrolides Clindamycin Chloramphenicol Streptogramins Oxaz","1sM3MHqdk-tl3GijvItUQVbOF7SSy-w44"],[45,"Aminoglycosides Spectinomycin","13EAABaovzHCdeY-2WZbg_0zhcmvTACZz"],[46,"Sulfonamides Trimethoprim Quinolones","1zRzWKgSNdp3fD8NVeogq3fei_MtsPYw4"],[50,"Miscellaneous Antimicrobial Agents Disinfectants Antiseptics Sterilants.","1zpVfB8AhFcSb3Q-K_eSOhFKdxUSi92yE"]],"myco":[[47,"Antimycobacterial Drugs","1dTMJjVWoomv_UmtxugBzI1tVnPXhoJyx"],[48,"Antifungal Agents","1E0UIg0La0Tz_Ed5vbKZS7fK0u9tn662D"]],"av":[[49,"Antiviral Agents","1F2SWhjFNH87BE5Us0ay_IYr-aEDan5RS"]],"mal":[[52,"Antiprotozoal Drugs","1yuSaCYH4BEYXivAzaSS17FWBKemITfR-"],[53,"Pharmacology of the Antihelminthic Drugs","1dDrq3fqadNU6BrvckDHg1JoWGjVYxCR3"]],"neo":[[54,"Cancer Chemotherapy","12l8cziARUgjeWkSyQjko7nvYjQ81Ot76"]],"gi":[[62,"Drugs Used in the Treatment of Gastrointestinal Diseases","1HYSLUdiLxDGrx9_7CUaEzznFcVRHRUCv"]],"thy":[[38,"Thyroid Antithyroid Drugs","1AzsQJK4eyG92Rt-JasOUK7COkW_echN_"],[42,"Agents That Affect Bone Mineral Homeostasis","1n4cqU2k1QsvXpB_4hK5Kz1R--0V0OIAg"]],"dm":[[41,"Pancreatic Hormones Glucose Lowering Drugs","1wGdYM2t7gOvuzKqmITmf2etf26KjUOia"]],"gon":[[40,"The Gonadal Hormones Inhibitors","1cP7Sgdr94w7iqZZYzcajfCXsFt5xthRa"]],"devp":[[59,"Special Aspects of Perinatal Pediatric Pharmacology","1Ob1rKzCPLNe2dqD55-vw_ccuID2c_rGF"]],"tox":[[56,"Introduction to Toxicology Occupational Environmental","1XkEyzpPHH6zUkmVlUAMyCZG2RVu8Er5O"],[57,"Heavy Metal Intoxication Chelators","1EDVpuYA8X8UDcLLG8kMAyuKczEz5qcEk"],[58,"Management of the Poisoned Patient","1Ve9ZV0Mwkqx0ghU3AhDibpKy3MniuPv4"]],"derm":[[61,"Dermatologic Pharmacology","15OA6M_tSBQfEmn3pjhpFV848C263gY2P"]]};

  function getIdx(subj) {
    return IDX[subj] || (IDX[subj] = fetch(BASE + subj + '/index.json?v=' + VER, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { delete IDX[subj]; return { lessons: {} }; }));
  }
  function getLesson(subj, slug) {
    var k = subj + '/' + slug;
    return LES[k] || (LES[k] = fetch(BASE + k + '.json?v=' + VER, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { delete LES[k]; throw e; }));
  }
  /* section-title words -> lessons (lesson-notes/<SUBJ>/terms.json): finds the notes for a choice
     that belongs to another lesson, e.g. hydralazine under an antiplatelet question */
  var TERMS = {};
  function getTerms(subj) {
    return TERMS[subj] || (TERMS[subj] = fetch(BASE + subj + '/terms.json?v=' + VER, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }));
  }
  /* drug tables per lesson: lesson-notes/<SUBJ>/tables/<slug>.json, listed in tables/index.json */
  var TIDX = {}, TLES = {};
  function getTIdx(subj) {
    return TIDX[subj] || (TIDX[subj] = fetch(BASE + subj + '/tables/index.json?v=' + VER, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }));
  }
  function getTables(subj, slug) {
    var k = subj + '/' + slug;
    return TLES[k] || (TLES[k] = fetch(BASE + subj + '/tables/' + slug + '.json?v=' + VER, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { delete TLES[k]; return null; }));
  }
  function tRich(s) {
    return String(s == null ? '' : s).split('\n').map(function (ln) { return rich(ln).replace(/\u2605/g, '<b class="lnStar">\u2605</b>'); }).join('<br>');
  }
  function tNode(n) {
    if (n && n.alt) return '<div class="lnFAlt">' + n.alt.map(tNode).join('') + '</div>';
    return '<div class="lnFN lnFN-' + esc((n && n.c) || 'teal') + '">' + tRich(n && n.x) + '</div>';
  }
  function tablesHtml(T) {
    var h = '<div class="lnTLes"><div class="lnTBan"><b>' + esc(T.title || '') + '</b>' + (T.by ? '<i>' + esc(T.by) + '</i>' : '') + '</div>';
    var grid = '';
    function flush() { if (grid) { h += '<div class="lnTGrid">' + grid + '</div>'; grid = ''; } }
    (T.blocks || []).forEach(function (b) {
      if (b.t === 'h') { flush(); h += '<h3 class="lnTH">' + tRich(b.x) + '</h3>'; return; }
      var wide = b.w === 2 || b.t === 'flow' && b.w !== 1;
      var head = '<div class="lnTT">' + (b.star ? '<b class="lnStar">\u2605</b> ' : '') + tRich(b.title) + '</div>';
      var body = '';
      if (b.t === 'flow') {
        body = '<div class="lnFlow">' + (b.nodes || []).map(function (n, i) { return (i ? '<span class="lnFA">' + (n.a ? '<small>' + tRich(n.a) + '</small>' : '') + '\u2192</span>' : '') + tNode(n); }).join('') + '</div>';
      } else {
        var cols = b.cols || [];
        body = '<div class="lnTScroll"><table class="lnDT">' + (cols.length ? '<thead><tr>' + cols.map(function (c) { return '<th>' + tRich(c) + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' +
          (b.rows || []).map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i ? '' : ' class="lnDT0"') + '>' + tRich(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      }
      grid += '<section class="lnTCard' + (wide ? ' lnTWide' : '') + '">' + head + body + (b.note ? '<p class="lnTNote">' + tRich(b.note) + '</p>' : '') + '</section>';
    });
    flush();
    return h + '</div>';
  }
  function subjOf(lessonId) { var m = String(lessonId || '').match(/^([A-Z0-9_]+)::/); return m ? m[1] : ''; }

  /* ---------- styles ---------- */
  var css = [
    '.lnRoot{--ln-bg:#141b24;--ln-card:#1b2430;--ln-card2:#222d3b;--ln-ink:#e8e4da;--ln-mute:#a8b0bd;--ln-line:#2f3b4b;--ln-gold:#e5bd73;--ln-teal:#7fd3c7;--ln-rose:#e6a0ab;--ln-note:#3a3220;--ln-noteln:#e5bd73;color:var(--ln-ink);font:400 15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;-webkit-text-size-adjust:100%}',
    '.lnRoot *{box-sizing:border-box}',
    '.lnHead{background:linear-gradient(135deg,#1c2733,#2a2230);border:1px solid #6d5636;border-radius:14px;padding:16px 18px;margin:0 0 12px}',
    '.lnHead h2{margin:0 0 4px;font:700 clamp(20px,3.2vw,26px)/1.25 Georgia,"Times New Roman",serif;color:#f6e3bd!important;letter-spacing:.2px}',
    '.lnHead .lnMeta{color:var(--ln-mute);font-size:13px}',
    '.lnBar{position:sticky;top:0;z-index:20;display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:rgba(20,27,36,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid var(--ln-line);border-radius:12px;padding:8px;margin:0 0 12px}',
    '.lnBtn{appearance:none;border:1px solid var(--ln-line)!important;background:var(--ln-card2)!important;color:var(--ln-ink)!important;border-radius:9px!important;padding:7px 11px!important;font:600 13px/1.2 system-ui,sans-serif!important;cursor:pointer;min-height:0!important;width:auto!important;margin:0!important;box-shadow:none!important}',
    '.lnBtn:hover{border-color:var(--ln-gold)!important}',
    '.lnFind{flex:1 1 200px;display:flex;align-items:center;gap:6px;background:var(--ln-card);border:1px solid var(--ln-line);border-radius:9px;padding:0 6px 0 10px;min-width:0}',
    '.lnFind input{flex:1 1 auto;min-width:0;border:0!important;background:transparent!important;color:var(--ln-ink)!important;font:400 14px system-ui,sans-serif!important;padding:8px 0!important;margin:0!important;outline:0!important;box-shadow:none!important;width:auto!important;height:auto!important}',
    '.lnFind .lnCnt{font-size:12px;color:var(--ln-mute);white-space:nowrap}',
    '.lnBar:not(.lnFindOn) .lnFind{display:none}.lnBar.lnFindOn .lnFindBtn{background:#e0f2f2!important}.lnBar.lnFindOn .lnFind{order:9;flex:1 1 calc(100% - 110px)}.lnBar .lnPrev,.lnBar .lnNext{order:10}.lnFind input::-webkit-search-cancel-button{display:none}',
    '.lnFindX{appearance:none;border:0;background:none;color:inherit;font-size:14px;padding:4px 6px;cursor:pointer;opacity:.7}','.lnBar:not(.lnHas) .lnPrev,.lnBar:not(.lnHas) .lnNext{display:none!important}',
    '.lnBody{display:block}',
    '@media(min-width:980px){.lnBody{display:grid;grid-template-columns:260px minmax(0,1fr);gap:18px;align-items:start}.lnToc{position:sticky;top:64px;max-height:calc(100vh - 80px);overflow:auto}.lnTocBtn{display:none!important}.lnToc[hidden]{display:block!important}}',
    '.lnToc{background:var(--ln-card);border:1px solid var(--ln-line);border-radius:12px;padding:8px;margin:0 0 12px;font-size:13px}',
    '.lnToc a{display:block;color:var(--ln-ink)!important;text-decoration:none!important;padding:5px 8px;border-radius:7px;line-height:1.35}',
    '.lnToc a:hover{background:var(--ln-card2)}',
    '.lnToc a.l1{font-weight:700;color:#f6e3bd!important;margin-top:4px}',
    '.lnToc a.l2{padding-left:20px;color:var(--ln-mute)!important}',
    '.lnToc a.l3,.lnToc a.l4{padding-left:34px;color:var(--ln-mute)!important;font-size:12.5px}',
    '.lnToc a.on{background:#3a2c1c;color:#ffe3ad!important}',
    '.lnArt{min-width:0}',
    /* Dec 25: the page never pans sideways on a tablet; anything wide scrolls inside its own box. */
    '@supports(overflow-x:clip){html,body{overflow-x:clip}}html,body{overscroll-behavior-x:none}body{max-width:100%}',
    '.lnEx{max-width:100%;min-width:0;box-sizing:border-box}.lnEx .lnArt{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box}.lnEx .lnArt table{max-width:100%}.lnEx .lnArt img{max-width:100%;height:auto}.lnEx .lnArt td,.lnEx .lnArt th{word-break:break-word}',
    '.lnSec{scroll-margin-top:70px}',
    '.lnEndMatter{display:none!important}',
    '.lnOrig{display:none!important}',
    /* the "N save finishing…" note: saves finish on their own in the background within a few minutes, so show it only when one has failed, and small */
    '#bmsomSyncPill:not(.sp-failed){display:none!important}#bmsomSyncPill.sp-failed{font-size:11px!important;padding:4px 10px!important;gap:6px!important;opacity:.92}',
    /* the walking crew stepped over the pinned Prev / Next bar and covered Next: walk on top of the bar instead */
    /* the walking crew sets its own position inline, so lift it with the separate translate property, which adds to its transform */
    '.mmWalker{translate:0 calc(var(--ln-vv-dy,0px) - var(--ln-nav-h,0px))}',
    '.lnBookOn .lnBody>.lnArt,.lnBookOn .lnToc,.lnBookOn .lnHYBtn,.lnBookOn .lnFindBtn,.lnBookOn .lnTocBtn{display:none!important}.lnBookOn .lnBody{display:block!important}.lnBook{display:none}.lnBookOn .lnBook{display:block}',
    '.lnBookTabs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px}.lnBookTab{appearance:none;border:1px solid #80c5c5;background:#fff;color:#006d6d;border-radius:16px;padding:5px 11px;font:600 12.5px Arial,sans-serif;cursor:pointer}.lnBookTab.on{background:#008b8b;color:#fff;border-color:#008b8b}',
    '.lnBookOpen{margin-left:auto;font:600 12.5px Arial,sans-serif;background:#fff;color:#006d6d!important;border:1px solid #80c5c5;border-radius:16px;padding:5px 11px;text-decoration:none!important}.lnBookF{display:block;width:100%;height:calc(100vh - 210px);min-height:480px;border:0;border-radius:8px;background:#fff}',
    '.lnBookHead{font:800 18px/1.3 Poppins,Arial,sans-serif;color:#fff;background:#008b8b;border-radius:8px;padding:10px 14px;margin:4px 0 8px}.lnBookHead small{display:block;font:400 12.5px/1.4 Arial,sans-serif;opacity:.9;margin-top:3px}.lnBookWait{color:#666}',
    '.lnRoot .lnBar .lnBookBtn[aria-pressed="true"]{background:#008b8b!important;color:#fff!important;border-color:#008b8b!important}',
    '.lnHub .lnHead{background:#fff;border:0;border-top:4px solid #008b8b;border-radius:10px}.lnHub .lnHead h2{color:#006d6d!important;font-family:Poppins,Arial,sans-serif}',
    '.lnHubInline{background:#fff;color:#111;border:1px solid #80c5c5;border-top:4px solid #008b8b;border-radius:12px;padding:12px 14px;margin:14px 0}',
    '.lnHubTop{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px}.lnHubTitle{font:800 18px/1.25 Poppins,Arial,sans-serif;color:#006d6d}.lnHubInline .lnMeta{color:#555;font-size:13px}',
    '.lnHubG{background:#fff;border:1px solid #cfe3e3;border-radius:10px;margin:0 0 8px;overflow:hidden}',
    '.lnHubG>summary{cursor:pointer;list-style:none;background:#80c5c5;color:#000;font:700 15px/1.3 Poppins,Arial,sans-serif;padding:9px 12px;text-transform:uppercase}.lnHubG>summary::-webkit-details-marker{display:none}.lnHubG>summary small{font:600 12px Arial,sans-serif;text-transform:none;margin-left:6px;color:#124}',
    '.lnHubG>summary::before{content:"\\25B8";display:inline-block;margin-right:8px;transition:transform .15s}.lnHubG[open]>summary::before{transform:rotate(90deg)}',
    '.lnHubR{display:flex;align-items:stretch;border-top:1px solid #e3eeee}.lnHubR:first-child{border-top:0}',
    '.lnHubCk{display:flex;align-items:center;padding:0 4px 0 12px;cursor:pointer}.lnHubCk input{width:20px;height:20px;accent-color:#008b8b;cursor:pointer;margin:0}',
    '.lnHubA{flex:1;display:flex;align-items:center;gap:10px;padding:10px 12px 10px 6px;color:#111!important;text-decoration:none!important;min-width:0}.lnHubA:hover{background:#f2f9f9}',
    '.lnHubN{flex:0 0 26px;height:26px;border-radius:50%;background:#e0f2f2;color:#006d6d;font:700 12px/26px Arial,sans-serif;text-align:center}',
    '.lnHubT{flex:1;min-width:0;font:600 14.5px/1.3 Arial,sans-serif}.lnHubT small{display:block;font:400 12px/1.35 Arial,sans-serif;color:#666;margin-top:2px}',
    '.lnHubM{display:flex;gap:4px;flex:0 0 auto}.lnHubM .lnMk{position:static;margin:0}',
    '.lnHubBar{position:sticky;bottom:0;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #80c5c5;border-radius:10px;padding:8px 10px;margin-top:8px;box-shadow:0 -2px 8px rgba(0,0,0,.06)}.lnHubSel{flex:1;font:600 13px Arial,sans-serif;color:#333}',
    '.lnRoot .lnHubBar .lnHubGo:not([disabled]),.lnHubGo:not([disabled]){background:#008b8b!important;color:#fff!important;border-color:#008b8b!important}.lnHubGo[disabled]{opacity:.5}',
    '.lnRoot .lnSec[id$="--lesson"]>h3.lnH1{background:#00575b;font-size:19px;padding:10px 12px;margin-top:36px}',
    '.lnHYOn .lnArt .lnSec:not(.lnHasHY){display:none}.lnHYOn .lnArt .lnU:not(.lnMarked){display:none}.lnHYOn .lnArt .lnTblW:not(:has(.lnMarked)){display:none!important}.lnHYOn .lnArt .lnSec>p:not(.lnU),.lnHYOn .lnArt .lnSec>.lnCap{display:none}',
    '.lnRoot .lnBar .lnHYBtn[aria-pressed="true"],.lnHYBtn[aria-pressed="true"]{background:#008b8b!important;color:#fff!important;border-color:#008b8b!important}',
    '.lnArt h3.lnH1{font:700 19px/1.3 Georgia,serif;color:#f6e3bd!important;margin:26px 0 10px;padding:10px 14px;background:linear-gradient(90deg,#3b2a1f,transparent);border-left:4px solid var(--ln-gold);border-radius:8px}',
    '.lnArt h4.lnH2{font:700 16.5px/1.35 system-ui,sans-serif;color:var(--ln-teal)!important;margin:20px 0 8px;padding-bottom:4px;border-bottom:1px solid var(--ln-line)}',
    '.lnArt h5.lnH3{font:700 15px/1.35 system-ui,sans-serif;color:var(--ln-rose)!important;margin:16px 0 6px}',
    '.lnArt h5.lnH4{font:700 14px/1.35 system-ui,sans-serif;color:var(--ln-mute)!important;margin:14px 0 6px}',
    '.lnNum{opacity:.7;margin-right:6px;font-variant-numeric:tabular-nums}',
    '.lnArt ul{margin:4px 0 8px;padding-left:22px}.lnArt ul ul{margin:2px 0 4px;padding-left:20px}',
    '.lnArt li{margin:3px 0}.lnArt li::marker{color:var(--ln-gold)}.lnArt ul ul>li::marker{color:var(--ln-teal)}.lnArt ul ul ul>li::marker{color:var(--ln-rose)}',
    '.lnArt p{margin:6px 0}',
    '.lnArt strong{color:#fff3d6}.lnArt em{color:#d9e6f2}',
    '.lnArt li>strong,.lnArt p>strong{background:linear-gradient(transparent 66%,rgba(229,189,115,.12) 66%);padding:0 1px}.lnTbl li>strong{background:none}',
    '@media(max-width:640px){.lnTbl.lnStack{min-width:0}.lnTbl.lnStack thead{display:none}.lnTbl.lnStack tr{display:block;border-top:1px solid var(--ln-line);padding:6px 0}.lnTbl.lnStack tr:first-child{border-top:0}.lnTbl.lnStack td{display:block;border:0;padding:3px 12px}.lnTbl.lnStack td[data-th]::before{content:attr(data-th);display:block;font:700 11px/1.3 system-ui,sans-serif;letter-spacing:.4px;text-transform:uppercase;color:var(--ln-teal);margin-top:2px}.lnTbl.lnStack td.lnC0{font-size:15px;color:#f6e3bd}.lnTbl.lnStack tr:nth-child(even) td{background:transparent}.lnTbl.lnStack tr:nth-child(even){background:rgba(255,255,255,.03)}}',
    '.lnArt{font-size:15.5px;line-height:1.7}',
    '@media(min-width:980px){.lnArt{max-width:900px}}',
    '.lnArt .lnSec.lnL2,.lnArt .lnSec.lnL3,.lnArt .lnSec.lnL4{background:linear-gradient(180deg,rgba(34,45,59,.55),rgba(27,36,48,.35));border:1px solid var(--ln-line);border-radius:14px;padding:4px 16px 10px;margin:12px 0}',
    '.lnArt .lnSec.lnL3,.lnArt .lnSec.lnL4{margin-left:clamp(0px,2vw,18px);border-left:3px solid rgba(230,160,171,.55)}',
    '.lnArt .lnSec.lnL2{border-left:3px solid var(--ln-teal)}',
    '.lnArt .lnSec.lnL2>h4.lnH2{border-bottom:0;margin-top:10px}',
    '.lnArt li{padding-left:2px}.lnArt li+li{margin-top:5px}',
    '.lnArt ul.lnPs{margin:6px 0 8px}',
    '.lnTbl ul.lnCellL{margin:2px 0;padding-left:16px}.lnTbl ul.lnCellL li{margin:2px 0}',
    '.lnLab{display:inline-block;background:rgba(127,211,199,.1);border:1px solid rgba(127,211,199,.35);border-radius:8px;padding:2px 10px}',
    '.lnLab{margin:14px 0 6px;font-weight:700;color:var(--ln-teal);font-size:14.5px;letter-spacing:.2px}',
    '.lnLab::before{content:"\u25b8 ";color:var(--ln-gold)}',
    '.lnNote{margin:8px 0;padding:9px 12px 9px 36px;position:relative;background:var(--ln-note);border:1px solid #5c4a26;border-radius:10px}',
    '.lnNote::before{content:"\u2605";position:absolute;left:12px;top:8px;color:var(--ln-gold)}',
    '.lnBox{margin:10px 0;border:1px solid #3d5163;border-radius:12px;background:#18222d;padding:4px 14px 8px}',
    '.lnBox .lnBoxT{font-weight:700;color:var(--ln-teal);margin:8px 0 4px}',
    '.lnTblW{margin:10px 0;overflow-x:auto;border:1px solid var(--ln-line);border-radius:12px}',
    '.lnTbl{border-collapse:collapse;width:100%;min-width:480px;font-size:14px}',
    '.lnTbl th{background:#24384a;color:#eaf6f4!important;text-align:left;font-weight:700;padding:8px 10px;border-bottom:1px solid var(--ln-line);vertical-align:top}',
    '.lnTbl td{padding:7px 10px;border-top:1px solid var(--ln-line);vertical-align:top}',
    '.lnTbl tr:nth-child(even) td{background:rgba(255,255,255,.025)}',
    '.lnTbl td.lnC0{font-weight:600;color:#f3e7cc}','.lnTbl td[rowspan]{background:rgba(229,189,115,.06)}','.lnTbl td.lnRowH{background:#1f2e3c;font-weight:700;color:#bfe9e2}',
    '.lnTbl ul{margin:2px 0;padding-left:18px}',
    '.lnTbl .lnCellP{margin:2px 0}',
    '.lnFig{margin:12px auto;text-align:center}',
    '.lnFig img{max-width:min(100%,560px);height:auto;border-radius:10px;background:#fff;cursor:zoom-in;transition:max-width .15s}',
    '.lnFig.lnBig img{max-width:100%;cursor:zoom-out}',
    '.lnFig figcaption,.lnCap{font-size:12.5px;color:var(--ln-mute);margin-top:6px;line-height:1.4}',
    '.lnEq{display:block;margin:8px 0;max-width:min(100%,520px);height:auto;background:#fff;border-radius:8px;padding:4px}',
    '.lnU.lnFlash{animation:lnFlash 2.6s ease-out}',
    '.lnRoot .lnHit{background:#fff3b0!important;box-shadow:inset 4px 0 0 #f0a500;border-radius:4px;padding-left:6px}.lnRoot tr.lnHit>td,.lnRoot tr.lnHit>th{background:#fff3b0!important}.lnRoot tr.lnHit{box-shadow:inset 4px 0 0 #f0a500}.lnRoot li.lnHit::marker{color:#c47f00}.lnRoot .lnNote.lnHit{padding-left:36px}.lnRoot .lnNote.lnHit::before{left:12px}',
    '@keyframes lnFlash{0%,35%{background:rgba(229,189,115,.32);box-shadow:0 0 0 3px rgba(229,189,115,.32)}100%{background:transparent;box-shadow:none}}',
    '.lnEmpty{color:var(--ln-mute);padding:16px}',
    '::highlight(lnFind){background:#ffd166;color:#111}',
    '::highlight(lnFindCur){background:#ff8c42;color:#111}',
    /* lesson page tabs */
    '.lnTabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px;padding:5px;background:rgba(17,24,39,.55);border:1px solid #3c3326;border-radius:12px}',
    '.lnTab{flex:1 1 0;appearance:none;border:0!important;background:transparent!important;color:#e9dcc2!important;border-radius:9px!important;padding:10px 8px!important;font:700 14px/1.2 system-ui,sans-serif!important;cursor:pointer;min-width:0;margin:0!important;width:auto!important;box-shadow:none!important}',
    '.lnTab[aria-selected=true]{background:linear-gradient(135deg,#6b3440,#3b2a1f)!important;color:#fff3dc!important;box-shadow:inset 0 0 0 1px #c49a5a!important}',
    '.lnPanel[hidden]{display:none!important}',
    '.lnPanel{display:flex;flex-direction:column;gap:18px}',
    /* full page view */
    ':is(#lnPage,#lnHome){position:fixed;inset:0;z-index:2147482000;overflow:auto;-webkit-overflow-scrolling:touch;background:#0f151d;padding:0 clamp(10px,3vw,28px) 40px}',
    ':is(#lnPage,#lnHome) .lnTop{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:10px;background:#0f151d;padding:10px 0 8px}',
    ':is(#lnPage,#lnHome) .lnTop .lnBack{font-size:14px!important}',
    ':is(#lnPage,#lnHome) .lnTop .lnTT{font:700 15px/1.2 system-ui,sans-serif;color:#f6e3bd;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    ':is(#lnPage,#lnHome) .lnBar{top:50px}',
    '@media(min-width:980px){:is(#lnPage,#lnHome) .lnToc{top:118px;max-height:calc(100vh - 130px)}}',
    ':is(#lnPage,#lnHome) .lnSec{scroll-margin-top:120px}',
    'html.lnLock,html.lnLock body{overflow:hidden!important}',
    /* samplex links */
    '.lnLink{display:inline-flex;align-items:center;gap:6px;margin:8px 0 0;padding:5px 10px;border-radius:999px;border:1px solid rgba(127,211,199,.55);background:rgba(127,211,199,.10);color:inherit!important;text-decoration:none!important;font:600 12.5px/1.3 system-ui,sans-serif!important;max-width:100%}',
    '.lnLink:hover{background:rgba(127,211,199,.2)}',
    '.lnLink span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.lnLinkRow{display:block;margin-top:2px}',
    '.lnMks{display:inline-flex;gap:4px;margin-right:6px;vertical-align:2px;flex-wrap:wrap}',
    '.lnMk{display:inline-block;min-width:1.9em;text-align:center;font:700 10px/16px Arial,Helvetica,sans-serif;border-radius:8px;color:#fff;padding:0 4px;white-space:nowrap}',
    '.lnMk29{background:#e8590c}',
    '.lnMk28{background:#1098ad}',
    '.lnMkE{background:none;min-width:0;padding:0;font-size:12px}',
    '.lnArt li.lnT29,.lnArt p.lnT29,.lnArt .lnLab.lnT29,.lnArt ul.lnT29{box-shadow:inset 3px 0 0 #e8590c;background:rgba(224,120,138,.07);border-radius:6px;padding-left:8px}',
    '.lnArt li.lnT28,.lnArt p.lnT28,.lnArt .lnLab.lnT28,.lnArt ul.lnT28{box-shadow:inset 3px 0 0 #1098ad;background:rgba(111,168,232,.07);border-radius:6px;padding-left:8px}',

    '.lnTbl tr.lnT29>td:first-child{box-shadow:inset 3px 0 0 #e8590c}.lnTbl tr.lnT28>td:first-child{box-shadow:inset 3px 0 0 #1098ad}',
    '.lnDots{display:inline-flex;gap:3px;margin-left:6px;vertical-align:1px}.lnDots i{width:7px;height:7px;border-radius:50%;display:inline-block}.lnDots .d29{background:#e8590c}.lnDots .d28{background:#1098ad}.lnDots .dE{background:#d9a400}',
    '.lnEx{margin:0 0 10px;padding:10px 14px 12px;background:var(--ln-card);border:1px solid #3d5163;border-left:4px solid var(--ln-teal);border-radius:10px;text-align:left;font:400 14.5px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
    '.lnEx .lnExH{font:700 12.5px/1.35 system-ui,sans-serif;color:var(--ln-teal);margin:0 0 6px;letter-spacing:.2px}',
    '.lnEx.lnChoiceEx{margin:8px 0 4px;padding:8px 12px 10px;font-size:14px}',
    '.lnEx .lnExSub{font-weight:700;color:var(--ln-rose);margin:8px 0 2px;font-size:13.5px}',
    '.lnEx .lnArt>ul{margin:2px 0 4px}',
    '.lnEx .lnTbl{min-width:0}',
    '.lnEx .lnFig img{max-width:min(100%,420px)}',
    '.lnEx .lnOrig{margin-top:8px;font-size:13px;color:var(--ln-mute)}.lnEx .lnOrig summary{cursor:pointer;font-weight:600;list-style-position:inside}.lnEx .lnOrig[open]{color:var(--ln-ink)}',

    /* ---- trans look (Dino Notes): white page, Arial body, teal Poppins headings ---- */
    '.lnRoot{--ln-ink:#111;--ln-mute:#555;--ln-line:#9aa;--ln-teal:#008b8b;--ln-bar:#80c5c5;--ln-soft:#e6f3f3;color:#111;font:400 15.5px/1.55 Arial,"Helvetica Neue",Helvetica,sans-serif}',
    '.lnRoot .lnHead{position:relative;overflow:hidden;background:#fff;border:0;border-bottom:4px solid #008b8b;border-radius:10px 10px 0 0;padding:16px 120px 14px 18px;margin:0}',
    '.lnRoot .lnHead::after{content:attr(data-abbr);position:absolute;right:0;top:0;bottom:0;width:150px;display:flex;align-items:center;justify-content:flex-end;padding-right:16px;font:800 34px/1 Poppins,Arial,sans-serif;color:#fff;background:linear-gradient(90deg,rgba(0,139,139,0),#008b8b 70%)}',
    '.lnRoot .lnHead::before{content:attr(data-lab);display:block;font:700 12.5px/1.2 Poppins,Arial,sans-serif;letter-spacing:.4px;color:#008b8b;margin-bottom:2px}',
    '.lnRoot .lnHead h2{font:700 clamp(20px,3.4vw,27px)/1.2 Poppins,Arial,sans-serif!important;color:#111!important;letter-spacing:0;margin:0 0 4px}',
    '.lnRoot .lnHead .lnMeta{font:500 13px/1.3 Poppins,Arial,sans-serif;color:#222}',
    '.lnRoot .lnBar{background:rgba(255,255,255,.96);border:1px solid #cfe3e3;border-top:0;border-radius:0 0 10px 10px;box-shadow:0 2px 6px rgba(0,0,0,.06)}',
    '.lnRoot .lnBtn{background:#fff!important;color:#006d6d!important;border:1px solid #80c5c5!important}',
    '.lnRoot .lnBtn:hover{background:#e6f3f3!important}',
    '.lnRoot .lnFind{background:#f4f8f8;border:1px solid #cfe3e3}.lnRoot .lnFind input{color:#111!important}.lnRoot .lnFind .lnCnt{color:#555}',
    '.lnRoot .lnToc{background:#efefef;border:0;border-radius:4px;padding:0 0 8px;font:400 13px/1.35 Arial,sans-serif}',
    '.lnRoot .lnToc::before{content:"TABLE OF CONTENTS";display:block;background:#000;color:#fff;text-align:center;font:700 12px/1 Arial,sans-serif;letter-spacing:.3px;padding:7px 0;margin-bottom:6px}',
    '.lnRoot .lnToc a{color:#111!important;border-radius:2px}.lnRoot .lnToc a:hover{background:#dfe9e9}',
    '.lnRoot .lnToc a.l1{font-weight:700;color:#000!important}.lnRoot .lnToc a.l2,.lnRoot .lnToc a.l3,.lnRoot .lnToc a.l4{color:#222!important}',
    '.lnRoot .lnToc a.on{background:#80c5c5;color:#000!important}',
    '.lnRoot .lnArt{background:#fff;color:#111;border-radius:4px;padding:14px clamp(12px,3vw,26px) 22px;box-shadow:0 1px 3px rgba(0,0,0,.12);font-size:15.5px;line-height:1.55}',
    '.lnRoot .lnArt .lnSec.lnL2,.lnRoot .lnArt .lnSec.lnL3,.lnRoot .lnArt .lnSec.lnL4{background:none;border:0;border-radius:0;padding:0;margin:0;box-shadow:none}',
    '.lnRoot .lnArt h3.lnH1{font:700 16.5px/1.3 Poppins,Arial,sans-serif;color:#fff!important;background:#008b8b;border:0;border-radius:0;margin:24px 0 10px;padding:7px 10px;text-transform:uppercase}',
    '.lnRoot .lnArt h4.lnH2{font:700 15px/1.3 Arial,sans-serif;color:#000!important;background:#80c5c5;border:0;margin:18px 0 8px;padding:5px 8px;text-transform:uppercase}',
    '.lnRoot .lnArt h5.lnH3{font:700 14.5px/1.35 Arial,sans-serif;color:#000!important;margin:14px 0 6px;text-transform:uppercase}',
    '.lnRoot .lnArt h5.lnH4{font:700 14px/1.35 Arial,sans-serif;color:#000!important;margin:12px 0 5px}',
    '.lnRoot .lnArt .lnNum{opacity:1;color:inherit}',
    '.lnRoot .lnArt ul{list-style:disc}.lnRoot .lnArt ul ul{list-style:circle}.lnRoot .lnArt ul ul ul{list-style:square}',
    '.lnRoot .lnArt li::marker,.lnRoot .lnArt ul ul>li::marker,.lnRoot .lnArt ul ul ul>li::marker{color:#111}',
    '#sxHub .lnRoot strong,#sxHub .lnRoot em,:is(#lnPage,#lnHome) .lnRoot strong,.lnRoot .lnArt strong,.lnRoot .lnArt em{color:inherit!important}',
    '#sxHub .lnRoot .lnTbl th{background:#80c5c5!important;color:#000!important;border:1px solid #444!important}#sxHub .lnRoot .lnTbl caption.lnTCap{background:#008b8b!important;color:#fff!important}#sxHub .lnRoot .lnTbl td{background:#fff}#sxHub .lnRoot .lnTbl td.lnC0,#sxHub .lnRoot .lnTbl td[rowspan]{background:#e6f3f3}#sxHub .lnRoot .lnTbl td.lnRowH{background:#80c5c5}',
    '#sxHub .lnRoot.lnEx,#sxHub .lnRoot .lnTbl td{color:#111}#sxHub .lnRoot .lnTbl th,#sxHub .lnRoot .lnTbl td.lnC0,#sxHub .lnRoot .lnTbl td.lnRowH{color:#000!important}',
    '.lnRoot .lnArt li>strong,.lnRoot .lnArt p>strong{background:none;padding:0}',
    '.lnC-r{color:#990000}.lnC-g{color:#38761d}.lnC-t{color:#008b8b}.lnC-b{color:#1155cc}.lnC-o{color:#b45f06}.lnC-p{color:#741b47}',
    '.lnRoot .lnLab{display:block;background:none;border:0;padding:0;color:#000;margin:12px 0 4px;font-size:15px}',
    '.lnRoot .lnLab::before{content:""}',
    '.lnRoot .lnNote{background:#f2f9f9;border:0;border-left:3px solid #008b8b;border-radius:0;color:#111}',
    '.lnRoot .lnNote::before{color:#008b8b}',
    '.lnRoot .lnBox{background:#fff;border:1px solid #444;border-radius:0;padding:0 0 6px}',
    '.lnRoot .lnBox .lnBoxT{background:#80c5c5;color:#000;text-align:center;margin:0 0 6px;padding:5px 8px}',
    '.lnRoot .lnBox>:not(.lnBoxT){margin-left:12px;margin-right:12px}',
    '.lnRoot .lnTblW{border:1px solid #444;border-radius:0}',
    '.lnRoot .lnTbl{font-size:14.5px}',
    '.lnRoot .lnTbl th{background:#80c5c5;color:#000!important;text-align:center;border:1px solid #444}',
    '.lnRoot .lnTbl td{border:1px solid #444;color:#111}',
    '.lnRoot .lnTbl tr:nth-child(even) td{background:#fff}',
    '.lnRoot .lnTbl td.lnC0{background:#e6f3f3;color:#000;text-align:center;font-weight:700;vertical-align:middle}',
    '.lnRoot .lnTbl td[rowspan]{background:#e6f3f3}',
    '.lnRoot .lnTbl td.lnRowH{background:#80c5c5;color:#000;text-align:center}',
    '.lnRoot .lnTbl td.lnRowF{background:#fff;text-align:left}.lnRoot .lnTbl td.lnRowF>.lnCellP:first-child{text-align:center;font-weight:700}',
    '.lnRoot .lnTbl caption.lnTCap{caption-side:top;background:#008b8b;color:#fff;font:700 14px/1.35 Poppins,Arial,sans-serif;padding:7px 10px;text-align:center;text-transform:uppercase;border:1px solid #444;border-bottom:0}',
    '.lnRoot .lnBox ul,.lnRoot .lnBox li,.lnRoot .lnTbl td ul,.lnRoot .lnTbl td li{text-align:left}',
    '.lnRoot .lnFig img{background:#fff;border-radius:2px}','.lnRoot .lnFig img[src*="/d-"]{max-width:min(100%,760px)}',
    '.lnRoot .lnFig figcaption,.lnRoot .lnCap{color:#222;font-size:12.5px}',
    '.lnRoot .lnEq{background:#fff}',

    '.lnRoot .lnArt li.lnT29,.lnRoot .lnArt p.lnT29,.lnRoot .lnArt ul.lnT29{background:rgba(232,89,12,.07)}.lnRoot .lnArt li.lnT28,.lnRoot .lnArt p.lnT28,.lnRoot .lnArt ul.lnT28{background:rgba(16,152,173,.08)}',
    ':is(#lnPage,#lnHome){background:#00575b}:is(#lnPage,#lnHome) .lnTop{background:#00575b}:is(#lnPage,#lnHome) .lnTop .lnTT{color:#fff}',
    ':is(#lnPage,#lnHome){padding:0 clamp(6px,1.4vw,18px) 40px}:is(#lnPage,#lnHome) .lnTop{flex-wrap:wrap;row-gap:6px;padding:8px 0 6px}:is(#lnPage,#lnHome) .lnTop .lnTT{flex:1 1 140px;min-width:0}',
    ':is(#lnPage,#lnHome) .lnArt{max-width:none}@media(min-width:980px){:is(#lnPage,#lnHome) .lnBody{grid-template-columns:240px minmax(0,1fr)}}',
    ':is(#lnPage,#lnHome) .lnHead{padding:10px 110px 8px 14px}:is(#lnPage,#lnHome) .lnHead h2{font-size:clamp(18px,2.4vw,22px)!important}:is(#lnPage,#lnHome) .lnHead::after{width:100px;font-size:26px}',
    '.lnTopTabs{display:flex;gap:6px;margin-left:auto}:is(#lnPage,#lnHome) .lnTopTabs .lnBtn{background:transparent!important;color:#fff!important;border:1px solid rgba(255,255,255,.45)!important}:is(#lnPage,#lnHome) .lnTopTabs .lnBtn.on{background:#fff!important;color:#006d6d!important;border-color:#fff!important}',
    '@media(max-width:640px){.lnTopTabs{order:5;width:100%;margin-left:0}.lnTopTabs .lnBtn{flex:1}}',
    '#topicListStep.lnTH:not(.lnTHsx) #sxHub,#topicListStep.lnTH:not(.lnTHlist) #topicList{display:none!important}',
    '.lnHubPage{margin:10px 0 14px}.lnHubTools{display:flex;gap:6px;flex-wrap:wrap}.lnHubTools .lnBtn{background:#fff!important;color:#006d6d!important;border:1px solid #80c5c5!important}.lnHubTools .lnBtn[aria-pressed="true"]{background:#008b8b!important;color:#fff!important}',
    '.lnHubMain{flex:1;min-width:0;display:flex;flex-direction:column}.lnHubV{display:flex;flex-wrap:wrap;gap:5px;padding:0 12px 9px 42px}.lnVer{appearance:none;border:1px solid #80c5c5;background:#fff;color:#006d6d;border-radius:12px;padding:2px 9px;font:600 11.5px/1.5 Arial,sans-serif;cursor:pointer}.lnVer.on{background:#008b8b;color:#fff;border-color:#008b8b}',
    '.lnHubCk{position:relative;flex-direction:column;justify-content:center}.lnHubOrd{font:700 11px Arial,sans-serif;color:#008b8b;font-style:normal;height:13px;margin-top:2px}.lnHubR.lnPicked{background:#eef8f8}',
    '@media(min-width:900px){.lnHubPage .lnHubL{display:grid;grid-template-columns:1fr 1fr}.lnHubPage .lnHubR{border-top:1px solid #e3eeee}}',
    '#bmsomRecentLessons,#status.lnAcctHid,.lnAcctHid{display:none!important}#bmsomAccountButton.lnAcctTop{margin:0 0 0 auto!important;width:auto!important;min-height:0!important;padding:8px 14px!important;font-size:14px!important;white-space:nowrap}#bmsomFinalsOpen{display:none!important}.bmsomYear2Guide,#year3 .year3Tools a.year3Guide[href$="#year-3"]{display:none!important}#year3 .year3Grid.lnSubjList .year3Card{min-height:84px}',
    '.lnTopVer{display:flex;gap:4px;flex-wrap:wrap}:is(#lnPage,#lnHome) .lnTopVer .lnVer{background:transparent;color:#fff;border-color:rgba(255,255,255,.5)}:is(#lnPage,#lnHome) .lnTopVer .lnVer.on{background:#fff;color:#006d6d;border-color:#fff}',
    ':is(#lnPage,#lnHome){padding:0 6px 30px!important}:is(#lnPage,#lnHome) .lnTop .lnLesBtn[aria-pressed="true"]{background:#fff!important;color:#006d6d!important}',
    '.lnFilt{position:sticky;top:52px;z-index:25;background:#00575b;padding:4px 0 8px;max-height:45vh;overflow:auto;border-bottom:1px solid rgba(255,255,255,.2)}.lnFilt[hidden]{display:none}',
    '.lnFG{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:4px 0}.lnFGL{font:700 11px/1.2 Poppins,Arial,sans-serif;color:#bfe6e6;text-transform:uppercase;letter-spacing:.06em;width:100%;margin:4px 0 0}',
    '.lnChip{appearance:none;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.08);color:#fff;border-radius:14px;padding:4px 10px;font:600 12.5px/1.25 Arial,sans-serif;cursor:pointer}.lnChip b{opacity:.7;font-weight:700;margin-right:2px}.lnChip.on{background:#fff;color:#006d6d;border-color:#fff}',
    '#home .studySubjectGrid.lnSubjList,#year3 .studySubjectGrid.lnSubjList{display:grid!important;grid-template-columns:1fr!important;gap:6px!important}@media(min-width:560px){#home .studySubjectGrid.lnSubjList,#year3 .studySubjectGrid.lnSubjList{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(min-width:900px){#home .studySubjectGrid.lnSubjList,#year3 .studySubjectGrid.lnSubjList{grid-template-columns:repeat(3,minmax(0,1fr))!important}}@media(min-width:1150px){#home .studySubjectGrid.lnSubjList,#year3 .studySubjectGrid.lnSubjList{grid-template-columns:repeat(4,minmax(0,1fr))!important}}',
    '#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard,#year3 .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard{position:relative;min-height:0!important;height:38px!important;display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important;padding:0 36px 0 5px!important;margin:0!important;border-width:1px!important;border-radius:19px!important;transform:none!important;box-shadow:none!important;overflow:hidden}',
    '#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard::after,#year3 .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard::after,#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard::before,#year3 .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard::before{display:none!important}',
    '#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .subjectSigilWrap,#year3 .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .subjectSigilWrap{width:28px!important;height:28px!important;min-height:0!important;flex:0 0 28px!important;border-radius:50%!important;box-shadow:none!important;margin:0!important}',
    '#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .subjectSpark,#year3 .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .subjectSpark{display:none!important}',
    '#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .subjectMeta,#year3 .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .subjectMeta{flex:1;min-width:0;display:flex!important;flex-direction:row!important;align-items:baseline!important;justify-content:space-between!important;gap:8px!important;padding:0!important}',
    '#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .studySubjectCode,#year3 .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .studySubjectCode{font-size:13.5px!important;line-height:1.2!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal!important;word-break:normal!important}',
    '#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .studySubjectTitle{display:block!important;font-size:10.5px!important;white-space:nowrap;opacity:.75;margin:0!important;letter-spacing:.04em!important}',
    '#home .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .studySubjectArrow,#year3 .studySubjectGrid.lnSubjList .studySubjectCard.studySubjectCard .studySubjectArrow{display:none!important}',
    '.lnTipBtn{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:28px;height:28px;display:flex;align-items:center;justify-content:center;border:0;background:transparent;color:inherit;border-radius:50%;font:15px/1 system-ui;cursor:pointer;padding:0;opacity:.85}.lnTipBtn span{display:none}.lnTipBtn:hover{background:rgba(255,255,255,.1);opacity:1}.lnTipBtn[disabled]{opacity:.3}',
    '#home .sxLegend{display:none!important}',
    '.lnSemHd{grid-column:1/-1;margin:8px 4px 0;font:600 12px/1.3 "DM Sans",Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#a9a698;border-top:1px solid rgba(231,192,120,.25);padding-top:10px}',
    '#homeSubjectGrid.lnGone{display:block!important;height:0!important;min-height:0!important;overflow:hidden!important;margin:0!important;padding:0!important;border:0!important;opacity:0;pointer-events:none}#year3 .year3Grid.lnGone,.lnHomeTH.lnGone{display:none!important}',
    '#lnHome{position:relative!important;inset:auto!important;z-index:1!important;height:calc(100vh - 70px);height:calc(100dvh - 70px);min-height:460px;border-radius:12px;margin:0 0 18px;overscroll-behavior:contain}',
    '#lnHome .lnTop .lnTT{flex:1 1 160px}#lnHome .lnHomeTip{font-size:16px!important;padding:4px 9px!important;background:transparent!important;color:#fff!important;border:1px solid rgba(255,255,255,.45)!important}',
    '.lnFSub{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:0 0 6px}.lnFSub .lnFGL{flex-basis:100%}.lnSChip{border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;border-radius:16px;padding:4px 10px;font:600 12.5px/1.25 system-ui,sans-serif;cursor:pointer}.lnSChip small{opacity:.7;font-weight:500;margin-left:4px}.lnSChip.has::before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#ffd27a;margin-right:5px;vertical-align:1px}.lnSChip.on{background:#fff;color:#006d6d;border-color:#fff}',
    '.lnNone{max-width:520px;margin:40px auto;text-align:center;color:#fff;font:15px/1.5 system-ui,sans-serif}.lnNone p{margin:0 0 14px}.lnNone .lnBtn{margin:0 4px}',
    '.lnTabOff,#home .lnTabOff{display:none!important}#year3.lnSxOnly>:not(#sxHub):not(.sxYearBar){display:none!important}',
    '#lnTabs{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:5px;margin:6px 0 10px!important;padding:3px 5px;background:rgba(15,21,29,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(231,192,120,.3);border-radius:14px}',
    '#lnTabs .lnTabArr{flex:0 0 auto;width:30px;height:30px;border-radius:50%;border:1px solid rgba(231,192,120,.45);background:transparent;color:#f5e8cf;font:700 20px/1 system-ui,sans-serif;cursor:pointer;padding:0}#lnTabs .lnTabArr:disabled{opacity:.3;cursor:default}',
    '#lnTabs .lnTabList{flex:1;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;justify-content:center}#lnTabs .lnTabList::-webkit-scrollbar{display:none}',
    '#lnTabs .lnTabB{flex:0 0 auto;border:1px solid transparent;background:transparent;color:#d9d2c3;border-radius:19px;padding:5px 12px;font:600 13.5px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap}#lnTabs .lnTabB.on{background:#f5e8cf;color:#1b2330;border-color:#f5e8cf}',
    '.lnAcctBand #bmsomAccountButton.lnAcctTop{margin:6px 0 0!important;padding:4px 11px!important;font:700 12px/1.3 system-ui,-apple-system,sans-serif!important;letter-spacing:0!important;min-height:0!important;width:auto!important;border-radius:14px!important;border:1px solid rgba(255,255,255,.75)!important;background:rgba(10,14,30,.6)!important;color:#fff!important;box-shadow:0 2px 8px rgba(0,0,0,.4)!important;cursor:pointer;align-self:flex-end;white-space:nowrap}#usHub .usBand.lnAcctBand{display:flex!important;flex-direction:column;align-items:flex-end;justify-content:center;gap:2px;padding:10px 22px!important}#home .homeHeader{display:none!important}',
    '#home .homeHeader.lnHeroRel{position:relative}.lnHeroBtns{position:absolute;right:12px;bottom:10px;z-index:40;display:flex;align-items:center;gap:6px;flex-wrap:nowrap;justify-content:flex-end}',
    '.lnHeroBtns #bmsomAccountButton.lnAcctTop{margin:0!important;padding:4px 10px!important;font-size:12px!important;line-height:1.3!important;min-height:0!important;border-radius:14px!important;box-shadow:0 2px 8px rgba(0,0,0,.45)!important}',
    '.lnHeroBtns #bmFriendsSlot{margin:0!important;width:auto!important;flex:0 0 auto;display:flex!important;align-items:center}.lnHeroBtns #mmFriendsControls{display:flex!important;align-items:center;gap:6px;line-height:1.2!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important}.lnHeroBtns #bmFriendsSlot button,.lnHeroBtns #bmFriendsSlot a{font-size:11.5px!important;padding:4px 10px!important;min-height:0!important;line-height:1.3!important;border-radius:14px!important}',
    '.lnSticker{position:absolute;left:clamp(8px,1.4vw,18px);top:clamp(8px,1.4vw,16px);width:clamp(54px,7vw,96px);height:auto;z-index:40;transform:rotate(-8deg);filter:drop-shadow(0 4px 10px rgba(0,0,0,.65));pointer-events:none}',
    '#sxHub .sxNav{position:-webkit-sticky!important;position:sticky!important;bottom:0;z-index:60;margin-top:14px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));box-sizing:border-box;border-top:1px solid transparent;border-radius:12px 12px 0 0;-webkit-transform:translateZ(0);transform:translateZ(0)}#sxHub .sxNav.lnNavPin,#lnHome .lnxNav.lnNavPin{-webkit-transform:translate3d(0,var(--ln-vv-dy,0px),0)!important;transform:translate3d(0,var(--ln-vv-dy,0px),0)!important}#lnTopBtn,#lnTransBack,#bmw-radio .bmw-launch{translate:0 var(--ln-vv-dy,0px)}#lnFloatNav{display:none;position:fixed;bottom:0;z-index:60;align-items:center;justify-content:space-between;gap:10px;box-sizing:border-box;padding:3px 12px calc(3px + env(safe-area-inset-bottom));background:rgba(16,20,52,.97);border-top:1px solid rgba(140,160,255,.35);border-radius:12px 12px 0 0;box-shadow:0 -6px 18px rgba(0,0,0,.45);-webkit-transform:translate3d(0,var(--ln-vv-dy,0px),0);transform:translate3d(0,var(--ln-vv-dy,0px),0)}#lnFloatNav.on{display:flex}#lnFloatNav .sxCtr{color:#dfe6ff;font-size:13px}#lnFloatNav .sxNb{flex:0 0 auto!important;width:auto!important;border:1px solid #73a8ff;background:#73a8ff;color:#fff;border-radius:4px;padding:4px 14px!important;min-height:30px!important;max-width:none!important;font-family:inherit;font-size:13px!important;font-weight:700;line-height:1.2;cursor:pointer}#lnFloatNav .sxNb:disabled{opacity:.35;cursor:default}#sxHub .sxNav.lnNavPin,#sxHub .sxNav{background:rgba(16,20,52,.97);border-top-color:rgba(140,160,255,.35);box-shadow:0 -6px 18px rgba(0,0,0,.45)}.lnNavPh{height:0}',
    ':where(#lnTabs,#lnHome,#lnPage,.lnRoot,.lnHeroBtns) button{width:auto}',
    '.lnHeroBtns .lnHeroTab{margin:0;font-size:11px!important;font-weight:600;line-height:1.25!important;padding:3px 9px!important;min-height:0;border-radius:14px;border:1px solid rgba(255,215,140,.55);background:rgba(20,16,30,.78);color:#f6e7c1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.45);white-space:nowrap}.lnHeroBtns .lnHeroTab.on{background:#f6e7c1;color:#1b1530}.lnHeroBtns .lnHeroTab[hidden]{display:none}.lnHeroBtns{gap:5px!important}#lnTransBack{width:auto!important;max-width:calc(100vw - 90px);right:auto!important;white-space:nowrap}.lnHeroBtns #bmFriendsSlot button,.lnHeroBtns #bmFriendsSlot a{min-width:0!important;width:auto!important;height:auto!important;min-height:0!important}#home #sxHub.sxHubHome,#home #usHub.usHubHome{margin-top:12px!important}#home #usHub.usHubHome>nav:first-child{margin-bottom:8px}.lnHeroBtns #bmsomAccountButton.lnAcctTop,.lnHeroBtns #bmFriendsSlot button,.lnHeroBtns #bmFriendsSlot a{font-size:11px!important;padding:3px 9px!important;line-height:1.25!important}#sxHub .sxHL .sxSwap,#usHub .usHL .usSwap{display:inline-flex!important;align-items:center;gap:8px!important;margin:10px 20px 0 0!important;vertical-align:middle}#sxHub .sxHL #sxSync{margin:10px 20px 0 0!important;vertical-align:middle}#sxHub .sxHL .sxSwap select,#usHub .usHL .usSwap select{margin:0!important}#sxHub .sxHL .sxSwap>span,#usHub .usHL .usSwap>span{margin:0 10px 0 0!important;display:inline-block}#sxHub .sxTitle .lnUnits{display:inline-block;margin-left:10px;padding:2px 9px;border-radius:999px;border:1px solid var(--line,#454367);font-size:12px;font-weight:600;vertical-align:middle;color:var(--mute,#aab)}#year3.lnSxOnly .lnY3Sx{display:none!important}#sxHub .sxNav{padding-top:3px!important;padding-bottom:calc(3px + env(safe-area-inset-bottom))!important;margin-top:10px!important}#sxHub .sxNav .sxNb,#usHub .usNb{padding:4px 14px!important;min-height:30px!important;font-size:13px!important}#usHub .usNav{margin-top:10px!important}#lnTabs{display:none!important}',
    '#lnHome .lnxTab[hidden],#lnHome .lnHost[hidden]{display:none!important}',
    '.lnTabsBox{background:#fff;color:#1d2530;border-radius:6px;padding:14px;font:400 13.5px/1.45 Arial,Helvetica,sans-serif}.lnTabsBox[hidden]{display:none}.lnTLes+.lnTLes{margin-top:26px}',
    '.lnTBan{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;background:#0e8a83;color:#fff;padding:7px 12px;font-size:16px;letter-spacing:.2px}.lnTBan b{text-transform:uppercase}.lnTBan i{font-size:12px;opacity:.9}',
    '.lnTH{margin:16px 0 8px;padding:0 0 3px;border-bottom:2px solid #0e8a83;color:#0e6f69;font:700 14px Arial,Helvetica,sans-serif;text-transform:uppercase}',
    '.lnTGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:10px 0;align-items:start}.lnTWide{grid-column:1/-1}@media (max-width:760px){.lnTGrid{grid-template-columns:minmax(0,1fr)}}',
    '.lnTCard{border:1px solid #b9dcd9;background:#fff;min-width:0}.lnTT{background:#0e8a83;color:#fff;font-weight:700;padding:5px 9px;font-size:13.5px}.lnTNote{margin:0;padding:6px 9px;font-size:12.5px;color:#41505c;font-style:italic;border-top:1px solid #d8ecea}',
    '.lnTScroll{overflow-x:auto;-webkit-overflow-scrolling:touch}.lnDT{width:100%;border-collapse:collapse}.lnDT th{background:#cdeeeb;color:#0e5f5a;text-align:left;padding:5px 8px;font-size:12.5px;font-weight:700;vertical-align:bottom}.lnDT td{padding:6px 8px;border-top:1px solid #e3eeed;vertical-align:top}.lnDT td.lnDT0{font-weight:700;color:#16202b;min-width:96px}',
    '.lnStar{color:#e9a400;font-weight:700}',
    '.lnFlow{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:12px 10px}.lnFA{display:flex;flex-direction:column;align-items:center;color:#0e8a83;font-size:20px;font-weight:700;line-height:1}.lnFA small{font-size:10.5px;color:#0e6f69;font-weight:700;margin-bottom:2px;text-align:center;max-width:90px}',
    '.lnFAlt{display:flex;flex-direction:column;gap:6px}.lnFN{border:1.5px solid #0e8a83;background:#e9f7f6;color:#0e5f5a;border-radius:7px;padding:7px 10px;font-weight:700;font-size:12.5px;text-align:center;max-width:220px}',
    '.lnFN-green{border-color:#3d9b5a;background:#eaf6ec;color:#256b3a}.lnFN-amber{border-color:#c9921b;background:#fff6df;color:#7a5600}.lnFN-red{border-color:#d0555e;background:#fdeced;color:#a52632}.lnFN-gray{border-color:#9aa6ae;background:#f3f5f6;color:#3d4851}.lnFN-dark{border-color:#0e8a83;background:#0e8a83;color:#fff}',
    '@media (max-width:760px){.lnFlow{flex-direction:column;align-items:stretch}.lnFA{transform:rotate(90deg);align-self:center}.lnFA small{transform:rotate(-90deg)}.lnFN{max-width:none}.lnFAlt{flex-direction:row}.lnFAlt>.lnFN{flex:1}}',
    '#lnTopBtn{position:fixed;right:16px;bottom:16px;z-index:9990;width:46px!important;height:46px;padding:0!important;border-radius:50%;border:1px solid rgba(231,192,120,.55);background:rgba(15,21,29,.92);color:#f5e8cf;font:700 22px/1 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer;opacity:0;pointer-events:none;transform:translateY(8px);transition:opacity .2s,transform .2s}#lnTopBtn.on{opacity:1;pointer-events:auto;transform:none}',
    '.lnFindBtn,.lnFind,.lnBar .lnPrev,.lnBar .lnNext{display:none!important}',
    '#lnHome{--p:#ffffff;--p2:#f6f8fb;--ink:#111827;--mute:#44566c;--line:#d8e0e9;--line2:#9fb3d2;--blue:#2a6db0;--blue2:#34539b;--navy:#0f2f57;--lbg:#e8efff;--lbd:#b9cdf0;--lfg:#2a4f8f;position:static!important;inset:auto!important;z-index:auto!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;background:transparent!important;padding:0!important;margin:0 0 16px!important;border-radius:0!important;color:var(--ink);font:15px/1.5 Arial,Helvetica,sans-serif}',
    'body.darkMode #lnHome{--p:#15143c;--p2:#191b20;--ink:#edefff;--mute:#b8bdc8;--line:#454367;--line2:#454367;--blue:#73a8ff;--blue2:#73a8ff;--navy:#0a092d;--lbg:rgba(77,141,255,.16);--lbd:rgba(77,141,255,.28);--lfg:#73a8ff}',
    '#lnHome button{font-family:Arial,Helvetica,sans-serif}#lnHome button:focus-visible,#lnHome select:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
    '#lnHome .lnxHead{display:grid;grid-template-columns:minmax(0,1fr) auto;border:1px solid var(--line);background:var(--p);border-radius:6px;overflow:hidden}',
    '#lnHome .lnxHL{padding:14px 16px}#lnHome .lnxTitle{margin:0;font:700 clamp(18px,2.6vw,23px)/1.2 Arial,Helvetica,sans-serif!important;color:var(--ink)!important;-webkit-text-fill-color:currentColor;letter-spacing:-.2px;text-transform:none}#lnHome .lnxHL p{margin:4px 0 0;color:var(--mute);font-size:12.5px}',
    '#lnHome .lnxHRow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}#lnHome .lnxSubj{display:flex;align-items:center;gap:8px;font:700 13px Arial,sans-serif;color:var(--ink)}#lnHome .lnxSubj select{min-width:220px;max-width:100%;background:var(--p);border:1px solid var(--line);color:var(--ink);border-radius:4px;padding:8px 10px;font:500 14px Arial,Helvetica,sans-serif;min-height:40px}',
    '#lnHome .lnxBand{background:linear-gradient(135deg,var(--navy),var(--blue2));color:#fff;font:900 clamp(20px,4vw,30px)/1 Arial,Helvetica,sans-serif;letter-spacing:.04em;display:grid;place-items:center;padding:0 20px;min-width:118px}',
    '#lnHome .lnxBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:9px 0 0}#lnHome .lnxBtns{display:flex;flex-wrap:wrap;gap:8px}',
    '#lnHome .lnxPill{background:var(--lbg);border:1px solid var(--lbd);color:var(--lfg);border-radius:4px;padding:7px 13px;font-weight:700;font-size:13.5px}#lnHome .lnxPill small{font-weight:500;opacity:.85;margin-left:8px;color:var(--mute);font-size:12.5px}',
    '#lnHome .lnxBtn{border:1px solid var(--line);background:var(--p);color:var(--ink);border-radius:4px;padding:8px 13px;font-weight:700;font-size:13px;min-height:38px;cursor:pointer;width:auto}#lnHome .lnxBtn:hover{border-color:var(--blue);color:var(--blue)}#lnHome .lnxBtn b{margin-left:6px;color:var(--lfg)}',
    '#lnHome .lnxTabs{display:flex;gap:6px;margin:12px 0 9px;flex-wrap:wrap}#lnHome .lnxTab{display:block;flex:1 1 140px;border:1px solid var(--line);background:var(--p);border-radius:4px 4px 0 0;padding:9px 11px;font:700 13.5px Arial,Helvetica,sans-serif;color:var(--mute);min-height:42px;cursor:pointer}',
    '#lnHome .lnxTab[aria-selected=true]{background:var(--lbg);border-color:var(--lbd);color:var(--lfg);box-shadow:inset 0 -3px 0 var(--blue)}',
    '#lnHome .lnxFiltBar{display:flex;align-items:center;gap:8px;margin:0 0 6px}#lnHome .lnxFilters{background:var(--p);border:1px solid var(--line);border-radius:6px;padding:6px 12px;margin:0 0 12px}#lnHome .lnxFilters[hidden]{display:none!important}',
    '#lnHome .lnxRow{display:flex;gap:10px;align-items:flex-start;padding:6px 0}#lnHome .lnxRow+.lnxRow{border-top:1px dashed var(--line)}#lnHome .lnxLab{flex:none;width:64px;font:700 10.5px Arial,Helvetica,sans-serif;color:var(--mute);padding-top:8px;letter-spacing:.06em;text-transform:uppercase}',
    '#lnHome .lnxChips{display:flex;flex-wrap:wrap;gap:6px;flex:1}#lnHome .lnxChip{line-height:1.3;border:1px solid var(--line);border-radius:4px;padding:5px 10px;font-size:12px;font-weight:700;background:var(--p2);color:var(--ink);min-height:30px;cursor:pointer;width:auto}#lnHome .lnxChip b{font-weight:700;margin-left:6px;color:var(--mute)}#lnHome .lnxChip.s-on{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}#lnHome .lnxChip.s-on b{color:var(--lfg)}',
    '#lnHome .lnxCard{background:var(--p);border:1px solid var(--line);border-radius:6px;margin:12px 0;padding:22px}#lnHome .lnNone{color:var(--ink);text-align:center}',
    '#lnHome .lnHost{margin:0}#lnHome .lnHost .lnBar{display:none!important}#lnHome .lnToc{top:70px!important;max-height:calc(100vh - 84px)!important}#lnHome .lnSec{scroll-margin-top:80px}',
    '#lnHome .lnxNav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 12px}#lnHome .lnxNb{border:1px solid var(--blue2);background:var(--blue2);color:#fff;border-radius:4px;padding:9px 18px;font-weight:700;min-height:42px;cursor:pointer;width:auto}#lnHome .lnxNb:disabled{opacity:.35;cursor:default}#lnHome .lnxCtr{font-weight:700;color:var(--mute);font-size:13.5px}',
    '#lnHome .lnxNav{position:-webkit-sticky!important;position:sticky!important;bottom:0;z-index:60}#lnHome .lnxNav.lnNavPin{position:-webkit-sticky!important;position:sticky!important;bottom:0;z-index:60;margin:0!important;padding:8px 12px calc(8px + env(safe-area-inset-bottom))!important;box-sizing:border-box;background:rgba(16,20,52,.96);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-top:1px solid rgba(140,160,255,.35);border-radius:12px 12px 0 0;box-shadow:0 -6px 18px rgba(0,0,0,.45)}#lnHome .lnxNav.lnNavPin .lnxCtr{color:#dfe6ff}',
    '@media(max-width:640px){#lnHome .lnxHead{grid-template-columns:1fr}#lnHome .lnxBand{order:-1;padding:9px;min-width:0}#lnHome .lnxChips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}#lnHome .lnxChip{flex:none;white-space:nowrap}#lnHome .lnxLab{width:52px}}',
    /* Dec 24: lesson first, side by side, lecture pins, slimmer Prev/Next */
    '.lnPin{font-style:normal;font-size:11px;margin-left:4px;vertical-align:1px}.lnArt .lnMkE{display:none!important}',
    '#lnHome .lnxLes{background:var(--p);border:1px solid var(--lbd);border-radius:8px;padding:8px 12px 10px;margin:4px 0 12px}#lnHome .lnxLes .lnxBar{margin:0}',
    '#lnHome .lnxHas,#lnHome .lnxPick{display:flex;align-items:center;gap:10px;margin-top:9px;flex-wrap:wrap}#lnHome .lnxPick[hidden]{display:none!important}#lnHome .lnxHasL{flex:none;font:700 10.5px Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}',
    '#lnHome .lnxLes .lnxTabs{margin:0;flex:1;gap:6px}#lnHome .lnxLes .lnxTab{flex:0 1 auto;border-radius:6px;padding:7px 13px;min-height:36px;font-size:13px}#lnHome .lnxLes .lnxTab b{font-weight:700;margin-left:4px;opacity:.7}#lnHome .lnxLes .lnxTab[hidden]{display:none!important}',
    '#lnHome .lnxLes .lnxTab.lnxSpec{border-style:dashed}#lnHome .lnxHint{margin:8px 0 2px;color:var(--mute);font-size:13px}#lnHome .lnxSideB[aria-pressed=true]{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}',
    '#lnHome .lnxSide{display:grid;grid-template-columns:250px minmax(0,1fr);gap:10px;margin:0 0 12px}#lnHome .lnxSide[hidden]{display:none!important}',
    '#lnHome .lnxUToc{position:sticky;top:64px;align-self:start;max-height:calc(100vh - 150px);overflow:auto;background:#fff;color:#111;border:1px solid #cfd8dc;border-radius:6px;padding:6px 4px;font:13px/1.35 Arial,Helvetica,sans-serif}#lnHome .lnxUToc[hidden]{display:none!important}',
    '#lnHome .lnxUTocH{font-weight:700;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#006d6d;padding:4px 8px 6px;border-bottom:1px solid #e3e8ea;margin-bottom:4px}',
    '#lnHome .lnxUToc a{display:flex;align-items:baseline;gap:4px;padding:5px 8px;border-radius:4px;color:#111!important;text-decoration:none!important;font-weight:700}#lnHome .lnxUToc a:hover{background:#e7f4f4}#lnHome .lnxUToc a.l2{padding-left:18px;font-weight:400}#lnHome .lnxUToc a.l3{padding-left:28px;font-weight:400;font-size:12.5px;color:#333!important}',
    '#lnHome .lnxTags{margin-left:auto;display:inline-flex;gap:2px;flex:none}#lnHome .lnxTagc{display:inline-block;font:700 9.5px/15px Arial,Helvetica,sans-serif;padding:0 4px;border-radius:3px;background:#e3f1f1;color:#006d6d;margin-right:4px}#lnHome .lnxTags .lnxTagc{margin:0}',
    '#lnHome .lnxCols{display:flex;gap:10px;overflow-x:auto;min-width:0}#lnHome .lnxCol{flex:1 1 0;min-width:240px;background:#fff;color:#111;border:1px solid #cfd8dc;border-radius:6px;display:flex;flex-direction:column;overflow:hidden}',
    '#lnHome .lnxColH{font:700 12.5px Arial,Helvetica,sans-serif;padding:7px 10px;border-bottom:1px solid #dde4e6;background:#eef7f7;color:#006d6d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#lnHome .lnxColB{overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;height:calc(100vh - 190px);min-height:320px}#lnHome .lnxColB .lnBar,#lnHome .lnxColB .lnToc,#lnHome .lnxColB .lnHead{display:none!important}#lnHome .lnxColB .lnBody{display:block!important}#lnHome .lnxColB .lnArt{padding:10px 14px!important}',
    /* side by side: type scales with the column, so two or three narrow columns still read cleanly */
    '#lnHome .lnxColB{container-type:inline-size}#lnHome .lnxColB .lnArt{font-size:clamp(12.5px,3.6cqi,15.5px)!important;line-height:1.5!important}',
    '#lnHome .lnxColB .lnArt li,#lnHome .lnxColB .lnArt p,#lnHome .lnxColB .lnArt td,#lnHome .lnxColB .lnArt th{font-size:inherit!important;line-height:inherit!important}',
    '#lnHome .lnxColB .lnArt h3,#lnHome .lnxColB .lnH1{font-size:clamp(14px,4.6cqi,19px)!important;line-height:1.25!important;padding:6px 10px!important;margin:12px 0 8px!important;letter-spacing:.02em!important}',
    '#lnHome .lnxColB .lnArt h4,#lnHome .lnxColB .lnH2{font-size:clamp(12.5px,3.9cqi,16px)!important;line-height:1.3!important;padding:4px 8px!important;margin:10px 0 6px!important}#lnHome .lnxColB .lnArt h5,#lnHome .lnxColB .lnH3,#lnHome .lnxColB .lnH4{font-size:clamp(12px,3.6cqi,15px)!important;margin:8px 0 4px!important}',
    '#lnHome .lnxColB .lnArt table{width:100%!important;min-width:0!important;table-layout:auto!important;font-size:.92em!important}#lnHome .lnxColB .lnArt td,#lnHome .lnxColB .lnArt th{padding:5px 7px!important;word-break:break-word}#lnHome .lnxColB .lnTblW{overflow-x:auto;max-width:100%}',
    '#lnHome .lnxColB .lnArt img{max-width:100%!important;height:auto!important}#lnHome .lnxColB .lnArt figure{margin:8px 0!important;max-width:100%!important}#lnHome .lnxColB .lnArt ul,#lnHome .lnxColB .lnArt ol{padding-left:1.2em!important}',
    '@media(max-width:979px){#lnHome .lnxSide{grid-template-columns:1fr}#lnHome .lnxUToc{position:static;max-height:34vh}#lnHome .lnxCol{min-width:82vw}#lnHome .lnxColB{height:70vh}}',
    '#lnHome .lnxNb{padding:4px 14px!important;min-height:30px!important;font-size:13px!important}#lnHome .lnxNav{margin:8px 0!important}#lnHome .lnxNav.lnNavPin{padding:4px 10px calc(4px + env(safe-area-inset-bottom))!important}#lnHome .lnxCtr{font-size:12.5px!important}',
    '#bmw-radio .bmw-launch{bottom:calc(var(--ln-nav-h,0px) + 12px + env(safe-area-inset-bottom,0px))!important;width:40px!important;height:40px!important}',
    '#lnTopBtn{bottom:calc(var(--ln-nav-h,0px) + 12px + env(safe-area-inset-bottom,0px))!important;top:auto!important}',
    '#lnTransBack{position:fixed;left:76px;bottom:calc(var(--ln-nav-h,0px) + 12px + env(safe-area-inset-bottom,0px));z-index:2147400001;border:1px solid #80c5c5;background:#008b8b;color:#fff;border-radius:999px;padding:7px 14px;font:700 13px Arial,Helvetica,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}',
    '#savedProgressHome,.nrCont{display:none!important}',
    '#lnHome .lnArt{box-shadow:none!important;border:0!important;border-radius:0!important;max-width:none!important}#lnHome .lnHead{border-radius:0!important;box-shadow:none!important}#lnHome .lnToc{border-radius:0!important}',
    '#home .homeHeader{margin-bottom:0!important}#home .homeHeader+*:empty{display:none!important}',
    '#lnHome .lnHost .lnHead,#lnHome .lnBookHead{display:none!important}',
    '#lnHome .lnxChips{flex-wrap:nowrap!important;overflow-x:auto;padding-bottom:3px;scrollbar-width:thin}#lnHome .lnxChip{flex:none;white-space:nowrap}#lnHome .lnxRow{padding:5px 0;align-items:center}#lnHome .lnxLab{padding-top:0}',
    '#lnHome .lnBookTabs{flex-wrap:nowrap!important;overflow-x:auto;gap:6px;margin:0 0 10px;padding:8px 10px;background:var(--p);border:1px solid var(--line);border-radius:6px;scrollbar-width:thin}',
    '#lnHome .lnBookTab,#lnHome .lnBookOpen{flex:none;white-space:nowrap;border:1px solid var(--line)!important;border-radius:4px!important;background:var(--p2)!important;color:var(--ink)!important;font:700 12.5px Arial,Helvetica,sans-serif!important;padding:6px 11px!important;min-height:32px;width:auto}',
    '#lnHome .lnBookTab.on{background:var(--lbg)!important;border-color:var(--lbd)!important;color:var(--lfg)!important}#lnHome .lnBookOpen{margin-left:auto;display:inline-flex;align-items:center}',
    '#lnHome .lnxPill small{white-space:normal}',
    '.lnHomeTH{display:flex;align-items:baseline;gap:12px;margin:18px 0 8px;padding-bottom:8px;border-bottom:1px solid rgba(231,192,120,.35)}.lnHomeTH span{font:500 clamp(22px,2.4vw,30px)/1.2 "Cinzel",Georgia,serif;color:#f5e8cf}.lnHomeTH small{font:600 12px "DM Sans",Arial,sans-serif;color:#a9a698;letter-spacing:.06em}',
    '.lnOpenCard{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;color:#111;border:1px solid #80c5c5;border-left:5px solid #008b8b;border-radius:10px;padding:12px 14px}.lnOpenCard b{display:block;font:700 16px/1.3 Poppins,Arial,sans-serif;color:#006d6d}.lnOpenCard span{font-size:13px;color:#555}',
    '.lnOpenCard .lnOpenNotes{background:#008b8b!important;color:#fff!important;border-color:#008b8b!important}',
    '.lnRoot .lnHead h2{-webkit-text-fill-color:#111!important;background:none!important;opacity:1!important}',
    ':is(#lnPage,#lnHome) .lnTop .lnBack{background:#fff!important;color:#006d6d!important;border:1px solid #80c5c5!important}',
    '.lnRoot.lnEx{background:#fff;color:#111;border:1px solid #80c5c5;border-left:4px solid #008b8b;border-radius:6px}',
    '.lnRoot.lnEx .lnExH{color:#006d6d;font-family:Poppins,Arial,sans-serif}',
    'a.lnExH{display:block;text-decoration:none!important;cursor:pointer}a.lnExH:hover,a.lnExH:active{text-decoration:underline!important}',
    '.sxWhy .lnLinkRow .lnLink,.sxXp .lnLinkRow .lnLink,.sxRat .lnLinkRow .lnLink{border:0;background:none;padding:0;margin:6px 0 0;border-radius:0;color:#5fd3c5!important;font:700 12.5px/1.35 system-ui,sans-serif!important}.sxWhy .lnLinkRow .lnLink:hover{text-decoration:underline!important}',
    '.lnRoot.lnEx .lnArt{box-shadow:none;padding:0;background:none}',
    '.lnRoot.lnEx .lnOrig{color:#444}',
    '@media(max-width:640px){.lnRoot .lnTbl.lnStack td[data-th]::before{color:#006d6d}.lnRoot .lnTbl.lnStack td.lnC0{background:#80c5c5;text-align:left}.lnRoot .lnHead{padding-right:90px}.lnRoot .lnHead::after{width:100px;font-size:24px}}'
  ].join('\n');
  function addCss() {
    if (document.getElementById('lnCss')) return;
    if (!document.getElementById('lnFont')) { var lk = document.createElement('link'); lk.id = 'lnFont'; lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@500;700;800&display=swap'; (document.head || document.documentElement).appendChild(lk); }
    var st = document.createElement('style'); st.id = 'lnCss'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- rich text ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rich(s) {
    var h = esc(s);
    h = h.replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/(^|[\s(\u201c"'\-\u2013\u2014\/>\u27e7])_([^_]+?)_(?=$|[\s).,;:!?\u201d"'\-\u2013\u2014\/<\u27e6])/g, '$1<em>$2</em>');
    h = h.replace(/\u27e6([a-z])\u27e7([\s\S]*?)\u27e6\/\1\u27e7/g, '<span class="lnC-$1">$2</span>').replace(/\u27e6\/?[a-z]\u27e7/g, '');
    h = h.replace(/\*\*/g, '').replace(/\u2217/g, '*');
    h = h.replace(/^((?:\s*<[^>]+>)*)\s*[\u25cf\u25cb\u25a0\u25aa\u2022]\s*/, '$1');
    return h;
  }
  function plain(s) { return String(s || '').replace(/\u27e6\/?[a-z]\u27e7/g, '').replace(/\*\*|(^|\s)_|_(\s|$)/g, ' ').replace(/\u2217/g, '*'); }
  var DRUG = /\b([A-Za-z][a-z]{2,}(?:olol|alol|pril|sartan|dipine|azole|mycin|micin|cillin|cycline|floxacin|oxacin|ciclovir|clovir|navir|tegravir|buvir|asvir|previr|vudine|fovir|mivir|mab|tinib|zumab|ximab|tidine|prazole|statin|parin|xaban|gatran|gliflozin|gliptin|glitazone|glinide|triptan|setron|zolam|zepam|barbital|tropium|terol|olone|asone|nisone|afil|lukast|profen|fenac|coxib|tadine|lukast|lamide|thiazide|semide|plase|dronate|pramine|triptyline|oxetine|peridol|apine|idone|ipiprazole|caine|curonium)\b)/g;
  function drugTint(h) {
    return h.replace(/(^|>)([^<]+)/g, function (m, a, txt) {
      return a + txt.replace(DRUG, function (w) { return /^(histamine|thiamine|catecholamine|glutamine|methylamine|monoamine|biogenic|ethylamine|amine)$/i.test(w) ? w : '<span class="lnDrug">' + w + '</span>'; });
    });
  }
  var ABBR = /(?:\b(?:e\.g|i\.e|vs|Dr|Drs|approx|etc|Fig|No|St|Mr|Ms|Inc|ca|cf|min|max|wk|wks|yr|yrs|mg|mcg|mL|al)\.|\b[A-Z]\.|\d\.)$/;
  function sentences(t) {
    t = String(t || '');
    var parts = [], cur = '', re = /([.!?])(\s+)(?=[A-Z\u201c"(\u2022*_])/g, last = 0, m;
    while ((m = re.exec(t))) {
      var piece = t.slice(last, m.index + 1);
      cur += piece; last = m.index + 1 + m[2].length;
      if (ABBR.test(cur.trim())) { cur += m[2]; continue; }
      parts.push(cur.trim()); cur = '';
    }
    cur += t.slice(last); if (cur.trim()) parts.push(cur.trim());
    var ok = parts.length > 1 && parts.every(function (x) { return ((x.match(/\*\*/g) || []).length % 2) === 0 && (x.match(/\u27e6[a-z]\u27e7/g) || []).length === (x.match(/\u27e6\/[a-z]\u27e7/g) || []).length && x.length > 12; });
    return ok ? parts : [t];
  }
  function longSplit(t, lim) { return String(t || '').length > (lim || 200) ? sentences(t) : [t]; }

  /* ---------- render ---------- */
  /* an empty bullet is dropped; if it held sub-bullets, they take its place */
  function flatItems(items) {
    var flat = [];
    (items || []).forEach(function (it) { var e = !plain(it.x || '').replace(/[\s\u25cf\u25cb\u25a0\u2022\u25aa]/g, ''); if (e && (it.k || []).length) flat = flat.concat(flatItems(it.k)); else if (!e) flat.push(it); });
    return flat;
  }
  function ulHtml(items, top, sec, ctr) {
    var h = '<ul>';
    items = flatItems(items);
    items.forEach(function (it) {
      var attr = '';
      if (top) { var u = sec + '.' + (ctr.n++); attr = ' class="lnU" id="u-' + u + '" data-u="' + u + '"'; }
      var ss = longSplit(it.x, 190), kids = it.k || [];
      if (ss.length > 1) kids = ss.slice(1).map(function (x) { return { x: x }; }).concat(kids);
      h += '<li' + attr + '>' + rich(ss[0]) + (kids.length ? ulHtml(kids, false) : '') + '</li>';
    });
    return h + '</ul>';
  }
  function cellHtml(cell) {
    // cell: [[level, text], ...] -> paragraphs + nested lists
    var h = '', stack = [];
    cell = cell || [];
    function closeTo(l) { while (stack.length > l) { h += '</li></ul>'; stack.pop(); } }
    /* a plain line beside bullets is a bullet too, unless it is a label (ends with a colon, bold or all caps) */
    var hasB = cell.some(function (p) { return p[0] > 0; });
    cell = cell.map(function (p) {
      if (!hasB || p[0]) return p;
      var t = String(p[1]).trim(), pt = plain(t).trim();
      if (/:$/.test(pt) || /^\*\*[\s\S]*\*\*$/.test(t) || (pt === pt.toUpperCase() && /[A-Z]/.test(pt))) return p;
      return [1, p[1]];
    });
    cell = cell.filter(function (p) { return plain(String(p[1] || '')).replace(/[\s\u25cf\u25cb\u25a0\u2022\u25aa]/g, ''); });
    /* close up skipped levels (a level-3 line right under a level-1 line becomes level 2) */
    var lvs = [];
    cell = cell.map(function (p) {
      if (!p[0]) { lvs = []; return p; }
      while (lvs.length && lvs[lvs.length - 1] >= p[0]) lvs.pop();
      lvs.push(p[0]);
      return [lvs.length, p[1]];
    });
    cell.forEach(function (p) {
      var lv = p[0], tx = rich(p[1]);
      if (!lv) { closeTo(0); var cs = longSplit(p[1], 140); h += cs.length > 1 ? '<ul class="lnCellL">' + cs.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>' : '<div class="lnCellP">' + tx + '</div>'; return; }
      if (stack.length < lv) { while (stack.length < lv) { h += '<ul><li>'; stack.push(1); } h += tx; return; }
      closeTo(lv); h += '</li><li>' + tx;
    });
    closeTo(0);
    return h;
  }
  function isBoldCell(cell) { return !!cell && cell.length && cell.every(function (p) { return !p[0] && /^\*\*[\s\S]*\*\*$/.test(String(p[1]).trim()); }); }
  function tableHtml(b, sec, ctr) {
    var rows = b.r || [];
    var ncol = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
    /* a first row with one bold cell is the table's title: show it across the top, then read the header from the next row */
    if (ncol > 1 && rows.length > 2 && !(b.rs || []).some(function (x) { return x[0] === 0; })) {
      var f0 = rows[0].filter(function (c) { return c && c.length; });
      if (f0.length === 1 && isBoldCell(f0[0])) {
        var inner = tableHtml({ t: 'tbl', r: rows.slice(1), rs: (b.rs || []).map(function (x) { return [x[0] - 1, x[1], x[2]]; }), c: b.c }, sec, ctr);
        return inner.replace(/(<table class="[^"]*">)/, '$1<caption class="lnTCap">' + f0[0].map(function (p) { return rich(String(p[1]).replace(/^\*\*|\*\*$/g, '')); }).join('<br>') + '</caption>');
      }
    }
    var rs = {}; (b.rs || []).forEach(function (x) { rs[x[0] + ',' + x[1]] = x[2]; });
    if (ncol <= 1) {
      var h = '<div class="lnBox lnU" id="u-' + sec + '.' + ctr.n + '" data-u="' + sec + '.' + (ctr.n++) + '">';
      rows.forEach(function (r) {
        var c = r[0] || [];
        if (isBoldCell(c) && c.length === 1) h += '<div class="lnBoxT">' + rich(String(c[0][1]).replace(/^\*\*|\*\*$/g, '')) + '</div>';
        else h += cellHtml(c);
      });
      return h + '</div>' + (b.c ? '<div class="lnCap">' + rich(b.c) + '</div>' : '');
    }
    var hasHead = rows.length > 1 && !(b.rs || []).some(function (x) { return x[0] === 0; }) &&
      rows[0].every(function (c) { return c && (!c.length || isBoldCell(c)); }) && rows[0].some(function (c) { return c && c.length; });
    var stack = hasHead && !(b.rs || []).length;
    var heads = hasHead ? rows[0].map(function (c) { return (c || []).map(function (p) { return plain(p[1]).trim(); }).join(' '); }) : [];
    if (heads.filter(function (x) { return x; }).length < 2) heads = [];
    var out = '<div class="lnTblW"><table class="lnTbl' + (stack ? ' lnStack' : '') + '">';
    if (hasHead) out += '<thead><tr>' + rows[0].map(function (c) { return '<th>' + c.map(function (p) { return rich(p[1]); }).join('<br>') + '</th>'; }).join('') + '</tr></thead>';
    out += '<tbody>';
    rows.forEach(function (r, ri) {
      if (hasHead && ri === 0) return;
      var u = sec + '.' + (ctr.n++);
      var live = r.filter(function (c) { return c !== null; });
      var filled = live.filter(function (c) { return c.length; });
      var only = filled.length === 1 ? filled[0] : null, simple = only && only.every(function (p) { return !p[0]; }) && plain(only.map(function (p) { return p[1]; }).join(' ')).length <= 90;
      if (live.length === r.length && only && r.length > 1 && !simple && r[0] === only) {
        out += '<tr class="lnU" id="u-' + u + '" data-u="' + u + '"><td colspan="' + ncol + '" class="lnRowF">' + cellHtml(only) + '</td></tr>';
        return;
      }
      if (live.length === r.length && only && r.length > 1 && simple && ((r[0] && r[0].length) || isBoldCell(only))) {
        out += '<tr class="lnU" id="u-' + u + '" data-u="' + u + '"><td colspan="' + ncol + '" class="lnRowH">' + cellHtml(filled[0]) + '</td></tr>';
        return;
      }
      out += '<tr class="lnU" id="u-' + u + '" data-u="' + u + '">';
      r.forEach(function (c, ci) {
        if (c === null) return;
        var span = rs[ri + ',' + ci];
        out += '<td' + (ci === 0 ? ' class="lnC0"' : '') + (span > 1 ? ' rowspan="' + span + '"' : '') + (stack && ci > 0 && heads[ci] ? ' data-th="' + esc(heads[ci]) + '"' : '') + '>' + cellHtml(c) + '</td>';
      });
      if (r.length < ncol) out += '<td colspan="' + (ncol - r.length) + '"></td>';
      out += '</tr>';
    });
    out += '</tbody></table></div>';
    if (b.c) out += '<div class="lnCap">' + rich(b.c) + '</div>';
    return out;
  }
  function blockHtml(b, sec, ctr, imgBase) {
    var u = sec + '.' + ctr.n;
    switch (b.t) {
      case 'ul': return ulHtml(b.it || [], true, sec, ctr);
      case 'p': ctr.n++; var ps = longSplit(b.x, 180); return ps.length > 1 ? '<ul class="lnU lnPs" id="u-' + u + '" data-u="' + u + '">' + ps.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>' : '<p class="lnU" id="u-' + u + '" data-u="' + u + '">' + rich(b.x) + '</p>';
      case 'lab': ctr.n++; return '<div class="lnLab lnU" id="u-' + u + '" data-u="' + u + '">' + rich(b.x) + '</div>';
      case 'note': ctr.n++; return '<div class="lnNote lnU" id="u-' + u + '" data-u="' + u + '">' + rich(b.x) + '</div>';
      case 'cap': return '<div class="lnCap">' + rich(b.x) + '</div>';
      case 'tbl': return tableHtml(b, sec, ctr);
      case 'fig': ctr.n++; return '<figure class="lnFig lnU" id="u-' + u + '" data-u="' + u + '"><img loading="lazy" decoding="async" src="' + imgBase + esc(b.s) + '" width="' + (b.w || '') + '" height="' + (b.h || '') + '" alt="' + esc(plain(b.c) || 'Figure') + '">' + (b.c ? '<figcaption>' + rich(b.c) + '</figcaption>' : '') + '</figure>';
      case 'eq': return '<img class="lnEq" loading="lazy" decoding="async" src="' + imgBase + esc(b.s) + '" width="' + Math.round((b.w || 0) / 2) + '" height="' + Math.round((b.h || 0) / 2) + '" alt="Formula">';
      default: return '';
    }
  }
  var SUBJ_LAB = { OPHTHA: 'OPHTHALMOLOGY', ENT: 'ENT', RADIO: 'RADIOLOGY', REHAB_MED: 'REHABILITATION MEDICINE', MED_NUTRITION: 'MEDICAL NUTRITION', DERMA: 'DERMATOLOGY', MED_2: 'MEDICINE II', SURG_2: 'SURGERY II', CLIN_EP_3: 'CLINICAL EPIDEMIOLOGY 3', LEGAL_MED: 'LEGAL MEDICINE', PHARMA: 'PHARMACOTHERAPEUTICS', PATHO: 'PATHOLOGY', MED1: 'MEDICINE I', MCB: 'MICROBIOLOGY', SURG: 'SURGERY', PARA: 'PARASITOLOGY', BEHMED: 'BEHAVIORAL MEDICINE', 'CLIN EPI': 'CLINICAL EPIDEMIOLOGY', ETH: 'MEDICAL ETHICS', ANES: 'ANESTHESIOLOGY' }, SUBJ_ABBR = { PHARMA: 'PHA', PATHO: 'PTL', MED1: 'MED', MCB: 'MCB', SURG: 'SUR', PARA: 'PAR', BEHMED: 'BEH', 'CLIN EPI': 'EPI', ETH: 'ETH', ANES: 'ANE' };
  function abbrOf(subj) { return SUBJ_ABBR[subj] || String(subj || '').slice(0, 3); }
  function labOf(subj) { return SUBJ_LAB[subj] || String(subj || ''); }
  /* Robbins 10e chapters for each Patho lesson (own study notes only, no book file) */
  var PBOOK = {"cell":[[2,"Cell Injury, Cell Death, and Adaptations"]],"hemo":[[4,"Hemodynamic Disorders, Thromboembolism, and Shock"]],"inflam":[[3,"Inflammation and Repair"]],"immune":[[6,"Diseases of the Immune System"]],"neo":[[7,"Neoplasia"]],"gen":[[5,"Genetic Disorders"],[10,"Diseases of Infancy and Childhood"]],"hn":[[16,"Head and Neck"]],"inf":[[8,"Infectious Diseases"]],"cns":[[28,"The Central Nervous System"],[27,"Peripheral Nerves and Skeletal Muscles"]],"pulmo":[[15,"The Lung"]],"cardio":[[12,"The Heart"],[11,"Blood Vessels"]],"env":[[9,"Environmental and Nutritional Diseases"]],"bone":[[26,"Bones, Joints, and Soft Tissue Tumors"]],"heme":[[14,"Red Blood Cell and Bleeding Disorders"],[13,"White Blood Cells, Lymph Nodes, Spleen, and Thymus"]],"gi1":[[17,"The Gastrointestinal Tract"]],"gi2":[[18,"Liver and Gallbladder"],[19,"The Pancreas"]],"breast":[[23,"The Breast"]],"fgt":[[22,"The Female Genital Tract"]],"renal":[[20,"The Kidney"]],"mgt":[[21,"The Lower Urinary Tract and Male Genital System"]],"endo":[[24,"The Endocrine System"]]};
  var BOOKNAME = { PHARMA: 'Katzung', PATHO: 'Robbins' };
  var KSHORT = { 2: 'Receptors & PD', 3: 'PK/PD & Dosing', 4: 'Drug Metabolism', 5: 'Pharmacogenomics', 6: 'Autonomic Basics', 7: 'Cholinergic Agonists', 8: 'Cholinergic Blockers', 9: 'Adrenergic Agonists', 10: 'Adrenergic Blockers', 11: 'Antihypertensives', 12: 'Vasodilators & Angina', 13: 'Heart Failure', 14: 'Antiarrhythmics', 15: 'Diuretics', 16: 'Histamine & Serotonin', 17: 'Vasoactive Peptides', 18: 'Eicosanoids', 20: 'Asthma & COPD', 22: 'Sedative-Hypnotics', 24: 'Antiseizure', 25: 'General Anesthetics', 26: 'Local Anesthetics', 28: 'Parkinsonism', 29: 'Antipsychotics & Lithium', 30: 'Antidepressants', 31: 'Opioids', 34: 'Coagulation', 35: 'Dyslipidemia', 36: 'NSAIDs, DMARDs & Gout', 38: 'Thyroid', 39: 'Corticosteroids', 40: 'Gonadal Hormones', 41: 'Diabetes Drugs', 42: 'Bone Minerals', 43: 'Beta-Lactams', 44: 'Tetracyclines & Macrolides', 45: 'Aminoglycosides', 46: 'Sulfonamides & Quinolones', 47: 'Antimycobacterials', 48: 'Antifungals', 49: 'Antivirals', 50: 'Other Antimicrobials', 51: 'Antimicrobial Use', 52: 'Antiprotozoals', 53: 'Antihelminthics', 54: 'Cancer Chemotherapy', 56: 'Toxicology Basics', 57: 'Heavy Metals', 58: 'Poisoned Patient', 59: 'Perinatal & Pediatric', 60: 'Geriatric', 61: 'Dermatologic', 62: 'GI Drugs', 66: 'Prescribing' };
  function chShort(subj, c) { if (subj === 'PHARMA' && KSHORT[c[0]]) return KSHORT[c[0]]; var t = String(c[1] || ''); return t.length > 30 ? t.slice(0, 28).replace(/\s+\S*$/, '') + '\u2026' : t; }
  function bookOf(L) {
    var subj = L.subject || 'PHARMA', map = subj === 'PHARMA' ? BOOK : subj === 'PATHO' ? PBOOK : null;
    if (!map) return [];
    var seen = {}, out = [];
    (L.slugs || [L.slug]).forEach(function (sl) { (map[sl] || []).forEach(function (c) { if (!seen[c[0]]) { seen[c[0]] = 1; out.push(c); } }); });
    return out;
  }
  function wireBook(root, L) {
    var b = root.querySelector('.lnBookBtn'); if (!b) return;
    var chs = bookOf(L), box = null;
    function show(i) {
      box.querySelectorAll('.lnBookTab').forEach(function (t, k) { t.classList.toggle('on', k === i); });
      var op = box.querySelector('.lnBookOpen'), bn = BOOKNAME[L.subject || 'PHARMA'] || 'book';
      if (chs[i][2]) { op.style.display = ''; op.href = 'https://drive.google.com/file/d/' + chs[i][2] + '/view'; } else op.style.display = 'none';
      var art = box.querySelector('.lnBookArt');
      art.innerHTML = '<p class="lnBookWait">Loading\u2026</p>';
      getLesson(L.subject || 'PHARMA', 'book/ch' + chs[i][0]).then(function (B) {
        var ctr, html = '<div class="lnBookHead">Chapter ' + chs[i][0] + ' \u00b7 ' + esc(B.title) + '</div>';
        (B.sections || []).forEach(function (s) {
          var lvl = Math.min(4, s.l || 1), tag = lvl === 1 ? 'h3 class="lnH1"' : 'h4 class="lnH2"'; ctr = { n: 0 };
          html += '<section class="lnSec lnL' + lvl + '" id="s-' + esc(s.id) + '"><' + tag + '><span class="lnNum">' + esc(s.n) + '</span>' + esc(s.t) + '</' + tag.split(' ')[0] + '>' +
            (s.b || []).map(function (b) { return blockHtml(b, s.id, ctr, BASE); }).join('') + '</section>';
        });
        art.innerHTML = html;
      }).catch(function () {
        art.innerHTML = chs[i][2] ? '<iframe class="lnBookF" title="' + bn + ' chapter" loading="lazy" src="https://drive.google.com/file/d/' + chs[i][2] + '/preview"></iframe>' : '<p class="lnBookWait">Notes for this chapter are still being written.</p>';
      });
      try { sIV(box, { block: 'start' }); } catch (e) {}
    }
    b.onclick = function () {
      var on = !root.classList.contains('lnBookOn');
      if (on && !box) {
        box = document.createElement('div'); box.className = 'lnBook';
        box.innerHTML = '<div class="lnBookTabs">' + chs.map(function (c, k) { return '<button type="button" class="lnBookTab" data-i="' + k + '" title="' + esc(c[1]) + '">Ch ' + c[0] + ' \u00b7 ' + esc(chShort(L.subject || 'PHARMA', c)) + '</button>'; }).join('') +
          '<a class="lnBookOpen" target="_blank" rel="noopener">Book PDF \u2197</a></div><article class="lnArt lnBookArt"></article>';
        box.querySelector('.lnBookTabs').onclick = function (e) { var t = e.target.closest('.lnBookTab'); if (t) show(+t.getAttribute('data-i')); };
        root.querySelector('.lnBody').appendChild(box); show(0);
      }
      root.classList.toggle('lnBookOn', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? '\ud83d\udcd6 Back to trans' : '\ud83d\udcd5 Book';
    };
  }
  /* 2026-12-24: the trans team's References, Leader/Editor initials and Freedom Wall at the end of a lesson
     stay in the files but are not shown. Blocks are still rendered (inside a hidden box) so the numbering
     of later marked units does not shift; hiding stops at the next real heading, such as an Appendix. */
  var END_START = /^(references?|freedom\s*wall)\b/i, END_PART = /^(references?|freedom\s*wall|leaders?|editors?)\b/i;
  function endMatter(bs, one) {
    var out = '', hide = '', on = false;
    bs.forEach(function (b) {
      var lab = b && b.t === 'lab' ? String(b.x || '').replace(/[*_]/g, '').trim() : null;
      if (!on && lab !== null && END_START.test(lab)) on = true;
      else if (on && lab !== null && !END_PART.test(lab)) { out += '<div class="lnEndMatter" hidden>' + hide + '</div>'; hide = ''; on = false; }
      if (on) hide += one(b); else out += one(b);
    });
    if (hide) out += '<div class="lnEndMatter" hidden>' + hide + '</div>';
    return out;
  }
  function lessonHtml(L) {
    var imgBase = BASE + L.subject + '/img/' + L.slug + '/';
    var toc = '', art = '';
    (L.sections || []).forEach(function (s) {
      var lvl = Math.min(4, s.l || 1);
      if (s.id !== 'intro' || s.t !== 'Overview') toc += '<a class="l' + lvl + '" href="#" data-go="' + esc(s.id) + '">' + (s.n ? '<span class="lnNum">' + esc(s.n) + '</span>' : '') + esc(titleCase(s.t)) + '</a>';
      var tag = lvl === 1 ? 'h3 class="lnH1"' : lvl === 2 ? 'h4 class="lnH2"' : lvl === 3 ? 'h5 class="lnH3"' : 'h5 class="lnH4"';
      var ctr = { n: 0 };
      art += '<section class="lnSec lnL' + lvl + '" id="s-' + esc(s.id) + '" data-sec="' + esc(s.id) + '">' +
        (s.id === 'intro' && s.t === 'Overview' ? '' : '<' + tag + '>' + (s.n ? '<span class="lnNum">' + esc(s.n) + '</span>' : '') + esc(titleCase(s.t)) + '</' + tag.split(' ')[0] + '>') +
        endMatter(s.b || [], function (b) { return blockHtml(b, s.id, ctr, s._slug ? BASE + L.subject + '/img/' + s._slug + '/' : imgBase); }) + '</section>';
    });
    var meta = [L.lecturer, L.date, L.batch ? 'Batch ' + L.batch + ' trans' : ''].filter(Boolean).join(' \u00b7 ');
    return '<div class="lnHead" data-lab="' + esc(labOf(L.subject || 'PHARMA')) + '" data-abbr="' + esc(abbrOf(L.subject || 'PHARMA')) + '"><h2 class="lnTitle" style="color:#111!important;-webkit-text-fill-color:#111!important;opacity:1!important;background:none!important;text-shadow:none!important">' + esc(L.title) + '</h2><div class="lnMeta">' + esc(meta) + '</div></div>' +
      '<div class="lnBar"><button type="button" class="lnBtn lnTocBtn">\u2630 Contents</button>' +
      (bookOf(L).length ? '<button type="button" class="lnBtn lnBookBtn" aria-pressed="false" title="Read study notes for the matching textbook chapter">\ud83d\udcd5 Book</button>' : '') +
      '<button type="button" class="lnBtn lnHYBtn" aria-pressed="false" title="Show only the parts asked in 2029 or 2028 or stressed in lecture">\u2605 High yield</button>' +
      '<button type="button" class="lnBtn lnFindBtn" title="Search these notes" aria-label="Search these notes">\ud83d\udd0e</button>' +
      '<label class="lnFind"><input type="search" placeholder="Find in these notes" aria-label="Find in these notes"><span class="lnCnt"></span><button type="button" class="lnFindX" aria-label="Close search">\u2715</button></label>' +
      '<button type="button" class="lnBtn lnPrev" title="Previous match">\u2191</button><button type="button" class="lnBtn lnNext" title="Next match">\u2193</button>' +
      '<button type="button" class="lnBtn lnTopBtn" title="Back to the top">\u2912 Top</button></div>' +
      '<div class="lnBody"><nav class="lnToc" hidden aria-label="Contents">' + toc + '</nav><article class="lnArt">' + art + '</article></div>';
  }
  var SMALL = /^(and|or|of|the|in|on|to|for|vs|a|an|by|with|at|as|from)$/i;
  function titleCase(t) {
    t = String(t || '');
    var letters = t.replace(/[^A-Za-z]/g, '');
    if (!letters || letters.replace(/[^A-Z]/g, '').length / letters.length < 0.7) return t;
    var keep = /^(?:PK|PD|ADME|CYP\d*[A-Z]*\d*|NSAIDS?|NSAIDs|DMARDS?|DMARDs|ACE|ARBS?|ANS|CNS|PNS|GI|GIT|HIV|TB|DNA|RNA|AUC|CL|VD|IV|IM|SC|SL|PO|MAO|MAOI|MAOIS|SSRIS?|SNRIS?|TCAS?|COX|COX-?\d|HMG|COA|LDL|HDL|NO|CO|ATP|GABA|NMDA|AMPA|HPA|ACTH|TSH|T3|T4|PTH|GH|LH|FSH|ADH|RAAS|ECG|EKG|HF|AF|MI|HTN|DM|SLE|RA|OA|UTI|MRSA|PCN|BBB|CSF|DDI|ADR|ADRS|FDA|WHO|EM|PM|UM|IM|NAT2?|G6PD|NAPQI|P450|II|III|IV|VI|VII|VIII|IX|X|XI|XII|HIV|HBV|HCV|HSV|CMV|VZV|RSV|5-HT\d*[A-Z]?|H1|H2|H3|H4|M1|M2|M3|A1|A2|B1|B2|D1|D2|NE|EPI|ACH|ACHE|RBC|WBC|CHF|CAD|PCI|ICU|ER|OTC|RX|S2|S3|AV|SA|AVN|DAD|EAD|PSVT|VT|VF|QT|AED|PE|OSCE|ROS|HPI|HENT|HEENT|ENT|EOM|PERRLA|JVP|CVP|PMI|MSK|ROM|BLS|ACLS|CPR|CAB|BMI|BP|GCS|CN|LOC|S1|S4|LV|RV|PDA|VSD|ASD|COPD|ARDS|CKD|AKI|IVF|IUI|ICSI|IUD|NFP|STI|STIS|DNR|CPG|CPGS|EBM|RCT|RCTS|NNT|NNH|RRR|ARR|CER|EER|PPV|NPV|CI|SD|LR|ASA|ICU|PACU|ETT|LMA|MAC|ECT|CT|MRI|PET|USG|HAI|PCR|ELISA|IGG|IGM|IGA|IGE|CNS|PNS|LGBTQ|LGBTQIA)$/;
    var words = t.split(/(\s+|[\/\-\u2013(),])/);
    return words.map(function (w, i) {
      if (!/[A-Za-z]/.test(w)) return w;
      if (keep.test(w)) return w;
      if (/[A-Z]{2,}[a-z]{1,2}$/.test(w) && /[a-z]/.test(w)) return w;
      if (words[i - 1] === '(' && /^[A-Z0-9]{2,6}$/.test(w)) return w;
      var lw = w.toLowerCase();
      if (i > 0 && SMALL.test(lw)) return lw;
      return lw.charAt(0).toUpperCase() + lw.slice(1);
    }).join('');
  }

  /* ---------- behaviour ---------- */
  function wire(root, scroller) {
    var toc = root.querySelector('.lnToc'), art = root.querySelector('.lnArt');
    root.querySelector('.lnTocBtn').onclick = function () { toc.hidden = !toc.hidden; if (!toc.hidden) sIV(toc, { block: 'nearest' }); };
    var hyB = root.querySelector('.lnHYBtn');
    function setHY(on) {
      root.classList.toggle('lnHYOn', on); hyB.setAttribute('aria-pressed', on ? 'true' : 'false');
      hyB.textContent = on ? '\u2605 High yield only' : '\u2605 High yield';
      try { localStorage.setItem('bmsomNotesHY', on ? '1' : ''); } catch (e) {}
    }
    hyB.onclick = function () { setHY(!root.classList.contains('lnHYOn')); };
    try { if (localStorage.getItem('bmsomNotesHY')) setHY(true); } catch (e) {}
    root.querySelector('.lnTopBtn').onclick = function () { sIV(root, { block: 'start', behavior: 'smooth' }); };
    toc.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-go]'); if (!a) return; e.preventDefault();
      var t = root.querySelector('#s-' + cssId(a.getAttribute('data-go'))); if (t) sIV(t, { block: 'start', behavior: 'smooth' });
      if (!window.matchMedia('(min-width:980px)').matches) toc.hidden = true;
    });
    art.addEventListener('click', function (e) {
      var img = e.target.closest('.lnFig img'); if (img) img.parentNode.classList.toggle('lnBig');
    });
    // active section in contents
    if ('IntersectionObserver' in window) {
      var links = {}; toc.querySelectorAll('a[data-go]').forEach(function (a) { links[a.getAttribute('data-go')] = a; });
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) return;
          var a = links[en.target.getAttribute('data-sec')]; if (!a) return;
          toc.querySelectorAll('a.on').forEach(function (x) { x.classList.remove('on'); });
          a.classList.add('on');
        });
      }, { root: scroller || null, rootMargin: '-15% 0px -75% 0px' });
      art.querySelectorAll('.lnSec').forEach(function (s) { io.observe(s); });
    }
    // find
    var input = root.querySelector('.lnFind input'), cnt = root.querySelector('.lnCnt'), ranges = [], cur = -1, tmr = 0;
    var HL = !!(window.CSS && CSS.highlights && window.Highlight);
    function run() {
      ranges = []; cur = -1;
      if (HL) { CSS.highlights.delete('lnFind'); CSS.highlights.delete('lnFindCur'); }
      var q = input.value.trim().toLowerCase(); if (q.length < 2) { cnt.textContent = ''; root.querySelector('.lnBar').classList.remove('lnHas'); return; }
      var w = document.createTreeWalker(art, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var t = n.nodeValue.toLowerCase(), i = t.indexOf(q);
        while (i >= 0) { var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + q.length); ranges.push(r); i = t.indexOf(q, i + q.length); if (ranges.length > 2000) break; }
      }
      if (HL && ranges.length) CSS.highlights.set('lnFind', new (Function.prototype.bind.apply(Highlight, [null].concat(ranges)))());
      cnt.textContent = ranges.length ? ranges.length + ' found' : 'No match';
      root.querySelector('.lnBar').classList.toggle('lnHas', ranges.length > 1);
      if (ranges.length) step(1);
    }
    function step(d) {
      if (!ranges.length) return;
      cur = (cur + d + ranges.length) % ranges.length;
      var r = ranges[cur];
      if (HL) CSS.highlights.set('lnFindCur', new Highlight(r));
      var el = r.startContainer.parentElement; if (el) sIV(el, { block: 'center' });
      cnt.textContent = (cur + 1) + ' of ' + ranges.length;
    }
    input.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(run, 220); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); } else if (e.key === 'Escape') closeFind(); });
    var bar = root.querySelector('.lnBar');
    function closeFind() { bar.classList.remove('lnFindOn'); input.value = ''; run(); }
    root.querySelector('.lnFindBtn').onclick = function () {
      if (bar.classList.contains('lnFindOn')) { closeFind(); return; }
      bar.classList.add('lnFindOn'); setTimeout(function () { input.focus(); }, 30);
    };
    root.querySelector('.lnFindX').onclick = function (e) { e.preventDefault(); closeFind(); };
    root.querySelector('.lnNext').onclick = function () { step(1); };
    root.querySelector('.lnPrev').onclick = function () { step(-1); };
  }
  function cssId(s) { return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/([^\w-])/g, '\\$1'); }
  /* scroll inside the home Trans Hub box only, so the home page itself does not jump */
  function sIV(el, o) {
    o = o || {}; var box = el && el.closest && el.closest('#lnHome');
    if (!box) { el.scrollIntoView(o); return; }
    if (!box.offsetParent) return;
    var r = el.getBoundingClientRect();
    if (o.block === 'nearest' && r.top >= 70 && r.bottom <= window.innerHeight) return;
    var y = window.scrollY + r.top - (o.block === 'center' ? (window.innerHeight - r.height) / 2 : 76);
    window.scrollTo({ top: Math.max(0, y), behavior: o.behavior || 'auto' });
  }
  function goUnit(root, unit) {
    if (!unit) return;
    var el = root.querySelector('#u-' + cssId(unit)) || root.querySelector('#s-' + cssId(unit.split('.')[0]));
    if (!el) return;
    sIV(el, { block: 'center' });
    el.classList.remove('lnFlash'); void el.offsetWidth; el.classList.add('lnFlash');
    Array.prototype.forEach.call(root.querySelectorAll('.lnHit'), function (h) { h.classList.remove('lnHit'); });
    el.classList.add('lnHit');
  }
  function renderInto(host, L, scroller) {
    addCss();
    host.classList.add('lnRoot');
    host.innerHTML = lessonHtml(L);
    wire(host, scroller);
    wireBook(host, L);
    applyMarks(host, L);
  }
  var MARKS = {};
  function getMarks(subj) {
    return MARKS[subj] || (MARKS[subj] = fetch(BASE + subj + '/marks.json?v=' + VER).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }));
  }
  function badge(m) {
    var h = '';
    if (m[0]) h += '<b class="lnMk lnMk29" title="Tested in ' + m[0] + ' batch 2029 question' + (m[0] > 1 ? 's' : '') + '">29</b>';
    if (m[1]) h += '<b class="lnMk lnMk28" title="Tested in ' + m[1] + ' batch 2028 question' + (m[1] > 1 ? 's' : '') + '">28</b>';
    if (m[2]) h += '<b class="lnMk lnMkE" title="Emphasized by the lecturer">\ud83d\udccc</b>';
    return h ? '<span class="lnMks">' + h + '</span>' : '';
  }
  function applyMarks(host, L) {
    getMarks(L.subject).then(function (all) {
      var mk = {}; (L.slugs || [L.slug]).forEach(function (sl) { var m = all[sl] || {}; Object.keys(m).forEach(function (k) { mk[k] = m[k]; }); }); if (!host.isConnected) return;
      var secHit = {};
      Object.keys(mk).forEach(function (u) {
        var el = host.querySelector('#u-' + cssId(u)) || host.querySelector('#s-' + cssId(u)); if (!el) return;
        var m = mk[u], b = badge(m); if (!b) return;
        el.classList.add('lnMarked'); if (m[0]) el.classList.add('lnT29'); else if (m[1]) el.classList.add('lnT28'); if (m[2]) { el.classList.add('lnTE'); var ps = el.closest('.lnSec'); if (ps) ps.classList.add('lnLecSec'); }
        var tgt = el.tagName === 'TR' ? el.querySelector('td') : el.tagName === 'FIGURE' ? (el.querySelector('figcaption') || el) : el.tagName === 'UL' ? el.querySelector('li') : el.tagName === 'SECTION' ? el.querySelector('h3,h4,h5') : el;
        if (tgt) tgt.insertAdjacentHTML('afterbegin', b);
        var sid = u.split('.')[0];
        secHit[sid] = secHit[sid] || [0, 0, 0]; secHit[sid][0] += m[0]; secHit[sid][1] += m[1]; secHit[sid][2] += m[2];
      });
      host.querySelectorAll('.lnSec').forEach(function (sec) { if (sec.querySelector('.lnMarked')) sec.classList.add('lnHasHY'); });
      Object.keys(secHit).forEach(function (sid) {
        var a = host.querySelector('.lnToc a[data-go="' + sid.replace(/"/g, '') + '"]'); if (!a) return;
        var m = secHit[sid];
        a.insertAdjacentHTML('beforeend', '<span class="lnDots">' + (m[0] ? '<i class="d29"></i>' : '') + (m[1] ? '<i class="d28"></i>' : '') + '</span>' + (m[2] ? '<i class="lnPin" title="Stressed in lecture">\ud83d\udccc</i>' : ''));
      });
    });
  }

  /* ---------- full page view (#notes/<slug>/<unit>) ---------- */
  var pageOpen = false, pageScrollY = 0;
  function parseHash(h) {
    var m = String(h || '').match(/^#notes\/([A-Z0-9_]+)(?:\/([a-z0-9_+-]+)(?:\/([^\s]*))?)?\/?$/i);
    return m ? { subj: m[1].toUpperCase(), slug: m[2] || '', unit: m[3] ? decodeURIComponent(m[3]) : '' } : null;
  }
  var lessonCtx = null;
  function openPage(subj, slug, unit, push, box) {
    addCss();
    if (box) { homeOpen(subj, slug, unit, box); return; }
    var home = !!box, pg = box || document.getElementById('lnPage');
    if (!home && !pg) {
      pg = document.createElement('div'); pg.id = 'lnPage'; pg.className = 'lnRoot';
      pg.setAttribute('role', 'region'); pg.setAttribute('aria-label', 'Lecture notes');
      document.body.appendChild(pg);
    }
    if (!home) {
      if (!pageOpen) pageScrollY = window.scrollY;
      pageOpen = true;
      document.documentElement.classList.add('lnLock');
    }
    var gen = pg._lnGen = (pg._lnGen || 0) + 1;
    function live() { return pg._lnGen === gen && (home ? pg.isConnected : pageOpen); }
    pg.hidden = false;
    pg.innerHTML = '<div class="lnTop">' + (home ? '' : '<button type="button" class="lnBtn lnBack">\u2190 Back</button>') + '<span class="lnTT">Loading notes\u2026</span></div><div class="lnHost"></div>';
    if (home) pg.querySelector('.lnTT').textContent = slug ? 'Loading notes\u2026' : homeName(subj);
    if (!home) pg.querySelector('.lnBack').onclick = function () {
      var fromSubj = !!subjCtx;
      if (history.state && history.state.lnPage) history.back(); else closePage();
      if (fromSubj) { subjCtx = null; setTimeout(function () { var p = document.getElementById('topicListStep'); var b = p && [].slice.call(p.querySelectorAll('button')).filter(function (x) { return /subjects|home/i.test(x.textContent) || /showStudyModeHub|renderTopicSubjects/.test(x.getAttribute('onclick') || ''); })[0]; if (b) b.click(); }, 30); }
    };
    if (subjCtx && !home) pg.querySelector('.lnBack').textContent = '\u2190 Subjects';
    if (push && !home) { try { history.pushState({ lnPage: 1 }, '', '#notes/' + subj + (slug ? '/' + slug : '') + (unit ? '/' + encodeURIComponent(unit) : '')); } catch (e) {} }
    if (home) {
      var tip = tipIdOf(subj), tb0 = document.createElement('button'); tb0.type = 'button'; tb0.className = 'lnBtn lnHomeTip'; tb0.textContent = '\ud83d\udca1';
      tb0.setAttribute('aria-label', 'Study tips for ' + homeName(subj));
      if (tip) tb0.onclick = function () { openTips(tip); }; else tb0.disabled = true;
      pg.querySelector('.lnTop').appendChild(tb0);
    }
    if (slug || home) {
      var lb = document.createElement('button'); lb.type = 'button'; lb.className = 'lnBtn lnLesBtn'; lb.textContent = home ? '\u2630 Filter' : '\u2630 Lessons';
      var fp = document.createElement('div'); fp.className = 'lnFilt';
      var cur = slug ? slug.split('+') : [];
      var fOpen = false; try { fOpen = localStorage.getItem('bmsomNotesFilt') === '1'; } catch (e) {}
      function setF(on) { fOpen = on; fp.hidden = !on; lb.setAttribute('aria-pressed', String(on)); try { localStorage.setItem('bmsomNotesFilt', on ? '1' : ''); } catch (e) {} }
      lb.onclick = function () { setF(!fOpen); };
      pg.querySelector('.lnTop').appendChild(lb); pg.querySelector('.lnTop').after(fp); setF(fOpen);
      (slug ? getIdx(subj) : Promise.resolve({ lessons: {} })).then(function (idx) {
        var les = idx.lessons || {}, by = {}, ord = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' }, n = 0, h = '';
        Object.keys(les).forEach(function (id) { var x = les[id]; (by[x.shifting || '?'] = by[x.shifting || '?'] || []).push(x); });
        Object.keys(by).sort().forEach(function (sh) {
          h += '<div class="lnFG"><span class="lnFGL">' + (ord[sh] || sh) + ' shifting</span>' + by[sh].map(function (x) {
            n++; var vs = versionsOf(x).map(function (v) { return v.s; }), on = cur.filter(function (c) { return vs.indexOf(c) >= 0; })[0];
            return '<button type="button" class="lnChip' + (on ? ' on' : '') + '" data-s="' + esc(on || x.slug) + '"><b>' + n + '</b> ' + esc(x.title) + '</button>';
          }).join('') + '</div>';
        });
        fp.innerHTML = (home ? homeChips(subj) : '') + h;
        if (home) markHas(fp);
        fp.onclick = function (e) {
          var sc = e.target.closest('.lnSChip');
          if (sc) { var ns = sc.getAttribute('data-c'); if (ns !== subj) homeShow(ns); return; }
          var c = e.target.closest('.lnChip'); if (!c) return;
          var s2 = c.getAttribute('data-s'), list = cur.slice(), i = list.indexOf(s2);
          if (i >= 0) list.splice(i, 1); else list.push(s2);
          if (!list.length) return;
          openPage(subj, list.join('+'), '', false, box);
          if (!home) try { history.replaceState({ lnPage: 1 }, '', '#notes/' + subj + '/' + list.join('+')); } catch (er) {}
        };
      });
    }
    if (slug && lessonCtx && !home) {
      var ctx = lessonCtx, tb = document.createElement('div'); tb.className = 'lnTopTabs';
      tb.innerHTML = '<button type="button" class="lnBtn on" aria-pressed="true">\ud83d\udcd6 Notes</button><button type="button" class="lnBtn" data-t="practice">\ud83c\udfaf Practice</button><button type="button" class="lnBtn" data-t="more">\ud83c\udfac Video</button>';
      tb.onclick = function (e) { var t = e.target.closest('[data-t]'); if (!t) return; var w = t.getAttribute('data-t'); if (history.state && history.state.lnPage) history.back(); else closePage(); setTimeout(function () { ctx.pick(w); }, 0); };
      pg.querySelector('.lnTop').appendChild(tb);
    }
    if (!home) lessonCtx = null;
    if (!slug && home) { homeNone(pg, subj); return; }
    if (!slug) { renderHubPage(pg, subj); return; }
    loadLessons(subj, slug).then(function (L) {
      if (!live()) return;
      pg.querySelector('.lnTT').textContent = (home ? homeName(subj) + ' \u00b7 ' : '') + (L.combined ? L.slugs.length + ' lessons together' : L.title) + (home ? '' : ' \u00b7 Lecture notes');
      if (!L.combined) getIdx(subj).then(function (idx) {
        var info = idx.lessons && idx.lessons[String(L.lessonId || '').split('@')[0]], vs = info ? versionsOf(info) : [];
        if (vs.length < 2 || !live()) return;
        var vb = document.createElement('div'); vb.className = 'lnTopVer';
        vb.innerHTML = vs.map(function (v) { return '<button type="button" class="lnVer' + (v.s === slug ? ' on' : '') + '" data-s="' + esc(v.s) + '">' + esc(v.k) + '</button>'; }).join('');
        vb.onclick = function (e) { var b = e.target.closest('.lnVer'); if (b && b.getAttribute('data-s') !== slug) openPage(subj, b.getAttribute('data-s'), '', false, box); };
        var tt = pg.querySelector('.lnTT'); if (tt) tt.after(vb);
      });
      var host = pg.querySelector('.lnHost');
      renderInto(host, L, pg);
      host.classList.remove('lnRoot');
      var saved = {}; try { saved = JSON.parse(localStorage.getItem('bmsomNotesAt:' + subj + '/' + slug) || '{}'); } catch (e) {}
      requestAnimationFrame(function () {
        if (saved.book) { var bb = pg.querySelector('.lnBookBtn'); if (bb) { bb.click(); var tab = pg.querySelectorAll('.lnBookTab')[saved.ch || 0]; if (tab) tab.click(); } }
        else goUnit(pg, unit || saved.sec);
        if (!unit && saved.y && !saved.sec) pg.scrollTop = saved.y;
      });
      var lastSave = 0;
      function remember() {
        var now = Date.now(); if (now - lastSave < 400 || !live()) return; lastSave = now;
        var root = pg.querySelector('.lnHost') || pg, book = root.classList.contains('lnBookOn') || !!pg.querySelector('.lnBookOn');
        var sec = '', secs = pg.querySelectorAll(book ? '.lnBookArt .lnSec' : '.lnBody > .lnArt .lnSec');
        for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top > 150) break; sec = secs[i].getAttribute('data-sec') || secs[i].id.replace(/^s-/, ''); }
        var tabs = [].slice.call(pg.querySelectorAll('.lnBookTab')), ch = Math.max(0, tabs.findIndex(function (t) { return t.classList.contains('on'); }));
        var st = { sec: book ? '' : sec, book: book ? 1 : 0, ch: ch, y: pg.scrollTop };
        try { localStorage.setItem('bmsomNotesAt:' + subj + '/' + slug, JSON.stringify(st)); localStorage.setItem('bmsomNotesLast', subj + '/' + slug); localStorage.setItem('bmsomNotesLast:' + subj, slug); } catch (e) {}
        cloudSave(subj);
        if (!book && sec && !home) { try { history.replaceState(history.state, '', '#notes/' + subj + '/' + slug + '/' + encodeURIComponent(sec)); } catch (e) {} }
      }
      pg.addEventListener('scroll', remember, { passive: true });
      pg.addEventListener('click', function () { setTimeout(remember, 50); });
    }).catch(function () { if (live()) pg.querySelector('.lnTT').textContent = 'These notes could not load. Check your connection and try again.'; });
  }
  /* home Trans Hub: laid out like the Samplex Hub, and it scrolls with the page itself */
  function homeOpen(subj, slug, unit, pg) {
    var gen = pg._lnGen = (pg._lnGen || 0) + 1;
    function live() { return pg._lnGen === gen && pg.isConnected; }
    var y3 = /^Y3:/.test(subj), x = HOME.filter(function (h) { return h.code === subj; })[0] || { name: labOf(subj), code: subj };
    /* Dec 27: Year 3 study notes were imported (lesson-notes/<Year 3 code>/), so a Year 3 subject opens its own notes */
    var c3 = y3 ? ((window.bmsomYear3Subjects || []).filter(function (s) { return 'Y3:' + s.slug === subj; })[0] || {}).code : '';
    if (c3) subj = c3;
    (y3 && !c3 ? Promise.resolve({ lessons: {} }) : getIdx(subj)).then(function (idx) {
      if (!live()) return;
      var les = idx.lessons || {}, by = {}, ord = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' }, list = [];
      Object.keys(les).forEach(function (id) { var v = les[id]; (by[v.shifting || '?'] = by[v.shifting || '?'] || []).push(v); });
      Object.keys(by).sort().forEach(function (sh) { by[sh].forEach(function (v) { list.push(v); }); });
      var cur = slug ? slug.split('+') : [];
      function vsOf(v) { return versionsOf(v).map(function (q) { return q.s; }); }
      function posOf(sl) { for (var i = 0; i < list.length; i++) if (vsOf(list[i]).indexOf(sl) >= 0) return i; return -1; }
      var at = cur.length ? posOf(cur[0]) : -1, one = cur.length === 1 && at >= 0 ? list[at] : null;
      var isTr = function (q) { return /trans/i.test(q.k); };
      var nOld = list.filter(function (v) { return versionsOf(v).filter(isTr).length > 1; }).length, nMoo = list.filter(function (v) { return versionsOf(v).some(function (q) { return /moo\s?deng/i.test(q.k); }); }).length;
      var hasBook = !y3 && list.some(function (v) { return (BOOK[v.slug] || []).length; });
      var stats = list.length ? [list.length + ' lessons', nOld ? nOld + ' with older trans' : '', nMoo ? nMoo + ' with Moodeng notes' : '', hasBook ? 'book study notes' : ''].filter(Boolean).join(' \u00b7 ') : 'No notes yet';
      var opts = { now: 'Year 2', sem1: 'Sem 1 \u00b7 done', y3: 'Year 3' }, sel = '';
      ['now', 'sem1'].forEach(function (g) {
        var xs = HOME.filter(function (h) { return h.grp === g; }); if (!xs.length) return;
        sel += '<optgroup label="' + opts[g] + '">' + xs.map(function (h) { return '<option value="' + esc(h.code) + '"' + (h.code === subj ? ' selected' : '') + '>' + esc(h.name) + '</option>'; }).join('') + '</optgroup>';
      });
      var fOpen = true; try { fOpen = sessionStorage.getItem('bmsomTHFilt') !== '0'; } catch (e) {}
      var rows = '';
      Object.keys(by).sort().forEach(function (sh) {
        rows += '<div class="lnxRow"><span class="lnxLab">' + (ord[sh] || sh) + ' shift</span><div class="lnxChips">' + by[sh].map(function (v) {
          var n = list.indexOf(v) + 1, vs = vsOf(v), on = cur.filter(function (c) { return vs.indexOf(c) >= 0; })[0], k = on ? cur.indexOf(on) + 1 : 0;
          return '<button type="button" class="lnxChip' + (on ? ' s-on' : '') + '" data-s="' + esc(on || v.slug) + '">' + esc(v.title) + '<b>' + (k && cur.length > 1 ? '#' + k : n) + '</b></button>';
        }).join('') + '</div></div>';
      });
      /* Dec 24: lesson first. The picker only picks lessons; what a lesson has (its trans versions, book notes,
         high yield, drug tables, special notes) is listed under it, and only what it really has. */
      if (!cur.length) fOpen = true;
      var bkL = y3 || !cur.length ? [] : bookOf({ subject: subj, slug: cur[0], slugs: cur });
      var res = '';
      if (one) res = versionsOf(one).map(function (q, i, a) { return '<button type="button" role="tab" class="lnxTab" data-m="notes" data-v="' + esc(q.s) + '">' + (/moo\s?deng/i.test(q.k) ? '\ud83e\udd9b ' : /trans/i.test(q.k) ? '\ud83d\udcd6 ' : '\ud83d\udcdd ') + esc(a.length > 1 ? q.k : 'Trans notes') + '</button>'; }).join('');
      else if (cur.length) res = '<button type="button" role="tab" class="lnxTab" data-m="notes">\ud83d\udcd6 Trans notes</button>';
      if (cur.length) res += (bkL.length ? '<button type="button" role="tab" class="lnxTab" data-m="book">\ud83d\udcd5 Book notes' + (bkL.length > 1 ? ' <b>' + bkL.length + ' ch</b>' : '') + '</button>' : '') +
        '<button type="button" role="tab" class="lnxTab lnxTabH" data-m="hy" hidden>\u2605 High yield</button>' +
        '<button type="button" role="tab" class="lnxTab lnxTabT" data-m="tables" hidden>\ud83d\udc8a Drug tables</button>' +
        '<button type="button" class="lnxTab lnxSpec" data-spec="moo" hidden>\ud83e\udd9b Moodeng</button>' +
        '<button type="button" class="lnxTab lnxSpec" data-spec="dnf" hidden>\ud83d\udccc Do not forget</button>';
      var sideOn = false; try { sideOn = localStorage.getItem('bmsomSideBy') === '1'; } catch (e) {}
      var canSide = cur.length && (bkL.length || (one && versionsOf(one).length > 1) || cur.length > 1);
      if (!canSide) sideOn = false;
      var nOn = cur.length > 1 ? cur.length : (one && cur[0] !== versionsOf(one)[0].s ? 1 : 0);
      var title = cur.length > 1 ? cur.length + ' lessons together' : one ? one.title : '';
      pg.innerHTML =
        '<div class="lnxHead"><div class="lnxHL"><h2 class="lnxTitle">Transes \u00b7 ' + esc(x.name) + '</h2><p>' + esc(stats) + '</p>' +
          '<div class="lnxHRow"><label class="lnxSubj"><span>Subject</span><select aria-label="Subject">' + sel + '</select></label>' +
          (x.tip ? '<button type="button" class="lnxBtn lnxTip">\ud83d\udca1 Study tips</button>' : '') + '</div></div>' +
          '<div class="lnxBand">' + esc(y3 ? 'YEAR 3' : (x.code || '').replace(/^Y3:/, '').slice(0, 7)) + '</div></div>' +
        (list.length ? '<div class="lnxFiltBar"><button type="button" class="lnxBtn lnxFT" aria-expanded="' + fOpen + '">' + (fOpen ? 'Hide lesson list' : 'Pick a lesson') + (nOn ? '<b>' + nOn + ' on</b>' : '') + '</button></div>' +
          '<div class="lnxFilters"' + (fOpen ? '' : ' hidden') + '>' + rows + '</div>' +
          '<div class="lnxLes"><div class="lnxBar"><span class="lnxPill">' + (at >= 0 ? 'Lesson ' + (at + 1) + ' of ' + list.length : cur.length ? cur.length + ' lessons' : 'No lesson picked') + (title ? '<small>' + esc(title) + '</small>' : '') + '</span>' +
          '<span class="lnxBtns">' + (canSide ? '<button type="button" class="lnxBtn lnxSideB" aria-pressed="' + sideOn + '">\u29c9 Side by side</button>' : '') + (cur.length ? '<button type="button" class="lnxBtn lnxToc">\u2630 Contents</button>' : '') + '</span></div>' +
          (cur.length ? '<div class="lnxHas"><span class="lnxHasL">In this lesson</span><div class="lnxTabs" role="tablist">' + res + '</div></div>' +
            '<div class="lnxPick" hidden><span class="lnxHasL">Show side by side</span><div class="lnxChips"></div></div>'
            : '<p class="lnxHint">Pick a lesson above to see what it has.</p>') + '</div>' : '') +
        '<div class="lnHost"></div><div class="lnTabsBox" hidden></div><div class="lnxSide" hidden><nav class="lnxUToc" aria-label="Topics in all open notes"></nav><div class="lnxCols"></div></div>' +
        (list.length ? '<div class="lnxNav"><button type="button" class="lnxNb" data-d="-1"' + (at > 0 ? '' : ' disabled') + '>\u2190 Prev</button><span class="lnxCtr">' + (at >= 0 ? 'Lesson ' + (at + 1) + ' of ' + list.length : '') + '</span><button type="button" class="lnxNb" data-d="1"' + (at >= 0 && at < list.length - 1 ? '' : ' disabled') + '>Next \u2192</button></div>' +
          '' : '');
      var go = function (s2) { homeOpen(subj, s2, '', pg); try { sIV(pg, { block: 'start' }); } catch (e) {} };
      pg.querySelector('.lnxSubj select').onchange = function () { homeShow(this.value); };
      var tipB = pg.querySelector('.lnxTip'); if (tipB) tipB.onclick = function () { openTips(x.tip); };
      if (!list.length) {
        pg.querySelector('.lnHost').innerHTML = '<div class="lnxCard lnNone"><p>No notes for ' + esc(x.name) + ' yet.</p>' + (x.card ? '<button type="button" class="lnxBtn lnNoneGo">Open ' + esc(x.name) + ' \u2197</button>' : '') + '</div>';
        var og = pg.querySelector('.lnNoneGo'); if (og) og.onclick = function () { x.card.click(); };
        return;
      }
      pg.querySelector('.lnxFT').onclick = function () { try { sessionStorage.setItem('bmsomTHFilt', fOpen ? '0' : '1'); } catch (e) {} homeOpen(subj, slug, unit, pg); };
      pg.querySelector('.lnxFilters').onclick = function (e) {
        var c = e.target.closest('.lnxChip'); if (!c) return;
        if (c.hasAttribute('data-v')) { if (c.getAttribute('data-v') !== slug) go(c.getAttribute('data-v')); return; }
        var s2 = c.getAttribute('data-s'), l2 = cur.slice(), i = l2.indexOf(s2);
        if (i >= 0) l2.splice(i, 1); else l2.push(s2);
        if (l2.length) homeOpen(subj, l2.join('+'), '', pg);
      };
      var lesBox = pg.querySelector('.lnxLes');
      if (lesBox) lesBox.addEventListener('click', function (e) { var t = e.target.closest('.lnxTab[data-v]'); if (t && t.getAttribute('data-v') !== slug) go(t.getAttribute('data-v')); });
      pg.querySelector('.lnxNav').onclick = function (e) { var b = e.target.closest('.lnxNb'); if (!b || b.disabled) return; var t = list[at + (+b.getAttribute('data-d'))]; if (t) go(versionsOf(t)[0].s); };
      if (!slug) return;
      loadLessons(subj, slug).then(function (L) {
        if (!live()) return;
        var host = pg.querySelector('.lnHost');
        renderInto(host, L, null);
        host.classList.remove('lnRoot');
        var meta = [L.lecturer, L.date, L.batch ? L.batch + ' trans' : ''].filter(Boolean).join(' \u00b7 ');
        var pl = pg.querySelector('.lnxPill small'); if (pl && meta && !L.combined) pl.textContent = (one ? one.title : L.title) + ' \u00b7 ' + meta;
        pg.querySelector('.lnxToc').onclick = function () { if (side && side.on) { var u = pg.querySelector('.lnxUToc'); u.hidden = !u.hidden; return; } var t = host.querySelector('.lnTocBtn'); if (t) t.click(); };
        var tabs = pg.querySelectorAll('.lnxTab[data-m]');
        var tbox = pg.querySelector('.lnTabsBox'), tOn = false;
        function mode() { return tOn ? 'tables' : host.classList.contains('lnBookOn') ? 'book' : host.classList.contains('lnHYOn') ? 'hy' : 'notes'; }
        function paint() { var m = mode(); tabs.forEach(function (t) { var v = t.getAttribute('data-v'); t.setAttribute('aria-selected', String(!(side && side.on) && t.getAttribute('data-m') === m && (!v || v === cur[0]))); }); }
        /* what this lesson has, found in the notes themselves */
        function findHas() {
          var hb = pg.querySelector('.lnxTabH'); if (hb && host.querySelector('.lnHasHY')) hb.hidden = false;
          ['moo', 'dnf'].forEach(function (k) { var b = pg.querySelector('.lnxSpec[data-spec="' + k + '"]'); if (!b) return; var n = specEls(k).length; b.hidden = !n; if (n && !b.querySelector('b')) b.insertAdjacentHTML('beforeend', ' <b>' + n + '</b>'); });
        }
        var SPEC = { moo: /moo\s?deng/i, dnf: /\b(do not forget|don['\u2019]?t forget|never forget)\b/i }, specAt = {};
        function specEls(k) {
          var hits = [].filter.call(host.querySelectorAll('.lnBody > .lnArt li, .lnBody > .lnArt p, .lnBody > .lnArt td, .lnBody > .lnArt .lnNote, .lnBody > .lnArt .lnLab'), function (el) { return SPEC[k].test(el.textContent || ''); });
          return hits.filter(function (el) { return !hits.some(function (o) { return o !== el && el.contains(o); }); });
        }
        function jumpSpec(k) {
          if (side && side.on) side.set(false);
          if (mode() !== 'notes') { var nt = pg.querySelector('.lnxTab[data-m="notes"]'); if (nt) nt.click(); }
          var els = specEls(k); if (!els.length) return;
          var i = specAt[k] = ((specAt[k] === undefined ? -1 : specAt[k]) + 1) % els.length, el = els[i];
          if (!el.offsetParent && host.classList.contains('lnHYOn')) { var hy = host.querySelector('.lnHYBtn'); if (hy) hy.click(); paint(); }
          sIV(el, { block: 'center' }); el.classList.remove('lnFlash'); void el.offsetWidth; el.classList.add('lnFlash');
        }
        findHas(); setTimeout(findHas, 900); setTimeout(findHas, 3000);
        var side = sideView(pg, subj, slug, one, cur, bkL, host, tbox, paint);
        var tSlugs = cur.map(function (c) { var i = posOf(c); return i >= 0 ? list[i].slug : c; });
        var tReady = getTIdx(subj).then(function (ti) {
          var have = tSlugs.filter(function (q) { return ti.indexOf(q) >= 0; });
          if (!have.length || !live()) return null;
          pg.querySelector('.lnxTabT').hidden = false;
          return have;
        });
        function showTables(on) {
          tOn = on; host.hidden = on; tbox.hidden = !on;
          if (on && !tbox.childNodes.length) tReady.then(function (have) {
            if (!have) return;
            Promise.all(have.map(function (q) { return getTables(subj, q); })).then(function (Ts) { if (live()) tbox.innerHTML = Ts.filter(Boolean).map(tablesHtml).join(''); });
          });
        }
        pg.querySelector('.lnxTabs').onclick = function (e) {
          var t = e.target.closest('.lnxTab'); if (!t) return;
          if (t.hasAttribute('data-spec')) { jumpSpec(t.getAttribute('data-spec')); return; }
          var v = t.getAttribute('data-v'); if (v && v !== slug) return;
          var m = t.getAttribute('data-m'); if (side && side.on) side.set(false);
          showTables(m === 'tables'); if (m === 'tables') { paint(); setTimeout(remember, 60); return; }
          var bk = host.querySelector('.lnBookBtn'), hy = host.querySelector('.lnHYBtn');
          if ((m === 'book') !== host.classList.contains('lnBookOn') && bk) bk.click();
          if ((m === 'hy') !== host.classList.contains('lnHYOn') && hy) hy.click();
          paint(); setTimeout(remember, 60);
        };
        paint();
        var saved = {}; try { saved = JSON.parse(localStorage.getItem('bmsomNotesAt:' + subj + '/' + slug) || '{}'); } catch (e) {}
        /* the Transes screen may still be hidden for a moment after a reload; wait for it before restoring */
        var restoreTry = 0;
        requestAnimationFrame(function restoreSpot() {
          if (!live()) return;
          if (!pg.offsetParent) { if (++restoreTry < 30) setTimeout(function () { requestAnimationFrame(restoreSpot); }, 200); return; }
          if (unit) { if (host.classList.contains('lnHYOn')) { var hyb = host.querySelector('.lnHYBtn'); if (hyb) { host.classList.remove('lnHYOn'); hyb.setAttribute('aria-pressed', 'false'); hyb.textContent = '\u2605 High yield'; } } goUnit(host, unit); }
          else if (side && sideOn) side.set(true);
          else if (saved.tbl) { tReady.then(function (have) { if (have && live()) { showTables(true); paint(); if (saved.y) setTimeout(function () { window.scrollTo(0, Math.max(0, pg.getBoundingClientRect().top + window.scrollY + saved.y)); }, 300); } }); }
          else if (saved.book) { var bb = host.querySelector('.lnBookBtn'); if (bb) { bb.click(); var tab = host.querySelectorAll('.lnBookTab')[saved.ch || 0]; if (tab) tab.click(); paint(); } }
          else if (saved.sec) goUnit(host, saved.sec);
          else if (saved.y) window.scrollTo(0, Math.max(0, pg.getBoundingClientRect().top + window.scrollY + saved.y));
        });
        var lastSave = 0;
        function remember() {
          var now = Date.now(); if (now - lastSave < 400 || !live() || !pg.offsetParent) return; lastSave = now;
          var book = host.classList.contains('lnBookOn');
          var sec = '', secs = host.querySelectorAll(book ? '.lnBookArt .lnSec' : '.lnBody > .lnArt .lnSec');
          for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top > 150) break; sec = secs[i].getAttribute('data-sec') || secs[i].id.replace(/^s-/, ''); }
          var tb = [].slice.call(host.querySelectorAll('.lnBookTab')), ch = Math.max(0, tb.findIndex(function (t) { return t.classList.contains('on'); }));
          var st = { sec: book || tOn ? '' : sec, book: book && !tOn ? 1 : 0, tbl: tOn ? 1 : 0, ch: ch, y: Math.round(window.scrollY - (pg.getBoundingClientRect().top + window.scrollY)) };
          try { localStorage.setItem('bmsomNotesAt:' + subj + '/' + slug, JSON.stringify(st)); localStorage.setItem('bmsomNotesLast', subj + '/' + slug); localStorage.setItem('bmsomNotesLast:' + subj, slug); } catch (e) {}
          cloudSave(subj);
        }
        if (pg._lnScroll) window.removeEventListener('scroll', pg._lnScroll);
        pg._lnScroll = remember; window.addEventListener('scroll', remember, { passive: true });
        host.addEventListener('click', function () { setTimeout(remember, 50); });
      }).catch(function () { if (live()) pg.querySelector('.lnHost').innerHTML = '<div class="lnxCard lnNone"><p>These notes could not load. Check your connection and try again.</p></div>'; });
    });
  }
  /* ---------- side by side (Dec 24) ----------
     Within one lesson, open two or more of its notes (a trans version, an older trans, book chapters) in
     columns. The topics of all open columns are merged into one list; tapping a topic scrolls every column
     to the part that covers it. */
  var STOPW = { the: 1, and: 1, for: 1, with: 1, from: 1, into: 1, its: 1, their: 1, other: 1, drug: 1, drugs: 1, agent: 1, agents: 1, part: 1, introduction: 1, overview: 1, general: 1, notes: 1 };
  function topicToks(t) {
    return String(t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2 && !STOPW[w]; })
      .map(function (w) { return w.replace(/ies$/, 'y').replace(/(?:es|s)$/, ''); });
  }
  function topicSim(a, b) {
    if (!a.length || !b.length) return 0;
    var n = 0; a.forEach(function (w) { if (b.indexOf(w) >= 0) n++; });
    return n / Math.min(a.length, b.length);
  }
  function sideView(pg, subj, slug, one, cur, bkL, host, tbox, paint) {
    var box = pg.querySelector('.lnxSide'), btn = pg.querySelector('.lnxSideB'), pick = pg.querySelector('.lnxPick');
    if (!box || !btn || !pick) return null;
    var R = [];
    if (one) versionsOf(one).forEach(function (q, i, a) { R.push({ k: 't:' + q.s, lab: a.length > 1 ? q.k : 'Trans', tag: /moo\s?deng/i.test(q.k) ? 'M' : a.length > 1 ? 'T' + (q.k.match(/20(\d\d)/) || ['', ''])[1] : 'T', s: q.s }); });
    else cur.forEach(function (c, i) { R.push({ k: 't:' + c, lab: 'Trans ' + (i + 1), tag: 'T' + (i + 1), s: c }); });
    bkL.forEach(function (c) { R.push({ k: 'b:' + c[0], lab: 'Book ch ' + c[0], tag: 'B' + c[0], ch: c }); });
    var skey = 'bmsomSideSel:' + subj + '/' + slug, sel = [];
    try { sel = JSON.parse(localStorage.getItem(skey) || '[]').filter(function (k) { return R.some(function (r) { return r.k === k; }); }); } catch (e) {}
    if (sel.length < 2) sel = R.slice(0, 2).map(function (r) { return r.k; }).filter(function (k) { return k; });
    if (R.length > 1 && R[0].k.indexOf('t:') === 0 && R.some(function (r) { return r.ch; }) && sel.length < 2) sel = [R[0].k, R.filter(function (r) { return r.ch; })[0].k];
    var api = { on: false }, built = '', gen = 0;
    function chips() {
      pick.querySelector('.lnxChips').innerHTML = R.map(function (r) { var on = sel.indexOf(r.k) >= 0; return '<button type="button" class="lnxChip' + (on ? ' s-on' : '') + '" aria-pressed="' + on + '" data-k="' + esc(r.k) + '">' + (on ? '\u2713 ' : '') + esc(r.lab) + (r.ch ? ' <b>' + esc(chShort(subj, r.ch)) + '</b>' : '') + '</button>'; }).join('');
    }
    function load(r) {
      if (r.ch) return getLesson(subj, 'book/ch' + r.ch[0]).then(function (B) {
        var html = '';
        (B.sections || []).forEach(function (sx) {
          var lvl = Math.min(4, sx.l || 1), tag = lvl === 1 ? 'h3 class="lnH1"' : 'h4 class="lnH2"', ctr = { n: 0 };
          html += '<section class="lnSec lnL' + lvl + '" data-sec="' + esc(sx.id) + '"><' + tag + '><span class="lnNum">' + esc(sx.n) + '</span>' + esc(sx.t) + '</' + tag.split(' ')[0] + '>' +
            (sx.b || []).map(function (b) { return blockHtml(b, sx.id, ctr, BASE); }).join('') + '</section>';
        });
        var d = document.createElement('div'); d.className = 'lnRoot lnSideBook'; d.innerHTML = '<div class="lnBody"><article class="lnArt lnBookArt">' + html + '</article></div>'; return d;
      });
      return getLesson(subj, r.s).then(function (L) { var d = document.createElement('div'); renderInto(d, L, null); d.classList.remove('lnHYOn'); return d; });
    }
    function secsOf(root) {
      return [].map.call(root.querySelectorAll('.lnArt .lnSec'), function (el) {
        var h = el.querySelector('h3,h4,h5'), num = h && h.querySelector('.lnNum'), t = h ? h.textContent.replace(num ? num.textContent : '', '').trim() : '';
        var l = +((el.className.match(/lnL(\d)/) || [0, 1])[1]);
        return { el: el, t: t, l: l, tk: topicToks(t) };
      }).filter(function (x) { return x.t && !END_START.test(x.t); });
    }
    function build() {
      var my = ++gen, cols = box.querySelector('.lnxCols'), toc = box.querySelector('.lnxUToc');
      var use = R.filter(function (r) { return sel.indexOf(r.k) >= 0; });
      cols.innerHTML = use.map(function (r) { return '<div class="lnxCol" data-k="' + esc(r.k) + '"><div class="lnxColH"><span class="lnxTagc">' + esc(r.tag) + '</span>' + esc(r.lab) + (r.ch ? ' \u00b7 ' + esc(chShort(subj, r.ch)) : '') + '</div><div class="lnxColB"><p class="lnBookWait">Loading\u2026</p></div></div>'; }).join('');
      toc.innerHTML = '<p class="lnBookWait">Loading topics\u2026</p>';
      built = sel.join('|');
      Promise.all(use.map(function (r) { return load(r).catch(function () { var d = document.createElement('div'); d.innerHTML = '<p class="lnBookWait">These notes could not load.</p>'; return d; }); })).then(function (roots) {
        if (my !== gen || !pg.isConnected) return;
        var bodies = cols.querySelectorAll('.lnxColB'), S = [];
        roots.forEach(function (rt, i) { bodies[i].innerHTML = ''; bodies[i].appendChild(rt); S.push(secsOf(rt)); });
        /* merge: the first column sets the order, the others join a topic when the titles share most words */
        var G = [];
        S.forEach(function (secs, ci) {
          var last = -1;
          secs.forEach(function (x) {
            var best = -1, bs = 0;
            if (ci) G.forEach(function (g, gi) { if (g.hit[ci]) return; var v = topicSim(x.tk, g.tk); if (v > bs || (v === bs && v && Math.abs(gi - last) < Math.abs(best - last))) { bs = v; best = gi; } });
            if (best >= 0 && bs >= 0.6) { G[best].hit[ci] = x.el; last = best; return; }
            var g = { t: x.t, l: x.l, tk: x.tk, hit: {} }; g.hit[ci] = x.el; G.splice(last + 1, 0, g); last++;
          });
        });
        box._G = G; box._S = S;
        toc.innerHTML = '<div class="lnxUTocH">Topics in ' + use.length + ' notes</div>' + G.map(function (g, gi) {
          var pin = [].some.call(Object.keys(g.hit), function (ci) { return g.hit[ci].classList.contains('lnLecSec'); });
          return '<a href="#" class="l' + Math.min(3, g.l) + '" data-g="' + gi + '">' + esc(titleCase(g.t)) + (pin ? ' <i class="lnPin" title="Stressed in lecture">\ud83d\udccc</i>' : '') + '<span class="lnxTags">' +
            use.map(function (r, ci) { return g.hit[ci] ? '<span class="lnxTagc">' + esc(r.tag) + '</span>' : ''; }).join('') + '</span></a>';
        }).join('');
      });
    }
    function goTopic(gi) {
      var G = box._G, S = box._S; if (!G || !G[gi]) return;
      var g = G[gi], bodies = box.querySelectorAll('.lnxColB');
      [].forEach.call(bodies, function (b, ci) {
        var el = g.hit[ci];
        if (!el && S[ci]) { var bs = 0; S[ci].forEach(function (x) { var v = topicSim(g.tk, x.tk); if (v > bs) { bs = v; el = x.el; } }); }
        if (!el) return;
        b.scrollTop += el.getBoundingClientRect().top - b.getBoundingClientRect().top - 6;
        el.classList.remove('lnFlash'); void el.offsetWidth; el.classList.add('lnFlash');
      });
      var r = box.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.5) window.scrollTo(0, window.scrollY + r.top - 64);
    }
    api.set = function (on) {
      api.on = !!on; try { localStorage.setItem('bmsomSideBy', on ? '1' : '0'); } catch (e) {}
      btn.setAttribute('aria-pressed', String(api.on)); pick.hidden = !api.on; box.hidden = !api.on;
      if (api.on) { host.hidden = true; tbox.hidden = true; chips(); if (built !== sel.join('|')) build(); }
      else { host.hidden = false; }
      paint();
    };
    btn.onclick = function () { api.set(!api.on); };
    pick.onclick = function (e) {
      var c = e.target.closest('.lnxChip'); if (!c) return;
      var k = c.getAttribute('data-k'), i = sel.indexOf(k);
      if (i >= 0) { if (sel.length > 1) sel.splice(i, 1); } else sel.push(k);
      sel = R.map(function (r) { return r.k; }).filter(function (q) { return sel.indexOf(q) >= 0; });
      try { localStorage.setItem(skey, JSON.stringify(sel)); } catch (e2) {}
      chips(); build();
    };
    box.querySelector('.lnxUToc').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-g]'); if (!a) return; e.preventDefault(); goTopic(+a.getAttribute('data-g'));
    });
    return api;
  }
  /* one lesson, or several joined with + (shown one after another as one set of notes) */
  function loadLessons(subj, slug) {
    var list = slug.split('+').filter(Boolean);
    if (list.length < 2) return getLesson(subj, slug);
    return Promise.all(list.map(function (sl) { return getLesson(subj, sl); })).then(function (Ls) {
      var secs = [];
      Ls.forEach(function (L) {
        secs.push({ id: L.slug + '--lesson', n: '', t: L.title, l: 1, b: [], _slug: L.slug, _les: 1 });
        (L.sections || []).forEach(function (s) { var c = {}; for (var k in s) c[k] = s[k]; c._slug = L.slug; secs.push(c); });
      });
      return { subject: subj, slug: list[0], slugs: list, title: Ls.map(function (L) { return L.title; }).join(' + '), lecturer: '', date: '', batch: '', sections: secs, combined: 1 };
    });
  }
  function versionsOf(x) { return (x.versions && x.versions.length) ? x.versions : [{ k: x.batch ? x.batch + ' trans' : 'Trans', s: x.slug }]; }
  function hubBody(subj, idx, marks, inline) {
    var les = idx.lessons || {}, by = {};
    Object.keys(les).forEach(function (id) { var x = les[id]; (by[x.shifting || '?'] = by[x.shifting || '?'] || []).push(x); });
    var ord = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' }, n = 0;
    var h = '<div class="lnHubGroups">';
    Object.keys(by).sort().forEach(function (sh) {
      h += '<details class="lnHubG" open><summary>' + (ord[sh] || sh) + ' shifting <small>' + by[sh].length + ' lessons</small></summary><div class="lnHubL">';
      by[sh].forEach(function (x) {
        n++;
        var m = marks[x.slug] || {}, c = [0, 0, 0]; Object.keys(m).forEach(function (u) { c[0] += m[u][0] ? 1 : 0; c[1] += m[u][1] ? 1 : 0; c[2] += m[u][2] ? 1 : 0; });
        var vs = versionsOf(x);
        h += '<div class="lnHubR" data-slug="' + esc(vs[0].s) + '"><label class="lnHubCk"><input type="checkbox" aria-label="Select ' + esc(x.title) + '"><i class="lnHubOrd"></i></label>' +
          '<div class="lnHubMain"><a class="lnHubA" href="#notes/' + subj + '/' + esc(vs[0].s) + '"><span class="lnHubN">' + n + '</span><span class="lnHubT">' + esc(x.title) +
          '<small>' + esc(x.lecturer || '') + '</small></span>' +
          '<span class="lnHubM">' + (c[0] ? '<b class="lnMk lnMk29">29</b>' : '') + (c[1] ? '<b class="lnMk lnMk28">28</b>' : '') + (c[2] ? '<b class="lnMk lnMkE">\ud83d\udccc</b>' : '') + '</span></a>' +
          '<div class="lnHubV">' + vs.map(function (v, i) { return '<button type="button" class="lnVer' + (i ? '' : ' on') + '" data-s="' + esc(v.s) + '">' + esc(v.k) + '</button>'; }).join('') + '</div></div></div>';
      });
      h += '</div></details>';
    });
    return h + '</div><div class="lnHubBar"><span class="lnHubSel">Tick lessons to read them one after the other</span><button type="button" class="lnBtn lnHubGo" disabled>Read together</button><button type="button" class="lnBtn lnHubClr" hidden>Clear</button></div>';
  }
  function wireHub(box, subj) {
    var sel = box.querySelector('.lnHubSel'), go = box.querySelector('.lnHubGo'), clr = box.querySelector('.lnHubClr'), order = [];
    function rowSlug(r) { return r.getAttribute('data-slug'); }
    function upd() {
      box.querySelectorAll('.lnHubR').forEach(function (r) { var i = order.indexOf(r); r.querySelector('.lnHubOrd').textContent = i >= 0 ? i + 1 : ''; r.classList.toggle('lnPicked', i >= 0); });
      go.disabled = order.length < 2; clr.hidden = !order.length;
      sel.textContent = order.length ? order.length + ' selected, read in this order' + (order.length < 2 ? ' (tick one more)' : '') : 'Tick lessons to read them one after the other';
    }
    box.addEventListener('change', function (e) {
      var r = e.target.closest('.lnHubR'); if (!r) return;
      var i = order.indexOf(r); if (e.target.checked && i < 0) order.push(r); else if (!e.target.checked && i >= 0) order.splice(i, 1);
      upd();
    });
    box.addEventListener('click', function (e) {
      var v = e.target.closest('.lnVer'); if (!v) return;
      var r = v.closest('.lnHubR'); r.querySelectorAll('.lnVer').forEach(function (b) { b.classList.toggle('on', b === v); });
      r.setAttribute('data-slug', v.getAttribute('data-s'));
      r.querySelector('.lnHubA').setAttribute('href', '#notes/' + subj + '/' + v.getAttribute('data-s'));
    });
    go.onclick = function () { if (order.length > 1) openPage(subj, order.map(rowSlug).join('+'), '', true); };
    clr.onclick = function () { order = []; box.querySelectorAll('.lnHubCk input').forEach(function (i) { i.checked = false; }); upd(); };
  }
  function renderHubPage(pg, subj) {
    pg.querySelector('.lnTT').textContent = 'Transes';
    Promise.all([getIdx(subj), getMarks(subj)]).then(function (r) {
      if (!pageOpen) return;
      var host = pg.querySelector('.lnHost');
      host.innerHTML = '<div class="lnHub"><div class="lnHead" data-lab="' + esc(labOf(subj)) + '" data-abbr="' + esc(abbrOf(subj)) + '"><h2 style="color:#006d6d!important;-webkit-text-fill-color:#006d6d!important;opacity:1!important">Trans Hub</h2><div class="lnMeta">' + Object.keys(r[0].lessons || {}).length + ' lecture notes \u00b7 tap a lesson to read it, or tick two or more to read them together</div></div>' + hubBody(subj, r[0], r[1], false) + '</div>';
      wireHub(host, subj);
    });
  }
  /* the Trans Hub also sits on the subject page, above the lesson list */
  var subjCtx = null;
  /* reading spot syncs to the account through the site's study-progress store */
  function ntok() { try { return (typeof authToken !== 'undefined' && authToken) ? authToken : ''; } catch (e) { return ''; } }
  function nrun() { return window.google && google.script && google.script.run ? google.script.run : null; }
  var cloudTimer = null;
  function cloudSave(subj) {
    if (!ntok() || !nrun()) return;
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(function () {
      var data = { last: '', at: {}, t: Date.now() };
      try {
        data.last = localStorage.getItem('bmsomNotesLast') || '';
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('bmsomNotesAt:' + subj + '/') === 0) data.at[k.slice(13)] = JSON.parse(localStorage.getItem(k)); }
        data.hy = localStorage.getItem('bmsomNotesHY') || '';
      } catch (e) {}
      try { localStorage.setItem('bmsomNotesCloudT:' + subj, String(data.t)); } catch (e) {}
      nrun().withSuccessHandler(function () {}).withFailureHandler(function () {}).saveMyStudyProgress({ authToken: ntok(), key: 'notes.' + subj, data: data, clientUpdatedAt: new Date().toISOString() });
    }, 2500);
  }
  function cloudLoad(subj, done) {
    if (!ntok() || !nrun()) { done(); return; }
    var fin = false, t = setTimeout(function () { if (!fin) { fin = true; done(); } }, 2500);
    nrun().withSuccessHandler(function (r) {
      if (fin) return; fin = true; clearTimeout(t);
      var d = r && (r.data || r); var lt = 0; try { lt = +localStorage.getItem('bmsomNotesCloudT:' + subj) || 0; } catch (e) {}
      if (d && d.t && d.t > lt) {
        try {
          if (d.last) localStorage.setItem('bmsomNotesLast', d.last);
          Object.keys(d.at || {}).forEach(function (k) { localStorage.setItem('bmsomNotesAt:' + k, JSON.stringify(d.at[k])); });
          localStorage.setItem('bmsomNotesHY', d.hy || ''); localStorage.setItem('bmsomNotesCloudT:' + subj, String(d.t));
        } catch (e) {}
      }
      done();
    }).withFailureHandler(function () { if (!fin) { fin = true; clearTimeout(t); done(); } }).getMyStudyProgress(ntok(), 'notes.' + subj);
  }
  function syncSubjectHub() {
    var panel = document.getElementById('topicListStep');
    var subj = String(window.currentTopicSubject || '').trim().toUpperCase();
    var old = document.getElementById('lnTransHub'); if (old) old.remove();
    if (!panel || !panel.offsetParent || !subj) { if (panel) delete panel.dataset.lnAuto; return; }
    if (panel.dataset.lnAuto === subj || pageOpen) return;
    panel.dataset.lnAuto = subj;
    getIdx(subj).then(function (idx) { return new Promise(function (res) { cloudLoad(subj, function () { res(idx); }); }); }).then(function (idx) {
      var les = idx.lessons || {}, ids = Object.keys(les); if (!ids.length || pageOpen) return;
      var first = ids.map(function (k) { return les[k]; }).sort(function (a, b) { return (a.shifting || 9) - (b.shifting || 9); })[0].slug;
      var last = ''; try { last = localStorage.getItem('bmsomNotesLast') || ''; } catch (e) {}
      var slug = last.indexOf(subj + '/') === 0 ? last.slice(subj.length + 1) : first;
      subjCtx = { panel: panel };
      openPage(subj, slug, '', true);
    });
  }
  setInterval(function () { if (!document.hidden) syncSubjectHub(); }, 1500);
  /* home page: the subject cards become the Trans Hub list, each with a tips button */
  var TIPKEYS = [[/clinical pathology|^cp$/i, 'clin-path'], [/clinical epi/i, 'epi'], [/medical ethics|^eth$/i, 'ethics'], [/anesthesiology|^anes$/i, 'anes'], [/behavioral|^behmed$/i, 'behmed'], [/microbiology|^mcb$/i, 'micro'], [/parasitology|^para$/i, 'parasito'], [/conference|mpprc/i, 'mpprc'], [/pharmac|^pharma$/i, 'pharma'], [/neuro/i, 'neuro'], [/obstetrics|^ob$/i, 'ob'], [/pediatrics|^pedia$/i, 'pedia'], [/preventive|^prevmed$/i, 'prevmed'], [/surgery|^surg$/i, 'surgery'], [/pathology|^patho$/i, 'pathology'], [/medicine|^med$/i, 'medicine']];
  function openTips(id) { var a = document.createElement('a'); a.href = '/study-tips.html#' + id; a.hidden = true; document.body.appendChild(a); a.click(); a.remove(); }
  function unitsOf(card, code) {
    var els = card.querySelectorAll('*');
    for (var j = 0; j < els.length; j++) { var t = [].slice.call(els[j].childNodes).filter(function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join(' '); var m = t.match(/^\s*([\d.]+)\s*units?\s*$/i); if (m) return parseFloat(m[1]); }
    var list = window.bootstrapData && window.bootstrapData.subjects || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].code || '').toUpperCase() === String(code || '').toUpperCase() && list[i].units) return parseFloat(list[i].units) || 0;
    return 0;
  }
  /* home page: the Trans Hub reader itself, with subjects as filters (cards hidden, still reachable by link) */
  var HOME = [], homeBox = null;
  function tipIdOf(code) { var x = HOME.filter(function (h) { return h.code === code; })[0]; return x ? x.tip : ''; }
  function homeName(code) { var x = HOME.filter(function (h) { return h.code === code; })[0]; return x ? x.name : labOf(code); }
  function homeChips(cur) {
    var grp = { now: 'Subjects', sem1: 'Sem 1 \u00b7 done', y3: 'Year 3' }, h = '';
    ['now', 'sem1', 'y3'].forEach(function (g) {
      var xs = HOME.filter(function (x) { return x.grp === g; }); if (!xs.length) return;
      h += '<div class="lnFSub"><span class="lnFGL">' + grp[g] + '</span>' + xs.map(function (x) {
        return '<button type="button" class="lnSChip' + (x.code === cur ? ' on' : '') + '" data-c="' + esc(x.code) + '">' + esc(x.name) + (x.u ? '<small>' + x.u + 'u</small>' : '') + '</button>';
      }).join('') + '</div>';
    });
    return h;
  }
  function markHas(fp) {
    fp.querySelectorAll('.lnSChip').forEach(function (c) {
      var code = c.getAttribute('data-c'); if (/^Y3:/.test(code)) return;
      getIdx(code).then(function (idx) { if (Object.keys(idx.lessons || {}).length) c.classList.add('has'); });
    });
  }
  function homeNone(pg, code) {
    var x = HOME.filter(function (h) { return h.code === code; })[0];
    var host = pg.querySelector('.lnHost');
    host.innerHTML = '<div class="lnNone"><p>No notes for ' + esc(homeName(code)) + ' yet.</p><button type="button" class="lnBtn lnNoneGo">Open ' + esc(homeName(code)) + ' \u2197</button></div>';
    host.querySelector('.lnNoneGo').onclick = function () { if (x && x.card) x.card.click(); };
    var lb = pg.querySelector('.lnLesBtn'); if (lb && lb.getAttribute('aria-pressed') !== 'true') lb.click();
  }
  function homeShow(code) {
    if (!homeBox) return;
    // A later explicit lesson route or subject selection must supersede this pending default load.
    var box = homeBox, gen = box._lnGen = (box._lnGen || 0) + 1;
    function live() { return box === homeBox && box.isConnected && box._lnGen === gen; }
    try { localStorage.setItem('bmsomHomeSubj', code); } catch (e) {}
    if (/^Y3:/.test(code)) { openPage(code, '', '', false, box); return; }
    getIdx(code).then(function (idx) {
      if (!live()) return null;
      return new Promise(function (res) { cloudLoad(code, function () { res(idx); }); });
    }).then(function (idx) {
      if (!idx || !live()) return;
      var les = idx.lessons || {}, ids = Object.keys(les), slug = '';
      if (ids.length) {
        var all = [], last = '';
        ids.forEach(function (k) { versionsOf(les[k]).forEach(function (v) { all.push(v.s); }); });
        try { last = localStorage.getItem('bmsomNotesLast:' + code) || ''; var g = localStorage.getItem('bmsomNotesLast') || ''; if (!last && g.indexOf(code + '/') === 0) last = g.slice(code.length + 1); } catch (e) {}
        if (last && last.split('+').every(function (s1) { return all.indexOf(s1) >= 0; })) slug = last;
        else slug = ids.map(function (k) { return les[k]; }).sort(function (a, b) { return (a.shifting || 9) - (b.shifting || 9); })[0].slug;
      }
      openPage(code, slug, '', false, box);
    });
  }
  function syncHomeList() {
    var g2 = document.getElementById('homeSubjectGrid'); if (!g2 || !g2.parentNode) return;
    var c2 = g2.querySelectorAll('.studySubjectCard[data-subject]'); if (!c2.length) return;
    addCss();
    var SEM1 = /^(OB|NEURO|PREV|PREVMED|MPPRC|PEDIA|CP)$/i, list = [], y3n = {}, seenC = {};
    document.querySelectorAll('#year3 .year3Card .studySubjectCode').forEach(function (e) { y3n[e.textContent.trim().toLowerCase()] = 1; });
    [].forEach.call(c2, function (card) {
      var name = (card.querySelector('.studySubjectCode') || card).textContent.trim(), code = (card.getAttribute('data-subject') || '').toUpperCase();
      if (y3n[name.toLowerCase()] || seenC[code]) return; seenC[code] = 1;
      var k = TIPKEYS.filter(function (x) { return x[0].test(name) || x[0].test(code); })[0];
      list.push({ code: code, name: name, u: unitsOf(card, code), card: card, grp: SEM1.test(code) ? 'sem1' : 'now', tip: k ? 'y2-' + k[1] : '' });
    });
    list.sort(function (a, b) { return (a.grp === b.grp ? 0 : a.grp === 'now' ? -1 : 1) || b.u - a.u || a.name.localeCompare(b.name); });
    var g3 = document.querySelector('#year3 .year3Grid');
    if (g3) [].forEach.call(g3.querySelectorAll('.year3Card'), function (card) {
      var sl = card.getAttribute('data-year3-subject') || '';
      list.push({ code: 'Y3:' + sl, name: (card.querySelector('.studySubjectCode') || card).textContent.trim(), u: 0, card: card, grp: 'y3', tip: sl ? 'y3-' + sl : '' });
    });
    HOME = list;
    g2.classList.add('lnGone');
    if (g3) {
      g3.classList.remove('lnGone'); g3.classList.add('lnSubjList');
      [].forEach.call(g3.querySelectorAll('.year3Card'), function (card) {
        if (card.querySelector('.lnTipBtn')) return;
        var sl = card.getAttribute('data-year3-subject') || '', nm = (card.querySelector('.studySubjectCode') || card).textContent.trim();
        var b = document.createElement('button'); b.type = 'button'; b.className = 'lnTipBtn'; b.textContent = '\ud83d\udca1'; b.setAttribute('aria-label', 'Study tips for ' + nm);
        b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); openTips('y3-' + sl); };
        card.appendChild(b);
      });
    }
    document.querySelectorAll('#year3 .lnHomeTH').forEach(function (h) { h.classList.add('lnGone'); });
    var hd = [].filter.call(g2.parentNode.children, function (e) { return e.classList.contains('lnHomeTH'); })[0];
    if (!hd) { hd = document.createElement('div'); hd.className = 'lnHomeTH'; hd.innerHTML = '<span>\ud83d\udcda Transes</span>'; g2.parentNode.insertBefore(hd, g2); }
    if (!homeBox || !homeBox.isConnected) {
      homeBox = document.getElementById('lnHome');
      if (!homeBox) { homeBox = document.createElement('div'); homeBox.id = 'lnHome'; homeBox.className = 'lnRoot'; homeBox.setAttribute('role', 'region'); homeBox.setAttribute('aria-label', 'Transes'); }
      hd.after(homeBox);
      var cur = '';
      try { cur = localStorage.getItem('bmsomHomeSubj') || ''; if (!cur) { var g = localStorage.getItem('bmsomNotesLast') || ''; cur = g.split('/')[0]; } } catch (e) {}
      if (/^Y3:/.test(cur) || !list.some(function (x) { return x.code === cur; })) cur = list.some(function (x) { return x.code === 'PHARMA'; }) ? 'PHARMA' : list[0].code;
      homeShow(cur);
    } else if (homeBox.previousElementSibling !== hd) hd.after(homeBox);
  }
  /* home page split into screens: one section shows at a time, picked from the tab bar or its arrows */
  var TABS = [
    { k: 'sx', l: '\ud83e\uddea Samplex', q: function () { return sxBank() === 'us' ? ['#home .usHubHome', '.usHubHome'] : ['#sxHub.sxHubHome']; } },
    /* Transes opens only from note links (a full page with a way back), so it has no button in the bar */
    { k: 'tr', l: '\ud83d\udcda Transes', link: true, q: ['#lnHome'] },
    /* these two open from small buttons on the banner, beside Friends */
    { k: 'gr', l: '\ud83d\udcca Grade Calculator', hl: '\ud83d\udcca Grades', hero: true, q: ['#bmsomGradeHub'] },
    /* Jan 2 (Peaches): Krillion and YL2 Memories are no longer used, so this screen is gone */
    { k: 'kr', l: '\u2728 Other', hide: true, q: ['#home .krLaunchWrap', '.krLaunchWrap', '#photoCollageHome'] },
    /* everything a Samplex bank can show; hidden unless the current screen shows it */
    { k: '_pool', hide: true, q: ['#year3', '#usmleHeader', '#home .usHubHome', '.usHubHome', '#sxHub.sxHubHome', '.sxYearBar:not(.lnY3Sx)'] }
  ];
  function tabEls(t) { var out = [], qs = typeof t.q === 'function' ? t.q() : t.q; qs.forEach(function (q) { document.querySelectorAll(q).forEach(function (e) { if (out.indexOf(e) < 0) out.push(e); }); }); return out; }
  /* Dec 30: "Transes too": a reload on Transes stays on Transes, on the lesson and spot you were reading
     (its Back to Samplex button is the way out). It used to always go back to Samplex. */
  function curTab() {
    var k = ''; try { k = localStorage.getItem('bmsomHomeTab') || ''; } catch (e) {}
    /* the USMLE tab is now a bank inside Samplex */
    if (k === 'us') { try { localStorage.setItem('bmsomSxBank', 'us'); localStorage.setItem('bmsomHomeTab', 'sx'); } catch (e) {} k = 'sx'; }
    return k || 'sx';
  }
  /* One Samplex hub with a bank picker beside Subject: Year 2, Year 3 or USMLE. Year 2 and Year 3 are the same
     hub on the year it already remembers; USMLE is its own hub. Each keeps its own saved answers, stars and COTE. */
  function sxBank() {
    var b = '', y = '';
    try { b = localStorage.getItem('bmsomSxBank') || ''; y = localStorage.getItem('bmsom-samplex-hub-year') || ''; } catch (e) {}
    if (b === 'us') return 'us';
    /* Year 3 is back in the Bank picker (its own screen and banner button stay off) */
    return y === '3' ? 'y3' : 'y2';
  }
  function setBank(b) {
    try { localStorage.setItem('bmsomSxBank', b); } catch (e) {}
    if (b !== 'us') {
      var want = b === 'y3' ? '3' : '2', y = '';
      try { y = localStorage.getItem('bmsom-samplex-hub-year') || '2'; } catch (e) {}
      if (y !== want && window.bmsomOpenHomeSamplex) window.bmsomOpenHomeSamplex(want);
    }
    syncTabs('sx'); syncBank();
    setTimeout(function () { syncTabs('sx'); syncBank(); fixGaps(); scrollToScreen('sx'); }, 60);
  }
  /* even spacing that does not depend on which stylesheet won: Samplex sits 10px under the banner, and the Bank picker has the same label gap as Subject */
  function fixGaps() {
    try {
      var hb = document.querySelector('#home .homeHeader');
      var hub = [].filter.call(document.querySelectorAll('#sxHub.sxHubHome,#usHub.usHubHome'), function (h) { return h.offsetParent !== null; })[0];
      if (hb && hb.offsetParent && hub) {
        var cur = parseFloat(getComputedStyle(hub).marginTop) || 0;
        var d = hub.getBoundingClientRect().top - hb.getBoundingClientRect().bottom;
        if (d > (hub.id === 'usHub' && cur < 0 ? -160 : -40) && d < 200 && Math.abs(d - 10) > 1) hub.style.setProperty('margin-top', Math.max(-80, Math.round(cur - (d - 10))) + 'px', 'important');
      }
      var tr = function (sel) {
        var l = sel.previousElementSibling, r = document.createRange();
        if (l) r.selectNodeContents(l); else { var t = sel.parentNode.firstChild; if (!t || t === sel) return null; r.selectNode(t); }
        var b = r.getBoundingClientRect(); return b.width ? b.right : null;
      };
      [].forEach.call(document.querySelectorAll('select[aria-label="Question bank"]'), function (bs) {
        if (!bs.offsetParent) return;
        var hd = bs.closest('.sxHL,.usHL') || bs.parentNode.parentNode;
        var ss = [].filter.call(hd.querySelectorAll('select'), function (x) { return x !== bs && x.offsetParent; })[0];
        var rb = tr(bs); if (rb == null) return;
        var gb = bs.getBoundingClientRect().left - rb, gs = 18;
        if (ss) { var rs = tr(ss); if (rs != null) { var v = ss.getBoundingClientRect().left - rs; if (v >= 8 && v <= 30) gs = v; } }
        if (Math.abs(gb - gs) > 1) { var cm = parseFloat(getComputedStyle(bs).marginLeft) || 0; bs.style.setProperty('margin-left', Math.max(0, Math.round(cm + gs - gb)) + 'px', 'important'); }
      });
    } catch (e) {}
  }
  function syncBank() {
    var cur = sxBank();
    [['#sxHub.sxHubHome .sxHL', 'sxSwap', '.sxSwap:not(.lnBank)'], ['#usHub.usHubHome .usHL', 'usSwap', '.usSwap:not(.lnBank)']].forEach(function (d) {
      document.querySelectorAll(d[0]).forEach(function (hl) {
        var lab = hl.querySelector('.lnBank');
        if (!lab) {
          lab = document.createElement('label'); lab.className = d[1] + ' lnBank';
          lab.innerHTML = '<span>Bank</span><select aria-label="Question bank"><option value="y2">Year 2</option><option value="y3">Year 3</option><option value="us">USMLE</option></select>';
          lab.querySelector('select').addEventListener('change', function (e) { setBank(e.target.value); });
          var subj = hl.querySelector(d[2]);
          if (subj) subj.before(lab); else hl.appendChild(lab);
        }
        var sel = lab.querySelector('select'); if (sel.value !== cur && document.activeElement !== sel) sel.value = cur;
      });
    });
    /* units beside the subject: in the title and in the Subject picker */
    var uf = window.bmsomSubjectUnits, ut = function (u) { return u + (u === 1 ? ' unit' : ' units'); };
    if (uf) document.querySelectorAll('#sxHub.sxHubHome').forEach(function (hub) {
      var sel = hub.querySelector('#sxSubj'), ti = hub.querySelector('.sxHL .sxTitle');
      /* units show beside the title only, not in the Subject picker */
      if (ti && sel) {
        var u = uf(sel.value), sp = ti.querySelector('.lnUnits');
        if (!u) { if (sp) sp.remove(); }
        else { if (!sp) { sp = document.createElement('span'); sp.className = 'lnUnits'; ti.appendChild(sp); } if (sp.textContent !== ut(u)) sp.textContent = ut(u); }
      }
    });
    /* the Year 3 screen keeps a way into its samplex, now in the Samplex tab */
    var tools = null; /* Year 3 is off for now */
    if (tools) {
      var ln = document.querySelector('#year3 .lnY3Sx');
      if (!ln) {
        ln = document.createElement('button'); ln.type = 'button'; ln.className = 'sxYearBar lnY3Sx';
        ln.innerHTML = '<span>Year 3 Samplex<small>Past exam questions for every Year 3 subject, in the Samplex tab</small></span><i>Open \u2197</i>';
        ln.onclick = function () { setBank('y3'); };
      }
      if (tools.nextElementSibling !== ln) tools.after(ln);
    }
  }
  /* The tab row under the banner is gone: Samplex is the page. Year 3, Grades and Other open from the
     banner's small buttons, Transes from note links, and each of those has a Back to Samplex button. */
  function scrollToScreen(k) {
    var t = TABS.filter(function (x) { return x.k === k; })[0], el = t && tabEls(t).filter(function (e) { return e.offsetParent; })[0];
    if (!el) return;
    var r = el.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.6) window.scrollTo(0, window.scrollY + r.top - 8);
  }
  function goScreen(k) { syncTabs(k); setTimeout(function () { scrollToScreen(k); }, 40); }
  function syncHeroTabs(k) {
    var wrap = document.querySelector('#home .lnHeroBtns'); if (!wrap) return;
    TABS.forEach(function (t) {
      if (!t.hero) return;
      var b = wrap.querySelector('.lnHeroTab[data-k="' + t.k + '"]'), has = tabEls(t).length > 0;
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'lnHeroTab'; b.dataset.k = t.k; b.textContent = t.hl; b.setAttribute('aria-label', t.l.replace(/^\S+\s/, ''));
        b.onclick = function () { goScreen(curTab() === t.k ? 'sx' : t.k); };
      }
      if (b.parentNode !== wrap || b.nextElementSibling && !b.nextElementSibling.classList.contains('lnHeroTab')) wrap.appendChild(b);
      b.hidden = !has;
      b.classList.toggle('on', t.k === k); b.setAttribute('aria-pressed', t.k === k ? 'true' : 'false');
    });
  }
  function syncTabs(go) {
    var g2 = document.getElementById('homeSubjectGrid'), box = document.getElementById('lnHome');
    if (!g2 || !g2.parentNode || !box) return;
    var y2h = [].filter.call(g2.parentNode.children, function (e) { return e.tagName === 'H3' && /year\s*2/i.test(e.textContent); })[0];
    var bar = document.getElementById('lnTabs');
    var valid = TABS.filter(function (t) { return !t.hide && (t.k === 'sx' || tabEls(t).length); });
    var avail = valid.filter(function (t) { return !t.hero && !t.link; });
    var k = go || curTab(); if (!valid.some(function (t) { return t.k === k; })) k = 'sx';
    if (go) { try { localStorage.setItem('bmsomHomeTab', k); } catch (e) {} }
    if (!bar) {
      bar = document.createElement('nav'); bar.id = 'lnTabs'; bar.setAttribute('aria-label', 'Home sections');
      bar.innerHTML = '<button type="button" class="lnTabArr" data-d="-1" aria-label="Previous section">\u2039</button><div class="lnTabList"></div><button type="button" class="lnTabArr" data-d="1" aria-label="Next section">\u203a</button>';
      bar.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var av = TABS.filter(function (t) { return !t.hide && !t.hero && !t.link && tabEls(t).length; }), i = av.map(function (t) { return t.k; }).indexOf(curTab());
        var nk = b.hasAttribute('data-k') ? b.getAttribute('data-k') : (av[i + (+b.getAttribute('data-d'))] || {}).k;
        if (!nk) return;
        syncTabs(nk);
        var r = bar.getBoundingClientRect(); if (r.top < 0 || r.top > 80) window.scrollTo(0, window.scrollY + r.top - 4);
      };
    }
    var anchor = y2h || g2.parentNode.querySelector('.lnHomeTH') || box;
    if (bar.nextElementSibling !== anchor) anchor.parentNode.insertBefore(bar, anchor);
    /* sit close under the banner, whatever empty space the page leaves there */
    var hero = document.querySelector('#home .homeHeader');
    /* Only while the bar is in its own place. Once the page is scrolled the bar sticks to the top of the
       screen and the banner has scrolled away, so the gap read then was thousands of pixels: the old code
       turned that into a huge negative margin every 1.5 s and the whole page jumped up and down. */
    if (hero && hero.offsetParent && bar.offsetParent) {
      var cur = parseFloat(bar.style.marginTop) || 6, br = bar.getBoundingClientRect(), hb = hero.getBoundingClientRect().bottom, gap = br.top - hb;
      if (br.top > 1 && hb > 0 && Math.abs(gap - 8) > 2) bar.style.setProperty('margin-top', Math.max(-160, Math.min(6, cur - (gap - 8))) + 'px', 'important');
      else if (cur < -160) bar.style.setProperty('margin-top', '6px', 'important');
    }
    var keyNow = avail.map(function (t) { return t.k; }).join(',') + '|' + k;
    if (bar.dataset.key !== keyNow) {
      bar.dataset.key = keyNow;
      bar.querySelector('.lnTabList').innerHTML = avail.map(function (t) { return '<button type="button" class="lnTabB' + (t.k === k ? ' on' : '') + '" data-k="' + t.k + '" aria-pressed="' + (t.k === k) + '">' + t.l + '</button>'; }).join('');
      var ai = avail.map(function (t) { return t.k; }).indexOf(k);
      bar.querySelectorAll('.lnTabArr')[0].disabled = ai <= 0; bar.querySelectorAll('.lnTabArr')[1].disabled = ai >= avail.length - 1;
      var on = bar.querySelector('.lnTabB.on'); if (on && on.scrollIntoView) { var L = bar.querySelector('.lnTabList'); L.scrollLeft = on.offsetLeft - (L.clientWidth - on.offsetWidth) / 2; }
    }
    var show = [];
    TABS.forEach(function (t) { if (t.k === k) show = tabEls(t); });
    var at = bar;
    show.forEach(function (e) { if (e.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING && !e.contains(bar)) { at.after(e); at = e; } });
    var krW = document.querySelector('#home .krLaunchWrap') || document.querySelector('.krLaunchWrap'), mem = document.getElementById('photoCollageHome');
    if (krW && mem && krW.nextElementSibling !== mem) krW.after(mem);
    var y3 = document.getElementById('year3');
    TABS.forEach(function (t) { tabEls(t).forEach(function (e) {
      var vis = show.indexOf(e) >= 0 || (k === 'sx' && e === y3 && show.some(function (x) { return y3.contains(x); }));
      e.classList.toggle('lnTabOff', !vis);
    }); });
    if (y3) y3.classList.toggle('lnSxOnly', k === 'sx' && !y3.classList.contains('lnTabOff'));
    if (k === 'y3' && y3) { y3.classList.remove('lnTabOff'); y3.classList.remove('lnSxOnly'); }
    [y2h, g2.parentNode.querySelector('.lnHomeTH')].forEach(function (e) { if (e) e.classList.add('lnTabOff'); });
    syncHeroTabs(k);
    document.documentElement.classList.toggle('lnOnTr', k === 'tr');
    if (k !== 'sx' && !document.getElementById('lnTransBack')) { var tb = document.createElement('button'); tb.type = 'button'; tb.id = 'lnTransBack'; tb.textContent = '\u2190 Back to Samplex'; tb.onclick = function () { tb.remove(); goScreen('sx'); }; document.body.appendChild(tb); }
    if (k === 'sx') { var ob = document.getElementById('lnTransBack'); if (ob) ob.remove(); }
  }
  window.bmsomHomeTab = function (k) { syncTabs(k); };
  /* home order: Year 2 Trans Hub, USMLE, then Year 3 and Krillion */
  function syncHomeOrder() {
    var us = document.querySelector('#home .usHubHome') || document.getElementById('usmleHeader');
    if (!us || !us.parentElement) return;
    var after = us, y3 = document.getElementById('year3'), kr = document.querySelector('#home .krLaunchWrap');
    [y3, kr].forEach(function (el) {
      if (!el || el === after) return;
      if (after.nextElementSibling !== el) after.after(el);
      after = el;
    });
  }
  /* Dec 31: the photo banner and its buttons are gone. The account button sits on the hub's own banner
     (the SBR band in Year 2 / Year 3, the USMLE band in USMLE), at its bottom right under SBR. */
  var lnAcctBtn = null;
  function syncAccount() {
    /* keep hold of the button: a hub redraw can drop the band it sits in */
    var btn = lnAcctBtn = document.getElementById('bmsomAccountButton') || lnAcctBtn, st = document.getElementById('status');
    var hero = document.querySelector('#home .homeHeader'), bb = document.querySelector('.brandBar');
    if (document.title !== 'bmsom-sbr') document.title = 'bmsom-sbr';
    if (!btn) return;
    addCss();
    var old = btn.parentNode;
    btn.classList.add('lnAcctTop'); if (st) st.classList.add('lnAcctHid');
    if (bb) bb.classList.add('lnAcctHid');
    if (hero) {
      /* keep a hidden holder so code that still looks for the banner's button row finds one */
      hero.classList.add('lnHeroRel');
      if (!hero.querySelector('.lnHeroBtns')) { var w = document.createElement('div'); w.className = 'lnHeroBtns'; hero.appendChild(w); }
    }
    var band = [].filter.call(document.querySelectorAll('#home #sxHub .sxHR, #home #usHub .usBand, #sxHub .sxHR, #usHub .usBand'), function (e) { return e.offsetParent !== null; })[0];
    if (band) {
      band.classList.add('lnAcctBand');
      if (btn.parentNode !== band || band.lastElementChild !== btn) band.appendChild(btn);
    } else if (!btn.closest('.lnAcctBand') && (!btn.parentNode || btn.closest('.homeHeader'))) {
      if (st && st.parentNode && btn.previousElementSibling !== st) st.after(btn);
    }
    if (old && old !== btn.parentNode && old.classList && !old.classList.contains('lnHeroBtns') && !old.classList.contains('lnAcctBand') && !old.textContent.trim() && !old.querySelector('button,a,img,input')) old.classList.add('lnAcctHid');
  }
  /* runs often while the page is drawing so the new home is in place before anything old shows, then settles to every 1.5 s */
  function homeTick() {
    try { syncHomeList(); syncHomeOrder(); syncAccount(); syncTabs(); syncBank(); fixGaps(); } catch (e) {}
    var h = document.getElementById('home');
    if (document.getElementById('lnTabs') || !h || h.classList.contains('hidden')) document.documentElement.classList.add('lnReady');
  }
  var fastT = setInterval(homeTick, 120);
  setTimeout(function () { clearInterval(fastT); setInterval(function () { if (!document.hidden) homeTick(); }, 1500); }, 8000);
  /* keep side lists pinned while the page scrolls, even where a parent stops position:sticky */
  function pinSides() {
    /* Dec 27: the hub now moves its own side list (sideFollowNow in samplex-hub.js). Pinning it here too
       left an inline left offset that pushed the list over the question, so this only clears old styles. */
    document.querySelectorAll('#sxHub .sxSbSide').forEach(function (side) {
      var ol = side.querySelector('.sxOl'); if (!ol) return;
      if (ol.style.left || ol.style.position || ol.style.width || ol.style.maxHeight) { ol.style.position = ''; ol.style.top = ''; ol.style.left = ''; ol.style.width = ''; ol.style.bottom = ''; ol.style.maxHeight = ''; ol.style.zIndex = ''; }
      if (side.style.position) side.style.position = '';
      return;
      var r = side.getBoundingClientRect(), top = 10, h = Math.min(ol.scrollHeight, window.innerHeight - 2 * top);
      side.style.position = 'relative';
      if (r.top >= top || r.height <= h + 4 || !side.offsetParent) { ol.style.position = ''; ol.style.top = ''; ol.style.left = ''; ol.style.width = ''; ol.style.bottom = ''; return; }
      if (r.bottom > h + top) { ol.style.position = 'fixed'; ol.style.top = top + 'px'; ol.style.bottom = ''; ol.style.left = r.left + 'px'; ol.style.width = r.width + 'px'; }
      else { ol.style.position = 'absolute'; ol.style.top = 'auto'; ol.style.bottom = '0'; ol.style.left = '0'; ol.style.width = '100%'; }
      ol.style.maxHeight = (window.innerHeight - 2 * top) + 'px'; ol.style.zIndex = '6';
    });
  }
  /* Samplex question view: Prev / Next stay at the bottom of the screen while the answer, ratios and notes below it are open */
  /* iPad Safari can report a screen bottom that is higher than the real one (after a window resize in
     Stage Manager, the keyboard, a toolbar change or zoom). Everything pinned to the bottom then floats
     mid-page. The visual viewport still knows the real bottom: shift the bottom bars by the difference. */
  var vvDy = 0, vvBig = null, vvProbe = null, vvNudgeAt = 0, vvTouchY = 0;
  /* Dec 26: in an iPad split view or Stage Manager window, Safari can keep a stale, much shorter screen
     height after the window changes size. Fixed and sticky things (Prev / Next, the up arrow) then sit on
     that stale bottom, in the middle of the screen, and the visual viewport may report the same stale
     height. Other measures still know the real height: CSS large/dynamic viewport units, the root box,
     and where fingers actually touch the screen. The largest believable one is taken as the real bottom,
     and the page is nudged by one pixel so Safari recomputes its own height. */
  function vvRealH() {
    if (!vvProbe && document.body) {
      vvProbe = document.createElement('div');
      vvProbe.setAttribute('aria-hidden', 'true');
      vvProbe.style.cssText = 'position:fixed;left:-9px;top:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none;z-index:-1';
      document.body.appendChild(vvProbe);
    }
    var ih = window.innerHeight, hs = [ih];
    if (vvProbe) hs.push(vvProbe.getBoundingClientRect().height);
    hs.push(document.documentElement.clientHeight);
    if (vvTouchY) hs.push(vvTouchY + 2);
    var cap = (window.outerHeight || 0) > 0 ? window.outerHeight : 1e9;
    return Math.max.apply(null, hs.filter(function (h) { return h > 0 && h <= cap + 4; }));
  }
  ['touchstart', 'touchmove'].forEach(function (ev) {
    window.addEventListener(ev, function (e) {
      var t = e.touches && e.touches[0]; if (!t) return;
      if (t.clientY > window.innerHeight + 20 && t.clientY > vvTouchY) { vvTouchY = Math.round(t.clientY); vvFix(); }
    }, { passive: true });
  });
  window.addEventListener('resize', function () { vvTouchY = 0; });
  function vvFix() {
    var vv = window.visualViewport; if (!vv) return;
    var d = Math.round(vv.offsetTop + vv.height - window.innerHeight);
    var rh = vvRealH(), gap = Math.round(rh - window.innerHeight);
    if (gap > Math.max(40, window.innerHeight * 0.1)) {
      /* the real screen is taller than Safari's own height: ask Safari to recompute once in a while */
      var now0 = Date.now();
      if (now0 - vvNudgeAt > 3000) { vvNudgeAt = now0; try { var y0 = window.scrollY; window.scrollTo(window.scrollX, y0 + 1); window.scrollTo(window.scrollX, y0); } catch (e) {} }
      if (gap > d) d = gap;
    }
    /* Dec 25: only small, real gaps are corrected. While pinch-zoomed, while the keyboard is up (typing in
       Find), or when the two heights disagree by a large amount for a moment (Safari toolbar animating),
       the shift lifted Prev / Next to the middle of the screen and it flickered there. */
    var ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
    /* Dec 25 (later): in an iPad Stage Manager window Safari can keep a stale, much smaller screen height
       for as long as the window stays open, so the big gap is real there. A big gap is corrected once it has
       held steady for 0.7 s (a toolbar animation or keyboard never holds still that long). */
    if (Math.abs(d) < 2 || (vv.scale && Math.abs(vv.scale - 1) > 0.01) || typing) d = 0;
    /* Dec 26: a big negative gap (screen bottom reported far above the window's bottom, seen in an iPad
       Stage Manager window beside another app) lifted Prev / Next to the middle of the screen, over the
       concept buttons. Only a small lift is ever real (a bottom toolbar), so big lifts are ignored and
       the bar stays on the bottom edge. */
    else if (d < 0 && -d > Math.min(90, window.innerHeight * 0.12)) d = 0;
    else if (Math.abs(d) > window.innerHeight * 0.2) {
      var now = Date.now();
      if (!vvBig || Math.abs(vvBig.d - d) > 4) { vvBig = { d: d, t: now }; setTimeout(vvFix, 750); d = vvDy; }
      else if (now - vvBig.t < 700) d = vvDy;
    } else vvBig = null;
    if (d !== vvDy) { vvDy = d; document.documentElement.style.setProperty('--ln-vv-dy', d + 'px'); }
  }
  if (window.visualViewport) {
    ['resize', 'scroll'].forEach(function (ev) { window.visualViewport.addEventListener(ev, function () { vvFix(); }, { passive: true }); });
    window.addEventListener('resize', vvFix); window.addEventListener('resize', function () { setTimeout(fixGaps, 120); }); window.addEventListener('orientationchange', function () { setTimeout(vvFix, 300); });
    setInterval(vvFix, 1000); vvFix();
  }
  /* Dec 25: a sticky bar only sticks inside the nearest box that clips or scrolls. Any box around the hub
     with overflow hidden (or overflow-x hidden alone, which makes the box scroll vertically) quietly took
     the bar's pinning away, so Prev / Next sat under the question again. Such boxes are switched to
     overflow clip, which still cuts off anything wide (no sideways page slide) but lets the bar stick.
     A box that really scrolls its own content is left as it is. */
  function freeSticky(nav) {
    var now = Date.now(); if (nav.__lnFree && now - nav.__lnFree < 4000) return; nav.__lnFree = now;
    for (var el = nav.parentElement; el && el !== document.documentElement; el = el.parentElement) {
      var cs = getComputedStyle(el), ox = cs.overflowX, oy = cs.overflowY;
      if ((ox === 'visible' || ox === 'clip') && (oy === 'visible' || oy === 'clip')) continue;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 2 && el.clientHeight < window.innerHeight * 0.95) continue;
      if (el === document.body && document.scrollingElement === document.body) continue;
      el.style.setProperty('overflow-x', ox === 'visible' ? 'visible' : 'clip', 'important');
      el.style.setProperty('overflow-y', oy === 'hidden' || oy === 'clip' ? 'clip' : 'visible', 'important');
      (window.__lnFreed = window.__lnFreed || []).push((el.id ? '#' + el.id : el.tagName.toLowerCase()) + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '') + ' ' + ox + '/' + oy);
    }
  }
  function floatNav(nav, card, vh0) {
    var f = document.getElementById('lnFloatNav'), cr = card.getBoundingClientRect();
    var on = f && f.classList.contains('on');
    var want = nav.offsetParent && cr.width > 0 && cr.top > vh0 - (on ? 2 : 6) - (nav.offsetHeight || 50);
    if (!want) { if (on) f.classList.remove('on'); return; }
    if (!f) {
      f = document.createElement('div'); f.id = 'lnFloatNav'; f.className = 'sxNav';
      f.innerHTML = '<button type="button" class="sxNb" data-go="sxPrev"></button><span class="sxCtr"></span><button type="button" class="sxNb" data-go="sxNext"></button>';
      f.addEventListener('click', function (e) { var b = e.target.closest('button[data-go]'); if (!b) return; var nv = f.__nav, r = nv && nv.querySelector('[id="' + b.getAttribute('data-go') + '"]'); if (r && !r.disabled) r.click(); });
      document.body.appendChild(f);
    }
    f.__nav = nav; var p = nav.querySelector('[id="sxPrev"]'), n = nav.querySelector('[id="sxNext"]'), bs = f.querySelectorAll('button');
    [[bs[0], p], [bs[1], n]].forEach(function (x) { var src = x[1]; if (!src) { x[0].style.visibility = 'hidden'; return; } x[0].style.visibility = ''; if (x[0].textContent !== src.textContent) x[0].textContent = src.textContent; if (x[0].disabled !== src.disabled) x[0].disabled = src.disabled; });
    var c = nav.querySelector('.sxCtr'), fc = f.querySelector('.sxCtr'); if (c && fc.textContent !== c.textContent) fc.textContent = c.textContent;
    var l = Math.round(cr.left) + 'px', w = Math.round(cr.width) + 'px';
    if (f.style.left !== l) f.style.left = l; if (f.style.width !== w) f.style.width = w;
    if (!on) f.classList.add('on');
  }
  var floatSeen = false;
  function pinNav() {
    floatSeen = false;
    try { pinNav0(); } finally {
      /* no Samplex bar on screen any more (another bank, subject or page): take the floating copy down */
      var f = document.getElementById('lnFloatNav'); if (f && !floatSeen && f.classList.contains('on')) f.classList.remove('on');
    }
  }
  function pinNav0() {
    document.querySelectorAll('#sxHub .sxNav, #lnHome .lnxNav').forEach(function (nav) {
      /* the copy at the bottom of the Lessons and concepts list moves with that list: never pin or float it */
      if (nav.classList.contains('sxNavSide')) return;
      /* Jan 3 (Peaches): "Put it back under the question but as a fixed panel": the Samplex
         Prev / Next row stays in place under the question, so it is never pinned or floated */
      if (nav.closest('#sxHub')) { if (nav.classList.contains('lnNavPin')) nav.classList.remove('lnNavPin'); return; }
      var card = nav.parentElement; if (!card) return;
      if (nav.offsetParent) freeSticky(nav);
      var ph = nav.previousElementSibling;
      if (!ph || !ph.classList.contains('lnNavPh')) { ph = document.createElement('div'); ph.className = 'lnNavPh'; nav.before(ph); }
      if (!nav.offsetParent && !nav.classList.contains('lnNavPin')) return;
      /* Transes: the bar is sticky (CSS), so the browser keeps it on the bottom edge by itself. Moving a fixed bar
         by measuring went wrong on iPad Safari: the bar slid off screen while scrolling and the up arrow, which
         sits above it, drifted up the page. Here we only note whether it is stuck, for the arrow and the list. */
      /* the Samplex bar is sticky too now: a fixed bar had to be measured and re-pinned after every redraw,
         so it vanished for a moment each time the card changed */
      if (nav.closest('#lnHome') || nav.closest('#sxHub')) {
        if (ph.style.height !== '0px') ph.style.height = '0px';
        if (nav.style.left || nav.style.width || nav.style.bottom) { nav.style.left = ''; nav.style.width = ''; nav.style.bottom = ''; }
        var nr = nav.getBoundingClientRect(), vh0 = window.innerHeight;
        /* measure without the visual-viewport shift (it only applies while pinned), so pinning can't switch itself off and on */
        var was = nav.classList.contains('lnNavPin'), sh = was ? vvDy : 0, nt = nr.top - sh, nb = nr.bottom - sh;
        /* Dec 25: "it needs to follow me": a sticky bar only sticks while its question box is on screen. When the
           box is below the screen (reading the filters above it), a copy of the bar is shown on the bottom edge.
           The copy lives directly in the page body, so no box around the hub can carry it away, and its buttons
           press the real Prev / Next. It hands over at the moment the box's top meets the bottom edge. */
        if (nav.closest('#sxHub') && card && nav.offsetParent) { floatSeen = true; floatNav(nav, card, vh0); }
        var stuck = nr.height > 0 && nt < vh0 && nb > vh0 - (was ? 8 : 3);
        if (stuck !== was) nav.classList.toggle('lnNavPin', stuck);
        return;
      }
      var vh = window.innerHeight, h = nav.offsetHeight, pr = ph.getBoundingClientRect(), cr = card.getBoundingClientRect();
      var pin = pr.top + h > vh - 2 && cr.top < vh - h - 60 && cr.width > 0;
      if (pin) {
        nav.classList.add('lnNavPin'); if (ph.style.height !== h + 'px') ph.style.height = h + 'px'; if (nav.style.width !== cr.width + 'px') nav.style.width = cr.width + 'px';
        if (!nav.style.left) { nav.style.left = cr.left + 'px'; nav.style.bottom = '0px'; }
        /* a parent with a transform makes "fixed" relative to that parent: measure and correct so the bar sits on the screen's bottom edge */
        for (var k = 0; k < 2; k++) {
          var r = nav.getBoundingClientRect();
          var b0 = parseFloat(nav.style.bottom) || 0, l0 = parseFloat(nav.style.left) || 0;
          if (Math.abs(r.bottom - vh) > 1) nav.style.bottom = (b0 + r.bottom - vh) + 'px';
          if (Math.abs(r.left - cr.left) > 1) nav.style.left = (l0 - (r.left - cr.left)) + 'px';
        }
      } else if (nav.classList.contains('lnNavPin')) {
        nav.classList.remove('lnNavPin'); ph.style.height = '0px'; nav.style.left = ''; nav.style.width = ''; nav.style.bottom = '';
      }
    });
  }
  /* round "back to top" button on every screen once the page is scrolled down; it sits just above a pinned Prev/Next bar */
  function topBtn() {
    var b = document.getElementById('lnTopBtn');
    if (!b) {
      if (!document.body) return;
      addCss();
      b = document.createElement('button'); b.type = 'button'; b.id = 'lnTopBtn'; b.setAttribute('aria-label', 'Back to top'); b.textContent = '\u2191';
      b.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); document.querySelectorAll('.lnPage,#lnPage').forEach(function (e) { if (e.scrollTop) e.scrollTo({ top: 0, behavior: 'smooth' }); }); };
      document.body.appendChild(b);
    }
    var vh = window.innerHeight, y = window.scrollY || document.documentElement.scrollTop || 0;
    var pg = document.getElementById('lnPage'); if (pg && pg.offsetParent && pg.scrollTop > y) y = pg.scrollTop;
    var show = y > 500, bot = 16;
    document.querySelectorAll('.lnNavPin').forEach(function (n) { if (!n.getClientRects().length) return; var r = n.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) bot = Math.max(bot, Math.min(n.offsetHeight + 10, vh - r.top + 10)); });
    b.classList.toggle('on', show);
    b.style.bottom = bot + 'px'; b.style.top = 'auto';
    /* the "N save finishing…" note sat on top of the Next button: keep it above a pinned Prev / Next bar
       (and above the back to top button when that shows) */
    var navH = bot > 16 ? Math.round(bot - 10) : 0;
    if (document.documentElement.style.getPropertyValue('--ln-nav-h') !== navH + 'px') document.documentElement.style.setProperty('--ln-nav-h', navH + 'px');
    var pill = document.getElementById('bmsomSyncPill');
    if (pill) {
      var pb = (navH ? navH + 8 : 14) + (show ? 58 : 0);
      if (pill.style.bottom !== pb + 'px') { pill.style.setProperty('bottom', pb + 'px', 'important'); pill.style.setProperty('top', 'auto', 'important'); }
    }
  }
  /* Wide screens (iPad landscape, Stage Manager): the side contents list sticks while reading.
     It used a fixed top, so it slid over the tab bar and the banner when those stay at the top.
     Measure what is pinned at the top of the screen above the list and start the list below it,
     and stop it above a pinned Prev / Next bar. */
  /* pinned over the list: a fixed or sticky box that does not also hold the list
     (the full-page lesson view is itself a fixed layer, and that must not count) */
  function isPinned(el, toc) {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el.contains(toc)) return false;
      var p = getComputedStyle(el).position; if (p === 'fixed' || p === 'sticky') return true;
    }
    return false;
  }
  function fitToc() {
    document.querySelectorAll('#lnHome .lnToc, #lnPage .lnToc').forEach(function (toc) {
      if (!toc.offsetParent || window.innerWidth < 980) { if (toc.style.top) { toc.style.removeProperty('top'); toc.style.removeProperty('max-height'); } return; }
      var r = toc.getBoundingClientRect(), x = Math.min(window.innerWidth - 2, Math.max(2, r.left + 12)), top = 8;
      for (var y = 2; y < window.innerHeight * 0.6; y += 8) {
        var els = document.elementsFromPoint(x, y), hit = null;
        for (var i = 0; i < els.length; i++) { if (!toc.contains(els[i])) { hit = els[i]; break; } }
        if (!hit || !isPinned(hit, toc)) break;
        top = y + 8;
      }
      var bot = window.innerHeight;
      document.querySelectorAll('.lnNavPin').forEach(function (n) { if (!n.getClientRects().length) return; var nr = n.getBoundingClientRect(); if (nr.top < bot && nr.bottom > 0) bot = nr.top; });
      var ml = document.querySelector('#bmw-radio .bmw-launch');
      if (ml && ml.getClientRects().length) { var mr = ml.getBoundingClientRect(), tr = toc.getBoundingClientRect(); if (mr.right > tr.left && mr.left < tr.right && mr.top > top && mr.top < bot) bot = mr.top - 4; }
      var mh = Math.max(160, bot - top - 10);
      var ot = parseFloat(toc.style.top), om = parseFloat(toc.style.maxHeight);
      if (isNaN(ot) || Math.abs(ot - top) > 6) toc.style.setProperty('top', top + 'px', 'important');
      if (isNaN(om) || Math.abs(om - mh) > 6) toc.style.setProperty('max-height', mh + 'px', 'important');
    });
  }
  /* One scroll handler for all of the above, at most once per frame. Each of them used to run on every
     scroll event (and pinNav and pinSides synchronously), measuring and moving boxes mid-scroll on very
     long pages, which made iPad scrolling stutter. The contents list is re-measured at most every 250 ms. */
  var lnFrame = 0, lnTocAt = 0;
  function lnTick() {
    lnFrame = 0; if (document.hidden) return;
    try { pinNav(); pinSides(); topBtn(); } catch (e) {}
    var n = Date.now(); if (lnTocDirty && n - lnTocAt > 250) { lnTocAt = n; lnTocDirty = false; try { fitToc(); } catch (e) {} }
  }
  function lnOnScroll() { if (!lnFrame) lnFrame = requestAnimationFrame(lnTick); }
  /* Dec 25: the contents list is re-measured only after a real scroll or resize (not on the 0.8 s timer),
     and only moved when the change is more than a few pixels, so it no longer flickers while you read */
  var lnTocDirty = true;
  window.addEventListener('scroll', function () { lnTocDirty = true; lnOnScroll(); }, { passive: true, capture: true });
  window.addEventListener('resize', function () { lnTocDirty = true; lnOnScroll(); });
  setInterval(function () { if (document.hidden) return; var t0 = document.querySelector('#lnHome .lnToc, #lnPage .lnToc'); if (t0 && t0.offsetParent && !t0.style.top && window.innerWidth >= 980) lnTocDirty = true; lnOnScroll(); }, 800);
  function closePage() {
    var pg = document.getElementById('lnPage'); if (!pg) return;
    pageOpen = false; pg.hidden = true; pg.innerHTML = '';
    document.documentElement.classList.remove('lnLock');
    window.scrollTo(0, pageScrollY);
  }
  window.addEventListener('popstate', function () {
    var h = parseHash(location.hash);
    if (h) { if (!openInTranses(h.subj, h.slug, h.unit)) openPage(h.subj, h.slug, h.unit, false); } else if (pageOpen) closePage();
  });
  /* Dec 24: a notes link opens that lesson and section on the Transes page itself. A small button brings you
     back to where you were (for example the question you were on). The old full-page view stays only as a
     fallback for subjects the Transes page does not list. */
  function openInTranses(subj, slug, unit) {
    if (!homeBox || !homeBox.isConnected || !HOME.some(function (h) { return h.code === subj; })) return false;
    var from = curTab(), y = window.scrollY;
    if (pageOpen) closePage();
    syncTabs('tr');
    if (!homeBox.offsetParent) { syncTabs(from); return false; }
    try { localStorage.setItem('bmsomHomeSubj', subj); } catch (e) {}
    homeOpen(subj, slug, unit, homeBox);
    var b = document.getElementById('lnTransBack');
    if (from !== 'tr') {
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'lnTransBack'; document.body.appendChild(b); }
      b.textContent = from === 'sx' ? '\u2190 Back to the question' : '\u2190 Back';
      b.onclick = function () { b.remove(); if (/^#notes\//.test(location.hash)) { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (er) {} } syncTabs(from); setTimeout(function () { window.scrollTo(0, y); }, 60); };
    } else if (b) b.remove();
    if (!unit) setTimeout(function () { try { sIV(homeBox, { block: 'start' }); } catch (e) {} }, 300);
    return true;
  }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#lnTabs .lnTabB'); if (t) { var b = document.getElementById('lnTransBack'); if (b) b.remove(); } }, true);
  window.bmsomOpenLessonNotes = function (subj, slug, unit) { if (!openInTranses(subj, slug, unit)) openPage(subj, slug, unit, true); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.lnLink, a.lnExH, a[data-ln-href]');
    if (!a) return;
    var h = parseHash(a.getAttribute('href') || a.getAttribute('data-ln-href'));
    if (!h) return;
    e.preventDefault();
    if (!openInTranses(h.subj, h.slug, h.unit)) openPage(h.subj, h.slug, h.unit, true);
  }, true);

  /* ---------- lesson page: tabs + inline notes ---------- */
  var TABKEY = 'bmsom-ln-tab';
  function practiceNode(n) {
    return n.classList && (n.classList.contains('bmsomLessonOrder') || n.classList.contains('lessonSourceGrid') || n.classList.contains('bmsomRoundChoices') || n.id === 'bmsomLessonRoundChoices');
  }
  function setupLesson(holder) {
    var lid = holder.dataset.lessonId || '';
    var subj = subjOf(lid);
    if (!subj) return;
    var area = holder.querySelector('.topicStudyArea');
    if (!area || area.dataset.ln) return;
    area.dataset.ln = 'pending';
    getIdx(subj).then(function (idx) {
      var info = idx.lessons && idx.lessons[lid];
      if (!info || !area.isConnected || holder.dataset.lessonId !== lid) { area.dataset.ln = 'none'; return; }
      area.dataset.ln = '1';
      addCss();
      var tabs = document.createElement('div'); tabs.className = 'lnTabs'; tabs.setAttribute('role', 'tablist');
      var defs = [['notes', '\ud83d\udcd6 Notes'], ['practice', '\ud83c\udfaf Practice'], ['more', '\ud83c\udfac Video & more']];
      var panels = {};
      defs.forEach(function (d) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'lnTab'; b.textContent = d[1];
        b.setAttribute('role', 'tab'); b.dataset.tab = d[0]; tabs.appendChild(b);
        var p = document.createElement('div'); p.className = 'lnPanel'; p.dataset.panel = d[0]; panels[d[0]] = p;
      });
      // move existing children
      Array.prototype.slice.call(area.children).forEach(function (n) { (practiceNode(n) ? panels.practice : panels.more).appendChild(n); });
      area.appendChild(tabs); area.appendChild(panels.notes); area.appendChild(panels.practice); area.appendChild(panels.more);
      var notesHost = document.createElement('div'); panels.notes.appendChild(notesHost);
      notesHost.innerHTML = '<div class="lnEmpty">Loading the lecture notes\u2026</div>';
      var rendered = false;
      notesHost.innerHTML = '<div class="lnOpenCard"><div><b>\ud83d\udcd6 ' + esc(info.title || 'Lecture notes') + '</b><span>Full lecture notes, on the whole screen</span></div><button type="button" class="lnBtn lnOpenNotes">Open notes</button></div>';
      function openFull() {
        lessonCtx = { pick: function (t) { select(t, true); } };
        openPage(subj, info.slug, '', true);
      }
      notesHost.querySelector('.lnOpenNotes').onclick = openFull;
      function renderNotes(user) { if (user !== 'quiet') openFull(); }
      function select(name, quiet) {
        tabs.querySelectorAll('.lnTab').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === name)); });
        Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== name; });
        try { localStorage.setItem(TABKEY, name); } catch (e) {}
        if (name === 'notes') renderNotes(quiet ? 'quiet' : '');
      }
      tabs.addEventListener('click', function (e) { var b = e.target.closest('.lnTab'); if (b) select(b.dataset.tab); });
      area.addEventListener('ln-pick', function (e) { select(e.detail, true); });
      var saved = 'notes'; try { saved = localStorage.getItem(TABKEY) || 'notes'; } catch (e) {}
      select(panels[saved] ? saved : 'notes');
      // anything mounted later goes into its panel
      new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          Array.prototype.forEach.call(m.addedNodes, function (n) {
            if (n.nodeType !== 1 || n.parentNode !== area || n === tabs || n.classList.contains('lnPanel')) return;
            (practiceNode(n) ? panels.practice : panels.more).appendChild(n);
          });
        });
      }).observe(area, { childList: true });
    });
  }
  function watchLessons() {
    var holder = document.getElementById('topicDetail');
    if (!holder) return false;
    var check = function () { if (holder.querySelector('.topicStudyArea:not([data-ln])')) setupLesson(holder); };
    new MutationObserver(check).observe(holder, { childList: true, subtree: true });
    check();
    return true;
  }

  /* ---------- Samplex Hub ratio links ---------- */
  var STOP = {};
  ('a an the and or of in on to for with by at as from is are was were be been being this that these those it its into than then there their which who whom what when where why how not no nor but if so such can may might will would should could do does did done has have had having also only other more most less least very each any all both either neither one two three per via e.g eg i.e ie etc vs versus drug drugs patient patients used use uses using effect effects cause causes caused following true false except correct incorrect statement statements choice answer best likely because therefore however').split(' ').forEach(function (w) { STOP[w] = 1; });
  function toks(s) {
    return String(s || '').toLowerCase().replace(/[\u2019']/g, '').split(/[^a-z0-9\u03b1-\u03c9]+/).filter(function (w) { return w.length > 2 && !STOP[w]; })
      .map(function (w) { return w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1') : w; });
  }
  function unitTexts(L) {
    var out = [];
    (L.sections || []).forEach(function (s) {
      var ctr = 0, head = s.t;
      function flat(items) { return items.map(function (it) { return plain(it.x) + ' ' + flat(it.k || []); }).join(' '); }
      (s.b || []).forEach(function (b) {
        if (b.t === 'ul') flatItems(b.it).forEach(function (it) { out.push({ u: s.id + '.' + (ctr++), sec: s, it: it, text: plain(it.x) + ' ' + flat(it.k || []) }); });
        else if (b.t === 'p' || b.t === 'lab' || b.t === 'note') out.push({ u: s.id + '.' + (ctr++), sec: s, b: b, text: plain(b.x) });
        else if (b.t === 'fig') out.push({ u: s.id + '.' + (ctr++), sec: s, b: b, text: plain(b.c) });
        else if (b.t === 'tbl') {
          var ncol = (b.r || []).reduce(function (m, r) { return Math.max(m, r.length); }, 0);
          var rows = b.r || [], rsl = b.rs || [];
          var ctext = function (c) { return (c || []).map(function (p) { return plain(p[1]); }).join(' '); };
          if (ncol > 1 && rows.length > 2 && !rsl.some(function (x) { return x[0] === 0; })) {
            var f0 = rows[0].filter(function (c) { return c && c.length; });
            if (f0.length === 1 && isBoldCell(f0[0])) { rows = rows.slice(1); b = { t: 'tbl', r: rows, rs: rsl.map(function (x) { return [x[0] - 1, x[1], x[2]]; }) }; }
          }
          var headRow = ncol > 1 && rows.length > 1 && !(b.rs || []).some(function (x) { return x[0] === 0; }) && rows[0].every(function (c) { return c && (!c.length || isBoldCell(c)); }) && rows[0].some(function (c) { return c && c.length; });
          var hdr = headRow ? rows[0].map(ctext).join(' ') : '';
          if (ncol <= 1) { out.push({ u: s.id + '.' + (ctr++), sec: s, b: b, text: rows.map(function (r) { return ctext(r[0]); }).join(' ') }); return; }
          var carry = [], carryC = [];
          rows.forEach(function (r, ri) {
            if (headRow && ri === 0) return;
            r.forEach(function (c, ci) { if (c !== null) { carry[ci] = ctext(c); carryC[ci] = c; } });
            out.push({ u: s.id + '.' + (ctr++), sec: s, row: r.map(function (c, ci) { return c === null ? (carryC[ci] || []) : c; }), tb: b, head: headRow ? rows[0] : null, text: r.map(function (c, ci) { return c === null ? (carry[ci] || '') : ctext(c); }).join(' '), hdr: hdr });
          });
        }
      });
      if (!ctr) out.push({ u: s.id, sec: s, text: head });
    });
    return out;
  }
  function searcher(subj, slug) {
    var k = subj + '/' + slug;
    return SRCH[k] || (SRCH[k] = getLesson(subj, slug).then(function (L) {
      var units = unitTexts(L), df = {}, N = units.length, avg = 0;
      units.forEach(function (u) {
        var t = toks(u.text + ' ' + u.sec.t + ' ' + (u.hdr || '')); u.tf = {}; u.len = t.length || 1; avg += u.len;
        t.forEach(function (w) { u.tf[w] = (u.tf[w] || 0) + 1; });
        Object.keys(u.tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
      });
      avg = avg / (N || 1);
      units.forEach(function (u, i) { u.i = i; });
      return {
        L: L,
        units: units,
        rank: function (q) {
          var qt = toks(q), seen = {}, qs = [], out = [];
          qt.forEach(function (w) { if (!seen[w] && df[w]) { seen[w] = 1; qs.push(w); } });
          if (!qs.length) return out;
          units.forEach(function (u) {
            var sc = 0, hit = 0;
            qs.forEach(function (w) {
              var f = u.tf[w]; if (!f) return; hit++;
              var idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
              sc += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * u.len / avg));
            });
            if (hit >= 2 && sc > 2.2) out.push({ sc: sc, u: u, hit: hit });
          });
          out.sort(function (a, b) { return b.sc - a.sc; });
          return out;
        },
        best: function (q) { return this.rank(q)[0] || null; }
      };
    }));
  }
  var linkTmr = 0;
  function scheduleLinks() { clearTimeout(linkTmr); linkTmr = setTimeout(addLinks, 160); }
  function addLinks() {
    var card = document.getElementById('sxCard'); if (!card) return;
    var lid = card.getAttribute('data-lid') || '', subj = subjOf(lid) || (card.getAttribute('data-subj') || '').toUpperCase();
    var tp = (card.getAttribute('data-tp') || '').trim();
    if (!subj || (!lid && !tp)) return;
    var targets = card.querySelectorAll('.sxWhy:not([data-ln]), .sxXp:not([data-ln]), .sxRat:not([data-ln])');
    if (!targets.length) return;
    targets.forEach(function (t) { t.setAttribute('data-ln', '1'); });
    getIdx(subj).then(function (idx) {
      /* questions with no lesson id are matched to their lesson by topic name */
      /* Year 3: each question is matched to its notes module by question ID (from the Year 3 notes crosswalk) */
      var qid = card.getAttribute('data-qid') || '';
      if (qid && idx.q && idx.q[qid]) lid = idx.q[qid][0];
      if (!(idx.lessons && idx.lessons[lid]) && tp && idx.topics) lid = idx.topics[tp] || '';
      var info = idx.lessons && idx.lessons[lid]; if (!info) return;
      searcher(subj, info.slug).then(function (S) {
        addCss();
        var stem = (card.querySelector('.sxQ') || {}).textContent || '';
        var cutJobs = [], farJobs = [];
        targets.forEach(function (t) {
          if (!t.isConnected || t.querySelector('.lnLink')) return;
          if (t.classList.contains('sxXp') && fullRatio(t) && excerptInto(t, card, stem, S, subj, info)) return;
          /* a matching item's choice reasons carry their choice's name in their own header */
          var nmEl = t.querySelector(':scope > .sxWhyName');
          var block = nmEl ? t : (t.closest('.sxBlock, .sxGRow') || t);
          var q = (block === t ? '' : block.textContent) + ' ' + t.textContent;
          if (nmEl) { var gi = t.closest('.sxGRow'); gi = gi && gi.querySelector('.sxGItem'); if (gi) q = gi.textContent + ' ' + q; }
          if (t.classList.contains('sxXp') || t.classList.contains('sxRat')) q = stem + ' ' + t.textContent;
          var hit = S.best(q);
          /* Dec 25: a choice's own explanation links only to notes that name that choice.
             Stem words alone (heart rate, BP) could pull in another drug's section. */
          var opt = nmEl ? { textContent: nmEl.textContent.replace(/^\s*(?:[A-J]\s*\u00b7|Choices\s+[A-J ,]+)\s*/, '') } : (block !== t && block.querySelector('.sxOpt span:not(.s-L)'));
          if (opt) {
            var own = toks(opt.textContent).filter(function (w) { return w.length > 3; });
            hit = own.length ? S.rank(q).filter(function (h) {
              var ut = toks(h.u.text + ' ' + h.u.sec.t);
              return own.some(function (w) { return ut.indexOf(w) >= 0; });
            })[0] || null : null;
          }
          if (!hit || hit.sc < 4 || hit.hit < 3) {
            if (opt && t.classList.contains('sxWhy')) {
              /* Dec 25: every choice gets its notes part. Before looking in other lessons, take
                 this lesson's part that names the choice even when it shares fewer words. */
              var ownN = toks(opt.textContent).filter(function (w) { return w.length > 3; });
              var near = ownN.length ? choiceHit(S, q, ownN) : null;
              if (near && near.sc >= 3) { cutJobs.push({ t: t, hit: near, q: q, own: ownN }); return; }
              farJobs.push({ t: t, q: q, own: toks(opt.textContent).filter(function (w) { return w.length > 3; }) });
            }
            return;
          }
          /* Dec 25: a choice's trans picture cutout gives way to the matching part of the notes,
             or simply goes when the full explanation already covers that part (done after all targets, below). */
          /* Dec 25: every choice's own explanation gets the part of the notes that explains it,
             with or without a trans picture; no separate notes pill under a choice. */
          if (opt && t.classList.contains('sxWhy')) {
            var ownW = toks(opt.textContent).filter(function (w) { return w.length > 3; });
            var ch = choiceHit(S, q, ownW);
            cutJobs.push({ t: t, hit: ch && ch.sc >= 4 ? ch : hit, q: q, own: ownW });
            return;
          }
          var a = document.createElement('a');
          a.className = 'lnLink';
          a.href = '#notes/' + subj + '/' + info.slug + '/' + encodeURIComponent(hit.u.u);
          a.innerHTML = '\ud83d\udcd6 <span>Notes: ' + esc(titleCase(hit.u.sec.t)) + '</span> \u203a';
          a.title = 'Open this part of the ' + S.L.title + ' lecture notes';
          var row = document.createElement('span'); row.className = 'lnLinkRow'; row.appendChild(a);
          t.appendChild(row);
        });
        cutJobs.forEach(function (j) { choiceExcerpt(j, card, S, info); });
        /* Dec 25: a choice keeps no slide picture. Once its notes section is in (or none fits), any
           picture still left under a choice's own explanation is dropped. */
        var dropLeft = function () {
          /* a choice or explanation with its notes excerpt in place keeps no separate notes pill */
          Array.prototype.forEach.call(card.querySelectorAll('.lnEx'), function (ex) {
            var w = ex.closest('.sxWhy, .sxXp, .sxRat'); if (!w) return;
            Array.prototype.forEach.call(w.querySelectorAll('.lnLinkRow'), function (r) { r.parentNode.removeChild(r); });
          });
          Array.prototype.forEach.call(card.querySelectorAll('.sxBlock .sxWhy .sxCut, .sxGRow .sxWhy .sxCut'), function (c) {
            var w = c.closest('.sxWhy'); c.parentNode.removeChild(c);
            if (w && !w.textContent.trim() && !w.querySelector('img, .lnEx')) w.parentNode.removeChild(w);
          });
        };
        if (!farJobs.length) dropLeft();
        else getTerms(subj).then(function (T) {
          var waits = [];
          farJobs.forEach(function (j) {
            var slugs = [];
            j.own.forEach(function (w) { (T[w] || []).forEach(function (sl) { if (sl !== info.slug && slugs.indexOf(sl) < 0) slugs.push(sl); }); });
            if (!slugs.length) return;
            waits.push(searcher(subj, slugs[0]).then(function (S2) {
              var h = choiceHit(S2, j.q, j.own);
              if (!h || h.sc < 4 || h.hit < 2) return;
              j.hit = h;
              if (!choiceExcerpt(j, card, S2, { slug: slugs[0] })) return;
              return;
              var a = document.createElement('a');
              a.className = 'lnLink';
              a.href = '#notes/' + subj + '/' + slugs[0] + '/' + encodeURIComponent(h.u.u);
              a.innerHTML = '\ud83d\udcd6 <span>Notes: ' + esc(S2.L.title) + ' \u203a ' + esc(titleCase(h.u.sec.t)) + '</span> \u203a';
              a.title = 'Open this part of the ' + S2.L.title + ' lecture notes';
              var row = document.createElement('span'); row.className = 'lnLinkRow'; row.appendChild(a);
              j.t.appendChild(row);
            }).catch(function () {}));
          });
          Promise.all(waits).then(dropLeft, dropLeft);
        }, dropLeft);
      });
    });
  }
  /* Best notes part for one choice: a section titled with the choice's own word first
     (5.3.1 HYDRALAZINE over a list that only names it), else any part that names it. */
  /* Dec 25: common short forms in explanations, so "COX-1" finds a section that says cyclooxygenase */
  var SYN = { cox: 'cyclooxygenase', asa: 'aspirin', txa2: 'thromboxane', ldl: 'lipoprotein', hdl: 'lipoprotein', ace: 'angiotensin', arb: 'angiotensin', ccb: 'calcium', pde: 'phosphodiesterase', lmwh: 'heparin', ufh: 'heparin', nsaid: 'antiinflammatory' };
  var TITLE_GEN = {}; ('acid fatty oxidation receptor channel inhibitor inhibition blocker blockade agonist antagonist synthesis mechanism action therapy treatment level type class factor system function metabolism disease enzyme protein hormone cell membrane pathway increase decrease stimulate inhibit block release uptake secretion production activity response dose acute chronic oral sodium calcium potassium chloride glucose lipid')
    .split(' ').forEach(function (w) { TITLE_GEN[w] = 1; });
  function choiceHit(S, q, own) {
    var qq = q + ' ' + own.join(' ') + ' ' + own.join(' ');
    var qt = toks(qq), have = {};
    qt.forEach(function (w) { have[w] = 1; var k = w.replace(/[0-9]+$/, ''); if (SYN[k] && !have[SYN[k]]) { qq += ' ' + SYN[k]; have[SYN[k]] = 1; } });
    var r = S.rank(qq);
    /* a section titled with the choice's own word, the closest title first:
       5.2 ASPIRIN over 5.2.1 MECHANISMS OF ASPIRIN RESISTANCE when the question is not about resistance */
    var fit = function (h) { var extra = toks(h.u.sec.t).filter(function (w) { return w.length > 3 && !have[w]; }).length; return h.sc / (1 + extra); };
    /* Dec 25: a generic word (acid, receptor, oxidation...) does not make a title the choice's own:
       "Stimulates fatty acid oxidation" was sent to 8.4 NIACIN (NICOTINIC ACID). */
    var isTitled = function (sec) { var st = toks(sec.t); return own.some(function (w) { return !TITLE_GEN[w] && st.indexOf(w) >= 0; }); };
    var titled = r.filter(function (h) { return isTitled(h.u.sec); }), got = {};
    titled.forEach(function (h) { got[h.u.sec.id] = 1; });
    /* a section named for the choice counts even when its lines share few other words */
    S.units.forEach(function (u) { if (!got[u.sec.id] && isTitled(u.sec)) { got[u.sec.id] = 1; titled.push({ sc: 4, hit: 2, u: u }); } });
    if (titled.length) return titled.slice().sort(function (a, b) { return fit(b) - fit(a); })[0];
    return r.filter(function (h) { var ut = toks(h.u.text + ' ' + h.u.sec.t); return own.some(function (w) { return ut.indexOf(w) >= 0; }); })[0] || null;
  }

  /* Is this notes part already explained by the question's full explanation? */
  function mainCovers(card, u) {
    var main = card.querySelector('.sxXp, .sxRat'); if (!main) return false;
    var mt = toks(main.textContent || ''), have = {};
    mt.forEach(function (w) { have[w] = 1; });
    var ut = toks(u.text).filter(function (w) { return w.length > 3; });
    if (!ut.length) return false;
    var seen = {}, n = 0, k = 0;
    ut.forEach(function (w) { if (seen[w]) return; seen[w] = 1; n++; if (have[w]) k++; });
    return k / n >= 0.6;
  }
  /* Dec 29: words that say nothing about which drug or idea a choice is about.
     A choice's notes part must name one of the choice's own telling words, so
     "High risk of neonatal hyperbilirubinemia" no longer pulls in a paracetamol
     table just because both say "high" and "risk". */
  var WEAK = {}; ('true false high higher highest low lower lowest risk risks increase increased increases increasing decrease decreased decreases decreasing effect effects level levels dose doses dosing used use uses using cause causes caused causing patient patients normal long short acute chronic severe mild rate rates time times action actions induce induced reduce reduced reduces produce produces blood serum plasma both only none above below given good poor better worse greater lesser common rare usually always never often first second third large small major minor body total type types form forms change changes role main lead leads result results response symptom symptoms sign signs ' +
    'therapy treatment treat treated effective response activity active inhibit inhibits inhibition block blocks agonist antagonist receptor receptors').split(' ').forEach(function (w) { WEAK[w] = 1; });
  function strongOwn(own) { return (own || []).filter(function (w) { return !WEAK[w] && !TITLE_GEN[w]; }); }
  function namesChoice(u, own) {
    var st = strongOwn(own); if (!st.length) return false;
    var ut = toks(u.text + ' ' + u.sec.t);
    return st.some(function (w) { return ut.indexOf(w) >= 0; });
  }
  function choiceExcerpt(j, card, S, info) {
    var t = j.t; if (!t.isConnected || t.querySelector('.lnEx')) return false;
    if (!j.hit || !namesChoice(j.hit.u, j.own)) return false;
    var top = j.hit.sc, sec = j.hit.u.sec;
    var inSec = S.units.filter(function (u) { return u.sec === sec; });
    var secLen = inSec.reduce(function (n, u) { return n + u.text.length; }, 0);
    var picks = secLen <= 900 ? inSec : S.rank(j.q).filter(function (h) {
      if (h.u.sec !== sec || h.sc < top * 0.6) return false;
      return namesChoice(h.u, j.own);
    }).slice(0, 2).map(function (h) { return h.u; }).sort(function (a, b) { return a.i - b.i; });
    if (!picks.length) picks = [j.hit.u];
    var cuts = t.querySelectorAll('.sxCut');
    /* Dec 25: the same notes section is shown once per card, so a choice whose section is
       already shown (in the full explanation or under another choice) gets no second copy. */
    var secKey = (sec.n || '') + '|' + sec.t, unitKey = picks.map(function (u) { return u.u; }).join(',');
    /* the very same lines are shown once per card; another part of the same section still shows */
    /* a matching item is its own question: compare only with that item's other notes */
    var scope = t.closest('.sxGRow') || card;
    var dup = Array.prototype.some.call(scope.querySelectorAll('.lnEx[data-units]'), function (e) { return e.getAttribute('data-units') === unitKey; });
    /* Dec 25 (later): every choice keeps its own notes part, even when another choice or the
       full explanation shows the same lines; only an excerpt already under this very choice is skipped. */
    void dup;
    var body = unitsHtml(S.L, picks); if (!body) return false;
    var ex = document.createElement('div');
    ex.className = 'lnEx lnRoot lnChoiceEx';
    ex.setAttribute('data-sec', secKey); ex.setAttribute('data-units', unitKey);
    ex.innerHTML = '<a class="lnExH" href="#notes/' + S.L.subject + '/' + (info.slug || S.L.slug) + '/' + encodeURIComponent(picks[0].u) + '" title="Open this part of the full notes">\ud83d\udcd6 ' + esc(S.L.title) + ' \u203a ' + esc((sec.n ? sec.n + ' ' : '') + titleCase(sec.t)) + ' \u203a</a><div class="lnArt">' + body + '</div>';
    /* its own header is the link now, so the separate notes pill under this choice goes */
    Array.prototype.forEach.call(t.querySelectorAll('.lnLinkRow'), function (r) { r.parentNode.removeChild(r); });
    excerptMarks(ex, S.L, [j.hit.u], j.q + ' ' + j.own.join(' ') + ' ' + j.own.join(' '));
    if (cuts.length) cuts[0].parentNode.insertBefore(ex, cuts[0]); else t.appendChild(ex);
    Array.prototype.forEach.call(cuts, function (c) { c.parentNode.removeChild(c); });
    return true;
  }
  function fullRatio(t) {
    var lab = (t.getAttribute('aria-label') || '') + ' ' + ((t.querySelector('.s-h') || {}).textContent || '');
    return !/worked solution/i.test(lab);
  }
  function noIds(h) { return h.replace(/ id="u-([^"]*)"/g, ' data-mu="$1"').replace(/ data-u="[^"]*"/g, ''); }
  /* Dec 25: inside an explanation's notes excerpt, the part that explains the answer is
     highlighted, and every line keeps its 29 / 28 / lecture marks, as in the notes themselves. */
  function excerptMarks(ex, L, hits, query) {
    /* the line(s) that explain it: the excerpt's smallest pieces (a bullet, a table cell,
       a label) that share the most words with the question and its explanation */
    var want = {}; toks(query).forEach(function (w) { if (w.length > 3) want[w] = 1; });
    var leaves = Array.prototype.filter.call(ex.querySelectorAll('.lnArt li, .lnArt td, .lnArt th, .lnArt .lnLab, .lnArt .lnNote, .lnArt p'), function (el) {
      return !el.querySelector('li, td, th, p');
    });
    var scored = leaves.map(function (el) {
      var seen = {}, n = 0, ws = toks(el.textContent);
      ws.forEach(function (w) { if (want[w] && !seen[w]) { seen[w] = 1; n++; } });
      return { el: el, n: n, s: n / Math.sqrt(Math.max(4, ws.length)) };
    }).filter(function (x) { return x.n >= 2; }).sort(function (a, b) { return b.s - a.s; });
    if (scored.length) scored.filter(function (x) { return x.s >= scored[0].s * 0.75; }).slice(0, 3).forEach(function (x) { x.el.classList.add('lnHit'); });
    getMarks(L.subject).then(function (all) {
      var mk = {}; (L.slugs || [L.slug]).forEach(function (sl) { var m = all[sl] || {}; Object.keys(m).forEach(function (k) { mk[k] = m[k]; }); });
      Array.prototype.forEach.call(ex.querySelectorAll('[data-mu]'), function (el) {
        var m = mk[el.getAttribute('data-mu')]; if (!m) return; var b = badge(m); if (!b || el.querySelector('.lnMks')) return;
        el.classList.add('lnMarked'); if (m[0]) el.classList.add('lnT29'); else if (m[1]) el.classList.add('lnT28'); if (m[2]) el.classList.add('lnTE');
        var tgt = el.tagName === 'TR' ? el.querySelector('td') : el.tagName === 'FIGURE' ? (el.querySelector('figcaption') || el) : el.tagName === 'UL' ? el.querySelector('li') : el;
        if (tgt) tgt.insertAdjacentHTML('afterbegin', b);
      });
    });
  }
  function unitHtml(L, u) {
    var imgBase = BASE + L.subject + '/img/' + L.slug + '/', ctr = { n: 0 };
    if (u.it) return noIds(ulHtml([u.it], true, 'x', ctr));
    if (u.row) return noIds(tableHtml({ t: 'tbl', r: u.head ? [u.head, u.row] : [u.row] }, 'x', ctr));
    if (u.b) return noIds(blockHtml(u.b, 'x', ctr, imgBase));
    return '';
  }
  /* Rows picked from one table are shown as one table with one header row,
     and the whole table as it stands when every row is picked. */
  function unitsHtml(L, list) {
    var out = '', i = 0;
    while (i < list.length) {
      var u = list[i];
      if (!u.row || !u.tb) { out += unitHtml(L, u); i++; continue; }
      var g = [u];
      while (i + g.length < list.length && list[i + g.length].tb === u.tb && list[i + g.length].row) g.push(list[i + g.length]);
      var all = (u.tb.r || []).length - (u.head ? 1 : 0);
      if (g.length >= all) out += noIds(tableHtml(u.tb, 'x', { n: 0 }));
      else out += noIds(tableHtml({ t: 'tbl', r: (u.head ? [u.head] : []).concat(g.map(function (x) { return x.row; })) }, 'x', { n: 0 }));
      i += g.length;
    }
    return out;
  }
  function keepNode(n) {
    if (n.nodeType !== 1) return false;
    if (n.matches('.sxFig, .sxVrAns, .lnEx') || /diag|fig|img|pic/i.test(String(n.className || ''))) return true;
    return !!n.querySelector('img, svg, canvas, figure');
  }
  function excerptInto(t, card, stem, S, subj, info) {
    var row = t.closest('.sxGRow');
    if (row) { var gi = row.querySelector('.sxGItem'); stem = (gi ? gi.textContent : '') + ' ' + stem; }
    var key = (row || card).querySelector('.sxBlock.s-key, .s-key, .sxGPick.s-ok');
    if (row && key && key.classList.contains('sxGPick')) { var kt = row.querySelector('.sxGVerdict'); key = kt || key; }
    var own = t.textContent || '';
    if (row) own = ((t.querySelector('.sxGLead') || t).textContent || '') + ' ' + (key ? key.textContent : '');
    var r = S.rank(stem + ' ' + (key ? key.textContent : '') + ' ' + own + ' ' + own);
    if (!r.length || r[0].sc < 4 || r[0].hit < 3) return false;
    var L = S.L, sec = r[0].u.sec, top = r[0].sc;
    var inSec = S.units.filter(function (u) { return u.sec === sec; });
    var secLen = inSec.reduce(function (n, u) { return n + u.text.length; }, 0);
    var mine = secLen <= 900 ? inSec : r.filter(function (h) { return h.u.sec === sec && h.sc >= top * 0.45; }).slice(0, 4).map(function (h) { return h.u; }).sort(function (a, b) { return a.i - b.i; });
    var other = r.filter(function (h) { return h.u.sec !== sec && h.sc >= top * 0.8; })[0];
    var body = unitsHtml(L, mine) +
      (other ? '<div class="lnExSub">' + esc((other.u.sec.n ? other.u.sec.n + ' ' : '') + titleCase(other.u.sec.t)) + '</div>' + unitHtml(L, other.u) : '');
    if (!body) return false;
    var ex = document.createElement('div');
    ex.className = 'lnEx lnRoot';
    var hitU = r.filter(function (h) { return h.u.sec === sec && h.sc >= top * 0.85; }).slice(0, 2).map(function (h) { return h.u; });
    ex.setAttribute('data-sec', (sec.n || '') + '|' + sec.t);
    /* Dec 25: the header itself opens the full notes at this section (no separate link row). */
    ex.innerHTML = '<a class="lnExH" href="#notes/' + subj + '/' + info.slug + '/' + encodeURIComponent(r[0].u.u) + '" title="Open this part of the full notes">\ud83d\udcd6 ' + esc(L.title) + ' \u203a ' + esc((sec.n ? sec.n + ' ' : '') + titleCase(sec.t)) + ' \u203a</a><div class="lnArt">' + body + '</div>';
    excerptMarks(ex, L, hitU, stem + ' ' + (key ? key.textContent : '') + ' ' + own);
    /* Dec 24: the old "Original explanation" dropdown repeated the notes excerpt, so the original text is
       dropped once an excerpt is shown. Pictures (the book page image, figures) are kept. */
    /* a matching item's one explanation keeps its text; the notes part goes under it */
    /* Dec 29: a True/False question keeps its own short explanation, with the notes under it. */
    var opts = Array.prototype.map.call(card.querySelectorAll('.sxOpt span:not(.s-L)'), function (o) { return o.textContent.trim().toLowerCase(); });
    if (opts.length === 2 && opts[0] === 'true' && opts[1] === 'false') t.classList.add('sxKeep');
    if (t.classList.contains('sxKeep')) { Array.prototype.forEach.call(t.querySelectorAll('.lnLinkRow'), function (r) { r.parentNode.removeChild(r); }); t.appendChild(ex); t.classList.add('lnHasEx'); return true; }
    Array.prototype.slice.call(t.childNodes).forEach(function (n) { if (!keepNode(n)) t.removeChild(n); });
    var ans = t.querySelector('.sxVrAns');
    if (ans && ans.parentNode === t) t.insertBefore(ex, ans.nextSibling); else t.insertBefore(ex, t.firstChild);
    t.classList.add('lnHasEx');
    return true;
  }
  window.bmsomLessonNotesMatch = function (subj, slug, q) {
    return searcher(subj, slug).then(function (S) { var r = S.rank(q); return r.slice(0, 3).map(function (h) { return { unit: h.u.u, sec: (h.u.sec.n || '') + ' ' + h.u.sec.t, sc: Math.round(h.sc * 10) / 10, hit: h.hit, text: h.u.text.slice(0, 90) }; }); });
  };
  function watchHub() {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var tg = muts[i].target;
        if (tg.id === 'sxCard' || (tg.closest && tg.closest('#sxCard'))) { scheduleLinks(); return; }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  function boot() {
    addCss();
    watchHub();
    scheduleLinks();
    if (!watchLessons()) {
      var tries = 0, t = setInterval(function () { if (watchLessons() || ++tries > 120) clearInterval(t); }, 500);
    }
    var h = parseHash(location.hash);
    if (h) { var hTry = 0, hT = setInterval(function () { if (openInTranses(h.subj, h.slug, h.unit)) clearInterval(hT); else if (++hTry > 24) { clearInterval(hT); openPage(h.subj, h.slug, h.unit, false); } }, 500); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
