/* BMSOM World — Samplex Hub.
   A full-page samplex browser at the top of every subject page.
   Reads the subject's published question pack from the site's own browser
   cache (bmsom-question-cache-v2), so it adds no server load. */
(function () {
  'use strict';
  if (window.__bmsomSamplexHub) return;
  window.__bmsomSamplexHub = true;

  /* An open tab keeps running the code it loaded, so a student who leaves the
     site open never sees fixes. The hub's own address carries its build
     (samplex-hub.js?v=85); loader.js names the newest one. When loader.js
     names a newer build, the page reloads the next time it comes back into
     view (answers are already saved), or shows a reload note while open. */
  (function () {
    var me = document.currentScript, m = me && /\/([\w-]+\.js)\?v=(\d+)/.exec(me.src || '');
    if (!m || !window.fetch) return;
    var file = m[1], mine = +m[2], hidden = false, newer = 0, last = 0;
    function check(then) {
      if (Date.now() - last < 60000) { if (then) then(); return; }
      last = Date.now();
      fetch('/loader.js?nc=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
        var v = new RegExp(file.replace('.', '\\.') + '\\?v=(\\d+)').exec(t || '');
        if (v && +v[1] > mine) newer = +v[1];
        if (then) then();
      }, function () { if (then) then(); });
    }
    /* Dec 25: a reload goes back to where you are; a notes address left over from an earlier notes link
       (you have since gone back to the questions) no longer reopens the notes. */
    function reloadHere() {
      if (/^#notes\//.test(location.hash) && !document.getElementById('lnTransBack')) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
      location.reload();
    }
    function note() {
      if (!newer || document.getElementById('sxNewBuild')) return;
      var b = document.createElement('button'); b.id = 'sxNewBuild'; b.type = 'button';
      b.textContent = 'Samplex was updated. Tap to reload.';
      b.style.cssText = 'position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147483646;padding:7px 14px;border-radius:999px;border:1px solid #73a8ff;background:#15143c;color:#edefff;font:600 13px/1.3 system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 14px rgba(0,0,0,.35)';
      b.onclick = reloadHere;
      document.body.appendChild(b);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { hidden = true; return; }
      if (!hidden) return; hidden = false;
      if (newer) { reloadHere(); return; }
      last = 0; check(function () { if (newer) reloadHere(); });
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { last = 0; check(function () { if (newer) reloadHere(); }); } });
    setInterval(function () { if (!document.hidden) check(note); }, 4 * 60000);
    setTimeout(function () { check(note); }, 20000);
  })();

  var DB_NAME = 'bmsom-question-cache-v2';
  var STORE_KEY = 'bmsom-samplex-hub-v1|';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- styles (site look: navy panels, gold trim, Cinzel + DM Sans) ---------- */
  var css = [
    /* Matches the UWorld-style samplex quiz: same panels, choice rows,
       letter badges and inline per-choice rationales, light and dark. */
    '#sxHub{--p:#ffffff;--p2:#f6f8fb;--ink:#111827;--mute:#44566c;--line:#d8e0e9;--line2:#9fb3d2;--blue:#2a6db0;--blue2:#34539b;--navy:#0f2f57;--soft:#eef4ff;--lbg:#e8efff;--lbd:#b9cdf0;--lfg:#2a4f8f;--okb:#8dd6ae;--okg:#f1fff7;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#eafaf0;--okrt:#1d6b40;--badb:#ef9eae;--badg:#fff3f5;--badl:#fee2e2;--badt:#991b1b;--badln:#e05566;--badrb:#fdeef1;--badrt:#9c3346;--nrb:#f4f6f9;--nrt:#52606d;--nrl:#c7cfd9;--chipb:#eaf6ef;--chipt:#2f6b4c;--chipl:#bcdfca;color:var(--ink);font:15px/1.5 Arial,Helvetica,sans-serif;display:block;margin:0 0 16px}',
    'body.darkMode #sxHub{--p:#15143c;--p2:#191b20;--ink:#edefff;--mute:#b8bdc8;--line:#454367;--line2:#454367;--blue:#73a8ff;--blue2:#73a8ff;--navy:#0a092d;--soft:#1d1c4d;--lbg:rgba(77,141,255,.16);--lbd:rgba(77,141,255,.28);--lfg:#73a8ff;--okb:#68b7a2;--okg:#173b37;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#133224;--okrt:#baf0cf;--badb:#cc8396;--badg:#422437;--badl:#fee2e2;--badt:#991b1b;--badln:#ff6675;--badrb:#3a1d24;--badrt:#ffc7cd;--nrb:#191b20;--nrt:#b8bdc8;--nrl:#444851;--chipb:#15392a;--chipt:#aee8c5;--chipl:#376f54}',
    '#sxHub *{box-sizing:border-box;min-width:0}',
    '.sxYearBar{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;box-sizing:border-box;margin:0 0 14px;padding:14px 16px;border:1px solid #454367;border-radius:8px;background:#15143c;color:#edefff;font:700 16px/1.35 Arial,Helvetica,sans-serif;text-align:left;text-transform:none;letter-spacing:normal;cursor:pointer}.sxYearBar small{display:block;font-weight:400;font-size:13px;color:#b8bdc8}.sxYearBar i{font-style:normal;font-size:13px;color:#73a8ff;white-space:nowrap}.sxYearBar:hover{border-color:#73a8ff}.sxYearBar:focus-visible{outline:2px solid #91bfff;outline-offset:2px}',
    '#sxHub button{font:inherit;color:inherit;cursor:pointer;width:auto;display:inline-block;margin:0;text-transform:none;letter-spacing:normal}',
    '#sxHub [hidden]{display:none!important}',
    '#sxHub .sxFiltBar{display:flex;align-items:center;gap:8px;margin:0 0 6px}',
    '#sxHub .sxFiltT b{margin-left:6px;font-weight:700;color:var(--lfg)}',
    '#sxHub .sxEmpty .sxBtn{margin-top:12px}',
    '#sxHub .sxAsk h3{margin:0 0 4px;font-size:20px;line-height:1.3;color:var(--ink)}#sxHub .sxAsk p{margin:0;color:var(--mute);font-size:14px}',
    '#sxHub .sxAskGo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0 12px}',
    '#sxHub .sxAskB{display:block;width:100%;text-align:left;border:1px solid var(--line);background:var(--p2);color:var(--ink);border-radius:8px;padding:13px 15px;min-height:64px}#sxHub .sxAskB b{display:block;font-size:15.5px}#sxHub .sxAskB span{display:block;font-size:13px;color:var(--mute);margin-top:2px}',
    '#sxHub .sxAskB:hover:not(:disabled){border-color:var(--blue)}#sxHub .sxAskB:disabled{opacity:.5;cursor:default}',
    '#sxHub .sxAskB.s-main{grid-column:1/-1;background:var(--blue2);border-color:var(--blue2);color:#fff}#sxHub .sxAskB.s-main span{color:inherit;opacity:.9}body.darkMode #sxHub .sxAskB.s-main{color:#0a092d}',
    '@media(max-width:520px){#sxHub .sxAskGo{grid-template-columns:1fr}}',
    '#sxHub .sxGpage{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:8px;font-size:12.5px;font-weight:700;color:var(--mute)}#sxHub .sxGpage:empty{display:none}#sxHub .sxGpage .sxBtn{min-height:32px;padding:4px 12px}#sxHub .sxGpage .sxBtn:disabled{opacity:.35;cursor:default}',
    '@media (hover:none) and (pointer:coarse){#sxHub .sxLegend .sxKeys{display:none}}',
    '#sxHub button:focus-visible,#sxHub input:focus-visible,#sxHub select:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
    '#sxHub .sxHead{display:grid;grid-template-columns:minmax(0,1fr) auto;border:1px solid var(--line);background:var(--p);border-radius:6px;overflow:hidden}',
    '#sxHub .sxHL{padding:14px 16px}',
    '#sxHub .sxHR{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:2px;padding:10px 22px 10px 120px;min-width:118px;background:linear-gradient(90deg,rgba(91,140,255,0),rgba(91,140,255,.45) 40%,var(--blue2) 72%);background:linear-gradient(90deg,color-mix(in srgb,var(--blue2) 0%,transparent),color-mix(in srgb,var(--blue2) 55%,transparent) 40%,var(--blue2) 72%);color:#fff;border:0}#sxHub .sxHR .sxModeLab,#sxHub .sxHR .sxBand{text-align:right!important}#sxHub .sxHR .sxBand,#sxHub .sxHR .sxModeLab{background:none!important;color:#fff;font:900 clamp(20px,4vw,30px)/1.05 Arial,Helvetica,sans-serif;letter-spacing:.04em;padding:0;min-width:0;border:0;display:block;text-align:center}#sxHub .sxTrendBtn{margin-top:6px;padding:3px 9px;border-radius:999px;border:1px solid rgba(212,175,55,.75);background:rgba(10,14,30,.55);color:#fff;font:700 11px/1.3 system-ui,-apple-system,Segoe UI,sans-serif;cursor:pointer;white-space:nowrap}#sxHub .sxTrendBtn:hover{background:rgba(10,14,30,.75)}#sxHub .sxTrendBtn[aria-pressed=true]{background:#d4af37;color:#111;border-color:#d4af37}',
    '#sxHub .sxTypeRow{align-items:center;gap:10px}#sxHub .sxTypeSel{font:700 14px Arial,Helvetica,sans-serif;padding:8px 10px;border:1px solid var(--line);border-radius:4px;background:var(--p);color:var(--ink);min-width:220px}',
    '#sxHub .sxTrendPick{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}#sxHub .sxTrendPick .sxBtn.s-on{border-color:var(--blue);color:var(--lfg);background:var(--lbg)}#sxHub .sxTrendDoc h3{margin:14px 0 6px;font-size:16px}#sxHub .sxTrendDoc h4{margin:12px 0 4px;font-size:14px}#sxHub .sxTrendDoc ul{margin:4px 0 8px 18px;padding:0}#sxHub .sxTrendDoc li{margin:3px 0}#sxHub .sxTrendDoc table{border-collapse:collapse;margin:6px 0 10px;font-size:13px}#sxHub .sxTrendDoc td,#sxHub .sxTrendDoc th{border:1px solid var(--line);padding:4px 8px;text-align:left}#sxHub .sxTrendDoc .sxTrendMeta{color:var(--mute);font-size:12px}',
    '#sxHub .sxHL .sxTitle{margin:0;font:700 clamp(18px,2.6vw,23px)/1.2 Arial,Helvetica,sans-serif;color:var(--ink);letter-spacing:-.2px}',
    '#sxHub .sxHL p{margin:4px 0 0;color:var(--mute);font-size:12.5px}#sxSync{margin:8px 14px 0 0!important;white-space:nowrap}.sxHL .sxSwap{margin-top:8px}',
    '#sxHub .sxBand{background:linear-gradient(135deg,var(--navy),var(--blue2));color:#fff;font:900 clamp(20px,4vw,30px)/1 Arial,Helvetica,sans-serif;letter-spacing:.04em;display:grid;place-items:center;padding:0 20px;min-width:118px}',
    '#sxHub .sxBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:9px 0 0;height:auto;overflow:visible}',
    '#sxHub .sxBar .sxBtns{display:flex;flex-wrap:wrap;gap:8px}',
    '#sxHub .sxPill{background:var(--lbg);border:1px solid var(--lbd);color:var(--lfg);border-radius:4px;padding:7px 13px;font-weight:700;font-size:13.5px}',
    '#sxHub .sxPill small{font-weight:500;opacity:.8;margin-left:6px;color:var(--mute)}',
    '#sxHub #sxScore small{font:inherit;color:inherit;opacity:1;margin:0}#sxHub #sxScore small::before{content:" · "}#sxHub #sxScore:empty{display:none}',
    '#sxHub .sxBar:not(:has(#sxFlagsBtn:not([hidden]))){display:none}',
    '#sxHub .sxWorkedSteps{padding-inline-start:1.25rem}#sxHub .sxWorkedSteps>li{margin:.6rem 0}#sxHub .sxWorkedMath{max-width:100%;overflow-x:auto;padding:.4rem .3rem;margin:.25rem 0;background:var(--p);border:1px solid var(--line);border-radius:6px}#sxHub .sxWorkedMath math{min-width:max-content;margin:0;font-size:1.04em}#sxHub .sxWorkedMath:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
    '#sxHub .sxComparisonItems{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:8px}#sxHub .sxComparisonPart{min-width:0;overflow-wrap:anywhere;border:1px solid var(--line);border-radius:6px;padding:8px;margin-bottom:8px}#sxHub .sxComparisonPart h4{margin:0 0 6px}',
    '#sxHub .sxBtn{border:1px solid var(--line);background:var(--p);color:var(--ink);border-radius:4px;padding:8px 13px;font-weight:700;font-size:13px;min-height:38px}',
    '#sxHub .sxBtn:hover{border-color:var(--blue);color:var(--blue)}',
    '#sxHub .sxBtn.s-on{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}',
    '#sxHub .sxTabs{display:flex;gap:6px;margin:12px 0 9px;flex-wrap:wrap}',
    '#sxHub .sxTab{display:block;flex:1 1 140px;border:1px solid var(--line);background:var(--p);border-radius:4px 4px 0 0;padding:9px 11px;font:700 13.5px Arial,Helvetica,sans-serif;color:var(--mute);min-height:42px}',
    '#sxHub .sxTab.s-front{flex:1 1 100%;font-size:15px;color:var(--lfg);border-color:var(--blue);background:linear-gradient(90deg,rgba(80,130,255,.18),rgba(80,130,255,.05))}',
    '#sxHub .sxTab[aria-selected=true]{background:var(--lbg);border-color:var(--lbd);color:var(--lfg);box-shadow:inset 0 -3px 0 var(--blue)}',
    '#sxHub .sxFilters{background:var(--p);border:1px solid var(--line);border-radius:6px;padding:6px 12px}',
    '#sxHub .sxRow{display:flex;gap:10px;align-items:flex-start;padding:6px 0}',
    '#sxHub .sxRow+.sxRow{border-top:1px dashed var(--line)}',
    '#sxHub .sxLab{flex:none;width:64px;font:700 10.5px Arial,Helvetica,sans-serif;color:var(--mute);padding-top:8px;letter-spacing:.06em;text-transform:uppercase}',
    '#sxHub .sxChips{display:flex;flex-wrap:wrap;gap:6px;flex:1}',
    '#sxHub .sxChip{line-height:1.3;border:1px solid var(--line);border-radius:4px;padding:5px 10px;font-size:12px;font-weight:700;background:var(--p2);color:var(--ink);min-height:30px}',
    '#sxHub .sxChip b{font-weight:700;margin-left:6px;color:var(--mute)}',
    '#sxHub .sxChip.s-on{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}#sxHub .sxChip.s-on b{color:var(--lfg)}',
    '#sxHub .sxChip.s-zero{opacity:.42}',
    '#sxHub .sxSearch{display:flex;gap:8px;flex:1;flex-wrap:wrap}',
    '#sxHub .sxSearch input,#sxHub .sxSearch select,#sxHub .sxIdIn{flex:1 1 220px;background:var(--p);border:1px solid var(--line);color:var(--ink);border-radius:4px;padding:8px 10px;font:500 13.5px Arial,Helvetica,sans-serif;min-height:38px}',
    '#sxHub .sxSearch select{flex:1 1 260px}',
    '@media(max-width:640px){#sxHub .sxHead{grid-template-columns:1fr}#sxHub .sxBand{order:-1;padding:9px;min-width:0}#sxHub .sxChips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}#sxHub .sxChip{flex:none;white-space:nowrap}#sxHub .sxLab{width:52px}}',
    '#sxHub .sxCard{background:var(--p);border:1px solid var(--line);border-radius:6px;margin:12px 0;padding:16px clamp(13px,3vw,22px) 18px}',
    '#sxHub .sxTags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;align-items:center}',
    '#sxHub .sxTag{font-size:11px;font-weight:700;border-radius:4px;padding:5px 7px;border:1px solid var(--line);background:var(--p2);color:var(--mute)}',
    '#sxHub .sxTag.s-yr{background:var(--chipb);border-color:var(--chipl);color:var(--chipt)}',
    '#sxHub .sxTag.s-ty{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}',
    '#sxHub .sxTag.s-hy{color:#b07c00;border-color:#e2c37a;background:#fff8e4}',
    '#sxHub .sxTag.s-rep{color:#6a3fa0;border-color:#c9b2e6;background:#f5effc}body.darkMode #sxHub .sxTag.s-rep{color:#d2b8f2;background:#2e2340;border-color:#5b4580}',
    '#sxHub .sxTag.s-sf{font-weight:600;opacity:.85;max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    'body.darkMode #sxHub .sxTag.s-hy{color:#f0cd6a;background:#3a2f12;border-color:#6d5a24}',
    '#sxHub .sxStar{margin-left:auto;border:1px solid var(--line);background:var(--p2);border-radius:4px;padding:5px 10px;font-size:12px;font-weight:700;color:var(--mute)}',
    '#sxHub .sxStar.s-on{background:#fff8e4;border-color:#e2c37a;color:#b07c00}',
    '#sxHub .sxFlag{margin-left:6px;border:1px solid var(--line);background:var(--p2);border-radius:4px;padding:5px 10px;font-size:12px;font-weight:700;color:var(--mute);cursor:pointer}',
    '#sxHub .sxFlag.s-on{background:#fdecea;border-color:#e3a19a;color:#b3261e}',
    'body.darkMode #sxHub .sxFlag.s-on{background:#3b1d1b;border-color:#7a3a34;color:#f2a49c}',
    '#sxHub .sxFlagBox{margin:8px 0 12px;padding:10px 12px;border:1px solid #e3a19a;border-left:4px solid #d9534f;border-radius:8px;background:var(--p2)}',
    '#sxHub .sxFlagBox label{display:block;font-size:13px;font-weight:700;margin-bottom:6px;color:var(--lfg)}',
    '#sxHub .sxFlagBox textarea{width:100%;box-sizing:border-box;min-height:52px;font:14px/1.4 Arial,Helvetica,sans-serif;padding:8px;border:1px solid var(--line);border-radius:6px;background:var(--p1,transparent);color:inherit;resize:vertical}',
    '#sxHub .sxFlagBox .sxFlagAct{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '#sxHub .sxFlagShow{margin:6px 0 10px;font-size:13px;color:#b3261e}',
    'body.darkMode #sxHub .sxFlagShow{color:#f2a49c}',
    '#sxHub .sxSq.s-fl{box-shadow:inset 0 -3px 0 #d9534f}',
    '#sxHub .sxFlagsPanel{margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--p2)}',
    '#sxHub .sxFlagsPanel textarea{width:100%;box-sizing:border-box;min-height:120px;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;padding:8px;border:1px solid var(--line);border-radius:6px;background:transparent;color:inherit}',
    '#sxHub .sxFlagsPanel p{margin:0 0 6px;font-size:13px}',
    'body.darkMode #sxHub .sxStar.s-on{background:#3a2f12;border-color:#6d5a24;color:#f0cd6a}',
    '#sxHub .sxQ{font:500 17px/1.55 Arial,Helvetica,sans-serif;margin:0 0 14px;color:var(--ink);overflow-wrap:anywhere}',
    '#sxHub .sxN,#sxHub .sxcN{display:none}',
    '#sxHub .sxRefPair{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 4px;align-items:start}#sxHub .sxRefPair.s-one{grid-template-columns:1fr}#sxHub .sxRefPair figure,#sxHub .sxRefRx{margin:0}#sxHub .sxRefRx{margin:10px 0 4px}#sxHub .sxRefPair figcaption,#sxHub .sxRefRx figcaption{font-size:12px;font-weight:700;color:var(--mut,#8a8fa3);margin:0 0 4px}#sxHub .sxRefPair img,#sxHub .sxRefRx img{width:100%;height:auto;border-radius:4px;border:1px solid var(--line);background:#fff;display:block}@media (max-width:520px){#sxHub .sxRefPair{grid-template-columns:1fr}}',
    '#sxHub .sxFig{margin:6px 0 13px}#sxHub .sxFig img,#sxHub .sxCut img{max-width:100%;height:auto;border-radius:4px;border:1px solid var(--line);background:#fff;display:block;margin-left:auto;margin-right:auto}',
    '#sxHub .sxTeachFig{margin:12px 0 0}#sxHub .sxTeachFig img{display:block;width:100%;max-width:760px;height:auto;border:1px solid var(--line);border-radius:6px}#sxHub .sxTeachFig figcaption{font-size:12px;color:var(--mute);margin-top:5px}',
    '#sxHub .sxOpts{display:block}',
    '#sxHub .sxBlock{margin-bottom:8px}',
    '#sxHub .sxOpt{display:flex !important;gap:12px;align-items:center;text-align:left;border:1px solid var(--line2);background:var(--p);border-radius:2px;padding:11px 13px;min-height:44px;width:100%;font:700 16px/1.4 Arial,Helvetica,sans-serif;color:var(--ink)}',
    '#sxHub .sxOpt:hover:not(:disabled){background:var(--soft);border-color:var(--blue)}',
    '#sxHub .sxOpt .s-L{flex:none;width:34px;height:34px;border-radius:3px;display:grid;place-items:center;font:900 16px Arial,Helvetica,sans-serif;background:var(--lbg);border:1px solid var(--lbd);color:var(--lfg)}',
    '#sxHub .sxOpt:disabled{cursor:default}',
    '#sxHub .sxOpt.s-ok{border-color:var(--okb);background:var(--okg)}#sxHub .sxOpt.s-ok .s-L{background:var(--okl);border-color:var(--okl);color:var(--okt)}',
    '#sxHub .sxOpt.s-bad{border-color:var(--badb);background:var(--badg)}#sxHub .sxOpt.s-bad .s-L{background:var(--badl);border-color:var(--badl);color:var(--badt)}',
    '#sxHub .sxOpt.s-dim{opacity:.85}#sxHub .sxOpt.s-out{opacity:.45;text-decoration:line-through}',
    /* inline per-choice rationale, directly under its own choice */
    '#sxHub .sxWhy{border-left:4px solid var(--nrl);border-radius:0 0 12px 12px;background:var(--nrb);color:var(--nrt);margin:0 14px 0 58px;padding:10px 14px 12px;font:400 14px/1.5 Arial,Helvetica,sans-serif}',
    '#sxHub .rBlocks{min-width:0;overflow-wrap:anywhere}',
    '#sxHub .rBlocks p{margin:0 0 .65em}',
    '#sxHub .rBlocks ul,#sxHub .rBlocks ol{margin:.25em 0 .7em;padding-inline-start:1.55em}',
    '#sxHub .rBlocks li+li{margin-top:.28em}',
    '#sxHub .rBlocks .rTable{max-width:100%;overflow-x:auto;margin:.5em 0 .7em}',
    '#sxHub .sxStemTable{max-width:100%;overflow-x:auto;margin:.5em 0 .6em;text-align:start}',
    '#sxHub .sxStemTable table{border-collapse:collapse;width:max-content;min-width:60%}',
    '#sxHub .sxStemTable th,#sxHub .sxStemTable td{padding:.35em .6em;border:1px solid var(--line);text-align:start;vertical-align:top}',
    '#sxHub .sxStemTable th{font-weight:700;background:var(--p2);color:var(--ink)}',
    '#sxHub .rBlocks table{border-collapse:collapse;width:max-content;min-width:100%;max-width:none}',
    '#sxHub .rBlocks th,#sxHub .rBlocks td{padding:.35em .6em;border:1px solid var(--line);text-align:start;vertical-align:top;white-space:normal;max-width:18rem}',
    '#sxHub .rBlocks th{font-weight:700;background:var(--p2);color:var(--ink)}',
    '#sxHub .rBlocks>p:last-child,#sxHub .rBlocks>ul:last-child,#sxHub .rBlocks>ol:last-child,#sxHub .rBlocks>.rTable:last-child{margin-bottom:0}',
    '#sxHub .sxWhy .s-h{font-weight:700;margin-right:6px}',
    '#sxHub .sxLead{margin:4px 0 12px;padding:10px 14px 12px;border:1px solid var(--line);border-left:4px solid var(--blue);border-radius:10px;background:var(--p2);color:var(--ink);text-align:left}#sxHub .sxLeadH{font:700 11.5px/1.3 Arial,Helvetica,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--blue);margin:0 0 5px}#sxHub .sxLeadT{font:400 15px/1.55 Arial,Helvetica,sans-serif}',
    '#sxHub .sxXw{position:relative;display:block}#sxHub .sxXw>.sxOpt{padding-right:46px}#sxHub .sxXw.s-qc{display:inline-block}#sxHub .sxXw.s-qc>.sxOpt{padding-right:18px}',
    '#sxHub .sxX{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:30px;height:30px;min-height:0;padding:0;border-radius:50%;border:1px solid var(--line);background:var(--p);color:var(--mute);font:700 13px/1 Arial,Helvetica,sans-serif;cursor:pointer;opacity:.75;z-index:2}#sxHub .sxX:hover,#sxHub .sxX.s-on{opacity:1;color:#e5484d;border-color:#e5484d}',
    '#sxHub .sxXw.s-qc>.sxX{top:-8px;right:-8px;transform:none;width:22px;height:22px;font-size:10px}',
    '#sxHub .sxOpt.s-x{opacity:.45;text-decoration:line-through;text-decoration-thickness:2px}#sxHub .sxOpt.s-x .s-L{text-decoration:line-through}',
    '#sxHub .sxQcWhy{margin:10px 0 0;border-radius:12px;border-left-width:4px;padding:12px 16px}',
    '#sxHub .sxBlock.s-key .sxWhy{border-left-color:var(--okln);background:var(--okrb);color:var(--okrt)}',
    '#sxHub .sxBlock.s-pick .sxWhy{border-left-color:var(--badln);background:var(--badrb);color:var(--badrt)}',
    '#sxHub .sxCut{margin-top:8px}',
    '#sxHub .sxIdRow{display:flex;gap:8px;flex-wrap:wrap}',
    '#sxHub .sxHints{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}#sxHub .sxHints+.sxPad{margin-top:10px}',
    '#sxHub .sxHint{flex:1 1 100%;background:var(--p2);border-left:4px solid var(--blue);border-radius:0 8px 8px 0;padding:9px 13px;font-size:14px;color:var(--ink)}',
    '#sxHub .sxHint b{color:var(--blue)}',
    '#sxHub .sxFb{margin-top:13px;border-radius:6px;padding:11px 14px;border:1px solid}',
    '#sxHub .sxFb.s-ok{background:var(--okg);border-color:var(--okb)}#sxHub .sxFb.s-bad{background:var(--badg);border-color:var(--badb)}',
    '#sxHub .sxVd{font-weight:900;font-size:14.5px;color:var(--ink)}',
    '#sxHub .sxMatching .sxBlock{border:1px solid var(--line);border-radius:6px;margin:8px 0;padding:10px;overflow-wrap:anywhere}#sxHub .sxMatching select{display:block;max-width:100%;min-height:44px;font:inherit;color:var(--ink);background:var(--p2);border:1px solid var(--line);border-radius:4px;margin-top:8px;padding:5px 9px}#sxHub .sxMatching [data-sxm-check]{min-height:44px}',
    '#sxHub .sxSrOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;border:0}',
    '#sxHub .sxAns{font-weight:700;margin-top:6px;color:var(--ink)}',
    '#sxHub .sxRat{margin-top:8px;font-size:14px;color:var(--ink)}#sxHub .sxRat .s-h{font-weight:700;color:var(--mute);margin-right:6px}',
    '#sxHub .sxXp{margin-top:10px;font-size:14px;background:var(--p2);border:1px solid var(--line);border-radius:6px;padding:10px 12px;color:var(--ink)}',
    '#sxHub .sxVrA{border-left:4px solid var(--okln);padding:12px 14px;line-height:1.55}#sxHub .sxVrA.s-bad{border-left-color:var(--badln)}#sxHub .sxVrA .sxVrAns{margin:0 0 8px;font-weight:700;color:var(--ink);text-align:left}#sxHub .sxVrA .sxVrT{margin:0}#sxHub .sxVrA .sxVrT+.sxVrT{margin-top:8px}#sxHub .sxVrA .sxVrT p{margin:0}#sxHub .sxVrA .sxVrT p+p{margin-top:6px}',
    '#sxHub .sxXp summary{cursor:pointer;font-weight:700;color:var(--blue)}',
    '#sxHub .sxOl{margin:10px 0 8px;border:1px solid var(--line);border-radius:6px;background:var(--p);overflow:hidden}#sxHub .sxOlTog{display:flex;justify-content:space-between;width:100%;text-align:left;background:none;border:0;padding:9px 12px;font:700 13px Arial,Helvetica,sans-serif;color:var(--ink);cursor:pointer}#sxHub .sxOlL,#sxHub .sxOlCs{list-style:none;margin:0;padding:0}#sxHub .sxOlL{max-height:42vh;overflow:auto;-webkit-overflow-scrolling:touch;border-top:1px solid var(--line)}#sxHub .sxOlLi+.sxOlLi{border-top:1px solid var(--line)}#sxHub .sxOlLes,#sxHub .sxOlC{display:flex;align-items:center;gap:8px;width:100%;background:none;border:0;text-align:left;font:inherit;color:var(--ink);cursor:pointer;min-height:40px}#sxHub .sxOlLes{padding:7px 12px;font-weight:700;font-size:14px}#sxHub .sxOlLi.s-cur>.sxOlLes{color:var(--blue)}#sxHub .sxOlCar{flex:none;width:1em;color:var(--mute)}#sxHub .sxOlC{padding:5px 12px 5px 34px;font-size:13px;color:var(--mute);border-left:3px solid transparent}#sxHub .sxOlC.s-cur{color:var(--ink);font-weight:700;background:var(--p2);border-left-color:var(--blue)}#sxHub .sxOlC.s-done .sxOlP{color:var(--okln);font-weight:700}#sxHub .sxOlC.s-part .sxOlP{color:var(--blue)}#sxHub .sxOlN{flex:none;min-width:1.7em;color:var(--mute);font-weight:700}#sxHub .sxOlT{flex:1;min-width:0}#sxHub .sxOlP{flex:none;font-size:12px;color:var(--mute)}#sxHub .sxOlBar{flex:none;width:56px;height:5px;border-radius:3px;background:var(--line);overflow:hidden;display:block}#sxHub .sxOlBar b{display:block;height:100%;background:var(--blue)}#sxHub .sxOlGrp{padding:7px 12px 2px 34px;font:700 10.5px Arial,Helvetica,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--mute)}#sxHub .sxOlShift{position:sticky;top:0;z-index:1;padding:7px 12px 5px;font:700 11px Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--blue);background:var(--p2);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}#sxHub .sxOlShift:first-child{border-top:0}#sxHub .sxOl .sxOlShift{top:-5px;padding:12px 12px 7px;font-size:12px;letter-spacing:.07em;color:#a9c1ff;background:linear-gradient(rgba(90,130,255,.22),rgba(90,130,255,.22)),var(--p2);border-left:3px solid var(--blue);box-shadow:0 2px 6px rgba(0,0,0,.35)}' +
    '#sxHub .sxOlLes,#sxHub .sxOlC{flex-wrap:wrap;row-gap:4px}#sxHub .sxOlLes .sxOlBar,#sxHub .sxOlC .sxOlBar{order:9;flex:0 0 calc(100% - 1.7em - 8px);width:auto;height:5px;margin:0 0 2px calc(1.7em + 8px)}#sxHub .sxOlLes .sxOlBar{flex-basis:calc(100% - 2.7em - 16px);margin-left:calc(2.7em + 16px);height:7px}#sxHub .sxOlBar.s-prog b{background:var(--blue)}#sxHub .sxOlBar.s-fix b{background:#e0a030}#sxHub .sxOlBar.s-ok b{background:#2fb36f}#sxHub .sxOlC.s-fixme .sxOlP{color:#d08a14;font-weight:700}#sxHub .sxOlC.s-done .sxOlP{color:#2fb36f}#sxHub .sxOlLes .sxOlLec{order:8;flex:0 0 calc(100% - 2.7em - 16px);margin:-2px 0 1px calc(2.7em + 16px);color:var(--mute);letter-spacing:0;text-transform:none}#sxHub .sxOlLec>span{display:block;font:400 11px/1.35 Arial,Helvetica,sans-serif}' +
    '#sxHub .sxOlKey{display:flex;flex-wrap:wrap;gap:4px 12px;padding:0 12px 8px;font:600 11px Arial,Helvetica,sans-serif;color:var(--mute)}#sxHub .sxOlKey span{display:inline-flex;align-items:center;gap:5px}#sxHub .sxOlKey i{display:inline-block;width:14px;height:6px;border-radius:3px}#sxHub .sxOlKey .s-prog{background:var(--blue)}#sxHub .sxOlKey .s-fix{background:#e0a030}#sxHub .sxOlKey .s-ok{background:#2fb36f}#sxHub .sxOl.s-shut .sxOlKey{display:none}' +
    '#sxHub .katex{font-size:1.08em;color:inherit}#sxHub .katex-display{margin:.5em 0;overflow-x:auto;overflow-y:hidden;max-width:100%;padding:2px 0;-webkit-overflow-scrolling:touch}#sxHub .katex-display>.katex{white-space:nowrap}',
    '#sxHub .sxOpts.s-tf{display:flex;flex-wrap:wrap;gap:8px}#sxHub .sxOpts.s-tf>.sxBlock{flex:1 1 40%;min-width:0;margin:0}#sxHub .sxOpts.s-tf.s-done>.sxBlock{flex-basis:100%}#sxHub .sxOpts.s-tf .s-L{display:none}#sxHub .sxOpts.s-tf .sxOpt{justify-content:center;text-align:center;font-weight:700;min-height:48px}',
    '#sxHub .sxcList{margin:8px 0 4px;border:1px solid var(--line);border-radius:6px;background:var(--p);overflow:hidden}#sxHub .sxcHd{font:700 11px Arial,Helvetica,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--mute);padding:7px 10px;border-bottom:1px solid var(--line)}#sxHub .sxcList ol{list-style:none;margin:0;padding:0}#sxHub .sxcList li+li{border-top:1px solid var(--line)}#sxHub .sxcItem{display:flex;gap:8px;align-items:baseline;width:100%;text-align:left;background:none;border:0;border-left:3px solid transparent;padding:7px 10px;font:inherit;font-size:13px;color:var(--mute);cursor:pointer}#sxHub .sxcItem.s-cur{border-left-color:var(--blue);color:var(--ink);font-weight:700;background:var(--p2)}#sxHub .sxcN{flex:none;min-width:2.2em}#sxHub .sxcT{flex:1;min-width:0}#sxHub .sxcM{flex:none;font-weight:700}#sxHub .sxcItem.s-ok .sxcM{color:var(--okln)}#sxHub .sxcItem.s-bad .sxcM{color:var(--badln)}',
    /* grouped matching sets */
    '#sxHub .sxGScore{margin-left:auto;font-size:12px;font-weight:700;color:var(--mute)}',
    '#sxHub .sxGroup{display:block}#sxHub .sxGPrompt{margin-bottom:10px}',
    '#sxHub .sxGInstr{margin:0 0 10px;padding:10px 12px;background:var(--p2);border:1px solid var(--line);border-left:4px solid var(--blue);border-radius:6px}#sxHub .sxGLab{display:block;font:800 10.5px Arial,Helvetica,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:var(--mute);margin-bottom:4px}#sxHub .sxGInstrT{font:600 16px/1.5 Arial,Helvetica,sans-serif;color:var(--ink);text-align:justify;-webkit-hyphens:auto;hyphens:auto;overflow-wrap:anywhere}',
    '#sxHub .sxGBank{list-style:none;margin:0 0 12px;padding:10px 12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:8px 14px;background:var(--p2);border:1px solid var(--line);border-radius:6px}',
    '#sxHub .sxGBank li{display:flex;gap:10px;align-items:center;font:700 15px/1.35 Arial,Helvetica,sans-serif;color:var(--ink)}',
    '#sxHub .sxGBank .s-L{flex:none;width:30px;height:30px;border-radius:3px;display:grid;place-items:center;font:900 14px Arial,Helvetica,sans-serif;background:var(--lbg);border:1px solid var(--lbd);color:var(--lfg)}',
    '#sxHub .sxGRows{list-style:none;margin:0;padding:0;display:grid;gap:8px}',
    '#sxHub .sxGRow{border:1px solid var(--line2);border-radius:4px;padding:10px 12px;background:var(--p)}#sxHub .sxGRow.s-cur{box-shadow:inset 3px 0 0 var(--blue)}#sxHub .sxGRow.s-ok{border-color:var(--okb)}#sxHub .sxGRow.s-bad{border-color:var(--badb)}',
    '#sxHub .sxGHead{display:flex;gap:8px;align-items:flex-start;font:500 16px/1.5 Arial,Helvetica,sans-serif;color:var(--ink)}#sxHub .sxGHead .sxN{font-weight:900;color:var(--blue)}#sxHub .sxGItem{flex:1;text-align:justify;-webkit-hyphens:auto;hyphens:auto;overflow-wrap:anywhere}',
    '#sxHub .sxGStar{border:1px solid var(--line);background:var(--p2);border-radius:4px;padding:2px 8px;font-size:13px;color:var(--mute)}#sxHub .sxGStar.s-on{background:#fff8e4;border-color:#e2c37a;color:#b07c00}body.darkMode #sxHub .sxGStar.s-on{background:#3a2f12;border-color:#6d5a24;color:#f0cd6a}',
    '#sxHub .sxGPicks{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0 26px}',
    '#sxHub .sxGPick{min-width:44px;min-height:38px;border-radius:3px;font:900 15px Arial,Helvetica,sans-serif;background:var(--lbg);border:1px solid var(--lbd);color:var(--lfg)}#sxHub .sxGPick:hover:not(:disabled){border-color:var(--blue);background:var(--soft)}#sxHub .sxGPick:disabled{cursor:default}',
    '#sxHub .sxOlSrs{display:block;flex:0 0 100%;order:8;margin:2px 0 0 calc(1.7em + 8px);font-size:12px;font-weight:600;color:var(--mut,#8a93a8)}#sxHub .sxOlSrs.s-due{color:var(--badt,#e5484d)}#sxHub .sxOlLi.s-due>.sxOlLes{box-shadow:inset 3px 0 0 var(--badb,#e5484d)}#sxHub li.s-due>.sxOlC{box-shadow:inset 3px 0 0 var(--badb,#e5484d)}' +
    '#sxHub .sxGPick{padding:0 10px;text-align:left}#sxHub .sxGPickT{font-weight:600}#sxHub .sxGPicks{flex-wrap:wrap}#sxHub .sxGStar.sxFlag{width:auto;padding:0 8px;font-size:12px;margin-left:6px}' +
    '#sxHub .sxGPick.s-ok{background:var(--okl);border-color:var(--okb);color:var(--okt)}#sxHub .sxGPick.s-bad{background:var(--badl);border-color:var(--badb);color:var(--badt)}#sxHub .sxGPick.s-dim{opacity:.5}#sxHub .sxGPick.s-sel{background:var(--blue);border-color:var(--blue);color:#fff}#sxHub .sxGCheck{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;font-size:13px;font-weight:700;color:var(--mute)}#sxHub .sxGCheck .sxNb:disabled{opacity:.45}',
    '#sxHub .sxGVerdict{margin:8px 0 0 26px;font-weight:700;font-size:14px;color:var(--ink)}',
    '#sxHub .sxGOne .sxGP{display:flex;gap:8px;align-items:baseline;margin:6px 0 0}#sxHub .sxGOne .sxGP>b{flex:none;color:var(--mute)}#sxHub .sxGOne .sxGP.s-key>b{color:var(--okln)}#sxHub .sxGOne .sxGP>div>*:first-child{margin-top:0}#sxHub .sxGOne .sxGLead>*:last-child{margin-bottom:0}#sxHub .sxGWhy{margin:6px 0 0 26px}#sxHub .sxGWhy summary,#sxHub .sxGWhy .sxGWhyH{cursor:default;font-weight:700;font-size:13.5px;color:var(--blue)}#sxHub .sxGWhy .sxWhy{margin:6px 0 0}#sxHub .sxGRow.s-ok .sxWhy{border-left-color:var(--okln);background:var(--okrb);color:var(--okrt)}#sxHub .sxGWhy .sxWhy.s-keyWhy{border-left-color:var(--okln);background:var(--okrb);color:var(--okrt)}#sxHub .sxGWhy .sxWhy.s-pickWhy{border-left-color:var(--badln);background:var(--badrb);color:var(--badrt)}#sxHub .sxGWhy .sxWhy>strong{display:block;margin-bottom:3px}',
    '@media(max-width:640px){#sxHub .sxGPicks,#sxHub .sxGVerdict,#sxHub .sxGWhy{margin-left:0}}',
    /* justified stems, per-choice rationales and the full rationale */
    '#sxHub .sxQ,#sxHub .sxWhy,#sxHub .sxXp,#sxHub .sxRat{text-align:justify;text-justify:inter-word;-webkit-hyphens:auto;hyphens:auto}',
    '#sxHub .sxNav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;position:relative;z-index:16;transform:translateY(var(--bm-nav-y,0px));background:var(--p);border:1px solid var(--line);border-radius:8px;padding:8px 10px max(8px,env(safe-area-inset-bottom,0px));box-sizing:border-box}',
    '#sxHub .sxNav[data-bm-docked]{box-shadow:0 -5px 16px rgba(0,0,0,.28)}',
    '#sxHub .sxClNav{gap:6px}#sxHub .sxClNav .sxNav{flex:1 1 100%;display:flex;align-items:center;gap:6px;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;transform:none}#sxHub .sxClNav .sxNav .sxNb{flex:1 1 0;min-width:0;min-height:38px;padding:8px 13px;font-size:13px;border-radius:4px}#sxHub .sxClNav .sxNav .sxCtr{flex:0 0 auto;min-width:3.2em;text-align:center;font-size:12px}#sxHub .sxClNav .sxNav .sxCtr:empty{display:none}',
    '#sxHub .sxNb{border:1px solid var(--blue2);background:var(--blue2);color:#fff;border-radius:4px;padding:9px 18px;font-weight:700;min-height:42px}',
    '#sxHub .sxNb:hover:not(:disabled){filter:brightness(1.1)}',
    '#sxHub .sxNb:disabled{opacity:.35;cursor:default}',
    '#sxHub .sxCtr{font-weight:700;color:var(--mute);font-size:13.5px}',
    '#sxHub .sxEmpty{text-align:center;color:var(--mute);padding:28px 0}',
    '#sxHub .sxGridBox{background:var(--p);border:1px solid var(--line);border-radius:6px;padding:11px}',
    '#sxHub .sxGh{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute);font-weight:700;margin-bottom:8px}',
    '#sxHub .sxGh{align-items:center;gap:8px}#sxHub .sxSaveNote{margin-left:auto;padding:2px 9px;border-radius:999px;border:1px solid #6b5a2a;background:rgba(255,212,121,.12);color:#c99a2e;font:600 11.5px/1.4 Arial,Helvetica,sans-serif}body.darkMode #sxHub .sxSaveNote{color:#ffd479}#sxHub .sxSaveNote.s-wait{opacity:.8}#sxHub .sxSaveNote+#sxGstat{margin-left:0}',
    '#sxHub .sxGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:5px;max-height:240px;overflow-y:auto;overflow-x:hidden;padding:2px;scrollbar-color:var(--line2) var(--p);scrollbar-width:thin}',
    '#sxHub .sxSq{width:100%;padding:0;line-height:30px;text-align:center;border:1px solid var(--line);background:var(--p2);border-radius:3px;height:32px;font-size:11.5px;font-weight:700;color:var(--mute)}',
    '#sxHub .sxSq.s-ok{background:#2f855a;border-color:#2f855a;color:#fff}#sxHub .sxSq.s-bad{background:#c2414b;border-color:#c2414b;color:#fff}',
    '#sxHub .sxSq.s-st{box-shadow:inset 0 -3px 0 #e0a92a}',
    '#sxHub .sxSq.s-cur{outline:2px solid var(--blue);outline-offset:1px;color:var(--blue)}',
    '#sxHub .sxPadBar{margin:12px 0 6px}#sxHub .sxPadT.s-on{border-color:var(--blue);color:var(--blue)}#sxHub .sxPad{border:1px solid var(--line);border-radius:8px;background:var(--p2);padding:8px;margin:0 0 12px}#sxHub .sxPadTools{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}#sxHub .sxPadTools .sxBtn.s-on{border-color:var(--blue);color:var(--blue)}#sxHub .sxPadTools .sxBtn,#sxHub .sxPadBar .sxBtn,#sxHub .sxHints .sxBtn,#sxHub #sxHintBtn{min-height:0;padding:4px 10px;font-size:12.5px;line-height:1.3;border-radius:6px}#sxHub .sxPadTools{gap:5px}#sxHub .sxPadCv{display:block;width:100%;background-color:#2b2f36;background-image:linear-gradient(rgba(255,255,255,.11) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.11) 1px,transparent 1px);background-size:20px 20px;background-position:-1px -1px;border:1px dashed var(--line);border-radius:6px;touch-action:none;cursor:crosshair}#sxHub .sxPadNote{display:block;width:100%;margin:8px 0 0;padding:8px;border:1px solid var(--line);border-radius:6px;background:#2b2f36;color:#f3f5fa;font:14px/1.45 Arial,Helvetica,sans-serif;resize:vertical}',
    '#sxHub .sxSq{position:relative}#sxHub .sxSq.s-y29::before,#sxHub .sxSq.s-y28::before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:4px;border-radius:3px 3px 0 0;background:#e8590c}#sxHub .sxSq.s-y28::before{background:#1098ad}#sxHub .sxSq.s-y29.s-y28::before{background:linear-gradient(90deg,#e8590c 50%,#1098ad 50%)}#sxHub .sxSq.s-emp::after{content:"\\1F4CC";position:absolute;top:-9px;right:-7px;font-size:11px;line-height:1;pointer-events:none}',
    '#sxHub .sxOlTools{display:flex;flex-wrap:wrap;gap:5px;padding:0 12px 8px}#sxHub .sxOlTools button{border:1px solid var(--line);background:transparent;color:var(--mute);border-radius:999px;padding:1px 9px;font:700 10.5px Arial,Helvetica,sans-serif;line-height:18px;min-height:22px;cursor:pointer}#sxHub .sxOlTools button.s-on{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}#sxHub .sxOlTools button.s-sbr{border-color:#9b6bd6;color:#7c4dbd}#sxHub .sxOlTools button.s-umix{border-color:#1f9e8f;color:#147a6e}body.darkMode #sxHub .sxOlTools button.s-umix{color:#6fd8c9}#sxHub .sxOlTools button.s-umix.s-on{background:#1f9e8f;border-color:#1f9e8f;color:#fff}body.darkMode #sxHub .sxOlTools button.s-sbr{color:#c9a6ff}#sxHub .sxOlTools button.s-sbr.s-on{background:#9b6bd6;border-color:#9b6bd6;color:#fff}#sxHub .sxCrGo .sxBtn.s-vmx{border-color:#9b6bd6;color:#7c4dbd}body.darkMode #sxHub .sxCrGo .sxBtn.s-vmx{color:#c9a6ff}#sxHub .sxVmRow{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:0 0 8px;font:700 11px Arial,Helvetica,sans-serif;color:#7c4dbd}body.darkMode #sxHub .sxVmRow{color:#c9a6ff}#sxHub .sxVmRow button{border:1px dashed #9b6bd6;background:transparent;color:inherit;border-radius:999px;padding:1px 9px;font:700 10.5px Arial,Helvetica,sans-serif;line-height:18px;min-height:22px;cursor:pointer}#sxHub .sxVmRow button.s-on{background:#9b6bd6;color:#fff;border-style:solid}#sxHub .sxVmRow button.s-ok{border-color:#2f855a}#sxHub .sxVmRow button.s-bad{border-color:#c2414b}',
    '#sxHub .sxHyC{display:inline-flex;gap:3px;flex:none;align-items:center}#sxHub .sxHyC b,#sxHub .sxOlKey b{display:inline-block;min-width:1.9em;text-align:center;font:700 10px/16px Arial,Helvetica,sans-serif;border-radius:8px;color:#fff;padding:0 4px}#sxHub .sxHyC b.s-29,#sxHub .sxOlKey b.s-29{background:#e8590c}#sxHub .sxHyC b.s-28,#sxHub .sxOlKey b.s-28{background:#1098ad}#sxHub .sxHyC b.s-emp,#sxHub .sxOlKey b.s-emp{background:none;min-width:0;padding:0;font-size:12px}#sxHub .sxClName .sxHyC{margin-left:8px;vertical-align:2px}#sxHub .sxClKey{display:flex;flex-wrap:wrap;gap:4px 12px;margin:-3px 0 9px;font:600 11px Arial,Helvetica,sans-serif;color:var(--mute)}#sxHub .sxClKey i{display:inline-block;width:14px;height:4px;border-radius:2px;margin-right:5px;vertical-align:middle}',
    '#sxHub .sxTag.s-y29{background:#e8590c;border-color:#e8590c;color:#fff}#sxHub .sxTag.s-y28{background:#1098ad;border-color:#1098ad;color:#fff}#sxHub .sxTag.s-emp{color:#b02a5b;border-color:#f0b3c8;background:#fdeef3}body.darkMode #sxHub .sxTag.s-emp{color:#ffb3cf;background:#3a1f2a;border-color:#7a3a55}#sxHub .sxEmpN{margin:12px 0 4px;padding:10px 12px;border:1px solid #f0b3c8;border-left:4px solid #d6336c;border-radius:6px;background:#fdf3f7;font-size:13.5px;color:var(--ink)}body.darkMode #sxHub .sxEmpN{background:#2d1a22;border-color:#7a3a55;border-left-color:#e0608f}#sxHub .sxEmpN ul{margin:6px 0 0;padding-left:18px}#sxHub .sxEmpN small{color:var(--mute);font-weight:700}',
    '#sxHub .sxSq.s-usm{border-color:#2f7fd6;background:rgba(47,127,214,.16);color:#1f63b0;border-style:dashed}body.darkMode #sxHub .sxSq.s-usm{color:#8cc0ff}#sxHub .sxSq.s-usm.s-ok{background:#2f855a;color:#fff}#sxHub .sxSq.s-usm.s-bad{background:#c2414b;color:#fff}#sxHub .sxSq.s-usm.s-ok,#sxHub .sxSq.s-usm.s-bad{border:2px solid #2f7fd6}#sxHub .sxOlKey b.s-usm{border:1px dashed #2f7fd6;background:rgba(47,127,214,.16);color:#1f63b0;border-radius:3px}body.darkMode #sxHub .sxOlKey b.s-usm{color:#8cc0ff}',
    '#sxHub .sxSq.s-gen{border-color:#9b6bd6;background:rgba(155,107,214,.18);color:#7c4dbd;border-style:dashed}body.darkMode #sxHub .sxSq.s-gen{color:#c9a6ff}#sxHub .sxSq .sxPz{position:absolute;bottom:1px;right:1px;font-size:10px;line-height:1;font-style:normal;pointer-events:none}#sxHub .sxSq.s-gen.s-ok{background:#2f855a;border-color:#b48cf0;color:#fff;border-style:solid}#sxHub .sxSq.s-gen.s-bad{background:#c2414b;border-color:#b48cf0;color:#fff;border-style:solid}#sxHub .sxGenTxt{color:#9b6bd6;font-weight:700}#sxHub .sxTag.s-gen{background:rgba(155,107,214,.18);border-color:#9b6bd6;color:#7c4dbd;font-weight:700}body.darkMode #sxHub .sxTag.s-gen{color:#d6bbff;background:rgba(155,107,214,.28)}#sxHub .sxQ.s-genq,#sxHub .s-genq{box-shadow:inset 4px 0 0 #9b6bd6}#sxHub .sxSq.s-gen.s-ok,#sxHub .sxSq.s-gen.s-bad{border-width:2px;border-color:#9b6bd6}body.darkMode #sxHub .sxGenTxt{color:#c9a6ff}#sxHub .sxGenRow{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 9px;font-size:12px;color:var(--mute)}#sxHub .sxGenBtn.s-on{border-color:#9b6bd6;color:#9b6bd6}body.darkMode #sxHub .sxGenBtn.s-on{color:#c9a6ff}',
    '#sxHub .sxLegend{margin:12px 0 4px;background:var(--p);border:1px solid var(--line);border-radius:6px;padding:11px 13px;font-size:12.5px;color:var(--mute);display:grid;gap:5px}',
    '#sxHub .sxLegend kbd{font:700 11.5px Arial,sans-serif;border:1px solid var(--line);border-bottom-width:2px;border-radius:3px;padding:1px 6px;color:var(--ink);background:var(--p2)}',
    '#sxHub strong{font-weight:700;color:var(--ink)}#sxHub u{text-underline-offset:3px}',
    '#sxHub .k-red{color:#c2414b}#sxHub .k-green{color:#2f855a}#sxHub .k-blue{color:#2a6db0}#sxHub .k-purple{color:#7a4fbd}#sxHub .k-orange{color:#b86a16}#sxHub .k-gold{color:#9a7a12}',
    'body.darkMode #sxHub .k-red{color:#ff9b9b}body.darkMode #sxHub .k-green{color:#8be0ac}body.darkMode #sxHub .k-blue{color:#9cc8f5}body.darkMode #sxHub .k-purple{color:#cfa8ff}body.darkMode #sxHub .k-orange{color:#ffb878}body.darkMode #sxHub .k-gold{color:#f5c542}',
    '#sxHub .sxLoad{background:var(--p);border:1px solid var(--line);border-radius:6px;padding:24px;text-align:center;color:var(--mute);margin-top:12px}',
    /* home page: Pharmacology finals launcher above the Year 2 subjects */
    '.sxHome{display:flex;align-items:center;gap:13px;width:100%;text-align:left;margin:0 0 14px;padding:13px 16px;border:1px solid #34539b;border-radius:6px;background:linear-gradient(135deg,#0f2f57,#34539b);color:#fff;cursor:pointer;font:15px/1.4 Arial,Helvetica,sans-serif}',
    '.sxHome:hover{filter:brightness(1.12)}',
    '.sxHome .sxGlyph{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,255,255,.45);font-size:17px}',
    '.sxHome b{display:block;font-size:17px;font-weight:700}',
    '.sxHome small{display:block;color:rgba(255,255,255,.82);font-size:12.5px;margin-top:2px}',
    '.sxHome .sxGo{margin-left:auto;font-size:19px}',
    '@media (prefers-reduced-motion:reduce){#sxHub *{transition:none!important;animation:none!important}}',
    '#sxHub .sxMore{opacity:.78;font-style:italic;font-weight:600}',
    '#sxHub.sxHubHome{margin-top:18px}',
    '#sxHub .sxStats{display:grid;gap:16px}',
    '#sxHub .sxRings{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}',
    '#sxHub .sxRing{position:relative;display:grid;justify-items:center;gap:4px;padding:14px 8px;border:1px solid var(--line);border-radius:6px;background:var(--p2)}',
    '#sxHub .sxRing svg{width:92px;height:92px;transform:rotate(-90deg)}',
    '#sxHub .sxRingBg{fill:none;stroke:var(--line);stroke-width:8}',
    '#sxHub .sxRingFg{fill:none;stroke:var(--gold,#c9a84a);stroke-width:8;stroke-linecap:round;transition:stroke-dashoffset .5s ease}',
    '#sxHub .sxRingT{position:absolute;top:28px;display:grid;justify-items:center;line-height:1.1;pointer-events:none}',
    '#sxHub .sxRingT b{font-size:21px}',
    '#sxHub .sxRingT span{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--dim)}',
    '#sxHub .sxRing small{color:var(--dim);font-size:11.5px;text-align:center}',
    '#sxHub .sxStatGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}',
    '#sxHub .sxStatBox{border:1px solid var(--line);border-radius:6px;background:var(--p2);padding:14px}',
    '#sxHub .sxStatBox h4{margin:0 0 10px;font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:var(--dim)}',
    '#sxHub .sxNote{margin:0;color:var(--dim);font-size:13px;line-height:1.5}',
    '#sxHub .sxTbl{width:100%;border-collapse:collapse;font-size:13px}',
    '#sxHub .sxTbl td{padding:5px 6px;border-top:1px solid var(--line)}',
    '#sxHub .sxTbl tr:first-child td{border-top:0}',
    '#sxHub .sxDim{color:var(--dim);text-align:right}',
    '#sxHub .sxBars{list-style:none;margin:0;padding:0;display:grid;gap:8px}',
    '#sxHub .sxBars li{display:grid;grid-template-columns:1fr 84px 42px;align-items:center;gap:9px;font-size:12.5px}',
    '#sxHub .sxBarL{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#sxHub .sxMeter{height:7px;border-radius:4px;background:var(--line);overflow:hidden}',
    '#sxHub .sxMeter i{display:block;height:100%;background:var(--gold,#c9a84a)}',
    '#sxHub .sxBarN{text-align:right;color:var(--dim);font-variant-numeric:tabular-nums}',
    '#sxHub .sxBtn.s-go{margin-top:10px}',
    '#sxHub .sxBarsWide li{grid-template-columns:1fr 150px 46px 40px}',
    '#sxHub .sxRepD{margin:-2px 0 10px;font-size:12.5px;color:var(--mute)}#sxHub .sxRepD summary{cursor:pointer;font-weight:700;color:var(--gold,#c9a84a)}#sxHub .sxRepD ul{margin:6px 0 0;padding-left:18px}#sxHub .sxRepD li{margin:2px 0}#sxHub .sxRepD li.s-me{font-weight:700;color:var(--ink)}',
    '#sxHub .sxCard{container-type:inline-size}#sxHub .sxSbWrap{display:flex;flex-direction:column}#sxHub .sxSbMain{min-width:0}#sxHub .sxSbSide .sxOl{margin:0 0 12px}#sxHub .sxOl.s-shut .sxOlL{display:none}#sxHub .sxSbSide .sxOlLes .sxOlT{white-space:normal}@container (min-width:640px){#sxHub .sxSbWrap{display:grid;grid-template-columns:clamp(230px,32%,340px) minmax(0,1fr);grid-template-areas:"side main";gap:16px;align-items:stretch}#sxHub .sxSbMain{grid-area:main}#sxHub .sxSbSide{grid-area:side;min-width:0}#sxHub .sxSbSide .sxOl{position:sticky;top:10px;margin:0;display:flex;flex-direction:column;max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px)}#sxHub .sxSbSide .sxOl.s-shut .sxOlL,#sxHub .sxSbSide .sxOlL{display:block;max-height:none;flex:1 1 auto;min-height:0}#sxHub .sxSbSide .sxOlTog{pointer-events:none;cursor:default}#sxHub .sxSbSide .sxOlCaret{display:none}#sxHub .sxSbSide .sxOlLes{font-size:13px;padding:7px 10px}#sxHub .sxSbSide .sxOlC{padding:5px 10px 5px 26px;font-size:12.5px}#sxHub .sxSbSide .sxOl.s-shut .sxOlKey{display:flex}#sxHub .sxSbSide .sxOlKey{padding:0 10px 8px}#sxHub .sxSbSide .sxOlT{overflow-wrap:anywhere}#sxHub .sxSbSide .sxOlGrp{padding-left:26px}}',
    '#sxHub .sxCl{border:1px solid var(--line);background:var(--p2);border-radius:8px;padding:12px 14px;margin:0 0 12px}#sxHub .sxClTop{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;justify-content:space-between}#sxHub .sxClLes{font-weight:700;color:var(--gold,#c9a84a);font-size:14px}#sxHub .sxClMeta,#sxHub .sxClSub{font-size:12px;color:var(--mute)}#sxHub .sxClName{font-weight:700;font-size:16px;line-height:1.35;color:var(--ink);margin:4px 0 8px}#sxHub .sxClProg{height:5px;border-radius:3px;background:var(--line);overflow:hidden;margin:0 0 5px}#sxHub .sxClProg i{display:block;height:100%;background:var(--okln,#45c97a)}',
    '#sxHub .sxRxPad{margin:12px 0;padding:14px 16px;border-radius:8px;background:#fffdf6;color:#1f2430;border:1px solid #d9cfb4;font:14px/1.5 Georgia,"Times New Roman",serif;box-shadow:0 2px 6px rgba(0,0,0,.18)}#sxHub .sxRxHd{text-align:center;border-bottom:2px solid #1f2430;padding-bottom:6px;margin-bottom:8px}#sxHub .sxRxHd b{display:block;font-size:15px}#sxHub .sxRxHd span{font-size:12px;color:#555}#sxHub .sxRxPt{display:grid;grid-template-columns:2fr 1fr 1fr;gap:4px 12px;border-bottom:1px solid #d9cfb4;padding-bottom:8px}#sxHub .sxRxLn{display:flex;gap:6px;align-items:baseline}#sxHub .sxRxLb{font-size:12px;color:#555}#sxHub .sxRxLb::after{content:":"}#sxHub .sxRxV{flex:1;border-bottom:1px solid #999;min-height:1.2em;font-weight:700}#sxHub .sxRxBody{display:flex;gap:10px;padding:10px 0 4px}#sxHub .sxRxSym{font-size:34px;line-height:1;font-weight:700}#sxHub .sxRxMain{flex:1;display:grid;gap:3px}#sxHub .sxRxDrug{font-size:16px;font-weight:700}#sxHub .sxRxNote{margin-top:4px;font-size:12.5px;color:#8a3b12}#sxHub .sxRxSign{display:flex;flex-direction:column;align-items:flex-end;gap:1px;margin-top:10px;font-size:12.5px}#sxHub .sxRxLine{width:200px;border-bottom:1px solid #1f2430;margin-bottom:2px}',
    /* Lessons and concepts occupy the side column; only the question footer follows the viewport. */
    '@container (min-width:640px){#sxHub .sxSbSide{position:relative;min-height:460px}#sxHub .sxSbSide .sxOl{position:absolute!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;max-height:none!important;margin:0!important;transform:none!important}#sxHub .sxSbSide .sxOl .sxOlL{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain}}',
    '#sxHub .sxCr{margin:4px 0 10px;padding:10px 12px;border:1px solid var(--line);border-radius:6px;background:var(--p2)}#sxHub .sxCrHd{font-weight:700;margin-bottom:6px}#sxHub .sxCrGo{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#sxHub .sxCrGo .sxBtn{padding:3px 10px;font-size:11.5px;min-height:26px;line-height:18px;border-radius:999px}#sxHub .sxCrPast{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:12.5px;color:var(--mute);margin:4px 0}#sxHub .sxCrR{padding:1px 7px;border-radius:10px;border:1px solid var(--line);white-space:nowrap}#sxHub .sxCrR.s-ok{color:#2fb36f;border-color:#2fb36f}' +
    '#sxHub .sxOl .sxOlL{padding:4px 0}#sxHub .sxOl .sxOlLi{margin:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--p2);overflow:hidden}#sxHub .sxOl .sxOlLi+.sxOlLi{border-top:1px solid var(--line)}#sxHub .sxOl .sxOlLi.s-cur{border-color:var(--blue);box-shadow:0 0 0 1px var(--blue)}#sxHub .sxOl .sxOlLes{padding:8px 10px 6px}#sxHub .sxOl .sxOlLes .sxOlK{flex:0 0 100%;order:-1;margin:0 0 -2px calc(1em + 8px);font:700 10px/1.2 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}#sxHub .sxOl .sxOlLi.s-cur .sxOlLes .sxOlK{color:var(--blue)}#sxHub .sxOl .sxOlLes .sxOlT{font-size:14px}#sxHub .sxOl .sxOlCs{position:relative;margin:2px 8px 8px 20px;padding:2px 0;border-left:2px solid var(--line);background:transparent;border-radius:0 6px 6px 0}#sxHub .sxOl .sxOlCs .sxOlC{position:relative;padding:6px 8px 6px 22px;border-left:0;font-size:12.5px;min-height:36px}#sxHub .sxOl .sxOlCs .sxOlC::before{content:"";position:absolute;left:0;top:18px;width:14px;height:2px;background:var(--line)}#sxHub .sxOl .sxOlCs .sxOlC.s-cur{background:var(--p2);border-radius:0 6px 6px 0}#sxHub .sxOl .sxOlCs .sxOlC.s-cur::before{background:var(--blue);height:3px}#sxHub .sxOl .sxOlCs .sxOlC.s-cur::after{content:"";position:absolute;left:-2px;top:0;bottom:0;width:2px;background:var(--blue)}#sxHub .sxOl .sxOlCs .sxOlN{min-width:2.3em;font-size:11px}#sxHub .sxOl .sxOlCs .sxOlBar{margin-left:calc(2.3em + 8px);flex-basis:calc(100% - 2.3em - 8px);height:4px}#sxHub .sxClLes .sxClK,#sxHub .sxClName .sxClK{display:inline-block;font:700 10px/1.6 Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;border-radius:4px;padding:0 6px;margin-right:6px;vertical-align:2px}#sxHub .sxClLes .sxClK{background:var(--gold,#c9a84a);color:#1b1b2b}#sxHub .sxClName .sxClK{background:var(--blue);color:#fff}#sxHub .sxClName{padding-left:12px;border-left:3px solid var(--blue);margin-left:2px}' +
    '#sxHub .sxOl .sxOlCs .sxOlC{align-items:flex-start;row-gap:3px}#sxHub .sxOl .sxOlCs .sxOlN{line-height:1.35;padding-top:1px}#sxHub .sxOl .sxOlCs .sxOlT,#sxHub .sxSbSide .sxOl .sxOlCs .sxOlT{flex:1 1 calc(100% - 2.3em - 8px);min-width:0;line-height:1.35;overflow-wrap:normal;word-break:normal;hyphens:none}#sxHub .sxOl .sxOlCs .sxHyC{margin-left:calc(2.3em + 8px)}#sxHub .sxOl .sxOlCs .sxOlP{margin-left:auto;align-self:center}#sxHub .sxOl .sxOlCs .sxHyC+.sxOlP{margin-left:auto}#sxHub .sxOl .sxOlCs .sxOlT+.sxOlP{margin-left:calc(2.3em + 8px)}',
    '#sxHub .sxClDots{display:flex;flex-wrap:wrap;gap:5px;margin:9px 0}#sxHub .sxClDots .sxSq{width:34px;flex:0 0 34px}#sxHub .sxClNav{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}#sxHub .sxClSel{display:flex;flex-direction:column;gap:2px;flex:1 1 14rem;min-width:0;font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}#sxHub .sxClSel select{width:100%;min-width:0;max-width:100%;padding:7px;border:1px solid var(--line);border-radius:5px;background:var(--p);color:var(--ink);font:inherit;font-size:13px;font-weight:400;text-transform:none;letter-spacing:normal}#sxHub .sxClBtns{display:flex;gap:6px;flex:1 1 100%}#sxHub .sxClBtns .sxBtn{flex:1 1 0}',
    '#sxHub .sxQcHead{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;margin:6px 0 8px}#sxHub .sxQcK{font-size:11px;font-weight:800;letter-spacing:.06em;border:1px solid var(--line);border-radius:4px;padding:2px 6px;color:var(--mute)}#sxHub .sxQcP{font-size:16px;font-weight:700;color:var(--ink)}#sxHub .sxQcCond{margin:0 0 8px;color:var(--mute);font-size:13.5px}',
    '#sxHub .sxQcBoxes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}#sxHub .sxQcBox{border:1px solid var(--line);border-radius:8px;padding:12px 14px;background:var(--p2);font-size:15px;color:var(--ink);display:flex;gap:10px;align-items:baseline;min-width:0;overflow-wrap:anywhere}#sxHub .sxQcN{flex:0 0 auto;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--blue);color:#fff;font-weight:800;font-size:12px}',
    '#sxHub .sxQcLeg{margin:0 0 10px;font-size:14px;color:var(--mute)}#sxHub .sxQcLeg b{color:var(--ink)}#sxHub .sxQcDot{margin:0 8px;opacity:.6}',
    '#sxHub .sxQcOpts{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 12px}#sxHub .sxOpt.sxQcL{width:auto;min-width:64px;min-height:52px;justify-content:center;font:900 20px Arial,Helvetica,sans-serif;padding:6px 18px}@media(max-width:520px){#sxHub .sxQcBoxes{grid-template-columns:1fr}}',
    '#sxHub .sxReps{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}',
    '#sxHub .sxRep{width:100%;display:grid;grid-template-columns:38px 1fr 110px 150px;align-items:center;gap:10px;text-align:left;padding:8px 10px;border:1px solid var(--line);border-radius:5px;background:var(--p2);color:var(--ink);font:inherit;font-size:12.5px;cursor:pointer}',
    '#sxHub .sxRep:hover{border-color:var(--gold,#c9a84a)}',
    '#sxHub .sxRepN{font-weight:800;color:var(--gold,#c9a84a)}',
    '#sxHub .sxRepT{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#sxHub .sxRepY,#sxHub .sxRepL{color:var(--dim);font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '@media(max-width:640px){#sxHub .sxRep{grid-template-columns:34px 1fr}#sxHub .sxRepY,#sxHub .sxRepL{display:none}#sxHub .sxBarsWide li{grid-template-columns:1fr 84px 42px}#sxHub .sxBarsWide li .sxBarN:last-child{display:none}}',
    '@media(max-width:640px){#sxHub .sxRings{grid-template-columns:1fr}#sxHub .sxStatGrid{grid-template-columns:1fr}}',
    '#sxHub .sxSwap{display:inline-flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--dim)}',
    '#sxHub .sxSwap select{font:inherit;font-size:13px;text-transform:none;letter-spacing:0;padding:6px 10px;border-radius:4px;border:1px solid var(--line);background:var(--p2);color:var(--ink);max-width:260px}',
    '#sxHub .sxCl{border-radius:12px;padding:14px 16px}#sxHub .sxClName{font-size:17px;margin:6px 0 10px}#sxHub .sxClProg{margin:0 0 4px}#sxHub .sxClDots{gap:6px}#sxHub .sxClDots .sxSq{border-radius:7px;height:34px;line-height:32px}#sxHub .sxClNav{margin-top:12px}#sxHub .sxClBtns{gap:8px}#sxHub .sxClBtns .sxBtn{min-height:40px;border-radius:8px;background:transparent;color:var(--ink)}#sxHub .sxClBtns .sxBtn:not(:disabled):hover{border-color:var(--blue);color:var(--blue)}#sxHub .sxClBtns .sxBtn:disabled{opacity:.35}#sxHub .sxTags{gap:6px 6px;margin:2px 0 14px}#sxHub .sxTag{border-radius:6px;padding:5px 9px}#sxHub .sxTagAct{display:inline-flex;gap:6px;margin-left:auto;flex:0 0 auto}#sxHub .sxTagAct .sxStar,#sxHub .sxTagAct .sxFlag{margin:0;border-radius:6px;padding:6px 11px;white-space:nowrap}#sxHub .sxSbSide .sxOlT{overflow-wrap:break-word;word-break:normal;-webkit-hyphens:manual;hyphens:manual}#sxHub .sxOlLes{flex-wrap:wrap}#sxHub .sxOlLes>.sxOlT{flex:1 1 8em;min-width:min-content}#sxHub .sxOpt{border-radius:10px}',
    '.sxBleed{max-width:none!important;margin-left:0!important;margin-right:0!important;margin-top:0!important;padding-left:0!important;padding-right:0!important;padding-top:0!important;border-left:0!important;border-right:0!important;border-top:0!important;border-radius:0!important;box-shadow:none!important}body.sxBleed,html .sxBleed>#sxHub{margin-top:0!important}.sxBleedHide{display:none!important}#sxHub{padding:6px 6px 0;box-sizing:border-box;width:100%}@media(min-width:700px){#sxHub{padding:8px 10px 0}}'
  ].join('\n');
  var style = document.createElement('style');
  style.id = 'sxHubStyle';
  style.textContent = css;
  document.head.appendChild(style);
  if (!document.documentElement.lang) document.documentElement.lang = 'en'; /* lets justified text hyphenate long words */

  /* ---------- text rendering: keep the bank's bold/underline, add the site colour code ---------- */
  var COLOR_RULES = [
    ['gold', /\d/],
    ['orange', /contraindicat|avoid|not (be )?(given|recommended|used)|do not|interaction|precaution|caution|withh?old|defer/i],
    ['purple', /absor|excret|half-?life|metaboli|distribut|bioavail|clearance|eliminat|peak level/i],
    ['red', /complicat|toxic|adverse|failure|death|mortal|hemorrh|haemorrh|shock|sepsis|abnormal|red flag|deficien|syndrome|disease|infect|risk|delay|danger|injur|fractur|apnea|cyanos|jaundice|anemia|hypo|hyper|distress|obstruct|malform|disrupt|lesion/i],
    ['green', /treat|therap|give|administ|vaccin|dose|manage|supplement|breastfe|resuscit|refer|observe|dry|warm|kangaroo|catch-?up|feed|prevent|screen|immuni|counsel|monitor/i],
    ['blue', /mechanism|because|caused|pathway|reflex|inhibit|stimulat|hormone|receptor|matur|develop|reflects|mediat|ejection|synthes|product/i]
  ];
  function colorOf(text) {
    for (var i = 0; i < COLOR_RULES.length; i++) if (COLOR_RULES[i][1].test(text)) return COLOR_RULES[i][0];
    return '';
  }
  /* Equations written as \( ... \) or \[ ... \] are kept exactly as typed
     here (no line breaks, bold or colour inside them) and drawn by KaTeX
     once the card is on screen. Text without those markers is untouched. */
  var TEX_RE = /\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)/g;
  function rich(s) {
    var tex = [];
    s = String(s == null ? '' : s).replace(TEX_RE, function (m) { tex.push(m); return '\u0000' + (tex.length - 1) + '\u0000'; });
    var t = richCore(s);
    return tex.length ? t.replace(/\u0000(\d+)\u0000/g, function (m, i) { return '<span class="sxTex">' + esc(tex[+i].replace(/\s*\n\s*/g, ' ')) + '</span>'; }) : t;
  }
  var texLoad = null, texBusy = false;
  function texReady() {
    if (texLoad) return texLoad;
    texLoad = new Promise(function (ok, no) {
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/vendor/katex/katex.min.css'; document.head.appendChild(css);
      var a = document.createElement('script'); a.src = '/vendor/katex/katex.min.js'; a.onerror = no;
      a.onload = function () { var b = document.createElement('script'); b.src = '/vendor/katex/contrib/auto-render.min.js'; b.onload = ok; b.onerror = no; document.head.appendChild(b); };
      document.head.appendChild(a);
    });
    return texLoad;
  }
  function texDraw(root) {
    if (!root || texBusy) return;
    var txt = root.textContent || '';
    if (txt.indexOf('\\(') < 0 && txt.indexOf('\\[') < 0) return;
    texReady().then(function () {
      if (!window.renderMathInElement) return;
      texBusy = true;
      try { window.renderMathInElement(root, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'input'] }); }
      catch (e) {}
      texBusy = false;
    }, function () { texLoad = null; });
  }
  var texObs = null, texT = 0, texRoot = null;
  function texWatch(root) {
    if (!root || !window.MutationObserver || root === texRoot) return;
    if (texObs) texObs.disconnect(); texRoot = root;
    texObs = new MutationObserver(function () { if (texBusy) return; clearTimeout(texT); texT = setTimeout(function () { texDraw(root); }, 30); });
    texObs.observe(root, { childList: true, subtree: true, characterData: true });
    texDraw(root);
  }
  function richCore(s) {
    var t = esc(s);
    t = t.replace(/&lt;(\/?)(u|b|i|em|strong|sup|sub)&gt;/gi, '<$1$2>').replace(/&lt;br\s*\/?&gt;/gi, '<br>');
    t = t.replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\r?\n/g, '<br>');
    t = t.replace(/<(strong|u|b)>([\s\S]*?)<\/\1>/g, function (m, tag, inner) {
      var c = colorOf(inner.replace(/<[^>]+>/g, ''));
      return c ? '<' + tag + ' class="k-' + c + '">' + inner + '</' + tag + '>' : m;
    });
    return t;
  }
  /* Scanned papers were transcribed with the page's own line wraps. Join those
     wraps so text fills the card; keep breaks that carry structure
     (instructions, headings, lists, lab values, paired items). Display only. */
  var SX_OPEN_END = /(?:^|[\s(])(?:an|the|both|all|such|each|any|of|to|in|on|at|by|for|from|with|without|and|or|nor|but|is|are|was|were|be|been|being|has|have|had|as|that|than|which|who|whose|when|while|if|because|due|her|his|their|its|this|these|those|into|after|before|during|between|about|will|would|can|could|may|should|must|not|no|most|more|per|via|through|against|under|over|following|dr\.|mr\.|mrs\.|ms\.|vs\.?)$/i;
  var SX_MARKER = /^(?:[-•◦▪‣*+](?!\*)\s*|\(?(?:\d{1,3}|[A-Za-z]|[ivx]{1,4})[.)](?=\s|$)|\(\d{1,2}\)|\d{1,3}\)|[A-J]\s*[:=]|[A-J]\s+[–-]\s|[A-J]\s+if\b|(?:item|choice|column|answer|statement|assertion|reason)s?\b\s*(?:#|\d|[A-J]\b|:))/i;
  var SX_INSTRUCTION = /^(?:\[|true or false|t\s*\/\s*f\b|match|matching|quantitative|for (?:items?|numbers?|questions?|nos?)\b|items?\b|questions?\s+\d|(?:choose|select|mark|shade|write|give|qc|vr)\b|directions?|instructions?|identif|classify|legend|use the|refer|case\b|answer\b|modified|give (?:one|the)\b)/i;
  function sxBare(s) { return s.replace(/\*\*|__|<\/?(?:u|b|i|em|strong|mark|sup|sub)>/gi, '').replace(/\s+/g, ' ').trim(); }
  function reflow(value) {
    /* PDF text layers: no-break spaces block wrapping, soft hyphens hide real ones. */
    var raw = String(value == null ? '' : value).replace(/\u00a0/g, ' ').replace(/\u00ad/g, '-')
      .replace(/^\s*\[Shared source context restored for standalone review\]\s*/i, '');
    if (!/[\r\n]|<br/i.test(raw)) return raw;
    var lines = raw.replace(/\r\n?/g, '\n').replace(/<br\s*\/?>/gi, '\n').split('\n');
    var bare = lines.map(sxBare), out = lines[0].trim();
    /* A lower-case continuation elsewhere proves this text was page-wrapped. */
    function sure(i) {
      var a = bare[i], b = bare[i + 1];
      if (!a || !b || /[:;=|]$/.test(a) || SX_MARKER.test(b)) return false;
      if (/[|=]|\t/.test(a) && /[|=]|\t/.test(b)) return false;
      if (SX_INSTRUCTION.test(b) && /^[A-Z[]/.test(b)) return false;
      if (SX_OPEN_END.test(a) || /(?:^|\s)a$/.test(a) || /,$|\s\(\d\)$/.test(a) || /[a-z]-$/.test(a) && /^[a-z]/.test(b)) return true;
      /* After an instruction the last line is the item itself, never a wrap. */
      if (SX_INSTRUCTION.test(a) && (i + 1 >= last || a.length < 25 || !/^\S+\s+\S/.test(b))) return false;
      return /^[(\u03b1-\u03c9a-z]/.test(b) && /[A-Za-z0-9%)]$/.test(a);
    }
    var last = bare.length - 1; while (last > 0 && !bare[last]) last--;
    var wraps = 0, width = 0, instr = SX_INSTRUCTION.test(bare[0]);
    for (var i = 0; i + 1 < lines.length; i++) if (sure(i)) { wraps++; width = Math.max(width, bare[i].length); }
    for (i = 0; i + 1 < lines.length; i++) {
      var a = bare[i], b = bare[i + 1], join = sure(i);
      /* In wrapped prose, a full-width line also runs on into a capital or number. */
      if (!join && a && b && wraps && !SX_MARKER.test(b) && !instr && !SX_INSTRUCTION.test(b) &&
          !/[:;=|]$/.test(a) && a.length >= 20 && a.length >= width * 0.75 && /[A-Za-z0-9,.%)]$/.test(a) && /^[A-Z0-9(]/.test(b)) join = true;
      var next = lines[i + 1].trim();
      if (!join) { out += '\n' + next; instr = SX_INSTRUCTION.test(b); }
      else if (/[a-z]-$/.test(a) && /^[a-z]/.test(b)) out += next;
      else out += ' ' + next;
    }
    return out.replace(/\n{3,}/g, '\n\n').trim();
  }
  /* Some papers' choices were also transcribed inline ("... A. x B. y C. z").
     When that run matches the answer buttons word for word, drop the repeat
     (or, inside a case, give each option its own line). Display only. */
  function untangleOptions(value, choices, letters) {
    var text = String(value == null ? '' : value).replace(/\u00a0/g, ' ').replace(/\u00ad/g, '-');
    var T = '(?:\\*\\*|<\\/?u>)*';
    var bare = (letters || []).map(function (l) { return sxBare(String((choices || {})[l] || '').replace(/\u00a0/g, ' ').replace(/\u00ad/g, '-')); });
    if (bare.length < 3 || bare.some(function (c) { return !c; }) || bare.join('').length < 4) return text;
    var run = letters.map(function (l, i) {
      var words = bare[i].replace(/[.;,]+$/, '').split(' ').map(function (w) { return T + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + T; });
      return '(?:' + l + '\\s?[.)]|\\(' + l + '\\))\\s*' + words.join('\\s*') + '(?![A-Za-z0-9])';
    }).join('[\\s;,.]*');
    var end = new RegExp('\\s' + run + '[\\s.;_]*$', 'i'), mid = new RegExp('\\s(' + run + ')([\\s;.]*)(?=\\S)', 'i');
    var out = text.replace(end, ''), m = mid.exec(out);
    if (!sxBare(out)) return text;
    if (m) {
      var head = out.slice(0, m.index).trim(), tail = out.slice(m.index + m[0].length).trim();
      /* The printed bank has more options than the buttons: keep it whole. */
      if (new RegExp('^\\(?' + String.fromCharCode(letters[letters.length - 1].charCodeAt(0) + 1) + '[.)]\\s').test(sxBare(tail))) return text;
      var lead = sxBare(head).replace(/^(?:for\s+)?#?\s*\d+\s*[-–]\s*\d+\s*[.:]?\s*/i, '');
      if (/^(?:matching|match\b|quantitative|qc\b|variation|choose|steroid)/i.test(lead) || /\bmatching type\b/i.test(lead.slice(0, 40))) out = head + '\n' + tail;
      else out = head + '\n' + letters.map(function (l, i) { return l + '. ' + bare[i]; }).join('\n') + '\n' + tail;
    }
    return out;
  }
  // Keep question wording and semantic typography; omit authored answer cues.
  // Unknown/attributed HTML remains escaped just like the feedback renderer.
  /* A markdown table inside a stem ("| Drug | ED50 | TD50 |" over "| --- |")
     shows as a real table; the words around it keep the usual stem face. */
  function questionFace(value, answered) {
    var src = String(value == null ? '' : value).replace(/\r\n?/g, '\n').replace(/<br\s*\/?>/gi, '\n');
    if (src.indexOf('|') < 0 || !/\n\s*\|?\s*:?-{3,}/.test(src)) return questionFaceText(value, answered);
    var lines = src.split('\n'), out = [], buf = [], i = 0;
    function cells(line) { var t = line.trim(); return t.indexOf('|') < 0 ? [] : t.replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }); }
    function cols(at) {
      if (at + 1 >= lines.length) return 0;
      var h = cells(lines[at]), r = cells(lines[at + 1]);
      return h.length > 1 && r.length === h.length && r.every(function (c) { return /^:?-{3,}:?$/.test(c); }) ? h.length : 0;
    }
    function flush() { var t = buf.join('\n').replace(/^\n+|\n+$/g, ''); if (t.trim()) out.push(questionFaceText(t, answered)); buf = []; }
    function cell(c) { return questionFaceText(c, answered); }
    while (i < lines.length) {
      var w = cols(i);
      if (!w) { buf.push(lines[i++]); continue; }
      flush();
      var head = cells(lines[i]), rows = [];
      i += 2;
      while (i < lines.length && cells(lines[i]).length === w && !cols(i)) { rows.push('<tr>' + cells(lines[i]).map(function (c) { return '<td>' + cell(c) + '</td>'; }).join('') + '</tr>'); i++; }
      out.push('<div class="rTable sxStemTable" tabindex="0" role="region" aria-label="Question table"><table><thead><tr>' +
        head.map(function (c) { return '<th scope="col">' + cell(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>');
    }
    flush();
    return out.join('');
  }
  /* Underlines in a question are only kept after answering when they mark
     words the answer turns on: words that the correct choice, its own
     explanation or the main explanation use, or exam qualifiers such as
     EXCEPT and NOT. Other underlines read as plain text. */
  /* Underlines shown after answering: keep only the ones the answer turns on
     (words in the key or any choice explanation, drug names, findings,
     multi-word clue phrases, EXCEPT/NOT style qualifiers); drop the rest. */
  var UREL = null;
  var U_QUAL = /\b(?:except|not|least|most|best|first|initial|next|true|false|correct|incorrect|wrong|never|always|only|unlikely|likely|contraindicated|avoid|cannot|greater|less|equal)\b/i;
  var U_GEN = {};
  ('patient patients drug drugs medication medications agent agents effect effects adverse given give giving following appropriate diagnosed diagnosis present presents presented history year years old male female woman women child children treatment treat treated therapy used use using condition disease case clinical associated mechanism action actions type types which what most this that with from into have been known would could should also likely about after before because these those their there where when while other than then them they will such some more much very each both over under between during without within upon your does done being were found noted brought came started receiving receives undergoes reports').split(' ').forEach(function (w) { U_GEN[w] = 1; });
  var U_GR = { '\u03b1': 'alpha', '\u03b2': 'beta', '\u03b3': 'gamma', '\u03b4': 'delta', '\u03ba': 'kappa', '\u03bc': 'mu', '\u2081': '1', '\u2082': '2', '\u2083': '3', '\u2084': '4' };
  var U_DRUG = /(?:in|ine|ol|pril|sartan|mab|cept|azole|statin|pine|tide|one|ide|ate|pam|lam|vir|cycline|parin|xaban|gatran|platin|taxel|sone|trel|fen|amine|ium|il|ast|cin|oin|azine|apine|idone|afil|olone|terol|tropium|uride)$/i;
  var U_FIND = /(?:emia|aemia|osis|itis|ia|axis|ing|algia|pathy|uria|rrhea|rrhoea|spasm|idrosis|cardia|tension|plegia|oma|ectomy|ism|ure|ness)$/i;
  function uNorm(t) { return String(t || '').replace(/[\u03b1\u03b2\u03b3\u03b4\u03ba\u03bc\u2081\u2082\u2083\u2084]/g, function (c) { return U_GR[c]; }).replace(/<[^>]+>|\*\*|\\\(|\\\)/g, ' '); }
  function uKey(w) { w = String(w).toLowerCase().replace(/[^a-z0-9]/g, ''); if (w.length < 4 && !/[a-z]\d|\d[a-z]/.test(w)) return ''; if (U_GEN[w] || /^\d+$/.test(w)) return ''; w = w.replace(/ies$/, 'y').replace(/(?:ing|ed|es|s)$/, ''); return w.length < 3 ? '' : w.slice(0, 6); }
  function uKeys(t) { var o = {}; uNorm(t).split(/[^A-Za-z0-9]+/).forEach(function (w) { var k = uKey(w); if (k) o[k] = 1; }); return o; }
  function uWordHit(t, re) { return t.trim().split(/\s+/).some(function (x) { x = x.replace(/[^A-Za-z]/g, ''); return x.length >= 6 && re.test(x); }); }
  var U_CLASS = /^(?:anti[a-z-]*|[a-z-]*(?:agonists?|antagonists?|blockers?|inhibitors?|receptors?|adrenoceptors?|drugs?|agents?|kinetics?|infusion|nsaids?|anesthetics?|anaesthetics?|analgesics?|antibiotics?|diuretics?|steroids?|hormones?|peptides?|vasoactive|parasympathetic|sympathetic|mediates?|mediators?|pathway|eicosanoids?))$/i;
  var UKEYW = {}, UKREL = {}, UCHO = {}, UASKW = {};
  function uRelSet(q) {
    try {
      var r = q && q.raw; if (!r) { UREL = null; return; }
      var cr = r.choiceRationales || {}, ch = r.choices || {};
      var parts = [q.key, r.rationale, r.explanation, r.educationalObjective, r.correctAnswerText, r.correctAnswer];
      String(q.key || '').split('').forEach(function (l) { parts.push(ch[l]); });
      Object.keys(cr).forEach(function (l) { parts.push(cr[l]); });
      UKEYW = uKeys(String(q.key || '').split('').map(function (l) { return ch[l]; }).join(' ') + ' ' + (r.correctAnswerText || ''));
      UREL = uKeys(parts.join(' '));
      /* the key's own explanation, and every choice's words (never underlined as the clue) */
      UKREL = uKeys([r.rationale, r.explanation, r.educationalObjective].concat(String(q.key || '').split('').map(function (l) { return cr[l]; })).join(' '));
      UCHO = uKeys(Object.keys(ch).map(function (l) { return ch[l]; }).join(' '));
      if (Object.keys(UREL).length < 3) UREL = null;
    } catch (e) { UREL = null; }
  }
  /* Dec 30 (Peaches): "Colon adenocarcinoma should be the one underlined, it's the
     key word, not activated oncogene". An underline right after "which" or
     "what" marks the kind of answer asked for, not the clue; the clue is the
     disease, organ, finding or drug in the stem that the answer turns on. */
  var U_ASK = /\b(?:which|what)(?:\s+(?:of\s+the\s+following|type\s+of|kind\s+of|class\s+of|form\s+of|is|are|was|were|the|an?|most(?:\s+likely)?|best))*\s*(?:\*\*)?$/i;
  var U_CFIND = /(?:emia|aemia|osis|iasis|itis|ia|axis|algia|pathy|uria|rrhea|rrhoea|spasm|cardia|tension|plegia|oma|ectomy|ism|itis)$/i;
  function uClue(value) {
    var src = String(value), skip = [], re = /(\*\*)?<u>[\s\S]*?<\/u>(\*\*)?|\*\*[\s\S]*?\*\*|<[^>]+>|\\\([\s\S]*?\\\)/g, m;
    while ((m = re.exec(src))) skip.push([m.index, m.index + m[0].length]);
    var inSkip = function (i) { for (var k = 0; k < skip.length; k++) if (i >= skip[k][0] && i < skip[k][1]) return true; return false; };
    var words = [], wr = /[A-Za-z][A-Za-z0-9'\-]*/g;
    while ((m = wr.exec(src))) if (!inSkip(m.index)) words.push({ w: m[0], at: m.index, end: m.index + m[0].length });
    var best = null, run = [];
    var flush = function () {
      while (run.length && !run[0].hit && !run[0].med) run.shift();
      while (run.length && !run[run.length - 1].hit && !run[run.length - 1].med) run.pop();
      var h = 0, md = false; run.forEach(function (x) { if (x.med) md = true; h += x.hit ? (x.med ? 1.5 : 1) : (x.med ? 0.75 : 0); });
      /* one plain word ("cause") is not a clue */
      if (!md && (h < 2 || run.length < 2)) h = 0;
      if (h && run.length <= 4 && (!best || h > best.h || (h === best.h && run.length > best.r.length))) best = { h: h, r: run.slice() };
      run = [];
    };
    words.forEach(function (x, i) {
      var k = uKey(x.w), gap = i ? src.slice(words[i - 1].end, x.at) : ' ';
      if (run.length && !/^\s+$/.test(gap)) flush();
      if (!k || UCHO[k] || UASKW[k]) { flush(); return; }
      /* a finding the stem rules out ("neither dysuria") is not the clue */
      if (/\b(?:no|not|neither|nor|without|denies|denied|absent)\s+(?:\S+\s+)?$/i.test(src.slice(Math.max(0, x.at - 30), x.at))) { flush(); return; }
      x.hit = !!UKREL[k]; x.med = x.w.length >= 6 && (U_CFIND.test(x.w) || (x.hit && (U_DRUG.test(x.w) || /^[A-Z]/.test(x.w) && i > 0)));
      run.push(x);
    });
    flush();
    if (!best) return src;
    var a = best.r[0].at, z = best.r[best.r.length - 1].end;
    return src.slice(0, a) + '**<u>' + src.slice(a, z) + '</u>**' + src.slice(z);
  }
  function uFilter(value) {
    if (!UREL) return value;
    var asked = false, kept = false, had = false, orig = value; UASKW = {};
    value = String(value).replace(/(\*\*)?<u>([\s\S]*?)<\/u>(\*\*)?/g, function (m, a, inner, b, at, all) {
      had = true;
      if (!U_QUAL.test(inner) && U_ASK.test(all.slice(Math.max(0, at - 60), at).replace(/<[^>]+>/g, ''))) { asked = true; Object.keys(uKeys(inner)).forEach(function (k) { UASKW[k] = 1; }); return (a && !b ? a : '') + inner + (b && !a ? b : ''); }
      return m;
    });
    var out = String(value).replace(/(\*\*)?<u>([\s\S]*?)<\/u>(\*\*)?/g, function (m, a, inner, b) {
      var r = uKeep(m, a, inner, b); if (r === m) kept = true; return r;
    });
    /* nothing left underlined: find the clue instead of showing a bare stem */
    if (!had || kept) return out;
    var c = uClue(out);
    return c !== out ? c : orig;
  }
  function uKeep(m, a, inner, b) {
    {
      var txt = inner.replace(/<[^>]+>|\*\*/g, ''), ks = Object.keys(uKeys(txt));
      if (/^[A-Z][A-Z0-9]{1,5}s?$/.test(txt.trim()) || /\b[A-Z]{2,5}\b/.test(txt) || /\d/.test(txt)) return m;
      if (ks.length === 1 && U_CLASS.test(txt.trim()) && !UKEYW[ks[0]]) return (a && !b ? a : '') + inner + (b && !a ? b : '');
      if (U_QUAL.test(txt) || ks.length >= 2 || (txt.trim().split(/\s+/).length <= 2 && uWordHit(txt, U_DRUG)) || uWordHit(txt, U_FIND) || ks.some(function (x) { return UREL[x]; })) return m;
      return (a && !b ? a : '') + inner + (b && !a ? b : '');
    }
  }
  function questionFaceText(value, answered) {
    value = reflow(value);
    if (answered) return rich(uFilter(value));
    return esc(value)
      .replace(/&lt;\/?(?:u|b|strong|mark)&gt;/gi, '')
      .replace(/&lt;(\/?)(i|em|sup|sub)&gt;/gi, '<$1$2>')
      .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
      .replace(/(^|[^*])\*\*([^*\s](?:(?!\*\*)[\s\S])*?)\*\*(?!\*)/g, '$1$2')
      .replace(/(^|[^\w_])__([^_\s](?:[^_\r\n]*?[^_\s])?)__(?![\w_])/g, '$1$2')
      .replace(/\r\n?|\n/g, '<br>');
  }
  /* Rationale-only blocks. Text still passes through the existing escaping
     and inline emphasis renderer; supplied HTML never becomes a table/list. */
  /* Generator disclaimers ("This is a fictional dose setup, not a clinical
     prescription.") are not study content. */
  function sxNoDisclaimer(v) {
    return String(v || '').replace(/(^|[.!?]\s+|\n)\s*(?:This|It) is (?:a|an) (?:fictional|hypothetical|made-up|invented)\b[^.\n]*?\bnot (?:a |an )?(?:clinical |real )?(?:prescription|dosing advice|medical advice)\b[^.\n]*\.?/gi, '$1')
      .replace(/(^|[.!?]\s+|\n)\s*The active question is [^.\n]*\bnot a clinical prescription\b[^.\n]*\.?/gi, '$1')
      .replace(/(^|[.!?]\s+|\n)\s*(?:The\s+)?(?:printed\s+|original\s+|official\s+)?(?:source|key|answer key)\s+(?:marks|keys)\s+(?:[A-E]|TRUE|FALSE|true|false|(?:the|this)\s+(?:statement|option)(?:\s+as)?\s+(?:TRUE|FALSE|true|false|correct))(?:\s*\([^)]*\))?(?:,\s*(?:which conflicts|but this is an archived)[^.\n]*)?\.(?=\s|$)/gi, '$1')
      .replace(/(^|[.!?]\s+|\n)(\s*)(?:The\s+)?source\s+keys\s+(?=\S)(?!(?:[A-E]|TRUE|FALSE)\b)(\**(?:<u>)?)(\w)/gi, function (m, a, b, mk, c) { return a + b + mk + c.toUpperCase(); })
      .replace(/(^|[.!?]\s+|\n)\s*Source has no official[^.\n]*\./gi, '$1').replace(/^\s+/, '').replace(/[ \t]+$/gm, '');
  }
  function rationaleRich(value) {
    value = sxNoDisclaimer(value);
    var lines = String(value || '').replace(/\r\n?/g, '\n').replace(/<br\s*\/?>/gi, '\n').split('\n');
    var out = [], i = 0;
    function cells(line) {
      var t = line.trim();
      if (t.indexOf('|') < 0) return [];
      return t.replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (s) { return s.trim(); });
    }
    function tableCols(at) {
      if (at + 1 >= lines.length) return 0;
      var head = cells(lines[at]), rule = cells(lines[at + 1]);
      return head.length > 1 && rule.length === head.length && rule.every(function (s) { return /^:?-{3,}:?$/.test(s); }) ? head.length : 0;
    }
    function bullet(s) { return /^\s*([-*+•◦▪‣]|\d+[.)])\s+(.+)$/.exec(s); }
    function ordered(m) { return /^\d/.test(m[1]); }
    while (i < lines.length) {
      if (!lines[i].trim()) { i++; continue; }
      var width = tableCols(i);
      if (width) {
        var head = cells(lines[i]), rows = [];
        i += 2;
        while (i < lines.length) {
          var row = cells(lines[i]);
          if (row.length !== width || tableCols(i)) break;
          rows.push('<tr>' + row.map(function (s) { return '<td>' + rich(s) + '</td>'; }).join('') + '</tr>');
          i++;
        }
        out.push('<div class="rTable" tabindex="0" role="region" aria-label="Rationale table"><table><thead><tr>' +
          head.map(function (s) { return '<th scope="col">' + rich(s) + '</th>'; }).join('') +
          '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>');
        continue;
      }
      var mark = bullet(lines[i]);
      if (mark) {
        var isOrdered = ordered(mark), tag = isOrdered ? 'ol' : 'ul', li = [], start = isOrdered ? parseInt(mark[1], 10) : 1;
        while (i < lines.length && (mark = bullet(lines[i])) && ordered(mark) === isOrdered) {
          var item = [mark[2]];
          i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !bullet(lines[i]) && !tableCols(i)) item.push(lines[i++].trim());
          li.push('<li>' + rich(item.join('\n')) + '</li>');
        }
        out.push('<' + tag + (isOrdered && start !== 1 ? ' start="' + start + '"' : '') + '>' + li.join('') + '</' + tag + '>');
        continue;
      }
      var para = [lines[i++]];
      while (i < lines.length && lines[i].trim() && !bullet(lines[i]) && !tableCols(i)) para.push(lines[i++]);
      out.push('<p>' + rich(para.join('\n')) + '</p>');
    }
    return out.join('');
  }
  function plain(s) { return String(s || '').replace(/<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?\/?>/gi, '').replace(/\*\*/g, ''); }
  /* True/False can carry the same source explanation in two fields. Flatten
     harmless formatting for comparison only; render the original untouched. */
  function tfRationaleKey(value) {
    return String(value || '').normalize('NFC')
      .replace(/<br\s*\/?>|<\/?(?:p|div)>/gi, ' ')
      .replace(/<\/?(?:u|b|i|em|strong)>|\*\*|__/gi, '')
      .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function tfCoveredByMain(choice, main) {
    var c = tfRationaleKey(choice), m = tfRationaleKey(main);
    if (!c || !m) return false;
    if (c === m) return true;
    if (!/[.!?][”’"')\]]*$/.test(c) || m.slice(0, c.length + 1) !== c + ' ') return false;
    return /^Earlier source\s*\/\s*reviewer context\s*:/i.test(m.slice(c.length + 1));
  }
  function tfRationalePlaceholder(value) {
    return /^(?:see (?:the )?(?:explanation|rationale) (?:under|for) (?:the )?correct answer|see (?:the )?(?:full )?(?:explanation|rationale)(?: below)?)[.!]?$/i.test(tfRationaleKey(value));
  }
  function isGenuineTF(q) {
    return !q.open && q.ty === 'True or False' && q.letters.length === 2 &&
      q.letters.map(function (l) { return plain(q.raw.choices[l]).trim().toLowerCase().replace(/[.]$/, ''); })
        .sort().join('|') === 'false|true';
  }

  function sxSimpleNativeTF(q) {
    if(!q || !q.raw || !q.letters || !isGenuineTF(q) || q.letters.indexOf(q.key)<0)return false;
    var t=String(q.raw.questionType||'').trim().toUpperCase(),
        f=String(q.raw.responseFormat||'').trim().toUpperCase();
    if(!(t==='TRUE_FALSE'||f==='TRUE_FALSE')||(t&&t!=='TRUE_FALSE')||(f&&f!=='TRUE_FALSE'))return false;
    return q.letters.map(function(l){return String(q.raw.choices[l]||'').trim().toLowerCase();}).sort().join('|')==='false|true';
  }
  /* ---------- true or false: two plain buttons, no repeated directions ----------
     Any two-choice True/False item ("True"/"False", "Statement is correct
     (TRUE)"/"... wrong (FALSE)") answers with a True and a False button, and
     the stem drops the printed directions ("TRUE OR FALSE:", "Shade A if the
     statement is TRUE and B if FALSE", "(A = True; B = False)"). Display only. */
  function sxTFSide(v) {
    var t = plain(v).trim().toLowerCase().replace(/[.]$/, '');
    var yes = /\btrue\b|\bcorrect\b|^t$/.test(t), no = /\bfalse\b|\bincorrect\b|\bwrong\b|^f$/.test(t);
    return yes && !no ? 'T' : no && !(/\btrue\b/.test(t)) ? 'F' : '';
  }
  function sxTFLook(q) {
    if (!q || !q.raw || q.open || q.ty !== 'True or False' || !q.letters || q.letters.length !== 2 || q.letters.indexOf(q.key) < 0) return null;
    var a = sxTFSide(q.raw.choices[q.letters[0]]), b = sxTFSide(q.raw.choices[q.letters[1]]);
    if (!a || !b || a === b) return null;
    var m = {}; m[q.letters[0]] = a === 'T' ? 'True' : 'False'; m[q.letters[1]] = b === 'T' ? 'True' : 'False';
    return m;
  }
  /* One plain explanation for a true/false item: no "printed source key"
     notes, no "FALSE CLAIM: ..." restatement of the stem. */
  function sxTFWhy(t) {
    var s = String(t == null ? '' : t);
    var DROP = /^(?:(?:exact\s+)?false\s+claim|exact\s+incorrect\s+(?:clause|claim)|source\s+q[ca]|earlier\s+source\/reviewer\s+context|source(?:\s+https?\S*)?|original\s+reviewer\s+answer|historical\s+exam\s+answer|evidence(?:\s+https?\S*)?|verified\s+references|correct\s+per\s+the\s+printed\s+key|not\s+the\s+key|source-verified\s+original\s+exam\s+key\s+[a-e])$/i;
    var WHY = /^(?:why\s+(?:it\s+is\s+)?(?:false|true|incorrect|correct)|why\s+false\s+is\s+incorrect|why)$/i;
    var FIX = /^(?:correct(?:ed)?\s+true\s+statement|correct(?:ed)?\s+statement|clinically\s+correct\s+statement|the\s+corrected\s+statement\s+is)$/i;
    var LAB = /((?:EXACT\s+)?FALSE\s+CLAIM|Exact\s+incorrect\s+(?:clause|claim)|SOURCE\s+Q[CA]|Earlier\s+source\/reviewer\s+context|Source(?:\s+https?:\/\/\S+)?|Original\s+reviewer\s+answer|Historical\s+exam\s+answer|Evidence(?:\s+https?:\/\/\S+)?|Verified\s+references|Correct\s+per\s+the\s+printed\s+key|Not\s+the\s+key|SOURCE-VERIFIED\s+ORIGINAL\s+EXAM\s+KEY\s+[A-E]|WHY\s+(?:IT\s+IS\s+)?(?:FALSE|TRUE|INCORRECT|CORRECT)|Why\s+FALSE\s+is\s+incorrect|CORRECT(?:ED)?\s+TRUE\s+STATEMENT|Correct(?:ed)?\s+statement|CLINICALLY\s+CORRECT\s+STATEMENT|The\s+corrected\s+statement\s+is)\s*:/gi;
    var parts = s.split(LAB);
    if (parts.length > 1) {
      var out = [parts[0]];
      for (var i = 1; i < parts.length; i += 2) {
        var lab = parts[i].trim(), body = (parts[i + 1] || '').trim();
        if (DROP.test(lab)) continue;
        if (FIX.test(lab)) { if (body) out.push('\n\n**Correct statement:** ' + body); continue; }
        if (WHY.test(lab)) { out.push(' ' + body); continue; }
        out.push(' ' + body);
      }
      s = out.join('');
    }
    s = s.replace(/\b(?:TRUE|FALSE)\s*\(\s*[AB]\s*\)\s*(?:current|recorded|printed|study|answer)?[\w ]{0,20}?\bkey\b\.?\s*/gi, '')
      .replace(/(?:^|\s)(?:Historical\s+)?printed\s+source\s+(?:key|answer)\s*:?\s*[A-E]?\b\.?/gi, ' ')
      .replace(/\bSee the explanation under the correct answer\.?/gi, '')
      .replace(/(?:^|\s)Incorrect\s+claim\s*:\s*[“"][^”"]*[”"]\.?/gi, ' ')
      .replace(/(?:^|\s)Source-image\s+confirmed\s*:\s*/gi, ' ')
      .replace(/^\s*(?:Correct|Incorrect|True|False)\s*[:.—–-]\s*/i, '')
      .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    return s;
  }
  function sxTFClean(stem, on) {
    var s = String(stem == null ? '' : stem);
    if (!on) return s;
    var t = s.replace(/^\s*(?:\*\*)?\s*(?:true\s*(?:or|\/)\s*false|t\s*\/\s*f)\s*(?:\*\*)?\s*(?:\((?:[^()]|\([^()]*\))*\))?\s*(?:[:.,—–-]+\s*|\r?\n\s*)/i, '')
      .replace(/\s*\(\s*A\s*=\s*True\s*[;,]\s*B\s*=\s*False\s*\)/ig, '')
      .replace(/(,?)\s*\b(?:shade|write|mark|encircle|put)\s+(?:the\s+)?(?:letter\s+)?["']?A["']?\s+(?:if|for|before)\b[^.:\n]*?\bB\b[^.:\n]*?\b(?:false|incorrect|wrong)\b[^.:\n]*?(?:[.:]|(?=\n)|$)/i, function (all, comma) { return comma ? ':' : ''; })
      .replace(/\s+([.:])/g, '$1').replace(/^[\s:.,—–-]+/, '');
    if (!sxBare(t)) return s;
    return t.replace(/^((?:\*\*|<\/?u>|\s)*)([a-z])/, function (all, pre, c) { return pre + c.toUpperCase(); });
  }
  function sxSimpleTFStem(stem, simple) {
    var original=String(stem==null?'':stem);
    if(!simple)return original;
    var m=/^[ \t]*Write[ \t]+TRUE[ \t]+or[ \t]+FALSE[ \t]*:[ \t]*(?:\r?\n[ \t]*)?/i.exec(original);
    if(!m || !/\p{L}|\p{N}/u.test(original.slice(m[0].length)))return original;
    // A more specific drafting/correction direction must remain printed as-is.
    if(/^(?:if\s+(?:it\s+is\s+)?false\b|correct\s|justify\s|give\s+(?:a|the)\s+reason\b|explain\s)/i.test(original.slice(m[0].length)))return original;
    return original.slice(m[0].length);
  }
  /* ---------- question model ---------- */
  var TYPE_ORDER = ['Multiple Choice', 'True or False', 'Identification', 'Matching', 'Classification', 'Multiple Response'];
  function typeOf(q) {
    var t = String(q.questionType || '').toUpperCase(), f = String(q.responseFormat || '').toUpperCase();
    if (/TRUE_FALSE/.test(t) || f === 'TRUE_FALSE') return 'True or False';
    if (/MATCH/.test(t) || f === 'MATCHING') return 'Matching';
    if (/CLASSIF/.test(t)) return 'Classification';
    if (/MULTI_SELECT/.test(t) || f === 'MULTIPLE_RESPONSE') return 'Multiple Response';
    if (/IDENTIF/.test(t) || f === 'IDENTIFICATION') return 'Identification';
    return 'Multiple Choice';
  }
  var SRC = {
    SAMPLEX: 'Original samplex',
    ORIGINAL_SAMPLEX: 'Original samplex',
    MODIFIED_SAMPLEX: 'Modified samplex',
    AUTHENTIC_EXAM_SOURCE_ARCHIVE: 'Authentic exam archive',
    AUTHENTIC_SAMPLEX_ARCHIVE__HANDMARKED_KEY: 'Authentic exam archive',
    AUTHENTIC_SAMPLEX_ARCHIVE__COMPILED_KEY: 'Authentic exam archive'
  };
  /* The hub is a samplex browser, so it carries only questions that came off a
     real past paper - original or modified samplex - and never the generated
     banks (trans-derived, book-derived, SBR, HOTS, previous test banks). Those
     still serve in the lessons; they simply are not samplex. Categories are
     listed explicitly rather than pattern-matched, because names such as
     SAMPLEX_BASED_RATIO_REVIEWER read as samplex but are generated. */
  var SAMPLEX_CAT = {
    SAMPLEX: 1, ORIGINAL_SAMPLEX: 1, MODIFIED_SAMPLEX: 1,
    AUTHENTIC_EXAM_SOURCE_ARCHIVE: 1,
    AUTHENTIC_SAMPLEX_ARCHIVE__HANDMARKED_KEY: 1,
    AUTHENTIC_SAMPLEX_ARCHIVE__COMPILED_KEY: 1
  };
  var GENERATED_CAT = {
    TRANS_GENERATED: 1, BOOK_GENERATED: 1, SBR: 1, HOTS: 1,
    PREVIOUS_GENERATED_TEST_BANK: 1, SAMPLEX_BASED_RATIO_REVIEWER: 1,
    POST_LEC_QUIZ: 1, RECALL_NOTES: 1, SOURCE_EXTRACTION_ARTIFACT: 1
  };
  var GENERATED_TABLE = { GENERATED_QUESTIONS: 1, ROLI_MINIWORLD_SOURCE: 1 };
  /* True when a row came off a real past paper. Rows whose category is blank or
     unrecognized fall back to the table they were read from, and an unknown
     table is kept rather than dropped, so authentic items are never hidden by
     a label this list has not seen yet. */
  function isSamplex(q) {
    var cat = String(q && q.questionBankCategory || '').trim().toUpperCase();
    if (SAMPLEX_CAT[cat]) return true;
    if (GENERATED_CAT[cat] || cat === 'GENERATED_PRACTICE') return false;
    /* Dec 25: written practice and textbook question-bank items are not samplex, even when their
       category is blank; the table name is matched with spaces too ("Generated Questions"). */
    var org = String(q && q.origin || '').trim().toUpperCase();
    if (org === 'GENERATED' || org === 'BOOK_QBANK' || org === 'TRANS_GENERATED') return false;
    var tbl = String(q && q.sourceTable || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
    if (GENERATED_TABLE[tbl] && !/^ORIGINAL|^MODIFIED/.test(org)) return false;
    if (String(q && q.sbrFlag) === 'true' || q && q.sbrFlag === true) return false;
    return true;
  }
  var CASE_RE = /\b(case|pertains? to|refer to the following|for (items|nos?\.?|numbers|questions)\s*\d|questions?\s*\d+\s*(-|–|to)\s*\d+|nos?\.\s*\d+\s*(-|–|to)\s*\d+)/i;
  /* Batch years only. Anything that is not a single plausible batch year
     (the academic-year ranges, page numbers and exam dates that some older
     rows still carry) is shown as "Batch unknown" rather than as a year. */
  /* The newest real cohort is Batch 2029. A wider window let stray years in
     source pages and IDs (for example "P2030") surface as invented cohorts,
     so anything past the newest batch now falls through to "Batch unknown". */
  var BATCH_MIN = 2005, BATCH_MAX = 2029;
  function batchFrom(text) {
    var s = String(text == null ? '' : text);
    var only = s.match(/^\s*B?\s*((?:19|20)\d{2})\s*$/);
    var m = only || s.match(/\bB\s?((?:19|20)\d{2})\b/) || s.match(/\bBatch\s*((?:19|20)\d{2})\b/i);
    if (!m) return 0;
    var n = +m[1];
    return n >= BATCH_MIN && n <= BATCH_MAX ? n : 0;
  }
  function yearOf(q) {
    var n = batchFrom(q.batchYear) || batchFrom(q.samplexBatch) || batchFrom(q.sourceYearBatch);
    if (n) return 'Batch ' + n;
    /* A source that only gives a span of batches (for example 2014-2017) shows that span, not a single guessed year. */
    var rg = String(q.batchYear == null ? '' : q.batchYear).match(/^\s*((?:19|20)\d{2})\s*[-\u2013]\s*((?:19|20)\d{2})\s*$/);
    if (rg && +rg[1] >= BATCH_MIN && +rg[2] <= BATCH_MAX && +rg[1] < +rg[2]) return 'Batch ' + rg[1] + '\u2013' + rg[2];
    return 'Batch unknown';
  }
  function yearRank(y) { var m = String(y).match(/\d{4}/); return m ? +m[0] : -1; }
  /* A question belongs to the shift of its lesson, as set in the subject's
     lesson catalog, not the shift of the exam it was taken from: finals and
     compiled exams re-ask earlier lessons, and tagging those by the exam put
     1st-shifting lessons under 2nd shifting. The exam's shift is only the
     fallback for a question no catalog lesson claims. */
  function ordShift(n) { n = parseInt(n, 10); return n === 1 ? '1st shifting' : n === 2 ? '2nd shifting' : n === 3 ? '3rd shifting' : n > 3 ? n + 'th shifting' : ''; }
  function shiftOf(q, subj) {
    subj = subj || SUBJ;
    var id = lessonIdOf(q, subj), shifts = LESSH[subj] || {};
    var byLesson = id && shifts[id] ? ordShift(shifts[id]) : '';
    return byLesson || ordShift(q.shifting) || 'Other';
  }

  /* Assessment labels arrive in hundreds of spellings of the same few exams
     ("First Shifting Examination", "1st Shifting Exam", "SHIFTING EXAM 1",
     "2015 First Shifting Examination Set B Original 120 Q"). The filter row
     shows one chip per distinct label, so the raw strings make a wall of
     buttons. examLabel folds them to the handful of real exams; the original
     string stays on the question and still shows on the card. */
  var ORD_N = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11 };
  var SH_N = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };
  function examLabel(text) {
    var s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var low = s.toLowerCase().replace(/_/g, ' '), m;
    if (/practical|\bpracs?\b/.test(low)) {
      m = low.match(/practical exam\w*\s*(\d)|pracs?\s*(\d)/);
      return 'Practical Exam' + (m ? ' ' + (m[1] || m[2]) : '');
    }
    if (/remedial/.test(low)) return 'Remedial Exam';
    if (/\bfinals?\b/.test(low)) return 'Final Exam';
    m = low.match(/\bquiz\s*(\d+)/); if (m) return 'Quiz ' + m[1];
    if (/post[- ]?(lecture )?(quiz|test)/.test(low)) return 'Quiz';
    m = low.match(/cluster exam\w*\s*(\d+)/) || low.match(/\bce\s*[-_]?\s*(\d+)\b/);
    if (m && +m[1] >= 1 && +m[1] <= 11) return 'Cluster Exam ' + m[1];
    m = low.match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh)\s+cluster\b/);
    if (m) return 'Cluster Exam ' + ORD_N[m[1]];
    m = low.match(/\b(first|second|third|fourth|1st|2nd|3rd|4th)\b[^.]{0,30}?\bshift/);
    if (!m) m = low.match(/shift\w*\s*(?:exam\w*)?\s*([1-4])\b/);
    if (m) {
      var g = m[1], n = ORD_N[g] || { '1st': 1, '2nd': 2, '3rd': 3, '4th': 4, '1': 1, '2': 2, '3': 3, '4': 4 }[g];
      if (SH_N[n]) return SH_N[n] + ' Shifting Exam';
    }
    if (/shifting/.test(low)) return 'Shifting Exam';
    if (/reviewer|\bsbr\b/.test(low)) return 'Reviewer';
    if (/quarter|long exam/.test(low)) return 'Long Examination';
    if (/\bcpc\b/.test(low)) return 'CPC';
    if (/historical|archiv|unknown|unidentified|unverified|uncertain|original exam|original scan|source exam|comprehensive|recall|fragment|excerpt|department of pathology/.test(low)) return 'Historical / unverified';
    return s.length > 42 ? s.slice(0, 40).trim() + '…' : s;
  }

  /* A concept fingerprint for spotting the same question asked again in a
     later batch. Stopwords, numbers and patient particulars are dropped, so
     "a 29-year-old female with asthma" and "a 31-year-old woman with asthma"
     collapse to the same signature. */
  var STOP = {};
  'a an the of to in on for with without and or is are was were be been being this that these those which what who whom whose how why when where from by as at into than then there here it its his her their our your my he she they we you i not no none all any most least best worst following patient case year old years male female man woman boy girl given receives received taking took treated therapy drug agent used use uses using likely most least true false except correct incorrect answer question would should could may might can will shall does did do done has have had'.split(' ').forEach(function (w) { STOP[w] = 1; });
  function conceptKey(stem) {
    var words = String(stem || '').toLowerCase().replace(/[^a-z\s]+/g, ' ').split(/\s+/);
    var seen = {}, keep = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w.length < 4 || STOP[w] || seen[w]) continue;
      seen[w] = 1; keep.push(w);
    }
    if (keep.length < 4) return '';
    return keep.sort().slice(0, 10).join(' ');
  }

  /* ---------- repeats: one question asked again in another batch ----------
     Questions are matched on their stem words and their answer: the same or
     nearly the same stem (patient ages, punctuation and choice order may
     differ) with the same keyed answer. A match only counts as a repeat when
     the copies come from batches that cannot be the same year, so the two
     transcriptions of one paper are not counted twice. The work runs in short
     slices after the hub is on screen, so it never holds up the page. */
  var RX_STOP = {};
  ('a an the of to in on for with and or is are was were be been being this that these those which what ' +
   'who whom whose how why when where from by as at into than then there it its his her their he she they ' +
   'following true correct statement statements regarding about most likely all except not none best').split(' ')
    .forEach(function (w) { RX_STOP[w] = 1; });
  var RX_TRIVIAL = /^(?:t|f|true|false|yes|no|both|neither|all of the above|none of the above|all of these|none of these|[a-e]|[a-e] and [a-e]|[ivx]+(?: and [ivx]+)*)$/;
  function rxWords(s) {
    var t = String(s == null ? '' : s).replace(/<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?\/?>/gi, ' ').replace(/\*\*|__/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').toLowerCase();
    if (t.normalize) t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    t = t.replace(/^\s*(?:q(?:uestion)?\s*)?\(?\d{1,3}[.)\]:]\s+/, '');
    return t.match(/[a-z0-9]+/g) || [];
  }
  function rxNorm(s) { return rxWords(s).join(' '); }
  function rxSet(words) {
    var o = {}, n = 0;
    words.forEach(function (w) { if (w && !RX_STOP[w] && !o[w]) { o[w] = 1; n++; } });
    return { w: o, n: n };
  }
  function rxSim(a, b) {
    if (!a.n || !b.n) return 0;
    var small = a.n <= b.n ? a : b, big = small === a ? b : a, k = 0;
    for (var w in small.w) if (big.w[w]) k++;
    return k / (a.n + b.n - k);
  }
  /* A batch year as a range [first, last, label]; null when unknown.
     "≤2026" (an undated compilation made by that batch) is any year up to 2026. */
  function rxYears(v) {
    var s = String(v == null ? '' : v).trim(), m;
    if ((m = s.match(/^(?:batch\s*)?b?\s*((?:19|20)\d\d)$/i))) return [+m[1], +m[1], m[1]];
    if ((m = s.match(/^(?:≤|<=)\s*((?:19|20)\d\d)$/))) return [0, +m[1], '≤' + m[1]];
    if ((m = s.match(/^((?:19|20)\d\d)\s*[–-]\s*((?:19|20)\d\d)$/))) return [+m[1], +m[2], m[1] + '–' + m[2]];
    return null;
  }
  function rxItem(q) {
    var r = q.raw, ch = {}, cs = {}, nc = 0;
    (q.letters || []).forEach(function (l) {
      ch[l] = rxNorm(r.choices && r.choices[l]);
      if (ch[l] && !cs[ch[l]]) { cs[ch[l]] = 1; nc++; }
    });
    var ans = !q.open && q.key && ch[q.key] != null ? ch[q.key] : rxNorm(r.correctAnswerText || r.correctAnswer);
    var words = rxWords(r.stem);
    return { q: q, s: rxSet(words), full: words.join(' '), ans: ans, as: rxSet(ans.split(' ')),
      triv: !ans || RX_TRIVIAL.test(ans), cs: cs, nc: nc,
      y: rxYears(r.batchYear) || rxYears(r.samplexBatch) || rxYears(r.sourceYearBatch) };
  }
  function rxSame(a, b) {
    if (!a.ans !== !b.ans || (a.nc > 0) !== (b.nc > 0)) return false;
    /* the same answer reworded slightly ("Aspirin" / "Aspirin 325 mg") */
    if (a.ans !== b.ans && (a.triv || b.triv || rxSim(a.as, b.as) < 0.8)) return false;
    var sim = a.full === b.full ? 1 : rxSim(a.s, b.s), ov = -1;
    if (a.nc && b.nc) { var k = 0; for (var c in a.cs) if (b.cs[c]) k++; ov = k / Math.min(a.nc, b.nc); }
    /* Short or yes/no items say little in their stem, so they must match exactly. */
    if (Math.min(a.s.n, b.s.n) < 5) return a.full === b.full && (ov < 0 || ov >= 0.75);
    if (sim >= 0.9) return !a.triv || ov < 0 || ov >= 0.5;
    if (a.triv) return false;
    if (sim >= 0.8) return true;
    return sim >= 0.7 && ov >= 0.75;
  }

  /* Independent evidence is maintained separately from the fuzzy repeat engine.
     Exact original question IDs only: verified original exam years are not
     inferred from graduation batch, stem similarity, or generated questions. */
  function sxVerifiedRepeat(q, subj) {
    var map = typeof window !== 'undefined' && window.BMSOM_VERIFIED_REPEAT_EVIDENCE_V1;
    if (!q || q.gen || !map || !Object.prototype.hasOwnProperty.call(map, q.id)) return null;
    var entry = map[q.id];
    if (!entry || entry.subject !== subj || !Array.isArray(entry.examYears) || entry.examYears.length < 2 ||
        !entry.examYears.every(function (yr) { return /^(?:19|20)\d{2}$/.test(yr); })) return null;
    var years = entry.examYears.filter(function (yr, i, arr) { return arr.indexOf(yr) === i; }).sort();
    return years.length >= 2 ? years : null;
  }
  function sxRepeatTag(q, subj) {
    var years = sxVerifiedRepeat(q, subj);
    if (years) return '<span class="sxTag s-rep" title="Verified from separately dated original exams; years are exam years, not batch years">🔁 Verified repeat · ' + esc(years.join(' · ')) + '</span>';
    return q && q.rs ? '<span class="sxTag s-rep" title="Possible repeat from similar question text and batch metadata; not verified from original exams">🔁 Possible repeat · ' + esc(q.rs.yrs.join(' · ')) + '</span>' : '';
  }
  /* One badge for a question's years: a repeat lists every batch it was
     asked in on the card itself, in place of the single batch badge. */
  function sxYearTags(q, subj) {
    var v = sxVerifiedRepeat(q, subj);
    if (v) return '<span class="sxTag s-rep" title="Verified from separately dated original exams; years are exam years, not batch years">🔁 Repeat \u00d7' + v.length + ' · Exams ' + esc(v.join(' · ')) + '</span>';
    if (q && q.rs && q.rs.yrs && q.rs.yrs.length > 1) return '<span class="sxTag s-rep" title="Same question asked in ' + q.rs.n + ' batches (matched from question text and batch records)">🔁 Repeat \u00d7' + q.rs.n + ' · Batch ' + esc(q.rs.yrs.join(' · ')) + '</span>';
    if (q && q.gen) return '<span class="sxTag s-gen" title="' + (q.vof ? 'Variation of a samplex question' : 'Generated question patterned on samplex') + '">' + esc(q.yr) + '</span>';
    var by = sxBatchYrs(q);
    return '<span class="sxTag s-yr' + (by[2029] ? ' s-y29' : by[2028] ? ' s-y28' : '') + '">' + esc(q ? q.yr : '') + '</span>';
  }
  function sxRepeatGridLabel(q, subj) {
    var years = sxVerifiedRepeat(q, subj);
    return years ? ' · verified repeat, exam years ' + years.join(', ') : q && q.rs ? ' · possible repeat, batches ' + q.rs.yrs.join(', ') : '';
  }

  /* Batch years a question was asked in, counting every copy of it (the
     same question asked in other batches), single years only. */
  function sxBatchYrs(q) {
    var o = {};
    if (!q || q.gen) return o;
    (q.dm && q.dm.length ? q.dm : [q]).forEach(function (m) {
      var r = m.raw || {}, y = rxYears(r.batchYear) || rxYears(r.samplexBatch) || rxYears(r.sourceYearBatch);
      if (y && y[0] === y[1]) o[y[0]] = 1;
    });
    return o;
  }
  /* Lecture emphasis: points a lecturer stressed ("Do not forget" lists and
     emphasized points in the YL2 docs), mapped to the questions that test
     them. Published as samplex-emphasis/<SUBJECT>.json; loaded once. */
  var EMP_FILE_VER = '2', EMPF = {};
  function empLoad(subj) {
    var f = EMPF[subj];
    if (f) return f.map;
    f = EMPF[subj] = { map: null };
    var fin = function (d) {
      var m = {};
      if (d && d.lessons) Object.keys(d.lessons).forEach(function (les) {
        var L = d.lessons[les] || {};
        (L.points || []).forEach(function (p) {
          var pt = { id: p.id, text: p.text, label: L.label || les, lesson: les };
          (p.qids || []).concat(p.gen || []).forEach(function (id) { var a = m[id] || (m[id] = []); if (a.indexOf(pt) < 0) a.push(pt); });
        });
      });
      f.map = m;
      if (mounted && mounted.subj === subj && SUBJ === subj) all();
    };
    try {
      fetch('samplex-emphasis/' + encodeURIComponent(subj) + '.json?v=' + EMP_FILE_VER, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
    return null;
  }
  /* Trans picture for each question's full rationale, for subjects whose
     bank keeps trans pages under other picture types (Patho). Each pick was
     checked against the page text: only a trans page among the three best
     matches for the question (or a highlighted answer cutout) is used.
     Published as samplex-refs/<SUBJECT>.json; loaded once. */
  var TRP_FILE_VER = '1', TRPF = {}, TRP_SUBJ = { PATHO: 1 };
  function trpLoad(subj) {
    if (!TRP_SUBJ[subj]) return null;
    var f = TRPF[subj];
    if (f) return f.map;
    f = TRPF[subj] = { map: null };
    var fin = function (d) {
      f.map = d || {};
      if (mounted && mounted.subj === subj && SUBJ === subj) all();
    };
    try {
      fetch('samplex-refs/' + encodeURIComponent(subj) + '.json?v=' + TRP_FILE_VER, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
    return null;
  }
  function sxEmp(q, subj) {
    if (!q) return null;
    var m = empLoad(subj || SUBJ); if (!m) return null;
    var p = m[q.id] || null;
    if (!p && q.dm) q.dm.some(function (o) { return (p = m[o.id] || null); });
    return p;
  }
  function sxEmpTag(q, subj) {
    return '';
  }
  /* Dec 27, Pharma prescription writing: once a choice is picked, the full prescription shows on a
     prescription pad in the format of the Batch 2029 2nd Shifting Exam answer key (items 96 to 100):
     patient line, Rx with the drug and strength, Dispense, Sig, No refill, and the physician's
     signature line with license and PTR numbers. Written cases carry rxPad; older bank items that
     list a "Complete prescription" in their rationale are read from that list. */
  function sxRxParse(text) {
    var m = /\*\*Complete prescription[^*]*\*\*\s*\n([\s\S]*?)(?:\n\s*\n|$)/i.exec(String(text || ''));
    if (!m) return null;
    var p = {};
    m[1].split('\n').forEach(function (ln) {
      var t = ln.replace(/^\s*[-•*]\s*/, '').trim(), k;
      if ((k = /^Rx\s*[:.]?\s*(.+)$/i.exec(t))) p.rx = k[1];
      else if ((k = /^Dispense\s*[:.]?\s*(.+)$/i.exec(t))) p.disp = k[1];
      else if ((k = /^Sig\s*[:.]?\s*(.+)$/i.exec(t))) p.sig = k[1];
      else if (/refill/i.test(t)) p.refill = t;
    });
    return p.rx && p.sig ? p : null;
  }
  function sxRxPad(q, r) {
    if (SUBJ !== 'PHARMA') return '';
    var p = r.rxPad || sxRxParse(r.rationale);
    if (!p || !p.rx) return '';
    var ln = function (lb, v) { return '<div class="sxRxLn"><span class="sxRxLb">' + lb + '</span><span class="sxRxV">' + (v ? esc(String(v)) : '') + '</span></div>'; };
    return '<section class="sxRxPad" aria-label="Complete prescription"><div class="sxRxHd"><b>Physician\u2019s name, MD</b><span>Clinic address \u00b7 Contact number</span></div>' +
      '<div class="sxRxPt">' + ln('Name', '') + ln('Age', p.age || '') + ln('Sex', p.sex || '') + ln('Address', '') + ln('Date', '') + '</div>' +
      '<div class="sxRxBody"><span class="sxRxSym" aria-hidden="true">\u211e</span><div class="sxRxMain"><div class="sxRxDrug">' + esc(p.rx) + '</div>' +
      (p.disp ? '<div><b>Dispense:</b> ' + esc(p.disp) + '</div>' : '') + '<div><b>Sig:</b> ' + esc(p.sig) + '</div><div>' + esc(p.refill || 'No refill') + '</div>' +
      (p.note ? '<div class="sxRxNote">' + esc(p.note) + '</div>' : '') + '</div></div>' +
      '<div class="sxRxSign"><span class="sxRxLine"></span><b>Physician\u2019s name and signature, MD</b><span>License No. ________</span><span>PTR No. ________</span>' + (p.s2 ? '<span>S2 No. ________</span>' : '') + '</div></section>';
  }
  function sxEmpNote(q, subj) {
    var p = sxEmp(q, subj); if (!p) return '';
    return '<div class="sxEmpN" role="note"><strong>📌</strong> <small>' + esc(p[0].label) + '</small><ul>' +
      p.map(function (x) { return '<li>' + esc(x.text) + '</li>'; }).join('') + '</ul></div>';
  }
  function rxLabelN(n) { return n >= 4 ? '4+ batches' : n + ' batches'; }
  var RX = { key: '', ready: false, sets: [], job: 0 }, RXC = {};
  function rxReady() { return RX.ready && RX.subj === SUBJ; }
  function rxStart(subj, list) {
    var key = subj + '|' + list.length;
    if (list.length && list[0].rxk === key && list[list.length - 1].rxk === key && RXC[key]) { RXC[key].job = ++RX.job; RX = RXC[key]; sbStart(subj, list, key); return; }
    var job = ++RX.job;
    RX = { subj: subj, key: key, ready: false, sets: [], job: job };
    var items = [], df = {}, par = [], index = {}, seen = [], i = 0, phase = 0;
    function root(k) { while (par[k] !== k) { par[k] = par[par[k]]; k = par[k]; } return k; }
    function one() {
      if (phase === 0) {
        var it = rxItem(list[i]); items.push(it); par.push(i); seen.push(-1);
        for (var w in it.s.w) df[w] = (df[w] || 0) + 1;
        return;
      }
      /* Prefix filtering: with words ordered rarest first, two stems sharing
         at least 70% of their words (Jaccard) must share one of the first
         n - ceil(0.7 n) + 1 words of each, so only those are indexed. */
      var a = items[i], ws = Object.keys(a.s.w);
      if (!ws.length) return;
      ws.sort(function (x, y) { return df[x] - df[y] || (x < y ? -1 : 1); });
      var pre = ws.slice(0, ws.length - Math.ceil(0.7 * ws.length) + 1);
      for (var p = 0; p < pre.length; p++) {
        var post = index[pre[p]] || (index[pre[p]] = []);
        for (var k = 0; k < post.length; k++) {
          var j = post[k]; if (seen[j] === i) continue; seen[j] = i;
          var b = items[j];
          if (b.s.n < 0.7 * a.s.n || a.s.n < 0.7 * b.s.n) continue;
          if (a.ans !== b.ans && (a.triv || b.triv)) continue;
          if (root(i) !== root(j) && rxSame(a, b)) par[root(i)] = root(j);
        }
        post.push(i);
      }
    }
    function finish() {
      var groups = {};
      items.forEach(function (it, k) { var r = root(k); it.q.rs = null; it.q.rc = ''; it.q.dm = null; it.q.dg = 'g' + r; it.q.ry = it.y ? it.y[1] : -1; it.q.rxk = key; (groups[r] || (groups[r] = [])).push(it); });
      var sets = [];
      Object.keys(groups).forEach(function (r) {
        var m = groups[r]; if (m.length < 2) return;
        /* Every copy of one question, repeat or same-paper duplicate, shares one record. */
        var dm = m.map(function (it) { return it.q; }).sort(function (u, v) { return v.ry - u.ry || u.o - v.o; });
        dm.forEach(function (q) { q.dm = dm; });
        var known = m.filter(function (it) { return it.y; }), apart = false;
        for (var x = 0; x < known.length && !apart; x++)
          for (var y = x + 1; y < known.length; y++)
            if (known[x].y[1] < known[y].y[0] || known[y].y[1] < known[x].y[0]) { apart = true; break; }
        if (!apart) return;
        /* Single batch years first; a range ("2019–2026", "≤2026") is listed
           only when no single year inside it is already listed. */
        var labels = {};
        known.forEach(function (it) { if (it.y[0] === it.y[1]) labels[it.y[2]] = it.y; });
        known.forEach(function (it) {
          if (it.y[0] === it.y[1] || labels[it.y[2]]) return;
          for (var l in labels) if (labels[l][0] === labels[l][1] && labels[l][0] >= it.y[0] && labels[l][0] <= it.y[1]) return;
          labels[it.y[2]] = it.y;
        });
        var yrs = Object.keys(labels).sort(function (u, v) { return labels[u][1] - labels[v][1] || labels[u][0] - labels[v][0]; });
        var set = { id: 'rx' + sets.length, members: m.map(function (it) { return it.q; }), yrs: yrs, n: yrs.length,
          top: Math.max.apply(null, known.map(function (it) { return it.y[1]; })) };
        set.members.sort(function (u, v) { return v.ry - u.ry || u.o - v.o; });
        set.members.forEach(function (q) { q.rs = set; q.rc = rxLabelN(set.n); });
        sets.push(set);
      });
      var sortSets = function () { sets.sort(function (u, v) { return v.n - u.n || v.members.length - u.members.length || v.top - u.top; }); };
      if (REPF[subj] && REPF[subj].data !== undefined) rxCopies(subj, list, sets);
      else repLoad(subj, function () { if (RX.sets !== sets) return; rxCopies(subj, list, sets); sortSets(); if (mounted && mounted.subj === subj && SUBJ === subj && !asking && view.length) { computeView(); soft(); } });
      sortSets();
      RX.sets = sets; RX.ready = true; RXC[key] = RX;
      sbStart(subj, list, key);
      if (!mounted || mounted.subj !== subj || SUBJ !== subj) return;
      if (S.tab === 'rep' || S.tab === 'trend') all(); else if (!asking && view.length) { computeView(); soft(); }
    }
    repLoad(subj, function () {});
    (function slice() {
      if (RX.job !== job) return;
      var t0 = Date.now();
      while (Date.now() - t0 < 12) {
        if (i >= list.length) {
          if (phase === 0) { phase = 1; i = 0; continue; }
          finish(); return;
        }
        one(); i++;
      }
      setTimeout(slice, 0);
    })();
  }
  /* Retired copies of a question from another batch are not cards, but the
     samplex sheet lists them in samplex-repeats/<SUBJECT>.json so their batch
     years still count toward that question's repeats. */
  var REPF = {};
  function repLoad(subj, done) {
    var f = REPF[subj];
    if (f && f.data !== undefined) return done(f.data);
    if (f) { f.wait.push(done); return; }
    f = REPF[subj] = { wait: [done] };
    var fin = function (d) { f.data = d; f.wait.splice(0).forEach(function (cb) { cb(d); }); };
    try {
      fetch('samplex-repeats/' + encodeURIComponent(subj) + '.json?v=1', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
  }
  function rxCopies(subj, list, sets) {
    var f = REPF[subj], d = f && f.data;
    if (!d || !d.copies) return;
    var byId = {};
    list.forEach(function (q) { byId[q.id] = q; });
    Object.keys(d.copies).forEach(function (id) {
      var q = byId[id], cs = d.copies[id];
      if (!q || q.gen || !Array.isArray(cs) || !cs.length) return;
      var labels = {}, add = function (y) { if (y) labels[y[2]] = y; };
      var set = q.rs;
      if (set) set.yrs.forEach(function (l) { add(rxYears(l)); });
      else add(rxYears(q.raw.batchYear) || rxYears(q.raw.samplexBatch) || rxYears(q.raw.sourceYearBatch));
      cs.forEach(function (c) {
        add(rxYears(c && c.batchYear));
        /* A copy listed as retired but still published shows once, as part of the kept card. */
        var live = c && c.id && byId[c.id];
        if (live && live !== q && !live.gen) {
          var dm = q.dm || (q.dm = [q]);
          (live.dm || [live]).forEach(function (m) { if (dm.indexOf(m) < 0) dm.push(m); });
          dm.forEach(function (m) { m.dm = dm; m.dg = q.dg || q.id; });
          add(rxYears(live.raw.batchYear) || rxYears(live.raw.samplexBatch) || rxYears(live.raw.sourceYearBatch));
          if (set && set.members.indexOf(live) < 0) set.members.push(live);
        }
      });
      var yrs = Object.keys(labels).sort(function (u, v) { return labels[u][1] - labels[v][1] || labels[u][0] - labels[v][0]; });
      if (yrs.length < 2) return;
      if (!set) {
        set = { id: 'rx' + sets.length, members: (q.dm || [q]).slice(), yrs: yrs, n: yrs.length, top: -1 };
        sets.push(set);
      }
      set.yrs = yrs; set.n = yrs.length;
      set.top = Math.max.apply(null, yrs.map(function (l) { return labels[l][1]; }));
      set.members.forEach(function (m) { m.rs = set; m.rc = rxLabelN(set.n); });
    });
  }
  /* The copy shown for a repeat set: the newest batch among those in view. */
  function rxBetter(a, b) { return a.ry !== b.ry ? a.ry > b.ry : a.o < b.o; }
  /* ...but a copy the student already answered stays the one shown, so
     moving between tabs or filters never swaps an answered card for its twin. */
  function rxPick(a, b) {
    var ra = !!(S.ans[a.id] || (S.h[a.id] && S.h[a.id].n)), rb = !!(S.ans[b.id] || (S.h[b.id] && S.h[b.id].n));
    return ra !== rb ? ra : rxBetter(a, b);
  }
  /* SBR: repeats lead each concept, verified ones first, then those asked in
     the most batches. */
  function sbRep(q) { if (!q || q.gen) return 0; var v = sxVerifiedRepeat(q, SUBJ); return v ? 100 + v.length : q.rs ? q.rs.n : 0; }
  function rxStrip(q) {
    var set = q.rs; if (!set) return '';
    return '<details class="sxRepD"><summary>Where it was asked (' + set.members.length + ' versions)</summary><ul>' +
      set.members.map(function (m) {
        var y = m.ry >= 0 ? rxYears(m.raw.batchYear) || rxYears(m.raw.samplexBatch) || rxYears(m.raw.sourceYearBatch) : null;
        var bits = [y ? 'Batch ' + y[2] : 'Batch unknown', m.ex || 'Unlabeled assessment'];
        if (m.sf && m.sf !== 'Source not recorded') bits.push(m.sf.length > 40 ? m.sf.slice(0, 38) + '…' : m.sf);
        return '<li' + (m === q ? ' class="s-me"' : '') + '>' + esc(bits.join(' · ')) + (m === q ? ' (this card)' : '') + '</li>';
      }).join('') + '</ul></details>';
  }

  /* ---------- SBR mode: questions that test the same concept ----------
     Not repeats: different stems that test one idea (every question whose
     answer is patent ductus arteriosus, or that turns on red versus pale
     infarcts). Each question becomes a weighted word list (stem words and
     pairs, the keyed answer counted extra, rare words weighing more), and
     questions in the same lesson whose lists overlap enough (cosine 0.3 or
     more) join a cluster around the question with the most such neighbours,
     up to 12 a cluster, so a cluster never drifts from its centre. Copies of
     one question count once. Runs in short slices after the repeats. */
  var SB_STOP = {};
  ('patient patients year years old male female man woman boy girl child presents presented present brought consult consults due history ' +
   'seen cause causes caused diagnosis condition finding findings describe described expected associated usually commonly common type types case ' +
   'question questions answer also may can will would should could has have had did does do yes other more less very well under over after before during ' +
   'between among either each any some such given shows show showed found noted reveals revealed choose select option options incorrect following ' +
   'statement statements true correct except none best least most likely what which with this that from into than').split(' ')
    .forEach(function (w) { SB_STOP[w] = 1; });
  function sbWords(s) {
    var t = String(s == null ? '' : s).replace(/<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?\/?>/gi, ' ').replace(/\*\*|__/g, '').toLowerCase();
    if (t.normalize) t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    return (t.match(/[a-z][a-z0-9-]*[a-z0-9]/g) || []).filter(function (w) { return w.length > 2 && !SB_STOP[w] && !RX_STOP[w]; });
  }
  function sbAnswer(q) {
    var r = q.raw;
    return plain(!q.open && q.key && r.choices && r.choices[q.key] != null ? r.choices[q.key] : (r.correctAnswerText || r.correctAnswer || '')).replace(/\s+/g, ' ').trim();
  }
  var SB = { key: '', ready: false, clusters: [], job: 0 }, SBC = {};
  function sbReady() { return SB.ready && SB.subj === SUBJ; }
  /* SBR concepts are assigned question by question (read by hand, lesson by
     lesson) and published as samplex-concepts/<SUBJECT>.json. Lessons not
     done yet simply don't appear in SBR mode. */
  var SB_FILE_VER = '23', SBF = {};
  /* Generated practice questions, written to match each concept's samplex
     questions, live in samplex-generated/<SUBJECT>.json, apart from the
     question banks. They appear only in SBR mode, only when the student turns
     them on, and after that concept's samplex questions. */
  var GEN_FILE_VER = '33', GENF = {};
  function genLoad(subj, done) {
    var f = GENF[subj];
    if (f && f.data !== undefined) return done(f.data);
    if (f) { f.wait.push(done); return; }
    f = GENF[subj] = { wait: [done] };
    var fin = function (d) { prLoad(subj, function (p) { if (p && p.lessons) { d = d && d.lessons ? d : { lessons: {} }; Object.keys(p.lessons).forEach(function (l) { d.lessons[l] = p.lessons[l]; }); } f.data = d; f.wait.splice(0).forEach(function (cb) { cb(d); }); }); };
    try {
      fetch('samplex-generated/' + encodeURIComponent(subj) + '.json?v=' + GEN_FILE_VER, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
  }
  /* Dec 30: the Patho Pracs lesson (3rd shifting) lives in its own file,
     samplex-pracs/<SUBJECT>.json: its concepts and its questions. */
  var PR_FILE_VER = '7', PRF = {}, PR_SUBJ = { PATHO: 1 };
  function prLoad(subj, done) {
    if (!PR_SUBJ[subj]) return done(null);
    var f = PRF[subj];
    if (f && f.data !== undefined) return done(f.data);
    if (f) { f.wait.push(done); return; }
    f = PRF[subj] = { wait: [done] };
    var fin = function (d) { f.data = d; f.wait.splice(0).forEach(function (cb) { cb(d); }); };
    try {
      fetch('samplex-pracs/' + encodeURIComponent(subj) + '.json?v=' + PR_FILE_VER, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
  }
  function sbLoad(subj, done) {
    var f = SBF[subj];
    if (f && f.data !== undefined) return done(f.data);
    if (f) { f.wait.push(done); return; }
    f = SBF[subj] = { wait: [done] };
    var fin = function (d) { prLoad(subj, function (p) { if (p && p.concepts && d && d.lessons) { Object.keys(p.concepts).forEach(function (l) { d.lessons[l] = p.concepts[l]; }); d.short = d.short || {}; Object.keys(p.short || {}).forEach(function (l) { d.short[l] = p.short[l]; }); } f.data = d; f.wait.splice(0).forEach(function (cb) { cb(d); }); }); };
    try {
      fetch('samplex-concepts/' + encodeURIComponent(subj) + '.json?v=' + SB_FILE_VER, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
  }
  /* A subject with no written concept file yet (the Year 3 banks) still gets
     the lessons-and-concepts layout: each exam (Quiz 1, Long exam 2, Finals…)
     is a lesson, in exam order, and each lesson label from the bank is a
     concept, placed under the exam most of its questions came from. */
  function sbExamName(q) {
    var x = String(q.exRaw || q.ex || '').replace(/\s*[·|-]\s*(?:section|sec|set)\b.*$/i, '').replace(/\b(?:section|sec|set)\s*[a-d]\b/ig, '').replace(/\s{2,}/g, ' ').trim();
    x = x.replace(/^\d{4}\s+/, '').replace(/^[A-Za-z ]*?(?=\b(?:quiz|long|shift|final|prelim|midterm|remed)\w*)/i, '');
    return x ? x.charAt(0).toUpperCase() + x.slice(1) : 'Other questions';
  }
  function sbExamRank(n) {
    var m = /(\d+)/.exec(n), k = m ? +m[1] : 0, t = n.toLowerCase();
    if (/long|\ble\b/.test(t)) return 200 + k;
    if (/quiz/.test(t)) return 100 + k;
    if (/prelim/.test(t)) return 300 + k;
    if (/shift|\bse\b/.test(t)) return 400 + k;
    if (/midterm/.test(t)) return 500 + k;
    if (/final/.test(t)) return 600 + k;
    if (/remed/.test(t)) return 700 + k;
    return 900 + k;
  }
  function sbFallback(list) {
    var byTp = {}, order = [];
    list.forEach(function (q) {
      if (q.gen) return;
      var t = String(q.tp || '').trim() || 'Other questions';
      if (!byTp[t]) { byTp[t] = { ids: [], ex: {} }; order.push(t); }
      byTp[t].ids.push(q.id);
      var e = sbExamName(q); byTp[t].ex[e] = (byTp[t].ex[e] || 0) + 1;
    });
    var lessons = {};
    order.forEach(function (t) {
      var ex = byTp[t].ex, e = Object.keys(ex).sort(function (a, b) { return ex[b] - ex[a] || sbExamRank(a) - sbExamRank(b); })[0];
      (lessons[e] = lessons[e] || []).push({ n: t, ids: byTp[t].ids });
    });
    var out = {};
    Object.keys(lessons).sort(function (a, b) { return sbExamRank(a) - sbExamRank(b) || (a < b ? -1 : 1); }).forEach(function (e) { out[e] = lessons[e]; });
    return { lessons: out, short: {}, fb: true };
  }
  function sbStart(subj, list, key) {
    /* Reuse a finished grouping only for the very same question objects. The quick copy shown
       from this device and the fresh download can have the same count but are different objects,
       and only the objects that were grouped carry their concept. */
    if (SBC[key] && SBC[key].list === list) {
      SBC[key].job = ++SB.job; SB = SBC[key];
      if (SB.genDone) sbGeneratedSettled(subj, SB);
      return;
    }
    var job = ++SB.job;
    SB = { subj: subj, key: key, ready: false, clusters: [], job: job, none: false, gen: [], list: list };
    sbLoad(subj, function (data) {
      if (SB.job !== job) return;
      if (!data || !data.lessons || !Object.keys(data.lessons).length) data = sbFallback(list);
      var byId = {};
      /* Year 3 concept files list hashed ids, so no source ids are published. */
      var hashed = !!(data && data.hashed);
      list.forEach(function (q) { q.cl = null; byId[hashed ? qh(String(q.id)) : q.id] = q; });
      var clusters = [];
      Object.keys((data && data.lessons) || {}).forEach(function (lesson) {
        data.lessons[lesson].forEach(function (c) {
          var mem = [], seenG = {}, tps = {};
          (c.ids || []).forEach(function (id) { var q = byId[id]; if (!q || q.cl) return; mem.push(q); tps[q.tp] = (tps[q.tp] || 0) + 1; seenG[q.dg || q.id] = 1; });
          var n = Object.keys(seenG).length;
          var uncl = /^unclassified$/i.test(String(c.n || '').trim());
          if (n < 1 && !c.rx && !c.pr) return;
          var tp = Object.keys(tps).sort(function (u, v) { return tps[v] - tps[u]; })[0] || lesson;
          var cl = { tp: tp, label: String(c.n || ''), n: n, uncl: uncl, rx: !!c.rx, pr: !!c.pr, po: Number(c.po) || 0, fb: !!data.fb, lesson: lesson, short: String((data.short && data.short[lesson]) || lesson) };
          mem.forEach(function (q) { q.cl = cl; });
          /* every copy of a placed question (the same question asked in other
             batches) joins its concept too, so repeats are never left out */
          mem.forEach(function (q) { (q.dm || []).forEach(function (m) { if (!m.cl && !m.gen) m.cl = cl; }); });
          clusters.push(cl);
        });
      });
      /* Dec 27: "all questions for each topic should show and if its not under a concept it should be
         unclassified": every question the concepts file leaves out joins an "Unclassified" concept in its
         own lesson (the lesson named like its topic, or a lesson of its own when there is none). */
      var lessonKeys = Object.keys((data && data.lessons) || {}), lkey = {};
      lessonKeys.forEach(function (l) { lkey[String(l).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()] = l; });
      var unclOf = {};
      clusters.forEach(function (c) { if (c.uncl && !unclOf[c.lesson]) unclOf[c.lesson] = c; });
      list.forEach(function (q) {
        if (q.cl || q.gen) return;
        var t = String(q.tp || 'Other questions'), les = lkey[t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()] || t;
        var cl = unclOf[les];
        if (!cl) {
          cl = unclOf[les] = { tp: t, label: 'Unclassified', n: 0, uncl: true, fb: !!data.fb, lesson: les, short: String((data.short && data.short[les]) || les), extra: true };
          clusters.push(cl);
        }
        q.cl = cl; cl.n++;
      });
      /* Course order (the order lessons are listed in the concepts file),
         then the biggest concepts first within each lesson. */
      var LO = Object.keys((data && data.lessons) || {});
      var lo = function (c) { var k = LO.indexOf(c.lesson); return k < 0 ? 999 : k; };
      clusters.sort(function (u, v) { return lo(u) - lo(v) || (u.lesson < v.lesson ? -1 : u.lesson > v.lesson ? 1 : 0) || (u.uncl ? 2 : u.rx ? 1 : 0) - (v.uncl ? 2 : v.rx ? 1 : 0) || (u.pr && v.pr ? u.po - v.po : 0) || v.n - u.n || (u.label < v.label ? -1 : 1); });
      clusters.forEach(function (c, k) { c.id = 'cl' + k; c.k = k; });
      SB.clusters = clusters; SB.ready = true; SB.none = !clusters.length; SBC[key] = SB;
      if (year3Subject(subj)) try {
        var nL = Object.keys(clusters.reduce(function (o, c) { o[c.lesson] = 1; return o; }, {})).length, hd = document.getElementById('sxSub'), tn = hd && hd.firstChild;
        if (tn && tn.nodeType === 3) tn.nodeValue = tn.nodeValue.replace(/[\d,]+ lessons/, nL + ' lessons');
      } catch (e) {}
      if (mounted && mounted.subj === subj && SUBJ === subj && S.tab === 'sbr') all();
      var mySB = SB;
      genLoad(subj, function (g) {
        mySB.genDone = true;
        if (!g || !g.lessons) { sbGeneratedSettled(subj, mySB); return; }
        var byName = {}; clusters.forEach(function (c) { byName[c.lesson + '\u0001' + c.label] = c; });
        var gen = [], n = 0;
        Object.keys(g.lessons).forEach(function (lesson) {
          var cs = g.lessons[lesson] || {};
          Object.keys(cs).forEach(function (name) {
            var c = byName[lesson + '\u0001' + name]; if (!c) return;
            (cs[name] || []).forEach(function (raw) {
              if (!raw || !raw.id || !raw.stem) return;
              raw.topic = raw.topic || lesson;
              var q = prep(raw, 1e6 + n++, subj);
              q.gen = true; q.cl = c; q.dg = q.id; q.ry = -1; q.rs = null; q.rc = '';
              q.yr = '✨ Generated'; q.ex = 'Patterned on samplex'; q.exRaw = ''; q.sf = 'Generated'; q.src = 'Generated';
              if (raw.fromIdent) { var oq = byId[raw.fromIdent]; q.idmc = true; q.yr = '🧩 From identification · ' + (oq && oq.yr && !/unknown/i.test(oq.yr) ? oq.yr : raw.fromIdentYear || (oq && oq.yr) || ''); q.ex = 'Made from an identification question'; }
              if (raw.prKind) { q.pr = raw.prKind; q.yr = raw.prKind === 'LAB' ? '\uD83D\uDD2C Lab pracs' : '\uD83D\uDD2C MIC pracs'; q.ex = 'Pracs practice'; q.sf = 'Pracs'; q.src = 'Pracs'; }
              gen.push(q);
            });
          });
        });
        mySB.gen = gen;
        sbGeneratedSettled(subj, mySB);
        try { vmBuild(subj, mySB, byId); } catch (e) { console.warn('[samplex hub] variations', e); }
      });
    });
  }
  /* Dec 30: USMLE mix. samplex-usmle/<SUBJECT>.json holds questions from the
     USMLE bank matched to this subject's concepts (same shape as the
     generated file). They load only when USMLE mix is on, and sit at the end
     of each concept unless Shuffle is on. */
  var UMIX_VER = '3', UMIXF = {}, UMIX_SUBJ = { PHARMA: 1, PATHO: 1, MCB: 1, PARA: 1, ANES: 1, SURG: 1, MED1: 1, 'CLIN EPI': 1, ETH: 1 };
  function umixLoad(subj, done) {
    var f = UMIXF[subj];
    if (f && f.data !== undefined) return done(f.data);
    if (f) { f.wait.push(done); return; }
    f = UMIXF[subj] = { wait: [done] };
    var fin = function (d) { f.data = d; f.wait.splice(0).forEach(function (cb) { cb(d); }); };
    try {
      fetch('samplex-usmle/' + encodeURIComponent(subj) + '.json?v=' + UMIX_VER, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
  }
  function umixBuild() {
    var sb = SB, subj = SUBJ;
    if (!S || !S.umix || !UMIX_SUBJ[subj] || !sb || sb.subj !== subj || !sb.ready || sb.usm || sb.usmBusy) return;
    sb.usmBusy = true;
    umixLoad(subj, function (g) {
      sb.usmBusy = false;
      var byName = {}; (sb.clusters || []).forEach(function (c) { byName[c.lesson + '\u0001' + c.label] = c; });
      var out = [], n = 0;
      Object.keys((g && g.lessons) || {}).forEach(function (lesson) {
        var cs = g.lessons[lesson] || {};
        Object.keys(cs).forEach(function (name) {
          var c = byName[lesson + '\u0001' + name]; if (!c) return;
          (cs[name] || []).forEach(function (raw) {
            if (!raw || !raw.id || !raw.stem) return;
            var q = prep(raw, 3e6 + n++, subj);
            q.usm = true; q.cl = c; q.dg = q.id; q.ry = -1; q.rs = null; q.rc = '';
            q.yr = '\uD83E\uDE7A USMLE'; q.ex = 'USMLE bank question on this concept'; q.exRaw = ''; q.sf = 'USMLE'; q.src = 'USMLE';
            out.push(q);
          });
        });
      });
      sb.usm = out;
      if (SB === sb && SUBJ === subj && mounted && S.tab === 'sbr') { hydrateHistory(); all(); }
      umixMore(sb, subj, byName, n);
    });
  }
  /* Jan 2 (Peaches): "usmle will include all questions from the 3 banks that
     are applicable". samplex-usmle/links-v1.json lists, per subject concept,
     the NBMSOM (NB) and Mock Recalls (MR) questions that fit it, by id only.
     The questions themselves come from the same feed the USMLE hub uses. */
  var UMX2 = null, FEEDS = {};
  function umixLinks(done) {
    if (UMX2) return UMX2.data !== undefined ? done(UMX2.data) : UMX2.wait.push(done);
    UMX2 = { wait: [done] };
    var fin = function (d) { UMX2.data = d; UMX2.wait.splice(0).forEach(function (cb) { cb(d); }); };
    try { fetch('samplex-usmle/links-v1.json?v=' + UMIX_VER, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); }); } catch (e) { fin(null); }
  }
  var umxId = function (x) { return String(x || '').replace(/^(NBMSOM-|MOCKREC-)/i, ''); };
  function feedLoad(k) {
    if (FEEDS[k]) return FEEDS[k];
    var method = k === 'NB' ? 'getNbmsomPublicBankPage' : 'getMockRecallsPublicBankPage', bank = k === 'NB' ? 'nbmsom-public-complete' : 'mock-recalls-public-complete';
    var call = window.__bmsomCallServer, map = {};
    var page = function (off, tries) {
      return call(method, [off, 400]).then(function (r) {
        if (!r || r.bank !== bank || !Array.isArray(r.items)) throw Error('feed');
        r.items.forEach(function (x) { if (x && x.id) { map[umxId(x.id)] = x; if (x.canonicalId) map[umxId(x.canonicalId)] = x; } });
        return r;
      }, function (e) { if (tries < 2) return page(off, tries + 1); throw e; });
    };
    var p = typeof call !== 'function' ? Promise.resolve(map) : page(0, 0).then(function (r) {
      var offs = []; for (var o = 400; o < (r.total || 0); o += 400) offs.push(o);
      var next = function () { var o = offs.shift(); return o === undefined ? null : page(o, 0).then(next); };
      return Promise.all([next(), next(), next()]).then(function () { return map; });
    });
    if (k === 'MR') p = Promise.all([p.catch(function () { return map; }), fetch('/usmle/data/mock-recalls-v1.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })]).then(function (a) {
      var m = a[0] || {}; ((a[1] && a[1].items) || []).forEach(function (x) { if (x && x.id && !m[x.id]) m[x.id] = x; }); return m;
    });
    FEEDS[k] = p.catch(function () { delete FEEDS[k]; return {}; });
    return FEEDS[k];
  }
  function umxRaw(e, x, subj, lesson) {
    var stem = x.stem, ch = x.choices, key = String(x.key || '').toUpperCase(), cor = e.x;
    if (cor && typeof cor === 'object') {
      if (typeof cor.stem === 'string' && cor.stem.trim()) stem = cor.stem;
      if (cor.choices && typeof cor.choices === 'object') { var c2 = cor.replaceChoices ? Object.assign({}, cor.choices) : Object.assign({}, ch, cor.choices); if (c2[key]) ch = c2; }
    }
    if (typeof stem !== 'string' || !stem.trim() || !ch || !ch[key]) return null;
    var choices = {}; Object.keys(ch).sort().forEach(function (L) { if (/^[A-K]$/.test(L) && typeof ch[L] === 'string' && ch[L].trim()) choices[L] = ch[L]; });
    if (!choices[key] || Object.keys(choices).length < 2) return null;
    var why = {}, pc = e.pc && e.pc.k === key && e.pc.pc;
    Object.keys(choices).forEach(function (L) { var t = x.perChoice && x.perChoice[L] || pc && pc[L] || ''; if (typeof t === 'string' && t.trim()) why[L] = t; });
    var rat = typeof x.rationale === 'string' && x.rationale.trim() ? x.rationale : (typeof x.explanation === 'string' ? x.explanation : '') || why[key] || '';
    return { id: (e.b === 'NB' ? 'USNB-' : 'USMR-') + e.i, subject: subj, topic: lesson, stem: stem, choices: choices, correctAnswer: key, correctAnswerText: choices[key],
      rationale: rat, choiceRationales: why, questionType: 'MULTIPLE_CHOICE', questionBankCategory: 'USMLE', assessmentLabel: e.b === 'NB' ? 'NBMSOM' : 'Mock Recalls',
      referenceImages: (e.f || []).map(function (f) { return { fileId: f, imageType: 'QUESTION_FIGURE' }; }) };
  }
  function umixMore(sb, subj, byName, n0) {
    umixLinks(function (d) {
      var g = d && d.subjects && d.subjects[subj]; if (!g || SB !== sb) return;
      var need = {}; Object.keys(g).forEach(function (L) { Object.keys(g[L]).forEach(function (c) { g[L][c].forEach(function (e) { need[e.b] = 1; }); }); });
      Promise.all(['NB', 'MR'].map(function (k) { return need[k] ? feedLoad(k) : Promise.resolve({}); })).then(function (maps) {
        if (SB !== sb || !sb.usm) return;
        var F = { NB: maps[0], MR: maps[1] }, add = [], n = n0 || 0, have = {};
        sb.usm.forEach(function (q) { have[q.id] = 1; });
        Object.keys(g).forEach(function (lesson) { Object.keys(g[lesson]).forEach(function (name) {
          var c = byName[lesson + '\u0001' + name]; if (!c) return;
          g[lesson][name].forEach(function (e) {
            var x = F[e.b] && F[e.b][e.i]; if (!x) return;
            var raw; try { raw = umxRaw(e, x, subj, lesson); } catch (er) { raw = null; }
            if (!raw || have[raw.id]) return; have[raw.id] = 1;
            var q = prep(raw, 3e6 + n++, subj);
            q.usm = true; q.cl = c; q.dg = q.id; q.ry = -1; q.rs = null; q.rc = '';
            q.yr = '\uD83E\uDE7A ' + (e.b === 'NB' ? 'NBMSOM' : 'Mock Recalls'); q.ex = (e.b === 'NB' ? 'NBMSOM' : 'Mock Recalls') + ' question on this concept'; q.exRaw = ''; q.sf = 'USMLE'; q.src = 'USMLE';
            add.push(q);
          });
        }); });
        if (!add.length) return;
        sb.usm = sb.usm.concat(add);
        if (SB === sb && SUBJ === subj && mounted && S.tab === 'sbr' && S.umix) { hydrateHistory(); all(); }
      });
    });
  }
  /* Retry account session adoption after the generated source settles, even
     when the request failed or returned no questions. An obsolete grouping
     must not adopt a session against another subject or an older bank copy. */
  /* Dec 30: variations for SBR mode live in samplex-variations/<SUBJECT>.json:
     items maps a samplex question id to its written variations, and link maps
     a generated question id to the samplex question it varies. */
  var VAR_FILE_VER = '46', VARF = {};
  function varLoad(subj, done) {
    var f = VARF[subj];
    if (f && f.data !== undefined) return done(f.data);
    if (f) { f.wait.push(done); return; }
    f = VARF[subj] = { wait: [done] };
    var fin = function (d) { f.data = d; f.wait.splice(0).forEach(function (cb) { cb(d); }); };
    try {
      fetch('samplex-variations/' + encodeURIComponent(subj) + '.json?v=' + VAR_FILE_VER, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(fin, function () { fin(null); });
    } catch (e) { fin(null); }
  }
  function vmBuild(subj, sb, byId) {
    varLoad(subj, function (d) {
      if (SB !== sb) return;
      var vars = {}, n = 0, varQ = [], k = 0, vbase = {};
      var add = function (pid, v) { var p = byId[pid]; if (!p || p.gen) return; var g = p.dg || p.id; (vars[g] || (vars[g] = [])).push(v); v.vof = pid; vbase[v.id] = p; vbase[p.id] = p; n++; };
      if (d && d.items) Object.keys(d.items).forEach(function (pid) {
        (d.items[pid] || []).forEach(function (raw) {
          if (!raw || !raw.id || !raw.stem || !byId[pid]) return;
          raw.topic = raw.topic || byId[pid].tp;
          var q = prep(raw, 2e6 + k++, subj);
          q.gen = true; q.dg = q.id; q.ry = -1; q.rs = null; q.rc = '';
          q.yr = '🔁 Variation'; q.ex = 'Variation of a samplex question'; q.exRaw = ''; q.sf = 'Variation'; q.src = 'Variation';
          add(pid, q); varQ.push(q);
        });
      });
      var link = (d && d.link) || {};
      (sb.gen || []).forEach(function (q) { var pid = link[q.id]; if (pid) add(pid, q); });
      /* Dec 30: Patho Pracs questions carry their own variations (raw.prVars). */
      (sb.gen || []).forEach(function (p) {
        if (!p.pr) return;
        (p.raw.prVars || []).forEach(function (raw) {
          if (!raw || !raw.id || !raw.stem) return;
          raw.topic = raw.topic || p.raw.topic;
          var q = prep(raw, 2e6 + k++, subj);
          q.gen = true; q.pr = p.pr; q.dg = q.id; q.ry = -1; q.rs = null; q.rc = ''; q.cl = p.cl;
          q.yr = p.yr + ' \u00b7 variation'; q.ex = p.ex; q.exRaw = ''; q.sf = p.sf; q.src = p.src;
          q.vof = p.id; (vars[p.id] || (vars[p.id] = [])).push(q); vbase[q.id] = p; vbase[p.id] = p; n++; varQ.push(q);
        });
      });
      sb.vars = vars; sb.varN = n; sb.varQs = varQ; sb.vbase = vbase;
      if (mounted && mounted.subj === subj && SUBJ === subj && S.tab === 'sbr') { try { var sl = RS[stateOwner + '|' + subj]; if (sl && sl.doc) roundApply(sl); } catch (e) {} all(); }
    });
  }
  function vmState(v) { var r = visibleRecorded(v); if (r) return r.ok ? 'ok' : 'bad'; var h = S.h[v.id]; return h && h.n ? (h.l ? 'ok' : 'bad') : 'new'; }
  function vmVersions(q) { var vs = SB.vars && SB.vars[q.dg || q.id]; return vs && vs.length ? [q].concat(vs) : null; }
  /* Dec 30 (Bryan): a missed version of a question (a variation, or the
     original) brings back the next version right after it, the original
     again too, until every version is answered right after that miss. Only
     then does the question count as mastered.
     S.vmx[key]: when a version of that question was last missed (synced with
     the account). S.vch[key].c: the versions shown for it this round, in
     order ('@' is the original); .on while it still needs another version. */
  function vmKey(q) { if (!q) return ''; if (q.vof) { var b = SB.vbase && SB.vbase[q.id]; return b ? (b.dg || b.id) : ''; } return q.dg || q.id; }
  function vmSet(key, here) {
    var vars = key && SB.vars && SB.vars[key]; if (!vars || !vars.length) return null;
    var o = here && !here.vof && (here.dg || here.id) === key ? here : null;
    if (!o) for (var i = 0; i < view.length; i++) if (!view[i].vof && (view[i].dg || view[i].id) === key) { o = view[i]; break; }
    if (!o) o = SB.vbase && SB.vbase[vars[0].id];
    return o ? [o].concat(vars) : null;
  }
  function vmLast(v) { var best = latestRecorded(v); (v.dm || []).forEach(function (m) { if (m === v) return; var y = latestRecorded(m); if (y && (!best || Number(y.at || 0) > Number(best.at || 0))) best = y; }); return best; }
  function vmGood(v, key) { var r = vmLast(v); return !!(r && r.ok && Number(r.at || 0) >= Number((S.vmx || {})[key] || 0)); }
  function vmReask(v, i, key, now) { if (i) reopenQuestion(v.id, now); else D.forEach(function (x) { if (!x.vof && (x.dg || x.id) === key) reopenQuestion(x.id, now); }); }
  /* Dec 30 (Peaches): one version per round. A miss only marks the question
     (S.vmx); the next round brings the next version, the original included,
     until every version is right after the last miss. */
  function vmChain(q, ok) {
    if (ok || !S || S.tab !== 'sbr' || !S.vm || !SB.vars || SB.subj !== SUBJ || !q) return;
    var key = vmKey(q); if (!key || !vmSet(key, q)) return;
    S.vmx = S.vmx || {}; S.vmx[key] = Date.now(); touch();
  }
  /* The version a question gets next round: never answered first, then any
     version not yet right since the last miss; the current one only if it
     is the last one left. */
  function vmNext(vs, q, key) {
    var at = Math.max(0, vs.indexOf(q)), nx = null, nb = null;
    for (var j = 1; j < vs.length; j++) { var v = vs[(at + j) % vs.length]; if (vmGood(v, key)) continue; if (!vmLast(v)) { if (!nx) nx = v; } else if (!nb) nb = v; }
    if (nx) return { v: nx, r: 0 }; if (nb) return { v: nb, r: 1 };
    return vmGood(vs[at], key) ? null : { v: vs[at], r: 1 };
  }
  /* Dec 30: a version picked by tapping its chip on the card wins for this visit. */
  /* Dec 30: the version picked for each question is kept with the subject's
     progress, so a refresh shows the same version of the same question. */
  function VS() { return S ? (S.vsel || (S.vsel = {})) : {}; }
  /* Jan 1 (Peaches: a missed question did not come back in the mistakes round):
     a question with copies is shown under one copy, and its variations may
     point at another copy, so the version picked for the next round is kept
     under every copy's id and read from any of them. */
  function vsIds(o) { var ids = o ? [o.id] : []; if (o) D.forEach(function (x) { if (!x.vof && x !== o && o.dg && x.dg === o.dg) ids.push(x.id); }); (o && o.dm || []).forEach(function (m) { if (m && ids.indexOf(m.id) < 0) ids.push(m.id); }); return ids; }
  function vsSet(o, v) { vsIds(o).forEach(function (id) { if (v) VS()[id] = v; else delete VS()[id]; }); }
  function vmPick(vs) {
    var want = VS()[vs[0].id]; if (!want) { var alt = vsIds(vs[0]); for (var a = 0; a < alt.length && !want; a++) want = VS()[alt[a]]; } if (want) for (var w = 0; w < vs.length; w++) if (vs[w].id === want) return vs[w];
    for (var i = 0; i < vs.length; i++) if (visibleRecorded(vs[i])) return vs[i];
    var best = vs[0], bt = Infinity;
    vs.forEach(function (v) { var h = S.h[v.id], t = h && h.n ? Number(h.at || 1) : 0; if (t < bt) { bt = t; best = v; } });
    return best;
  }
  function vmRow(q) {
    if (S.tab !== 'sbr' || !S.vm || !SB.vbase) return '';
    var key = vmKey(q), vs = vmSet(key, q); if (!vs) return '';
    var base = vs[0];
    var h = '<div class="sxVmRow" role="group" aria-label="Versions of this question"><span class="sxVmLbl">\uD83D\uDD01 ' + vs.length + ' versions</span>';
    vs.forEach(function (v, i) {
      var lr = vmLast(v), ok = vmGood(v, key) ? true : lr && !lr.ok ? false : null;
      h += '<button type="button" data-sxvv="' + esc(base.id + '|' + v.id) + '" class="' + (v === q ? 's-on' : '') + (ok === true ? ' s-ok' : ok === false ? ' s-bad' : '') + '" aria-pressed="' + (v === q ? 'true' : 'false') + '">' + (i ? 'Variation ' + i : 'Original') + (ok === true ? ' \u2713' : ok === false ? ' \u2717' : '') + '</button>';
    });
    return h + '</div>';
  }
  /* How many versions in this stretch of a concept still need a right answer. */
  function vmLeft(from, to) {
    if (!S.vm || !SB.vars) return 0;
    var left = 0, seen = {};
    for (var j = from; j <= to; j++) {
      var key = vmKey(view[j]); if (!key || seen[key]) continue; seen[key] = 1;
      var vs = vmSet(key, view[j]); if (!vs) continue;
      vs.forEach(function (v) { if (!vmGood(v, key)) left++; });
    }
    return left;
  }
  function sbGeneratedSettled(subj, sb) {
    if (SB !== sb || sb.list !== D || !mounted || mounted.subj !== subj || SUBJ !== subj || !S) return;
    try { var sl = RS[stateOwner + '|' + subj]; if (sl && sl.doc) roundApply(sl); else hydrateHistory(); } catch (e) {}
    if (S.tab === 'sbr') all();
  }
  /* The bar above a card in SBR mode: which concept, its questions as
     squares, and a way to move between concepts. */
  /* The SBR outline: lessons in course order, each opening to its concepts
     (grouped under the sheet topic when a lesson spans several), with
     progress; the current concept is marked and any concept is one tap. */
  var sbOutline = (function () { try { return localStorage.getItem('sxSbOutlineM') === '1'; } catch (e) { return false; } })(), sbOpen = {};
  /* Mastery bar: how much is answered, coloured by where it stands.
     Blue: still going. Amber: every question answered, some latest answers
     wrong. Green: every question's latest answer is right. */
  function sbState(done, n, bad) { return !done ? 'none' : done < n ? 'prog' : bad ? 'fix' : 'ok'; }
  var SB_STATE = { none: 'Not started', prog: 'In progress', fix: 'Finished, mistakes to fix', ok: 'Mastered' };
  function sbMBar(done, n, bad) {
    var st = sbState(done, n, bad || 0), pct = n ? Math.max(done ? 4 : 0, Math.round(100 * done / n)) : 0;
    return '<i class="sxOlBar s-' + st + '" title="' + SB_STATE[st] + (bad ? ' · ' + bad + ' wrong' : '') + '"><b style="width:' + pct + '%"></b></i>';
  }
  /* High-yield marks for a concept: how many of its questions were asked
     in batch 2029 and 2028, and how many test a point the lecturer stressed. */
  function sbHyChips(e) {
    var h = (e.y29 ? '<b class="s-29" title="' + e.y29 + ' batch 2029 samplex question' + (e.y29 === 1 ? '' : 's') + '">29</b>' : '') +
      (e.y28 ? '<b class="s-28" title="' + e.y28 + ' batch 2028 samplex question' + (e.y28 === 1 ? '' : 's') + '">28</b>' : '') +
      (e.emp ? '<b class="s-emp" title="' + e.emp + ' question' + (e.emp === 1 ? '' : 's') + ' on lecture-emphasis points">📌</b>' : '');
    return h ? '<span class="sxHyC">' + h + '</span>' : '';
  }
  /* Dec 31: lecturer of each lesson, by batch, from the trans headers
     (samplex-lecturers.json). Shown under the lesson name, above its bar. */
  var LEC_VER = '4', LECD = null, LECW = false;
  function lecHtml(name) {
    if (!LECD) {
      if (!LECW) {
        LECW = true;
        try {
          fetch('samplex-lecturers.json?v=' + LEC_VER, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; })
            .then(function (d) { LECD = d || {}; if (mounted && S && S.tab === 'sbr') all(); }, function () { LECD = {}; });
        } catch (e) { LECD = {}; }
      }
      return '';
    }
    var d = LECD[SUBJ] && LECD[SUBJ][name];
    if (!d || !d.length) return '';
    return '<span class="sxOlLec">' + d.map(function (e) { return '<span>' + esc(e[0]) + ' (' + esc(e[1]) + ')</span>'; }).join('') + '</span>';
  }
  /* Jan 2 (Peaches): under the lecturer, the date a lesson was last reviewed,
     per concept (Peaches: "its for each concept"), with simple spaced
     repetition. Each day a concept was reviewed pushes its
     next review further out: 1, 3, 7, 14, then 30 days. A lesson with answers
     still wrong comes back the next day. A due concept is marked in red, and
     its lesson says how many of its concepts are due. */
  var SRS_GAP = [1, 3, 7, 14, 30], SRS_DAY = 864e5;
  function srsDay(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function srsNext(x) {
    if (!x || !x.last) return 0;
    var n = Object.keys(x.days || {}).length, gap = x.bad ? 1 : SRS_GAP[Math.min(Math.max(n, 1), SRS_GAP.length) - 1];
    return srsDay(x.last) + gap * SRS_DAY;
  }
  function srsDue(x) { var nx = srsNext(x); return !!nx && srsDay(Date.now()) >= nx; }
  /* SRS order: a question's history across its copies. Latest answer wrong
     first, then the most missed, then never answered, then right answers,
     the one reviewed longest ago first. */
  function srsHist(q) { var n = 0, w = 0, l = null, at = 0; [q].concat(q.dm || []).forEach(function (m) { var h = m && S.h[m.id]; if (!h || !h.n) return; n += h.n; w += h.w || 0; if (Number(h.at || 0) > at) { at = Number(h.at || 0); l = h.l; } }); return { n: n, w: w, l: l, at: at }; }
  function srsRank(q) { var h = srsHist(q); if (!h.n) return 50; return (h.l ? 0 : 100000) + h.w * 100 + Math.round(100 * h.w / h.n); }
  function srsAge(q) { return srsHist(q).at || 0; }
  function srsLesson(x) { return ''; } /* Jan 2 (Peaches): no count, the lesson just shows red */
  function srsHtml(x) {
    if (!x || !x.last) return '';
    var fmt = function (t) { return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }, due = srsDue(x);
    return '<span class="sxOlSrs' + (due ? ' s-due' : '') + '" title="Last reviewed ' + esc(fmt(x.last)) + ', due ' + esc(fmt(srsNext(x))) + '">' + esc(fmt(x.last)) + ' · ' + esc(fmt(srsNext(x))) + (due && x.n ? ' (' + x.n + ')' : '') + '</span>';
  }
  function sbOutlineHtml(lessons, L, c) {
    var h = '<div class="sxOl' + (sbOutline ? '' : ' s-shut') + '"><button type="button" class="sxOlTog" data-sbol="1" aria-expanded="' + sbOutline + '"><span><span class="sxOlCaret">' + (sbOutline ? '▾' : '▸') + ' </span>Lessons and concepts</span><span class="sxOlP">' + lessons.length + ' lessons</span></button>';
    h += '<div class="sxOlKey" aria-hidden="true"><span><b class="s-29">29</b>2029</span><span><b class="s-28">28</b>2028</span><span><b class="s-emp">📌</b>Lec</span>' + (S && S.umix && UMIX_SUBJ[SUBJ] && !year3Subject(SUBJ) ? '<span><b class="s-usm">US</b>USMLE</span>' : '') + '</div>';
    /* Dec 30: SBR mode (a new variation of each samplex question every round)
       and a question shuffle, under the legend. */
    var vmN = SB && SB.subj === SUBJ && SB.varN ? SB.varN : 0;
    h += '<div class="sxOlTools"><button type="button" data-sxvm="1" class="s-sbr' + (S.vm ? ' s-on' : '') + '" aria-pressed="' + (S.vm ? 'true' : 'false') + '" aria-label="SBR mode ' + (S.vm ? 'on' : 'off') + '" title="SBR mode: each new round shows a variation of each samplex question' + (vmN ? ' (' + vmN + ' variations)' : '') + '; miss one and the next round brings the next variation or the original, and a question is mastered only when the original and all its variations are right after the last miss">SBR</button>' +
      '<button type="button" data-sxqsh="1" class="' + (S.qsh ? 's-on' : '') + '" aria-pressed="' + (S.qsh ? 'true' : 'false') + '" aria-label="Shuffle ' + (S.qsh ? 'on' : 'off') + '" title="Mix the questions inside each concept into a random order">Shuffle</button>' +
      '<button type="button" data-sxsrs="1" class="' + (S.qsrs ? 's-on' : '') + '" aria-pressed="' + (S.qsrs ? 'true' : 'false') + '" aria-label="SRS order ' + (S.qsrs ? 'on' : 'off') + '" title="Inside each concept: questions you got wrong last time first, then the ones you have missed most, then new ones, then the ones you got right, oldest first">SRS</button>' +
      (UMIX_SUBJ[SUBJ] && !year3Subject(SUBJ) ? '<button type="button" data-sxumix="1" class="s-umix' + (S.umix ? ' s-on' : '') + '" aria-pressed="' + (S.umix ? 'true' : 'false') + '" aria-label="USMLE ' + (S.umix ? 'on' : 'off') + '" title="Add related questions from the USMLE Question Bank, NBMSOM and Mock Recalls at the end of each concept they fit; with Shuffle on they mix in">USMLE' + (S.umix && SB.usm ? ' · ' + SB.usm.length : '') + '</button>' : '') +
      '<button type="button" data-sxcram="1" class="' + (S.cram ? 's-on' : '') + '" aria-pressed="' + (S.cram ? 'true' : 'false') + '" aria-label="Cram ' + (S.cram ? 'on' : 'off') + '" title="Cram: only the questions asked in the batch 2029 and 2028 samplex">Cram</button>' + '</div>';
    /* Lessons sit under their shifting (the lesson's own shift from the
       subject's lesson list, the 2028 samplex split), shown as headings. */
    var y3o = !!year3Subject(SUBJ);
    var shOf = function (x) { if (y3o) return 'Other'; var best = '', n = 0; Object.keys(x.shc || {}).forEach(function (t) { if (x.shc[t] > n) { n = x.shc[t]; best = t; } }); return best || 'Other'; };
    var order = lessons.map(function (x, k) { return { x: x, k: k, s: shOf(x) }; });
    order.sort(function (a, b) { return (a.s === 'Other') - (b.s === 'Other') || (parseInt(a.s, 10) || 9) - (parseInt(b.s, 10) || 9) || a.k - b.k; });
    var multiSh = order.some(function (o) { return o.s !== order[0].s; }), lastSh = null;
    h += '<ol class="sxOlL">' + order.map(function (o) {
      var x = o.x, k = o.k, shHead = '';
      if (multiSh && o.s !== lastSh) { lastSh = o.s; shHead = '<li class="sxOlShift" aria-hidden="true">' + esc(o.s === 'Other' ? 'Other lessons' : o.s.charAt(0).toUpperCase() + o.s.slice(1)) + '</li>'; }
      var open = sbOpen[k] != null ? sbOpen[k] : x === L;
      var row = '<li class="sxOlLi' + (x === L ? ' s-cur' : '') + (x.list.some(srsDue) ? ' s-due' : '') + '"><button type="button" class="sxOlLes" data-sbles="' + k + '" aria-expanded="' + open + '"><span class="sxOlK">Lesson ' + (k + 1) + ' · ' + x.list.length + (x.list.length === 1 ? ' concept' : ' concepts') + '</span><span class="sxOlCar">' + (open ? '▾' : '▸') + '</span><span class="sxOlN">' + (k + 1) + '.</span><span class="sxOlT">' + esc(x.short) + '</span>' + sbHyChips({ y29: x.y29, y28: x.y28, emp: x.emp }) + '<span class="sxOlP">' + x.done + '/' + x.total + '</span>' + lecHtml(x.name) + srsLesson(x) + sbMBar(x.done, x.total, x.bad) + '</button>';
      if (open) {
        var dom = function (e) { var best = '', n = -1; Object.keys(e.tps).forEach(function (t) { if (e.tps[t] > n) { n = e.tps[t]; best = t; } }); return best; };
        /* No source-topic sub-headers: a lesson's concepts read as one list
           (biggest first, Unclassified last), so a header never repeats. */
        var groups = x.list.map(dom), multi = false, last = null;
        row += '<ol class="sxOlCs">' + x.list.map(function (e, j) {
          var head = '';
          if (multi && groups[j] !== last) { last = groups[j]; head = '<li class="sxOlGrp" aria-hidden="true">' + esc(groups[j] || 'Other') + '</li>'; }
          var cur = e.c === c, all = e.done >= e.n;
          return head + '<li' + (srsDue(e) ? ' class="s-due"' : '') + '><button type="button" class="sxOlC' + (cur ? ' s-cur' : '') + (e.y29 ? ' s-hy29' : e.y28 ? ' s-hy28' : '') + (all && !e.bad ? ' s-done' : all ? ' s-fixme' : e.done ? ' s-part' : '') + '" data-clgo="' + e.at + '"' + (cur ? ' aria-current="true"' : '') + '><span class="sxOlN">' + (k + 1) + '.' + (j + 1) + '</span><span class="sxOlT">' + esc(e.c.label) + '</span>' + sbHyChips(e) + '<span class="sxOlP">' + (all && !e.bad ? '✔ ' : '') + e.done + '/' + e.n + (S.cr && S.cr[e.c.id] && S.cr[e.c.id].length ? ' <small title="Rounds finished">· ' + S.cr[e.c.id].length + (S.cr[e.c.id].length === 1 ? ' round' : ' rounds') + '</small>' : '') + '</span>' + srsHtml(e) + sbMBar(e.done, e.n, e.bad) + '</button></li>';
        }).join('') + '</ol>';
      }
      return shHead + row + '</li>';
    }).join('') + '</ol>';
    return h + '</div>';
  }
  var sbSide = '';
  /* Redraw a card by changing only what differs. Replacing the whole card made Safari blank it for a frame,
     dropped the notes excerpt, links and math that load after a redraw (they flashed off and back on), and
     reloaded pictures. Each node remembers the markup it came from; an unchanged node is left as it is,
     with whatever was added to it later. */
  function sxSrc(n) { return n.nodeType === 1 ? n.outerHTML : n.nodeType === 3 || n.nodeType === 8 ? n.nodeValue : ''; }
  function sxAttrs(o, n) {
    var i, a;
    for (i = o.attributes.length - 1; i >= 0; i--) { a = o.attributes[i].name; if (!n.hasAttribute(a)) o.removeAttribute(a); }
    for (i = 0; i < n.attributes.length; i++) { a = n.attributes[i]; if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); }
  }
  function sxMorphKids(op, np) {
    var kids = Array.prototype.slice.call(np.childNodes), i, n, o, src;
    for (i = 0; i < kids.length; i++) {
      n = kids[i]; o = op.childNodes[i]; src = sxSrc(n);
      if (o && o.__sxSrc === src) continue;
      if (o && o.nodeType === n.nodeType && (n.nodeType === 3 || n.nodeType === 8)) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; o.__sxSrc = src; continue; }
      if (o && o.nodeType === 1 && n.nodeType === 1 && o.tagName === n.tagName && !/^(CANVAS|TEXTAREA|INPUT|SELECT|IFRAME|VIDEO|AUDIO)$/.test(n.tagName) &&
          !(n.tagName === 'IMG' && o.getAttribute('src') !== n.getAttribute('src'))) {
        sxAttrs(o, n); sxMorphKids(o, n); o.__sxSrc = src; continue;
      }
      n.__sxSrc = src;
      if (o) op.replaceChild(n, o); else op.appendChild(n);
    }
    while (op.childNodes.length > kids.length) op.removeChild(op.lastChild);
  }
  function sxPaint(el, html) {
    if (!el) return;
    if (el.__sxHtml === html && el.__sxN === el.childNodes.length && el.__sxF === el.firstChild) return;
    var t = document.createElement('div');
    t.innerHTML = html;
    try { sxMorphKids(el, t); } catch (e) { el.innerHTML = html; }
    el.__sxHtml = html; el.__sxN = el.childNodes.length; el.__sxF = el.firstChild;
  }
  function sbWrap(html) {
    var side = S.tab === 'sbr' ? sbSide : '';
    sbSide = '';
    if (!side) return html;
    // The only Prev/Next row stays in its original question column.
    return '<div class="sxSbWrap"><aside class="sxSbSide" aria-label="Lessons and concepts">' + side + '</aside><div class="sxSbMain">' + html + '</div></div>';
  }
  /* Keep the real question footer at the bottom of the visible viewport while
     the question is visible, even when the question is short. Translating the
     in-flow row avoids fixed containing-block bugs and keeps its original slot. */
  var sideRaf = 0;
  function sideFollowNow() {
    sideRaf = 0;
    var nav = document.querySelector('#sxCard .sxNav');
    if (!nav || !nav.getClientRects().length) return;
    /* Jan 3 (Peaches): "Make the prev / next under the prev / next concept as
       a fixed panel" (superseded below). */
    /* Jan 3, latest (Peaches): "Make the prev next buttons smaller like before and
       make it follow me at the bottom again": the original small bar, docked to the
       bottom of the screen, is back. */
    var main = nav.closest('.sxSbMain') || nav.parentElement;
    if (!main) return;
    var vv = window.visualViewport, edge = window.innerHeight, visibleTop = 0;
    if (vv && vv.height > 0) {
      visibleTop = vv.offsetTop || 0;
      edge = Math.min(edge, visibleTop + vv.height);
    }
    // Respect a real nested scrolling viewport instead of forcing the row outside it.
    for (var el = main; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      var cs = getComputedStyle(el);
      if (/^(auto|scroll|hidden)$/.test(cs.overflowY) && el.clientHeight > 0) {
        var clipTop = el.getBoundingClientRect().top + el.clientTop;
        visibleTop = Math.max(visibleTop, clipTop);
        edge = Math.min(edge, clipTop + el.clientHeight);
      }
    }
    var cur = parseFloat(nav.style.getPropertyValue('--bm-nav-y')) || 0;
    var rect = nav.getBoundingClientRect(), question = main.getBoundingClientRect();
    var scale = nav.offsetHeight ? rect.height / nav.offsetHeight : 1;
    if (!isFinite(scale) || scale < .1) scale = 1;
    var naturalTop = rect.top - cur * scale, naturalBottom = rect.bottom - cur * scale;
    var active = question.top < edge && question.bottom > visibleTop && edge > visibleTop;
    var dy = active && !document.querySelector('#sxCard .sxGroup') ? Math.round(Math.max(question.top - naturalTop, edge - naturalBottom) / scale) : 0;
    if (dy !== cur) {
      if (dy) nav.style.setProperty('--bm-nav-y', dy + 'px');
      else nav.style.removeProperty('--bm-nav-y');
    }
    nav.toggleAttribute('data-bm-docked', dy !== 0);
  }
  function sideFollow() { if (!sideRaf) sideRaf = requestAnimationFrame(sideFollowNow); }
  try {
    document.addEventListener('scroll', sideFollow, { passive: true, capture: true });
    document.addEventListener('load', sideFollow, true);
    window.addEventListener('resize', sideFollow, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('scroll', sideFollow, { passive: true });
      window.visualViewport.addEventListener('resize', sideFollow, { passive: true });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sideFollow);
  } catch (e) {}
  function sbOlScroll() {
    var list = $('#sxCard .sxOlL'), cur = list && list.querySelector('.sxOlC.s-cur');
    if (!list || !cur || !list.clientHeight) return;
    var top = cur.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - 40) list.scrollTop = Math.max(0, top - 60);
  }
  /* Rounds per concept. Each time every question in a concept has an
     answer, the round's score is kept in S.cr (on this device). A new round
     clears the concept's answers; a mistakes-only round clears just the
     questions whose latest answer was wrong. Older attempts stay in history. */
  function crState() { S.cr = S.cr || {}; S.cra = S.cra || {}; }
  /* Jan 3 (Peaches): "Wheres the dues button". Due is worked out from the
     same questions as the dates under the concept, so the button shows
     whenever those dates are red. */
  function crDue(from, to) {
    var E = { n: 0 };
    for (var j = from; j <= to; j++) {
      var x = view[j], rx = visibleRecorded(x), lrx = latestRecorded(x), lat = lrx && Number(lrx.at || 0);
      E.n++; if (rx && !rx.ok) E.bad = (E.bad || 0) + 1;
      if (lat > 0) { if (!E.last || lat > E.last) E.last = lat; (E.days || (E.days = {}))[new Date(lat).toDateString()] = 1; }
    }
    return srsDue(E);
  }
  function crHtml(c, from, to) {
    crState();
    var n = 0, done = 0, ok = 0, bad = 0;
    for (var j = from; j <= to; j++) { n++; var r = visibleRecorded(view[j]); if (r) { done++; if (r.ok) ok++; else bad++; } }
    var cid = c.id, act = S.cra[cid] || null, list = S.cr[cid] || [];
    if (n && done >= n && !(act && act.logged)) {
      var rec = { t: Date.now(), n: n, ok: ok, k: act ? act.k : 'r' };
      if (act && act.k === 'm' && act.ids) {
        var redo = 0, fixed = 0;
        for (var m = from; m <= to; m++) if (act.ids.indexOf(view[m].id) >= 0) { redo++; var rr = visibleRecorded(view[m]); if (rr && rr.ok) fixed++; }
        rec.rn = redo; rec.rok = fixed;
      }
      list = S.cr[cid] = list.concat([rec]).slice(-30);
      S.cra[cid] = { k: rec.k, t: act ? act.t : 0, logged: true };
      act = S.cra[cid];
    }
    /* Jan 3 (Peaches): "remove the round count here it piles up": the rounds are still
       recorded, but the list of round chips is no longer shown on the concept card. */
    var past = '';
    if (false) past = list.length ? '<div class="sxCrPast"><b>Your rounds:</b> ' + list.map(function (x, i) {
      return '<span class="sxCrR' + (x.ok >= x.n ? ' s-ok' : '') + '">' + (i + 1) + '. ' + (x.k === 'm' ? 'Mistakes ' + (x.rok || 0) + '/' + (x.rn || 0) + ' fixed' : x.ok + '/' + x.n) + '</span>';
    }).join('') + '</div>' : '';
    if (!(n && done >= n)) return past;
    var vLeft = bad ? 0 : vmLeft(from, to);
    var hasV = false; if (S.vm && SB.vars) for (var hv = from; hv <= to; hv++) { if (vmSet(vmKey(view[hv]), view[hv])) { hasV = true; break; } }
    return '<div class="sxCr" role="group" aria-label="Concept finished"><div class="sxCrHd">' + (bad ? '✔ Concept finished: ' + ok + ' of ' + n + ' right now' : vLeft ? '✔ All ' + n + ' right. ' + vLeft + ' variation' + (vLeft === 1 ? '' : 's') + ' still to master: start a new round' : '🏆 Concept mastered: all ' + n + ' right') + '</div>' + past +
      '<div class="sxCrGo">' + (bad ? '<button type="button" class="sxBtn s-main" data-crmis="' + esc(cid) + '">❌ Mistakes only (' + bad + ')</button>' : '') +
      (hasV && (bad || vLeft) ? '<button type="button" class="sxBtn s-vmx" data-crmv="' + esc(cid) + '" title="Your mistakes again plus the next variation of every other question">' + (bad ? '❌ + 🔁 Variations' : '🔁 Next variations') + '</button>' : '') +
      '<button type="button" class="sxBtn" data-crnew="' + esc(cid) + '">🔁 New round</button>' +
      (crDue(from, to) ? '<button type="button" class="sxBtn s-due" data-crdue="' + esc(cid) + '" title="This concept is due: go over its questions again">📆 Dues (' + n + ')</button>' : '') + '</div></div>';
  }
  /* mode: false = new round, true = mistakes only (the same version you got
     wrong), 'mv' = mistakes plus the next variation of every other question. */
  function crStart(cid, onlyWrong) {
    crState();
    var mv = onlyWrong === 'mv', now = Date.now(), ids = [], first = null, vmOn = !!(S.vm && SB.vars); var ord = {};
    if (S.vch) view.forEach(function (q) { if (q.cl && q.cl.id === cid) { var kk = vmKey(q); if (kk) delete S.vch[kk]; } });
    view.forEach(function (q) {
      if (!q.cl || q.cl.id !== cid) return;
      var r = visibleRecorded(q), wrong = r && !r.ok;
      var base = q.vfor || q; if (q.vof && base === q) for (var m = 0; m < D.length; m++) if (D[m].id === q.vof) { base = D[m]; break; }
      var key = vmOn ? vmKey(q) : '', vs = key ? vmSet(key, base) : null;
      if (onlyWrong && vs) {
        /* Dec 30: one version per question per round. A missed question moves
           on to its next version (the original too); a right one only comes
           back while some version is still not right since its last miss. */
        if (!wrong && !mv) return;
        var nk = vmNext(vs, q, key); if (!nk) return;
        vsSet(base, nk.v.id); reopenQuestion(nk.v.id, now); ids.push(nk.v.id); ord[nk.v.id] = nk.r; if (!first) first = nk.v.id; return;
      }
      if (onlyWrong && !wrong) return;
      ids.push(q.id); reopenQuestion(q.id, now); ord[q.id] = 1; if (!first) first = q.id;
      if (vs) {
        if (onlyWrong) vsSet(base, q.id);
        else { var nn = vmNext(vs, q, key); if (nn) vsSet(base, nn.v.id); else vsSet(base, null); vs.forEach(function (v) { if (v !== q) reopenQuestion(v.id, now); }); }
      }
    });
    if (vmOn) {
      var craWas = S.cra[cid];
      S.cra[cid] = { k: onlyWrong ? 'm' : 'r', t: now, ids: onlyWrong ? ids : null, ord: mv ? ord : null, logged: false }; computeView();
      /* Jan 1: a brought-back version that is not the one in view still counts:
         the version of that question that is in view is reopened in its place. */
      if (onlyWrong) view.forEach(function (q) {
        if (!q.cl || q.cl.id !== cid || ids.indexOf(q.id) >= 0) return;
        var k2 = vmKey(q); if (!k2) return;
        var miss = ids.some(function (id) { for (var z = 0; z < D.length; z++) if (D[z].id === id) return vmKey(D[z]) === k2; return false; });
        if (miss && !view.some(function (w) { return w !== q && ids.indexOf(w.id) >= 0 && vmKey(w) === k2; })) { ids.push(q.id); reopenQuestion(q.id, now); }
      });
      first = null; for (var f2 = 0; f2 < view.length; f2++) if (view[f2].cl && view[f2].cl.id === cid && (!onlyWrong || ids.indexOf(view[f2].id) >= 0)) { first = view[f2].id; break; }
      if (!first) { if (craWas) S.cra[cid] = craWas; else delete S.cra[cid]; return; }
    }
    if (!first) return;
    S.cra[cid] = { k: onlyWrong ? 'm' : 'r', t: now, ids: onlyWrong ? ids : null, ord: mv ? ord : null, logged: false };
    S.pos[posKey()] = first; liveCancel(); asking = false; shownAt = now; touch(); all();
    for (var i = 0; i < view.length; i++) if (view[i].id === first) { idx = i; soft(); break; }
    $('#sxCard').scrollIntoView({ block: 'start' });
  }
  function sbBar(q) {
    var c = q.cl; if (!c) return '';
    var from = idx, to = idx;
    while (from > 0 && view[from - 1].cl === c) from--;
    while (to < view.length - 1 && view[to + 1].cl === c) to++;
    /* Lessons in course order, each with its concepts; counts and progress
       come from the questions in the current view. */
    var lessons = [], byL = {}, seen = {};
    view.forEach(function (x, j) {
      var k = x.cl; if (!k) return;
      var L = byL[k.lesson];
      if (!L) { L = byL[k.lesson] = { name: k.lesson, short: k.short || k.lesson, at: j, list: [], done: 0, total: 0 }; lessons.push(L); }
      var rx = visibleRecorded(x), E, lrx = latestRecorded(x), lat = lrx && Number(lrx.at || 0);
      L.total++; if (rx) { L.done++; if (!rx.ok) L.bad = (L.bad || 0) + 1; }
      if (x.sh && x.sh !== 'Other') { L.shc = L.shc || {}; L.shc[x.sh] = (L.shc[x.sh] || 0) + 1; }
      if (!seen[k.id]) { seen[k.id] = { c: k, at: j, n: 0, done: 0, bad: 0, tps: {}, y29: 0, y28: 0, emp: 0 }; L.list.push(seen[k.id]); }
      E = seen[k.id]; E.n++; if (rx) { E.done++; if (!rx.ok) E.bad++; }
      if (lat > 0) { if (!E.last || lat > E.last) E.last = lat; (E.days || (E.days = {}))[new Date(lat).toDateString()] = 1; }
      var by = sxBatchYrs(x); if (by[2029]) { E.y29++; L.y29 = (L.y29 || 0) + 1; } if (by[2028]) { E.y28++; L.y28 = (L.y28 || 0) + 1; } if (sxEmp(x)) { E.emp++; L.emp = (L.emp || 0) + 1; }
      if (!x.gen && x.tp) seen[k.id].tps[x.tp] = (seen[k.id].tps[x.tp] || 0) + 1;
    });
    /* Lessons run in shifting order (1st to 4th), so the side list's shift
       headings and the lesson numbers on the card agree. */
    lessons.forEach(function (L, i) { L.o = i; var b = '', n = 0; Object.keys(L.shc || {}).forEach(function (t) { if (L.shc[t] > n) { n = L.shc[t]; b = t; } }); L.shk = parseInt(b, 10) || 9; });
    lessons.sort(function (a, b) { return a.shk - b.shk || a.o - b.o; });
    var all = []; lessons.forEach(function (L) { L.list.forEach(function (e) { all.push(e); }); });
    var at = 0; all.forEach(function (e, k) { if (e.c === c) at = k; });
    var L = byL[c.lesson], li = lessons.indexOf(L), ci = 0;
    L.list.forEach(function (e, k) { if (e.c === c) ci = k; });
    var dots = '';
    for (var j = from; j <= to; j++) {
      var r = visibleRecorded(view[j]);
      var qy = sxBatchYrs(view[j]), qe = sxEmp(view[j]);
      dots += '<button class="sxSq' + (view[j].gen ? ' s-gen' : '') + (view[j].usm ? ' s-usm' : '') + (view[j].idmc ? ' s-idmc' : '') + (qy[2029] ? ' s-y29' : '') + (qy[2028] ? ' s-y28' : '') + (qe ? ' s-emp' : '') + (r ? (r.ok ? ' s-ok' : ' s-bad') : '') + (j === idx ? ' s-cur' : '') + '" data-i="' + j + '" aria-label="Question ' + (j - from + 1) + ' of this concept' + (view[j].idmc ? ', multiple choice made from an identification question' : view[j].gen ? ', generated' : '') + (qy[2029] ? ', batch 2029 samplex' : '') + (qy[2028] ? ', batch 2028 samplex' : '') + (qe ? ', lecture emphasis' : '') + '" title="' + (qy[2029] ? 'Batch 2029 samplex · ' : '') + (qy[2028] ? 'Batch 2028 samplex · ' : '') + (qe ? 'Lecture emphasis · ' : '') + 'Question ' + (j - from + 1) + '">' + (j - from + 1) + (view[j].idmc ? '<i class="sxPz" aria-hidden="true">\uD83E\uDDE9</i>' : '') + '</button>';
    }
    var nGen = 0; for (var g2 = from; g2 <= to; g2++) if (view[g2].gen) nGen++;
    var crBox = crHtml(c, from, to), curE = null;
    byL[c.lesson].list.forEach(function (e) { if (e.c === c) curE = e; });
    var genAll = (SB.gen || []).length, genHere = 0;
    (SB.gen || []).forEach(function (x) { if (x.cl === c) genHere++; });
    var pct = L.total ? Math.round(100 * L.done / L.total) : 0;
    sbSide = sbOutlineHtml(lessons, L, c);
    return '<div class="sxCl" role="group" aria-label="Concept">' +
      '<div class="sxClTop"><span class="sxClLes"><span class="sxClK">Lesson ' + (li + 1) + '</span>' + esc(L.short) + '</span></div>' +
      '<div class="sxClName"><span class="sxClK">Concept ' + (li + 1) + '.' + (ci + 1) + '</span>' + esc(c.label) + (curE ? sbHyChips(curE) : '') + '</div>' +
      '<div class="sxClProg" title="' + L.done + ' of ' + L.total + ' answered in ' + esc(L.short) + '"><i style="width:' + pct + '%"></i></div>' +
      /* counters (question x of y, answered in lesson) dropped: the dots and the side panel show both */
      '<div class="sxClDots">' + dots + '</div>' + '' + crBox +
      '<div class="sxClNav">' +
      '<div class="sxClBtns"><button type="button" class="sxBtn" data-clgo="' + (at > 0 ? all[at - 1].at : '') + '"' + (at > 0 ? '' : ' disabled') + '>◀ Previous concept</button>' +
      '<button type="button" class="sxBtn" data-clgo="' + (at < all.length - 1 ? all[at + 1].at : '') + '"' + (at < all.length - 1 ? '' : ' disabled') + '>Next concept ▶</button></div></div></div>';
  }

  /* ---------- Scratchpad under every question ----------
     A drawing area (Apple Pencil, finger or mouse) plus typed notes, one per
     question. Once a pencil has been used, finger touches scroll the page
     instead of drawing, so a resting palm leaves no marks. Notes travel with
     the synced progress; drawings stay on this device. */
  var PAD_KEY = 'bmsom-sx-pad|', padPencil = false, padTool = 'pen', padClearAt = 0, padNoteT = 0;
  function padId(q) { return q ? String(q.id) : ''; }
  function padLoad(id) { try { return JSON.parse(localStorage.getItem(PAD_KEY + id) || 'null') || { h: 260, s: [] }; } catch (e) { return { h: 260, s: [] }; } }
  function padSave(id, d) { try { if (!d.s.length && d.h <= 260) localStorage.removeItem(PAD_KEY + id); else localStorage.setItem(PAD_KEY + id, JSON.stringify(d)); } catch (e) {} }
  function padHtml(q, part) {
    var id = padId(q); if (!id) return '';
    var d = padLoad(id), note = (S.notes && S.notes[id]) || '', has = d.s.length || note;
    var tb = '<button type="button" class="sxBtn sxPadT' + (S.padOn ? ' s-on' : '') + '" data-pad="toggle" aria-expanded="' + (S.padOn ? 'true' : 'false') + '">✏️ Scratch' + (has && !S.padOn ? ' · has work' : '') + '</button>';
    /* part 'btn': the toggle alone, for the row beside the Hint button; part 'pad': the drawing area alone */
    if (part === 'btn') return tb;
    var btn = part === 'pad' ? '' : '<div class="sxPadBar"><button type="button" class="sxBtn sxPadT' + (S.padOn ? ' s-on' : '') + '" data-pad="toggle" aria-expanded="' + (S.padOn ? 'true' : 'false') + '">✏️ Scratch' + (has && !S.padOn ? ' · has work' : '') + '</button></div>';
    if (!S.padOn) return btn;
    return btn + '<div class="sxPad" data-padid="' + esc(id) + '">' +
      '<div class="sxPadTools" role="toolbar" aria-label="Scratch tools">' +
      '<button type="button" class="sxBtn' + (padTool === 'pen' ? ' s-on' : '') + '" data-pad="pen">✒️ Pen</button>' +
      '<button type="button" class="sxBtn' + (padTool === 'erase' ? ' s-on' : '') + '" data-pad="erase">🧽 Eraser</button>' +
      '<button type="button" class="sxBtn" data-pad="undo">↶ Undo</button>' +
      '<button type="button" class="sxBtn" data-pad="clear">' + (Date.now() - padClearAt < 3000 ? 'Tap again to clear' : '🗑 Clear') + '</button>' +
      '<button type="button" class="sxBtn" data-pad="taller">↕ More space</button></div>' +
      '<canvas class="sxPadCv" id="sxPadCv" style="height:' + d.h + 'px" aria-label="Drawing area for working this question"></canvas>' +
      '<textarea class="sxPadNote" id="sxPadNote" rows="2" placeholder="Typed notes for this question">' + esc(note) + '</textarea></div>';
  }
  function padDraw(cv, d) {
    var r = window.devicePixelRatio || 1, w = cv.clientWidth, h = d.h;
    if (!w) return;
    cv.width = Math.round(w * r); cv.height = Math.round(h * r);
    var c = cv.getContext('2d'); if (!c) return;
    c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
    c.lineCap = 'round'; c.lineJoin = 'round';
    d.s.forEach(function (st) { padStroke(c, st, w); });
  }
  function padInk() { return '#ffffff'; }
  function padStroke(c, st, w) {
    var pts = st.p; if (!pts || pts.length < 2) return;
    c.globalCompositeOperation = st.e ? 'destination-out' : 'source-over';
    c.strokeStyle = padInk(); c.lineWidth = st.e ? 22 : 2.2;
    c.beginPath(); c.moveTo(pts[0] / 1000 * w, pts[1]);
    if (pts.length === 2) c.lineTo(pts[0] / 1000 * w + 0.1, pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i] / 1000 * w, pts[i + 1]);
    c.stroke(); c.globalCompositeOperation = 'source-over';
  }
  function padMount() {
    var box = document.querySelector('#sxHub .sxPad'), cv = box && box.querySelector('#sxPadCv');
    if (!cv) return;
    var id = box.getAttribute('data-padid'), d = padLoad(id), cur = null;
    padDraw(cv, d);
    /* a card redraw can keep this canvas; then only its saved strokes and id are refreshed */
    if (cv.__pm) { cv.__pm.id = id; cv.__pm.d = d; if (padPencil) cv.style.touchAction = 'pan-y'; return; }
    var pm = cv.__pm = { id: id, d: d };
    if (padPencil) cv.style.touchAction = 'pan-y';
    function pt(e) { var b = cv.getBoundingClientRect(); return [Math.round((e.clientX - b.left) / b.width * 1000), Math.round(e.clientY - b.top)]; }
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen' && !padPencil) { padPencil = true; cv.style.touchAction = 'pan-y'; }
      if (e.pointerType === 'touch' && padPencil) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      var p = pt(e); cur = { p: p.slice() }; if (padTool === 'erase') cur.e = 1;
    });
    cv.addEventListener('pointermove', function (e) {
      if (!cur) return; e.preventDefault();
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
      var c = cv.getContext('2d'), w = cv.clientWidth;
      evs.forEach(function (ev) { var p = pt(ev); cur.p.push(p[0], p[1]); });
      c.lineCap = 'round'; c.lineJoin = 'round';
      padStroke(c, { p: cur.p.slice(-6 - 2 * evs.length), e: cur.e }, w);
    });
    var end = function () { if (!cur) return; pm.d.s.push(cur); cur = null; padSave(pm.id, pm.d); padDraw(cv, pm.d); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('touchstart', function (e) { if (!padPencil || (e.touches[0] && e.touches[0].touchType === 'stylus')) e.preventDefault(); }, { passive: false });
    var note = box.querySelector('#sxPadNote');
    if (note) note.addEventListener('input', function () {
      var v = note.value; S.notes = S.notes || {};
      var nid = (note.closest('.sxPad') || box).getAttribute('data-padid') || pm.id;
      if (v.trim()) S.notes[nid] = v.slice(0, 4000); else delete S.notes[nid];
      clearTimeout(padNoteT); padNoteT = setTimeout(touch, 700);
    });
  }
  function padAct(a) {
    var box = document.querySelector('#sxHub .sxPad'), id = box ? box.getAttribute('data-padid') : '';
    if (a === 'toggle') { S.padOn = !S.padOn; touch(); soft(); return; }
    if (a === 'pen' || a === 'erase') { padTool = a; soft(); return; }
    if (!id) return;
    var d = padLoad(id);
    if (a === 'undo') { d.s.pop(); padSave(id, d); }
    else if (a === 'taller') { d.h = Math.min(1200, d.h + 200); padSave(id, d); }
    else if (a === 'clear') {
      if (Date.now() - padClearAt < 3000) { padClearAt = 0; d.s = []; d.h = 260; padSave(id, d); }
      else { padClearAt = Date.now(); setTimeout(function () { if (padClearAt && Date.now() - padClearAt >= 3000) { padClearAt = 0; soft(); } }, 3100); }
    }
    soft();
  }
  var padResizeT = 0;
  window.addEventListener('resize', function () { clearTimeout(padResizeT); padResizeT = setTimeout(function () { var box = document.querySelector('#sxHub .sxPad'), cv = box && box.querySelector('#sxPadCv'); if (cv) padDraw(cv, padLoad(box.getAttribute('data-padid'))); }, 150); });

  /* ---------- QC and VR items: their own simple layout ----------
     Quantitative comparison (QC) and variation relationship (VR) items arrive
     in a dozen wordings ("Shade A: 1>2…", "If an increase in item #1 is
     followed by…"). Each choice is read into one relation, the stem into a
     short prompt and two items, and the card shows the two items in their own
     boxes with fixed buttons. On a new round (1) and (2) may trade places
     with no note. A QC answer follows the swap; a VR answer never moves,
     because a direct, inverse or absent relationship reads the same either
     way. The stored answer is always the original letter. */
  function qcPlain(s) { return String(s == null ? '' : s).replace(/<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?\/?>/gi, ' ').replace(/\*\*|__/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/[＞]/g, '>').replace(/[＜]/g, '<').replace(/[＝≈]/g, '=').replace(/\s+/g, ' ').trim(); }
  function qcRelation(choice) {
    var t = qcPlain(choice).toLowerCase().replace(/^[a-e]\s*(?:[:.)]|—|–|-)\s+/, '').replace(/\bitems?\b|\bquantit(?:y|ies)\b|#|\bthe\b/g, ' ').replace(/\bno\.\s*(?=\d)/g, '').replace(/(\d)\s*\)/g, '$1').replace(/\(\s*(\d)/g, '$1').replace(/^\s*if\s+/, '').replace(/\bis\s*([<>=])\s*(?:than|to)\b/g, '$1').replace(/\s+/g, ' ').trim();
    if (/cannot be determined|can'?t be determined|undetermined|not be determined/.test(t)) return '?';
    if (/^(?:1 )?(?:has )?no (?:fixed |consistent )?relationship(?: (?:with|to) 2)?$|^(?:are |is )?not related$|^(?:they |1 and 2 )?cannot be compared$|^1 and 2 (?:are )?not related$|^there is no relationship$|^no relationship between (?:two|1 and 2)$/.test(t)) return 'nr';
    if (/^1\s*=\s*1$/.test(t)) return '=';
    /* "(1) GLP-1 agonist > (2) DPP-4 inhibitor" */
    var named = /^\(?\s*1\s*\)?\s+[^<>=]{1,60}?\s*([<>=])\s*\(\s*2\s*\)/.exec(qcPlain(choice).replace(/^[a-e]\s*(?:[:.)]|—|–|-)\s+/i, ''));
    if (named) return named[1];
    if (/^(?:an )?increase in 2$/.test(t)) return 'up';
    if (/^(?:a )?decrease in 2$/.test(t)) return 'down';
    if (/^(?:there is )?no change(?: occurs| in 2)?$/.test(t) || /^no (?:effect|change) (?:on|in) 2$/.test(t) || /^no relation$/.test(t)) return 'none';
    if (/^1 (?:is )?not related (?:to|with) 2$/.test(t)) return 'nr';
    /* "Increase/decrease in item 1 will not increase/decrease item 2" */
    if (/^increase\s*\/\s*decrease in 1 (?:will|does) not (?:increase\s*\/\s*decrease|affect|change) 2$/.test(t)) return 'none';
    if (/^increase$/.test(t)) return 'up';
    if (/^decrease$/.test(t)) return 'down';
    var one = '(?:1|i|first|a)', two = '(?:2|ii|second|b)';
    var gt = '(?:>|is greater than|greater than|is more than|more than|is higher than|higher than|is larger than|larger than)';
    var lt = '(?:<|is less than|less than|is lower than|lower than|is smaller than|smaller than)';
    if (new RegExp('^' + one + '\\s*' + gt + '\\s*' + two + '$').test(t) || new RegExp('^' + two + '\\s*' + lt + '\\s*' + one + '$').test(t)) return '>';
    if (new RegExp('^' + one + '\\s*' + lt + '\\s*' + two + '$').test(t) || new RegExp('^' + two + '\\s*' + gt + '\\s*' + one + '$').test(t)) return '<';
    if (new RegExp('^' + one + '\\s*(?:=|is equal to|equal to|equals)\\s*' + two + '$').test(t) || new RegExp('^' + one + ' and ' + two + ' are (?:equal|the same)$').test(t) || /^(?:both )?equal$/.test(t)) return '=';
    if (/^(?:increase\s*\/\s*)?direct(?: relationship)?$/.test(t)) return 'up';
    if (/^(?:decrease\s*\/\s*)?(?:inverse|indirect)(?:\s*\/\s*indirect)?(?: relationship)?$/.test(t)) return 'down';
    if (/^no (?:consistent )?(?:relationship|effect|change)(?:\s*\/\s*no (?:relationship|effect|change))?$/.test(t)) return 'none';
    var vr = /^(?:an? )?(?:increase in 1|increasing 1|1 increases?)\b(.*)$/.exec(t) || /^(no change in 2)$/.exec(t);
    if (vr) {
      var rest = vr[1];
      if (/no (?:change|effect)|not (?:change|affect)|unchanged|does not|no relationship/.test(rest)) return 'none';
      if (/\b2\b|$/.test(rest) && /decreas|lower|reduc/.test(rest)) return 'down';
      if (/increas|rais|higher/.test(rest)) return 'up';
    }
    if (/^direct(?: relationship)?$/.test(t) || /increase in 1 (?:is followed by an?|will|increases?) ?(?:increase|increases?)(?: in)? ?2?$/.test(t) || /^1 (?:increases|↑),? 2 (?:increases|↑)$/.test(t)) return 'up';
    if (/^(?:inverse|indirect|inverse\/indirect)(?: relationship)?$/.test(t) || /increase in 1 (?:is followed by an?|will|increases?) ?(?:decrease|decreases?)(?: in)? ?2?$/.test(t) || /^1 (?:increases|↑),? 2 (?:decreases|↓)$/.test(t)) return 'down';
    if (/^no (?:consistent )?(?:relationship|effect|change)$/.test(t) || /1 (?:has|will have) no (?:effect|change|relationship)/.test(t) || /increase in 1 (?:will have no change in|does not change|has no effect on) 2$/.test(t) || /^1 has no effect ?\/? ?relationship (?:to|on|with) 2$/.test(t)) return 'none';
    return '';
  }
  var QC_LEAD = /^\s*(?:\d{1,3}\s*[.)]\s*)?(?:(?:quantitative\s+(?:comparisons?|relationships?|analysis)|variation\s+relationships?|variable\s+relationships?|inverse,?\s*direct,?\s*or\s+no\s+relationship|relationship|qc|vr)\b\.?|q\.\s*c\.?|v\.\s*r\.?)\s*(?:q\s*\d+\s*[.:]?)?\s*(?:[:—–-]\s*)?/i;
  /* Keep short subscripts when the stem is flattened to plain text: C<sub>ss</sub> → Cₛₛ */
  var QC_SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ', '+': '₊', '-': '₋' };
  function qcKeepSub(stem) {
    return String(stem == null ? '' : stem).replace(/<sub>\s*([^<]{1,6}?)\s*<\/sub>/gi, function (m, t) {
      var o = t.toLowerCase().split('').map(function (ch) { return QC_SUB[ch]; });
      return o.every(Boolean) ? o.join('') : '_' + t;
    });
  }
  function qcStem(stem, kind) {
    stem = qcKeepSub(stem);
    var s = qcPlain(stem);
    s = s.replace(/^\s*\d{1,3}\s*(?:[-–]\s*\d{1,3})?\s*[.)]\s*/, '').replace(QC_LEAD, '').replace(QC_LEAD, '');
    /* the stock VR question with bracketed markers: "how does an increase in (1) affect (2)?" */
    s = s.replace(/\bhow does an? (?:increase|change|rise) in (?:item\s*)?\(\s*1\s*\) (?:affect|change|influence) (?:item\s*)?\(\s*2\s*\)\s*\??/ig, ' ')
      .replace(/\bwhat happens to (?:item\s*)?\(\s*2\s*\) (?:when|if|as) (?:item\s*)?\(\s*1\s*\) (?:increases|rises)\s*\??/ig, ' ')
      .replace(/\b(?:if|when|as) (?:item\s*)?\(\s*1\s*\) (?:increases|rises),? what happens to (?:item\s*)?\(\s*2\s*\)\s*\??/ig, ' ').replace(/\s+/g, ' ').trim();
    /* Dec 25: legends spelled out in words: "Write A if an increase in 1 is followed by an increase in 2. B if …", "D if 1 is not related to 2" */
    s = s.replace(/(?:\b(?:write|shade|mark|choose)\s+)?\b[a-d]\s+if\s+(?:an?\s+)?increase\s+in\s+1\b.*?\b2\b\s*[.,;]?/ig, ' ')
      .replace(/(?:\b(?:write|shade|mark|choose)\s+)?\b[a-d]\s+if\s+1\s+(?:is\s+)?not\s+related\s+(?:to|with)\s+2\b\s*[.,;]?/ig, ' ')
      .replace(/\bcompare the expected effects of the two drugs on the indicated parameter\.?/ig, ' ').replace(/\s+/g, ' ').trim();
    /* answer-key legends: "(A = 1>2, B = 2>1, C = equal)", "Shade A: 1>2, …", "WRITE A if 1>2 …" */
    s = s.replace(/\((?:[^()]*\b[a-d]\s*(?:=|:|if)\s*[^()]*){2,}\)\s*:?\s*/ig, ' ');
    s = s.replace(/^(?:shade|write|choose|mark)\b[^]*?(?:cannot be determined|1\s*=\s*2|equal|no (?:effect|relation(?:ship)?|change))\s*[.,;:]?\s*/i, '');
    /* "1. Lipid solubility; 2. Potency" and "1 dose → 2 level of block" */
    s = s.replace(/^\s*1\s*[.)]\s+(.+?)\s*[;,]?\s+2\s*[.)]\s+(.+)$/, '(1) $1 (2) $2').replace(/^\s*1\s+(.+?)\s*(?:→|->)\s*2\s+(.+?)\s*:?\s*$/, '(1) $1 (2) $2');
    /* Answer legends anywhere in the stem: "A. If 1>2 B. If 1<2 C. If 1=2", "Choose A if (1) > (2), …" */
    s = s.replace(/\b(?:choose|write|shade|mark)\b[^.]*?\(\s*1\s*\)\s*[<>=]\s*\(\s*2\s*\)[^.]*\.?/ig, ' ')
      .replace(/(?:^|\s)[a-d]\s*[.:)=-]?\s*(?:if\s+)?(?:item\s*(?:no\.?\s*)?#?\s*)?[12]\s*(?:>|<|=|is greater than|is less than|is equal (?:to|than))\s*(?:item\s*(?:no\.?\s*)?#?\s*)?[12]\b\s*[,;.]?(?:\s*(?:and|or)\b)?/ig, ' ')
      .replace(/(?:^|\s)[a-d]\s*[.:)=-]?\s*(?:if\s+)?(?:item\s*(?:no\.?\s*)?#?\s*)?[12]\s*(?:>|<|=|is greater than|is less than|is equal (?:to|than))\s*(?:item\s*(?:no\.?\s*)?#?\s*)?[12]\b\s*[,;.]?(?:\s*(?:and|or)\b)?/ig, ' ')
      .replace(/\.?\s*(?:choose\s+)?1\s*[<>]\s*2\s*,\s*1\s*[<>]\s*2\b.*$/i, '')
      .replace(/\b(?:write|shade|choose|mark)\s*(?=\s|$)/ig, ' ').replace(/\s+/g, ' ').trim();
    s = s.replace(/\s*\ba\.\s*1\s*>\s*2\b.*$/i, '');
    s = s.replace(/^\s*(?:in|for)\s+/i, function (m) { return m; }).replace(/^\s*\d{1,3}\s*[.)]\s+/, '').trim();
    /* Generic legends ("A - if item 1 is > than item 2 …", "D. They cannot be compared") */
    s = s.replace(/(?:^|\s)[a-d]\s*(?:[-–—:.=)]|\bif\b)\s*(?:if\s+)?(?:item\s*(?:no\.?\s*)?)?1\)?\s*(?:is\s*)?(?:[<>=]|greater|less|more|equal|has no relationship|no relationship|and 2\)? are equal)[^()]*?(?:item\s*(?:no\.?\s*)?)?2\)?(?:\s*are equal)?(?=\s|$)[,;.]?/ig, ' ')
      .replace(/(?:^|\s)[a-d]\s*[-–—:.)]\s*(?:if\s+)?(?:they|items?)?\s*cannot be (?:compared|determined)[.,;]?/ig, ' ')
      .replace(/(?:^|\s)[a-d]\s*[-–—:.)]\s*(?:an\s+)?increase in (?:item\s*)?1\b[^.]*?\b2\b[.,;]?/ig, ' ')
      .replace(/\bwith other determinants fixed[^.]*\.?/ig, ' ').replace(/\bidentify the relationship in words\.?/ig, ' ')
      .replace(/\bhow does an? (?:increase|change|rise) in (?:item\s*)?1 (?:affect|change) (?:item\s*)?2\s*\??/ig, ' ').replace(/^\s*(?:variation\s+relationships?|quantitative\s+comparisons?|qc|vr)\s*[:—–-]*\s*/i, '')
      .replace(/\s+/g, ' ').trim();
    /* Other item markers: A) B), (A) (B), (a) (b), (3) (4) */
    if (!/\(\s*1\s*\)/.test(s)) {
      var mk = [[/\(\s*a\s*\)/i, /\(\s*b\s*\)/i], [/(?:^|\s)a\)\s*/i, /(?:^|\s)b\)\s*/i], [/\(\s*3\s*\)/, /\(\s*4\s*\)/], [/(?:^|\s)a\.\s+/i, /(?:^|\s)b\.\s+/i]];
      for (var mi = 0; mi < mk.length; mi++) if (mk[mi][0].test(s) && mk[mi][1].test(s)) { s = s.replace(mk[mi][0], ' (1) ').replace(mk[mi][1], ' (2) ').replace(/\s+/g, ' ').trim(); break; }
    }
    /* "Prompt / X / 2) Y" on separate lines */
    var lines = String(stem || '').replace(/<br\s*\/?>/gi, '\n').split(/\n+/).map(qcPlain).map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    if (!/\(\s*1\s*\)/.test(s) && lines.length >= 3 && /^2\s*[.)]\s*\S/.test(lines[lines.length - 1]) && !/^\(?\s*2/.test(lines[lines.length - 2])) {
      s = lines.slice(0, -2).join(' ').replace(QC_LEAD, '') + ' (1) ' + lines[lines.length - 2].replace(/^1\s*[.)]\s*/, '') + ' (2) ' + lines[lines.length - 1].replace(/^2\s*[.)]\s*/, '');
    }
    var mm;
    /* "Quantitative comparison of (1) X versus (2) Y for: Z" and
       "Compare first- versus second-generation H1 antagonists for: Z" */
    if ((mm = /^\s*(?:(?:quantitative(?:ly)?\s+compar(?:e|ison)\s+)?of\s+|compare\s+)(?:\(\s*1\s*\)\s*)?(.+?)\s+(?:versus|vs\.?)\s+(?:\(\s*2\s*\)\s*)?(.+?)(?:\s+(?:for|regarding|in terms of|according to)\s*|\s*\([^()]*\)\s*):\s*(.+)$/i.exec(s))) {
      var c1 = mm[1], c2 = mm[2];
      if (/-$/.test(c1)) c1 = c1 + c2.replace(/^[^-\s]+-/, '');
      return qcDone(mm[3], c1, c2, kind);
    }
    /* "Compare 1st generation vs 2nd generation H1 antagonists BLOCKADE OF AUTONOMIC RECEPTORS" (key already stripped) */
    if ((mm = /^\s*[Cc]ompare\s+(.+?)\s+(?:vs\.?|versus)\s+(.+?)\s+([A-Z][A-Z0-9 ,\/-]{4,})$/.exec(s))) return qcDone(mm[3].charAt(0) + mm[3].slice(1).toLowerCase(), mm[1], mm[2], kind);
    /* "Item 1: X. Item 2: Y. If item 1 increases …" */
    if ((mm = /item\s*1\s*:\s*(.+?)\.\s*item\s*2\s*:\s*(.+?)\.\s*(.*)$/i.exec(s))) return qcDone(mm[3], mm[1], mm[2], kind);
    /* "if X increases, what happens to Y" with no markers */
    if (kind === 'vr' && !/\(\s*1\s*\)/.test(s) && (mm = /^(.*?)\bif\s+(?:the\s+)?(.{2,60}?)\s+(?:increases|rises|is increased),?\s+what happens to\s+(?:the\s+)?(.{2,60}?)\s*(?:,\s*(.*?))?\??$/i.exec(s))) return qcDone([mm[1], mm[4]].filter(Boolean).join(' '), mm[2], mm[3], kind);
    /* "Pharmacokinetics of PTU vs Methimazole — potency" */
    if (kind === 'qc' && !/\(\s*1\s*\)/.test(s) && (mm = /^(?:(.*?)\bof\s+)?([^:;,]{1,40}?)\s+(?:vs\.?|versus)\s+([^:;,—–]{1,40}?)\s*[—–:]\s*(.{2,80})$/i.exec(s))) return qcDone(mm[4], mm[2], mm[3], kind);
    /* "With CL fixed, how does increasing Vd affect half-life?" */
    if (kind === 'vr' && !/\(\s*1\s*\)/.test(s) && (mm = /^(.*?)\bhow does (?:an? )?(?:increasing|increase in|raising|rise in)\s+(?:the\s+)?(.{2,60}?)\s+(?:affect|change|alter|influence)\s+(?:the\s+)?(.{2,60}?)\s*\??$/i.exec(s))) return qcDone(mm[1], mm[2], mm[3], kind);
    if (kind === 'vr' && !/\(\s*1\s*\)/.test(s) && (mm = /^(.*?)\bincreasing\s+(?:the\s+)?(.{2,60}?)\s+(?:changes|has what effect on|affects)\s+(?:the\s+)?(.{2,60}?)(?:\s+how)?\s*\??$/i.exec(s))) return qcDone(mm[1], mm[2], mm[3], kind);
    /* "Vd (1) : t½ (2)" */
    if ((mm = /^\s*((?:(?!\(\s*[12]\s*\)).){1,70}?)\s*\(\s*1\s*\)\s*[:;,]\s*((?:(?!\(\s*[12]\s*\)).){1,70}?)\s*\(\s*2\s*\)\s*\.?$/.exec(s))) return qcDone('', mm[1], mm[2], kind);
    /* "X: Y" pair alone */
    if ((mm = /^\s*:?\s*([^:()]{1,90}?)\s*:\s*([^:()]{1,90}?)\s*$/.exec(s))) return qcDone('', mm[1], mm[2], kind);
    /* "(1) X and (2) Y, how does …" */
    if ((mm = /^(.*?)\(\s*1\s*\)\s*(.+?)\s+and\s+\(\s*2\s*\)\s*(.+?),\s*(.+)$/i.exec(s)) && mm[3].length <= 60) return qcDone(mm[1] + ' ' + mm[4].replace(/how does increasing \(1\) affect \(2\)/i, ''), mm[2], mm[3], kind);
    var m, item1, item2, prompt;
    if (kind === 'vr' && (m = /^(.*?)\bif\s+(.+?)\s*\(\s*1\s*\)\s*(?:increases?|rises)?\b(.*)(?:what happens to|how does(?: the)?|happens to|\bon|\bin)\s+(.+?)\s*\(\s*2\s*\)/i.exec(s))) {
      /* keep any condition between the two items ("…solely from increased Vd while clearance stays constant") */
      var mid = m[3].replace(/^[\s,;]+|[\s,;]+$/g, '').replace(/\b(?:what|how)\s*$/i, '').replace(/[\s,;]+$/g, '');
      prompt = [m[1].replace(/[\s,;]+$/, ''), mid].filter(Boolean).join('; '); item1 = m[2]; item2 = m[4];
    }
    else if (/\(\s*1\s*\)\s*(?:vs\.?|versus|and|or)\b/i.test(s) && (m = /^(.*?)\s*\(\s*1\s*\)\s*(?:vs\.?|versus|and|or)\s+(.+?)\s*\(\s*2\s*\)\s*(.*)$/i.exec(s))) {
      var head = m[1], cut = -1, sepLen = 0;
      [':', ' — ', ' – ', ' for ', ' to ', ' between ', ' at ', ' of '].forEach(function (sep) { var at2 = head.toLowerCase().lastIndexOf(sep); if (at2 > cut) { cut = at2; sepLen = sep.length; } });
      prompt = (cut >= 0 ? head.slice(0, cut) : '').replace(/^\s*(?:quantitatively\s+)?compare\s+/i, ''); item1 = cut >= 0 ? head.slice(cut + sepLen) : head; item2 = m[2].replace(/^with\s+/i, function (w) { return /\bwith\b/i.test(item1) ? '' : w; });
    }
    else if ((m = /^(.*?)\(\s*(?:1|i)\s*\)\s*(.+?)\s*(?:;|,)?\s*(?:vs\.?|versus|and|with|to|compared with)?\s*\(\s*(?:2|ii)\s*\)\s*(.+?)\.?$/i.exec(s))) { prompt = m[1].replace(/,?\s*(?:quantitatively\s+)?compare\s*$/i, ''); item1 = m[2]; item2 = m[3]; }
    else if ((m = /^(.*?)(?:^|[\s:])1\s*[.)]\s+(.+?)\s+2\s*[.)]\s+(.+)$/i.exec(s))) { prompt = m[1]; item1 = m[2]; item2 = m[3]; }
    else if ((m = /^(.*?)\b([^:;]+?)\s*\(\s*1\s*\)\s*(?:vs\.?|versus|and|compared with)\s*([^:;]+?)\s*\(\s*2\s*\)\s*(.*)$/i.exec(s))) { prompt = m[1] + ' ' + m[4]; item1 = m[2]; item2 = m[3]; }
    else return null;
    return qcDone(prompt, item1, item2, kind);
  }
  function qcDone(prompt, item1, item2, kind) {
    if (kind === 'vr' && /^(?:increases?|decreases?)\b/i.test(String(item1).trim())) return null;
    prompt = String(prompt || '')
      .replace(/\b(?:write|shade|choose|mark)\b.*?(?:(?:item\s*)?1\s*=\s*(?:item\s*)?2|equal|cannot be determined)\s*[.,;:]?/ig, ' ')
      .replace(/\b[a-d]\s*[:=.]\s*(?:if\s+)?(?:item\s*)?[12]\s*[<>=]\s*(?:item\s*)?[12]\b\s*[,;]?/ig, ' ')
      .replace(/\b(?:[a-d]\s*[:=.]\s*)?(?:relationship\s+)?cannot be determined\b\s*[,;.]?/ig, ' ')
      .replace(/\bselect the best matching answer\s*:?/ig, ' ')
      .replace(/\b(?:write\s+)?a\s+if\s+(?:an?\s+)?increas\w*\s+(?:in\s+)?(?:item|parameter)\s*1\b[^.]*\.?/ig, ' ')
      .replace(/\bpredict (?:the )?effect of (?:an? )?increas\w* (?:in )?(?:item|parameter)\s*1 on (?:item|parameter)\s*2\s*:?/ig, ' ')
      .replace(/\bhow does an? (?:increase|decrease|change|rise) in (?:item\s*)?(?:\(\s*)?1(?:\s*\))? (?:affect|change|influence) (?:item\s*)?(?:\(\s*)?2(?:\s*\))?\s*\??/ig, ' ')
      .replace(/\bwhat happens to (?:item\s*)?(?:\(\s*)?2(?:\s*\))? (?:when|if|as) (?:item\s*)?(?:\(\s*)?1(?:\s*\))? (?:increases|rises)\s*\??/ig, ' ')
      .replace(/^\s*(?:variation\s+relationships?|quantitative\s+comparisons?|qc|vr)\s*[:—–-]*\s*/i, '')
      .replace(/^\s*sec(?:tion)?\s+\w+\s+quiz\b\s*[:.]?/i, '')
      .replace(/^\s*\d{1,3}\s*[.)]\s*/, '').replace(/\s+\d{1,3}\s*[.)]\s+/g, ' ')
      .replace(/^\s*(?:quantitatively\s+)?compare\s+/i, '').replace(/\s*[:,]\s*compare\b.*$/i, '')
      .replace(/\s+(?:for|of|in|between|with)\s*$/i, '').replace(/\s+/g, ' ');
    item1 = String(item1).replace(/\s+(?:versus|vs\.?)\s+\w+\s*$/i, '');
    var tidy = function (v) { return String(v || '').replace(/^\s*1\s*[<>=]\s*2\s+/, '').replace(/(?:\s*,)?\s+(?:and|or|vs\.?|versus|compared (?:with|to))\s*$/i, '').replace(/\s*[;.,:?]+\s*$/, '').replace(/^\s*[;.,:]+\s*/, '').trim(); };
    item1 = tidy(item1); item2 = tidy(item2); prompt = tidy(prompt).replace(/\s*(?:compare|quantitatively compare)\s*$/i, '').replace(/^(?:and|or)\s+/i, '');
    /* "(1) GLP-1 agonist versus (2) DPP-4 inhibitor for risk of infection" */
    var fm; if (!prompt && (fm = /^(.{2,40}?)\s+(?:for|regarding|in terms of|with respect to)\s+(.{3,})$/i.exec(item2))) { item2 = fm[1]; prompt = fm[2]; }
    if (kind === 'vr') {
      /* "(1) Plasma protein binding increases; effect on (2) Vd" → the two quantities */
      item1 = item1.replace(/\s+(?:increases?|is increased|rises|goes up)\b.*$/i, '').replace(/;?\s*effect on$/i, '');
      item2 = item2.replace(/^(?:effect on|on)\s+/i, '');
      prompt = prompt.replace(/how does an? (?:increase|decrease|rise) in\s*$/i, '').replace(/^if\b.*$/i, '');
    }
    if (!item1 || !item2 || item1.length > 140 || item2.length > 140 || item1 === item2 || /\(\s*[12]\s*\)/.test(item1 + item2)) return null;
    prompt = prompt.charAt(0).toUpperCase() + prompt.slice(1);
    return { prompt: prompt, item1: item1, item2: item2 };
  }
  var QC_CACHE = typeof WeakMap === 'function' ? new WeakMap() : null;
  /* Choices that name the two items ("PTU > methimazole", "T4 = T3"): read
     which name is item (1) from the stem. */
  function qcNamed(q, raw) {
    var pairs = {}, names = null;
    q.letters.forEach(function (l) {
      var m = /^\s*(?:\(\s*1\s*\)\s*)?(.+?)\s*([<>=])\s*(?:\(\s*2\s*\)\s*)?(.+?)\s*$/.exec(qcPlain(r_(q, l)));
      if (m) pairs[l] = [m[1].toLowerCase(), m[2], m[3].toLowerCase()];
    });
    function r_(q, l) { return q.raw.choices[l]; }
    var ls = Object.keys(pairs); if (ls.length < 3) return;
    var a = pairs[ls[0]][0], b = pairs[ls[0]][2];
    if (!ls.every(function (l) { var p = pairs[l]; return (p[0] === a && p[2] === b) || (p[0] === b && p[2] === a); })) return;
    var st = qcPlain(q.raw.stem).toLowerCase(), ia = st.indexOf(a), ib = st.indexOf(b);
    var stem = qcStem(q.raw.stem, 'qc'), i1 = stem ? stem.item1.toLowerCase() : '';
    var aFirst = i1 ? (i1.indexOf(a) >= 0 || a.indexOf(i1) >= 0) && !(i1.indexOf(b) >= 0) : (ia >= 0 && ib >= 0 && ia < ib);
    if (!aFirst && !(i1 && (i1.indexOf(b) >= 0 || b.indexOf(i1) >= 0)) && !(ia >= 0 && ib >= 0)) return;
    ls.forEach(function (l) {
      var p = pairs[l], op = p[1], leftIs1 = (p[0] === a) === aFirst;
      raw[l] = op === '=' ? '=' : (op === '>') === leftIs1 ? '>' : '<';
    });
  }
  /* "QUANTITATIVE COMPARISON (choose the drug with the greater effect): Dryness of the mouth"
     with the two drugs as choices A and B: (1) is A, (2) is B. */
  function sxQC2(q) {
    if (q.letters.length !== 2 || q.letters[0] !== 'A' || q.letters[1] !== 'B' || (q.key !== 'A' && q.key !== 'B')) return null;
    var st = qcPlain(q.raw.stem);
    if (!/^\s*(?:\d{1,3}\s*[.)]\s*)?(?:(?:quantitative\s+comparisons?|qc)\b|q\.\s*c\.?)/i.test(st)) return null;
    var a = qcPlain(q.raw.choices.A), b = qcPlain(q.raw.choices.B);
    if (!a || !b || a.length > 80 || b.length > 80 || /^(?:true|false|yes|no)$/i.test(a)) return null;
    var pr = st.replace(QC_LEAD, '').replace(/^\(\s*choose[^)]*\)\s*/i, '').replace(/^[\s:—–-]+/, '').replace(/[\s:]+$/, '');
    pr = pr.charAt(0).toUpperCase() + pr.slice(1);
    /* Keep genuine two-choice source items in the QC layout without inventing extra answer choices. */
    return { kind: 'qc', two: true, rel: { A: '>', B: '<' }, by: { '>': 'A', '<': 'B' }, prompt: pr, item1: a, item2: b };
  }
  function sxQC(q) {
    if (!q || q.open || !q.raw || !q.letters) return null;
    if (QC_CACHE && QC_CACHE.has(q)) return QC_CACHE.get(q);
    if (q.letters.length === 2) { var two = sxQC2(q); if (QC_CACHE) QC_CACHE.set(q, two); return two; }
    if (q.letters.length < 3 || q.letters.length > 4) return null;
    var r = q.raw, rel = {}, by = {}, ok = true;
    var raw = {};
    q.letters.forEach(function (l) { raw[l] = qcRelation(r.choices[l]); });
    if (q.letters.some(function (l) { return !raw[l]; })) qcNamed(q, raw);
    var hasQ = q.letters.some(function (l) { return ['>', '<', '='].indexOf(raw[l]) >= 0; });
    q.letters.forEach(function (l) { var v = raw[l]; if (v === 'nr' || (v === 'none' && hasQ)) v = hasQ ? '?' : 'none'; if (!v || by[v]) ok = false; rel[l] = v; by[v] = l; });
    var kind = ok && by['>'] && by['<'] && by['='] && q.letters.length === (by['?'] ? 4 : 3) ? 'qc'
      : ok && by.up && by.down && by.none && q.letters.length === 3 ? 'vr' : '';
    var out = null;
    if (kind && rel[q.key]) {
      var st = qcStem(r.stem, kind);
      if (st) out = { kind: kind, rel: rel, by: by, prompt: st.prompt, item1: st.item1, item2: st.item2 };
      /* a VR item whose stem can't be split into (1) and (2) still keeps one rationale */
      else if (kind === 'vr') q.vrLike = true;
    }
    if (QC_CACHE) QC_CACHE.set(q, out);
    return out;
  }
  /* Which way the item is shown this time: the first attempt as printed, then
     every other round with (1) and (2) traded. */
  function qcFlipped(q, x) { var h = S.h[q.id], n = (h && h.n || 0) - (x ? 1 : 0); return n > 0 && n % 2 === 1; }
  var QC_SHOW = { '>': '(1) > (2)', '<': '(1) < (2)', '=': '(1) = (2)', '?': 'No relation', up: '↑ Increases', down: '↓ Decreases', none: '→ No change' };
  var QC_ORDER = { qc: ['>', '<', '=', '?'], vr: ['up', 'down', 'none'] };
  function qcSwap(kind, rel, flip) { return !flip || kind !== 'qc' ? rel : ({ '>': '<', '<': '>' }[rel] || rel); }
  function qcButtonsList(q, spec, x) {
    var flip = qcFlipped(q, x);
    return QC_ORDER[spec.kind].filter(function (rel) { return spec.by[qcSwap(spec.kind, rel, flip)]; })
      .map(function (rel) { return { shown: rel, letter: spec.by[qcSwap(spec.kind, rel, flip)] }; });
  }
  function qcItems(q, spec, x) { var f = qcFlipped(q, x); return f ? [spec.item2, spec.item1] : [spec.item1, spec.item2]; }
  function qcLegend(q, spec, x) {
    var flip = qcFlipped(q, x), list = qcButtonsList(q, spec, x);
    var words = spec.kind === 'qc' ? { '>': '(1) > (2)', '<': '(1) < (2)', '=': '(1) = (2)', '?': 'no relation' } : { up: '(2) increases', down: '(2) decreases', none: 'no change' };
    return (spec.kind === 'vr' ? 'If (1) increases: ' : '') +
      list.map(function (b, k) { return '<b>' + String.fromCharCode(65 + k) + '</b> ' + esc(words[b.shown]); }).join('<span class="sxQcDot">·</span>');
  }
  function qcHead(q, spec, x) {
    var flip = qcFlipped(q, x), it = qcItems(q, spec, x);
    var h = '<div class="sxQcHead"><span class="sxN">' + (idx + 1) + '.</span><span class="sxQcK">' + (spec.kind === 'qc' ? 'QC' : 'VR') + '</span>' +
      (spec.prompt ? '<span class="sxQcP">' + rich(spec.prompt) + '</span>' : '') + '</div>';
    h += '<div class="sxQcBoxes"><div class="sxQcBox"><span class="sxQcN">(1)</span><span>' + rich(it[0]) + '</span></div>' +
      '<div class="sxQcBox"><span class="sxQcN">(2)</span><span>' + rich(it[1]) + '</span></div></div>';
    h += '<p class="sxQcLeg">' + qcLegend(q, spec, x) + '</p>';
    return h;
  }
  function qcAnswerText(q, spec, x) {
    var flip = qcFlipped(q, x), it = qcItems(q, spec, x), rel = qcSwap(spec.kind, spec.rel[q.key], flip);
    if (spec.kind === 'qc') return rel === '?' ? 'No relationship between ' + rich(it[0]) + ' and ' + rich(it[1]) : rich(it[0]) + ' <b>' + rel + '</b> ' + rich(it[1]);
    return 'If ' + rich(it[0]) + ' increases, ' + rich(it[1]) + ' <b>' + ({ up: 'increases', down: 'decreases', none: 'does not change' }[rel]) + '</b>';
  }
  function sxDisplayedChoiceLetters(q, x) {
    return [q.key].concat(x && !x.ok && x.p !== q.key ? [x.p] : []).filter(function(l) { return q.letters.indexOf(l) >= 0; });
  }
  var QC_RAT_LEAD = /^\s*(?:\*\*)?(?:<u>)?\s*(?:if\s+)?(?:\(?\s*(?:1|i|item\s*1)\s*\)?\s*(?:[<>=]|is\s+(?:greater|less|more|lower|higher)\s+than|and\s+\(?2\)?\s+are\s+equal)\s*\(?\s*(?:2|ii|item\s*2)?\s*\)?|equal|cannot be (?:compared|determined)|can[’']?t tell|they cannot be compared)\s*(?:<\/u>)?\s*(?:\*\*)?\s*[:.—–-]\s*(?:\*\*\s*\*\*)?/i;
  var vrPend = null;
  function qcBody(q, spec, x, ratioPlan) {
    vrPend = null;
    var r = q.raw, list = qcButtonsList(q, spec, x);
    var h = '<div class="sxQcOpts" role="group" aria-label="Answer">' + list.map(function (b, k) {
      var cl = x ? (b.letter === q.key ? ' s-ok' : b.letter === x.p ? ' s-bad' : ' s-dim') : '';
      return '<button class="sxOpt sxQcL' + cl + '" data-l="' + b.letter + '"' + (x ? ' disabled' : '') + ' aria-label="' + String.fromCharCode(65 + k) + ': ' + esc(QC_SHOW[b.shown]) + '">' + String.fromCharCode(65 + k) + '</button>';
    }).join('') + '</div>';
    if (!x) return h;
    if (spec.kind === 'vr') {
      /* VR: the answer line, its rationale and the explanation are drawn
         later as one panel (see vrPanel), so nothing more goes here. */
      var kt = ratioPlan ? ratioPlan.texts[q.key] : r.choiceRationales && r.choiceRationales[q.key];
      vrPend = { ans: qcAnswerText(q, spec, x), why: kt || '' };
      return h + '<span class="sxSrOnly">' + (x.ok ? 'Correct. ' : 'Incorrect. ') + '</span>';
    }
    h += '<span class="sxSrOnly">' + (x.ok ? 'Correct. ' : 'Incorrect. ') + '</span><div class="sxAns">Answer: ' + qcAnswerText(q, spec, x) + '</div>';
    /* One rationale, no header: the key's explanation only. Its leading
       "1 > 2:" / "Equal:" label is dropped, because the answer line above
       already names the two items in the order shown this round. */
    var t = ratioPlan ? ratioPlan.texts[q.key] : r.choiceRationales && r.choiceRationales[q.key];
    t = String(t || '').replace(QC_RAT_LEAD, '');
    if (plain(t)) h += '<div class="sxWhy sxQcWhy rBlocks">' + rationaleRich(t) + '</div>';
    return h;
  }

  /* The file a question was transcribed from. Titles arrive as raw filenames,
     so the extension and the "compressed"/"done" bookkeeping are trimmed and
     the variants of one scan collapse to a single entry. */
  function sourceFile(t) {
    var s = String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
    if (!s) return 'Source not recorded';
    /* Every item taken from the SCSS (Superflex) compilation files under
       one label, however its import described the file. */
    if (/SCSS|SUPERFLEX/i.test(s)) return 'SCSS';
    s = s.replace(/^\[\s*(done|inc|incomplete|wip|ok|new|dup)\s*\]\s*/i, '');
    s = s.replace(/\.(pdf|docx?|jpe?g|png|xlsx?|csv|txt)$/i, '');
    s = s.replace(/[\s_-]*\b(compressed|compiled copy|copy|final|v\d+ copy)\b\s*$/i, '');
    s = s.replace(/[\s_]+$/, '');
    /* Book sources arrive with the edition written several ways in the same
       bank - "16th ed.", "16e", "16th edition" - so they fold to one spelling
       and the same textbook counts once. */
    s = s.replace(/,?\s*\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:e|ed|ed\.|edn|edition)\.?\s*$/i, function (m, n) { return ', ' + n + 'th ed.'; });
    s = s.replace(/\b(1)th ed\.$/, '$1st ed.').replace(/\b(2)th ed\.$/, '$1nd ed.').replace(/\b(3)th ed\.$/, '$1rd ed.');
    s = s.replace(/\b(2[123])th ed\.$/, function (m, n) { return n.slice(-1) === '1' ? n + 'st ed.' : n.slice(-1) === '2' ? n + 'nd ed.' : n + 'rd ed.'; });
    return s || 'Source not recorded';
  }

  // Explicit reviewed worked-solution registry. Markers never supply HTML or change a key.
  var sxWorkedSpecs = {
    'YL2-PHARMA-B2029-SE1-091': {
      source:'PHA_SRC_B2029_SE1_20261006', key:'C', choices:['0.5','0.7','7','1.0'],
      stem:"You were doing your Pharmacology herbal research and found out that Herbal Drug X achieved a Css of 20mg/mL after 10 hours of IV infusion at 100 mg/hr. in your rat subjects. Herbal Drug X follows a first order elimination kinetics. What is the t ½ in hours of Herbal Drug X if its Vd is 50mL:",
      nativePrefix:"**1. Clearance**\nCL = R₀ ÷ Cₛₛ\nCL = (100 mg/h) ÷ (20 mg/mL) = 5 mL/h\n\n**2. Elimination half-life**\nt₁⁄₂ = (ln 2 × Vd) ÷ CL\nt₁⁄₂ = (0.693 × 50 mL) ÷ (5 mL/h) = 6.93 h ≈ 7 h\n\n",
      legacy:'If Css = 20 mg/mL and infusion rate = 100 mg/hr, CL = 5 mL/hr; t½ = 0.693 × 50/5 = 6.93 hr.',
      rendered: function () {
        var math=function(label, body){return '<div class="sxWorkedMath" role="group" tabindex="0" aria-label="'+esc(label)+'"><math display="block" aria-hidden="true">'+body+'</math></div>';};
        return '<ol class="sxWorkedSteps"><li><p>Calculate clearance from the infusion rate and the stated steady-state concentration.</p>'+
          math('Clearance equals infusion rate divided by steady-state concentration: 100 milligrams per hour divided by 20 milligrams per milliliter equals 5 milliliters per hour.',
            '<mi>CL</mi><mo>=</mo><mfrac><mtext>infusion rate</mtext><msub><mi>C</mi><mtext>ss</mtext></msub></mfrac><mo>=</mo><mfrac><mtext>100 mg/h</mtext><mtext>20 mg/mL</mtext></mfrac><mo>=</mo><mtext>5 mL/h</mtext>')+
          '</li><li><p>Use clearance and the volume of distribution to calculate the half-life.</p>'+
          math('Half-life equals zero point six nine three times volume of distribution divided by clearance: 0.693 times 50 milliliters divided by 5 milliliters per hour equals 6.93 hours, about 7 hours.',
            '<msub><mi>t</mi><mtext>1/2</mtext></msub><mo>=</mo><mfrac><mrow><mi>ln</mi><mo>(</mo><mn>2</mn><mo>)</mo><mo>×</mo><msub><mi>V</mi><mi>d</mi></msub></mrow><mi>CL</mi></mfrac><mo>=</mo><mfrac><mrow><mn>0.693</mn><mo>×</mo><mtext>50 mL</mtext></mrow><mtext>5 mL/h</mtext></mfrac><mo>=</mo><mtext>6.93 h</mtext><mo>≈</mo><mtext>7 h</mtext>')+
          '</li></ol>';
      }
    }
  };
  function sxWorkedFor(q, answered) {
    if (!answered || !q || q.open || q.ty === 'True or False' || typeof q.id !== 'string' || !Object.prototype.hasOwnProperty.call(sxWorkedSpecs,q.id)) return null;
    var spec=sxWorkedSpecs[q.id], r=q.raw;
    if (!r || q.key!==spec.key || q.letters.join('')!=='ABCD') return null;
    var norm=function(v){return String(v||'').normalize('NFKC').replace(/\s+/g,' ').trim();};
    if (norm(r.stem)!==norm(spec.stem) || !spec.choices.every(function(value,i){return norm(r.choices[q.letters[i]])===value;})) return null;
    var source=r.sourceId||r.sourceID||r.Source_ID;
    if(source && source!==spec.source) return null;
    return spec;
  }
  function sxWorkedRationale(value, spec) {
    if(!spec) return rationaleRich(value);
    var src=String(value||'').replace(/\r\n/g,'\n');
    if (src.indexOf(spec.nativePrefix)===0) return spec.rendered()+rationaleRich(src.slice(spec.nativePrefix.length));
    if(src.indexOf(spec.legacy)>=0 && src.indexOf(spec.legacy)===src.lastIndexOf(spec.legacy)){
      var ix=src.indexOf(spec.legacy);
      return rationaleRich(src.slice(0,ix))+spec.rendered()+rationaleRich(src.slice(ix+spec.legacy.length));
    }
    return spec.rendered()+rationaleRich(value);
  }
  var sxExactMathLines = {"YL2-PHARMA-B2029-SE1-089":{"stem":"After reaching a TC of 100 mg/mL, and infusion is discontinued. 10hrs post infusion the plasma concentration is 25mg/mL. The half-life is:","choices":["5 hours","8 hours","10 hours","12 hours"],"key":"A","source":"PHA_SRC_B2029_SE1_20261006","body":"**1. Count the halvings**\n100 mg/mL → 50 mg/mL → 25 mg/mL\n\nThat’s two elimination half-lives in 10 hours after the infusion stops.\n\n**2. Divide the elapsed time**\nt₁⁄₂ = 10 h ÷ 2 = 5 h\n\n**Answer: A (5 hours).** This uses first-order elimination after stopping the infusion.","eqs":[["100 mg/mL → 50 mg/mL → 25 mg/mL","Concentration falls from 100 to 50 to 25 milligrams per milliliter.","<mtext>100 mg/mL</mtext><mo>→</mo><mtext>50 mg/mL</mtext><mo>→</mo><mtext>25 mg/mL</mtext>"],["t₁⁄₂ = 10 h ÷ 2 = 5 h","Half-life: 10 hours divided by 2 equals 5 hours.","<msub><mi>t</mi><mtext>1/2</mtext></msub><mo>=</mo><mfrac><mtext>10 h</mtext><mn>2</mn></mfrac><mo>=</mo><mtext>5 h</mtext>"]]},"YL2-PHARMA-B2029-SE1-092":{"stem":"The proportionality factor that relates to a dose given to achieve target concentration immediately is:","choices":["Apparent volume of distribution (Vd)","Elimination half-life (t1/2)","Steady-state concentration (Css)","Clearance (Cl)"],"key":"A","source":"PHA_SRC_B2029_SE1_20261006","body":"**Medically reviewed study answer: A (apparent volume of distribution).** Vd relates the amount of drug in the body to its measured plasma concentration.\n\n**IV loading dose**\nLoading dose = Vd × target plasma concentration\n\n**Extravascular loading dose**\nLoading dose = (Vd × target plasma concentration) ÷ F\n\nF is systemic bioavailability. Clearance governs the maintenance-dose rate; half-life governs the time to reach steady state.","eqs":[["Loading dose = Vd × target plasma concentration","IV loading dose equals volume of distribution times target plasma concentration.","<mtext>Loading dose</mtext><mo>=</mo><msub><mi>V</mi><mi>d</mi></msub><mo>×</mo><mtext>target plasma concentration</mtext>"],["Loading dose = (Vd × target plasma concentration) ÷ F","Extravascular loading dose equals volume of distribution times target plasma concentration, divided by bioavailability.","<mtext>Loading dose</mtext><mo>=</mo><mfrac><mrow><msub><mi>V</mi><mi>d</mi></msub><mo>×</mo><mtext>target plasma concentration</mtext></mrow><mi>F</mi></mfrac>"]]}};
  function sxOptInEquationLines(value,q,answered,fallback) {
    if(!answered||!q||q.open||q.ty==='True or False'||!Object.prototype.hasOwnProperty.call(sxExactMathLines,q.id))return fallback(value);
    var spec=sxExactMathLines[q.id],r=q.raw;
    if(!r||r.stem!==spec.stem||String(value||'').replace(/\r\n/g,'\n')!==spec.body||q.key!==spec.key||q.letters.length!==spec.choices.length||
      !spec.choices.every(function(c,i){return c===r.choices[q.letters[i]];}))return fallback(value);
    var source=r.sourceId||r.sourceID||r.Source_ID;
    if(source&&source!==spec.source)return fallback(value);
    var lines=spec.body.split('\n'), result=[], pending=[];
    lines.forEach(function(line){
      var hit=spec.eqs.find(function(formula){return formula[0]===line;});
      if(!hit){pending.push(line);return;}
      if(pending.length){result.push(fallback(pending.join('\n')));pending=[];}
      result.push('<div class="sxWorkedMath" role="group" tabindex="0" aria-label="'+esc(hit[1])+'"><math display="block" aria-hidden="true">'+hit[2]+'</math></div>');
    });
    if(pending.length)result.push(fallback(pending.join('\n')));
    return result.join('');
  }
  /* Typed questions whose scanned picture only repeats the text. */
  var SX_NO_QFIG = {"SF26-P0059-N63-b80f60": 1, "SF26-P0059-N60-e699ce": 1, "SF26-P0059-N61-862e74": 1, "SF26-P0059-N62-34b7f9": 1, "SF26-P0056-N54-938e61": 1, "SF26-P0057-N55-186551": 1, "SF26-P0057-N56-1a35d6": 1, "SF26-P0037-N56-60-GROUP": 1, "SF26-P0065-N77-bf098d": 1, "SF26-P0065-N78-3341ac": 1, "SF26-P0066-N79-7d69ae": 1, "SF26-P0067-N80-f406a7": 1, "SF26-P0105-N30-6088a9": 1, "SF26-P0105-N32-41865b": 1, "SF26-P0154-SETA2015-Q49-VISUAL": 1, "SF26-P0154-SETA2015-Q50-VISUAL": 1, "SF26-P0154-SETA2015-Q51-VISUAL": 1, "SF26-P0155-SETA2015-Q52-VISUAL": 1, "SF26-P0155-SETA2015-Q53-VISUAL": 1, "SF26-P0155-SETA2015-Q54-VISUAL": 1, "SF26-P0155-SETA2015-Q55-VISUAL": 1, "SF26-P0032-N37-b8af86": 1};
  /* Explanation pictures checked by eye and found not to explain that question's answer (Dec 24). */
  var SX_NO_REF = {"B2028-FINAL-RECALL-P286-Q06":"1KgT4uVIFkfp,1ZwrqQVcKeWc","B2028-FINAL-RECALL-P287-Q04":"11pi5_ODc2ZZ,14itMKx6ngas","PHA-B2029-RECALL-20261116-HTNA-10":"11L46ZDnKDoC","PHA-B2029-RECALL-20261116-HTNA-6":"1WqVIhSbNgoT","PHA-B2029-RECALL-20261116-HTNA-7":"1WqVIhSbNgoT","PHA-B2029-RECALL-20261116-HTNA-8":"19A0AOyZzR8I","PHA-B2029-RECALL-20261116-HTNA-9":"19A0AOyZzR8I","PHA-B2029-S2-LE2-20261110-Q002":"12WT9-uQ6cg6","PHA-B2029-S2-LE2-20261110-Q003":"1G76C-4--CgH","PHA-B2029-S2-LE2-20261110-Q006":"18ZoRXVdNEVv","PHA-B2029-S2-LE2-20261110-Q008":"1SyXq2ZYrum4","PHA-B2029-S2-LE2-20261110-Q010":"1nAxwKom9ev4","PHA-B2029-S2-LE2-20261110-Q012":"1m85R02Tugp9","PHA-B2029-S2-LE2-20261110-Q020":"1fg1LLuxQSI1","PHA-B2029-S2-LE2-20261110-Q033":"1KxWzdlNCGkP","PHA-B2029-S2-LE2-20261110-Q035":"1mUWuhpcF3cn","PHA-B2029-S2-LE2-20261110-Q037":"1Mmce9t0Lfjj,1g8mMzVtTZS_","PHA-B2029-S2-LE2-20261110-Q038":"1yWOPhQi_7Sf","PHA-B2029-S2-LE2-20261110-Q039":"10QG6_pI6MkZ","PHA-B2029-S2-LE2-20261110-Q040":"10NBfK1lPzWE","PHA-B2029-S2-LE2-20261110-Q042":"1JE2LsS_DZFq,1Z4gsRbdd6aq","PHA-B2029-S2-LE2-20261110-Q043":"1ie8VF5DXYmW","PHA-B2029-S2-LE2-20261110-Q045":"1B1VSEThgjg5","PHA-B2029-S2-LE2-20261110-Q053":"1bFvt-HmDV5X","PHA-B2029-S2-LE2-20261110-Q054":"1BY5pw0d92-2,1wDMrr2XTk5-","PHA-B2029-S2-LE2-20261110-Q056-060":"1VfOhKpDgiHN","PHA-DIU-OCR-20261105-P0604-Q040":"1rbhuZWMgBLB","PHA-FULL-P1567-Q1-91EB8999":"13qHfg5xYnWq,14-Vwp_VnhOp","PHA-FULL-P1567-Q2-F5717BE6":"18Sqdn8TEEOC,1FFopZ6SMgEo,1uecSa_5bb7c","PHA-FULL-P1567-Q4-F42BA011":"18jtdEA_8BpP","PHA-FULL-P1695-Q37-9C7BB8FE":"1twBtDC_qLDM","PHA-FULL-P1780-Q51-AC4751D0":"1kSEcOjqlzvV","PHA-FULL-P1843-Q93-D4563DB9":"12at9eMyOKjN,1pOig6kmt08f","PHA-FULL-P1843-Q95-5B2A60F6":"1SINx3QJ_mlI,1mwukFKi-LuU","PHA-NATIVE-P0369-T00-R008-Q5":"1m8Mfub36g92","PHA-NATIVE-P0825-T01-R006-Q6":"19CCcwhFEijC","PHA-NATIVE-P0833-T00-R001-Q40":"17r1zni9RfIp,1pCRPk5CFsUA","PHA-NATIVE-P1444-T00-R006-Q52":"10Z8w46QIr9b","PHA-NATIVE-P1449-T01-R002-Q62":"1FwRhER25eNF,1twBtDC_qLDM","PHA-NATIVE-P1476-T00-R004-Q57":"1ZKfW2auBWm9","PHA-NATIVE-P1611-T00-R003-Q95":"1FJheSg0bvYH","PHA-NATIVE-P1928-T01-R003-Q2":"16C5IsWbp1M2","PHA-OCR31-P1588-Q10-854BD547":"14GVakj4paHT,1HJy35a-1MO5","PHA-REC-P0313-Q14-B9727EA9":"1_8MqkoWRzD8,1mwukFKi-LuU","PHA-REC-P0314-Q15-642B6E6D":"14qFEC7gcsDt,1bwraZ29-mqv","PHA-REC-P0369-Q7-2ADCEDDC":"1gka5WnjSLCT","PHA-REC-P0406-Q12-39CC55C1":"1BV_UpsUOGE_","PHA-REC-P0510-Q94-C4CEAF78":"1w2Kiyzwp37f","PHA-REC-P0510-Q95-E538C2BE":"1FwRhER25eNF","PHA-SCSS-DIU-P0406-9":"10ZJSWIow-Q6","PHA-SCSS-DIU-P0661-60":"1rbhuZWMgBLB","PHA-SF26-S2-DIU-Q009":"1fOaBjOugj7b","PHA-SF26-S2-HTN-Q006":"1PJ0F_SRH7rB","PHA-SF26-S2-HTN-Q008":"1ufpzD-s5dyV","PHA-SX-2028-LE1-S2-Q018":"1rm4ZNx6Rmin","PHA-SX-2028-LE1-S2-Q026":"1rm4ZNx6Rmin","PHA-SX-B24-ANG-Q022":"1Q1FyspX2x3O","PHA-SX-B24-ANG-Q027":"10W_zRmb3CQO","PHA-SX-B24-DIU-Q028":"17kKkz2A6Anf","PHA-SX-B24-HF-Q018":"1CWvWyiglj8y","PHA-SX-B24-HTN-Q004":"13ESU8PRkNL6","PHA-SX-B24-HTN-Q020":"10pdWDWYX8w4","PHA-SX-B24-HTN-Q036":"1_dhLfn035nG","PHA-SX-B24-LE2-Q024":"17kKkz2A6Anf","PHA-VIS31-P1636-Q48":"1bDdGcDVBt7c","PHA-YL2-S2-20261022-A28-05B":"1ZY4unzMoGu-","PHA-YL2DOC-ANG-UNK-UNK-TF-Q02":"1AgiZE80ff2F,1dcupv46De9e,1ePA9vVrhayJ","PHA-YL2DOC-ANG-UNK-UNK-TF-Q05":"1QJFzZFYDKyP","PHARMA-TGC29-S1-P021-Q63":"1hNjxiUZdwHh","PHARMA-TGC29-S1-P023-Q74":"1Kzohk9YXy9n","PHARMA-TGC29-S1-P029-Q89":"1QOoPLtnA51-","PHARMA-TGC29-S2-P035-Q6":"1fjQtS2vGIuj","PHARMA-TGC29-S2-P038-Q13":"1-NHG35YnjUK","PHARMA-TGC29-S2-P039-Q15":"1TgAaS9A6Ev0,1iAiEjYR3kG7","PHARMA-TGC29-S2-P047-Q25":"1P3KE41_Vt3m","PHARMA-TGC29-S2-P055-Q34":"1yA2lSpqkcOS","PHARMA-TGC29-S2-P066-Q60":"1SyyNgtscb8G","PHARMA-TGC29-S2-P066-Q61":"1T_1PIs1kpPL","PHARMA-TGC29-S2-P066-Q62":"1wMd35NrQvZ6","PHARMA-TGC29-S2-P067-Q63":"1T_1PIs1kpPL","PHARMA-TGC29-S2-P067-Q65":"1MMllEbRPOey","PHARMA-TGC29-S2-P069-Q70":"1eJFsi3VwXaa","PHARMA-TGC29-S2-P070-Q72":"13v7jQ2DScBt","PHARMA-TGC29-S2-P070-Q74":"1LqEA-yZzEGW,1MMllEbRPOey,1zN1iEm1UQcF","PHARMA-TGC29-S2-P071-Q76":"1GGbAKlNm5TO","PHARMA-TGC29-S2-P071-Q79":"10YEpsuW4Kf3","PHARMA-TGC29-S2-P072-Q81":"1ON2hUSfkMBf,1r_lsDJoUg3t","PHARMA-TGC29-S2-P072-Q82":"1dhIsnIsvvex","PHARMA-TGC29-S2-P072-Q83":"1BMw1jgF9seB,1s2pD5YJjHTb","PHARMA-TGC29-S2-P073-Q84":"19GgspRamYH1,1uwGIOHjHi4W","PHARMA-TGC29-S2-P073-Q85":"1uanREsXMRw8","PHARMA-TGC29-S2-P073-Q87":"1gxM4gimQtpr","PHARMA-TGC29-S2-P074-Q88":"12nzJDcwNMqY","PHARMA-TGC29-S2-P074-Q89":"1QOoPLtnA51-","PHARMA-TGC29-S2-P074-Q90":"1MY07dQmQZKw,1ZTXphL7qaHm,1xxr5d5M5z0E","PHARMA-TGC29-S4-P108-Q12":"1GcKUkYhViC3","PHARMA-TGC29-S4-P109-Q15":"1HydUXdIJ6Kj","PHARMA-TGC29-S4-P109-Q16":"1nZeBvEvi52w","PHARMA-TGC29-S4-P109-Q17":"1nZeBvEvi52w","PHARMA-TGC29-S4-P110-Q22":"1U0zY5Jx_L3v","PHARMA-TGC29-S4-P111-Q24":"1QJxBNDZn7IV","PHARMA-TGC29-S4-P111-Q26":"1lWXlUMc2HE-","PHARMA-TGC29-S4-P112-Q29":"1SuvWDOt0KjE","PHARMA-TGC29-S4-P112-Q30":"1mwXFadc1i5G","PHARMA-TGC29-S4-P113-Q31":"1QJxBNDZn7IV","PHARMA-TGC29-S4-P113-Q32":"1mwXFadc1i5G","PHARMA-TGC29-S4-P113-Q33":"1Q1FyspX2x3O,1dWRt6EFJoiY","PHARMA-TGC29-S4-P113-Q34":"1Du3p3DGi0di,1YGng2yXsfQr","PHARMA-TGC29-S4-P114-Q37":"19d6rulPjitU,1b3pdCnND5lR","PHARMA-TGC29-S4-P114-Q38":"19d6rulPjitU,1dBG8Ig6ImaN","PHARMA-TGC29-S4-P114-Q40":"19d6rulPjitU,1EHolytTTIJK","PHARMA-TGC29-S4-P116-Q41":"1UA6U9Mk4dUE,1bD5YzV3wLPE,1ksZcHepvuGY","PHARMA-TGC29-S4-P116-Q42":"1foaIPJK3vpg,1qOfA8MS0P6q","PHARMA-TGC29-S4-P117-Q43":"1dWRt6EFJoiY,1mSRaytbSGq6,1pCRPk5CFsUA","PHARMA-TGC29-S4-P118-Q45":"1NiGsKh0rMYG,1dWRt6EFJoiY","PHARMA-TGC29-S4-P118-Q46":"1MEbBpI54Wnv,1o45yrB_4kOq","PHARMA-TGC29-S4-P119-Q48":"1GcKUkYhViC3","PHARMA-TGC29-S4-P119-Q49":"1P64eX4kF6oF,1hew1x7GFc3Y,1if-S0RtcCLP","PHARMA-TGC29-S4-P119-Q50":"1tuc3Rx1iIzF","PHARMA-TGC29-S4-P122-Q63":"1ItdZcu69LX1","PHARMA-TGC29-S4-P124-Q75":"1HydUXdIJ6Kj","PHARMA-TGC29-S4-P124-Q76":"1uLq4FBlDTI9","PHARMA-TGC29-S4-P124-Q77":"1bt2nAq6-opN","PHARMA-TGC29-S4-P125-Q82":"1xtka9CY73Tf","PHARMA-TGC29-S5-P141-Q51":"1xtka9CY73Tf","PHARMA-TGC29-S6-P160-Q37":"12tH-bOI9Lt-","PHARMA-TGC29-S6-P169-Q79":"1Ksfrkap50lA","PHARMA-TGC29-S6-P172-Q93":"1foaIPJK3vpg","PHARMA-TGC29-S6-P172-Q94":"1SsNnXPLf0H2","PHARMA-TGC29-S7-P177-Q13":"1qykPxBvq5h5","PHARMA-TGC29-S7-P182-Q58":"1QcWTJL0U8jy,1lbPbavu8uWk","SCSS-2009OCT23-SETC-P0607-Q066-SOURCEONLY":"1if-S0RtcCLP,1o1rE3yTedbi","SCSS-2010OCT13-2SHIFT-P0593-Q042-PHOTO-SOURCEONLY":"1uM9pdQ3xQyW","SCSS-2015DEC11-SETA-P2436-Q07-VISUALRECON":"12KMUiGsXAMA","SCSS-2015DEC11-SETA-P2437-Q15-REVIEWONLY":"1BE7falVRq9G","SCSS-2015DEC11-SETA-P2437-Q19-REVIEWONLY":"15M6Jo4mb_Xs,1HJy35a-1MO5,1alOEacBH07u","SCSS-2015DEC11-SETA-P2437-Q20-REVIEWONLY":"1usEaGjbMSTK","SCSS-2015NOV13-SETA-P2432-Q15-REVIEWONLY":"1uubA9HPzfmt","SCSS-2015NOV13-SETA-P2432-Q19-REVIEWONLY":"1DDkVGIVga9s","SCSS-2015NOV13-SETA-P2433-Q25-REVIEWONLY":"12nzJDcwNMqY,1AB3G8OEfbqg","SCSS-2015NOV13-SETA-P2433-Q26-REVIEWONLY":"12nzJDcwNMqY,1DDkVGIVga9s,1mhU2bF1rKel","SCSS-2015NOV13-SETA-P2433-Q35-VISUALRECON":"1fawAEuue_SJ","SCSS-2016DEC13-SETD-P2483-Q14-ORIGINAL-SOURCEONLY":"1mSRaytbSGq6","SCSS-2016DEC13-SETD-P2488-Q72-REVIEWONLY":"1CBk6qJZKKhz","SCSS-2016DEC13-SETD-P2488-Q76-REVIEWONLY":"1LmMBbhClC4l","SCSS-2019MAY24-FINAL-Q50-P1605":"1T39bY7enPTG","SCSS-2019MAY24-FINAL-Q98-P1611":"1GMN9wDLu_qA","SCSS-20261106-P0366-Q006":"1umxMHRQGdIU","SCSS-20261106-P0367-SEC-B-Q004":"1KVROdSFD-eZ","SCSS-20261106-P0368-SEC-B2-Q006":"1mhHViv8eAYE","SCSS-20261106-P0368-SEC-B2-Q008":"1c5ExDIzAUTG","SCSS-20261106-P0369-SEC-C-Q001":"1m8Mfub36g92","SCSS-20261106-P0371-SEC-D-Q005":"1PGpD2rWAIjs","SCSS-20261106-P0371-SEC-D2-Q006":"1zycmq-hnuNN","SCSS-20261106-P0371-SEC-D2-Q008":"1VhZeLsrTsm9","SCSS-AY1718-FINAL-RECALL-B-Q099-P1621":"1gG3NiF-SSPb","SCSS-AY1718-FINAL-RECALL-C-Q059-P1619":"1hWZTiSU1rQC","SCSS-D2021-P1928-ANG-Q02-REVIEWONLY":"16C5IsWbp1M2,1Y0LqyqIQbhd","SCSS-D2021-P1928-ANG-Q05":"1Dret0KpPkTa","SCSS-D2021-P1928-ANG-Q06":"1JEFaK6Pbewo","SCSS-EXAM2005-P1832-Q015-SCANRECON":"1_8MqkoWRzD8","SCSS-EXAM2005-P1832-Q018-SCANRECON":"15SMEEq9GQog,1wmPn-nfm0tJ","SCSS-EXAM2005-P1832-Q023-SCANRECON":"1Q1FyspX2x3O,1ctgdi2I1gJb","SCSS-EXAM2005-P1832-Q024-SCANRECON":"1wuFa8brpGPG,1zIq1AHipQ7a","SCSS-EXAM2006-P1827-Q051-1106":"1P64eX4kF6oF","SCSS-EXAM2006-P1828-Q064-1106":"1GFIQWCdsJXo","SCSS-EXAM2006-P1829-Q070-1106":"1ttguLU_rNLV","SCSS-EXAM2007-P1874-Q014-SCANRECON":"1-fBs8lnK0fO","SCSS-EXAM2007-P1874-Q016-SCANRECON":"1SyyNgtscb8G,1klku8YYHc6A","SCSS-EXAM2007-P1874-Q017-SCANRECON":"1GcKUkYhViC3","SCSS-EXAM2007-P1874-Q019-SCANRECON":"1o1rE3yTedbi","SCSS-EXAM2007-P1874-Q021-SCANRECON":"1HRzHWQGcdh_,1qOfA8MS0P6q","SCSS-FINAL-SETA-P1567-CCB_TF-Q05":"1GA26dXMiMfU","SCSS-HISTANG-P1960-ANTIANGINA_QUIZ09_SECTION_D-Q03B":"1kw7gdJZtbMf","SCSS-HISTANG-P1960-ANTIANGINA_QUIZ09_SECTION_D-Q05B":"1KTNi1Hy7rIt","SCSS-HISTANG-P2091-Q01A-REVIEWONLY":"1AUucl8rSVaX,1HJy35a-1MO5","SCSS-HISTANG-P2091-Q01B-REVIEWONLY":"1AUucl8rSVaX,1Qeyg9pCcfEk","SCSS-HISTANG-P2091-Q01C-REVIEWONLY":"11uOx-TXkjIi,17r1zni9RfIp,1fKyiJBcqgeH","SCSS-HISTANG-P2091-Q03A-REVIEWONLY":"19TApznG_Ydv","SCSS-HISTANG-P2091-Q03C-REVIEWONLY":"1f8BTLgK7Sv0","SCSS-HISTANG-P2091-Q04A-REVIEWONLY":"1xrPuemp93NC","SCSS-HISTANG-P2091-Q04B-REVIEWONLY":"1hV5tTJopteZ","SCSS-HISTANG-P2091-Q05A-REVIEWONLY":"1FQl0BgDMe1U","SCSS-HISTANG-P2091-Q06A-REVIEWONLY":"1_hpcVEezzlI,1u2HJBRw6s7R,1w2Kiyzwp37f","SCSS-HISTANG-P2091-Q06B-REVIEWONLY":"1GGbAKlNm5TO,1VtFwor0Rgct,1byaQ80OWMZw","SCSS-HISTCV-P1962-SECTION_B-Q04A":"1X8_G2WaUciS","SCSS-JES2016-P2354-MC04-REVIEWONLY":"1SfR3Oec-1DV,1cguabB4kTv4,1omgL2hq82r8","SCSS-JES2016-P2362-MC03-REVIEWONLY":"1McxWAOSsIOz,1eJCMDNGAmrB","SCSS-JES2016-P2363-MC01-REVIEWONLY":"1ZJ1MwbHHBd2","SCSS-JES2016-P2364-MATCH-HTN-METOPROLOL-SOURCEONLY":"1_py3SEmgcN3","SCSS-JES2016-P2365-MATCH-O2-ISOSORBIDE_DINITRATE-SOURCEONLY":"1Uit272LsdJN","SCSS-JES2016-P2366-MC01-REVIEWONLY":"1dhIsnIsvvex","SCSS-MIDREMED2011-P1870-Q038-SOURCEONLY":"16Xkl-NYk5C1,1IZba6AnnV7I","SCSS-MIDREMED2011-P1871-Q043-SOURCEONLY":"1omgL2hq82r8","SCSS-ORIGSCAN-P2434-HT-NA-REVIEWONLY":"1gyaV_sLPs9T","SCSS-P0356-Q07-08-COMPOSITE":"1i74umb0WppG,1o45yrB_4kOq,1xUHdXD21sjq","SCSS-P0356-Q09-10-COMPOSITE":"1HRzHWQGcdh_,1hew1x7GFc3Y,1riWA9vhz0JT","SCSS-P0634-2016-SETB-Q11":"1o_kAn6zqGSC","SCSS-P0642-2016-SETB-Q84":"1klku8YYHc6A","SCSS-P0646-2015-SETA-Q07":"1XSv7O5OZAu1","SCSS-P0652-2015-SETA-Q74":"1vDZcGmfklua","SCSS-P0660-2014-PAPER4-Q48":"19Z62iHoCSz-","SCSS-P0660-2014-PAPER4-Q53":"1ZKm6cLih7aZ","SCSS-P0663-2014-PAPER4-Q85":"1MY07dQmQZKw","SCSS-P0663-2014-PAPER4-Q86":"128HkNJI2fER","SCSS-P0663-2014-PAPER4-Q87":"1mJ4LazLTX_Z","SCSS-P0663-2014-PAPER4-Q88":"1o55COKT6KR2","SCSS-P0663-2014-PAPER4-Q90":"1o55COKT6KR2","SCSS-P0663-2014-PAPER4-Q91":"1o55COKT6KR2","SCSS-P0663-2014-PAPER4-Q95":"1h7dPnzZFTo0","SCSS-P0668-2013-2SHIFT-Q31":"1VJOS8nZUQcj","SCSS-P0668-2013-2SHIFT-Q33":"1nCPO0A0T-F6","SCSS-P0669-2013-2SHIFT-Q42":"1Oi5xXcFazWm","SCSS-P0670-2013-2SHIFT-Q46":"14uns6UEDrOZ,1NTMHp_hbXLl,1mSRaytbSGq6","SCSS-P0670-2013-2SHIFT-Q47":"1xrPuemp93NC","SCSS-P0673-2013-2SHIFT-LIPID05":"1mwukFKi-LuU","SCSS-P0679-2012-SETB-Q039":"1T0IYDWUPGio,1xUpr_aaZewF","SCSS-P0680-2012-SETB-Q040":"1Etkmadg8OC5,1kaXqPeUgFMF","SCSS-P0680-2012-SETB-Q041":"1OL3qimY_Yuw","SCSS-P0680-2012-SETB-Q043":"1Jf3jGWTteXS,1x7tXl-a4iHo","SCSS-P0680-2012-SETB-Q046":"150uJy0Lk1jQ","SCSS-P0680-2012-SETB-Q047":"1hQHDJAcGeVn,1kaXqPeUgFMF","SCSS-P0681-2012-SETB-Q048":"1YK9qb7ke7Bm","SCSS-P0681-2012-SETB-Q052":"19Sz-kAp4bbZ","SCSS-P0682-2012-SETB-Q061":"1Oi5xXcFazWm","SCSS-P0683-2012-SETB-Q085":"1Oi5xXcFazWm,1PQfXqBrpuHl","SCSS-P317-MATCH-ANGINAL-Q27-SOURCEONLY":"1_uJNYe6D6M4","SCSS-P317-MATCH-ANGINAL-Q28-SOURCEONLY":"19LhAoxfm87q,1_uJNYe6D6M4","SCSS-P317-MATCH-ANGINAL-Q29-SOURCEONLY":"19LhAoxfm87q","SCSS-P318-MATCH-ANGINAL-Q30-SOURCEONLY":"1_uJNYe6D6M4","SCSS-P461-2017Q34":"10W_zRmb3CQO,1bVzHFW8HcfM","SCSS-P463-2017Q43":"1Md2qRjtLH3L","SCSS-P567-2017Q59":"1T_1PIs1kpPL,1ksZcHepvuGY","SCSS-P567-2017Q62":"1CBk6qJZKKhz","SCSS-P568-2017Q63":"1FeUc_m0CNn8","SCSS-P568-2017Q64":"1hWZTiSU1rQC","SCSS-P635-2016-SETB-Q19":"1eJCMDNGAmrB","SCSS-P636-2016-SETB-Q23":"1xxr5d5M5z0E,1yB2Vi465GQ7","SCSS-P636-2016-SETB-Q27":"1Jf3jGWTteXS","SCSS-P637-2016-SETB-Q32":"1PUlM29CgJwu","SCSS-P637-2016-SETB-Q36":"1FXM7n2KrSdj","SCSS-P641-2016-SETB-Q74":"1_py3SEmgcN3","SCSS-P656-2014-EXAM-Q14":"1U0WquQAHHhC","SCSS-P656-2014-EXAM-Q16":"1YGzYnzEByYa","SCSS-P656-2014-EXAM-Q18":"1WK8-_FCaHP5,1iO58S-zQ2rL","SCSS-QUIZ2018C-P1910-Q04A-SOURCEONLY":"19zmNX-utHnl","SCSS-RESPI-P0140-Q39-R2":"1MP_wGoQ7FLE","SCSS-RESPI-P1025-Q49-ADJACENT":"1lREO154y2pv","SCSS-RESPI-P1311-Q15-EXPANDED":"1lREO154y2pv","SCSS-RESPI-P1339-Q2-EXPANDED":"1lREO154y2pv","SCSS-RESPI-P1349-Q50-EXPANDED":"1VGKWFqvO56F","SCSS-RESPI-P1350-Q71-SCREENFINAL":"1XPi3DZmYoQH","SCSS-RESPI-P1350-Q86-SCREENFINAL":"1wpwDelE-UC8","SCSS-RESPI-P1350-Q88-SCREENFINAL":"1tSbwRwebIU7","SCSS-RESPI-P1507-Q1":"1EBCPlmoEo0c","SCSS-RESPI-P1528-Q109-R2":"1sMju9ADh9ue","SCSS-RESPI-P1651-Q93-R2":"1MP_wGoQ7FLE","SCSS-RESPI-P1676-Q93-R2":"1MP_wGoQ7FLE","SCSS-RESPI-P1703-Q114-R2":"1wpwDelE-UC8","SCSS-RESPI-P1842-Q75-EXPANDED":"1NM11FehDdg9","SCSS-RESPI-P1890-Q5-R2":"1XPi3DZmYoQH","SCSS-RESPI-P1912-Q3":"1URF03gfzpR5","SCSS-RESPI-P1912-Q5-R2":"1o0W_W24B3W0","SCSS-RESPI-P1928-Q5-R2FINAL":"1XPi3DZmYoQH","SCSS-RESPI-P1972-Q1":"1bOqoVNE6XAN","SCSS-RESPI-P1972-Q2":"1owYgMn4org0","SCSS-RESPI-P1973-Q1":"1dB9FfS8dDQh","SCSS-RESPI-P1973-Q2":"1bjGj7qayye2","SCSS-RESPI-P1974-Q1":"1rl_j4DOkbYg","SCSS-RESPI-P1974-Q3":"1dB9FfS8dDQh","SCSS-RESPI-P1976-Q1":"1rl_j4DOkbYg","SCSS-RESPI-P1978-QB4-R2":"1o0W_W24B3W0","SCSS-RESPI-P2075-Q2":"1Iv8X2yqt102","SCSS-RESPI-P2100-Q7":"1owYgMn4org0","SCSS-S5-2023RECALL-P1444-Q50":"1oMw-s3ukHKg","SCSS-VIS2013-P1726-Q6-IDENT-1106":"1vJVhJs8htsL","SCSS-VIS26-P1672-Q099":"1P0KKowjrKhH,1SsNnXPLf0H2,1zPsL2-V6seg","SCSS-VIS26-P1674-Q046":"1b_kQGuAgvLp","SCSS-VIS26-P1674-Q047":"13qHfg5xYnWq,1vJVhJs8htsL","SCSS.P0187.MATCH.MESOCORTICAL":"1j6K8eGpGXc0","SCSS.P1926.MATCH.CLOZAPINE":"1vSPk0NnyDD1","SCSS.P1926.MATCH.RISPERIDONE":"1gtb-jLzqaxJ","SCSS.P1926.PROTOTYPE.91":"12lV9yypayMD","SCSS.PSY.P1956.REC.2A":"1O4BwzCNUaIM","SCSS.PSY.P1958.REC.3M":"1gtb-jLzqaxJ","SCSS.PSY.P1958.REC.7M":"1mOkK6ybe5tk","SCSS.PSY.P1958.REC.9M":"1mOkK6ybe5tk","SCSSPDF_15REOFEQ0_P00204_N003_17C6217B92B97E":"1dFhNtw7bJ6U","SCSSPDF_15REOFEQ0_P00534_N003_D2AAE94E1B41D4":"16O4u9Eqy_fQ","SCSSPDF_15REOFEQ0_P00534_N007_7F64DF294224D6":"10YEpsuW4Kf3","SCSSPDF_15REOFEQ0_P00825_N006_F40FE0CEC03E5D":"1CMeiSbtSvJj,1PIb3ZWXceFq","SCSSPDF_15REOFEQ0_P00828_N004_77DA75D7C1E304":"1U0zY5Jx_L3v","SF26-P0004-A-N1C-PHOTO":"1X_QkNu69Gcr","SF26-P0004-B-N2C-PHOTO":"1v1eYaN-a27s","SF26-P0012-B-N1-PHOTO":"12LX_Hd0VLP9","SF26-P0012-B-N8-PHOTO":"1roLHbbzK-_E","SF26-P0017-A-N1-PHOTO":"165Z4KIkdFb9","SF26-P0017-A-N2-PHOTO":"1ZZn2JO9EiIj","SF26-P0017-A-N4-PHOTO":"1ZZn2JO9EiIj","SF26-P0017-A-N5-PHOTO":"1rIWun0AThTR","SF26-P0018-D-N1-PHOTO":"1xOLLwHvIlUs","SF26-P0018-D-N2-PHOTO":"1fcv6MB9-8IL","SF26-P0018-D-N5-PHOTO":"165Z4KIkdFb9","SF26-P0025-N9-10086C":"1xesvZpIYe3M","SF26-P0026-N13-DA4621":"13dt9nZXjEUN","SF26-P0027-N21-A36E17":"1alDXuaI1RLE","SF26-P0039-N3-8BFBA4":"1cXxc4JplWZu","SF26-P0040-N8-4BF546":"1OAPsrktX1PI","SF26-P0044-N29-492362":"1j6K8eGpGXc0","SF26-P0053-N47-7DC2EF":"17JrBIeruwSD","SF26-P0059-N60-E699CE":"19YwilZ4ScVR","SF26-P0059-N61-862E74":"1JlNowchAeck","SF26-P0059-N62-34B7F9":"1CRnQn9gXzPF","SF26-P0059-N63-B80F60":"19YwilZ4ScVR","SF26-P0059-N65-9C3EBF":"1adN2KTHqSsU","SF26-P0060-N66-C8839B":"1HCjMJ_hxLAL","SF26-P0065-N77-BF098D":"1Si8t3fPwPkv","SF26-P0065-N78-3341AC":"12xJHonJn5Cl","SF26-P0067-N80-F406A7":"1cZH-FNesDf1","SF26-P0067-N83-AC5E0E":"1_DVLmaTARoF","SF26-P0071-N91-185BE2":"10OKm_3Bd_YT","SF26-P0071-N92-C4A830":"10OKm_3Bd_YT","SF26-P0071-N93-CF8B6C":"10OKm_3Bd_YT","SF26-P0071-N96-100-RECOVERED":"1dApZmDIGpkb","SF26-P0074-N3-162E43":"1adN2KTHqSsU","SF26-P0076-N19-2DEFE4":"1HCjMJ_hxLAL","SF26-P0077-N25-1235A4":"1h0VFWs4tcj7","SF26-P0078-N29-7DE988":"1toXZxONewu6","SF26-P0078-N30-0DE0EC":"1adN2KTHqSsU","SF26-P0079-N33-CFD143":"1h0VFWs4tcj7","SF26-P0082-N1-2E99EB":"1_DVLmaTARoF","SF26-P0082-N2-40289B":"13KHb28eMY3Q","SF26-P0082-N3-3A3D1F":"1_DVLmaTARoF","SF26-P0082-N4-C3DFD8":"1Si8t3fPwPkv","SF26-P0082-N5-E2D3E6":"1Si8t3fPwPkv","SF26-P0084-N8-DA734A":"13KHb28eMY3Q","SF26-P0087-N6-2124F1":"1h0VFWs4tcj7","SF26-P0097-N4-6CD3B6":"1vpDRTSwofjX","SF26-P0188-N92-B0BCC8":"18rX8QLbGeLJ","SF26-P0281-N1-BDD155":"1HydUXdIJ6Kj","SF26-P0284-N13-26BF35":"1lIpYgoDftCS","SF26-P0287-N28-09B972":"1A6Km6SL_Gwa","SF26-P0306-N5-03C544":"1U4VLHgmlnqA,1bVzHFW8HcfM","SF26-P0307-N6-63CEB9":"19TApznG_Ydv","SF26-P0313-N13-14FA61":"1_8MqkoWRzD8","SF26-P0314-N18-D9AA5E":"1lIpYgoDftCS","SF26-P0316-N26-88A571":"1YGng2yXsfQr","SF26-P0319-N36-98F744":"1i74umb0WppG","SF26-P0334-N79-954D07":"1L1Bk1FhNm2M","SF26-P0334-N80-40E981":"1OaCS79baM0M","SF26-P0345-N1-C1C4F1":"1zN1iEm1UQcF","SF26-P0346-N7-AC4D2E":"17KEX2T8b5oA,1eJFsi3VwXaa","SF26-P0346-N8-5038C8":"1NrGmh88jLi1","SF26-P0348-N17-9CF09C":"1G4nSGFcz8QP,1R8He0zDFXDd","SF26-P0349-N18-9E74B2":"1Hv0v5TORPvS,1ctgdi2I1gJb","SF26-P0349-N21-852809":"1Etkmadg8OC5,1qW2HapndvJw","SF26-P0350-N28-87809C":"1Du3p3DGi0di","SF26-P0351-N30-9FC2CC":"1hWZTiSU1rQC,1pOig6kmt08f","SF26-P0352-N35-6583E0":"1JhId77LKa2R","SF26-P0352-N36-379EE8":"1ZXRS7mKaXnG,1bD5YzV3wLPE","SF26-P0352-N39-2B9861":"10W_zRmb3CQO","SF26-P0353-N1-40D2DC":"1HSDGlP6QlNP","SF26-P0356-N1-CE80CC":"1P64eX4kF6oF","SF26-P0360-N22-C5864D":"1_dhLfn035nG","SF26-P0365-N1-03E6CE":"1fOVYvnJ7S8H","SF26-P0376-N33-38FF6A":"1uLq4FBlDTI9","SF26-P0382-N13-1483B0":"1ZdIfM4B2bcy","SF26-P0390-N3-DF9766":"1ietI3ggfrN9","SF26-P0392-N10-D6FAB6":"1ZdIfM4B2bcy","SF26-P0393-N1-9371A0":"1khMhITRCiGd","SF26-P0396-N14-0AB8D2":"1ZdIfM4B2bcy","SF26-P0397-N7-1458F0":"1bGJW7IjHCL-","SF26-P0400-N3-22975C":"120kMf_aF0OI","SF26-P0400-N5-45786C":"120kMf_aF0OI","SF26-P0404-N2-6BEFF7":"1bjGj7qayye2","SF26-P0406-N9-685493":"19Yi6yof2G-R","SF26-P0409-N27-704D66":"1AtZKOHTig94,1fOaBjOugj7b","SF26-P0411-N32-A50178":"10ZJSWIow-Q6","SF26-P0412-N35-59FB18":"1pZkXx1FM_Vb","SF26-P0414-N43-9EA6FB":"1qyA0Bdfb5Q2","SF26-P0419-N9-1B9C06":"1owYgMn4org0","SF26-P0424-N32-DD1588":"18rX8QLbGeLJ","SF26-P0427-N49-4DFE4C":"1lFdrwrI7aKR","SF26-P0436-N35-BD4E7E":"18jtdEA_8BpP","SF26-P0436-N37-02D5B0":"1bVzHFW8HcfM","SF26-P0436-N39-5BD345":"1l8JoWnXAViH","SF26-P0437-N41-58AE63":"1VxquAgcVtrH","SF26-P0444-N28-7F184A":"18jtdEA_8BpP,1qc1YPCn2pC4","SF26-P0455-N14-FB97AE":"1zqowZ57kXST","SF26-P0456-N17-FF8A14":"1eKICjna43yG,1iM9nKMXHeaq,1omgL2hq82r8","SF26-P0458-N22-6CA0A2":"16Xkl-NYk5C1","SF26-P0495-N11-52F0CC":"1OEMBJA8Q88h","SF26-P0495-N12-37E07F":"1SsNnXPLf0H2,1foaIPJK3vpg","SF26-P0501-N46-B4CB85":"1P3KE41_Vt3m","SF26-P0501-N47-F8B7A5":"1TCD3X0tPlNw","SF26-P0503-N64-221879":"19TApznG_Ydv","SF26-P0515-N29-E5C981":"1ZwrqQVcKeWc,1vh1vUFAgFyH","SF26-P0516-N31-E74A4F":"1uIfLsKVJfhA","SF26-P0516-N33-492E70":"1lMyM2qsrjuq","SF26-P0516-N37-234F5C":"1w54vOQYn9er","SF26-P0518-N52-4DDA95":"1ctgdi2I1gJb","SF26-P0519-N54-46B67F":"1mOkK6ybe5tk","SF26-P0520-N64-DE5584":"1gtb-jLzqaxJ","SF26-P0524-N84-376D9D":"1FXCydHWjriy","SF26-P0524-N86-EB9F22":"16KYZsWnMgi3","SF26-P0525-N89-037B58":"14IBoaJ8MN88","SF26-P0526-N94-8C1462":"1YJvp-OS-f5L","SF26-P0530-N15-4CA9F6":"1PTTUJE05TDa","SF26-P0533-N39-29E7D6":"1sinxbb3Dkk2","SF26-P0536-N63-603BD2":"1HM4Z7bO4SQy,1K5jbI9nrLk6,1pjtAcESt_sK","SF26-P0536-N64-97E124":"1K5jbI9nrLk6","SF26-P0536-N65-82C917":"1-6rYRARWZ98,1K5jbI9nrLk6,1pjtAcESt_sK","SF26-P0536-N66-47BA0E":"1-6rYRARWZ98,1pjtAcESt_sK","SF26-P0537-N70-C4CFFC":"1Jf3jGWTteXS","SF26-P0537-N71-3BB151":"1AUucl8rSVaX","SF26-P0541-N15-81EB33":"1TA8bqlVzHxG","SF26-P0543-N39-BD79A3":"1sinxbb3Dkk2","SF26-P0554-N15-B8A99A":"1WZV7NMyiF7n","SF26-P0555-N16-5A343E":"10pdWDWYX8w4","SF26-P0556-N24-54C1E8":"19zmNX-utHnl,1xxr5d5M5z0E","SF26-P0558-N31-A60E43":"1189zQnKtvz1","SF26-P0698-N1-59A7BC":"1VoV0OYZYu_U","SF26-P0720-N5-BE8B42":"1v76infjza7Z","SF26-P0780-N10-89A4FF":"1qegLeF9gvVb","SF26-P0781-N21-4AB4AA":"1qegLeF9gvVb","SF26-P0784-N1-4C9D76":"1EfX-odiB5Dn","SF26-P0785-N9-6A055C":"14mKt9zQ8n84","SF26-P0787-N19-9E7647":"1QJxBNDZn7IV","SF26-P1241-N82-6E5842":"1yLH9zIq08BL","SF26-P1437-N37-3120B9":"1bjGj7qayye2","SF26-P1449-N61-110485":"1HRzHWQGcdh_,1ZKfW2auBWm9","SF26-P1473-N36-2A8756":"1pWuwbhkonhD","SF26-P1507-VIS-Q1":"1EBCPlmoEo0c","SF26-P1513-N39-C1FAEE":"1ZdoKemy7Yyv","SF26-P1524-N94-98A82E":"16O4u9Eqy_fQ,1YJvp-OS-f5L","SF26-P1525-N98-C8FC69":"1GMN9wDLu_qA,1YJvp-OS-f5L","SF26-P1534-N29-B74D06":"1rl_j4DOkbYg","SF26-P1564-N13-12EB24":"1_TBlFUzRkyU","SF26-P1602-N31-A94B95":"12lV9yypayMD","SF26-P1709-N35-51B61C":"1hew1x7GFc3Y,1w2Kiyzwp37f","SF26-P1928-N1-F1AE8A":"1Dret0KpPkTa,1XuJ9eIrNiNR,1eJCMDNGAmrB","SF26-P1928-N3-0C0452":"1lMyM2qsrjuq","SF26-P2437-N24-F8363C":"1NEl1lzbnoW4","TGC-LE2-2025-Q003":"1bzkFEpG-cRK","TGC-LE2-2025-Q039":"1aKK3txM_-ZI","TGC-LE2-2025-Q075":"1cITk14HE9No","TGC-LE2-2026-Q011":"10ZJSWIow-Q6","TGC-LE2-2026-Q032":"1WRLVE103INM","TGC-LE2-2026-Q073":"1aKK3txM_-ZI","TGC-LE2-2027-Q035":"1Grywj0Hs45R","TGC-LE2-2027-Q051":"1fnk04-55XO3","YL2-PHARMA-B2027-FIN-004":"1ufpzD-s5dyV","YL2-PHARMA-B2027-FIN-025":"1dBG8Ig6ImaN","YL2-PHARMA-B2027-FIN-031":"1qyA0Bdfb5Q2","YL2-PHARMA-B2027-FIN-035":"1NXDXDgN6OVa","YL2-PHARMA-B2027-FIN-046":"1esxzxiQIfEC","YL2-PHARMA-B2027-FIN-061":"1NTMHp_hbXLl","YL2-PHARMA-B2027-FIN-101":"1ABwfahzbibq","YL2-PHARMA-B2027-FIN-103":"1Giq2OE64N-m","YL2-PHARMA-B2027-FIN-119":"18e50Uua4xa5","YL2-PHARMA-B2029-LE1-006":"1bZHjbgx7XR0","YL2-PHARMA-B2029-LE1-007":"15Aw1mWUWRWL","YL2-PHARMA-B2029-LE1-008":"1ofSFTCSdK2K","YL2-PHARMA-B2029-LE1-013":"15Aw1mWUWRWL","YL2-PHARMA-B2029-LE1-018":"18O0KCUOTcwx","YL2.PSY2027.QUIZ20241008.001":"1f2gXTsVpt_w","YL2.PSY2027.QUIZ20241008.006":"1LEkxCv2y9La","YL2.PSY2027.QUIZ20241008.008":"19_44i3QujVH","YL2.PSY2027.QUIZ20241008.010":"12lV9yypayMD","YL2.PSY2027.QUIZ20241008.011":"1LEkxCv2y9La"};
  /* Q72's canonical source/native export was repaired; the deployed bank still contains
     a displaced choice block. Apply only to the exact stale public question, and
     remove this compatibility correction once the packed bank is refreshed. */
  function repairKnownPharmaQ72(raw, subj) {
    if (subj !== 'PHARMA' || !raw || String(raw.id || '') !== "YL2-PHARMA-B2027-SE4-072") return raw;
    function norm(v) { return plain(v).replace(/\s+/g, ' ').trim(); }
    if (norm(raw.stem) !== "Which anti-diabetes medication works by blocking the reabsorption of glucose in the kidneys, leading to increased urinary glucose excretion and lower blood sugar levels?") return raw;
    var bad = {"A":"Acarbose","B":"An athlete with type 1 diabetes needs hypoglycemia during exercise.","C":"A patient prefers once-daily basal insulin","D":"A patient finds mixing their short-acting"}, choices = raw.choices || {};
    if (!Object.keys(bad).every(function(l) { return norm(choices[l]) === bad[l]; }) ||
        Object.keys(choices).some(function(l) { return !Object.prototype.hasOwnProperty.call(bad,l) && norm(choices[l]); })) return raw;
    var copy = Object.assign({}, raw, {
      choices: Object.assign({}, choices, {"A":"Acarbose","B":"Canagliflozin","C":"Repaglinide","D":"Rosiglitazone"}),
      correctAnswer: "B",
      rationale: "Canagliflozin inhibits **<u>SGLT2 in the proximal renal tubule</u>**, reducing filtered glucose reabsorption and increasing urinary glucose excretion. The restored printed reviewer key is B.",
      choiceRationales: Object.assign({}, raw.choiceRationales || {}, {"A":"An α-glucosidase inhibitor that slows intestinal carbohydrate digestion and absorption, not renal glucose reabsorption.","B":"Inhibits proximal tubular SGLT2, reducing filtered glucose reabsorption and increasing urinary glucose excretion.","C":"A meglitinide insulin secretagogue; stimulates pancreatic β-cell insulin release rather than urinary glucose loss.","D":"A thiazolidinedione PPAR-γ agonist that improves insulin sensitivity, not renal glucose reabsorption."})
    });
    if (Object.prototype.hasOwnProperty.call(raw,'correctAnswerText')) copy.correctAnswerText = "Canagliflozin";
    return copy;
  }
  function prep(raw, i, subj) {
    var q = repairKnownPharmaQ72(raw, subj);
    if (q && typeof q.rationale === 'string') q.rationale = sxNoDisclaimer(q.rationale);
    if (q && q.choiceRationales) Object.keys(q.choiceRationales).forEach(function (l) { if (typeof q.choiceRationales[l] === 'string') q.choiceRationales[l] = sxNoDisclaimer(q.choiceRationales[l]); });
    var letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].filter(function (l) { return q.choices && String(q.choices[l] || '').trim(); });
    var ty = typeOf(q);
    var open = !letters.length;
    var key = String(q.correctAnswer || '').trim();
    if (!open && !/^[A-J]$/.test(key.toUpperCase())) {
      var hit = letters.filter(function (l) { return plain(q.choices[l]).trim().toLowerCase() === key.toLowerCase(); })[0];
      key = hit || key.charAt(0).toUpperCase();
    } else if (!open) key = key.toUpperCase();
    var noRef = SX_NO_REF[String(q.id || '').toUpperCase()] || '';
    var imgs = (q.referenceImages || []).filter(function (im) { return !im || !im.fileId || noRef.indexOf(String(im.fileId).slice(0, 12)) < 0; });
    var choiceCut = {}, figure = [];
    imgs.forEach(function (im) {
      if (!im || !im.fileId) return;
      var t = String(im.imageType || ''), L = String(im.choiceLetter || '').toUpperCase();
      if (/QUESTION_FIGURE/.test(t)) {
        /* A question shows only its own figure: one borrowed from another item
           on the same exam page, or a scan that repeats the typed question,
           is left out. */
        var own = !im.questionId || String(im.questionId).toUpperCase() === String(q.id).toUpperCase();
        if (own && !SX_NO_QFIG[String(q.id)]) figure.push(im.fileId);
      }
      else if (L && !choiceCut[L] && /CUTOUT|RATIONALE/.test(t)) choiceCut[L] = im.fileId;
    });
    if (!open && key && !choiceCut[key]) {
      var ans = imgs.filter(function (im) { return im && im.fileId && !im.choiceLetter && /ANSWER_CUTOUT|HIGHLIGHTED_CUTOUT|TRANS_RATIONALE/.test(String(im.kind) + String(im.imageType)); })[0];
      if (ans) choiceCut[key] = ans.fileId;
    }
    if (q.imageFileId) figure.unshift(q.imageFileId);
    /* figures the bank lists but the download leaves out */
    if (!figure.length && typeof SX_ADD_QFIG === 'object' && SX_ADD_QFIG[String(q.id)]) figure.push(SX_ADD_QFIG[String(q.id)]);
    return {
      id: String(q.id), raw: q, o: i, ty: ty, open: open, letters: letters, key: key,
      yr: yearOf(q), sh: shiftOf(q, subj), tp: lessonName(q, subj),
      src: SRC[String(q.questionBankCategory || '').toUpperCase()] || 'Other',
      sf: /SCSS|SUPERFLEX/i.test(String(q.id) + ' ' + String(q.sourceId || '')) ? 'SCSS' : sourceFile(q.sourceTitle || q.sourceFile || q.sourceId),
      exRaw: String(q.assessmentLabel || q.examPeriod || q.examType || '').trim(),
      ex: examLabel(q.assessmentLabel || q.examPeriod || q.examType),
      as: '',
      hy: !!q.highYield, isCase: CASE_RE.test(String(q.stem || '')),
      fig: figure.filter(function (v, k, a) { return a.indexOf(v) === k; }).slice(0, 2), cut: choiceCut,
      search: (plain(q.stem) + ' ' + letters.map(function (l) { return plain(q.choices[l]); }).join(' ')).toLowerCase(),
      ck: conceptKey(plain(q.stem))
    };
  }

  /* ---------- data: the site's per-browser question cache ---------- */
  /* The page's own cache code opens this database at version 1 and creates
     its 'q' and 'meta' stores in onupgradeneeded. Opening it here without a
     version made an empty version-1 database on a first visit, so the page's
     open never upgraded, its downloads had nowhere to go, and the hub waited
     on an empty cache. Open it exactly as the page does, and rebuild a
     database that was left without its stores. */
  function openDb() {
    function open(ver) {
      return new Promise(function (res, rej) {
        var r = ver ? indexedDB.open(DB_NAME, ver) : indexedDB.open(DB_NAME);
        r.onupgradeneeded = function () {
          var db = r.result;
          if (!db.objectStoreNames.contains('q')) db.createObjectStore('q');
          if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
        };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      });
    }
    return open(1).catch(function () { return open(0); }).then(function (db) {
      if (db.objectStoreNames.contains('q') && db.objectStoreNames.contains('meta')) return db;
      db.close();
      return new Promise(function (res, rej) {
        var d = indexedDB.deleteDatabase(DB_NAME);
        d.onsuccess = function () { res(); };
        d.onerror = function () { rej(d.error); };
        d.onblocked = function () { rej(new Error('reload')); };
      }).then(function () { return open(1); });
    });
  }
  function range(subj) { return IDBKeyRange.bound(subj + '|', subj + '|￿'); }
  function countFor(db, subj) {
    return new Promise(function (res) {
      try {
        var r = db.transaction('q').objectStore('q').count(range(subj));
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(0); };
      } catch (e) { res(0); }
    });
  }
  /* Rows read from a backup or helper tab (any table whose name starts with
     "_", such as _BACKUP_S2_SAMPLEX_20261127) are never shown. */
  /* Dec 25: a question whose id changed (a restored original, a retired duplicate) left its old copy in
     this browser's cache, so it showed twice and in its old wording. Once the newest bank is fully
     saved, only questions from that bank are shown. */
  function readAll(db, subj, file) {
    return new Promise(function (res) {
      try {
        var r = db.transaction('q').objectStore('q').getAll(range(subj));
        r.onsuccess = function () {
          var all = r.result || [], keep = all;
          if (file) { var cur = all.filter(function (x) { return x && x.f === file; }); if (cur.length >= 0.5 * all.length) keep = cur; }
          res(keep.map(function (x) { return x && x.q; }).filter(function (q) { return q && !/^_/.test(String(q.sourceTable || '').trim()); }));
        };
        r.onerror = function () { res([]); };
      } catch (e) { res([]); }
    });
  }
  /* ---------- lesson names ----------
     Most questions carry a lessonId but no lessonLabel, so the raw topic string
     was shown instead and one lesson turned up several times under its different
     spellings (DMARDS / Anti-Gout / ANTICONVULSANTS next to the catalog lesson).
     The lesson catalog is the single source of lesson names; the topic is only a
     fallback for questions no catalog lesson claims. */
  var LES = {}, LESSH = {}, LESAL = {}, lesLoaded = {}, lesSig = {};
  /* Subjects whose lesson names carry their trans number ("11. Cardiovascular
     Pathology"), so the chips read and sort like the trans list. */
  var LESNUM = { PATHO: 1 };
  function alKey(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  /* Keep only what naming needs; true when the list differs from the last one. */
  function takeLessons(subj, rows) {
    var list = (rows || []).filter(function (l) { return l && l.id && l.label; }).map(function (l) {
      return { id: String(l.id).trim(), label: String(l.label).trim(), aliases: l.aliases || [], shifting: l.shifting || 0, order: Number(l.order) || 999 };
    });
    if (!list.length) return false;
    var sig = JSON.stringify(list);
    if (sig === lesSig[subj]) return false;
    var les = {}, sh = {}, al = {};
    list.forEach(function (l) {
      les[l.id] = (LESNUM[subj] && l.order < 900 ? Math.floor(l.order) + '. ' : '') + l.label;
      if (l.shifting) sh[l.id] = l.shifting;
      [l.label].concat(l.aliases).forEach(function (a) { var k = alKey(a); if (k && !al[k]) al[k] = l.id; });
    });
    LES[subj] = les; LESSH[subj] = sh; LESAL[subj] = al; lesSig[subj] = sig;
    try { localStorage.setItem('bmsomSxLessons:' + subj, sig); } catch (e) {}
    return true;
  }
  /* The lesson list can take longer than the questions. The last list this
     browser saw is used at once; otherwise the hub waits a little. A list that
     lands late renames the questions already on screen, instead of leaving the
     raw topics up for the whole visit. */
  function seedLessons(subj) {
    try { seedConceptLessons(subj); } catch (e) {}
    if (lesLoaded[subj]) return Promise.resolve();
    var run = window.google && window.google.script && window.google.script.run;
    if (!run) return Promise.resolve();
    LES[subj] = LES[subj] || {}; LESSH[subj] = LESSH[subj] || {}; LESAL[subj] = LESAL[subj] || {};
    if (!lesSig[subj]) { try { takeLessons(subj, JSON.parse(localStorage.getItem('bmsomSxLessons:' + subj) || '[]')); } catch (e) {} }
    var cached = !!lesSig[subj];
    return new Promise(function (resolve) {
      var got = function (rows) {
        if (rows && rows.length) lesLoaded[subj] = 1;
        if (takeLessons(subj, rows)) relabel(subj);
        resolve();
      };
      var full = function () {
        try { run.withSuccessHandler(got).withFailureHandler(function () { resolve(); }).getSubjectLessons(subj, token()); } catch (e) { resolve(); }
      };
      if (cached) resolve(); else setTimeout(resolve, 8000);
      try {
        run.withSuccessHandler(function (rows) { if (rows && rows.length) got(rows); else full(); })
          .withFailureHandler(full).getSubjectLessonOutline(subj);
      } catch (e) { full(); }
    });
  }
  function relabel(subj) {
    var renamed = {};
    var fix = function (q) {
      if (!q || !q.raw) return;
      var t = lessonName(q.raw, subj);
      if (t !== q.tp) renamed[q.tp] = t;
      q.tp = t; q.sh = shiftOf(q.raw, subj);
    };
    if (PREPPED[subj]) PREPPED[subj].forEach(fix);
    if (!mounted || mounted.subj !== subj || !D.length) return;
    D.forEach(fix);
    S.f.tp = S.f.tp.map(function (t) { return renamed[t] || t; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    show(subj, D, loading);
  }
  /* The catalog lesson a question belongs to: its lessonId, or else a catalog
     lesson whose name or alias matches its lesson label, topic or lecture. */
  function lessonIdOf(q, subj) {
    subj = subj || SUBJ; var names = LES[subj] || {}, aliases = LESAL[subj] || {};
    var id = String(q && q.lessonId || '').trim();
    if (id && names[id]) return id;
    var c = [q && q.lessonLabel, q && q.topic, q && q.lectureLabel];
    for (var i = 0; i < c.length; i++) { var k = alKey(c[i]); if (k && aliases[k]) return aliases[k]; }
    /* A question with no lesson of its own (old exams, scans) takes the
       lesson its concept is filed under, so it shows under that lesson's
       shifting and not the shifting of the exam it came from. */
    var cl = (CONLES[subj] || {})[String(q && q.id || '')];
    if (cl) { var ck = alKey(cl); if (ck && aliases[ck]) return aliases[ck]; }
    return '';
  }
  var CONLES = {};
  function seedConceptLessons(subj) {
    if (CONLES[subj]) return;
    CONLES[subj] = {};
    sbLoad(subj, function (data) {
      var m = {}, L = (data && data.lessons) || {};
      Object.keys(L).forEach(function (lesson) { (L[lesson] || []).forEach(function (c) { (c.ids || []).forEach(function (id) { if (!m[id]) m[id] = lesson; }); }); });
      CONLES[subj] = m;
      if (Object.keys(m).length) relabel(subj);
    });
  }
  function lessonName(q, subj) {
    subj = subj || SUBJ;
    var id = lessonIdOf(q, subj);
    if (id) return (LES[subj] || {})[id];
    var lb = String(q && q.lessonLabel || '').trim();
    if (lb) return lb;
    return String(q && (q.topic || q.lectureLabel) || '').trim() || 'Unsorted';
  }

  function sxStorageLabel(subj) {
    var label=typeof window.bmsomQCacheStorageLabelFor_==='function' && window.bmsomQCacheStorageLabelFor_(subj);
    return label==='device storage unavailable' ? label : 'device storage full';
  }
  /* Direct retry state belongs only to this mounted subject/account, never to disk. */
  function quotaTrace(reason,state) {
    var count=state&&Number.isSafeInteger(state.count)&&state.count>=0?state.count:0;
    var next=state&&Number.isSafeInteger(state.next)&&state.next>=0?state.next:0;
    try { console.info('BMSOM direct checkpoint',reason,count,next); } catch(e) {}
  }
  function quotaScope(subj) {
    try { return typeof window.bmsomQCacheMetaKey_==='function' && typeof window.bmsomCanReadPackedQuiz_==='function' &&
      window.bmsomCanReadPackedQuiz_() ? window.bmsomQCacheMetaKey_(subj) : ''; } catch(e) { return ''; }
  }
  function streamQuotaSubject(subj,onProgress,onPartial,isCurrent,checkpoint) {
    var state=checkpoint||{}, displayed=0;
    if(state.owner===undefined)state.owner=owner();
    if(!state.key)state.key=quotaScope(subj);
    state.reset=function() {
      state.ids=Object.create(null);state.by=Object.create(null);state.count=0;state.expected=0;state.next=0;
    };
    if(!state.ids||!state.by)state.reset();
    function directCurrent() { return (!isCurrent||isCurrent()) && !state.cancelled && state.owner===owner(); }
    function scoped() { return directCurrent() && state.key===quotaScope(subj) && !!state.key; }
    function result(complete,error) {
      var rows=scoped()?Object.keys(state.by).map(function(id){return state.by[id];}):[];
      rows.prepared=true; rows.volatile=true; rows.complete=complete && scoped();
      if(error)rows.loadFailure=error;
      return rows;
    }
    state.started=function(man) {
      state.expected=Number(man.count);
      onProgress(state.count,true);
    };
    onProgress(0,true);
    return window.bmsomQCacheReadVolatile_(subj,function(rows,man){
      if(!scoped())throw new Error('Question bank is no longer current');
      var expected=Number(man.count), staged=Object.create(null), count=state.count;
      /* Validate and prepare the entire block before advancing the prefix.
         A malformed block cannot partially change the retry checkpoint. */
      rows.forEach(function(q) {
        if(!q || q.id==null || !String(q.id).trim())throw new Error('Question id missing');
        var id=String(q.id);if(!state.ids[id] && !Object.prototype.hasOwnProperty.call(staged,id))count++;
        if(count>expected)throw new Error('Question bank count mismatch');
        staged[id]=!/^_/.test(String(q.sourceTable||'').trim()) && isSamplex(q) ? prep(q,count-1,subj) : null;
      });
      Object.keys(staged).forEach(function(id){
        state.ids[id]=true;
        if(staged[id])state.by[id]=staged[id];else delete state.by[id];
      });
      state.count=count;state.expected=expected;
      onProgress(count,true);
      var n=Object.keys(state.by).length;
      if(onPartial && n && (!displayed || n>=2.5*displayed)) {
        displayed=n;onPartial(result(false));
      }
    },directCurrent,state).then(function(done) {
      if(!done){quotaTrace('stream-cancelled',state);return result(false);}
      if(state.count!==state.expected){quotaTrace('stream-count-mismatch',state);state.file=null;state.next=0;return result(false,'Question bank count mismatch');}
      quotaTrace('stream-complete',state);return result(true);
    }).catch(function(err){
      var message=String(err&&err.message||'');
      quotaTrace(err&&err.bmsomTimedOut?'stream-timeout':message==='Question bank is no longer current'?'stream-scope-cancelled':
        /^(?:Invalid question bank manifest|Invalid question bank block|Question id missing|Question bank count mismatch)$/.test(message)?'stream-integrity-failure':'stream-other-failure',state);
      return result(false,String(err&&err.message||'Could not load the entire question bank'));
    }).then(function(rows) {
      state.reset=null;state.started=null;return rows;
    });
  }
  function loadSubject(subj, onProgress, onPartial, isCurrent, checkpoint) {
    var manifest = year3Subject(subj) && typeof window.__bmsomCallServer === 'function' ?
      Promise.race([window.__bmsomCallServer('getQuestionCacheManifest', [subj]), new Promise(function (_, reject) { setTimeout(function () { reject(new Error('Question bank check timed out')); }, 15000); })]) : Promise.resolve(null);
    return manifest.then(function (man) {
      if (year3Subject(subj) && (!man || !man.file || !man.blocks || man.count === 0)) { var empty=[]; empty.complete=true; return empty; }
      return openDb().then(function (db) {
      try { if (typeof window.bmsomQCacheSync_ === 'function') window.bmsomQCacheSync_(subj); } catch (e) {}
      var last = -1, same = 0, t0 = Date.now(), partialAt = 0, partialReading=false, ended=false;
      var ready = typeof window.bmsomQCacheReadyFile_ === 'function' ? window.bmsomQCacheReadyFile_ : null;
      return seedLessons(subj).then(function () {
      return new Promise(function (resolve) {
        (function poll() {
          if (isCurrent && !isCurrent()) { ended=true; db.close(); resolve([]); return; }
          if (typeof window.bmsomQCacheQuotaFor_==='function' && window.bmsomQCacheQuotaFor_(subj) &&
              typeof window.bmsomQCacheReadVolatile_==='function') {
            ended=true;db.close();
            resolve(streamQuotaSubject(subj,onProgress,onPartial,isCurrent,checkpoint));
            return;
          }
          Promise.all([countFor(db, subj), ready ? Promise.resolve(ready(subj)).catch(function () { return ''; }) : Promise.resolve(null)]).then(function (got) {
            var n = got[0], done = got[1];
            onProgress(n);
            same = n === last ? same + 1 : 0;
            last = n;
            var waited = Date.now() - t0;
            var settled = ready ? (!!done && n > 0 && same >= 1) : (n > 0 && same >= 5);
            if (settled || waited > 300000 || (!n && waited > 120000)) {
              ended=true;readAll(db, subj, settled && typeof done === 'string' ? done : '').then(function (rows) { db.close(); rows.complete = settled; resolve(rows); });
              return;
            }
            /* On a first visit the bank arrives in blocks over a minute or
               two. Show what has arrived so far instead of a blank wait, and
               refresh it as more lands; the full set replaces it at the end. */
            if (onPartial && !partialReading && n >= 300 && n >= partialAt * 2.5) {
              partialAt=n;partialReading=true;
              readAll(db,subj).then(function(rows){
                if(!ended && (!isCurrent || isCurrent())) { rows.complete=false;onPartial(rows); }
              }).catch(function(err){console.warn('Question bank preview',subj,err);}).then(function(){partialReading=false;});
            }
            setTimeout(poll, 1200);
          });
        })();
      });
      });
    });
    });
  }

  /* ---------- state ---------- */
  var SUBJ = '', D = [], view = [], idx = 0, S = null, mounted = null, loading = false, stateOwner = '';
  var TPO = [], YRO = [], EXO = [], SFO = [], SHO = ['1st shifting', '2nd shifting', 'Other'], TYN = 0;
  function blankState() {
    return { tab: 'sbr', f: { as: [], yr: [], sh: [], tp: [], ty: [], src: [], sf: [], more: [], rc: [] }, qx: '', ans: {}, hint: {}, star: {}, starT: {}, fl: {}, touch: 0, rDirty: 0, pos: {}, shuffle: 0, h: {}, rounds: [], mode: '', modeIds: null, reopened: {} };
  }
  function owner() { try { return authToken && currentUser && currentUser.userId ? String(currentUser.userId) : ''; } catch(e){return '';} }
  function stateKey(code,who){return STORE_KEY+(who?who+'|':'guest|')+code;}
  /* Account-scoped IndexedDB backup: localStorage can be full (especially on
     Safari); response history and pending attempts must survive a reload. */
  var progressDb = null, saveT = {}, progressWarning = false;
  function progressStore() {
    if (progressDb) return progressDb;
    progressDb = new Promise(function(resolve) {
      try {
        if (!window.indexedDB) return resolve(null);
        var request = indexedDB.open('bmsom-samplex-progress-v1', 1);
        request.onupgradeneeded = function() { if (!request.result.objectStoreNames.contains('snapshots')) request.result.createObjectStore('snapshots'); };
        request.onsuccess = function() { resolve(request.result); };
        request.onerror = request.onblocked = function() { resolve(null); };
      } catch (_) { resolve(null); }
    });
    return progressDb;
  }
  function progressGet(key) {
    return progressStore().then(function(db) { return new Promise(function(resolve) {
      try { if(!db)return resolve(null); var req=db.transaction('snapshots').objectStore('snapshots').get(key); req.onsuccess=function(){resolve(req.result||null);}; req.onerror=function(){resolve(null);}; }
      catch(_){resolve(null);}
    }); });
  }
  function progressPut(key, value) {
    return progressStore().then(function(db) { return new Promise(function(resolve) {
      try { if(!db)return resolve(false); var tx=db.transaction('snapshots','readwrite'); tx.objectStore('snapshots').put(value,key); tx.oncomplete=function(){resolve(true);}; tx.onerror=tx.onabort=function(){resolve(false);}; }
      catch(_){resolve(false);}
    }); });
  }
  function progressPrefix(prefix) {
    return progressStore().then(function(db) { return new Promise(function(resolve) {
      var out=[];
      try { if(!db)return resolve(out); var req=db.transaction('snapshots').objectStore('snapshots').openCursor(IDBKeyRange.bound(prefix,prefix+'\uffff')); req.onsuccess=function(){var c=req.result;if(!c)return resolve(out);out.push({key:String(c.key),value:c.value});c.continue();};req.onerror=function(){resolve(out);}; }
      catch(_){resolve(out);}
    }); });
  }
  function normalHistory(raw) {
    var out=Object.create(null);
    Object.keys(raw||{}).forEach(function(id){
      var h=raw[id],n=Number(h&&h.n)||0;if(n<=0)return;
      var at=typeof h.at==='number'?h.at:Date.parse(h.at)||0;
      out[id]={n:n,w:Math.min(n,Math.max(0,Number(h.w)||0)),f:Number(h.f)?1:0,l:Number(h.l)?1:0,at:at,p:typeof h.p==='string'?h.p:undefined};
    });return out;
  }
  /* Merge snapshots monotonically: a failed/stale/partial response never removes
     an answered question, nor does merging the same record add attempts twice. */
  function mergeHistory(primary, fallback) {
    var out=normalHistory(primary), other=normalHistory(fallback);
    Object.keys(other).forEach(function(id){
      var old=out[id],incoming=other[id];
      if(!old){out[id]=incoming;return;}
      var latest=incoming.at>old.at?incoming:old;
      out[id]={n:Math.max(old.n,incoming.n),w:Math.max(old.w,incoming.w),f:old.f,l:latest.l,at:latest.at,p:latest.p==null&&old.at===incoming.at?(old.p==null?incoming.p:old.p):latest.p};
      out[id].w=Math.min(out[id].n,out[id].w);
    });return out;
  }
  /* Subjects with concept groups open in SBR mode; the other modes stay one tap away. */
  var SBR_FRONT = { PHARMA: 1, PATHO: 1 }, sbrOpen = false;
  function normalizeState(st) {
    st.f=Object.assign(blankState().f,st.f||{});st.h=normalHistory(st.h);st.ans=st.ans||{};st.reopened=st.reopened||{};st.hint=st.hint||{};st.star=st.star||{};st.starT=st.starT||{};st.fl=st.fl||{};if(Array.isArray(st.f.more))st.f.more=st.f.more.map(function(m){return m==='Flagged'?'COTE':m;});st.pos=st.pos||{};
    if(!st.ord){st.ord=1;st.shuffle=0;} /* rounds used to be left shuffled; the default is newest batch first */
    // Legacy versions persisted an undated reopen flag forever, hiding verified
    // history on later visits. Keep only deliberate, timestamped retest flags.
    Object.keys(st.reopened).forEach(function(id){if(Number(st.reopened[id])<=1)delete st.reopened[id];});
    return st;
  }
  function persistState(code, state) {
    if(!state)return;
    if(state._recovering&&!Object.keys(state.h||{}).length&&!Object.keys(state.ans||{}).length)return;
    state._savedAt=Date.now();
    var snapshot;try{snapshot=JSON.stringify(state);}catch(_){return;}
    var stored=false;
    try{localStorage.setItem(code,snapshot);stored=true;}catch(_){}
    progressPut('state:'+code,snapshot).then(function(backup){
      if(!stored&&!backup&&!progressWarning){progressWarning=true;console.warn('[samplex hub] Storage is full; keep this tab open until responses sync.');}
    });
  }
  function persistActive(){
    if(!SUBJ||!S)return;
    var code=stateKey(SUBJ,stateOwner);clearTimeout(saveT[code]);delete saveT[code];persistState(code,S);
  }
  function loadState() {
    cancelTopicResume();S=blankState();stateOwner=owner();asking=true;askForced=false;viewKey=null;
    var who=stateOwner,subject=SUBJ,code=stateKey(subject,who),hadLocal=false;
    try {
      var local=JSON.parse(localStorage.getItem(code)||'null');
      if(local){S=Object.assign(S,local);hadLocal=true;}
      else {var legacy=JSON.parse(localStorage.getItem(STORE_KEY+SUBJ)||'null');if(legacy){S.f=Object.assign(blankState().f,legacy.f||{});S.tab=legacy.tab||'year';S.qx=legacy.qx||'';}}
    }catch(e){}
    S=normalizeState(S);S.tab='sbr';sbrOpen=true;S.shuffle=0;liveArm();
    var state=S;state._recovering=true;
    progressGet('state:'+code).then(function(raw){
      delete state._recovering;if(!raw||S!==state||SUBJ!==subject||stateOwner!==who)return;
      var backup;try{backup=normalizeState(JSON.parse(raw));}catch(_){return;}
      delete backup._recovering;if(!hadLocal&&!state._savedAt&&backup._savedAt){Object.assign(state,backup);}
      else {
        state.h=mergeHistory(state.h,backup.h);
        Object.keys(backup.ans||{}).forEach(function(id){var x=backup.ans[id],old=state.ans[id];if(!x||Number(state.reopened[id]||0)>=(Number(x.at)||1))return;if(!old||Number(x.at||0)>Number(old.at||0))state.ans[id]=x;});
      }
      if(mounted&&mounted.subj===subject&&D.length){hydrateHistory();all(delayedTopicResume());syncLabel();}
    });
    if(who)restorePending(who);
    roundPull(true);
  }
  /* An SBR round that was open when the page reloaded comes back on the
     same question, with the page scrolled to it. The marker lives on this
     device only and is cleared once the round ends or the start screen shows. */
  var LIVE_KEY='sxLive:', liveResume=null, liveScrollT=[], liveSeen=null, liveJust=false;
  function liveKey(){return LIVE_KEY+stateKey(SUBJ,stateOwner);}
  function liveArm(){
    liveResume=null;liveSeen=null;
    try{var m=JSON.parse(localStorage.getItem(liveKey())||'null');
      if(m&&m.id&&Date.now()-(Number(m.t)||0)<14*864e5){
        liveResume={k:m.k,id:m.id,cl:Array.isArray(m.cl)?m.cl:null,subj:SUBJ,state:S};
        liveSeen={subj:SUBJ,who:stateOwner,t:Number(m.t)||0};
      }}catch(_){}
  }
  function liveCancel(){liveResume=null;liveScrollT.forEach(clearTimeout);liveScrollT=[];}
  /* Dec 30: "when i refresh it should go back to the original concept i was
     currently on". The page comes back on the question that was on screen,
     whatever the round, filters or shuffle were; if that question is no
     longer in the view, on the first open question of the same concept. */
  function liveTry(){
    var r=liveResume;if(!r)return;
    if(r.state!==S||r.subj!==SUBJ){liveResume=null;return;}
    if(S.tab==='stats'||S.tab==='trend'||!view.length)return;
    var at=-1,i;
    for(i=0;i<view.length;i++)if(view[i].id===r.id){at=i;break;}
    if(at<0){
      /* wait until the whole bank and its concepts are in before falling back */
      var settled=!loading&&(S.tab!=='sbr'||(sbReady()&&(S.gen===false||SB.genDone)));
      if(!settled)return;
      if(r.cl)for(i=0;i<view.length;i++){var c=view[i].cl;if(c&&c.lesson===r.cl[0]&&c.label===r.cl[1]){at=S.tab==='sbr'?sbNextIn(i):i;break;}}
      if(at<0){liveResume=null;return;}
    }
    idx=at;asking=false;askForced=false;liveJust=true;shownAt=Date.now();S.pos[posKey()]=view[at].id;liveResume=null;
    if(!window.performance||performance.now()<60000)liveScrollSoon();
  }
  function liveScrollSoon(){
    liveScrollT.forEach(clearTimeout);liveScrollT=[];
    var stop=function(){liveScrollT.forEach(clearTimeout);liveScrollT=[];
      ['wheel','touchstart','keydown'].forEach(function(ev){window.removeEventListener(ev,stop,true);});};
    ['wheel','touchstart','keydown'].forEach(function(ev){window.addEventListener(ev,stop,true);});
    [60,500,1200,2500].forEach(function(ms){liveScrollT.push(setTimeout(function(){
      var c=$('#sxCard');if(c&&!asking)c.scrollIntoView({block:'start'});},ms));});
    liveScrollT.push(setTimeout(stop,2600));
    liveBackUntil=Date.now()+60000;
  }
  /* Closing the sign-in box that can open over the page on a reload throws
     the page back to the top; bring the question back into view after it. */
  var liveBackUntil=0;
  document.addEventListener('click',function(e){
    var d=Date.now()<=liveBackUntil&&e.target&&e.target.closest&&e.target.closest('[role="dialog"],dialog');
    if(!d||d.closest('#sxHub'))return;
    setTimeout(function(){
      var c=$('#sxCard');if(!c||asking||(d.isConnected&&d.getClientRects().length))return;
      var r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)c.scrollIntoView({block:'start'});
      liveBackUntil=0;
    },350);
  },true);
  function liveMark(){
    if(liveResume||!SUBJ||!S)return;
    try{
      var q=view[idx];
      if(!asking&&q&&q.id&&S.tab!=='stats'&&S.tab!=='trend')localStorage.setItem(liveKey(),JSON.stringify({k:posKey(),id:q.id,t:Date.now(),cl:q.cl?[q.cl.lesson,q.cl.label]:null}));
      /* only the start screen you chose (a round that ended, or Start over) clears it */
      else if(asking&&askForced)localStorage.removeItem(liveKey());
    }catch(_){}
  }
  function save() {
    liveMark();
    var code=stateKey(SUBJ,stateOwner),state=S;
    clearTimeout(saveT[code]);
    saveT[code]=setTimeout(function(){persistState(code,state);delete saveT[code];},250);
  }

  /* ---------- shared answer history ----------
     The hub is not a separate scorebook. Every answer here goes into
     USER_REVIEW_LOG, the same table the per-lesson samplex buttons write to,
     and the hub seeds itself from that table when a subject opens. So a
     question answered in a lesson already counts as answered in the hub, and
     an answer given here shows up in lesson mastery, mistakes and dues.

     localStorage stays as the outbox, not as the record: unsent attempts
     survive a reload or a lost connection and are flushed on the next chance. */
  var OUT_KEY = 'bmsom-samplex-hub-outbox-';
  var sending = false, histLoaded = {}, histFlight = {}, histStatus = {}, histOnce = {};

  function bridge() {
    try {
      if (typeof google === 'undefined' || !google.script || !google.script.run) return null;
      if (typeof authToken === 'undefined' || !authToken) return null;
      return google.script.run;
    } catch (e) { return null; }
  }
  function token() { try { return authToken; } catch (e) { return ''; } }

  function outPrefix(who){return OUT_KEY+(who?who+'|':'guest|');}
  var outMemory=Object.create(null),restoreFlight=Object.create(null);
  function outKey(subj,who){return outPrefix(who===undefined?owner():who)+subj;}
  function outbox(subj,who){
    var key=outKey(subj,who),mem=outMemory[key];
    try {
      var raw=localStorage.getItem(key),stamp=Number(localStorage.getItem('bmsom-outbox-stamp:'+key))||0;
      if(raw!==null&&(!mem||stamp>mem.at)){var list=JSON.parse(raw);if(Array.isArray(list))mem=outMemory[key]={at:stamp,items:list};}
    }catch(_){}
    return mem?mem.items.slice():[];
  }
  function setOutbox(subj,list,who){
    var key=outKey(subj,who),entry={at:Date.now(),items:list.slice()};
    outMemory[key]=entry;
    try{localStorage.setItem(key,JSON.stringify(entry.items));localStorage.setItem('bmsom-outbox-stamp:'+key,String(entry.at));}catch(_){}
    progressPut('outbox:'+key,entry);
  }
  function restorePending(who){
    if(!who||restoreFlight[who])return;
    restoreFlight[who]=true;
    var prefix=outPrefix(who);
    progressPrefix('outbox:'+prefix).then(function(entries){
      entries.forEach(function(row){
        var key=row.key.slice(7),subject=key.slice(prefix.length),saved=row.value;
        if(!saved||!Array.isArray(saved.items)||!subject)return;
        var localExists=false,localStamp=0;
        try{localExists=localStorage.getItem(key)!==null;localStamp=Number(localStorage.getItem('bmsom-outbox-stamp:'+key))||0;}catch(_){}
        var mem=outMemory[key];
        if((mem&&mem.at>=saved.at)||(localExists&&(!localStamp||localStamp>=saved.at)))return;
        outMemory[key]=saved;
      });
      if(owner()===who){if(mounted&&S&&stateOwner===who){var pendingState={h:{}};replayPendingHistory(pendingState,SUBJ,who);S.h=mergeHistory(S.h,pendingState.h);hydrateHistory();if(D.length)all(delayedTopicResume());}showPending();flushSoon(500);}
    });
  }

  /* Fold one server record into the local one. The server is authoritative for
     anything it already knows; local-only attempts that have not been sent yet
     are layered back on top by replayOutbox. */
  function syncKey(subj){return owner()+'|'+subj;}
  function syncLabel(){
    var el=$('#sxSync');if(!el||!mounted)return;
    var status=histStatus[syncKey(SUBJ)],who=owner();
    var known=D.filter(function(q){return S.h[q.id]&&S.h[q.id].n;}).length.toLocaleString();
    /* a plain refresh button; the count of known questions moves to its tooltip */
    el.textContent=!who?'Sign in to sync':status==='loading'?'\u21bb Checking…':status==='error'?'\u21bb Retry':status==='ready'?'\u21bb Refresh':'\u21bb Syncing…';
    el.title=who?(status==='error'?'History sync delayed. ':'Refresh your answer history. ')+known+' known question'+(known==='1'?'':'s')+' on this device and account.':'Guest responses are separate from account response sync.';
    el.setAttribute('aria-label',el.title);
    el.disabled=!who||status==='loading';
  }
  function answerPick(q,raw){
    if(typeof raw!=='string')return undefined;if(q.open)return raw;
    var p=raw.trim().toUpperCase();if(q.letters.indexOf(p)>=0)return p;
    var hit=p.match(/^([A-J])[\s.):\-]/);if(hit&&q.letters.indexOf(hit[1])>=0)return hit[1];
    var label=plain(raw).trim().toLowerCase();
    var matches=q.letters.filter(function(l){return plain(q.raw.choices[l]).trim().toLowerCase()===label;});
    return matches.length===1?matches[0]:undefined;
  }
  function latestRecorded(q){var h=S.h[q.id],a=S.ans[q.id];if(a&&Number(a.at||0)>Number(h&&h.at||0))return a;return h&&h.n?{ok:!!h.l,p:answerPick(q,h.p),at:h.at}:a;}
  /* A question asked in several batches is one record: answering any copy
     marks every copy answered, so Unanswered, Continue and the grid skip the
     others. A copy reopened for a new round only counts a later answer. */
  function visibleRecorded(q){if(sxModifiedErgotamine(q))return null;var own=function(m){var h=latestRecorded(m),r=Number(S.reopened[m.id]||0);return S.ans[m.id]||(!r||(h&&Number(h.at||0)>r)?h:null);},x=own(q);if(x||!q.dm)return x;var r=Number(S.reopened[q.id]||0),best=null;q.dm.forEach(function(m){if(m===q||sxModifiedErgotamine(m))return;var y=own(m);if(y&&Number(y.at||0)>=r&&(!best||Number(y.at||0)>Number(best.at||0)))best=y;});return best;}
  function replayPendingHistory(state,subj,who){
    var known=normalHistory(state.h);
    outbox(subj,who).forEach(function(a){
      var h=known[a.questionId],at=Date.parse(a.answeredAt)||0;if(h&&at<=h.at)return;
      if(!h)h=known[a.questionId]={n:0,w:0,f:a.ok?1:0,l:0,at:0};
      h.n++;if(!a.ok)h.w++;h.l=a.ok?1:0;h.at=at;h.p=String(a.selected==null?'':a.selected);
    });state.h=known;
  }
  function seedHistory(subj,force){
    var run=bridge(),who=owner(),key=syncKey(subj);
    if(!run||!who||!mounted||mounted.subj!==subj||stateOwner!==who){syncLabel();return;}
    if(histFlight[key]||(!force&&histLoaded[key]&&Date.now()-histLoaded[key]<60000&&Object.keys(S.h||{}).length)){syncLabel();return;}
    var state=S,mount=mounted,finished=false;
    histFlight[key]=1;histStatus[key]='loading';syncLabel();
    function current(){return S===state&&mounted===mount&&mounted.subj===subj&&owner()===who;}
    function failed(err){
      if(finished)return;finished=true;clearTimeout(timer);delete histFlight[key];histStatus[key]='error';histLoaded[key]=Date.now()-45000;
      console.warn('[samplex hub] account history sync failed',err&&err.message||'Unavailable');if(current()){syncLabel();if(D.length){scoreView();if(S.tab==='stats')renderCard();}}
    }
    var timer=setTimeout(function(){failed(new Error('History request timed out; local responses retained'));},180000);
    run.withSuccessHandler(function(res){
      if(finished)return;
      if(!res||!res.history||typeof res.history!=='object'||res.ok===false){failed(new Error('Missing review history'));return;}
      finished=true;clearTimeout(timer);delete histFlight[key];histLoaded[key]=Date.now();
      if(!current()){histLoaded[key]=0;return;}
      var serverState={h:normalHistory(res.history)};
      replayPendingHistory(serverState,subj,who);
      state.h=mergeHistory(serverState.h,state.h);hydrateHistory();
      persistState(stateKey(subj,who),state);
      if(!histOnce[key]){histOnce[key]=1;behind=null;}
      histStatus[key]='ready';if(D.length)all(delayedTopicResume());syncLabel();
    }).withFailureHandler(failed).getSamplexHubHistory({subject:subj,authToken:token()});
  }
  /* Dec 29: generated questions live beside the bank (SB.gen), not in D, so
     answers to them were saved to the account but never read back on another
     device. Every place that reads saved answers now walks both. */
  function syncQs(){var g=(SB&&SB.subj===SUBJ&&SB.gen)||[],v=(SB&&SB.subj===SUBJ&&SB.varQs)||[],u=(SB&&SB.subj===SUBJ&&SB.usm)||[];return g.length||v.length||u.length?D.concat(g,v,u):D;}
  function hydrateHistory(){
    syncQs().forEach(function(q){
      var h=S.h[q.id],a=S.ans[q.id],reopen=Number(S.reopened[q.id]||0);if(!h||!h.n||(reopen&&h.at<=reopen))return;
      if(reopen&&h.at>reopen)delete S.reopened[q.id];
      var p=answerPick(q,h.p);if(p===undefined)return;
      if(!a||!a.at||h.at>=a.at)S.ans[q.id]={p:p,ok:!!h.l,synced:true,at:h.at};
    });
  }
  function refreshHistory(force){
    if(!mounted||!S)return;
    if(stateOwner!==owner()){if(mounted.quotaResume){quotaTrace('discard-owner-changed',mounted.quotaResume);mounted.quotaResume.cancelled=true;mounted.quotaResume=null;}persistActive();loadState();if(D.length){hydrateHistory();all();}showPending();}
    seedHistory(SUBJ,force);roundPull(force);
  }
  function reopenQuestion(id,at){S.reopened[id]=at||Date.now();delete S.ans[id];delete S.hint[id];sxIDForget(id);/* Dec 27: crossed-out choices start fresh each round */try{if(typeof ELIM==='object'&&ELIM)delete ELIM[id];}catch(e){}}

  function queueAttempt(q, picked, ok, startedAt) {
    if (!SUBJ || (q && q.gen)) { if (q && q.gen) persistActive(); return; }
    var list = outbox(SUBJ,stateOwner);
    list.push({
      /* Stable per-attempt id. The commit id of a batch is derived from its
         first attempt, so if a reply is lost and the batch goes out again the
         server recognizes it and records nothing twice. */
      cid: String(Date.now()).slice(-9) + '-' + Math.random().toString(36).slice(2, 8),
      questionId: q.id,
      targetId: (q.raw && q.raw.targetId) || q.id,
      selected: picked,
      ok: !!ok,
      responseTimeSec: Math.max(0, Math.round((Date.now() - (startedAt || Date.now())) / 1000)),
      answeredAt: new Date(S.h[q.id]&&S.h[q.id].at||Date.now()).toISOString()
    });
    setOutbox(SUBJ, list,stateOwner);
    persistActive();
    showPending();
    flushSoon();
  }

  /* Same batch size for normal sends and unload beacons: a commit id is taken
     from the first attempt, so both must carry the same attempts under it. */
  var BATCH = 150;
  var flushT = 0, retryMs = 0;
  function flushSoon(ms) {
    clearTimeout(flushT);
    flushT = setTimeout(flush, ms == null ? 4000 : ms);
  }

  /* Every subject with attempts still waiting, current subject first, so an
     answer given in Pharma still goes out after you switch to Patho. */
  function pendingSubjects() {
    var out = [],who=owner(),prefix=outPrefix(who);if(!who)return out;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(prefix) === 0 && outbox(k.slice(prefix.length),who).length) out.push(k.slice(prefix.length));
      }
    } catch (e) {}
    Object.keys(outMemory).forEach(function(k){if(k.indexOf(prefix)===0){var subj=k.slice(prefix.length);if(outbox(subj,who).length&&out.indexOf(subj)<0)out.push(subj);}});
    out.sort(function (a, b) { return (b === SUBJ) - (a === SUBJ); });
    return out;
  }

  function payload(subj, batch) {
    var stamp = String(batch[0].cid || (Date.now() + '-x'));
    /* The server's id pattern allows letters, digits and hyphens only. */
    return {
      subject: subj,
      sessionId: 'HUB-' + String(subj).replace(/[^A-Za-z0-9]/g, '') + '-' + stamp,
      clientCommitId: 'HUB-' + stamp,
      attempts: batch.map(function (a) {
        return { questionId: a.questionId, targetId: a.targetId, selected: a.selected,
                 responseTimeSec: a.responseTimeSec, answeredAt: a.answeredAt };
      }),
      authToken: token()
    };
  }

  /* One commit id per batch: if the reply is lost and the batch is retried,
     the server recognizes the id and records nothing a second time.

     The server shares one save lock with lesson samplex saves and answers
     BMSOM_BUSY while another save holds it. That is normal, so a failed send
     is retried on a timer (5s, 10s, 20s ... up to 60s) instead of waiting for
     the next answer; before this, the last answers of a session could sit in
     the outbox until the student happened to answer again. */
  function flush() {
    if (sending) return;
    var subj = pendingSubjects()[0]; if (!subj) { retryMs = 0; showPending(); return; }
    var run = bridge();
    if (!run) { flushSoon(3000); return; } /* not signed in yet: look again shortly */
    var who=owner(),batch=outbox(subj,who).slice(0,BATCH);
    sending = true; showPending();
    /* A reply that never comes (a dropped connection on iPad) used to leave
       "Saving…" up for good. After 30 seconds the batch is treated as not
       sent and retried; the commit id makes a late duplicate harmless.
       Dec 24: the server often needs 45 to 80 seconds for a round (it waits for
       the shared save lock), so a 30 second limit gave up on saves that were
       about to succeed and kept "awaiting sync · retrying" up. Wait 150 s. */
    var live = true, stuck = setTimeout(function () { if (!live) return; live = false; sending = false; retryMs = Math.min(60000, retryMs ? retryMs * 2 : 5000); showPending(); flushSoon(retryMs); }, 150000);
    var done = function () { var was = live; live = false; clearTimeout(stuck); return was; };
    run.withSuccessHandler(function (result) {
      if (!done() && sending) return;
      if(result&&result.ok===false){sending=false;retryMs=Math.min(60000,retryMs?retryMs*2:5000);showPending();flushSoon(retryMs);return;}
      sending = false; retryMs = 0;
      /* Drop exactly the attempts that were sent, by id, from the subject they
         were sent for, even if the student switched subjects meanwhile. */
      var sent = {}; batch.forEach(function (a) { sent[a.cid] = 1; });
      setOutbox(subj,outbox(subj,who).filter(function(a){return !sent[a.cid];}),who);
      if(owner()===who&&mounted&&SUBJ===subj)seedHistory(subj,true);
      showPending();
      if (pendingSubjects().length) flushSoon(500);
    }).withFailureHandler(function (err) {
      if (!done()) return;
      sending = false;
      retryMs = Math.min(60000, retryMs ? retryMs * 2 : 5000);
      try { console.warn('[samplex hub] save not accepted yet, retrying in ' + retryMs / 1000 + 's:', err && err.message || err); } catch (e) {}
      showPending();
      flushSoon(retryMs);
    }).commitSamplexHubRound(payload(subj, batch));
  }

  /* Queue status describes outstanding client requests, not confirmed account
     writes. Even when the queue empties, check account history separately. */
  function sxPendingMessage(n, sendingNow, retryDelay, offline) {
    if (!n) return '';
    var count = n + ' answer' + (n === 1 ? '' : 's');
    if (offline) return count + ' queued · offline';
    if (sendingNow) return count + ' awaiting sync · sending…';
    return count + (retryDelay ? ' awaiting sync · retrying' : ' queued for sync');
  }
  function showPending() {
    var n = 0; pendingSubjects().forEach(function (s) { n += outbox(s).length; });
    var el = document.getElementById('sxSavePending'), inl = document.getElementById('sxSaveNote');
    var msg = sxPendingMessage(n, sending, retryMs, typeof navigator !== 'undefined' && navigator.onLine === false);
    var help = 'Outstanding requests on this browser. Tap to retry; account storage is not confirmed here.';
    /* Inside the hub the status sits in the "Jump to a question" row, so it
       never covers a question. The floating note is only for pages without
       the hub, as a small top-right note. */
    if (inl) { inl.hidden = !n; inl.textContent = msg; inl.title = help; inl.classList.toggle('s-wait', !sending); }
    if (!n || inl) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'sxSavePending';
      el.style.cssText = 'position:fixed;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:9999;padding:3px 9px;border-radius:999px;font:600 11px/1.4 system-ui,sans-serif;background:rgba(42,35,64,.92);color:#ffd479;border:1px solid #6b5a2a;cursor:pointer;opacity:.9';
      el.setAttribute('aria-live','polite');
      el.onclick = function () { retryMs = 0; flush(); };
      document.body.appendChild(el);
    }
    el.title = help;
    el.textContent = msg.replace('answer', 'samplex answer');
  }

  /* Last chance before the tab goes away: a normal request is cancelled when
     the page unloads, so send with sendBeacon, which the browser finishes on
     its own. The commit id makes a later duplicate send harmless, and the
     attempts stay in the outbox until a normal send confirms them. */
  function beaconAll() {
    if (!navigator.sendBeacon || !token()) return;
    var access='';try{access=sessionStorage.getItem('bmsom-site-access-token-v1')||'';}catch(_){}
    pendingSubjects().forEach(function (subj) {
      var batch = outbox(subj).slice(0, BATCH);
      if (!batch.length) return;
      try {
        navigator.sendBeacon(BEACON_URL(), new Blob([JSON.stringify({ fn: 'commitSamplexHubRound', args: [payload(subj, batch)], gateToken: access, accountToken: (function () { try { return localStorage.getItem('bmsom_auth_token') || ''; } catch (_) { return ''; } })() })], { type: 'text/plain;charset=utf-8' }));
      } catch (e) {}
    });
  }
  function BEACON_URL() {
    return 'https://script.google.com/macros/s/AKfycbz-Rp0KBD6_Pzlzb15eC4aLGBt0NrO6WNQOUd4HfNXKcuV8qBKFBe_oFEVMFnv5mvXV/exec';
  }
  try {
    window.addEventListener('visibilitychange', function () { if (document.hidden) { persistActive(); flush(); roundBeacon(); } else { retryMs = 0; flushSoon(500); refreshHistory(true); } });
    window.addEventListener('pagehide', function(){persistActive();beaconAll();roundBeacon();});
    window.addEventListener('online', function () { retryMs = 0; flushSoon(500); refreshHistory(true); });
    window.addEventListener('focus',function(){refreshHistory(false);});
    /* Answers left over from an earlier visit go out as soon as the page is up. */
    setTimeout(function () { flushSoon(0); }, 2000);
  } catch (e) {}


  /* ---------- round sync ----------
     The review log above carries answers only. Where the student stopped, which
     round is running, filters and stars live in one small file per subject in
     the student's account (the same store the 2nd Shifting hub uses), so
     another device can continue the same round. Answers are mirrored there too.
     Question ids are stored as short hashes to keep the file small. */
  var asking = true;                  /* the start screen is showing */
  var askForced = false;              /* the start screen was opened on purpose */
  var RS = {}, hashOf = Object.create(null);
  function qh(id) {
    if (hashOf[id]) return hashOf[id];
    var a = 0x811c9dc5, b = 0x9e3779b1;
    for (var i = 0; i < id.length; i++) { var c = id.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519); b ^= b >>> 13; }
    a = (a ^ (a >>> 15)) >>> 0; b = (b ^ (b >>> 16)) >>> 0;
    var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', out = '';
    for (var k = 0; k < 3; k++) out += A[(a >>> (k * 6)) & 63] + A[(b >>> (k * 6)) & 63];
    return (hashOf[id] = out);
  }
  function hashes(str) { return String(str || '').match(/.{6}/g) || []; }
  function roundSlot(subj, who) { var k = who + '|' + subj; return RS[k] || (RS[k] = { subj: subj, who: who, doc: null, at: 0, status: '', t: 0, busy: false, again: false, state: null }); }
  function touchOf(st) {
    if (st.touch) return st.touch;
    var m = 0; Object.keys(st.ans || {}).forEach(function (id) { var a = st.ans[id]; if (a && !a.synced && a.at > m) m = a.at; });
    return m;
  }
  function roundEncode(st) {
    var doc = { v: 1, touch: touchOf(st), a: {}, r: {}, s: {}, rounds: st.rounds || [], sess: null };
    Object.keys(st.h || {}).forEach(function (id) { var h = st.h[id]; if (h && h.n) doc.a[qh(id)] = [h.n, h.w, h.f, h.l, h.at || 0, h.p == null ? null : String(h.p).slice(0, 80)]; });
    Object.keys(st.reopened || {}).forEach(function (id) { if (st.h[id]) doc.r[qh(id)] = Number(st.reopened[id]) || 0; });
    Object.keys(st.star || {}).forEach(function (id) { doc.s[qh(id)] = 1; });
    Object.keys(st.starT || {}).forEach(function (id) { doc.s[qh(id)] = st.star[id] ? st.starT[id] : -st.starT[id]; });
    doc.vx = {}; Object.keys(st.vmx || {}).forEach(function (k) { if (st.vmx[k]) doc.vx[k] = Number(st.vmx[k]) || 0; });
    doc.fl = {}; Object.keys(st.fl || {}).forEach(function (id) { var f = st.fl[id]; if (f && f.t) doc.fl[id] = [f.t, String(f.n || '').slice(0, 300), f.d ? 1 : 0]; });
    /* Dec 30: the same key the page uses for its place (SBR mode and question
       shuffle included), so the account keeps the question actually on screen. */
    var key = posKeyOf(st);
    doc.sess = { tab: st.tab, f: st.f, qx: st.qx || '', sh: st.shuffle || 0, mode: st.mode || '',
      mi: st.mode && st.modeIds ? Object.keys(st.modeIds).map(qh).join('') : '', pos: st.pos[key] ? qh(st.pos[key]) : '' };
    return doc;
  }
  function roundMerge(x, y) {
    if (!x) return y; if (!y) return x;
    var newer = (y.touch || 0) > (x.touch || 0) ? y : x, out = { v: 1, touch: newer.touch || 0, a: {}, r: {}, s: {}, sess: newer.sess || null, rounds: [], fl: {}, vx: {} };
    [x, y].forEach(function (d) {
      Object.keys(d.vx || {}).forEach(function (k) { out.vx[k] = Math.max(out.vx[k] || 0, Number(d.vx[k]) || 0); });
      Object.keys(d.fl || {}).forEach(function (k) { var n = d.fl[k]; if (Array.isArray(n) && (!out.fl[k] || n[0] > out.fl[k][0])) out.fl[k] = n; });
      Object.keys(d.a).forEach(function (k) {
        var o = out.a[k], n = d.a[k]; if (!o) { out.a[k] = n; return; }
        var last = n[4] > o[4] ? n : o;
        out.a[k] = [Math.max(o[0], n[0]), Math.max(o[1], n[1]), o[2], last[3], last[4], last[5]];
      });
      Object.keys(d.r).forEach(function (k) { out.r[k] = Math.max(out.r[k] || 0, d.r[k]); });
      Object.keys(d.s).forEach(function (k) { if (!out.s[k] || Math.abs(d.s[k]) > Math.abs(out.s[k])) out.s[k] = d.s[k]; });
      (d.rounds || []).forEach(function (r) { if (r && r.t && !out.rounds.some(function (z) { return z.t === r.t; })) out.rounds.push(r); });
    });
    out.rounds = out.rounds.sort(function (a, b) { return a.t - b.t; }).slice(-24);
    return out;
  }
  /* Wire form: reopened questions grouped by the moment they were reopened. */
  function roundPack(doc) {
    var g = {}, keep = Object.keys(doc.a).sort(function (p, q) { return doc.a[q][4] - doc.a[p][4]; });
    Object.keys(doc.r).forEach(function (k) { var a = doc.a[k]; if (a && a[4] > doc.r[k]) return; var t = doc.r[k]; g[t] = (g[t] || '') + k; });
    var out = { v: 1, touch: doc.touch, sess: doc.sess, rounds: doc.rounds, s: doc.s, fl: doc.fl || {}, vx: doc.vx || {}, r: g, a: {} };
    var room = 280000 - JSON.stringify(out).length;
    for (var i = 0; i < keep.length; i++) { var row = doc.a[keep[i]]; room -= JSON.stringify(row).length + 10; if (room < 0) break; out.a[keep[i]] = row; }
    return out;
  }
  function roundUnpack(raw) {
    if (!raw || raw.v !== 1) return null;
    var obj = function (o) { return o && typeof o === 'object' ? o : {}; };
    var doc = { v: 1, touch: Number(raw.touch) || 0, sess: raw.sess || null, rounds: Array.isArray(raw.rounds) ? raw.rounds : [], a: {}, r: {}, s: obj(raw.s), fl: obj(raw.fl), vx: obj(raw.vx) }, a = obj(raw.a), r = obj(raw.r);
    Object.keys(a).forEach(function (k) { if (Array.isArray(a[k]) && a[k][0] > 0) doc.a[k] = a[k]; });
    Object.keys(r).forEach(function (t) { hashes(r[t]).forEach(function (k) { doc.r[k] = Number(t) || 0; }); });
    return doc;
  }
  /* Fold the account copy into the open hub. Safe to repeat: it runs again as
     more of the question bank arrives. */
  function roundApply(slot) {
    var doc = slot.doc, st = S;
    if (!doc || !D.length || !mounted || mounted.subj !== slot.subj || stateOwner !== slot.who) return;
    var id = {}, rec = {}, adopted = false;
    syncQs().forEach(function (q) {
      var k = qh(q.id), a = doc.a[k], r = doc.r[k] || 0, s = doc.s[k]; id[k] = q.id;
      if (a) rec[q.id] = { n: a[0], w: a[1], f: a[2], l: a[3], at: a[4], p: a[5] == null ? undefined : a[5] };
      if (r && r > Number(st.reopened[q.id] || 0) && r >= Number(st.h[q.id] && st.h[q.id].at || 0)) st.reopened[q.id] = r;
      if (r && st.ans[q.id] && Number(st.ans[q.id].at || 0) <= r) delete st.ans[q.id];
      if (s) { var mine = (st.starT || {})[q.id] || (st.star[q.id] ? 1 : 0);
        if (Math.abs(s) > mine) { if (s > 0) st.star[q.id] = 1; else delete st.star[q.id]; st.starT[q.id] = Math.abs(s); } }
    });
    st.h = mergeHistory(st.h, rec); hydrateHistory();
    st.fl = st.fl || {};
    Object.keys(doc.fl || {}).forEach(function (fid) { var n = doc.fl[fid], o = st.fl[fid];
      if (Array.isArray(n) && (!o || n[0] > (o.t || 0))) st.fl[fid] = { t: n[0], n: n[1] || '', d: n[2] ? 1 : 0 }; });
    flagMirror();
    st.vmx = st.vmx || {}; Object.keys(doc.vx || {}).forEach(function (k) { var t = Number(doc.vx[k]) || 0; if (t > (st.vmx[k] || 0)) st.vmx[k] = t; });
    st.rounds = roundMerge({ a: {}, r: {}, s: {}, rounds: st.rounds || [] }, { a: {}, r: {}, s: {}, rounds: doc.rounds }).rounds;
    var x = doc.sess;
    if (x && sbrOpen && x.tab !== 'sbr') x = null; /* the hub opened in SBR; keep it there */
    /* Dec 30: this device showed a question more recently than the account's round was saved, so a
       refresh keeps the question you were on instead of taking the account's older place. */
    if (x && liveSeen && liveSeen.subj === slot.subj && liveSeen.who === slot.who && liveSeen.t >= (doc.touch || 0)) x = null;
    if (x && doc.touch > touchOf(st) && ['year', 'type', 'exam', 'case', 'rep', 'sbr', 'trend', 'stats'].indexOf(x.tab) >= 0) {
      var mi = null, mh = x.mode && MODE_NAME[x.mode] ? hashes(x.mi) : [];
      if (mh.length) { mi = {}; mh.forEach(function (k) { if (id[k]) mi[id[k]] = 1; }); if (!Object.keys(mi).length) mi = null; }
      /* Native and generated SBR cards arrive separately. Don't consume the
         account touch while its saved question or round members may still
         resolve. Answers/stars above merge independently, and a newer local
         touch still wins. Generated visibility is a local preference. */
      var genWait = x.tab === 'sbr' && !(SB && SB.subj === slot.subj && SB.list === D && SB.genDone) &&
        ((x.pos && !id[x.pos]) || mh.some(function (k) { return !id[k]; }));
      if (!genWait && (!x.pos || id[x.pos] || !loading)) {   /* wait for the part of the bank that holds the saved question */
        st.tab = x.tab; st.f = Object.assign(blankState().f, x.f || {}); st.qx = String(x.qx || ''); st.shuffle = Number(x.sh) || 0;
        st.mode = mi ? x.mode : ''; st.modeIds = mi;
        if (id[x.pos]) st.pos[posKey()] = id[x.pos];
        if (!loading) st.touch = doc.touch;
        adopted = true;
      }
    }
    if (adopted) { cancelTopicResume(); asking = true; askForced = false; }
    save();
  }
  function roundStatus(slot, status) { slot.status = status; if (asking && mounted && mounted.subj === slot.subj && D.length) renderCard(); }
  function roundPull(force) {
    var run = bridge(), who = owner(), subj = SUBJ, state = S;
    if (!run || !who || !subj || !state || stateOwner !== who) return;
    var slot = roundSlot(subj, who); slot.state = state;
    if (slot.busy || Date.now() - slot.at < (force ? 15000 : 120000)) return;
    slot.busy = true; slot.at = Date.now(); roundStatus(slot, slot.doc ? slot.status : 'loading');
    run.withSuccessHandler(function (res) {
      slot.busy = false; slot.pulled = true;
      slot.doc = roundMerge(slot.doc, roundUnpack(res && res.data)); slot.status = 'ready';
      if (S === state) { roundApply(slot); if (slot.grouped !== state) { slot.grouped = state; behind = null; } if (mounted && D.length) all(delayedTopicResume()); }
      if (state.rDirty || slot.again || (!slot.doc && touchOf(state))) { slot.again = false; roundPush(slot, 500); }
    }).withFailureHandler(function (err) {
      slot.busy = false; slot.at = Date.now() - 100000;
      console.warn('[samplex hub] round not loaded:', err && err.message || err); roundStatus(slot, 'error');
      if (slot.again) { slot.again = false; roundPush(slot, 30000); }
    }).getMyStudyProgress(token(), 'sxhub.' + subj);
  }
  /* Read, merge, then write, so two open devices do not erase each other. */
  function roundPush(slot, ms) {
    clearTimeout(slot.t);
    slot.t = setTimeout(function () {
      var run = bridge(), state = slot.state;
      if (!run || owner() !== slot.who || !state) return;
      if (slot.busy) { slot.again = true; return; }
      slot.busy = true; slot.first = 0;
      var fail = function (err) { slot.busy = false; console.warn('[samplex hub] round not saved yet:', err && err.message || err); roundStatus(slot, 'error'); roundPush(slot, 30000); };
      run.withSuccessHandler(function (res) {
        slot.pulled = true;
        slot.doc = roundMerge(slot.doc, roundUnpack(res && res.data));
        var merged = roundMerge(slot.doc, roundEncode(state)), sentAt = state.rDirty, wire = roundPack(merged);
        bridge() ? bridge().withSuccessHandler(function () {
          slot.busy = false; slot.doc = merged; if (state.rDirty === sentAt) state.rDirty = 0;
          persistState(stateKey(slot.subj, slot.who), state); roundStatus(slot, 'ready');
          if (state.rDirty || slot.again) { slot.again = false; roundPush(slot, 5000); }
        }).withFailureHandler(fail).saveMyStudyProgress({ authToken: token(), key: 'sxhub.' + slot.subj, data: wire, clientUpdatedAt: new Date().toISOString() }) : fail('signed out');
      }).withFailureHandler(fail).getMyStudyProgress(token(), 'sxhub.' + slot.subj);
    }, ms);
  }
  /* The student did something: this device now holds the newest round. */
  function touch() {
    cancelTopicResume();
    if (!S) return; S.touch = S.rDirty = Date.now();
    var who = owner(); if (!who || stateOwner !== who) return;
    var slot = roundSlot(SUBJ, who); slot.state = S; slot.first = slot.first || Date.now();
    roundPush(slot, Math.max(500, Math.min(5000, 20000 - (Date.now() - slot.first))));
  }
  function roundBeacon() {
    if (!navigator.sendBeacon || !token()) return;
    var access = ''; try { access = sessionStorage.getItem('bmsom-site-access-token-v1') || ''; } catch (_) {}
    Object.keys(RS).forEach(function (k) {
      var slot = RS[k]; if (!slot.pulled || !slot.state || !slot.state.rDirty || slot.who !== owner()) return;
      try {
        var body = JSON.stringify({ fn: 'saveMyStudyProgress', args: [{ authToken: token(), key: 'sxhub.' + slot.subj, data: roundPack(roundMerge(slot.doc, roundEncode(slot.state))), clientUpdatedAt: new Date().toISOString() }], gateToken: access, accountToken: (function () { try { return localStorage.getItem('bmsom_auth_token') || ''; } catch (_) { return ''; } })() });
        if (body.length < 60000) navigator.sendBeacon(BEACON_URL(), new Blob([body], { type: 'text/plain;charset=utf-8' }));
      } catch (e) {}
    });
  }
  function toggleStar(q) {
    if (S.star[q.id]) delete S.star[q.id]; else S.star[q.id] = 1;
    S.starT[q.id] = Date.now(); stay[q.id] = 1; touch();
  }
  /* Mistake flags: marked per question, synced with the account like stars,
     and mirrored on this device across subjects so they can be copied out. */
  var FLAG_KEY = 'bmsom-sx-flags-v1', flagEdit = '';
  function flagOn(id) { var f = S && S.fl && S.fl[id]; return !!(f && f.t && !f.d && !coteFixed(id, f.t)); }
  /* Dec 29: "it should disappear once fixed". cote-fixed.json lists each question whose COTE report was
     fixed, with the time of the fix. A report made before that time is closed here (on this device and,
     through the usual sync, in the account); a new report made after the fix still shows. */
  var COTE_FIXED = {}, coteSweptS = null;
  function coteFixed(id, t) { var x = COTE_FIXED[id]; return !!(x && (t || 0) < x); }
  function coteSweep() {
    if (!Object.keys(COTE_FIXED).length) return;
    var all = flagStore(), dev = false;
    Object.keys(all).forEach(function (sj) { Object.keys(all[sj] || {}).forEach(function (id) { if (coteFixed(id, all[sj][id].t)) { delete all[sj][id]; dev = true; } }); if (all[sj] && !Object.keys(all[sj]).length) delete all[sj]; });
    if (dev) try { localStorage.setItem(FLAG_KEY, JSON.stringify(all)); } catch (e) {}
    if (!S || !S.fl) return;
    var ch = false, now = Date.now();
    Object.keys(S.fl).forEach(function (id) { var f = S.fl[id]; if (f && f.t && !f.d && coteFixed(id, f.t)) { S.fl[id] = { t: now, n: f.n || '', d: 1 }; ch = true; } });
    if (ch) { try { flagMirror(); } catch (e) {} touch(); }
  }
  try {
    fetch('/cote-fixed.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-cache', credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var m = {}; Object.keys((d && d.fixed) || {}).forEach(function (id) { var t = Date.parse(d.fixed[id]); if (t) m[id] = t; });
      COTE_FIXED = m; coteSweptS = null; coteSweep(); coteSweptS = S;
      try { if (mounted && S) soft(); } catch (e) {}
    }).catch(function () {});
  } catch (e) {}

  function flagStore() { try { var o = JSON.parse(localStorage.getItem(FLAG_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function flagMirror() {
    if (!SUBJ || !S) return;
    var all = flagStore(), mine = {}, byId = {};
    D.forEach(function (q) { byId[q.id] = q; });
    Object.keys(S.fl || {}).forEach(function (id) {
      var f = S.fl[id]; if (!f || !f.t || f.d) return;
      var q = byId[id], old = all[SUBJ] && all[SUBJ][id] || {};
      mine[id] = { t: f.t, n: f.n || '', yr: q ? q.yr : old.yr || '', tp: q ? q.tp : old.tp || '',
        q: q ? plain(q.raw && q.raw.stem || '').replace(/\s+/g, ' ').slice(0, 140) : old.q || '' };
    });
    if (Object.keys(mine).length) all[SUBJ] = mine; else delete all[SUBJ];
    try { localStorage.setItem(FLAG_KEY, JSON.stringify(all)); } catch (e) {}
  }
  function flagSet(q, on, note) {
    var o = S.fl[q.id] || {};
    S.fl[q.id] = { t: Date.now(), n: note == null ? (o.n || '') : String(note).trim().slice(0, 300), d: on ? 0 : 1 };
    stay[q.id] = 1; flagMirror(); touch();
  }
  function flagCount() { var all = flagStore(), n = 0; Object.keys(all).forEach(function (k) { n += Object.keys(all[k] || {}).length; }); return n; }
  function flagText() {
    var all = flagStore(), rows = ['Subject\tQuestion ID\tCOTE at\tBatch\tTopic\tNote\tQuestion'];
    Object.keys(all).sort().forEach(function (sj) {
      Object.keys(all[sj]).sort(function (a, b) { return all[sj][a].t - all[sj][b].t; }).forEach(function (id) {
        var f = all[sj][id], cl = function (v) { return String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ').trim(); };
        rows.push([sj, id, new Date(f.t).toISOString().slice(0, 16).replace('T', ' '), cl(f.yr), cl(f.tp), cl(f.n), cl(f.q)].join('\t'));
      });
    });
    return rows.join('\n');
  }
  function flagPanel(open) {
    var pn = $('#sxFlagsPanel'); if (!pn) return;
    if (!open) { pn.hidden = true; pn.innerHTML = ''; return; }
    var n = flagCount();
    pn.hidden = false;
    pn.innerHTML = '<p><strong>' + n + ' COTE question' + (n === 1 ? '' : 's') + '</strong> on this device, every subject. When you are signed in they are saved to your account and get fixed from there, and each one clears once its question is fixed.</p>' +
      '<textarea id="sxFlagsText" readonly aria-label="COTE questions">' + esc(flagText()) + '</textarea>' +
      '<div class="sxFlagAct" style="display:flex;gap:6px;margin-top:8px"><button class="sxBtn" id="sxFlagsCopy">Copy</button><button class="sxBtn" id="sxFlagsClose">Close</button></div>';
  }

  /* ---------- start screen: ask before starting ---------- */
  function idsCount(m) { var x = modeIds(m); return x ? Object.keys(x).length : 0; }
  function nextOpen() {
    for (var i = 0; i < view.length; i++) { var at = (idx + i) % view.length; if (!visibleRecorded(view[at])) return at; }
    return -1;
  }
  function askBtn(go, title, sub, main, off) {
    return '<button type="button" class="sxAskB' + (main ? ' s-main' : '') + '" data-ask="' + go + '"' + (off ? ' disabled' : '') + '><b>' + title + '</b><span>' + esc(sub) + '</span></button>';
  }
  function renderAsk(el) {
    var done = 0, ok = 0, who = owner(), slot = who && RS[who + '|' + SUBJ], st = slot && slot.status;
    view.forEach(function (q) { var x = visibleRecorded(q); if (x) { done++; if (x.ok) ok++; } });
    var at = nextOpen(), n = view.length, qs = function (k) { return k.toLocaleString() + ' question' + (k === 1 ? '' : 's'); };
    var miss = idsCount('mistakes'), left = idsCount('unfinished'), where = S.mode ? MODE_NAME[S.mode] + ' · ' : '';
    var picked = [].concat(S.tab === 'sbr' ? [] : S.f.tp, S.f.as, S.f.yr, S.tab === 'sbr' ? [] : S.f.sh, S.f.ty, S.f.src, S.f.sf, S.f.more);
    var h = '<div class="sxAsk"><h3>' + (at < 0 ? 'Round finished: ' + ok + ' of ' + n + ' correct' : done ? 'Continue or start a new round?' : 'Ready to start?') + '</h3>' +
      '<p>' + esc(where + (picked.length ? picked.slice(0, 2).join(', ') + (picked.length > 2 ? ' +' + (picked.length - 2) + ' more' : '') : 'All lessons') + ' · ' + done.toLocaleString() + ' of ' + qs(n) + ' answered' + (done ? ' · ' + Math.round(100 * ok / done) + '% correct' : '')) + '</p><div class="sxAskGo">';
    if (at >= 0) h += askBtn('go', done ? '▶ Continue' : '▶ Start', done ? 'Question ' + (at + 1).toLocaleString() + ' of ' + n.toLocaleString() : qs(n), true);
    h += askBtn('order', '🆕 New round', 'Start over, newest batch first', at < 0) + askBtn('new', '🔀 New round, shuffled', 'Start over in random order') +
      askBtn('mistakes', '❌ Mistakes only', miss ? qs(miss) : 'No mistakes here', false, !miss);
    if (done || S.mode) h += askBtn('unfinished', '⏳ Unfinished only', left ? qs(left) : 'All answered', false, !left);
    /* Jan 2 (Peaches): the bank-wide Dues is removed; Dues is per concept, on its end-of-round card */
    if (S.tab !== 'sbr' && sbReady() && SB.clusters.length) h += askBtn('sbr', '🧠 SBR mode', SB.clusters.length.toLocaleString() + ' concepts, one at a time');
    if (S.tab !== 'rep' && rxReady() && RX.sets.length) h += askBtn('repeats', '🔁 Repeats only', RX.sets.length.toLocaleString() + ' asked in 2+ batches');
    if (at < 0) h += askBtn('review', '👀 Review answers', 'Look back at this round');
    if (S.mode) h += askBtn('all', '📚 All questions', 'Leave ' + MODE_NAME[S.mode].toLowerCase());
    h += '</div><p role="status">' + (!who ? 'Guest progress is separate from account sync. Sign in for account responses.' : st === 'error' ? 'Round sync delayed. Keep this tab open until it reconnects.' : st === 'ready' ? 'Account answer history has a separate sync status. A new round keeps your past scores.' : 'Checking account round history…') + '</p></div>';
    el.innerHTML = h;
  }
  function askPick(go) {
    askForced = false;
    if (go === 'new' || go === 'order') { asking = false; newRound(go === 'new'); return; }
    if (MODE_NAME[go]) { startMode(go); return; }
    if (go === 'all') { asking = false; exitMode(); return; }
    if (go === 'sbr') { asking = false; S.tab = 'sbr'; touch(); all(); $('#sxCard').scrollIntoView({ block: 'start' }); return; }
    if (go === 'repeats') { asking = false; S.tab = 'rep'; touch(); all(); $('#sxCard').scrollIntoView({ block: 'start' }); return; }
    if (go === 'review') idx = 0; else { var at = nextOpen(); if (at >= 0) idx = at; }
    asking = false; shownAt = Date.now(); soft();
    $('#sxCard').scrollIntoView({ block: 'start' });
  }
  function askAgain() { asking = true; askForced = true; if (S.tab === 'stats' || S.tab === 'trend') S.tab = 'sbr'; all(); $('#sxCard').scrollIntoView({ block: 'nearest' }); }

  function pass(q, skip) {
    var f = S.f;
    if (S.mode && S.modeIds && !S.modeIds[q.id]) return false;
    if (S.tab === 'case' && !q.isCase) return false;
    if (S.tab === 'sbr' && !q.cl) return false;
    if (S.tab === 'rep') {
      if (!q.rs) return false;
      if (skip !== 'rc' && f.rc && f.rc.length && f.rc.indexOf(q.rc) < 0) return false;
    }
    if (skip !== 'as' && f.as.length && f.as.indexOf(q.as) < 0) return false;
    if (skip !== 'yr' && f.yr.length && f.yr.indexOf(q.yr) < 0) return false;
    /* SBR has no Lesson or Shift row: its side list already groups lessons
       under their shifting, so a choice made on another tab is ignored here. */
    var sbNoLs = S.tab === 'sbr';
    if (!sbNoLs && skip !== 'sh' && f.sh.length && f.sh.indexOf(q.sh) < 0) return false;
    if (!sbNoLs && skip !== 'tp' && f.tp.length && f.tp.indexOf(q.tp) < 0) return false;
    if (skip !== 'ty' && f.ty.length && f.ty.indexOf(q.ty) < 0) return false;
    if (skip !== 'src' && f.src.length && f.src.indexOf(q.src) < 0) return false;
    if (skip !== 'sf' && f.sf.length && f.sf.indexOf(q.sf) < 0) return false;
    if (skip !== 'more' && f.more.length && !stay[q.id]) {
      var a = S.ans[q.id];
      for (var i = 0; i < f.more.length; i++) {
        var m = f.more[i];
        if (m === 'High-yield ★' && !q.hy) return false;
        if (m === 'Starred' && !S.star[q.id]) return false;
        if (m === 'COTE' && !flagOn(q.id)) return false;
        /* Answered and wrong mean answered anywhere, not just in this view:
           S.h carries the shared record, so a question done from a lesson
           samplex button is not offered again here as unanswered. */
        if (m === 'Unanswered' && everAnswered(q)) return false;
        if(m==='Wrong'&&!(grpLatest(q)&&!grpLatest(q).ok))return false;
        if (m === 'Missed 2+' && !(grpH(q) && grpH(q).w >= 2)) return false;
      }
    }
    if (S.qx && q.search.indexOf(S.qx.toLowerCase()) < 0) return false;
    return true;
  }
  /* Copies of one question (repeats across batches, same-paper duplicates)
     keep one record: attempts on any copy add up, the newest answer counts. */
  function grpH(q){
    var ms=q&&q.dm||[q],n=0,w=0,f=1,l=0,at=0,p;
    ms.forEach(function(m){var h=S.h[m.id];if(!h||!h.n)return;n+=h.n;w+=h.w;if(!h.f)f=0;if(Number(h.at||0)>=at){at=Number(h.at||0);l=h.l;p=h.p;}});
    return n?{n:n,w:w,f:f,l:l,at:at,p:p}:null;
  }
  function grpLatest(q){
    var ms=q&&q.dm||[q],best=null;
    ms.forEach(function(m){var x=latestRecorded(m);if(x&&(!best||Number(x.at||0)>Number(best.at||0)))best=x;});
    return best;
  }
  function dgOf(q){return q.dg||q.id;}
  function everAnswered(q){
    var hit=function(m){return !!(S.ans[m.id]||(S.h[m.id]&&S.h[m.id].n));};
    return hit(q)||!!(q.dm&&q.dm.some(hit));
  }
  function seeded(n) { var x = Math.sin(n) * 10000; return x - Math.floor(x); }
  // Keep the selected topics in view, but resume in the topic just opened.
  // This moves the cursor without changing answers, history, or filters.
  function nextUnansweredInTopic(items, start, topic) {
    var firstInTopic = -1;
    for (var step = 0; step < items.length; step++) {
      var at = (start + step) % items.length, item = items[at];
      if (item.tp !== topic) continue;
      if (firstInTopic < 0) firstInTopic = at;
      if (!visibleRecorded(item)) return at;
    }
    return firstInTopic < 0 ? start : firstInTopic;
  }
  /* Questions handled while a filter is on stay in view even when they stop
     matching it (an "Unanswered" question that was just answered), so the
     student can always step back. Changing a filter starts afresh: what is
     already answered moves behind, most recent last, and the student lands on
     the next unanswered question. The order then holds still until the next
     change, so nothing moves mid-round. */
  var stay = {}, viewKey = null, behind = null, freshView = false;
  function reviewing() { return S.f.more.some(function (m) { return m === 'Wrong' || m === 'Missed 2+' || m === 'Starred' || m === 'COTE'; }); }
  function computeView() {
    var key = posKey(), here = view[idx];
    freshView = key !== viewKey;
    if (freshView) { viewKey = key; stay = {}; behind = null; }
    view = D.filter(function (q) { return pass(q); });
    if (S.tab === 'rep') {
      var best = {};
      view.forEach(function (q) { var b = best[q.rs.id]; if (!b || rxPick(q, b)) best[q.rs.id] = q; });
      view = view.filter(function (q) { return best[q.rs.id] === q; });
    }
    if (S.tab !== 'rep' && S.tab !== 'sbr') {
      /* One card per question: copies from other batches share one record and
         show once (the 🔁 tag lists the years). */
      var one = {};
      view.forEach(function (q) { var k = dgOf(q), b = one[k]; if (!b || (!!S.ans[q.id] !== !!S.ans[b.id] ? !!S.ans[q.id] : rxPick(q, b))) one[k] = q; });
      view = view.filter(function (q) { return one[dgOf(q)] === q; });
    }
    if (S.tab === 'sbr') {
      /* one card per question (copies count once); a concept needs two questions in view */
      var pick = {}, per = {};
      view.forEach(function (q) { var b = pick[q.dg]; if (!b || rxPick(q, b)) pick[q.dg] = q; });
      view = view.filter(function (q) { return pick[q.dg] === q; });
      var perL = {};
      view.forEach(function (q) { per[q.cl.id] = (per[q.cl.id] || 0) + 1; perL[q.cl.lesson] = 1; });
      /* Dec 30: SBR mode shows one version of each samplex question: the one
         answered this round, else the one seen least recently. */
      var vmOn = !!(S.vm && SB.vars && SB.subj === SUBJ);
      if (vmOn) {
        /* a question with a missed version shows each version it brought back, in order */
        var vout = [];
        view.forEach(function (q) {
          var vs = vmVersions(q); if (!vs) { vout.push(q); return; }
          var ch = S.vch && S.vch[q.dg || q.id], list = [];
          if (ch && ch.c) ch.c.forEach(function (t) { var v = t === '@' ? q : null; if (!v) for (var i = 1; i < vs.length; i++) if (vs[i].id === t) { v = vs[i]; break; } if (v && list.indexOf(v) < 0) list.push(v); });
          if (!list.length) list = [vmPick(vs)];
          list.forEach(function (v) { if (v !== q) { v.cl = q.cl; v.o = q.o; v.ry = q.ry; } vout.push(v); });
        });
        view = vout;
      }
      /* Dec 27: every question shows, also a concept's only question */
      if (S.gen !== false && SB.gen && SB.gen.length && SB.subj === SUBJ) {
        var more = S.f.more || [];
        SB.gen.forEach(function (q) {
          /* a lesson's Prescription writing concept shows its written cases whenever the lesson is in view */
          if (!q.cl || !(q.cl.pr || per[q.cl.id] || (q.cl.rx && perL[q.cl.lesson]))) return;
          if (vmOn && q.vof) return;
          var x = visibleRecorded(q);
          if (more.indexOf('Unanswered') >= 0 && x && !stay[q.id]) return;
          if (more.indexOf('Wrong') >= 0 && !(x && !x.ok)) return;
          if (vmOn && q.cl.pr) {
            var pvs = vmVersions(q);
            if (pvs) {
              var pch = S.vch && S.vch[q.id], pl = [];
              if (pch && pch.c) pch.c.forEach(function (t) { var v = t === '@' ? q : null; if (!v) for (var i = 1; i < pvs.length; i++) if (pvs[i].id === t) { v = pvs[i]; break; } if (v && pl.indexOf(v) < 0) pl.push(v); });
              if (!pl.length) pl = [vmPick(pvs)];
              pl.forEach(function (v) { if (v !== q) { v.cl = q.cl; v.o = q.o; v.ry = q.ry; } view.push(v); });
              return;
            }
          }
          view.push(q);
        });
      }
    }
    if (S.tab === 'sbr' && S.umix && SB.subj === SUBJ) {
      if (!SB.usm) umixBuild();
      else {
        var umore = S.f.more || [];
        SB.usm.forEach(function (q) {
          if (!q.cl || !per[q.cl.id]) return;
          var x = visibleRecorded(q);
          if (umore.indexOf('Unanswered') >= 0 && x && !stay[q.id]) return;
          if (umore.indexOf('Wrong') >= 0 && !(x && !x.ok)) return;
          view.push(q);
        });
      }
    }
    /* Jan 2 (Peaches): Cram keeps only questions asked in the batch 2029 or
       2028 samplex (the 29 and 28 marks); a variation counts by its original. */
    if (S.tab === 'sbr' && S.cram) view = view.filter(function (q) { var b = q.vof && SB.vbase && SB.vbase[q.id] || q, y = sxBatchYrs(b); return !!(y[2029] || y[2028]); });
    if (S.shuffle && S.tab === 'sbr') {
      view.sort(function (a, b) { return seeded(S.shuffle + a.cl.k * 7.13) - seeded(S.shuffle + b.cl.k * 7.13) || a.cl.k - b.cl.k || (a.usm ? 2 : a.gen ? 1 : 0) - (b.usm ? 2 : b.gen ? 1 : 0) || sbRep(b) - sbRep(a) || b.ry - a.ry || a.o - b.o; });
    } else if (S.shuffle) {
      view.forEach(function (q) { q.r = seeded(S.shuffle + q.o * 7.13); });
      view.sort(function (a, b) { return a.r - b.r; });
    } else if (S.tab === 'type') {
      view.sort(function (a, b) { return TYPE_ORDER.indexOf(a.ty) - TYPE_ORDER.indexOf(b.ty) || a.o - b.o; });
    } else if (S.tab === 'exam') {
      view.sort(function (a, b) { return EXO.indexOf(a.as) - EXO.indexOf(b.as) || a.o - b.o; });
    } else if (S.tab === 'sbr' && S.qsrs) {
      /* Jan 2 (Peaches): SRS order inside each concept. */
      view.sort(function (a, b) { return a.cl.k - b.cl.k || srsRank(b) - srsRank(a) || srsAge(a) - srsAge(b) || a.o - b.o; });
    } else if (S.tab === 'sbr' && S.qsh) {
      view.sort(function (a, b) { return a.cl.k - b.cl.k || seeded(S.qsh + a.o * 7.13) - seeded(S.qsh + b.o * 7.13); });
    } else if (S.tab === 'sbr') {
      view.sort(function (a, b) { return a.cl.k - b.cl.k || (a.usm ? 2 : a.gen ? 1 : 0) - (b.usm ? 2 : b.gen ? 1 : 0) || sbRep(b) - sbRep(a) || b.ry - a.ry || a.o - b.o; });
    } else if (S.tab === 'rep') {
      view.sort(function (a, b) { return b.rs.n - a.rs.n || b.rs.members.length - a.rs.members.length || b.ry - a.ry || a.o - b.o; });
    } else view.sort(function (a, b) { return a.o - b.o; });
    /* Dec 30: in a mistakes + variations round, versions never answered
       come before the ones answered wrong; the rest keep their place. */
    if (S.tab === 'sbr' && S.cra) {
      var cOrd = {}; Object.keys(S.cra).forEach(function (c) { var a = S.cra[c]; if (a && a.ord) cOrd[c] = a.ord; });
      if (Object.keys(cOrd).length) view = view.map(function (q, i) { return { q: q, i: i }; }).sort(function (a, b) {
        var ca = a.q.cl && a.q.cl.id, cb = b.q.cl && b.q.cl.id;
        if (ca !== cb || !cOrd[ca]) return a.i - b.i;
        var ra = cOrd[ca][a.q.id], rb = cOrd[ca][b.q.id];
        ra = ra == null ? 2 : ra; rb = rb == null ? 2 : rb;
        return ra - rb || a.i - b.i;
      }).map(function (x) { return x.q; });
    }
    /* Dec 30 (prRegroup): a Lab pracs slide's side question always sits right
       after its main question, so the two show side by side even when shuffled. */
    if (S.tab === 'sbr') {
      var prSide = {}, prMain = {};
      view.forEach(function (q) { var r = q.raw; if (r && r.prSlide) { if (r.prRole === 'side') prSide[r.prSlide] = q; else if (r.prRole === 'main') prMain[r.prSlide] = 1; } });
      if (Object.keys(prSide).length) {
        var prOut = [];
        view.forEach(function (q) { var r = q.raw; if (r && r.prSlide && r.prRole === 'side' && prMain[r.prSlide]) return; prOut.push(q); if (r && r.prSlide && r.prRole === 'main' && prSide[r.prSlide]) prOut.push(prSide[r.prSlide]); });
        view = prOut;
      }
    }
    /* Answers that arrive later (another device, another tab, or a copy of the
       question answered elsewhere) also move behind, so the queue ahead stays
       unanswered. */
    if (!behind) behind = {};
    /* SBR keeps each concept's questions together, so nothing moves there;
       the cursor still lands on the next unanswered question. */
    if (!reviewing() && S.tab !== 'sbr') view.forEach(function (q) { if (behind[q.id]) return; var x = visibleRecorded(q); if (x) behind[q.id] = Number(x.at) || 1; });
    var back = view.filter(function (q) { return behind[q.id] && visibleRecorded(q); });
    if (back.length) {
      back.sort(function (a, b) { return behind[a.id] - behind[b.id]; });
      view = back.concat(view.filter(function (q) { return !behind[q.id]; }));
    }
    if (typeof sxgCluster === 'function') view = sxgCluster(view);
    var p = S.pos[key], at = -1, next = -1;
    for (var i = 0; i < view.length; i++) if (view[i].id === p) { at = i; break; }
    if (freshView && !reviewing() && S.tab === 'sbr' && at >= 0 && view[at].cl) {
      /* SBR: back in a concept, land on its next unanswered question, or on
         its finished screen when every question there has an answer. */
      at = sbNextIn(at);
    } else if (freshView && !reviewing()) {
      if (here && !visibleRecorded(here) && view.indexOf(here) >= 0) at = view.indexOf(here);
      else if (at < 0 || visibleRecorded(view[at])) {
        for (var j = 0; j < view.length; j++) if (!visibleRecorded(view[j])) { next = j; break; }
        if (next >= 0) at = next;
      }
    }
    idx = Math.min(Math.max(0, at), Math.max(0, view.length - 1));
  }
  /* SBR Next: the next unanswered question later in this concept; when none
     is left, the next concept at its first unanswered one (or its finished
     card). Prev and the number grid still go anywhere. */
  function sbNextAfter(i) {
    var cl = S.tab === 'sbr' && view[i] && view[i].cl; if (!cl) return i + 1;
    for (var k = i + 1; k < view.length && view[k].cl === cl; k++) if (!visibleRecorded(view[k])) return k;
    return k < view.length ? sbNextIn(k) : k;
  }
  function sbNextIn(i) {
    var cl = view[i] && view[i].cl; if (!cl) return i;
    var a = i, b = i;
    while (a > 0 && view[a - 1].cl === cl) a--;
    while (b < view.length - 1 && view[b + 1].cl === cl) b++;
    for (var k = a; k <= b; k++) if (!visibleRecorded(view[k])) return k;
    return b;
  }
  function posKeyOf(st) { return st.tab + JSON.stringify(st.f) + '|' + st.qx + '|' + st.shuffle + '|' + (st.mode || '') + (st.vm ? '|vm' : '') + (st.qsh ? '|q' + st.qsh : '') + (st.qsrs ? '|srs' : '') + (st.cram ? '|cram' : ''); }
  function posKey() { return posKeyOf(S); }

  /* ---------- rendering ---------- */
  /* A filter row shows the busiest chips and hides the tail behind one
     "+N more" button, so a facet with a long tail stays one line deep. */
  var CHIP_CAP = 12, chipOpen = {};
  function chipRow(lab, key, order) {
    var counts = {};
    /* On the repeats tab a chip counts repeat sets, not their copies. */
    var setSeen = {}, sets = 0;
    D.forEach(function (q) {
      if (!pass(q, key)) return;
      if (S.tab !== 'rep') { var ck = dgOf(q) + '|' + q[key]; if (setSeen[ck]) return; setSeen[ck] = 1; }
      if (S.tab === 'rep') {
        if (!setSeen[q.rs.id]) { setSeen[q.rs.id] = 1; sets++; }
        var sk = q.rs.id + '|' + q[key]; if (setSeen[sk]) return; setSeen[sk] = 1;
      }
      counts[q[key]] = (counts[q[key]] || 0) + 1;
    });
    var total = 0; Object.keys(counts).forEach(function (k) { total += counts[k]; });
    if (S.tab === 'rep') total = sets;
    var sel = S.f[key];
    var live = order.filter(function (v) { return (counts[v] || 0) > 0 || sel.indexOf(v) >= 0; });
    if (live.length < 2 && !sel.length) return '';
    var open = !!chipOpen[key];
    var shown = live, hidden = 0;
    if (!open && live.length > CHIP_CAP) {
      var ranked = live.slice().sort(function (a, b) { return (counts[b] || 0) - (counts[a] || 0); }).slice(0, CHIP_CAP);
      var keep = {};
      ranked.forEach(function (v) { keep[v] = 1; });
      sel.forEach(function (v) { keep[v] = 1; });
      shown = live.filter(function (v) { return keep[v]; });
      hidden = live.length - shown.length;
    }
    return '<div class="sxRow"><span class="sxLab">' + lab + '</span><div class="sxChips">' +
      '<button class="sxChip ' + (sel.length ? '' : 's-on') + '" data-k="' + key + '" data-v="">All<b>' + total + '</b></button>' +
      shown.map(function (v) {
        var n = counts[v] || 0, on = sel.indexOf(v) >= 0;
        var txt = key === 'yr' ? String(v).replace(/^Batch /, '') : v;
        return '<button class="sxChip ' + (on ? 's-on' : '') + '" data-k="' + key + '" data-v="' + esc(v) + '">' + esc(txt) + '<b>' + n + '</b></button>';
      }).join('') +
      (hidden ? '<button class="sxChip sxMore" data-more="' + key + '">+' + hidden + ' more</button>' : '') +
      (open && live.length > CHIP_CAP ? '<button class="sxChip sxMore" data-more="' + key + '">Show fewer</button>' : '') +
      '</div></div>';
  }
  function moreRow() {
    var opts = ['High-yield ★', 'Starred', 'COTE', 'Unanswered', 'Wrong', 'Missed 2+'];
    var counts = { 'High-yield ★': 0, Starred: 0, COTE: 0, Unanswered: 0, Wrong: 0, 'Missed 2+': 0 };
    var setSeen = {};
    D.forEach(function (q) {
      if (!pass(q, 'more')) return;
      var sk = S.tab === 'rep' ? q.rs.id : dgOf(q); if (setSeen[sk]) return; setSeen[sk] = 1;
      var a = S.ans[q.id], h = grpH(q);
      if (q.hy) counts['High-yield ★']++;
      if (S.star[q.id]) counts.Starred++;
      if (flagOn(q.id)) counts.COTE++;
      if (!everAnswered(q)) counts.Unanswered++;
      if(grpLatest(q)&&!grpLatest(q).ok)counts.Wrong++;
      if (h && h.w >= 2) counts['Missed 2+']++;
    });
    return '<div class="sxRow"><span class="sxLab">Focus</span><div class="sxChips">' + opts.map(function (v) {
      var on = S.f.more.indexOf(v) >= 0;
      return '<button class="sxChip ' + (on ? 's-on' : '') + ' ' + (!counts[v] && !on ? 's-zero' : '') + '" data-k="more" data-v="' + esc(v) + '">' + esc(v) + '<b>' + counts[v] + '</b></button>';
    }).join('') + '</div></div>';
  }
  function sbrFiltersActive() {
    return S.tab === 'sbr' && (!!S.qx || ['as', 'yr', 'ty', 'src', 'sf', 'more'].some(function (k) { return S.f[k].length > 0; }));
  }
  function clearSbrFilters() {
    if (S.tab !== 'sbr') return;
    clearTimeout(qxT); qxT = 0;
    ['as', 'yr', 'ty', 'src', 'sf', 'more'].forEach(function (k) { S.f[k] = []; });
    S.qx = ''; touch(); all();
  }
  function searchRow() {
    var exCounts = {}, sfCounts = {};
    D.forEach(function (q) { if (pass(q, 'as')) exCounts[q.as] = (exCounts[q.as] || 0) + 1; });
    D.forEach(function (q) { if (pass(q, 'sf')) sfCounts[q.sf] = (sfCounts[q.sf] || 0) + 1; });
    var one = S.f.as.length === 1 ? S.f.as[0] : '';
    var oneSf = S.f.sf.length === 1 ? S.f.sf[0] : '';
    return '<div class="sxRow"><span class="sxLab">Find</span><div class="sxSearch">' +
      '<input type="search" id="sxQx" placeholder="Search question or choice text" value="' + esc(S.qx) + '">' +
      (S.tab === 'exam' ? '' : '<select id="sxEx" aria-label="Assessment"><option value="">All assessments</option>' +
       (S.f.as.length > 1 ? '<option value="__sx_multi_assessment__" selected disabled>' + S.f.as.length + ' assessments selected</option>' : '') +
      EXO.filter(function (e) { return exCounts[e] || e === one; }).map(function (e) { return '<option value="' + esc(e) + '"' + (one === e ? ' selected' : '') + '>' + esc(e) + ' (' + (exCounts[e] || 0) + ')</option>'; }).join('') +
      '</select>') +
      /* Subjects carry hundreds of source files, far too many for chips, so the
         full list lives in a dropdown and the chip row shows only the busiest. */
      (SFO.length > CHIP_CAP ? '<select id="sxSf" aria-label="Source file"><option value="">All source files</option>' +
         (S.f.sf.length > 1 ? '<option value="__sx_multi_source__" selected disabled>' + S.f.sf.length + ' source files selected</option>' : '') +
        SFO.filter(function (e) { return sfCounts[e] || e === oneSf; }).map(function (e) { return '<option value="' + esc(e) + '"' + (oneSf === e ? ' selected' : '') + '>' + esc(e) + ' (' + (sfCounts[e] || 0) + ')</option>'; }).join('') +
        '</select>' : '') + (sbrFiltersActive() ? '<button type="button" class="sxBtn" id="sxClearFilters">Clear filters</button>' : '') + '</div></div>';
  }
  var FILT_KEY = STORE_KEY + 'filters-open';
  function filtersOpen() {
    var v = null;
    try { v = localStorage.getItem(FILT_KEY); } catch (e) {}
    if (v === '1') return true;
    if (v === '0') return false;
    return !(window.matchMedia && window.matchMedia('(max-width: 640px)').matches);
  }
  function applyFilterToggle() {
    var box = $('#sxFilters');
    if (box) box.hidden = !box.innerHTML.trim();
    return;
    var btn = $('#sxFiltToggle'), n = $('#sxFiltN');
    if (!box || !btn) return;
    var on = 0;
    Object.keys(S.f).forEach(function (k) { if (S.tab === 'sbr' && (k === 'tp' || k === 'sh')) return; if (S.f[k] && S.f[k].length) on += S.f[k].length; });
    if (S.qx) on++;
    var empty = !box.innerHTML.trim();
    btn.parentNode.hidden = empty;
    var open = filtersOpen();
    box.hidden = empty || !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.firstChild.nodeValue = open ? 'Hide filters' : 'Show filters';
    if (n) n.textContent = on ? on + ' on' : '';
  }
  var TYPE_LABEL = { sbr: 'SBR', year: 'By batch', type: 'By question type', exam: 'By assessment', case: 'Case analysis', rep: 'Repeats', trend: 'Exam trends' };
  function trendToggle() { if (S.tab === 'trend') { S.tab = 'sbr'; sbrOpen = true; } else { S.prevTab = S.tab; S.tab = 'trend'; sbrOpen = false; } touch(); all(); var c = document.getElementById('sxHub'); if (c && S.tab === 'trend') { var r = c.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.6) window.scrollTo(0, window.scrollY + r.top - 8); } }
  function placeTrendBtn() {
    var wrap = document.querySelector('#home .lnHeroBtns'), b = document.getElementById('sxTrendBtn');
    if (!wrap) { var hr = document.querySelector('#sxHub .sxHR'); if (!hr) return b; if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'sxTrendBtn'; b.textContent = '\uD83D\uDCC8 Exam trends'; b.onclick = trendToggle; } b.className = 'sxTrendBtn'; if (b.parentNode !== hr) hr.appendChild(b); return b; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'sxTrendBtn'; b.className = 'lnHeroTab sxTrendHero'; b.textContent = '\uD83D\uDCC8 Exam trends'; b.setAttribute('aria-pressed', 'false'); b.onclick = trendToggle; }
    if (b.parentNode !== wrap) wrap.appendChild(b);
    return b;
  }
  function syncTypeUi() {
    var sel = $('#sxType'), lab = $('#sxModeLab'), tb = placeTrendBtn();
    if (sel && S.tab !== 'trend' && sel.value !== S.tab) sel.value = TYPE_LABEL[S.tab] ? S.tab : 'sbr';
    if (lab) lab.textContent = TYPE_LABEL[S.tab] || 'SBR';
    if (tb) { tb.setAttribute('aria-pressed', String(S.tab === 'trend')); if (tb.classList.contains('lnHeroTab')) tb.classList.toggle('on', S.tab === 'trend'); }
  }
  function renderFilters() {
    var rows = {
      as: chipRow('Exam', 'as', EXO), yr: chipRow('Batch', 'yr', YRO), sh: chipRow('Shift', 'sh', SHO),
      tp: chipRow('Lesson', 'tp', TPO), ty: chipRow('Type', 'ty', TYPE_ORDER),
      src: chipRow('Source', 'src', ['Original samplex', 'Modified samplex', 'Authentic exam archive', 'Other']),
      sf: chipRow('Source file', 'sf', SFO),
      rc: S.tab === 'rep' ? chipRow('Asked in', 'rc', ['4+ batches', '3 batches', '2 batches']) : ''
    };
    var genN = (SB.gen && SB.subj === SUBJ) ? SB.gen.length : 0;
    if (genN && S.tab === 'sbr') {
      var gOn = S.gen !== false, gchip = '<button class="sxChip ' + (gOn ? 's-on' : '') + '" data-gen="1" aria-pressed="' + (gOn ? 'true' : 'false') + '" title="' + (gOn ? 'Tap to hide generated questions' : 'Tap to show generated questions') + '">' + (gOn ? '✓ ' : '') + 'Generated<b>' + genN + '</b></button>';
      rows.ty = rows.ty ? rows.ty.replace(/<\/div><\/div>$/, gchip + '</div></div>') : '<div class="sxRow"><span class="sxLab">Type</span><div class="sxChips">' + gchip + '</div></div>';
    }
    var order = S.tab === 'rep' ? ['rc', 'yr', 'sh', 'tp', 'ty', 'sf', 'src'] : S.tab === 'sbr' ? ['yr', 'ty', 'sf', 'src'] : S.tab === 'type' ? ['ty', 'yr', 'sh', 'tp', 'sf', 'src'] : S.tab === 'case' ? ['yr', 'sh', 'tp', 'sf', 'src'] : S.tab === 'exam' ? ['yr', 'as', 'sh', 'ty', 'sf', 'src'] : ['yr', 'sh', 'tp', 'ty', 'sf', 'src'];
    var focused = document.activeElement && document.activeElement.id;
    if (S.tab === 'stats') $('#sxFilters').innerHTML = chipRow('Lesson', 'tp', TPO) + chipRow('Batch', 'yr', YRO);
    else if (S.tab === 'trend') $('#sxFilters').innerHTML = '';
    else $('#sxFilters').innerHTML = order.map(function (k) { return rows[k]; }).join('') + searchRow();
    syncTypeUi();
    applyFilterToggle();
    if (focused === 'sxQx') { var i = $('#sxQx'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  /* ---------- progress ---------- */
  function closeRound() {
    var n = 0, c = 0;
    view.forEach(function (q) { var a = S.ans[q.id]; if(a&&!a.synced){n++;if(a.ok)c++;} });
    if (!n) return;
    S.rounds = (S.rounds || []).concat([{ t: Date.now(), n: n, c: c }]).slice(-24);
    flush();
  }
  function masteryOf(list) {
    var mastered = 0, seen = 0, firstOk = 0, firstN = 0, stuck = 0;
    var one = {};
    list = list.filter(function (q) { var k = dgOf(q); if (one[k]) return false; one[k] = 1; return true; });
    list.forEach(function (q) {
      var h = grpH(q);
      if (!h || !h.n) return;
      seen++; firstN++; if (h.f) firstOk++;
      if (h.l) mastered++;
      if (h.w >= 2) stuck++;
    });
    return { total: list.length, seen: seen, mastered: mastered, firstOk: firstOk, firstN: firstN, stuck: stuck };
  }
  function ring(pct, label, sub) {
    var r = 34, circ = 2 * Math.PI * r, off = circ * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<div class="sxRing"><svg viewBox="0 0 80 80" aria-hidden="true">' +
      '<circle cx="40" cy="40" r="' + r + '" class="sxRingBg"></circle>' +
      '<circle cx="40" cy="40" r="' + r + '" class="sxRingFg" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle>' +
      '</svg><div class="sxRingT"><b>' + Math.round(pct) + '%</b><span>' + esc(label) + '</span></div>' +
      (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
  }
  function renderStats() {
    var inView = D.filter(function (q) { return pass(q); });
    var m = masteryOf(inView);
    var rounds = (S.rounds || []).slice().reverse();
    /* weak lessons: fewest mastered as a share of what has been attempted */
    var byLesson = {};
    var oneL = {};
    inView.forEach(function (q) {
      var k = dgOf(q) + '|' + q.tp; if (oneL[k]) return; oneL[k] = 1;
      var h = grpH(q); if (!h || !h.n) return;
      var b = byLesson[q.tp] || (byLesson[q.tp] = { n: 0, ok: 0 });
      b.n++; if (h.l) b.ok++;
    });
    var weak = Object.keys(byLesson).map(function (k) {
      return { tp: k, n: byLesson[k].n, ok: byLesson[k].ok, pct: byLesson[k].ok / byLesson[k].n };
    }).filter(function (x) { return x.ok < x.n; }).sort(function (a, b) { return a.pct - b.pct || b.n - a.n; }).slice(0, 8);

    var h = '<div class="sxStats">';
    h += '<div class="sxRings">' +
      ring(m.total ? 100 * m.mastered / m.total : 0, 'mastered', m.mastered + ' of ' + m.total + ' in view') +
      ring(m.firstN ? 100 * m.firstOk / m.firstN : 0, 'first try', m.firstOk + ' of ' + m.firstN + ' attempted') +
      ring(m.total ? 100 * m.seen / m.total : 0, 'covered', m.seen + ' seen, ' + (m.total - m.seen) + ' untouched') +
      '</div>';

    if (!m.seen) {
      h += '<p class="sxNote">'+ (owner()&&histStatus[syncKey(SUBJ)]!=='ready'?'Saved responses have not finished syncing. Use the sync button to retry.':'No saved responses match the current filters.') + '</p>';
      return h + '</div>';
    }

    h += '<div class="sxStatGrid">';
    h += '<div class="sxStatBox"><h4>Rounds</h4>' + (rounds.length
      ? '<table class="sxTbl"><tbody>' + rounds.map(function (r, i) {
          var pct = r.n ? Math.round(100 * r.c / r.n) : 0;
          return '<tr><td>Round ' + (rounds.length - i) + '</td><td>' + r.c + ' / ' + r.n + '</td><td><b>' + pct + '%</b></td>' +
            '<td class="sxDim">' + new Date(r.t).toLocaleDateString() + '</td></tr>';
        }).join('') + '</tbody></table>'
      : '<p class="sxNote">Finish a pass, then press “Reset answers in view” to close the round and start a fresh one. Each round is listed here.</p>') + '</div>';

    h += '<div class="sxStatBox"><h4>Weak lessons</h4>' + (weak.length
      ? '<ul class="sxBars">' + weak.map(function (x) {
          return '<li><span class="sxBarL">' + esc(x.tp) + '</span>' +
            '<span class="sxMeter"><i style="width:' + Math.round(100 * x.pct) + '%"></i></span>' +
            '<span class="sxBarN">' + x.ok + '/' + x.n + '</span></li>';
        }).join('') + '</ul>'
      : '<p class="sxNote">Nothing is lagging — every lesson you have touched is fully mastered.</p>') + '</div>';
    h += '</div>';

    h += '<div class="sxStatBox"><h4>Persistent mistakes</h4>' +
      (m.stuck
        ? '<p class="sxNote">' + m.stuck + ' question' + (m.stuck === 1 ? ' has' : 's have') + ' been missed twice or more. These are the ones worth retesting.</p>' +
          '<button class="sxBtn s-go" id="sxDrill">Retest these ' + m.stuck + '</button>'
        : '<p class="sxNote">No question has been missed twice. ' + (m.mastered < m.total ? 'Keep going — ' + (m.total - m.mastered) + ' still to master.' : 'Everything in view is mastered.') + '</p>') +
      '</div>';
    return h + '</div>';
  }
  /* ---------- trends ---------- */
  function trendData() {
    var inView = D.filter(function (q) { return pass(q); });
    var byTopic = {}, total = 0;
    inView.forEach(function (q) { byTopic[q.tp] = (byTopic[q.tp] || 0) + 1; total++; });
    var topics = Object.keys(byTopic).map(function (k) {
      return { tp: k, n: byTopic[k], pct: total ? 100 * byTopic[k] / total : 0 };
    }).sort(function (a, b) { return b.n - a.n; });

    /* A concept counts as recurring when the same signature turns up under
       two or more different batches. */
    var groups = {};
    inView.forEach(function (q) {
      if (!q.ck || yearRank(q.yr) < 0) return;
      var g = groups[q.ck] || (groups[q.ck] = { ids: [], yrs: {}, tp: q.tp });
      g.ids.push(q.id); g.yrs[q.yr] = 1;
    });
    var repeats;
    if (rxReady()) {
      /* The matched repeat sets: a set is in view when any copy of it is. */
      var inSet = {};
      inView.forEach(function (q) { if (q.rs && !inSet[q.rs.id]) inSet[q.rs.id] = q; });
      repeats = RX.sets.filter(function (g) { return inSet[g.id]; }).map(function (g) {
        return { key: g.id, ids: [inSet[g.id].id], tp: inSet[g.id].tp, yrs: g.yrs.map(function (y) { return 'Batch ' + y; }), n: g.n };
      });
      return { total: total, topics: topics, repeats: repeats, inView: inView, exact: true };
    }
    repeats = Object.keys(groups).map(function (k) {
      var g = groups[k];
      var yrs = Object.keys(g.yrs).sort(function (a, b) { return yearRank(a) - yearRank(b); });
      return { key: k, ids: g.ids, tp: g.tp, yrs: yrs, n: yrs.length };
    }).filter(function (g) { return g.n >= 2; }).sort(function (a, b) { return b.n - a.n || b.ids.length - a.ids.length; });
    return { total: total, topics: topics, repeats: repeats, inView: inView };
  }
  /* Exam trends are written analyses, one per upcoming exam, kept in
     exam-trends/<SUBJECT>.json: {"items":[{"id","label","updated","html"}]}. */
  var TREND_VER = '2', TRF = {}, trendPick = '';
  function trendLoad(subj) {
    if (TRF[subj]) return TRF[subj];
    TRF[subj] = { state: 'loading', data: null };
    try {
      fetch('exam-trends/' + encodeURIComponent(subj) + '.json?v=' + TREND_VER, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { TRF[subj] = { state: 'ready', data: d }; if (mounted && SUBJ === subj && S.tab === 'trend') renderCard(); },
              function () { TRF[subj] = { state: 'ready', data: null }; if (mounted && SUBJ === subj && S.tab === 'trend') renderCard(); });
    } catch (e) { TRF[subj] = { state: 'ready', data: null }; }
    return TRF[subj];
  }
  function renderExamTrends() {
    var f = trendLoad(SUBJ);
    if (f.state === 'loading') return '<div class="sxStats"><p class="sxNote">Loading exam trends…</p></div>';
    var items = (f.data && f.data.items) || [];
    if (!items.length) return '<div class="sxStats"><p class="sxNote">No exam trend analysis for this subject yet. Ask Claude for one before your next exam.</p></div>';
    var cur = items.filter(function (x) { return x.id === trendPick; })[0] || items[0];
    trendPick = cur.id;
    return '<div class="sxStats"><div class="sxTrendPick">' + items.map(function (x) {
      return '<button type="button" class="sxBtn' + (x.id === cur.id ? ' s-on' : '') + '" data-trend="' + esc(x.id) + '">' + esc(x.label) + '</button>';
    }).join('') + '</div><div class="sxTrendDoc">' + (cur.updated ? '<p class="sxTrendMeta">Written ' + esc(cur.updated) + '</p>' : '') + String(cur.html || '') + '</div></div>';
  }
  function renderTrends() {
    var t = trendData();
    if (!t.total) return '<div class="sxStats"><p class="sxNote">No questions match the current filters.</p></div>';
    var top = t.topics.slice(0, 12);
    var h = '<div class="sxStats">';

    h += '<div class="sxStatBox"><h4>Topic mix of the questions in view</h4>' +
      '<p class="sxNote">Filter to one batch or assessment above to see how that paper was actually divided up.</p>' +
      '<ul class="sxBars sxBarsWide">' + top.map(function (x) {
        return '<li><span class="sxBarL">' + esc(x.tp) + '</span>' +
          '<span class="sxMeter"><i style="width:' + Math.max(2, Math.round(x.pct)) + '%"></i></span>' +
          '<span class="sxBarN">' + x.pct.toFixed(x.pct < 10 ? 1 : 0) + '%</span>' +
          '<span class="sxBarN sxDim">' + x.n + '</span></li>';
      }).join('') + '</ul>' +
      (t.topics.length > top.length ? '<p class="sxNote">' + (t.topics.length - top.length) + ' further lesson' + (t.topics.length - top.length === 1 ? '' : 's') + ' below 1 in ' + Math.round(t.total / Math.max(1, top[top.length - 1].n)) + '.</p>' : '') +
      '</div>';

    h += '<div class="sxStatBox"><h4>Concepts that keep coming back</h4>';
    if (!t.repeats.length) {
      h += '<p class="sxNote">Nothing in this view has been asked in two different batches yet. Widen the filters — the whole subject, all batches — and the repeats show up.</p>';
    } else {
      h += '<p class="sxNote">' + t.repeats.length.toLocaleString() + (t.exact ? ' question' : ' concept') + (t.repeats.length === 1 ? '' : 's') +
        ' asked in two or more batches. These are the ones history says to learn first.' +
        (t.exact ? ' <button type="button" class="sxBtn" data-ask="repeats">🔁 Practice them in Repeats only</button>' : '') + '</p><ul class="sxReps">' +
        t.repeats.slice(0, 25).map(function (g) {
          var q = t.inView.filter(function (x) { return x.id === g.ids[0]; })[0];
          var label = q ? plain(q.raw.stem).replace(/\s+/g, ' ').slice(0, 110) : g.key;
          return '<li><button class="sxRep" data-rep="' + esc(g.ids[0]) + '">' +
            '<span class="sxRepN">' + g.n + '\u00d7</span>' +
            '<span class="sxRepT">' + esc(label) + (label.length >= 110 ? '…' : '') + '</span>' +
            '<span class="sxRepY">' + esc(g.yrs.map(function (y) { return String(y).replace(/^Batch /, ''); }).join(' · ')) + '</span>' +
            '<span class="sxRepL">' + esc(g.tp) + '</span></button></li>';
        }).join('') + '</ul>';
      if (t.repeats.length > 25) h += '<p class="sxNote">Showing the 25 most repeated.</p>';
    }
    h += '</div>';
    return h + '</div>';
  }
  function scoreView() {
    var c = 0, a = 0;
    view.forEach(function (q) { var x = visibleRecorded(q); if (x) { a++; if (x.ok) c++; } });
    var historyStatus=histStatus[syncKey(SUBJ)];
    $('#sxScore').innerHTML = !view.length ? '' : !a&&owner()&&historyStatus!=='ready' ? '<small>'+(historyStatus==='error'?'Saved responses not fully synced · Retry':'Checking saved responses…')+'</small>' : '<small>' + c.toLocaleString() + '/' + a.toLocaleString() + ' correct · ' + a.toLocaleString() + ' of ' + view.length.toLocaleString() + ' answered</small>';
    var gs = $('#sxGstat'); if (gs) gs.textContent = a + ' answered · ' + (a ? Math.round(100 * c / a) : 0) + '%';
    var shb = $('#sxShuffle'); if (shb) shb.classList.toggle('s-on', !!S.shuffle);
    var fb = $('#sxFlagsBtn'); if (fb) { var fc = flagCount(); fb.hidden = !fc; fb.textContent = '⚑ COTE (' + fc + ')'; }
    [['sxMistakes', 'mistakes'], ['sxUnfinished', 'unfinished'], ['sxDues', 'dues']].forEach(function (b) {
      var el = $('#' + b[0]); if (el) el.classList.toggle('s-on', S.mode === b[1]);
    });
    var du = $('#sxDues'); if (du) du.textContent = '📆 Dues (' + dueCount() + ')';
    if (S.mode) $('#sxScore').innerHTML += '<small>' + MODE_NAME[S.mode] + ' (<button type="button" id="sxExitMode" style="background:none;border:0;padding:0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit">show all</button>)</small>';
  }
  var MODE_NAME = { mistakes: 'Mistakes only', unfinished: 'Unfinished only', dues: 'Dues' };
  /* Spaced review: a question answered wrong is due again a day later; one
     answered right waits 2, 4, 8, 16, then 32 days as correct answers add up. */
  function isDue(h) {
    if (!h || !h.n) return false;
    var days = h.l ? Math.pow(2, Math.min(5, Math.max(1, h.n - h.w))) : 1;
    return Date.now() >= (h.at || 0) + days * 86400000;
  }
  /* Jan 2 (Peaches): Dues follows the per-concept spaced repetition shown
     under each concept: every question of a concept that is due. */
  function dueConcepts() {
    var keep = S.mode, C = {}; S.mode = '';
    /* the same questions the concept's dates come from: samplex, generated,
       variations and, with USMLE on, USMLE questions */
    syncQs().forEach(function (q) {
      if (!q.cl || (q.usm && !S.umix) || (q.gen && S.gen === false) || !pass(q)) return;
      var E = C[q.cl.id] || (C[q.cl.id] = { id: q.cl.id, ids: [] }), rx = visibleRecorded(q), lrx = latestRecorded(q), lat = lrx && Number(lrx.at || 0);
      E.ids.push(q.id); if (rx && !rx.ok) E.bad = (E.bad || 0) + 1;
      if (lat > 0) { if (!E.last || lat > E.last) E.last = lat; (E.days || (E.days = {}))[new Date(lat).toDateString()] = 1; }
    });
    S.mode = keep;
    return Object.keys(C).map(function (k) { return C[k]; }).filter(srsDue);
  }
  function dueCount() { return dueConcepts().reduce(function (n, c) { return n + c.ids.length; }, 0); }
  function modeIds(m) {
    var due = {}; if (m === 'dues') dueConcepts().forEach(function (c) { c.ids.forEach(function (id) { due[id] = 1; }); });
    var ids = {}, n = 0, keep = S.mode; S.mode = '';
    D.forEach(function (q) {
      if (!pass(q)) return;
      var h = grpH(q);
      var hit = m === 'mistakes' ? !!(grpLatest(q)&&!grpLatest(q).ok)
        : m === 'unfinished' ? !visibleRecorded(q)
        : !!due[q.id];
      if (hit) { ids[q.id] = 1; n++; }
    });
    S.mode = keep;
    return n ? ids : null;
  }
  /* Mistakes and Dues reopen their questions so they can be answered again;
     Unfinished keeps the answers already given in this round. */
  function startMode(m) {
    if(m==='unfinished'&&owner()&&histStatus[syncKey(SUBJ)]!=='ready'){seedHistory(SUBJ,true);flashSub('Waiting for complete saved history before identifying unfinished questions.');return;}
    var ids = modeIds(m);
    if(!ids&&owner()&&histStatus[syncKey(SUBJ)]!=='ready'){seedHistory(SUBJ,true);flashSub('Saved history not synced yet. Retry after sync.');return;}
    if (!ids) { flashSub(m === 'mistakes' ? 'No mistakes in this view yet.' : m === 'unfinished' ? 'Everything in this view is answered. Start a new round to go again.' : 'Nothing is due for review right now.'); return; }
    closeRound();
    var now = Date.now();
    if (m !== 'unfinished') { Object.keys(ids).forEach(function (id) { reopenQuestion(id, now); }); S.vch = {}; }
    var here = view[idx], hk = here && here.cl ? here.cl.k : null;
    S.mode = m; S.modeIds = ids; delete S.pos[posKey()]; view = []; viewKey = null; asking = false; touch(); shownAt = Date.now(); all();
    /* Jan 2 (Peaches): "when i press it it goes to the first lesson". Dues
       starts at the first due concept from where you are, not at lesson 1. */
    if (m === 'dues' && hk != null && S.tab === 'sbr') {
      var at = -1; for (var i = 0; i < view.length; i++) if (view[i].cl && view[i].cl.k >= hk) { at = i; break; }
      if (at > 0) { idx = at; S.pos[posKey()] = view[at].id; touch(); soft(); }
    }
    $('#sxCard').scrollIntoView({ block: 'start' });
  }
  function exitMode() { S.mode = ''; S.modeIds = null; touch(); all(); }
  function newRound(shuffled) {
    /* Dec 27 (COTE): "the elimination feature should reset in every round" */
    try { ELIM = {}; } catch (e) {}
    closeRound();
    S.mode = ''; S.modeIds = null; computeView();
    sxmDiscardInView();
    var now = Date.now();
    view.forEach(function (q) { reopenQuestion(q.id, now); });
    S.vch = {};
    S.shuffle = shuffled ? (now % 100000) + 1 : 0; delete S.pos[posKey()]; view = []; viewKey = null; touch(); shownAt = now; all();
    $('#sxCard').scrollIntoView({ block: 'start' });
  }
  function flashSub(msg) {
    var el = $('#sxScore'); if (!el) return;
    var keep = el.innerHTML; el.innerHTML = '<small>' + esc(msg) + '</small>';
    setTimeout(function () { scoreView(); }, 2600);
  }
  var GRID_PAGE = 200, gridPage = -1;
  function renderGrid() {
    var hide = S.tab === 'stats' || S.tab === 'trend';
    var box = $('#sxHub .sxGridBox'); if (box) box.style.display = hide ? 'none' : '';
    if (hide) return;
    var g = $('#sxGrid');
    var pages = Math.max(1, Math.ceil(view.length / GRID_PAGE));
    if (gridPage < 0 || gridPage >= pages) gridPage = Math.floor(idx / GRID_PAGE);
    var from = gridPage * GRID_PAGE, to = Math.min(view.length, from + GRID_PAGE);
    sxPaint(g, view.slice(from, to).map(function (q, k) {
      var i = from + k, x = visibleRecorded(q);
      return '<button class="sxSq ' + (q.gen ? 's-gen ' : '') + (q.usm ? 's-usm ' : '') + (q.idmc ? 's-idmc ' : '') + (x ? (x.ok ? 's-ok' : 's-bad') : '') + (S.star[q.id] ? ' s-st' : '') + (flagOn(q.id) ? ' s-fl' : '') + (i === idx ? ' s-cur' : '') + '" data-i="' + i + '" title="' + esc(q.yr + ' · ' + q.tp + sxRepeatGridLabel(q, SUBJ)) + '">' + (i + 1) + (q.idmc ? '<i class="sxPz" aria-hidden="true">\uD83E\uDDE9</i>' : '') + '</button>';
    }).join(''));
    var gp = $('#sxGpage');
    if (gp) gp.innerHTML = pages > 1
      ? '<button class="sxBtn" data-gp="-1"' + (gridPage ? '' : ' disabled') + ' aria-label="Earlier questions">‹</button><span>' + (from + 1) + '–' + to + ' of ' + view.length + '</span><button class="sxBtn" data-gp="1"' + (gridPage < pages - 1 ? '' : ' disabled') + ' aria-label="Later questions">›</button>'
      : '';
    var c = $('.sxSq.s-cur', g);
    if (c) { var t = c.offsetTop - g.offsetTop; if (t < g.scrollTop || t > g.scrollTop + g.clientHeight - 40) g.scrollTop = t - 80; }
  }
  function img(id, alt) {
    /* A path or full address (images kept with the site) is used as is;
       anything else is a Drive file id. */
    if (/^(\/|https?:)/.test(String(id))) return '<img loading="lazy" decoding="async" alt="' + esc(alt) + '" src="' + esc(id) + '">';
    return '<img loading="lazy" decoding="async" alt="' + esc(alt) + '" src="https://lh3.googleusercontent.com/d/' + encodeURIComponent(id) + '=w1200">';
  }
  /* Reference pictures under the full rationale: the prescription answer key
     from the original exam (full width), then the trans page on the left and
     the book page on the right. Question figures and per-choice cutouts are
     shown elsewhere and are left out here. */
  var SX_REF_ORDER = {
    trans: ['TRANS_RATIO_HIGHLIGHTED_CUTOUT', 'TRANS_RATIO_SOURCE_CUTOUT', 'TRANS_RATIO_SOURCE', 'TRANS_RATIO_SOURCE_PAGE'],
    book: ['BOOK_RATIO_HIGHLIGHTED_CUTOUT', 'BOOK_RATIO_SOURCE_CUTOUT', 'BOOK_RATIO_SOURCE_PAGE']
  };
  function sxRefPick(list, order) {
    for (var i = 0; i < order.length; i++) {
      var hit = list.filter(function (im) { return String(im.imageType || '') === order[i]; })[0];
      if (hit) return hit.fileId;
    }
    return '';
  }
  function sxRefPair(q) {
    var r = q && q.raw; if (!r) return '';
    var noRef = SX_NO_REF[String(r.id || '').toUpperCase()] || '';
    var list = (r.referenceImages || []).filter(function (im) { return im && im.fileId && !im.choiceLetter && noRef.indexOf(String(im.fileId).slice(0, 12)) < 0; });
    if (!list.length) return '';
    var rx = list.filter(function (im) { return String(im.imageType || '') === 'RX_ANSWER_KEY'; }).map(function (im) { return im.fileId; });
    /* Leave out a page that a choice's own cutout already shows: the same
       file, or a full page of the same source page. */
    var cutIds = Object.keys(q.cut || {}).map(function (l) { return q.cut[l]; });
    var meta = {}; (r.referenceImages || []).forEach(function (im) { if (im && im.fileId) meta[im.fileId] = im; });
    var cutPages = cutIds.map(function (f) { var m = meta[f]; return m ? String(m.sourceId || '') + '|' + String(m.page || '') : ''; }).filter(function (k) { return k && k.slice(-1) !== '|'; });
    var free = list.filter(function (im) {
      if (cutIds.indexOf(im.fileId) >= 0 || rx.indexOf(im.fileId) >= 0) return false;
      var pg = String(im.sourceId || '') + '|' + String(im.page || '');
      return !(/SOURCE_PAGE$/.test(String(im.imageType || '')) && cutPages.indexOf(pg) >= 0);
    });
    var t = sxRefPick(free, SX_REF_ORDER.trans), b = sxRefPick(free, SX_REF_ORDER.book);
    if (!t) {
      var tm = trpLoad(SUBJ), tf = tm && tm[String(r.id || '').toUpperCase()];
      if (tf && cutIds.indexOf(tf) < 0 && noRef.indexOf(String(tf).slice(0, 12)) < 0) t = tf;
    }
    if (b === t) b = '';
    var h = '';
    if (rx.length) h += '<figure class="sxRefRx"><figcaption>Original answer key</figcaption>' + rx.slice(0, 2).map(function (f) { return img(f, 'Original prescription answer key'); }).join('') + '</figure>';
    if (t || b) h += '<div class="sxRefPair' + (t && b ? '' : ' s-one') + '">' +
      (t ? '<figure><figcaption>Trans</figcaption>' + img(t, 'Trans page for this question') + '</figure>' : '') +
      (b ? '<figure><figcaption>Book</figcaption>' + img(b, 'Book page for this question') + '</figure>' : '') + '</div>';
    return h;
  }
  function eliminated(q) {
    var wrong = q.letters.filter(function (l) { return l !== q.key; });
    return wrong.length > 1 ? wrong[(q.o % wrong.length)] : '';
  }
  function accepted(q) {
    var r = q.raw, list = [r.correctAnswer, r.correctAnswerText].concat(String(r.acceptedAnswers || '').split(/[;|\n]/));
    return list.map(function (s) { return plain(s).trim(); }).filter(Boolean);
  }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  function checkTyped(q, typed) {
    var t = norm(typed); if (!t) return false;
    return accepted(q).some(function (a) {
      var n = norm(a); if (!n) return false;
      return n === t || (t.length >= 4 && n.length >= 4 && (n.indexOf(t) >= 0 || t.indexOf(n) >= 0));
    });
  }
  /* The selected option already labels its own rationale. Drop only an
     exact duplicate printed heading, never words in the explanation body. */
  function choiceRatioLabelKey(value) {
    return String(value == null ? '' : value).normalize('NFC')
      .replace(/<\/?(?:u|b|i|em|strong)>|\*\*|__/gi, '')
      .replace(/[ \t]+/g, ' ').trim().toLowerCase();
  }
  // A source-labelled two-item comparison is the only alias context.
  function qcMarker(value) {
    return /^(?:1|i)$/i.test(value) ? 1 : /^(?:2|ii)$/i.test(value) ? 2 : 0;
  }
  function qcOperator(value) { return value === '＝' ? '=' : value === '＞' ? '>' : value === '＜' ? '<' : value; }
  function qcChoice(value) {
    return /^(1|2|i|ii)\s*([<>=＜＞＝])\s*(1|2|i|ii)$/i.exec(choiceRatioLabelKey(value));
  }
  function qcSourcePair(raw) {
    if (!raw || !raw.choices) return null;
    var keys = Object.keys(raw.choices).filter(function(k){return !!choiceRatioLabelKey(raw.choices[k]);});
    if (keys.length !== 3) return null;
    var ops = Object.create(null);
    for(var i=0;i<keys.length;i++) {
      var c=qcChoice(raw.choices[keys[i]]);
      if(!c || qcMarker(c[1])!==1 || qcMarker(c[3])!==2 || ops[qcOperator(c[2])]) return null;
      ops[qcOperator(c[2])]=true;
    }
    if(!ops['<'] || !ops['>'] || !ops['=']) return null;
    var pair=[], lines=String(raw.stem||'').replace(/<br\s*\/?\s*>/gi,'\n').split(/\r?\n/);
    var inline=/^\s*quantitative\s+comparison\s*:\s*[^\r\n:]{1,180}:\s*\((1|i)\)\s+([^\r\n]{1,80}?)\s+\((2|ii)\)\s+([^\r\n]{1,80}?)\.?\s*$/i.exec(lines.join('\n'));
    if(inline){
      for(var z=1;z<=2;z++){
        var label=choiceRatioLabelKey(inline[z*2]);
        if(!/^[\p{L}\p{N}][\p{L}\p{N} \-()'’]*$/u.test(label)) return null;
        pair[z]=label;
      }
      return pair[1]!==pair[2]?pair:null;
    }
    for(var j=0;j<lines.length;j++){
      var m=/^[ \t]*(?:\((1|2|i|ii)\)|(1|2|i|ii)[.):])[ \t]+(.{1,80}?)\.?[ \t]*$/i.exec(lines[j]);
      if(!m) continue;
      var p=qcMarker(m[1]||m[2]), v=choiceRatioLabelKey(m[3]);
      if(pair[p] || !/^[\p{L}\p{N}][\p{L}\p{N} \-()'’]*$/u.test(v)) return null;
      pair[p]=v;
    }
    return pair[1] && pair[2] && pair[1]!==pair[2] ? pair : null;
  }
  function withoutComparisonChoiceHeading(value, letter, choice, raw) {
    if(typeof value!=='string'||!/^[A-J]$/.test(letter)) return value;
    var c=qcChoice(choice);
    if(!c || qcMarker(c[1])!==1 || qcMarker(c[3])!==2) return value;
    var pair=qcSourcePair(raw);
    if(!pair) return value;
    var m=/^[ \t]*(\*\*|__|<strong>|<b>)?([A-J])(?:[.)])?[ \t]+([^:\r\n*]{1,160}):/i.exec(value);
    if(!m || m[2].toUpperCase()!==letter) return value;
    var n=m[0].length, op=qcOperator(c[2]), label=choiceRatioLabelKey(m[3]);
    if(m[1]) {
      var close=m[1].charAt(0)==='<'?'</'+m[1].slice(1).toLowerCase():m[1];
      if(value.slice(n,n+close.length).toLowerCase()!==close) return value;
      n+=close.length;
    }
    var alias=/^([^<>=＜＞＝]+?)\s*([<>=＜＞＝])\s*([^<>=＜＞＝]+)$/.exec(label);
    if(!(op==='=' && label==='equal') &&
       !(alias && alias[1].trim()===pair[1] && alias[3].trim()===pair[2] && qcOperator(alias[2])===op)) return value;
    var rest=value.slice(n).replace(/^[ \t]+/,'');
    return /\S/.test(rest)?rest:value;
  }
  /* Dec 25: a choice's own explanation shows under that choice, so a lead-in that only
     repeats the choice ("**<u>Aspirin</u>**: limits …", "IV nitroglycerin — …") is dropped
     and the explanation starts with its own first word, capitalized. */
  function sxNoChoiceLead(value, choice) {
    if (typeof value !== 'string' || !value) return value;
    var c = plain(choice).toLowerCase().replace(/\s+/g, ' ').replace(/[.;,]+$/, '').trim();
    if (!c || /^(?:true|false)$/.test(c)) return value;
    var m = /^\s*((?:\*\*|__|<(?:u|b|strong|em|i)>)*)([^:\n<>*_—–]{2,90}?)((?:\*\*|__|<\/(?:u|b|strong|em|i)>)*)\s*(?::|\s[—–]\s)\s*/.exec(value);
    if (!m) return value;
    var lead = plain(m[2]).toLowerCase().replace(/\s+/g, ' ').trim();
    if (!lead || lead.split(' ').length > 9) return value;
    var esc2 = lead.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!(lead === c || new RegExp('(?:^|\\W)' + esc2 + '(?:\\W|$)').test(c) || (lead.length >= 4 && c.indexOf(lead) === 0) || (c.length >= 4 && lead.indexOf(c) === 0))) return value;
    var rest = value.slice(m[0].length);
    if (!plain(rest).trim()) return value;
    return rest.replace(/^((?:\s|\*\*|__|<\/?(?:u|b|strong|em|i)>)*)([a-z])/, function (a, pre, ch) { return pre + ch.toUpperCase(); });
  }
  function withoutRepeatedChoiceHeading(value, letter, choice) {
    if (typeof value !== 'string' || !/^[A-J]$/.test(letter)) return value;
    var canon = choiceRatioLabelKey(choice);
    if (!canon || /^(?:true|false)$/.test(canon)) return value;
    var m = /^[ \t]*([A-J])(?:[.)])?[ \t]+([^:\r\n<>*]{1,160}):[ \t]*/i.exec(value);
    var n = m ? m[0].length : 0;
    if (!m) {
      var wrap = /^[ \t]*(\*\*|__|<strong>|<b>)([A-J])(?:[.)])?[ \t]+([^:\r\n<>*]{1,160}):/i.exec(value);
      if (!wrap) return value;
      var close = wrap[1].charAt(0) === '<' ? '</' + wrap[1].slice(1).toLowerCase() : wrap[1];
      if (value.slice(wrap[0].length, wrap[0].length + close.length).toLowerCase() !== close) return value;
      m = [wrap[0], wrap[2], wrap[3]];
      n = wrap[0].length + close.length;
    }
    if (m[1].toUpperCase() !== letter || choiceRatioLabelKey(m[2]) !== canon) return value;
    var rest = value.slice(n).replace(/^[ \t]+/, '');
    return /\S/.test(rest) ? rest : value;
  }
  function printedMatchingStem(value) {
  var s = String(value == null ? '' : value);
  var start = /^(\s*(?:MATCHING\s+TYPE:\s+Match\s+each\s+clinical\s+situation\s+with\s+the\s+most\s+appropriate\s+drug\.\s+Analyze\s+the\s+clinical\s+information\s+provided\s+and\s+select\s+the\s+drug\s+that\s+best\s+explains\s+the\s+indicated\s+use\.\s+Each\s+drug\s+may\s+be\s+used\s+only\s+once\.|MATCHING\s+TYPE:\s+Match\s+each\s+clinical\s+presentation\s+or\s+therapeutic\s+rationale\s+with\s+the\s+appropriate\s+neuropharmacological\s+agent\.\s+Each\s+option\s+is\s+used\s+only\s+ONCE\.|MATCH\s+the\s+antipsychotic\s+drugs\s+to\s+their\s+effects\s+based\s+on\s+receptor\s+binding;\s+letters\s+can\s+only\s+be\s+used\s+once\.))[ \t]+\/[ \t]+(?=\S)/i;
  return s.replace(start, '$1\n\n');
}
  /* Original concept illustrations approved for a single verified question.
     Never infer a diagram from lesson/title or use a worksheet-provided URL. */
  var TEACHING_DIAGRAMS = {
    'YL2-PHARMA-B2029-SE1-007': {
      src: '/assets/rationale-diagrams/loading-vs-half-life.svg',
      alt: 'Loading reaches a target concentration sooner; a shorter half-life makes concentration drop faster after input stops. The diagrams are conceptual and not drug-specific.',
      caption: 'Concept sketch; not a drug-specific graph.'
    }
  };
  function teachingDiagram(q) {
    if (SUBJ !== 'PHARMA' || q.open || !isGenuineTF(q) ||
        !Object.prototype.hasOwnProperty.call(TEACHING_DIAGRAMS, q.id)) return '';
    var d = TEACHING_DIAGRAMS[q.id];
    return '<figure class="sxTeachFig"><img loading="lazy" decoding="async" width="760" height="540" src="' +
      esc(d.src) + '" alt="' + esc(d.alt) + '"><figcaption>' + esc(d.caption) + '</figcaption></figure>';
  }

  /* Verified exact-source matching pilot; never infer by adjacency or words. */
  var sxmSpecs = [
    {start:12, bank:['Loperamide','Nalbuphine','Methohexital','Lorazepam'], directions:'MATCHING TYPE: Match each clinical situation with the most appropriate drug. Analyze the clinical information provided and select the drug that best explains the indicated use. Each drug may be used only once.'},
    {start:16, bank:['Selegiline','Entacapone','Memantine','Rivastigmine'], directions:'MATCHING TYPE: Match each clinical presentation or therapeutic rationale with the appropriate neuropharmacological agent. Each option is used only ONCE.'},
    {start:20, bank:['Aripiprazole','Clozapine','Haloperidol','Chlorpromazine'], directions:'MATCH the Antipsychotic drugs to their effects based on receptor binding; LETTERS CAN ONLY BE USED ONCE',caseFoldDirections:true}
  ], sxmDrafts = new WeakMap(), sxmSolo = new WeakMap();
  function sxmNorm(t) {return plain(String(t || '').replace(/<br\s*\/?>/gi,' ')).replace(/\s+/g,' ').trim();}
  function sxmKnown(q, individual) {
    if (SUBJ !== 'PHARMA' || !q || !q.raw || q.open || q.ty==='True or False' || !q.letters || q.letters.join('') !== 'ABCD') return null;
    var r=q.raw, sid=String(r.sourceId==null?'':r.sourceId).trim();
    if(sid && sid!=='PHA_SRC_B2029_SE1_20261006')return null;
    var titles=[r.sourceTitle,r.sourceFile,r.sourceFileName].filter(function(v){return typeof v==='string'&&v.trim();});
    if(titles.some(function(v){return v.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase().replace(/\.pdf$/,'')!=='pharma 1st se 2029';}))return null;
    var hit=sxmSpecs.find(function(m){return [0,1,2,3].some(function(j){return q.id==='YL2-PHARMA-B2029-SE1-0'+(m.start+j);});});
    if(!hit || ['A','B','C','D'].some(function(l,j){return sxmNorm(r.choices && r.choices[l])!==hit.bank[j];}))return null;
    var remainder = sxmCase(r.stem,hit.directions,hit.caseFoldDirections);
    return remainder!==String(r.stem||'') && sxmNorm(remainder) ? hit : null;
  }
  /* Dec 25: a case vignette or an instruction line printed before the question
     ("Case 1: …", "For numbers 22-23: …", "Directions: …") sits in its own box,
     and the question itself follows it. */
  var SX_LEAD_RE = /^\s*(?:\d{1,3}\s*[.)]\s*)?((?:case|situation|scenario|vignette)(?:\s*(?:no\.?\s*)?\d+)?(?:\s*\([^)]{1,60}\))?|for\s+(?:items?|nos?\.?|numbers?|questions?)\s*#?\d+\s*(?:-|–|—|to|and|&|,)\s*#?\d+|directions?|instructions?|refer to the previous (?:item|question))\s*[:.—–-]\s*/i;
  function sxLeadParts(stem) {
    var s = String(stem || '').replace(/\r\n?/g, '\n').replace(/<br\s*\/?>/gi, '\n');
    if (/\n\s*\|?\s*:?-{3,}/.test(s)) return null;
    var m = SX_LEAD_RE.exec(s); if (!m) return null;
    var label = m[1].replace(/\s+/g, ' ').trim(), body = s.slice(m[0].length).trim(), lead = '', ask = '';
    var cut = body.lastIndexOf('\n');
    if (cut > 0) { lead = body.slice(0, cut).trim(); ask = body.slice(cut + 1).trim(); }
    else {
      var re = /[.!]\s+(?=[A-Z(])/g, k, at = -1;
      while ((k = re.exec(body))) if (body.length - (k.index + 1) >= 12) at = k.index + 1;
      if (at > 0) { lead = body.slice(0, at).trim(); ask = body.slice(at).trim(); }
    }
    if (plain(lead).length < 20 || plain(ask).length < 6) return null;
    var title = /^refer/i.test(label) ? 'From the previous item' : /^for\s/i.test(label) ? label.replace(/^for\s+(?:items?|nos?\.?|numbers?|questions?)/i, 'For numbers').replace(/\s*(?:-|–|—)\s*/, '–') : label.charAt(0).toUpperCase() + label.slice(1).toLowerCase().replace(/\(([^)]*)\)/, function (a) { return a; });
    if (/^case/i.test(label)) title = 'Case' + label.replace(/^case/i, '');
    return { title: title, lead: lead, ask: ask };
  }
  function sxLeadBox(lp, answered) {
    return '<section class="sxLead" aria-label="' + esc(lp.title) + '"><div class="sxLeadH">' + esc(lp.title) + '</div><div class="sxLeadT">' + questionFace(lp.lead, answered) + '</div></section>';
  }
  function sxmBox(label,value,answered) {
    if(!value)return '';
    return '<section class="sxLead rBlocks" aria-label="'+esc(label)+'"><div class="sxLeadH">'+esc(label)+'</div><div class="sxLeadT" style="white-space:pre-wrap">'+(answered&&!/\n\s*\|?\s*:?-{3,}\s*\|/.test(String(value).replace(/<br\s*\/?>/gi,'\n'))?esc(reflow(value)):questionFace(value,false))+'</div></section>';
  }
  function sxmActive() {
    var q = view[idx], id = q && q.id;
    if (!q || SUBJ !== 'PHARMA' || ['stats','trend'].indexOf(S.tab) >= 0) return null;
    var m = sxmKnown(q,false);
    if (!m) return null;
    var members = [0,1,2,3].map(function(j){return 'YL2-PHARMA-B2029-SE1-0'+(m.start+j);});
    var p = members.map(function(k){return view.findIndex(function(v){return v.id===k;});});
    if (p.some(function(x,j){return x<0 || x!==p[0]+j;}) || members.some(function(k){return view.filter(function(v){return v.id===k;}).length!==1;})) return {reason:'Open the complete matching set to answer it together.'};
    var ls=['A','B','C','D'], rows=p.map(function(i){return view[i];});
    if(rows.some(function(v){return sxmKnown(v,false)!==m||v.fig.length||/^(?:TRUE|YES|1)$/.test(String(v.raw.imageRequired).trim().toUpperCase())||v.letters.join('')!=='ABCD'||ls.indexOf(v.key)<0||ls.some(function(l,j){return sxmNorm(v.raw.choices[l])!==m.bank[j];});}) ||
       new Set(rows.map(function(v){return v.key;})).size!==4) return {reason:'The source or shared answer bank has not been verified in this view.'};
    var done=rows.filter(function(v){return !!S.ans[v.id];}).length;
    var solo=sxmSolo.get(S.ans);
    if(done && done!==rows.length && solo===m.start) return {solo:true,start:m.start};
    var drafts=sxmDrafts.get(S.ans);
    if(!drafts){drafts={};sxmDrafts.set(S.ans,drafts);}
    return {m:m,p:p,rows:rows,ls:ls,done:done,drafts:drafts,draft:drafts[m.start]||(drafts[m.start]={})};
  }
  function sxmCase(stem,directions,caseFold) {
    var raw=String(stem||'');
    // Compare only a candidate leading block ending at a known cached separator.
    // Keep the raw remainder, including rich inline markup and every line break.
    var re=/<br\s*\/?>|\r\n|\n|\r|[ \t]+\/[ \t]+/gi, m;
    while((m=re.exec(raw))) {
      var prefix=sxmNorm(raw.slice(0,m.index));
      if(caseFold ? prefix.replace(/\.$/,'').toLowerCase()===directions.toLowerCase() : prefix===directions) return raw.slice(re.lastIndex).replace(/^(?:<br\s*\/?>|\r\n|\n|\r)+/i,'');
    }
    return raw;
  }
  function sxmPending(g) {
    var open=g.rows.filter(function(v){return !S.ans[v.id];});
    // Historical selections are locked, but never consume an option in a resumed attempt.
    var occupied=new Set();
    var accepted=Object.create(null);
    open.forEach(function(v){var l=g.draft[v.id];if(g.ls.indexOf(l)>=0&&!occupied.has(l)){occupied.add(l);accepted[v.id]=l;}});
    return {open:open,accepted:accepted,used:occupied,complete:open.length>0&&Object.keys(accepted).length===open.length};
  }
  function sxmRender(el,g) {
    var pending=sxmPending(g), graded=g.done===g.rows.length;
    var html='<section class="sxMatching" aria-labelledby="sxmTitle"><h3 id="sxmTitle" tabindex="-1">'+(graded?'Matching results':'Matching questions')+'</h3>'+sxmBox('Instructions',g.m.directions,graded)+sxmBox('Shared case',g.m.sharedCaseText,graded)+'<ol style="list-style:none;padding-left:0" aria-label="Shared answer bank">'+g.m.bank.map(function(x,i){return '<li>'+(graded?esc(g.ls[i]+'. '+x):questionFace(g.ls[i]+'. '+x,false))+'</li>';}).join('')+'</ol>';
    html+=g.rows.map(function(v,i){
      uRelSet(v); var n=g.m.start+i, x=S.ans[v.id], r=v.raw, star=!!S.star[v.id], stem=questionFace(sxmCase(r.stem,g.m.directions,g.m.caseFoldDirections),graded);
      var card='<div id="sxmItem'+n+'" tabindex="-1" class="sxBlock"><button type="button" class="sxBtn" data-sxm-star="'+i+'" aria-pressed="'+star+'" aria-label="Star question '+n+'">'+(star?'★':'☆')+'</button> ';
      if(x&&!graded) return card+'<p>'+n+'. '+stem+'</p><p class="sxMatchOutcome">Saved answer: '+esc(x.p)+' (locked)</p></div>';
      if(x){
        var fullImgs=(r.rationaleImages||[]).filter(Boolean), ratioPlan=sxChoiceRatioPlan(r,g.ls,v.cut,v.key);
        var why=plain(ratioPlan.main)||fullImgs.length?'<div class="sxXp rBlocks">'+rationaleRich(ratioPlan.main||'')+fullImgs.map(function(f){return img(f,'Rationale figure');}).join('')+'</div>':'';
        /* Jan 1: per item, not the whole set: only the keyed choice's reason, not every choice's. */
        g.ls.filter(function(l){return l===v.key||(ratioPlan.labels[l]&&ratioPlan.labels[l].indexOf(v.key)>=0);}).slice(0,1).forEach(function(l){
          var rt=ratioPlan.texts[l], tied=ratioPlan.labels[l], cl=ratioPlan.cuts[l]||[];
          if(plain(ratioPlan.main)&&plain(rt)&&plain(ratioPlan.main).toLowerCase().indexOf(plain(rt).toLowerCase().slice(0,40))>=0)return;
          if(!tied)rt=sxNoChoiceLead(rt,r.choices&&r.choices[l]);
          if(plain(rt)||cl.length)why+='<div class="sxWhy rBlocks"><strong>'+(tied?'Choices '+esc(tied.join(', ')):l+'.')+'</strong> '+rationaleRich(rt||'')+cl.map(function(c){return '<div class="sxCut">'+img(c,'Reference for choice '+l)+'</div>';}).join('')+'</div>';
        });
        return card+'<p>'+n+'. '+stem+'</p><p class="sxMatchOutcome"><strong>'+(x.ok?'Correct':'Incorrect')+'</strong> · Your answer: '+esc(x.p)+'; correct answer: '+esc(v.key+'. '+g.m.bank[g.ls.indexOf(v.key)])+'</p>'+why+'</div>';
      }
      return card+'<label for="sxmPick'+i+'">'+n+'. '+stem+'</label> <select id="sxmPick'+i+'" data-sxm-pick="'+i+'"><option value="">Choose</option>'+g.ls.map(function(l,j){var sel=pending.accepted[v.id]===l;return '<option value="'+l+'"'+(sel?' selected':pending.used.has(l)?' disabled':'')+'>'+l+'. '+esc(g.m.bank[j])+'</option>';}).join('')+'</select></div>';
    }).join('');
    if(!graded) {
      html+='<p role="status">'+(pending.open.length-Object.keys(pending.accepted).length)+' cases remaining to select</p><button type="button" class="sxNb" data-sxm-check="1"'+(pending.complete?'':' disabled')+'>Check answers</button>';
      if(g.done) html+=' <button type="button" class="sxBtn" data-sxm-solo="1">Answer individually</button><p>Saved answers stay locked. Use each option at most once across the remaining picks only.</p>';
    }
    html+='<div class="sxNav"><button class="sxNb" id="sxPrev"'+(g.p[0]===0?' disabled':'')+'>← Prev</button><span class="sxCtr"></span><button class="sxNb" id="sxNext"'+'>'+(g.p[3]===view.length-1?'Finish ✓':'Next →')+'</button></div></section>';
    el.innerHTML=html; sideFollowNow();
  }
  function sxmDiscardInView() {
    var drafts=sxmDrafts.get(S.ans);
    if (!drafts) return;
    sxmSpecs.forEach(function(m){
      var ids=[0,1,2,3].map(function(j){return 'YL2-PHARMA-B2029-SE1-0'+(m.start+j);});
      if (view.some(function(q){return ids.indexOf(q.id)>=0;})) delete drafts[m.start];
    });
  }
  function sxmCheck() {
    var g=sxmActive();
    if(!g||!g.rows)return;
    var choices=sxmPending(g);
    if(!choices.complete)return;
    var pending=choices.open.map(function(q){return {q:q,p:choices.accepted[q.id],ok:choices.accepted[q.id]===q.key};});
    pending.forEach(function(a){S.ans[a.q.id]={p:a.p,ok:a.ok};record(a.q,a.ok);queueAttempt(a.q,a.p,a.ok,shownAt);});
    delete g.drafts[g.m.start];soft();var h=$('#sxmTitle');if(h)h.focus();
  }

  /* ---------- grouped matching: one card per matching set ----------
     Consecutive Matching questions in the view that come from the same source
     and carry the exact same choice bank are one printed matching set. They
     show together: the shared choices once, then each item as its own row
     with its own letter buttons, verdict and explanation. Display only; each
     row still saves as its own question. */
  var SXG_MAX = 15;
  function sxgBank(q) {
    if (!q || !q.raw || q.open || (q.ty !== 'Matching' && !sxcBankSet(q) && !sxgMatchLike(q)) || !q.letters || q.letters.length < 2 || q.letters.indexOf(q.key) < 0) return '';
    if (sxModifiedErgotamine(q) || sxmKnown(q, false) || sxQC(q)) return '';
    var r = q.raw, src = String(r.sourceId || r.sourceTitle || r.sourceFile || '').trim();
    if (!src) return '';
    return src + '\u0001' + q.letters.map(function (l) { return l + '=' + sxmNorm(r.choices[l]).toLowerCase(); }).join('\u0001');
  }
  /* Matching items that the sheet typed as Multiple Choice: the stem says "Matching", or the shared
     answers are the usual "X / Y / Both / None" list. They still group only with mates from the same
     source that carry the exact same answer list. */
  function sxgMatchLike(q) {
    var st = sxBare(String(q.raw.stem || '')).trim();
    if (/^matching\b/i.test(st)) return true;
    var vals = (q.letters || []).map(function (l) { return sxmNorm(q.raw.choices[l]).toLowerCase().replace(/[.\s]+$/, ''); });
    return vals.length >= 3 && vals.indexOf('both') >= 0 && (vals.indexOf('none') >= 0 || vals.indexOf('neither') >= 0);
  }
  /* Jan 1 (Peaches: two sets looked merged into one 8-item set): items with
     the same source and the same answer list join only when they come from
     pages next to each other and are worded alike (all questions, or all
     statements to match), so a set asked again in another year, or a second
     set that reuses the same drugs, stays a set of its own. */
  function sxgPages(q) { var m = String(q && q.raw && (q.raw.sourcePage || q.raw.sourcePageReference) || '').match(/\d+/g); return m ? [+m[0], +m[m.length - 1]] : null; }
  function sxgAsks(q) { return /\?\s*(?:<\/?[a-z][^>]*>|\*\*)*\s*$/i.test(String(q && q.raw && q.raw.stem || '').trim()); }
  function sxgNear(p, q) {
    if (sxgAsks(p) !== sxgAsks(q)) return false;
    var a = sxgPages(p), b = sxgPages(q); if (!a || !b) return true;
    return Math.max(a[0], b[0]) - Math.min(a[1], b[1]) <= 1;
  }
  function sxgActive() {
    if (asking || ['stats', 'trend'].indexOf(S.tab) >= 0 || !view.length) return null;
    var key = sxgBank(view[idx]);
    if (!key) return null;
    var a = idx, b = idx;
    while (a > 0 && b - a + 1 < SXG_MAX && sxgBank(view[a - 1]) === key && sxgNear(view[a - 1], view[a])) a--;
    while (b < view.length - 1 && b - a + 1 < SXG_MAX && sxgBank(view[b + 1]) === key && sxgNear(view[b], view[b + 1])) b++;
    var rows = sxgOrder(view.slice(a, b + 1));
    if (rows.some(function (v, k) { return v !== view[a + k]; })) {
      var cur = view[idx];
      Array.prototype.splice.apply(view, [a, rows.length].concat(rows));
      idx = view.indexOf(cur);
    }
    if (b > a) return { a: a, b: b, rows: rows, ls: rows[0].letters, parts: sxgParts(rows) };
    /* A lone item (Repeats only, SBR mode, shuffle, or a filter that splits the
       set) keeps the same layout: the instruction comes from its set mates. */
    var mates = sxgMates(key).filter(function (m) { return m === view[idx] || sxgNear(m, view[idx]); }), at = mates.indexOf(view[idx]);
    if (mates.length < 2 || at < 0) return null;
    var from = Math.max(0, Math.min(at - 7, mates.length - SXG_MAX)), part = sxgParts(mates.slice(from, from + SXG_MAX));
    if (!part.prompt) { var own = sxgParts([view[idx]]); if (own.prompt && own.items[0] && sxBare(own.items[0]) !== sxBare(own.prompt)) return { a: a, b: b, rows: rows, ls: rows[0].letters, solo: true, parts: own }; }
    return { a: a, b: b, rows: rows, ls: rows[0].letters, solo: true, parts: { prompt: part.prompt, items: [part.items[at - from]], exactInstruction: part.exactInstruction } };
  }
  /* Dec 29: a set split across two imports (P0500-38/41 and N39/N40) shows
     its items in printed order, read from each id's item number. */
  function sxgOrder(rows) {
    var num = rows.map(function (q) { var m = /(?:-|N|Q)(\d{1,3})(?:-[0-9a-f]{6})?(?:-[A-Z]+)*$/.exec(String(q.id)); return m ? +m[1] : NaN; });
    if (num.some(isNaN) || new Set(num).size !== num.length) return rows;
    return rows.map(function (q, i) { return [num[i], q]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; });
  }
  var SX_ADD_QFIG = { 'SF26-P0500-N39-e0f923': '1i_voiLWE4a3rpNLALOMLRSqGdOLo-tb3', 'SF26-P0500-N40-36d93c': '1i_voiLWE4a3rpNLALOMLRSqGdOLo-tb3', 'PHA-SCSS-DIU-P0500-38': '1i_voiLWE4a3rpNLALOMLRSqGdOLo-tb3', 'PHA-SCSS-DIU-P0500-41': '1i_voiLWE4a3rpNLALOMLRSqGdOLo-tb3',
    /* MCB Pracs 2 (B2028 Section D): the station exhibits were not archived, so each station shows the representative laboratory image from the Pracs 2 reviewer. */
    'MCB-PT-PE1-20260127-SOURCE-Q1': '/lesson-notes/MCB/img/pracs2/121.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q2': '/lesson-notes/MCB/img/pracs2/121.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q3_4': '/lesson-notes/MCB/img/pracs2/122.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q5': '/lesson-notes/MCB/img/pracs2/123.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q6': '/lesson-notes/MCB/img/pracs2/124.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q7': '/lesson-notes/MCB/img/pracs2/125.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q8': '/lesson-notes/MCB/img/pracs2/125.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q9_10': '/lesson-notes/MCB/img/pracs2/126.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q11_12': '/lesson-notes/MCB/img/pracs2/127.webp',
    'MCB-PRACTICAL-20260127-Q013': '/lesson-notes/MCB/img/pracs2/128.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q14': '/lesson-notes/MCB/img/pracs2/129.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q15': '/lesson-notes/MCB/img/pracs2/129.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q16_17': '/lesson-notes/MCB/img/pracs2/130.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q18': '/lesson-notes/MCB/img/pracs2/131.webp',
    'MCB-PT-PE1-20260127-SOURCE-Q19_20': '/lesson-notes/MCB/img/pracs2/132.webp',
    'MCB-B2028-PE2-Q21-22': '/lesson-notes/MCB/img/pracs2/133.webp',
    'MCB-B2028-PE2-Q23': '/lesson-notes/MCB/img/pracs2/133.webp',
    'MCB-B2028-PE2-Q24-25': '/lesson-notes/MCB/img/pracs2/134.webp' };
  var sxgMateIx = null;
  function sxgMates(key) {
    if (!sxgMateIx || sxgMateIx.d !== D || sxgMateIx.n !== D.length) {
      sxgMateIx = { d: D, n: D.length, m: {} };
      D.forEach(function (q) { var k = sxgBank(q); if (k) (sxgMateIx.m[k] || (sxgMateIx.m[k] = [])).push(q); });
    }
    return sxgMateIx.m[key] || [];
  }
  /* The instruction keeps what the items are matched to and drops the
     numbering and the "used once / more than once" boilerplate. */
  function sxgPromptClean(t) {
    return sxBare(String(t || '')).replace(/^\s*\d{1,3}\s*(?:-|–|to)\s*\d{1,3}\s*[.:)]?\s+/, '').replace(/^\s*(?:\[?\s*)?for\s+#?\s*(?:(?:questions|numbers|items|nos?\.?)\s*)?\d[\d\s,–—&-]*(?:(?:to|and)\s*\d+)?\s*\]?\s*[,:.]?\s*/i, '').replace(/^\s*(?:\[?\s*)?for\s+(?:questions|numbers|items|nos?\.?)\s*[\d\s,–—&-]*(?:to|and)?\s*[\d\s]*\]?\s*[,:.]?\s*/i, '')
      .replace(/\s*\(?(?:answers?|letters?|choices?|options?)\s+(?:can|may)\s+(?:only\s+)?be\s+used[^.)]*[.)]?\s*/ig, ' ')
      .replace(/^\s*matching\s*(?:type)?\s*[:.—–-]*\s*/i, '').replace(/^[\s.:;,—–-]+/, '').replace(/\(\s*A\b[^()]*,\s*B\b[^()]*\)\s*:?/g, '').replace(/\s*\(\s*(?:nos?|numbers?|items?|questions?)\.?\s*\d+\s*(?:-|–|to)\s*\d+\s*\)/ig, '').replace(/\s+/g, ' ').replace(/^[\s:—–-]+|[\s:;,—–-]+$/g, '').replace(/^./, function (c) { return c.toUpperCase(); });
  }
  /* Split the shared instruction from each item's own words. A side counts as
     shared only when it ends (or starts) at a colon or dash, so a drug name
     that two items happen to share never moves into the instruction. */
  function sxgItemClean(t) {
    var s = String(t || ''), was;
    do { was = s; s = s.replace(/^\s*matching\s*(?:type)?\s*[:.—–-]*\s*/i, '').replace(/^[\s/:;.,]+/, '').replace(/^\s*(?:no\.?\s*)?\d{1,3}\s*[.)]\s+/i, '').trim(); } while (s !== was);
    return s || String(t || '');
  }
  /* Printed legends ("A. First generation (…); B. Second generation (…).")
     repeat the shared answer list; the card shows that list once, so the
     legend comes out of the instruction and out of every item. */
  function sxgLegend(text, r, ls) {
    var T = '(?:\\*\\*|<\\/?u>)*', t = String(text || '');
    if (!r || !ls || ls.length < 2) return t;
    var parts = ls.map(function (l) {
      var w = sxBare(String(r.choices[l] || '')).replace(/[.;,]+$/, '').split(' ').filter(Boolean);
      if (!w.length) return null;
      return '\\(?' + l + '\\s?[.):]\\s*' + w.map(function (x) { return T + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + T; }).join('\\s*');
    });
    if (parts.some(function (x) { return !x; })) return t;
    var re = new RegExp('\\s*' + parts.join('[\\s;,.]*') + '[\\s;,.]*', 'i');
    return t.replace(re, ' ').replace(/\s+([:.])/g, '$1').trim();
  }
  function sxgParts(rows) {
    var out = sxgParts0(rows), r0 = rows[0] && rows[0].raw, ls = rows[0] && rows[0].letters;
    if (out.exactInstruction) return out;
    return { prompt: sxgLegend(out.prompt, r0, ls).replace(/^[\s.:;,—–-]+/, ''), items: out.items.map(function (x) { return sxgItemClean(sxgLegend(x, r0, ls)); }) };
  }
  function sxgParts0(rows) {
    /* A true blank-line delimiter separates an entire printed instruction from each item.
       Require an identical nonempty prefix and distinct nonempty items across set members. */
    var blocks = rows.map(function (v) {
      var t = String(v.raw.stem || '').replace(/\r\n?/g, '\n'), m = /\n[ \t]*\n/.exec(t);
      return m && [t.slice(0, m.index).trim(), t.slice(m.index + m[0].length).trim()];
    });
    if (blocks.length > 1 && blocks.every(function (b) { return b && b[0] && b[1] && b[0] === blocks[0][0]; }) &&
        blocks.some(function (b) { return b[1] !== blocks[0][1]; }))
      return { prompt: blocks[0][0], items: blocks.map(function (b) { return b[1]; }), exactInstruction: true };
    /* Older stems may use a single newline instead. Keep their existing fallback. */
    var lines = rows.map(function (v) { var t = String(v.raw.stem || '').replace(/\r/g, ''), at = t.indexOf('\n'); return at < 0 ? null : [t.slice(0, at).trim(), t.slice(at + 1).trim()]; });
    if (lines.every(function (l) { return l && l[1] && sxBare(l[0]).toLowerCase() === sxBare(lines[0][0]).toLowerCase(); }) && sxBare(lines[0][0]).split(' ').filter(Boolean).length >= 3)
      return { prompt: lines[0][0], items: lines.map(function (l) { return sxgItemClean(reflow(l[1]).replace(/\s+/g, ' ').trim()); }) };
    var toks = rows.map(function (v) { return reflow(v.raw.stem).replace(/\s+/g, ' ').trim().split(' '); });
    var bare = toks.map(function (t) { return t.map(function (w) { return sxBare(w).toLowerCase(); }); });
    var min = Math.min.apply(null, toks.map(function (t) { return t.length; }));
    var pre = 0, suf = 0;
    while (pre < min && bare.every(function (t) { return t[pre] === bare[0][pre]; })) pre++;
    while (suf < min - pre && bare.every(function (t) { return t[t.length - 1 - suf] === bare[0][bare[0].length - 1 - suf]; })) suf++;
    var sep = /^[—–-]+$|[:—–]$|[a-z]{3,}\.$/i;
    while (pre > 0 && !sep.test(bare[0][pre - 1])) pre--;
    var t0 = bare[0];
    while (suf > 0 && !/^[—–-]+$|^:/.test(t0[t0.length - suf])) suf--;
    var prompt = toks[0].slice(0, pre).concat(toks[0].slice(toks[0].length - suf)).join(' ')
      .replace(/^\s*matching\s*(?:type)?\s*[:.—–-]*\s*/i, '').replace(/^[\s:—–-]+|[\s:—–-]+$/g, '');
    if (sxBare(prompt).split(' ').filter(Boolean).length < 3) { prompt = ''; pre = 0; suf = 0; }
    if (!prompt) {
      /* Each stem "instruction: item", worded a little differently per row. */
      var cut = rows.map(function (v) { var t = sxBare(reflow(v.raw.stem)).replace(/^\s*matching\s*(?:type)?\s*[:.—–-]+\s*/i, ''), m = /^(.{0,160}?\b(?:match|matching|select)\b[^:]{0,140}):\s*(\S[\s\S]*)$/i.exec(t); return m && m[1].split(' ').length >= 3 && [m[1], m[2]]; });
      /* Dec 26: strip the lead-in even when two items name the same thing
         (a repeated item is shown as it is rather than with its lead-in). */
      if (cut.every(Boolean)) {
        var tally = {}, best = cut[0][0];
        cut.forEach(function (c) { tally[c[0]] = (tally[c[0]] || 0) + 1; if (tally[c[0]] > tally[best]) best = c[0]; });
        return { prompt: best, items: cut.map(function (c) { return sxgItemClean(c[1]).replace(/^((?:\*\*|<\/?u>|\s)*)([a-z])/, function (m, a, b) { return a + b.toUpperCase(); }); }) };
      }
    }
    else prompt = prompt.charAt(0).toUpperCase() + prompt.slice(1);
    return {
      prompt: prompt,
      items: toks.map(function (t) {
        var s = t.slice(pre, t.length - suf).join(' ').replace(/^[\s:—–-]+|[\s:—–-]+$/g, '');
        return sxgItemClean(s || t.join(' '));
      })
    };
  }
  /* Clean a matching explanation: drop source-key notes and leading letter labels. */
  function sxgWhyText(t) {
    var v = sxNoDisclaimer(t || '').replace(/^\s*(?:\*\*)?\(?[A-E][.)](?:\*\*)?\s+/, '').trim();
    return plain(v) ? v : '';
  }
  /* Jan 1: "Fix the matching type ratio it should be per item not whole ratio repeated".
     A matching item's explanation is its own: the item's rationale, then the keyed choice's reason
     when it adds something. The other choices' reasons (the same under every item of the set) are
     left out. A rationale that set mates share word for word, or one that walks through the whole
     set, is cut to the sentences that name this item; failing that, the keyed choice's reason stands in. */
  function sxgSplit(t) {
    return String(t || '').replace(/([.!?])\s+(?=(?:\*\*|<u>|[A-Z(]))/g, '$1\u0001').split(/\u0001|\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function sxgMainOf(w) { var p = sxChoiceRatioPlan(w.raw, w.letters || Object.keys(w.raw.choices || {}), null, w.key); return p ? p.main : w.raw.rationale; }
  function sxgItemWhy(rows, items, i, v) {
    var r = v.raw, key = v.key, ls = v.letters || Object.keys(r.choices || {}), plan = sxChoiceRatioPlan(r, ls, null, key);
    var norm = function (t) { return plain(t).replace(/\s+/g, ' ').trim().toLowerCase(); };
    var its = (items || []).map(function (t) { return norm(t).replace(/[.:;,]+$/, '').trim(); }), me = its[i] || '';
    var main = plan ? plan.main : r.rationale, mp = norm(main);
    var shared = !!mp && rows.some(function (w, j) { return j !== i && norm(sxgMainOf(w)) === mp; });
    var others = its.filter(function (t, j) { return j !== i && t && t !== me && t.length > 2 && t.length < 60 && mp.indexOf(t) >= 0; });
    var tied = plan && plan.labels && plan.labels[key], keyT = sxgWhyText(plan ? plan.texts[key] : r.choiceRationales && r.choiceRationales[key]);
    if (keyT && !tied) keyT = sxNoChoiceLead(withoutRepeatedChoiceHeading(keyT, key, r.choices[key]), r.choices[key]);
    var lead = main;
    if (mp && (shared || others.length >= 2)) {
      var own = me ? sxgSplit(main).filter(function (x) { return norm(x).indexOf(me) >= 0; }) : [];
      lead = own.length && !(shared && own.join(' ') === String(main).trim()) ? own.join(' ') : (plain(keyT) ? keyT : main);
    }
    if (!plain(lead)) lead = keyT;
    var out = plain(lead) ? '<div class="sxGLead">' + rationaleRich(lead) + '</div>' : '';
    if (plain(keyT) && lead !== keyT && plain(keyT).length > 12 && norm(lead).indexOf(norm(keyT).slice(0, 40)) < 0)
      out += '<div class="sxGP s-key"><b>' + esc(tied ? tied.slice().sort().join(', ') : key) + '.</b><div>' + rationaleRich(keyT) + '</div></div>';
    return out ? '<div class="sxXp sxKeep rBlocks sxGOne">' + out + '</div>' : '';
  }
  function sxgRender(el, g) {
    var done = g.rows.filter(function (v) { return !!S.ans[v.id]; }).length, right = g.rows.filter(function (v) { return S.ans[v.id] && S.ans[v.id].ok; }).length;
    var q0 = g.rows[0], r0 = q0.raw;
    var html = (S.tab === 'sbr' ? sbBar(q0) : '') + '<div class="sxTags">' + (g.solo ? sxYearTags(q0, SUBJ) + sxEmpTag(q0, SUBJ) : '<span class="sxTag s-yr">' + esc(q0.yr) + '</span>') +
      '<span class="sxTag">' + esc(q0.tp) + '</span>' +
      (q0.ex && q0.as && q0.as !== q0.tp ? '<span class="sxTag" title="' + esc(q0.exRaw || q0.ex) + '">' + esc(q0.as || q0.ex) + '</span>' : '') +
      (!q0.gen && q0.sf && q0.sf !== 'Source not recorded' ? '<span class="sxTag s-sf" title="Source file: ' + esc(String(r0.sourceTitle || q0.sf)) + '">\uD83D\uDCC4 ' + esc(q0.sf.length > 38 ? q0.sf.slice(0, 36) + '…' : q0.sf) + '</span>' : '') +
      (g.solo ? '' : '<span class="sxGScore">' + done + ' of ' + g.rows.length + ' answered' + (done ? ' · ' + right + ' correct' : '') + '</span>') + '</div>';
    html += '<section class="sxGroup" aria-label="Matching set">';
    var gp = g.parts.exactInstruction ? String(g.parts.prompt || '').replace(/^\s*(?:\*\*|<\/?u>)*\s*matching\s*(?:type)?\s*(?:\*\*|<\/?u>)*\s*[:.—–-]+\s*/i, '') : sxgPromptClean(g.parts.prompt);
    /* Dec 30: the set's instruction sits in its own box, shown once, like the choices box. */
    html += '<div class="sxQcHead"><span class="sxQcK">Matching</span>' + (g.solo ? '' : '<span class="sxNote" style="margin:0">' + g.rows.length + ' items</span>') + '</div>' +
      '<div class="sxGInstr" role="note" aria-label="Instructions"><span class="sxGLab">Instructions</span><div class="sxGInstrT">' + (gp ? questionFace(gp, done === g.rows.length) : 'Match each item below with the best choice.') + '</div></div>';
    /* Dec 28: a matching set that prints a figure (a graph, a table) shows it once, under the instruction.
       A lone item borrows the figure from its set mates. */
    var gFig = [];
    (g.solo ? (sxgMates(sxgBank(q0)) || []).concat(g.rows) : g.rows).forEach(function (v) { (v.fig || []).forEach(function (f) { if (gFig.indexOf(f) < 0) gFig.push(f); }); });
    if (gFig.length) html += '<div class="sxFig">' + gFig.slice(0, 2).map(function (f) { return img(f, 'Question figure'); }).join('') + '</div>';
    html += '<ol class="sxGBank" aria-label="Shared choices">' + g.ls.map(function (l) {
      return '<li><span class="s-L">' + l + '</span><span>' + questionFace(r0.choices[l], false) + '</span></li>';
    }).join('') + '</ol>';
    html += '<ol class="sxGRows">' + g.rows.map(function (v, i) {
      var n = g.a + i + 1, x = S.ans[v.id], r = v.raw, star = !!S.star[v.id], cur = g.a + i === idx;
      var row = '<li class="sxGRow' + (x ? (x.ok ? ' s-ok' : ' s-bad') : '') + (cur ? ' s-cur' : '') + '" id="sxgRow' + i + '" tabindex="-1">' +
        '<div class="sxGHead"><span class="sxN">' + n + '.</span><span class="sxGItem">' + questionFace(g.parts.items[i], !!x) + '</span>' +
        '<button type="button" class="sxGStar' + (star ? ' s-on' : '') + '" data-sxg-star="' + i + '" aria-pressed="' + star + '" aria-label="Star item ' + n + '">' + (star ? '★' : '☆') + '</button>' +
        '<button type="button" class="sxGStar sxFlag' + (flagOn(v.id) ? ' s-on' : '') + '" data-sxg-flag="' + i + '" aria-pressed="' + flagOn(v.id) + '" title="COTE: mark this item for fixing" aria-label="COTE item ' + n + '">' + (flagOn(v.id) ? '\u2691 COTE \u2713' : '\u2691 COTE') + '</button></div>' +
        '<div class="sxGPicks" role="group" aria-label="Answer item ' + n + '">' + g.ls.map(function (l) {
          var cl = x ? (l === v.key ? ' s-ok' : (l === x.p ? ' s-bad' : ' s-dim')) : (sxgDraft[v.id] === l ? ' s-sel' : '');
          return '<button type="button" class="sxGPick' + cl + '" data-sxg-pick="' + i + '" data-l="' + l + '"' + (x ? ' disabled' : ' aria-pressed="' + (sxgDraft[v.id] === l) + '"') + ' title="' + esc(plain(r.choices[l])) + '">' + l + (plain(r.choices[l]).length <= 40 ? '<span class="sxGPickT">. ' + esc(plain(r.choices[l])) + '</span>' : '') + '</button>';
        }).join('') + '</div>';
      if (x) {
        row += '<p class="sxGVerdict">' + (x.ok ? '✔ Correct · ' + esc(v.key) + '. ' + esc(plain(r.choices[v.key])) : '✘ You picked ' + esc(x.p) + '. Answer: ' + esc(v.key) + '. ' + esc(plain(r.choices[v.key]))) + '</p>';
        /* Jan 1: "the matching type rationale should be per item, not the whole rationale repeated":
           each item shows only its own explanation (see sxgItemWhy). */
        var body = sxgItemWhy(g.rows, g.parts.items, i, v);
        /* Dec 27: "make the explanation exposed instead of drop down": always open, no toggle */
        if (body) row += '<div class="sxGWhy s-open"><div class="sxGWhyH">Explanation</div>' + body + '</div>';
      }
      return row + '</li>';
    }).join('') + '</ol>';
    /* Picks stay open until every item has one; then Check reveals them all. */
    var pend = g.rows.filter(function (v) { return !S.ans[v.id]; });
    if (!g.solo && pend.length) {
      var picked = pend.filter(function (v) { return sxgDraft[v.id]; }).length;
      html += '<div class="sxGCheck"><span>' + (g.rows.length - pend.length + picked) + ' of ' + g.rows.length + ' matched</span><button type="button" class="sxNb" data-sxg-check="1"' + (picked < pend.length ? ' disabled' : '') + '>Check answers</button></div>';
    }
    html += '</section>';
    html += padHtml(view[g.a]);
    html += '<div class="sxNav"><button class="sxNb" id="sxPrev"' + (g.a === 0 ? ' disabled' : '') + '>← Prev</button><span class="sxCtr"></span><button class="sxNb" id="sxNext">' + (g.b === view.length - 1 ? 'Finish ✓' : 'Next →') + '</button></div>';
    sxPaint(el, sbWrap(html)); padMount(); sbOlScroll(); sideFollowNow();
  }
  var sxgDraft = {};
  /* ---------- Dec 30: Patho Pracs lab slides ----------
     A lab pracs slide has two questions (raw.prSlide, raw.prRole main/side).
     When both sit next to each other in the view they show on one card:
     the slide picture with the main question on the left, the side question
     on the right (stacked on a phone). Each saves as its own question. */
  (function () {
    try {
      var st = document.createElement('style');
      st.textContent = '#sxHub .sxPr{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px;align-items:start;margin:8px 0}' +
        '@media (max-width:760px){#sxHub .sxPr{grid-template-columns:1fr}}' +
        '#sxHub .sxPrCol{border:1px solid var(--line);border-radius:8px;padding:10px 12px;min-width:0}' +
        '#sxHub .sxPrK{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;opacity:.7;margin:0 0 6px}' +
        '#sxHub .sxPrFig img{max-width:100%;height:auto;border-radius:6px}' +
        '#sxHub .sxPrOpts .sxOpt{width:100%}' +
        '#sxHub .sxPrCol .sxGWhy{margin-top:8px}';
      document.head.appendChild(st);
    } catch (e) {}
  })();
  function sxprActive() {
    var q = view[idx]; if (!q || !q.raw || !q.raw.prSlide || S.tab === 'stats' || S.tab === 'trend') return null;
    var s = q.raw.prSlide, a = idx, b = idx, o;
    if (q.raw.prRole === 'side') { o = view[idx - 1]; if (o && o.raw && o.raw.prSlide === s && o.raw.prRole === 'main') a = idx - 1; else return null; }
    else { o = view[idx + 1]; if (o && o.raw && o.raw.prSlide === s && o.raw.prRole === 'side') b = idx + 1; else return null; }
    return { a: a, b: b, m: view[a], s: view[b] };
  }
  function sxprAnswer(role, l) {
    var g = sxprActive(); if (!g) return;
    var q = role === 'side' ? g.s : g.m;
    if (!q || S.ans[q.id] || q.letters.indexOf(l) < 0) return;
    var ok = l === q.key;
    S.ans[q.id] = { p: l, ok: ok }; record(q, ok); queueAttempt(q, l, ok, shownAt); vmChain(q, ok); keepPlace(soft);
  }
  function sxprCol(q, role) {
    var x = S.ans[q.id], r = q.raw, ord = sxChoiceOrder(q, r) || q.letters, show = {};
    ord.forEach(function (l, i) { show[l] = String.fromCharCode(65 + i); });
    var h = '<div class="sxPrCol s-' + role + '"><div class="sxPrK">' + (role === 'main' ? 'Main question' : 'Side question') + '</div>';
    if (role === 'main' && q.fig.length) h += '<div class="sxFig sxPrFig">' + (x && r.prAnno ? [r.prAnno] : q.fig).map(function (f) { return img(f, x && r.prAnno ? 'Labeled answer picture' : 'Slide'); }).join('') + '</div>';
    h += '<div class="sxQ">' + questionFace(r.stem, !!x) + '</div><div class="sxPrOpts">' + ord.map(function (l) {
      var cl = x ? (l === q.key ? 's-ok' : l === x.p ? 's-bad' : 's-dim') : '';
      return '<div class="sxBlock"><button type="button" class="sxOpt ' + cl + '" data-sxpr="' + role + '" data-l="' + l + '"' + (x ? ' disabled' : '') + '><span class="s-L">' + show[l] + '</span><span>' + questionFace(r.choices[l], !!x) + '</span></button></div>';
    }).join('') + '</div>';
    if (x) {
      h += '<p class="sxGVerdict">' + (x.ok ? '\u2714 Correct \u00b7 ' : '\u2718 You picked ' + esc(show[x.p] || x.p) + '. Answer: ') + esc(show[q.key] || q.key) + '. ' + esc(plain(r.choices[q.key])) + '</p>';
      var parts = '';
      ord.forEach(function (l) { var t = r.choiceRationales && r.choiceRationales[l]; if (plain(t)) parts += '<div class="sxGP' + (l === q.key ? ' s-key' : '') + '"><b>' + esc(show[l]) + '.</b><div>' + rationaleRich(t) + '</div></div>'; });
      if (plain(r.rationale) || parts) h += '<div class="sxGWhy s-open"><div class="sxGWhyH">Explanation</div><div class="sxXp sxKeep rBlocks sxGOne">' + (plain(r.rationale) ? '<div class="sxGLead">' + rationaleRich(r.rationale) + '</div>' : '') + parts + '</div></div>';
    }
    return h + '</div>';
  }
  function sxprRender(el, g) {
    var m = g.m;
    var html = (S.tab === 'sbr' ? sbBar(m) + vmRow(m) : '') + '<div class="sxTags">' + sxYearTags(m, SUBJ) + '<span class="sxTag">' + esc(m.tp) + '</span>' +
      '<span class="sxTagAct"><button class="sxStar ' + (S.star[m.id] ? 's-on' : '') + '" id="sxStarBtn" aria-pressed="' + !!S.star[m.id] + '">' + (S.star[m.id] ? '\u2605 Starred' : '\u2606 Star') + '</button>' +
      '<button class="sxFlag ' + (flagOn(m.id) ? 's-on' : '') + '" id="sxFlagBtn" aria-pressed="' + flagOn(m.id) + '" title="COTE: mark this slide for fixing">' + (flagOn(m.id) ? '\u2691 COTE \u2713' : '\u2691 COTE') + '</button></span></div>' +
      (flagEdit === m.id && flagOn(m.id) ? '<div class="sxFlagBox"><label for="sxFlagNote">COTE. What looks wrong? (optional)</label><textarea id="sxFlagNote" maxlength="300" placeholder="Wrong key, typo, picture, rationale\u2026">' + esc(S.fl[m.id].n || '') + '</textarea><div class="sxFlagAct"><button class="sxBtn" id="sxFlagSave">Save</button><button class="sxBtn" id="sxFlagDel">Remove flag</button></div></div>' : flagOn(m.id) ? '<p class="sxFlagShow">\u2691 COTE' + (S.fl[m.id].n ? ': ' + esc(S.fl[m.id].n) : '') + '</p>' : '') +
      '<section class="sxPr" aria-label="Lab pracs slide">' + sxprCol(m, 'main') + sxprCol(g.s, 'side') + '</section>';
    html += padHtml(m);
    html += '<div class="sxNav"><button class="sxNb" id="sxPrev"' + (g.a === 0 ? ' disabled' : '') + '>\u2190 Prev</button><span class="sxCtr"></span><button class="sxNb" id="sxNext">' + (g.b === view.length - 1 ? 'Finish \u2713' : 'Next \u2192') + '</button></div>';
    sxPaint(el, sbWrap(html)); padMount(); sbOlScroll(); sideFollowNow();
  }
  function sxgCheck() {
    var g = sxgActive();
    if (!g) return;
    var pend = g.rows.filter(function (v) { return !S.ans[v.id]; });
    if (!pend.length || pend.some(function (v) { return !sxgDraft[v.id]; })) return;
    pend.forEach(function (v) { var p = sxgDraft[v.id], ok = p === v.key; S.ans[v.id] = { p: p, ok: ok }; record(v, ok); queueAttempt(v, p, ok, shownAt); delete sxgDraft[v.id]; });
    soft();
    var first = $('#sxgRow0'); if (first) first.focus({ preventScroll: true });
  }
  function sxgAnswer(i, l) {
    var g = sxgActive(), q = g && g.rows[i];
    if (!q || S.ans[q.id] || q.letters.indexOf(l) < 0) return;
    if (!g.solo) {
      sxgDraft[q.id] = sxgDraft[q.id] === l ? '' : l;
      idx = g.a + i; soft();
      var b = $('[data-sxg-pick="' + i + '"][data-l="' + l + '"]'); if (b) b.focus({ preventScroll: true });
      return;
    }
    var ok = l === q.key;
    S.ans[q.id] = { p: l, ok: ok }; record(q, ok); queueAttempt(q, l, ok, shownAt);
    idx = g.a + i; soft();
    var row = $('#sxgRow' + i); if (row) row.focus({ preventScroll: true });
  }


  // Inactive until the exact two already-authorized cards have been verified in the target pack.
  var sxCasePairApprovals = new Set(['15f10e77907bc365b31b6d5e07c69b6f187cc2cc16af258a3e43565d30ec57f3']);
  var sxCasePairState = new WeakMap();
  function sxCaseParts(stem) {
    var m=/^(For numbers\s+(\d+)\s+and\s+(\d+):)[ \t\r\n]+([^.!?\r\n]+\.[ \t\r\n]+[^.!?\r\n]+\.[ \t\r\n]+[^.!?\r\n]+\.)[ \t\r\n]+([\s\S]+)$/i.exec(String(stem||''));
    if(!m || +m[3]!==+m[2]+1 || !m[5].trim())return null;
    return {instructions:m[1],vignette:m[4],prompt:m[5]};
  }
  function sxCaseRecord(q) {
    if(!q || !q.raw || q.open || q.ty==='True or False' || !q.letters || q.letters.join('')!=='ABCD' || !q.raw.choices || !q.raw.sourceId)return null;
    return [q.id,q.raw.sourceId,q.raw.stem,q.letters.map(function(l){return [l,q.raw.choices[l]];}),q.key];
  }
  function sxCaseInput(rows,index,at) {
    var x=rows[at], y=rows[at+1];
    if(!x||!y||at<0||index<at||index>at+1 || rows.filter(function(q){return q.id===x.id;}).length!==1 ||
      rows.filter(function(q){return q.id===y.id;}).length!==1 || x.id===y.id) return null;
    var a=sxCaseRecord(x),b=sxCaseRecord(y);
    if(!a||!b||a[1]!==b[1]) return null;
    var p=sxCaseParts(a[2]),q=sxCaseParts(b[2]), shape=function(v){return plain(v).replace(/\s+/g,' ').trim();};
    if(!p||!q||p.instructions!==q.instructions||shape(p.vignette)!==shape(q.vignette)||shape(p.prompt)===shape(q.prompt))return null;
    var content=index===at?p:q;
    return {rows:[x,y],key:JSON.stringify(['BMSOM-SAMPLEX-CASE-v1',a,b]),meta:{instructions:p.instructions,vignette:p.vignette,prompt:content.prompt,position:index-at+1}};
  }
  // Approve against the same recorded pair even if filters hide its sibling.
  // The exact-source digest still gates what is displayed.
  function sxCaseEntries(q) {
    var entries = [], seen = new Set();
    [D, view].forEach(function (rows) {
      var at = rows.indexOf(q);
      if (at < 0) return;
      [at - 1, at].forEach(function (i) {
        var entry = sxCaseInput(rows, at, i);
        if (entry && !seen.has(entry.key)) { seen.add(entry.key); entries.push(entry); }
      });
    });
    return entries;
  }
  function sxCaseContext(q) {
    if(SUBJ!=='PHARMA'||!q||!q.raw||!/^For numbers\s/i.test(String(q.raw.stem||''))||!sxCasePairApprovals.size||
        !window.isSecureContext||!window.crypto||!window.crypto.subtle||typeof TextEncoder!=='function')return null;
    var entries=sxCaseEntries(q);
    for(var i=0;i<entries.length;i++){
      var entry=entries[i];
      var record=sxCasePairState.get(entry.rows[0]);
      if(record&&record.key===entry.key){if(record.allowed)return entry.meta;continue;}
      sxCaseDigest(entry);
    }
    return null;
  }
  function sxCaseDigest(entry) {
    var first=entry.rows[0], state={key:entry.key,allowed:false};
    sxCasePairState.set(first,state);
    window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(state.key)).then(function(buffer){
      if(sxCasePairState.get(first)!==state)return;
      var hash=Array.prototype.map.call(new Uint8Array(buffer),function(n){return ('0'+n.toString(16)).slice(-2);}).join('');
      if(!sxCasePairApprovals.has(hash))return;
      state.allowed=true;
      var candidate=sxCaseEntries(view[idx]).some(function(now){return now.key===state.key;});
      if(SUBJ==='PHARMA'&&candidate)renderCard();
    }).catch(function(){/* Incomplete or unsupported sessions keep the ordinary single question. */});
  }
  function sxCaseHeader(box) {
    return sxmBox('Case',box.vignette,false)+sxmBox('Instructions',box.instructions,false)+
      '<p class="sxNote" aria-label="Case question '+box.position+' of 2">Case question '+box.position+' of 2</p>';
  }

  /* ---------- shared case: one case, its questions beneath it ----------
     Questions from the same source printed under one case or one lead-in
     ("A 50-year-old ... ", "TRUE OR FALSE: The following ...:") carry that
     text at the start of every stem. The shared part (cut at a sentence end)
     shows once in a box; each question shows only its own words, and the
     other questions on the case are listed so you can move between them.
     Display only; every question still saves as its own record. */
  var SXC_MIN = 50, SXC_MAX = 12, sxcIx = null;
  function sxcNorm(s) { return String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/<br\s*\/?>/gi, '\n').replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').replace(/ ?\n[\n ]*/g, '\n').trim(); }
  function sxcCut(s, n) {
    var best = 0, re = /[.?!:](?=\s)|\n/g, m;
    while ((m = re.exec(s)) && m.index < n) {
      var end = m.index + 1;
      if (m[0] !== '\n') { var tok = s.slice(0, m.index).split(/\s/).pop(); if (m[0] !== ':' && (tok.length < 2 || /^\(?[0-9A-Za-z]\)?$/.test(tok) || /^\d+$/.test(tok))) continue; }
      if (end <= n) best = end;
    }
    return best;
  }
  function sxcPre(a, b) { var n = 0, l = Math.min(a.length, b.length); while (n < l && a.charCodeAt(n) === b.charCodeAt(n)) n++; return n; }
  function sxcShared(st) { var n = st[0].length; for (var i = 1; i < st.length; i++) n = Math.min(n, sxcPre(st[0], st[i])); return sxcCut(st[0], n); }
  function sxcOk(st, k) {
    return k >= SXC_MIN && sxBare(st[0].slice(0, k)).split(' ').length >= 7 &&
      st.every(function (s) { return /[A-Za-z]{2}/.test(sxBare(s.slice(k))); });
  }
  /* Markup (** emphasis, <u>) never decides what is shared: compare bare
     text, then cut the original at the same place. */
  function sxcBare(s) {
    var b = '', at = [], i = 0, m;
    while (i < s.length) {
      if ((s[i] === '*' && s[i + 1] === '*') || (s[i] === '_' && s[i + 1] === '_')) { i += 2; continue; }
      if (s[i] === '<' && (m = /^<\/?(?:u|b|i|em|strong|mark|sup|sub)>/i.exec(s.slice(i, i + 9)))) { i += m[0].length; continue; }
      b += s[i]; at.push(i); i++;
    }
    return { b: b, at: at, s: s };
  }
  function sxcAt(x, k) { return k <= 0 ? 0 : k >= x.b.length ? x.s.length : x.at[k - 1] + 1; }
  function sxcBuild() {
    sxcIx = { d: D, n: D.length, m: new Map(), bank: new Set() };
    var by = {}, order = [], pos = new Map();
    D.forEach(function (q, i) {
      pos.set(q, i);
      var src = q && q.raw && !q.gen && String(q.raw.sourceId || '').trim();
      if (!src || /^GEN-/.test(q.id)) return;
      if (!by[src]) { by[src] = []; order.push(src); }
      by[src].push(q);
    });
    order.forEach(function (src) {
      var rs = by[src], bx = rs.map(function (q) { return sxcBare(sxcNorm(q.raw.stem)); }), runs = [], i = 0;
      var bs = function (a, b) { return bx.slice(a, b).map(function (x) { return x.b; }); };
      while (i < rs.length) {
        var j = i + 1;
        while (j < rs.length && j - i < SXC_MAX && sxcOk(bs(i, j + 1), sxcShared(bs(i, j + 1)))) j++;
        if (j - i >= 2) runs.push({ rows: rs.slice(i, j), bx: bx.slice(i, j), k: sxcShared(bs(i, j)) });
        i = j;
      }
      /* One case printed twice in the sheet (split by other rows) is one case. */
      var byText = {};
      runs.forEach(function (g, n) {
        var key = g.bx[0].b.slice(0, g.k).replace(/\s+/g, ' ').trim().toLowerCase();
        var h = byText[key];
        if (h && h.k === g.k) { h.rows = h.rows.concat(g.rows); h.bx = h.bx.concat(g.bx); }
        else byText[h ? key + '\u0001' + n : key] = g;
      });
      Object.keys(byText).forEach(function (key) {
        var g = byText[key];
        if (g.rows.some(function (q) { return sxQC(q) || sxmKnown(q, false) || sxModifiedErgotamine(q); })) return;
        if (g.rows.every(function (q) { return sxgBank(q) && sxgBank(q) === sxgBank(g.rows[0]); })) return;
        /* Items under one lead-in that all share one answer list are a
           matching set: they go to the matching card, every item exposed. */
        var bankOf = function (q) { return q.open || !q.letters || q.letters.length < 2 || q.ty === 'True or False' || q.letters.indexOf(q.key) < 0 ? '' : q.letters.map(function (l) { return l + '=' + sxmNorm(q.raw.choices[l]).toLowerCase(); }).join('\u0001'); };
        var b0 = bankOf(g.rows[0]);
        if (b0 && g.rows.every(function (q) { return bankOf(q) === b0; })) { g.rows.forEach(function (q) { sxcIx.bank.add(q); }); return; }
        var ord = g.rows.map(function (q, n) { return n; }).sort(function (a, b) { return pos.get(g.rows[a]) - pos.get(g.rows[b]); });
        var rows = ord.map(function (n) { return g.rows[n]; }), bxs = ord.map(function (n) { return g.bx[n]; });
        var own = bxs.map(function (x) { return sxcBare(x.s.slice(sxcAt(x, g.k)).trim()); });
        var prompts = own.map(function (o, j) {
          /* Stems that repeat the earlier questions of the case keep only their own. */
          var cut = 0;
          for (var e = 0; e < j; e++) {
            var p = sxcPre(own[e].b, o.b), nl = o.b.lastIndexOf('\n', p);
            if (p >= own[e].b.length && /\s/.test(o.b.charAt(p) || ' ')) nl = p;
            if (nl > cut && /[A-Za-z]{2}/.test(o.b.slice(nl))) cut = nl;
          }
          var t = sxcPrompt(o.s.slice(sxcAt(o, cut)).trim());
          return t || o.s;
        });
        var distinct = new Set(prompts.map(function (p) { return sxBare(p).toLowerCase(); }));
        if (distinct.size < 2) return;
        var box = sxcText(bxs[0].s.slice(0, sxcAt(bxs[0], g.k)));
        if (!box) return;
        var grp = { rows: rows, text: box.text, label: box.label, prompts: prompts };
        rows.forEach(function (q, n) { sxcIx.m.set(q, { g: grp, n: n }); });
      });
    });
  }
  function sxcPrompt(p) {
    var was;
    do { was = p; p = p.replace(/^\s*(?:\/\s*)+/, '').replace(/^\s*(?:Q|No\.?\s*|#)?\d{1,3}\s*[.:)]\s+/i, '').trim(); } while (p !== was);
    return p.charAt(0).toUpperCase() + p.slice(1);
  }
  function sxcText(s) {
    var t = s.trim(), was;
    do {
      was = t;
      t = t.replace(/^\[\s*(?:shared\s+)?(?:case|cpc)\b[^\]]{0,40}\]\s*/i, '')
        .replace(/^\s*\[shared source context restored for standalone review\]\s*/i, '')
        .replace(/^(?:please\s+)?refer\s+to\s+the\s+following\s+case\s*[:.]?\s*/i, '')
        .replace(/^(?:shared\s+)?(?:case\s+)?(?:for\s+(?:(?:questions?|numbers?|nos?\.?|items?|q|#)\s*)?|(?:questions?|numbers?|nos?\.?|items?|q|#)\s*)#?\s*\d{1,3}\s*(?:-|–|—|to|and)\s*Q?\d{1,3}\s*(?:case)?\s*[:.,)\]]?\s*/i, '')
        .replace(/^#\s*\d{1,3}\s*(?:-|–|—|to)\s*\d{1,3}\s*[.:,]?\s*/i, '')
        .replace(/^case\s*\d{0,2}\s*[:.]\s*/i, '')
        .replace(/^Q\d{1,3}\s*[:.]\s*/i, '')
        .replace(/^(?:true\s*(?:or|\/)\s*false|t\s*\/\s*f)\b\s*(?:\((?:[^()]|\([^()]*\))*\))?\s*(?:[:.—–-]+\s*)?(?:write\s+a\s+if\b[^.:]*[.:]\s*)?/i, '')
        .replace(/^matching\s*(?:type)?\b\s*(?:\([^)]*\))?\s*[:.—–-]*\s*/i, '')
        .replace(/\s*\(\s*A\s*=\s*True\s*[;,]\s*B\s*=\s*False\s*\)\s*/i, ' ')
        .replace(/\s*(?:Q\d{1,3}\s*[:.]|statement\s*:)\s*$/i, '')
        .trim();
    } while (t !== was && t);
    /* Only directions in common ("TRUE OR FALSE: write A if ...") is no shared case. */
    if (sxBare(t).split(' ').filter(function (w) { return /[A-Za-z]{2}/.test(w); }).length < 4) return null;
    if (/^(?:shade|write|mark|encircle|choose)\b[^.]*\bA\b[^.]*\bB\b[^.]*\.?$/i.test(sxBare(t))) return null;
    var vignette = !/^match/i.test(t) && /\b(?:case|cpc|year[- ]old|y\/?o|patient|presents?|presented|brought|complains?|admitted|autopsy|consult|biopsy|history)\b/i.test(t);
    return { text: t.charAt(0).toUpperCase() + t.slice(1), label: vignette ? 'Case' : 'Shared stem' };
  }
  function sxcBankSet(q) {
    if (!sxcIx || sxcIx.d !== D || sxcIx.n !== D.length) sxcBuild();
    return sxcIx.bank.has(q);
  }
  /* Members of one matching set sit together in the round (in their printed
     order), so the matching card shows the whole set at once. SBR keeps sets
     inside their concept. */
  function sxgCluster(v) {
    var sets = {}, many = false;
    v.forEach(function (q) { var k = sxgBank(q); if (!k) return; if (S.tab === 'sbr' && q.cl) k += '\u0002' + q.cl.id; (sets[k] || (sets[k] = [])).push(q); if (sets[k].length > 1) many = true; });
    if (!many) return v;
    var keyOf = new Map(), out = [];
    Object.keys(sets).forEach(function (k) { if (sets[k].length > 1) sets[k].forEach(function (q) { keyOf.set(q, k); }); });
    var anchor = {};
    Object.keys(sets).forEach(function (k) {
      var m = sets[k]; if (m.length < 2) return;
      anchor[k] = m.filter(function (q) { return !(behind && behind[q.id]); })[0] || m[0];
      m.sort(function (a, b) { return a.o - b.o; });
    });
    v.forEach(function (q) {
      var k = keyOf.get(q);
      if (!k) { out.push(q); return; }
      if (anchor[k] === q) out.push.apply(out, sets[k]);
    });
    return out;
  }
  function sxcFor(q) {
    if (!q || !q.raw) return null;
    if (!sxcIx || sxcIx.d !== D || sxcIx.n !== D.length) sxcBuild();
    var hit = sxcIx.m.get(q);
    if (!hit) return null;
    var g = hit.g, inView = [];
    g.rows.forEach(function (v, n) { var at = view.indexOf(v); if (at >= 0) inView.push({ q: v, n: n, at: at }); });
    inView.sort(function (a, b) { return a.at - b.at; });
    return { label: g.label, text: g.text, prompt: g.prompts[hit.n], items: inView, total: g.rows.length, prompts: g.prompts };
  }
  function sxcHead(c, q) {
    var html = sxmBox(c.label, c.text, false);
    if (c.items.length < 2) return html;
    var me = 0;
    c.items.forEach(function (it, i) { if (it.q === q) me = i; });
    html += '<nav class="sxcList" aria-label="Questions on this ' + (c.label === 'Case' ? 'case' : 'stem') + '"><div class="sxcHd">' + (c.label === 'Case' ? 'Questions on this case' : 'Items under this stem') + ' · ' + (me + 1) + ' of ' + c.items.length + '</div><ol>' +
      c.items.map(function (it, i) {
        var x = S.ans[it.q.id], cur = it.q === q, mark = x ? (x.ok ? '✔' : '✘') : '•';
        var t = sxBare(c.prompts[it.n]); if (t.length > 90) t = t.slice(0, 88).replace(/\s+\S*$/, '') + '…';
        return '<li><button type="button" class="sxcItem' + (cur ? ' s-cur' : '') + (x ? (x.ok ? ' s-ok' : ' s-bad') : '') + '" data-sxc-go="' + it.at + '"' + (cur ? ' aria-current="true"' : '') + '><span class="sxcN">' + (it.at + 1) + '.</span><span class="sxcT">' + esc(t) + '</span><span class="sxcM" aria-label="' + (x ? (x.ok ? 'correct' : 'wrong') : 'not answered') + '">' + mark + '</span></button></li>';
      }).join('') + '</ol></nav>';
    return html;
  }
var sxIdentificationReveals = new WeakMap();
function sxIdentification(q) {
  if (!q || !q.raw || !q.open) return false;
  var t = String(q.raw.questionType || '').trim().toUpperCase();
  var f = String(q.raw.responseFormat || '').trim().toUpperCase();
  return (t === 'IDENTIFICATION' || f === 'IDENTIFICATION') &&
    (!t || t === 'IDENTIFICATION') && (!f || f === 'IDENTIFICATION');
}
function sxIdentificationKey(q) {
  if (!sxIdentification(q)) return '';
  var r = q.raw;
  function clean(s) {
    if (typeof s !== 'string') return '';
    var t = plain(s).trim();
    return /^(?:unknown|unverified|unavailable|ambiguous|pending|none|n\/?a|null|#ref!|[-–—?]+)$/i.test(t) ? '' : t;
  }
  if (/AMBIGUOUS|UNGRADABLE|UNKEYED|KEY[_ -](?:MISSING|UNVERIFIED|CONFLICT)|^(?:MISSING|UNVERIFIED|CONFLICT|PENDING)$/i.test(String(r.keyStatus || '')) || /AMBIGUOUS|UNGRADABLE|UNKEYED|KEY[_ -](?:MISSING|UNVERIFIED|CONFLICT)|^(?:MISSING|UNVERIFIED|CONFLICT|PENDING)$/i.test(String(r.verificationStatus || ''))) return '';
  var a = clean(r.correctAnswer), b = clean(r.correctAnswerText);
  if (/^[A-J]$/i.test(a) && b && a.toLowerCase() !== b.toLowerCase()) a = '';
  if (a && b && a.normalize('NFC').toLowerCase() !== b.normalize('NFC').toLowerCase()) return '';
  var key = b || a;
  return /^[A-J]$/i.test(key) ? '' : key;
}
function sxIDSet() {
  var set = sxIdentificationReveals.get(S.ans);
  if (!set) { set = new Set(); sxIdentificationReveals.set(S.ans, set); }
  return set;
}
function sxIDRevealed(q) { return sxIDSet().has(q.id); }
function sxIDForget(id) { sxIDSet().delete(id); }
function sxIDReveal() {
  var q = view[idx]; if (!q || S.ans[q.id] || !sxIdentificationKey(q)) return;
  sxIDSet().add(q.id); renderCard();
  var focus = $('#sxIdGradeCorrect'); if (focus) focus.focus({ preventScroll: true });
}
function sxIDGrade(ok) {
  var q = view[idx];
  if (!q || S.ans[q.id] || !sxIDRevealed(q) || !sxIdentificationKey(q)) return;
  var picked = ok ? sxIdentificationKey(q) : ''; // Existing exact-answer / shown-answer wire values.
  S.ans[q.id] = { p: picked, ok: ok, selfGrade: true };
  sxIDForget(q.id);
  record(q, ok); queueAttempt(q, picked, ok, shownAt); keepPlace(soft);
  var next = [].filter.call(document.querySelectorAll('#sxHub #sxNext'), function (b) { return b.offsetParent; })[0]; if (next && !next.disabled) next.focus({ preventScroll: true });
}

function comparisonPresentation(verified, q, context) {
  if(!verified || verified.approved!==true || !context || context.alreadyAuthorized!==true ||
     context.revisionVerified!==true || !q || q.open || q.ty==='True or False' ||
     !['QC','VR'].includes(verified.kind) || !verified.semanticsVerified || verified.memberId!==q.id ||
     !q.raw || typeof q.raw.stem!=='string' || !q.raw.choices ||
     !Array.isArray(q.letters) || q.letters.length<2 || q.letters.length>10 ||
     !q.letters.every(l=>typeof q.raw.choices[l]==='string' && q.raw.choices[l].trim()) ||
     !Array.isArray(verified.spans) || verified.spans.length<3 || verified.spans.length>6)return null;
  const stem=q.raw.stem, tags=new Set(), out={};let cursor=0;
  for(const s of verified.spans){
    if(!s||!['instructions','item1','item2','prompt','format','editorial'].includes(s.role)||tags.has(s.role) ||
        !Number.isInteger(s.start)||!Number.isInteger(s.end)||s.start<cursor||s.end<=s.start||s.end>stem.length||
        stem.slice(cursor,s.start).trim())return null;
    const value=stem.slice(s.start,s.end);
    if(!value.trim())return null;
    tags.add(s.role);out[s.role]=value;cursor=s.end;
  }
  if(stem.slice(cursor).trim()||(verified.printedInstructions===true ? !tags.has('instructions') : tags.has('instructions'))||!tags.has('item1')||!tags.has('item2'))return null;
  return out; // no key, options or exam semantics consumed by this renderer
}
function comparisonBoxes(parts, neutralFace) {
  const box=(label,value)=>'<section class="sxComparisonPart" aria-label="'+label+'"><h4>'+label+'</h4><div>'+neutralFace(value,false)+'</div></section>';
  const item=(n,value)=>{
    const prefix=new RegExp('^\\s*\\('+n+'\\)\\s*');
    const wording=value.replace(prefix,'').trimStart();
    return '<section class="sxComparisonPart" aria-label="Item '+n+'"><div>'+'<span class="sxComparisonNumber" aria-hidden="true">('+n+')</span> '+neutralFace(wording,false)+'</div></section>';
  };
  let first=parts.item1, second=parts.item2;
  if (/^\s*VR:\s*$/i.test(parts.format||'')) {
    // The verified VR spans may assign the single printed separator to either neighboring item.
    const trailing=/[^:]:\s*$/.test(first), leading=/^\s*:[^:]/.test(second);
    if (trailing&&!leading) first=first.replace(/:\s*$/, '');
    else if (leading&&!trailing) second=second.replace(/^\s*:\s*/, '');
  }
  return (parts.format?'<p class="sxNote">'+neutralFace(parts.format,false)+'</p>':'')+
    (parts.instructions?box('Instructions',parts.instructions):'')+
    (parts.editorial?'<p class="sxNote">'+neutralFace(parts.editorial,false)+'</p>':'')+'<div class="sxComparisonItems">'+item(1,first)+item(2,second)+'</div>';
}
  // Keys are exact runtime revision digests only; values are verified display offsets, not source data.
  var sxComparisonDigests = new Map([["2b7d1767c22ed106817d3c1fe6095a8814ffc339b438617faa72ae18cc8b608b",{"approved":true,"kind":"QC","semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":67},{"role":"item1","start":68,"end":80},{"role":"item2","start":81,"end":96}],"printedInstructions":false}],["24235d1d44ec0b7476239f68f69c2d7f6e74971772209f782ff0e64718b13c4b",{"approved":true,"kind":"VR","printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"editorial","start":0,"end":71},{"role":"format","start":71,"end":74},{"role":"item1","start":74,"end":77},{"role":"item2","start":77,"end":94}]}],["bf84d486e5dce5155cd2dfec0e84315d3190df5b4d5112c3cc1895fae4e24858",{"approved":true,"kind":"VR","printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"editorial","start":0,"end":71},{"role":"format","start":71,"end":74},{"role":"item1","start":74,"end":80},{"role":"item2","start":80,"end":114}]}],["5dda8fed4bd09a3a08ba75b059abe49d83d4972a89d5ecdc9722bf6758037d11",{"approved":true,"kind":"VR","printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":3},{"role":"item1","start":3,"end":9},{"role":"item2","start":9,"end":30}]}],["5d89af0e497f91909e12101a2471b6d5dfd677f71af9e8cc4d9628a6eb6403e6",{"approved":true,"kind":"VR","printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":3},{"role":"item1","start":3,"end":6},{"role":"item2","start":6,"end":27}]}],["f27e80f786a156b5b4c45042ef627d7ba65ce8c9eed974c88450070371c53060",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"prompt","start":0,"end":43},{"role":"item1","start":43,"end":57},{"role":"item2","start":57,"end":71}]}],["9980ee20332e3f89f3df8783e581fe9c926b04dd4bb6554010f9ff13a6ff92f8",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":54},{"role":"item1","start":54,"end":68},{"role":"item2","start":68,"end":85}]}],["234c75b0567acad1005a2111d5130ba6f892502af8fe57e927a635a65b111b95",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":35},{"role":"item1","start":35,"end":43},{"role":"item2","start":43,"end":50}]}],["ce6293132a91f54a8dd56c2a7fb04b5d0cb4dd344d246e7d5977fa3cd84d4e1e",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":54},{"role":"item1","start":54,"end":70},{"role":"item2","start":70,"end":87}]}],["060b3602b1e23ded850d0ee74a4b9e7e5dc46b13e93497e5a5424a9148c84e61",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":45},{"role":"item1","start":45,"end":59},{"role":"item2","start":59,"end":73}]}],["66bd16d7dfa7548895b81895d76fe3805f9b28ee6b4c3059955961111b919e56",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":52},{"role":"item1","start":52,"end":69},{"role":"item2","start":69,"end":84}]}],["ce449f2aa29d860b9123d766db002609f5da18296bcaa72792b5784ef930883b",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"prompt","start":0,"end":43},{"role":"item1","start":43,"end":61},{"role":"item2","start":61,"end":78}]}],["2c0c5b8a363edc2bde81badb0675fe4f27a7f9c2306b93231c18c27db6d8e3de",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":40},{"role":"item1","start":40,"end":54},{"role":"item2","start":54,"end":70}]}],["c658c431f6fe7b25d9bea9dc62262d3e2c25c695f90c10251397c983d5d687d1",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":50},{"role":"item1","start":50,"end":68},{"role":"item2","start":68,"end":82}]}],["5d48155de45e4071452c68a1a1701d3f98d7b93fb53897f98ee4cbb42367dbf6",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":60},{"role":"item1","start":60,"end":76},{"role":"item2","start":76,"end":90}]}],["0ae1fab3e33fcf57b38237a12b569d42d30d5a6670c7cd8dee10884fad719ecc",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":50},{"role":"item1","start":50,"end":59},{"role":"item2","start":59,"end":66}]}],["18bc84b404b4dbf35df7ae8575c90e6d53e548b255b36dd0f2ba811f88c0765a",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"prompt","start":0,"end":29},{"role":"item1","start":29,"end":47},{"role":"item2","start":47,"end":64}]}],["e2815ce669f4403367527983043e51da6b4f2d5428252a1d5a857a6ac4331cab",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":41},{"role":"item1","start":41,"end":56},{"role":"item2","start":56,"end":69}]}],["674ea2423c8118a3f6d0af353b3c180e1bbb7d711891c821bb07ccb62872ab5d",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":49},{"role":"item1","start":49,"end":62},{"role":"item2","start":62,"end":75}]}],["eb4573f06c91112dee67b735febcbcea5a01b9752cddaac3d39757e8d4202987",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"prompt","start":0,"end":31},{"role":"item1","start":31,"end":45},{"role":"item2","start":45,"end":58}]}],["958789a900f26ff39847a39682225026f51e6003a9799bf07439401f43516e89",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":58},{"role":"item1","start":58,"end":73},{"role":"item2","start":73,"end":85}]}],["b5ed0cd17402f0f024329032fd0e5597888b0de53d7ea13c4d545911e4db6b69",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":65},{"role":"item1","start":65,"end":79},{"role":"item2","start":79,"end":94}]}],["68882146b5b952aa3abe15195805a22642442dc46ffdef503aa27cb83c8ce21d",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":49},{"role":"item1","start":49,"end":65},{"role":"item2","start":65,"end":79}]}],["67545fdba81453285ff1328214a0d540f2232f44bee087262a48ca72fbbfb44a",{"kind":"QC","approved":true,"printedInstructions":false,"semanticsVerified":true,"spans":[{"role":"format","start":0,"end":24},{"role":"prompt","start":25,"end":50},{"role":"item1","start":50,"end":65},{"role":"item2","start":65,"end":79}]}]]);
  var sxComparisonCache = new WeakMap();
  function sxComparisonRevision(q,subject) {
    return JSON.stringify(['BMSOM-SAMPLEX-COMPARISON-v1',subject,q.id,q.raw.sourceId,q.raw.stem,q.letters.map(function(l){return [l,q.raw.choices[l]];}),q.key]);
  }
  function sxComparisonActive(q) {
    if(!sxComparisonDigests.size || !SUBJ || !q || q.open || q.ty==='True or False' || q.ty==='Identification' ||
       !q.raw || !q.raw.sourceId || !q.raw.choices || !Array.isArray(q.letters) ||
       !window.isSecureContext || !window.crypto || !window.crypto.subtle || typeof TextEncoder!=='function')return null;
    var shape=plain(q.raw.stem);
    if(!/^\s*(?:QUANTITATIVE COMPARISON\b|VARIATION RELATIONSHIP\b|VR\s*:|QC\s*:)/i.test(shape) &&
       !(SUBJ==='PHARMA' && /\(1\)\s+\S[\s\S]+\(2\)\s+\S/.test(shape)))return null;
    var rev=sxComparisonRevision(q,SUBJ), record=sxComparisonCache.get(q);
    if(record && record.rev===rev)return record.layout;
    record={rev:rev,layout:null};sxComparisonCache.set(q,record);
    window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(rev)).then(function(hash){
      if(sxComparisonCache.get(q)!==record)return;
      var hex=Array.prototype.map.call(new Uint8Array(hash),function(n){return ('0'+n.toString(16)).slice(-2);}).join('');
      var m=sxComparisonDigests.get(hex);
      if(!m)return;
      record.layout=comparisonPresentation(Object.assign({memberId:q.id},m),q,{alreadyAuthorized:true,revisionVerified:true});
      if(record.layout && view[idx]===q && sxComparisonRevision(q,SUBJ)===rev)renderCard();
    }).catch(function(){/* Use the unchanged question renderer on unsupported browsers. */});
    return null;
  }
  // Only share plain, identical explanations. Keep formatting, citations, and figures.
  function sxPlainRatioKey(value) {
    /* Buzzword styling (**<u>term</u>**) does not change what an explanation
       says, so two choices whose notes differ only by it still share one. */
    if (typeof value === 'string') value = value.replace(/\*\*<u>|<\/u>\*\*/g, '');
    if (typeof value !== 'string' ||
        /(?:educational\s+objective|https?:\/\/|\]\(|[<>|*_`]|^\s*[-+•#]\s)/im.test(value.replace(/<br\s*\/?>/gi, ''))) return '';
    return value.normalize('NFC').replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim();
  }
  function sxWithoutRepeatedMainChoiceBodies(main, choices, letters, originalChoices) {
    if (typeof main !== 'string' || !choices) return main;
    letters = letters || [];
    var exact = {}, originals = {};
    letters.forEach(function(l) { exact[l] = sxPlainRatioKey(choices[l]); originals[l] = sxPlainRatioKey(originalChoices && originalChoices[l]); });
    var parts = main.split(/((?:\r?\n[ \t]*\r?\n|<br\s*\/?>[ \t]*<br\s*\/?>)+)/gi), removed = false;
    for (var p = 0; p < parts.length; p += 2) {
      var block = parts[p], marks = [], m;
      var re = /(^|\r?\n|<br\s*\/?>)[ \t]*(?:\(Choice[ \t]+([A-J])\)\s+|(?:Choice[ \t]+)?([A-J])[.):][ \t]+)/gi;
      while ((m = re.exec(block))) marks.push({start:m.index,body:re.lastIndex,label:(m[2]||m[3]).toUpperCase()});
      if (!marks.length) {
        var whole = sxPlainRatioKey(block);
        if (whole && letters.some(function(l) { return exact[l] === whole || originals[l] === whole; })) { parts[p] = ''; removed = true; }
        continue;
      }
      var keep = block.slice(0, marks[0].start);
      marks.forEach(function(cur, index) {
        var end = index + 1 < marks.length ? marks[index + 1].start : block.length;
        var body = sxPlainRatioKey(block.slice(cur.body, end));
        if (body && letters.indexOf(cur.label) >= 0 && body === exact[cur.label]) removed = true;
        else keep += block.slice(cur.start, end);
      });
      parts[p] = keep;
    }
    // Every removed block leaves its own surrounding separator, not someone else's.
    if (!removed) return main;
    var retained = [];
    for (var a = 0; a < parts.length; a += 2) {
      if (!parts[a].trim()) continue;
      if (retained.length) retained.push(parts[a-1] || '\n\n');
      retained.push(parts[a]);
    }
    return retained.join('');
  }
  function sxChoiceRatioPlan(r, letters, cut, key) {
    var texts = Object.create(null), labels = Object.create(null), comparable = Object.create(null), groups = new Map();
    letters.forEach(function(l) {
      var original = r.choiceRationales && r.choiceRationales[l];
      var body = withoutRepeatedChoiceHeading(original,l,r.choices[l]);
      if (body === original) body = withoutComparisonChoiceHeading(original,l,r.choices[l],r);
      var marked = typeof body === 'string' && /^\s*\(Choice ([A-J])\)[ \t]+/i.exec(body);
      if (marked && marked[1].toUpperCase() === l && /\S/.test(body.slice(marked[0].length))) body = body.slice(marked[0].length);
      texts[l] = comparable[l] = body;
      var key = sxPlainRatioKey(body);
      if (!key) return;
      var group = groups.get(key) || [];
      group.push(l); groups.set(key,group);
    });
    var cuts = Object.create(null);
    letters.forEach(function(l) { cuts[l] = cut && cut[l] ? [cut[l]] : []; });
    groups.forEach(function(ls) {
      if (ls.length < 2) return;
      // Only identical normalized bodies are shared. Preserve every distinct figure.
      // Prefer the keyed option as the shared explanation's anchor if present.
      var head = ls.indexOf(key) >= 0 ? key : ls[0], seen = new Set(), allCuts = [];
      // A plural source label is redundant only when it names this exact group.
      var tagged = /^\s*\(Choices ([A-J](?:[ \t]*(?:,[ \t]*(?:and[ \t]+)?|and[ \t]+|&[ \t]*)[A-J])*)\)[ \t]+/i.exec(texts[head]);
      if (tagged) {
        var named = tagged[1].replace(/,[ \t]*and[ \t]+/gi, ',').split(/[ \t]*(?:,|and|&)[ \t]*/i).map(function(l){return l.toUpperCase();});
        var body = texts[head].slice(tagged[0].length);
        if (new Set(named).size !== ls.length || named.length !== ls.length || !ls.every(function(l){return named.indexOf(l)>=0;}) || !/\S/.test(body)) return;
        texts[head] = body;
      }
      labels[head] = ls;
      ls.forEach(function(l) {
        (cuts[l] || []).forEach(function(id) { if (!seen.has(id)) { seen.add(id); allCuts.push(id); } });
        if (l !== head) { texts[l] = ''; cuts[l] = []; }
      });
      cuts[head] = allCuts;
    });
    return {texts:texts, labels:labels, cuts:cuts, main:sxWithoutRepeatedMainChoiceBodies(r.rationale,comparable,letters,r.choiceRationales)};
  }
  function sxOrdinaryDisplayedMain(plan,q,r) {
    if (!plan || q.open || q.vrLike || q.ty !== 'Multiple Choice' || !Array.isArray(q.letters) ||
        (r.rationaleImages || []).some(Boolean) || q.letters.some(function(l){return (plan.cuts[l]||[]).length>0;}) ||
        typeof plan.main !== 'string' || /[=÷×≈≤≥±]|\\(?:[\[\]()]|begin\b|frac\b)/.test(plan.main)) return plan && plan.main;
    var displayed = Object.create(null);
    q.letters.forEach(function(l){
      if (!plan.labels[l] && typeof plan.texts[l] === 'string') {
        var shown = sxNoChoiceLead(plan.texts[l],r.choices[l]);
        if (shown !== plan.texts[l]) displayed[l] = shown;
      }
    });
    return sxWithoutRepeatedMainChoiceBodies(plan.main,displayed,q.letters,null);
  }
  /* Choice order. Plain multiple-choice questions show their choices in a new
     order each round, unless a choice points at other choices or at order
     ("both A and B", "all of the above") or a note names choices by letter
     in a way that can't be moved with them. Answers are always stored under
     the original letters; only the letters shown change. */
  var SX_ORDER_RE = /\b(?:all|none|both|neither|either)\b|\b(?:above|below|of these|preceding|following)\b|\b[A-J]\s*(?:,|&|\+|and|or)\s*[A-J]\b|^\s*\(?[A-J1-9]\)?\s*$|^\s*(?:I|II|III|IV|V)\b|\b(?:1|2|3|4|I|II|III|IV)\s*(?:,|&|and)\s*(?:2|3|4|II|III|IV)\b|\bonly\b/i;
  var SX_LET_SAFE = /\b(?:Choices?|Options?|Letters?)\s+[A-J](?:\s*(?:,|&|and|or)\s*[A-J])*\b|\((?:Choice\s+)?[A-J]\)|(?:^|\n|<br\s*\/?>)[ \t]*\(?[A-J][.):](?=\s)/gi;
  function sxLooseLetters(t) {
    t = String(t || '').replace(SX_LET_SAFE, ' ');
    var re = /(^|[^A-Za-z0-9])([A-J])(?![A-Za-z0-9])/g, m;
    while ((m = re.exec(t))) {
      var before = t.slice(Math.max(0, m.index - 14), m.index + m[1].length).toLowerCase(), after = t.slice(re.lastIndex, re.lastIndex + 12);
      if (m[2] === 'A' && /^ [a-z]/.test(after)) continue;
      if (/^[-–]/.test(after) || /^\.? ?(?:coli|cells?\b|lymph)/i.test(after) || /^ cells?\b/i.test(after)) continue;
      if (/(?:vitamin|hepatitis|type|group|class|factor|protein|phase|stage|grade|schedule|zone|band|apo|ig|complex|site|chain|subunit|ring|influenza|panel|toxin|coenzyme|cluster|category|plan|hba1|hb|wave|point|level|tier|step|part|section|set|form|version|lead)\s*$/.test(before)) continue;
      return true;
    }
    return false;
  }
  function sxChoiceOrder(q, r) {
    var ls = q.letters || [];
    if (ls.length < 3 || q.open) return null;
    if (ls.some(function(l) { return SX_ORDER_RE.test(plain(r.choices[l] || '')); })) return null;
    if (ls.every(function(l) { return /^[\s\d.,%<>=+\-–\/]+(?:\s*[a-zµμ%\/]+)?$/i.test(plain(r.choices[l] || '')); })) return null;
    if (/(?:^|\s)\(?[A-J][.)]\s/.test(String(r.stem || '')) || sxLooseLetters(r.stem)) return null;
    var notes = [r.rationale].concat(ls.map(function(l) { return r.choiceRationales && r.choiceRationales[l]; }));
    if (notes.some(sxLooseLetters)) return null;
    /* Dec 30: a new order every round, including concept rounds. Tries before
       this round = all tries, less the one on show if it is answered. */
    var hx = S.h && S.h[q.id], tries = 0;
    try { tries = Math.max(0, ((hx && hx.n) || 0) - (visibleRecorded(q) ? 1 : 0)); } catch (e) {}
    var seed = String(q.id) + '|' + ((S.rounds && S.rounds.length) || 0) + '|' + tries, h = 0;
    for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
    var out = ls.slice(), rnd = function() { h = (h * 1103515245 + 12345) | 0; return ((h >>> 0) % 100000) / 100000; };
    for (var j = out.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)), t = out[j]; out[j] = out[k]; out[k] = t; }
    return out;
  }
  function sxRemapLetters(t, map) {
    if (typeof t !== 'string' || !map) return t;
    var f = function(l) { return map[l.toUpperCase()] ? '\u0000' + map[l.toUpperCase()] : l; };
    return t.replace(SX_LET_SAFE, function(all) { return all.replace(/([^A-Za-z]|^)([A-J])(?![A-Za-z])/g, function(x, a, l) { return a + f(l); }); }).replace(/\u0000/g, '');
  }
  var sxShown = { id: '', toOrig: null };
  /* When an explanation's "X. Correct." line backs a different choice than the
     key, say so instead of hiding it. Returns that choice's original letter. */
  function sxKeyConflict(r, letters, key) {
    var main = String(r.rationale || ''), re = /(?:^|\n|<br\s*\/?>)[ \t]*\(?[A-J][.):][ \t]+correct\b[.:,;\s-]*([^\n]+)/gi, m, hit = '';
    var notes = {}; letters.forEach(function(l) { notes[l] = sxPlainRatioKey(r.choiceRationales && r.choiceRationales[l]); });
    while ((m = re.exec(main))) {
      var body = sxPlainRatioKey(m[1]);
      letters.forEach(function(l) { if (!hit && body && notes[l] && notes[l] === body && l !== key) hit = l; });
    }
    return hit;
  }
  /* Dec 29: the Year 2 ergotamine item (YL2DOC-PHARMA-B2029-C-E8AEE2B04B) used to
     be drawn by its own card that left the concept view and never saved an
     answer. It now renders like every other question, as printed, with its key. */
  function sxModifiedErgotamine() { return false; }
  // Display-only prior-item boxes for individually verified source rows. A
  // matching prefix alone isn't evidence that an annotation is a prior premise.
  var sxPriorContextRows = new Set([
    'SF26-P0215-N9-7fd46f','SF26-P0246-N56-7a93ff',
    'SF26-P1621-PAGE-Q90-ANAPHYLAXIS-MOA','SF26-P0283-N9-e050a2',
    'SF26-P0246-N59-82c418','SF26-P1601-N19-4c8934',
    'SF26-P0959-N33-b86a10','SF26-P0529-N3-196dbf',
    'SCSS-HISTNSAID-P2080-C-Q02B-REVIEWONLY',
    'SCSS-SETB-3SHIFT-RATIONALE-P939-Q14-SOURCEONLY'
  ]);
  function sxPriorWords(value) {
    return plain(value).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  }
  function sxPriorParts(q,subject) {
    if(subject!=='PHARMA'||!q||!q.raw||!sxPriorContextRows.has(q.id))return null;
    var r=q.raw, type=String(r.questionType||'').toUpperCase();
    if(!/^(?:MCQ|MULTIPLE_CHOICE|IDENTIFICATION)$/.test(type))return null;
    if(/REVIEW|QUARANTINED|HOLD/i.test(String(r.questionStatus||r.status||'')))return null;
    var raw=String(r.stem||'');
    if((raw.match(/\bAnswer[ \t]*:/gi)||[]).length!==1)return null;
    var match=/^Refer to the previous item:[ \t]*([\s\S]+?)[ \t]*\(Answer:[ \t]*([^()\r\n<>]{1,140})\)(?:(?:[ \t]*(?:\r\n|\r|\n|<br[ \t]*\/?\s*>))+|[ \t]+\/[ \t]+)([\s\S]+)$/i.exec(raw);
    if(!match)return null;
    var earlier=match[1].trim(), premise=match[2].trim(), followup=match[3].trim();
    if(!earlier||!premise||!followup||/^Refer to the previous item:/i.test(followup))return null;
    // No ordinal can leak a current letter, and a direct textual echo of the
    // current answer is not included in the pre-answer card or hidden markup.
    var current=type==='IDENTIFICATION'?String(r.correctAnswerText||r.correctAnswer||''):String(r.choices&&r.choices[q.key]||'');
    var p=sxPriorWords(premise), c=sxPriorWords(current || '');
    var suspicious=/^[A-J](?:[.)]|[ \t]|$)/i.test(premise)||!p||
      (c&&(' '+p+' ').indexOf(' '+c+' ')>=0);
    return {earlier:earlier,premise:premise,followup:followup,withhold:!!suspicious};
  }
  function sxPriorHeader(parts,answered) {
    var prior=parts.earlier;
    if(answered||!parts.withhold)prior+='\nGiven from the previous item: '+parts.premise;
    return sxmBox('Previous item context',prior,false);
  }
  function renderCard() {
    texWatch($('#sxHub'));
    try { uRelSet(view && view[idx]); } catch (e) { UREL = null; }
    if (S.tab === 'stats') { $('#sxCard').innerHTML = renderStats(); return; }
    if (S.tab === 'trend') { $('#sxCard').innerHTML = renderExamTrends(); return; }
    var el = $('#sxCard');
    if (!view.length) {
      if (S.tab === 'sbr') { el.innerHTML = '<div class="sxEmpty">' + (!sbReady() ? (mounted && mounted.quotaPartial && !warmCopy(SUBJ, D.length) ? 'The download was interrupted. Try again above to open SBR, or use By batch for the available questions.' : loading && !warmCopy(SUBJ, D.length) ? 'SBR opens when the rest of the questions arrive.' : 'Grouping the questions into concepts… SBR opens in a moment.') : SB.none ? 'The concept groups for this subject are still being written. Pharmacology lessons come first.' : 'No question matches these filters. Tap “All” in a row to widen them.') + '</div>'; return; }
      el.innerHTML = '<div class="sxEmpty">' + (S.tab !== 'rep' ? 'No questions match these filters. Tap “All” in a row to widen them.'
        : !rxReady() ? (mounted && mounted.quotaPartial && !warmCopy(SUBJ, D.length) ? 'The download was interrupted. Try again above to open repeats, or use By batch for the available questions.' : loading && !warmCopy(SUBJ, D.length) ? 'The repeats show when the rest of the questions arrive.' : 'Finding the questions asked in more than one batch…')
        : 'No question in this view was asked in two different batches. Tap “All” in a row to widen the filters.') + '</div>';
      return;
    }
    /* While the bank is still arriving, wait for the question you were on instead of showing (and saving) another one. */
    var want0 = !(asking && askForced) && ((liveResume && liveResume.id) || S.pos[posKey()]);
    var genWait = S.tab === 'sbr' && S.gen !== false && !(SB && SB.subj === SUBJ && SB.genDone);
    if ((loading || genWait) && want0 && !view.some(function (x) { return x.id === want0; })) { el.innerHTML = '<div class="sxEmpty">Opening the question you were on…</div>'; return; }
    if (asking && !askForced) {
      var at0 = nextOpen(); if (at0 >= 0) { idx = at0; asking = false; shownAt = Date.now(); }
    }
    if (asking) { renderAsk(el); return; }
    var q = view[idx], r = q.raw, x = S.ans[q.id], h = S.hint[q.id] || 0;
    S.pos[posKey()] = q.id;
    try{el.setAttribute('data-lid',String((r&&r.lessonId)||''));el.setAttribute('data-subj',String((r&&r.subject)||''));el.setAttribute('data-tp',String(q.tp||''));el.setAttribute('data-qid',String(q.id||''));}catch(e){}
    var mg=sxmActive();if(mg&&mg.rows){sxmRender(el,mg);return;}
    var gg=sxgActive();if(gg){sxgRender(el,gg);return;}
    var pg=sxprActive();if(pg){idx=pg.a;S.pos[posKey()]=view[idx].id;sxprRender(el,pg);return;}
    var qcs=sxQC(q), caseBox=qcs?null:sxCaseContext(q), comparison=caseBox||qcs?null:sxComparisonActive(q);
    var priorBox=caseBox||comparison||qcs||sxmKnown(q,true)?null:sxPriorParts(q,SUBJ);
    var cx=caseBox||comparison||qcs||priorBox||sxmKnown(q,true)?null:sxcFor(q);
    var idOpen=sxIdentification(q), idKey=idOpen?sxIdentificationKey(q):'', idRevealed=idOpen&&!x&&idKey&&sxIDRevealed(q);
    var tf = isGenuineTF(q), simpleTF = sxSimpleNativeTF(q), tfl = qcs ? null : sxTFLook(q), mainRatio = r.rationale, worked = sxWorkedFor(q, x);
    if (tf && x) {
      if (tfRationalePlaceholder(mainRatio)) mainRatio = '';
      if (!tfRationaleKey(mainRatio) && plain(r.choices[q.key]).trim().toLowerCase().replace(/[.]$/, '') === 'false') {
        var sourceFalse = r.choiceRationales && r.choiceRationales[q.key];
        if (!tfRationalePlaceholder(sourceFalse)) mainRatio = sourceFalse;
      }
    }
    var ratioPlan = x && !q.open && !worked && !tf ? sxChoiceRatioPlan(r,qcs ? sxDisplayedChoiceLetters(q,x) : q.letters,qcs ? null : q.cut,q.key) : null;
    if (ratioPlan && !qcs && !tfl) ratioPlan.main=sxOrdinaryDisplayedMain(ratioPlan,q,r);
    var ord = !q.open && !qcs && !tf && !tfl && !simpleTF && !idOpen && !worked ? sxChoiceOrder(q, r) : null, show = null;
    if (ord) { show = {}; var back = {}; ord.forEach(function(l, i) { var d = String.fromCharCode(65 + i); show[l] = d; back[d] = l; }); sxShown = { id: q.id, toOrig: back }; }
    else sxShown = { id: q.id, toOrig: null };
    var L = function(l) { return show && show[l] ? show[l] : l; }, RM = function(t) { return show ? sxRemapLetters(t, show) : t; };
    var out = q.open ? '' : eliminated(q);
    var html = (S.tab === 'sbr' ? sbBar(q) + vmRow(q) : '') + '<div class="sxTags">' + sxYearTags(q, SUBJ) + sxEmpTag(q, SUBJ) + (TYN > 1 ? '<span class="sxTag s-ty">' + esc(qcs ? (qcs.kind === 'vr' ? 'Variation Relationship' : 'Quantitative Comparison') : q.ty) + '</span>' : '') + '<span class="sxTag">' + esc(q.tp) + '</span>' +
      (r.subtopic && r.subtopic !== q.tp ? '<span class="sxTag">' + esc(r.subtopic) + '</span>' : '') +
      (q.ex && q.as && q.as !== q.tp ? '<span class="sxTag" title="' + esc(q.exRaw || q.ex) + '">' + esc(q.as) + '</span>' : '') +
      (!q.gen && q.sf && q.sf !== 'Source not recorded' && q.sf.toLowerCase() !== String(q.ex || '').toLowerCase() ? '<span class="sxTag s-sf" title="Source file: ' + esc(String(q.raw.sourceTitle || q.sf)) + '">\uD83D\uDCC4 ' + esc(q.sf.length > 38 ? q.sf.slice(0, 36) + '…' : q.sf) + '</span>' : '') +
      (q.hy ? '<span class="sxTag s-hy">★ High-yield</span>' : '') +
      '<span class="sxTagAct"><button class="sxStar ' + (S.star[q.id] ? 's-on' : '') + '" id="sxStarBtn" aria-pressed="' + !!S.star[q.id] + '">' + (S.star[q.id] ? '★ Starred' : '☆ Star') + '</button>' +
      '<button class="sxFlag ' + (flagOn(q.id) ? 's-on' : '') + '" id="sxFlagBtn" aria-pressed="' + flagOn(q.id) + '" title="COTE: mark this question for fixing">' + (flagOn(q.id) ? '⚑ COTE ✓' : '⚑ COTE') + '</button></span></div>' +
      (flagEdit === q.id && flagOn(q.id) ? '<div class="sxFlagBox"><label for="sxFlagNote">COTE. What looks wrong? (optional)</label>' +
        '<textarea id="sxFlagNote" maxlength="300" placeholder="Wrong key, typo, missing text, rationale…">' + esc(S.fl[q.id].n || '') + '</textarea>' +
        '<div class="sxFlagAct"><button class="sxBtn" id="sxFlagSave">Save</button><button class="sxBtn" id="sxFlagDel">Remove flag</button></div></div>'
       : flagOn(q.id) ? '<p class="sxFlagShow">⚑ COTE' + (S.fl[q.id].n ? ': ' + esc(S.fl[q.id].n) : '') + '</p>' : '') +
      (qcs ? qcHead(q, qcs, x) : comparison ? comparisonBoxes(comparison,questionFace)+'<div class="sxQ"><span class="sxN">'+(idx+1)+'.</span>'+(comparison.prompt?questionFace(comparison.prompt,x):'<span class="sxSrOnly">Compare the displayed items.</span>')+'</div>' : caseBox ? sxCaseHeader(caseBox)+'<div class="sxQ"><span class="sxN">' + (idx + 1) + '.</span>' + questionFace(caseBox.prompt,x) + '</div>' : priorBox ? sxPriorHeader(priorBox,!!x)+'<div class="sxQ"><span class="sxN">'+(idx+1)+'.</span>'+questionFace(priorBox.followup,x)+'</div>' : cx ? sxcHead(cx,q)+'<div class="sxQ"><span class="sxN">'+(idx+1)+'.</span>'+questionFace(untangleOptions(sxTFClean(sxSimpleTFStem(printedMatchingStem(cx.prompt),simpleTF),!!tfl),r.choices,q.letters),x)+'</div>' : (function(){var m=sxmKnown(q,true), text=m?sxmCase(r.stem,m.directions,m.caseFoldDirections):r.stem, show=m&&text!==String(r.stem||"");var lp=show?null:sxLeadParts(r.stem);return (show?sxmBox("Instructions",m.directions,x)+sxmBox("Shared case",m.sharedCaseText,x):lp?sxLeadBox(lp,x):"")+'<div class="sxQ"><span class="sxN">' + (idx + 1) + '.</span>' + questionFace(show?text:untangleOptions(sxTFClean(sxSimpleTFStem(printedMatchingStem(lp?lp.ask:r.stem),simpleTF),!!tfl),r.choices,q.letters), x) + '</div>';})()) +
      (q.fig.length ? '<div class="sxFig">' + (x && r.prAnno ? [r.prAnno] : q.fig).map(function (f) { return img(f, x && r.prAnno ? 'Labeled answer picture' : 'Question figure'); }).join('') + '</div>' : ''); /* Dec 30: Patho Pracs answer pictures (raw.prAnno) */
    if (q.open) {
      if (!x && idOpen) {
        if (!idKey) html += '<p class="sxNote" role="status">Answer under review</p>';
        else if (!idRevealed) html += '<button type="button" class="sxNb" id="sxIdReveal">Show answer</button>';
        else html += '<div class="sxIdRow"><div class="sxAns" aria-live="polite">Answer: '+esc(idKey)+'</div><button type="button" class="sxNb" id="sxIdGradeCorrect">Correct</button><button type="button" class="sxBtn" id="sxIdGradeWrong">Wrong</button></div>';
      } else if (!x) html += '<div class="sxIdRow"><input class="sxIdIn" id="sxIdIn" placeholder="Type your answer" autocomplete="off"><button class="sxNb" id="sxIdGo">Check</button><button class="sxBtn" id="sxIdShow">Show answer</button></div>';
    } else if (qcs) {
      html += qcBody(q, qcs, x, ratioPlan);
    } else {
      /* Each choice carries its own rationale directly underneath once answered. */
      var tfCuts = [];
      if (x && tfl) {
        var kw = r.choiceRationales && r.choiceRationales[q.key], other = q.letters.filter(function (l) { return l !== q.key; })[0], ow = r.choiceRationales && r.choiceRationales[other];
        mainRatio = [mainRatio, kw, ow].map(sxTFWhy).filter(function (v) { return plain(v).length > 8; })[0] || '';
      }
      html += '<div class="sxOpts' + (tfl ? ' s-tf' + (x ? ' s-done' : '') : '') + '">' + (ord || q.letters).map(function (l) {
        var cl = '', bl = '';
        if (x) { cl = l === q.key ? 's-ok' : (l === x.p ? 's-bad' : 's-dim'); bl = l === q.key ? 's-key' : (l === x.p ? 's-pick' : ''); }
        else if (h >= 2 && l === out) cl = 's-out';
        var why = '';
        if (x && tfl) { (q.cut[l] ? [q.cut[l]] : []).forEach(function (c) { tfCuts.push(c); }); }
        else if (x) {
          var rt = ratioPlan ? ratioPlan.texts[l] : !worked && r.choiceRationales && r.choiceRationales[l], tied = ratioPlan && ratioPlan.labels[l];
          if (tf && (tfRationalePlaceholder(rt) || tfCoveredByMain(rt, mainRatio))) rt = '';
          if (!ratioPlan && q.ty !== 'True or False') {
            var clean = withoutRepeatedChoiceHeading(rt, l, r.choices[l]);
            rt = clean !== rt ? clean : withoutComparisonChoiceHeading(rt, l, r.choices[l], r);
          }
          if (!tied && q.ty !== 'True or False') rt = sxNoChoiceLead(rt, r.choices[l]);
          var cutList = ratioPlan ? ratioPlan.cuts[l] || [] : (q.cut[l] ? [q.cut[l]] : []);
          if (q.vrLike && plain(ratioPlan ? ratioPlan.main : mainRatio)) { rt = ''; cutList = []; }
          if (plain(rt) || cutList.length) {
            if (show) rt = RM(rt);
            why = '<div class="sxWhy rBlocks">' + (tied ? '<div class="s-h"><strong>Choices '+esc(tied.map(L).sort().join(', '))+'</strong></div>' : '') + (tf && plain(rt) ? '<div class="s-h"><strong>Additional explanation' + (simpleTF ? '' : ': ' + rich(r.choices[l])) + '</strong></div>' : '') + rationaleRich(rt || '') +
              cutList.map(function (c) { return '<div class="sxCut">' + img(c, 'Reference for choice' + (tied ? 's ' + tied.join(', ') : ' ' + l)) + '</div>'; }).join('') + '</div>';
          }
        }
        return '<div class="sxBlock ' + bl + '">' +
          '<button class="sxOpt ' + cl + '" data-l="' + l + '" ' + (x ? 'disabled' : '') + '><span class="s-L">' + L(l) + '</span><span>' + (tfl ? tfl[l] : questionFace(r.choices[l], x)) + '</span></button>' +
          why + '</div>';
      }).join('') + '</div>';
    }
    html += '<div class="sxHints">';
    if (!x && !idOpen && h < 2) html += '<button class="sxBtn" id="sxHintBtn">💡 Hint ' + (h + 1) + '</button>';
    html += padHtml(view[idx], 'btn');
    if (h >= 1 && (!idOpen || x)) {
      var where = [lessonName(r), r.lecturer ? 'Lecturer: ' + r.lecturer : ''].filter(Boolean).join(' · ');
      html += '<div class="sxHint"><b>Hint 1 · Where to look:</b> ' + esc(where || 'This lesson’s trans') + '</div>';
    }
    if (h >= 2 && (!idOpen || x)) {
      if (q.open) {
        var a0 = accepted(q)[0] || '';
        html += '<div class="sxHint"><b>Hint 2 · Clue:</b> starts with “' + esc(a0.slice(0, Math.max(1, Math.ceil(a0.length / 4)))) + '…” (' + a0.split(/\s+/).length + ' word' + (a0.split(/\s+/).length > 1 ? 's' : '') + ')</div>';
      } else if (out) {
        html += '<div class="sxHint"><b>Hint 2 · Eliminate ' + (qcs ? esc((qcButtonsList(q, qcs, x).filter(function (b) { return b.letter === out; })[0] || {}).shown ? QC_SHOW[qcButtonsList(q, qcs, x).filter(function (b) { return b.letter === out; })[0].shown] : out) : L(out)) + ':</b> ' + rich(plain(r.choiceRationales && r.choiceRationales[out]) ? RM(r.choiceRationales[out]) : 'this choice does not fit the stem.') + '</div>';
      } else html += '<div class="sxHint"><b>Hint 2 · Clue:</b> check what the question is asking you to decide.</div>';
    }
    html += '</div>';
    html += padHtml(view[idx], 'pad');
    if (x) {
      var selfGraded = idOpen && x.selfGrade === true;
      var showFeedbackBox = !selfGraded && !qcs && q.open;
      if (selfGraded) {
        html += '<span class="sxSrOnly">Self-graded ' + (x.ok ? 'correct' : 'wrong') + '.</span>';
      } else if (showFeedbackBox) {
        html += '<div class="sxFb ' + (x.ok ? 's-ok' : 's-bad') + '"><div class="sxVd">' + (x.ok ? '✔ Correct' : '✘ Not quite.') + '</div>';
      } else if (!qcs) {
        html += '<span class="sxSrOnly">' + (x.ok ? 'Correct. ' : 'Incorrect. You picked ' + esc(L(x.p)) + '. ') + 'Correct answer: ' + esc(L(q.key)) + '. ' +
          esc(plain(r.choices[q.key] || r.correctAnswerText || '')) + '</span>';
      }
      if (q.open) {
        if (selfGraded) {
          html += '<div class="sxXp"><div class="sxAns">Answer: '+esc(idKey)+'</div><p class="sxNote">Self-graded</p></div>';
          var idFigures=(r.rationaleImages||[]).filter(Boolean);
          var idRef=sxRefPair(q);
          if(plain(r.rationale)||idFigures.length||idRef) html+='<div class="sxXp rBlocks">'+rationaleRich(r.rationale||'')+idFigures.map(function(f){return img(f,'Rationale figure');}).join('')+idRef+'</div>';
        } else {
          html += '<div class="sxAns">Answer: ' + rich(r.correctAnswer || r.correctAnswerText) + '</div>' +
            (x.p ? '<div class="sxRat"><span class="s-h">You wrote:</span>' + esc(x.p) + '</div>' : '') +
            (!x.ok ? '<div style="margin-top:8px"><button class="sxBtn" id="sxCountOk">I was right — count it</button></div>' : '');
          if (plain(r.rationale)) html += '<div class="sxXp rBlocks">' + rationaleRich(r.rationale) + '</div>';
        }
      }
      if (showFeedbackBox) html += '</div>';
      var kc = !q.open && !qcs && !tf && !tfl ? sxKeyConflict(r, q.letters, q.key) : '';
      if (kc) html += '<p class="sxNote" role="note">The answer key says ' + esc(L(q.key)) + ', but this item’s explanation backs ' + esc(L(kc)) + ', ' + esc(plain(r.choices[kc] || '')) + '.</p>';
      var rImgs = (r.rationaleImages || []).filter(Boolean);
      var ratioDisplay = RM(ratioPlan ? ratioPlan.main : mainRatio);
      var diag = !q.open && (worked || plain(mainRatio) || (tf && rImgs.length)) ? teachingDiagram(q) : '';
      var showRImgs = rImgs.length && (tf || tfl || plain(mainRatio).length > 40);
      var refPair = !q.open ? sxRefPair(q) : '';
      var tfFig = tfl && typeof tfCuts !== 'undefined' && tfCuts.length ? '<div class="sxFig">' + tfCuts.map(function (c) { return img(c, 'Reference from the trans'); }).join('') + '</div>' : '';
      if (qcs && qcs.kind === 'vr' && vrPend) {
        /* one smooth panel: answer, then a single rationale (the choice note
           and the explanation, the second left out when it says the same) */
        var vw = plain(vrPend.why), vm = plain(ratioDisplay);
        html += '<section class="sxXp sxVrA rBlocks ' + (x.ok ? 's-ok' : 's-bad') + '" aria-label="Answer and rationale"><p class="sxVrAns">Answer: ' + vrPend.ans + '</p>' +
          /* one rationale only: the full explanation when there is one,
             otherwise the answer's own note */
          (vm ? '<div class="sxVrT">' + sxOptInEquationLines(ratioDisplay, q, x, function (value) { return sxWorkedRationale(value, worked); }) + '</div>'
            : vw ? '<div class="sxVrT">' + rationaleRich(vrPend.why) + '</div>' : '') +
          (showRImgs ? '<div class="sxFig">' + rImgs.map(function (f) { return img(f, 'Rationale figure'); }).join('') + '</div>' : '') + diag + refPair + '</section>';
        vrPend = null;
      } else if (!q.open && (worked || plain(ratioDisplay) || showRImgs || diag || tfFig || refPair)) {
        var ratioLabel = worked ? 'Worked solution' : tf || tfl ? 'Explanation' : 'Full rationale';
        html += '<section class="sxXp rBlocks" aria-label="' + ratioLabel + '">' + (worked || tf || tfl ? '<div class="s-h"><strong>' + ratioLabel + '</strong></div>' : '') + sxOptInEquationLines(ratioDisplay, q, x, function(value){return sxWorkedRationale(value, worked);}) + (showRImgs ? '<div class="sxFig">' + rImgs.map(function (f) { return img(f, 'Rationale figure'); }).join('') + '</div>' : '') + tfFig + diag + refPair + '</section>';
      }
    }
    if (x && !q.open) html += sxRxPad(q, r);
    if (x) html += sxEmpNote(q, SUBJ);
    html += '<div class="sxNav"><button class="sxNb" id="sxPrev" ' + (idx ? '' : 'disabled') + '>← Prev</button><span class="sxCtr"></span><button class="sxNb" id="sxNext" >' + (idx < view.length - 1 ? 'Next →' : 'Finish ✓') + '</button></div>';
    if(mg&&mg.solo) html='<p class="sxNote"><button type="button" class="sxBtn" data-sxm-grouped="1">Return to grouped matching</button></p>'+html;
    if(mg&&mg.reason) html='<p class="sxNote">'+esc(mg.reason)+'</p>'+html;
    sxPaint(el, sbWrap(html)); padMount(); sbOlScroll(); sideFollowNow();
    var inp = $('#sxIdIn'); if (inp && document.activeElement && document.activeElement.closest && document.activeElement.closest('#sxHub')) inp.focus({ preventScroll: true });
  }
  /* When the current card was first shown, so an attempt can carry a response
     time comparable to the one the lesson quiz records. */
  var shownAt = Date.now(), topicResume = null;
  // Only an explicit topic opening can arm a delayed-history resume.
  // Any deliberate study interaction cancels it; it is never persisted.
  function cancelTopicResume() { topicResume = null; }
  function delayedTopicResume() {
    var r = topicResume, q = view[idx];
    if (!r || r.state !== S || r.owner !== owner() || r.owner !== stateOwner ||
        r.subject !== SUBJ || r.key !== posKey() || !q || q.id !== r.id ||
        q.tp !== r.topic || reviewing() || (S.mode && S.mode !== 'unfinished')) {
      cancelTopicResume(); return null;
    }
    if (!visibleRecorded(q)) return null;
    cancelTopicResume();
    return view.some(function (item) { return item.tp === r.topic && !visibleRecorded(item); }) ? r.topic : null;
  }
  /* Jan 3 (Peaches): "Can u expand the hub to be the whole website and not have
     those space margins". Every box around the hub loses its side margins,
     padding, width cap and frame, and blank spacer boxes above it are hidden.
     Undone when the hub closes. */
  function sxBleed() {
    var hub = document.getElementById('sxHub');
    var PROPS = ['max-width','margin-left','margin-right','margin-top','padding-left','padding-right','padding-top','border-left','border-right','border-top','border-radius','box-shadow'];
    var VALS = ['none','0','0','0','0','0','0','0','0','0','0','none'];
    document.querySelectorAll('.sxBleed').forEach(function (e) {
      if (hub && e.contains(hub)) return;
      e.classList.remove('sxBleed');
      PROPS.forEach(function (p) { e.style.removeProperty(p); });
    });
    document.querySelectorAll('.sxBleedHide').forEach(function (e) {
      if (hub && e.parentElement && e.parentElement.contains(hub)) return;
      e.classList.remove('sxBleedHide'); e.style.removeProperty('display');
    });
    if (!hub) return;
    for (var el = hub; el && el !== document.documentElement; el = el.parentElement) {
      if (el !== hub) {
        el.classList.add('sxBleed');
        /* inline and important, so no page rule (even one with an id) can win */
        PROPS.forEach(function (p, i) { el.style.setProperty(p, VALS[i], 'important'); });
        if (el.style.width === 'auto') el.style.removeProperty('width');
      }
      if (el === document.body) break;
      for (var sb = el.previousElementSibling; sb; sb = sb.previousElementSibling) {
        if (sb.classList.contains('sxBleedHide')) continue;
        var tn = sb.tagName; if (tn === 'SCRIPT' || tn === 'STYLE' || tn === 'LINK' || tn === 'META') continue;
        var cs = getComputedStyle(sb); if (cs.position === 'fixed' || cs.position === 'absolute' || cs.display === 'none') continue;
        if ((sb.innerText || '').trim()) continue;
        if (sb.querySelector('img,video,canvas,iframe,input,select,textarea,button,svg')) continue;
        sb.classList.add('sxBleedHide'); sb.style.setProperty('display', 'none', 'important');
      }
    }
    hub.style.setProperty('margin-left', '0', 'important'); hub.style.setProperty('margin-right', '0', 'important'); hub.style.setProperty('max-width', '100%', 'important'); hub.style.setProperty('min-width', '0', 'important'); hub.style.setProperty('box-sizing', 'border-box', 'important');
  }
  function all(resumeTopic) {
    try { sxBleed(); } catch (e) {}
    var previousId = view[idx] && view[idx].id;
    gridPage = -1;
    computeView();
    liveTry();
    if (typeof resumeTopic === 'string' && resumeTopic && (!S.mode || S.mode === 'unfinished') && S.tab !== 'stats' && S.tab !== 'trend' &&
        S.f.more.indexOf('Wrong') < 0 && S.f.more.indexOf('Missed 2+') < 0) {
      idx = nextUnansweredInTopic(view, idx, resumeTopic);
      if (view[idx] && view[idx].id !== previousId) shownAt = Date.now();
      if (asking && view[idx]) {
        S.pos[posKey()] = view[idx].id;
        // An explicit topic selection should continue directly if a card is pending.
        if (view[idx].tp === resumeTopic && !visibleRecorded(view[idx])) asking = false;
      }
    }
    if (resumeTopic) {
      cancelTopicResume();
      var candidate = view[idx];
      if (candidate && candidate.tp === resumeTopic && !visibleRecorded(candidate) && !reviewing() &&
          (!S.mode || S.mode === 'unfinished') && S.tab !== 'stats' && S.tab !== 'trend') {
        topicResume = { state: S, owner: stateOwner, subject: SUBJ, key: posKey(), topic: resumeTopic, id: candidate.id };
      }
    }
    /* A filter whose questions are all answered asks what to do next. */
    if (freshView && view.length && S.tab !== 'stats' && S.tab !== 'trend' && !reviewing() && !liveJust && nextOpen() < 0) asking = true;
    liveJust = false;
    renderFilters(); renderCard(); renderGrid(); scoreView(); save();
  }
  function soft() { gridPage = -1; renderCard(); renderGrid(); scoreView(); save(); }
  /* Dec 25: cross out a choice before answering. A small ✕ beside each choice strikes it
     through; tapping the ✕ or the crossed choice brings it back. Crossing out never answers,
     and the marks last only for this visit. */
  var ELIM = {};
  function sxElimDecorate() {
    var card = $('#sxCard'), q = view[idx]; if (!card || !q || !q.id) return;
    var st = ELIM[q.id] || {};
    /* Two-item questions (true or false, quantitative comparison, variation relationship)
       get no cross-out: there is nothing to narrow down. */
    var stem0 = String(q.raw && q.raw.stem || '').replace(/<[^>]*>|[*_]+/g, ' ');
    if (/true or false|quantitative|variation|comparison/i.test(String(q.ty || '')) ||
        /^\s*(?:TRUE OR FALSE|QUANTITATIVE COMPARISON|VARIATION RELATIONSHIP|VR\s*:|QC\s*:)/i.test(stem0) ||
        (Array.isArray(q.letters) && q.letters.length <= 2) || card.querySelector('.sxQcL, .sxOpts.s-tf')) {
      Array.prototype.forEach.call(card.querySelectorAll('.sxX'), function (x) { x.parentNode.removeChild(x); });
      return;
    }
    Array.prototype.forEach.call(card.querySelectorAll('.sxOpt[data-l]'), function (b) {
      var l = b.dataset.l, on = !b.disabled && !!st[l];
      b.classList.toggle('s-x', on);
      var w = b.parentNode && b.parentNode.classList.contains('sxXw') ? b.parentNode : null;
      if (b.disabled) { if (w) { var ox = w.querySelector('.sxX'); if (ox) ox.parentNode.removeChild(ox); } return; }
      if (!w) {
        w = document.createElement(b.classList.contains('sxQcL') ? 'span' : 'div');
        w.className = 'sxXw' + (b.classList.contains('sxQcL') ? ' s-qc' : '');
        b.parentNode.insertBefore(w, b); w.appendChild(b);
      }
      var x = w.querySelector('.sxX');
      if (!x) { x = document.createElement('button'); x.type = 'button'; x.className = 'sxX'; x.dataset.x = l; x.textContent = '\u2715'; w.appendChild(x); }
      x.classList.toggle('s-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
      x.setAttribute('aria-label', (on ? 'Bring back choice ' : 'Cross out choice ') + (b.querySelector('.s-L') ? b.querySelector('.s-L').textContent : l));
      x.title = on ? 'Bring back' : 'Cross out';
    });
  }
  function sxElimToggle(l) {
    var q = view[idx]; if (!q || !q.id) return;
    var st = ELIM[q.id] || (ELIM[q.id] = {}); st[l] = !st[l];
    sxElimDecorate();
  }
  var sxRenderCard0 = renderCard;
  renderCard = function () { try { if (S && S !== coteSweptS) { coteSweptS = S; coteSweep(); } } catch (e) {} var out = sxRenderCard0.apply(this, arguments); try { sxElimDecorate(); } catch (e) {} return out; };
  /* Dec 24: keeping your place. iPad Safari has no scroll anchoring, so whenever something above what you
     are reading changes height (the card redrawn after an answer, a notes excerpt or picture arriving late,
     a sync note), the page slid. We remember one thing on screen (the button you tapped, or whatever sits a
     third of the way down) and put it back where it was. Scrolls the site makes on purpose (Next, jumping to
     a question) and your own scrolling are left alone. */
  var rawScrollBy = window.scrollBy.bind(window), progAt = 0, userAt = 0, tapEl = null, tapAt = 0;
  (function () {
    var E = Element.prototype, siv = E.scrollIntoView;
    E.scrollIntoView = function () { progAt = Date.now(); return siv.apply(this, arguments); };
    ['scrollTo', 'scrollBy', 'scroll'].forEach(function (k) { var f = window[k]; if (typeof f === 'function') window[k] = function () { progAt = Date.now(); return f.apply(window, arguments); }; });
    ['touchstart', 'touchmove', 'wheel'].forEach(function (ev) { window.addEventListener(ev, function () { userAt = Date.now(); }, { passive: true, capture: true }); });
    window.addEventListener('pointerdown', function (e) { var t = e.target && e.target.closest && e.target.closest('#sxHub button, #sxHub [role="button"], #sxHub label, #sxHub input'); if (t) { tapEl = t; tapAt = Date.now(); } }, true);
  })();
  function ancKey(el) { return { id: el.id || '', tag: el.tagName, txt: String(el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80) }; }
  function ancFind(a) {
    if (a.el && a.el.isConnected) return a.el;
    if (a.sel) { var bySel = document.querySelector(a.sel); if (bySel) return bySel; }
    var k = a.key, hub = document.getElementById('sxHub'); if (!hub) return null;
    if (k.id) { var byId = document.getElementById(k.id); if (byId) return byId; }
    if (!k.txt) return null;
    var best = null, bd = 1e9;
    hub.querySelectorAll(k.tag).forEach(function (el) {
      if (String(el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80) !== k.txt) return;
      var d = Math.abs(el.getBoundingClientRect().top - a.top); if (d < bd) { bd = d; best = el; }
    });
    return best;
  }
  function ancPick(useTap) {
    var hub = document.getElementById('sxHub'); if (!hub || !hub.getClientRects().length) return null;
    var el = useTap && tapEl && tapEl.isConnected && Date.now() - tapAt < 1500 ? tapEl : null;
    if (!el) {
      var hr = hub.getBoundingClientRect(); if (hr.bottom < 0 || hr.top > innerHeight) return null;
      el = document.elementFromPoint(Math.round(Math.min(innerWidth - 8, Math.max(8, hr.left + hr.width * 0.6))), Math.round(innerHeight * 0.35));
      if (!el || !hub.contains(el)) return null;
      while (el.parentElement && el !== hub && el.getBoundingClientRect().height < 18) el = el.parentElement;
    }
    return { el: el, top: el.getBoundingClientRect().top, key: ancKey(el) };
  }
  function ancFix(a) {
    var el = ancFind(a); if (!el) return false;
    var d = el.getBoundingClientRect().top - a.top;
    if (Math.abs(d) > 1 && Math.abs(d) < innerHeight * 3) rawScrollBy(0, d);
    a.el = el; a.top = el.getBoundingClientRect().top; return true;
  }
  function keepPlace(fn, sel) {
    var se = sel && document.querySelector(sel), a = se && se.getClientRects().length ? { el: se, top: se.getBoundingClientRect().top, key: ancKey(se), sel: sel } : ancPick(true);
    fn();
    if (!a) return;
    var want = null;
    function fix() { if (want != null && Math.abs(window.scrollY - want) > 2) return; if (Date.now() - progAt < 60) return; ancFix(a); want = window.scrollY; keepA = a; }
    fix(); requestAnimationFrame(fix); setTimeout(fix, 150); setTimeout(fix, 450);
  }
  /* the same for changes nobody tapped for (late pictures, notes excerpts, sync notes): only where the
     browser does not do it itself */
  var keepA = null, anchorOn = !(window.CSS && CSS.supports && CSS.supports('overflow-anchor', 'auto')) || /[?&]anchor=1/.test(location.search);
  if (anchorOn) (function () {
    var ro = null, mo = null, hubSeen = null, pickT = 0;
    function guard() {
      var now = Date.now();
      if (now - progAt < 600 || now - userAt < 350) { keepA = null; return; }
      if (!keepA) return;
      ancFix(keepA);
    }
    function repick() { clearTimeout(pickT); pickT = setTimeout(function () { keepA = ancPick(false); }, 160); }
    window.addEventListener('scroll', function () { if (Date.now() - progAt > 120) userAt = Math.max(userAt, Date.now() - 200); repick(); }, { passive: true });
    setInterval(function () {
      var hub = document.getElementById('sxHub');
      if (hub === hubSeen) { if (!keepA) keepA = ancPick(false); return; }
      hubSeen = hub; if (ro) ro.disconnect(); if (mo) mo.disconnect();
      if (!hub) return;
      if (window.ResizeObserver) { ro = new ResizeObserver(guard); ro.observe(hub); }
      mo = new MutationObserver(guard); mo.observe(hub, { childList: true, subtree: true });
      keepA = ancPick(false);
    }, 700);
  })();
  /* Every attempt is folded into a small per-question record:
     n attempts, w wrong answers, f first attempt correct, l latest correct.
     Mastery is "latest attempt correct"; first-attempt accuracy is kept
     separately so retesting cannot flatter the original score. */
  function record(q, ok) {
    cancelTopicResume();
    var h = S.h[q.id] || (S.h[q.id] = { n: 0, w: 0, f: 0, l: 0 });
    if (!h.n) h.f = ok ? 1 : 0;
    h.n++; if (!ok) h.w++; h.l = ok ? 1 : 0;
    h.at = Date.now();
    delete S.reopened[q.id]; stay[q.id] = 1;
    if(S.ans[q.id]){S.ans[q.id].at=h.at;h.p=String(S.ans[q.id].p==null?'':S.ans[q.id].p);}
    touch();
  }
  function answer(l) {
    var q = view[idx]; if (asking || !q || sxModifiedErgotamine(q) || S.ans[q.id] || q.open) return;
    if (q.letters.indexOf(l) < 0) return;
    var ok = l === q.key;
    S.ans[q.id] = { p: l, ok: ok }; delete ELIM[q.id]; record(q, ok); queueAttempt(q, l, ok, shownAt); vmChain(q, ok); keepPlace(soft, '#sxCard .sxOpt[data-l="' + l + '"]');
  }
  function answerTyped(show) {
    var q = view[idx]; if (!q || sxModifiedErgotamine(q) || S.ans[q.id] || !q.open || sxIdentification(q)) return;
    var v = show ? '' : (($('#sxIdIn') || {}).value || '').trim();
    if (!show && !v) return;
    var ok = !show && checkTyped(q, v);
    S.ans[q.id] = { p: v, ok: ok }; record(q, ok); queueAttempt(q, v, ok, shownAt); vmChain(q, ok); keepPlace(soft, '#sxIdIn');
  }
  function go(d) { cancelTopicResume(); if (asking) return; var g=sxmActive(), gs=g&&g.rows?null:sxgActive(), pr=sxprActive(), n=pr ? (d<0?pr.a-1:pr.b+1) : g&&g.rows ? (d<0?g.p[0]-1:g.p[3]+1) : gs ? (d<0?gs.a-1:gs.b+1) : d>0 ? sbNextAfter(idx) : idx+d; if (n >= view.length && view.length) { closeRound(); S.pos[posKey()] = view[idx].id; askAgain(); return; } if (n < 0 || n >= view.length) return; idx = n; shownAt = Date.now(); soft(); touch(); $('#sxCard').scrollIntoView({ block: 'nearest' }); }
  function hint() { cancelTopicResume(); var q = view[idx]; if (asking || !q || S.ans[q.id] || sxIdentification(q)) return; S.hint[q.id] = Math.min(2, (S.hint[q.id] || 0) + 1); soft(); }

  /* ---------- page shell ---------- */
  var PREPPED = {};
  /* Every Year 2 subject the site knows about, for the hub's subject switcher. */
  function year3Subject(code) { return (window.bmsomYear3Subjects || []).find(function (x) { return x.code === code; }); }
  function subjectList(year3) {
    if (year3 === undefined) year3 = !!year3Subject(SUBJ);
    if (year3) return (window.bmsomYear3Subjects || []).slice();
    var out = [], seen = {};
    try {
      var b = window.bootstrapData && window.bootstrapData.subjects;
      if (b && b.length) b.forEach(function (x) {
        var c = String(x.code || '').trim();
        if (c && !year3Subject(c) && !seen[c]) { seen[c] = 1; out.push({ code: c, name: String(x.displayName || c) }); }
      });
    } catch (e) {}
    if (!out.length) {
      var grid = document.getElementById('homeSubjectGrid');
      if (grid) Array.prototype.forEach.call(grid.querySelectorAll('.studySubjectCard[data-subject]'), function (t) {
        var c = String(t.getAttribute('data-subject') || '').trim();
        if (c && !year3Subject(c) && !seen[c]) { seen[c] = 1; out.push({ code: c, name: (t.textContent || c).trim() }); }
      });
    }
    return out;
  }
  function subjectSwitcher() {
    var list = subjectList();
    if (list.length < 2) return '';
    return '<label class="sxSwap"><span>Subject</span><select id="sxSubj">' + list.map(function (x) {
      return '<option value="' + esc(x.code) + '"' + (x.code === SUBJ ? ' selected' : '') + '>' + esc(x.name) + '</option>';
    }).join('') + '</select></label>';
  }

  function subjectName() {
    /* On a subject page the page's own heading is the best name. On the home
       page that heading reads "Topics", so fall back to the subject list. */
    var panel = document.getElementById('topicListStep');
    if (panel && panel.offsetParent) {
      var t = $('#topicListTitle');
      if (t && t.textContent.trim()) return t.textContent.trim();
    }
    var hit = year3Subject(SUBJ) || subjectList().filter(function (x) { return x.code === SUBJ; })[0];
    return (hit && hit.name) || SUBJ;
  }
  function shell() {
    var sec = document.createElement('section');
    sec.id = 'sxHub';
    sec.innerHTML =
      '<div class="sxHead"><div class="sxHL"><div class="sxTitle" role="heading" aria-level="2">' + esc(subjectName()) + '</div><p class="sxSubLine"><span id="sxSub">Loading…</span><span id="sxScore"></span></p><button class="sxBtn" id="sxSync" aria-live="polite">Waiting for response sync…</button>' + subjectSwitcher() + '</div><div class="sxHR"><div class="sxBand">' + esc(SUBJ) + '</div><div class="sxModeLab" id="sxModeLab">SBR</div></div></div>' +
      '<div class="sxBar"><div class="sxBtns"><button class="sxBtn" id="sxFlagsBtn" hidden>⚑ COTE</button></div></div>' +
      '<div class="sxFlagsPanel" id="sxFlagsPanel" hidden></div>' +
            '<div class="sxFilters" id="sxFilters"><div class="sxLoad" id="sxLoad" style="margin:0">Loading questions…</div></div>' +
      '<section class="sxCard" id="sxCard" aria-live="polite"></section>' +
      '<section class="sxGridBox"><div class="sxGh"><span>Jump to a question</span><button type="button" class="sxSaveNote" id="sxSaveNote" title="Tap to retry outstanding sync requests" aria-live="polite" hidden></button><span id="sxGstat"></span></div><div class="sxGrid" id="sxGrid"></div><div class="sxGpage" id="sxGpage"></div></section>' +
      '<section class="sxLegend"><div class="sxKeys"><b style="color:var(--ink)">Shortcuts:</b> <kbd>A</kbd>–<kbd>E</kbd> answer · <kbd>←</kbd> <kbd>→</kbd> previous / next · <kbd>H</kbd> hint · <kbd>S</kbd> star · True/False: <kbd>A</kbd> = True, <kbd>B</kbd> = False</div>' +
      '<div>When you are signed in, answers, stars and your current round sync across your devices.</div></section>';
    return sec;
  }
  /* The hub lives permanently at the top of the subject page, above the lessons. */
  function openHub() {
    var panel = $('#topicListStep'); if (!panel) return;
    SUBJ = String(window.currentTopicSubject || '').trim(); if (!SUBJ) return;
    closeHub(true);
    loadState();
    var sec = shell();
    var head = $('.studyPanelHeader', panel);
    if (head) head.after(sec); else panel.insertBefore(sec, panel.firstChild);
    try { sxBleed(); } catch (e) {}
    mounted = { subj: SUBJ, sec: sec };
    fillHub(SUBJ);
  }
  /* Load a subject's pack and render it into the mounted hub. */
  var loadGeneration = 0;
  function fillHub(subj) {
    var generation = ++loadGeneration, mount = mounted;
    var current = function () { return generation === loadGeneration && mounted === mount && mount && mount.subj === subj; };
    loading = true;
    var scope=quotaScope(subj), who=owner(), previousPreview=null, checkpoint=mount&&mount.quotaResume;
    if(mount&&mount.quotaPartial)quotaTrace(!checkpoint?'retry-no-checkpoint':checkpoint.cancelled?'retry-cancelled':
      checkpoint.subject!==subj?'retry-subject-changed':checkpoint.owner!==who?'retry-owner-changed':
      checkpoint.key&&checkpoint.key!==scope?'retry-scope-changed':'retry-retained',checkpoint);
    if(!checkpoint||checkpoint.cancelled||checkpoint.subject!==subj||checkpoint.owner!==who||checkpoint.key&&checkpoint.key!==scope) {
      if(checkpoint)checkpoint.cancelled=true;
      checkpoint={subject:subj,owner:who,key:scope};
    } else if(mount.quotaPartial && checkpoint.key===scope && !!scope && D.length)
      previousPreview=D.slice();
    if(mount){mount.quotaResume=checkpoint;mount.quotaPartial=false;mount.quotaStream=false;mount.quotaRawN=0;}
    /* Let the lesson list paint first; the hub fills itself in a moment. */
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
    new Promise(function (go) { idle(function () { go(); }, { timeout: 600 }); }).then(function () {
      if (!current()) return [];
      if (PREPPED[subj]) return PREPPED[subj];
      var partialN = previousPreview?previousPreview.length:0, lastPreview=previousPreview;
      return loadSubject(subj, function (n,volatile) {
        if (!current()) return;
        var l = $('#sxLoad'); if (volatile) {mount.quotaStream=true;mount.quotaRawN=n;var sb=$('#sxSub');if(sb && partialN) sb.textContent=sb.textContent.replace(/ · (?:still downloading, more questions will appear|checking for updates|loading directly \(device storage (?:full|unavailable)[^)]*\))$/,'')+' · loading directly ('+sxStorageLabel(subj)+': '+n.toLocaleString()+' records checked)';}
        if (l) l.textContent = volatile ? (sxStorageLabel(subj)==='device storage unavailable'?'Device storage is unavailable.':'Device storage is full.')+' Loading questions directly… '+n.toLocaleString()+' so far.' : n ? 'Downloading the question bank… ' + n.toLocaleString() + ' so far. Questions appear as soon as the first part arrives.' : 'Loading questions…';
        else if (!volatile && partialN && mounted && mounted.subj === subj) { var sb = $('#sxSub'); if (sb && !/still downloading|checking for updates/.test(sb.textContent)) sb.textContent += ' · still downloading, more questions will appear'; }
      }, function (rows) {
        var p = rows.prepared ? rows : rows.filter(isSamplex).map(function (q,i) { return prep(q,i,subj); });
        if (!p.length || !current() || (rows.volatile && p.length<partialN)) return;
        if(rows.volatile)mount.quotaStream=true;
        lastPreview=p;partialN = p.length; show(subj,p,rows.volatile ? 'quota-stream' : true);
      }, current, checkpoint).then(function (rows) { var p = rows.prepared ? rows : rows.filter(isSamplex).map(function (q,i) { return prep(q,i,subj); }); if(rows.volatile && rows.complete===false && !checkpoint.cancelled && checkpoint.owner===owner() && checkpoint.key===quotaScope(subj) && !!checkpoint.key && lastPreview && lastPreview.length>p.length){lastPreview.volatile=true;lastPreview.complete=false;lastPreview.loadFailure=rows.loadFailure;p=lastPreview;} if (p.length && rows.complete !== false && !rows.volatile) PREPPED[subj] = p; return p; });
    }).then(function (prepped) {
      if (!current()) return;
      loading = false;
      mount.quotaStream=false;
      mount.quotaPartial=!!(prepped.volatile && prepped.complete===false);
      if(!mount.quotaPartial||checkpoint.cancelled||checkpoint.owner!==owner()||checkpoint.key!==quotaScope(subj)||!checkpoint.key){
        if(mount.quotaPartial)quotaTrace(checkpoint.cancelled?'discard-cancelled':checkpoint.owner!==owner()?'discard-owner-changed':'discard-scope-changed',checkpoint);
        mount.quotaResume=null;
      }else quotaTrace('partial-checkpoint-retained',checkpoint);
      show(subj,prepped,mount.quotaPartial ? 'quota-partial' : false);
    }).catch(function () {
      if (!current()) return;
      loading = false;
      var f = $('#sxFilters'); if (f) { f.hidden = false; f.innerHTML = '<div class="sxEmpty">Could not load the questions. Reload the page, then try again.<br><button class="sxBtn" id="sxRetry">Try again</button></div>'; }
    });
  }
  function show(subj, prepped, partial) {
      if (!mounted || mounted.subj !== subj) return;
      if(mounted.quotaPartial)partial='quota-partial';
      else if(mounted.quotaStream)partial='quota-stream';
      D = prepped.slice();
      D.sort(function (a, b) { return yearRank(b.yr) - yearRank(a.yr) || (a.ex < b.ex ? -1 : a.ex > b.ex ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
      D.forEach(function (q, i) { q.o = i; q.as = (q.ex || 'Unlabeled assessment') + (yearRank(q.yr) > 0 ? ' — ' + q.yr : ''); });
      var tc = {}, yc = {}, ec = {}, ey = {}, fc = {}, shc = {};
      D.forEach(function (q) { shc[q.sh] = 1; });
      var tyc = {}; D.forEach(function (q) { tyc[q.ty] = 1; }); TYN = Object.keys(tyc).length;
      SHO = Object.keys(shc).sort(function (a, b) { return (a === 'Other') - (b === 'Other') || parseInt(a, 10) - parseInt(b, 10); });
      D.forEach(function (q) { tc[q.tp] = (tc[q.tp] || 0) + 1; yc[q.yr] = 1; ec[q.as] = (ec[q.as] || 0) + 1; ey[q.as] = yearRank(q.yr); fc[q.sf] = (fc[q.sf] || 0) + 1; });
      TPO = Object.keys(tc).sort(function (a, b) { var na = parseInt(a, 10), nb = parseInt(b, 10); return (isNaN(na) ? 999 : na) - (isNaN(nb) ? 999 : nb) || (isNaN(na) ? tc[b] - tc[a] : 0) || (a < b ? -1 : 1); });
      /* A saved lesson filter may still hold a lesson's earlier name. */
      if (!partial && S.f.tp.length) S.f.tp = S.f.tp.map(function (t) {
        return tc[t] ? t : lessonName({ topic: String(t).replace(/^\d+\.\s+/, '') }, subj);
      }).filter(function (t, i, a) { return tc[t] && a.indexOf(t) === i; });
      YRO = Object.keys(yc).sort(function (a, b) { return yearRank(b) - yearRank(a) || (a < b ? -1 : 1); });
      EXO = Object.keys(ec).sort(function (a, b) { return ey[b] - ey[a] || (a < b ? -1 : a > b ? 1 : 0); });
      SFO = Object.keys(fc).sort(function (a, b) {
        if (a === 'Source not recorded') return 1;
        if (b === 'Source not recorded') return -1;
        return fc[b] - fc[a] || (a < b ? -1 : 1);
      });
      /* Pull this subject's answers out of the shared log, so what the student
         did from the lesson samplex buttons is already here. */
      behind = null; hydrateHistory(); seedHistory(subj);
      if (owner()) { roundApply(roundSlot(subj, owner())); roundPull(false); }
      var yrs = YRO.filter(function (y) { return yearRank(y) > 0; });
      $('#sxSub').textContent = D.length ? (D.length.toLocaleString() + ' questions · ' + (year3Subject(SUBJ) && SB && SB.subj === SUBJ && SB.ready ? Object.keys(SB.clusters.reduce(function (o, c) { o[c.lesson] = 1; return o; }, {})).length : TPO.length) + ' lessons · ' + EXO.length + ' assessments' + (yrs.length ? ' · Batches ' + yearRank(yrs[yrs.length - 1]) + '–' + yearRank(yrs[0]) : '') + (partial ? (partial==='quota-stream' ? ' · loading directly ('+sxStorageLabel(subj)+': '+(mounted.quotaRawN||0).toLocaleString()+' records checked)' : warmCopy(subj, D.length) ? ' · checking for updates' : ' · still downloading, more questions will appear') : '')) : 'No questions loaded yet.';
      if(partial==='quota-partial' && D.length) { var notice=$('#sxSub'); notice.textContent=notice.textContent.replace(/ · (?:still downloading, more questions will appear|checking for updates)$/,'')+' · Partial bank (download interrupted) '; var retry=document.createElement('button');retry.className='sxBtn';retry.id='sxRetry';retry.textContent='Try again';notice.appendChild(retry); }
      if (!D.length) {
        $('#sxFilters').hidden = false;
        $('#sxFilters').innerHTML = '<div class="sxEmpty">' + (partial==='quota-partial' ? 'The question bank download was interrupted. Try again to load the bank.' : year3Subject(subj) ? 'No published Samplex questions were returned for this Year 3 subject. Check again after its question bank is published.' : 'No questions have reached this device yet. The first time you open a subject, its question bank can take a minute to download.') + '<br><button class="sxBtn" id="sxRetry">Try again</button></div>';
        return;
      }
      all(delayedTopicResume());
      if (!partial) {
        applyPending(); rxStart(subj, D);
        try { localStorage.setItem('sxFullN:' + subj, String(D.length)); } catch (e) {}
      } else if (warmCopy(subj, D.length)) {
        /* A saved copy is already on this device and only a newer edition is
           downloading: open repeats and SBR on the saved copy right away; the
           new edition replaces it when it lands. */
        rxStart(subj, D);
      }
  }
  function warmCopy(subj, n) {
    var full = 0; try { full = +(localStorage.getItem('sxFullN:' + subj) || 0); } catch (e) {}
    return n >= 1500 && (full ? n >= 0.85 * full : n >= 6000);
  }
  /* Switching subject inside the hub: keep the panel where it is, swap the
     data. Each subject keeps its own saved answers and filters. */
  var pinned = '', pinnedPage = '';
  function switchSubject(code) {
    cancelTopicResume();
    code = String(code || '').trim();
    if (!code || !mounted || code === SUBJ) return;
    if (mounted.home) { if (!!year3Subject(SUBJ) !== !!year3Subject(code)) return; }
    else if (year3Subject(SUBJ)) { if (year3Subject(code) && window.bmsomOpenYear3Subject) window.bmsomOpenYear3Subject(code); return; }
    else if (year3Subject(code)) return;
    pinned = code;
    pinnedPage = String(window.currentTopicSubject || '').trim();
    if (mounted && mounted.home) { try { localStorage.setItem(homeKey(!!year3Subject(code)), code); } catch (e) {} }
    persistActive();
    SUBJ = code;
    mounted.subj = code;
    loadState();
    var band = $('.sxBand', mounted.sec); if (band) band.textContent = code;
    var title = $('.sxTitle', mounted.sec);
    var nice = (subjectList().filter(function (x) { return x.code === code; })[0] || {}).name || code;
    if (title) title.textContent = nice;
    var sub = $('#sxSub', mounted.sec); if (sub) sub.textContent = 'Loading…';
    $('#sxFilters').hidden = false;
    $('#sxFilters').innerHTML = '<div class="sxLoad" id="sxLoad" style="margin:0">Loading questions…</div>';
    $('#sxCard').innerHTML = ''; $('#sxGrid').innerHTML = '';
    D = []; view = []; idx = 0;
    fillHub(code);
  }

  function closeHub(silent) {
    cancelTopicResume();
    if (!mounted) return;
    persistActive();
    ++loadGeneration; loading = false;
    if (mounted.sec && mounted.sec.parentNode) mounted.sec.remove();
    try { sxBleed(); } catch (e) {}
    if (homeMounted === mounted) homeMounted = null;
    mounted = null; D = []; view = [];
  }
  /* A focus handed over from the home page (for example "Pharma finals"). */
  function applyPending() {
    var p = window.__bmsomSamplexFocus;
    if (!p || !mounted || p.subject !== mounted.subj) return;
    window.__bmsomSamplexFocus = null;
    if (p.kind === 'exam') {
      var hits = EXO.filter(function (e) { return /\bfinals?\b/i.test(e); });
      if (hits.length) { S.tab = 'exam'; S.f = { as: hits, yr: [], sh: [], tp: [], ty: [], src: [], sf: [], more: [], rc: [] }; S.qx = ''; all(); }
    }
    if (mounted.sec) mounted.sec.scrollIntoView({ block: 'start' });
  }
  /* Keep exactly one hub mounted, matching the subject page that is open. */
  function syncEntry() {
    var panel = $('#topicListStep');
    if (!panel || !panel.offsetParent) {
      if (mounted && !mounted.home) closeHub(true);
      return;
    }
    if (mounted && mounted.home) { closeHub(true); homeMounted = null; }
    var stale = $('.sxEntry', panel); if (stale) stale.remove();
    var subj = String(window.currentTopicSubject || '').trim();
    if (!subj) { if (mounted) closeHub(true); return; }
    /* The hub may be showing another subject because the reader picked one in
       the switcher. Leave that alone until the page itself moves on. */
    if (mounted && pinned && mounted.subj === pinned && subj === pinnedPage && mounted.sec.isConnected) {
      var ph = $('.studyPanelHeader', panel);
      if (ph && ph.nextElementSibling !== mounted.sec) ph.after(mounted.sec);
      return;
    }
    if (mounted && mounted.subj === subj && mounted.sec.isConnected) {
      var head = $('.studyPanelHeader', panel);
      if (head && head.nextElementSibling !== mounted.sec) head.after(mounted.sec);
      return;
    }
    pinned = ''; pinnedPage = '';
    openHub();
  }
  /* Home page: the full hub, above the Year 2 subjects, with a subject
     switcher so every Year 2 subject is reachable without leaving home. */
  var homeMounted = null;
  /* Year 2 and Year 3 each have their own hub on the home page. One is open at
     a time; the other shows as a bar in its own section. */
  function homeKey(y3) { return y3 ? 'bmsom-year3-samplex-last' : 'bmsom-samplex-hub-home'; }
  function homeIsY3() { try { return localStorage.getItem('bmsom-samplex-hub-year') === '3'; } catch (e) { return homeIsY3.mem === '3'; } }
  function setHomeYear(y) {
    homeIsY3.mem = y; try { localStorage.setItem('bmsom-samplex-hub-year', y); } catch (e) {}
    if (mounted && mounted.home) closeHub(true);
    syncHome();
    if (mounted && mounted.home) mounted.sec.scrollIntoView({ block: 'start' });
  }
  window.bmsomOpenHomeSamplex = setHomeYear;
  function syncYearBars(grid, y3) {
    var tools = document.querySelector('#year3 .year3Tools'), bar = document.querySelector('.sxYearBar'), want = y3 ? '2' : '3';
    if (bar && (bar.dataset.year !== want || !bar.isConnected)) { bar.remove(); bar = null; }
    if (bar || !tools) return;
    bar = document.createElement('button'); bar.type = 'button'; bar.className = 'sxYearBar'; bar.dataset.year = want;
    bar.innerHTML = '<span>Year ' + want + ' Samplex<small>Past exam questions for every Year ' + want + ' subject</small></span><i>Open ↓</i>';
    bar.onclick = function () { setHomeYear(want); };
    if (y3) grid.parentElement.insertBefore(bar, grid); else tools.after(bar);
  }
  function syncHome() {
    var grid = document.getElementById('homeSubjectGrid');
    if (!grid || !grid.offsetParent) {
      if (homeMounted && homeMounted.sec && !homeMounted.sec.isConnected) homeMounted = null;
      return;
    }
    var legacy = grid.parentElement.querySelector('.sxHome');
    if (legacy) legacy.remove();
    var y3 = homeIsY3(), slot = document.querySelector('#year3 .year3Tools');
    syncYearBars(grid, y3);
    if (homeMounted && homeMounted.sec.isConnected) return;
    if (y3 && !slot) return;           /* the Year 3 section is still being built */
    if (mounted) return;               /* a subject page owns the hub instead */
    var list = subjectList(y3);
    if (!list.length) return;
    var want = '';
    try { want = localStorage.getItem(homeKey(y3)) || ''; } catch (e) {}
    if (!list.filter(function (x) { return x.code === want; }).length) {
      want = (list.filter(function (x) { return x.code === (y3 ? 'MED_NUTRITION' : 'PHARMA'); })[0] || list[0]).code;
    }
    SUBJ = want;
    loadState();
    var sec = shell();
    sec.classList.add('sxHubHome');
    if (y3) slot.after(sec); else grid.parentElement.insertBefore(sec, grid);
    try { sxBleed(); } catch (e) {}
    mounted = { subj: SUBJ, sec: sec, home: true };
    homeMounted = mounted;
    fillHub(SUBJ);
  }

  document.addEventListener('click', function (e) {
    if (!mounted) return;
    var t = e.target.closest && e.target.closest('#sxHub button');
    if (!t) return;
    if (t.id !== 'sxSync') { cancelTopicResume(); liveCancel(); }
    if (t.dataset.ask) { askPick(t.dataset.ask); return; }
    if (t.id === 'sxSaveNote') { retryMs = 0; flush(); return; }
    if (t.dataset.pad) { padAct(t.dataset.pad); return; }
    if (t.dataset.gen) { S.gen = S.gen === false; var keep = view[idx]; touch(); all(); if (keep && view.indexOf(keep) >= 0) { idx = view.indexOf(keep); soft(); } return; }
    if (t.dataset.sbol) { sbOutline = !sbOutline; try { localStorage.setItem('sxSbOutlineM', sbOutline ? '1' : '0'); } catch (e2) {} soft(); var tg = $('.sxOlTog'); if (tg) tg.focus({ preventScroll: true }); return; }
    if (t.dataset.sbles != null) { var lk = +t.dataset.sbles, isOpen = $('[data-sbles="' + lk + '"]').getAttribute('aria-expanded') === 'true'; sbOpen[lk] = !isOpen; soft(); var lb = $('[data-sbles="' + lk + '"]'); if (lb) lb.focus({ preventScroll: true }); return; }
    if (t.dataset.sxvm) { S.vm = !S.vm; touch(); all(); return; }
    if (t.dataset.sxvv) { var pv = t.dataset.sxvv.split('|'), pvo = null; for (var pz = 0; pz < D.length; pz++) if (D[pz].id === pv[0]) { pvo = D[pz]; break; } if (pvo) vsSet(pvo, pv[1]); else VS()[pv[0]] = pv[1]; var at = idx; all(); if (view[at] && SB.vbase && SB.vbase[view[at].id] && SB.vbase[view[at].id].id === pv[0]) idx = at; else for (var vi = 0; vi < view.length; vi++) if (view[vi].id === pv[1]) { idx = vi; break; } soft(); return; }
    if (t.dataset.sxumix) { S.umix = S.umix ? 0 : 1; touch(); all(); return; }
    if (t.dataset.sxqsh) { S.qsh = S.qsh ? 0 : (Date.now() % 100000) + 1; if (S.qsh) S.qsrs = 0; touch(); all(); return; }
    if (t.dataset.sxcram) { S.cram = S.cram ? 0 : 1; touch(); all(); return; }
    if (t.dataset.sxsrs) { S.qsrs = S.qsrs ? 0 : 1; if (S.qsrs) S.qsh = 0; touch(); all(); return; }
    if (t.dataset.crdue) { crStart(t.dataset.crdue, false); return; } /* Jan 2 (Peaches): Dues on the card is for that concept only */
    if (t.dataset.crmv) { crStart(t.dataset.crmv, 'mv'); return; }
    if (t.dataset.crnew || t.dataset.crmis) { crStart(t.dataset.crnew || t.dataset.crmis, !!t.dataset.crmis); return; }
    if (t.dataset.clgo) { idx = S.tab === 'sbr' ? sbNextIn(+t.dataset.clgo) : +t.dataset.clgo; asking = false; shownAt = Date.now(); soft(); touch(); $('#sxCard').scrollIntoView({ block: 'nearest' }); return; }
    if (t.classList.contains('sxTab')) { sbrOpen = false; S.tab = t.dataset.tab; touch(); all(); return; }
    
    if (t.dataset.trend) { trendPick = t.dataset.trend; renderCard(); return; }
    if (t.dataset.more) { chipOpen[t.dataset.more] = !chipOpen[t.dataset.more]; renderFilters(); return; }
    if (t.dataset.gp) { gridPage = Math.max(0, (gridPage < 0 ? Math.floor(idx / GRID_PAGE) : gridPage) + (+t.dataset.gp)); renderGrid(); return; }
    if (t.dataset.rep) {
      var want = t.dataset.rep; asking = false;
      S.tab = 'year'; computeView();
      var at = -1;
      for (var ri = 0; ri < view.length; ri++) { if (view[ri].id === want) { at = ri; break; } }
      if (at < 0) { S.f = { as: [], yr: [], sh: [], tp: [], ty: [], src: [], sf: [], more: [], rc: [] }; S.qx = ''; computeView();
        for (var rj = 0; rj < view.length; rj++) { if (view[rj].id === want) { at = rj; break; } } }
      idx = Math.max(0, at); gridPage = -1;
      renderFilters(); renderCard(); renderGrid(); scoreView(); save();
      $('#sxCard').scrollIntoView({ block: 'start' });
      return;
    }
    if (t.classList.contains('sxChip')) {
      var k = t.dataset.k, v = t.dataset.v;
      var enterTopic = k === 'tp' && !!v && S.f.tp.indexOf(v) < 0;
      if (!v) S.f[k] = []; else { var a = S.f[k], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); }
      touch();
      // Removing one of two selected topics also opens the sole remaining topic.
      var resumeTopic = enterTopic ? v : k === 'tp' && !!v && S.f.tp.length === 1 ? S.f.tp[0] : null;
      all(resumeTopic); return;
    }
    if(t.dataset.sxmCheck){sxmCheck();return;}
    if(t.dataset.sxmSolo){var mix=sxmActive();if(mix&&mix.rows&&mix.done&&mix.done<mix.rows.length){sxmSolo.set(S.ans,mix.m.start);var first=mix.rows.findIndex(function(v){return !S.ans[v.id];});if(first>=0){idx=mix.p[first];shownAt=Date.now();} renderCard();var target=$('#sxCard .sxOpt');if(target)target.focus();}return;}
    if(t.dataset.sxmGrouped){sxmSolo.delete(S.ans);renderCard();var groupTitle=$('#sxmTitle');if(groupTitle)groupTitle.focus();return;}
    if(t.dataset.sxmStar!=null){var g=sxmActive(),q=g&&g.rows&&g.rows[+t.dataset.sxmStar];if(q){toggleStar(q);var sel='[data-sxm-star="'+(+t.dataset.sxmStar)+'"]';soft();var b=$(sel);if(b)b.focus();}return;}
    if(t.dataset.sxcGo!=null){var ci=+t.dataset.sxcGo;if(ci>=0&&ci<view.length&&ci!==idx){idx=ci;asking=false;shownAt=Date.now();soft();touch();var cb=$('.sxcItem.s-cur');if(cb)cb.focus({preventScroll:true});}return;}
    if(t.dataset.sxpr){sxprAnswer(t.dataset.sxpr,t.dataset.l);return;}
    if(t.dataset.sxgCheck){sxgCheck();return;}
    if(t.dataset.sxgPick!=null){keepPlace(function(){sxgAnswer(+t.dataset.sxgPick,t.dataset.l);});return;}
    if(t.dataset.sxgFlag!=null){var gf=sxgActive(),fq=gf&&gf.rows[+t.dataset.sxgFlag];if(fq){flagSet(fq,!flagOn(fq.id));soft();var fb=$('[data-sxg-flag="'+(+t.dataset.sxgFlag)+'"]');if(fb)fb.focus();}return;}
    if(t.dataset.sxgStar!=null){var gs=sxgActive(),gq=gs&&gs.rows[+t.dataset.sxgStar];if(gq){toggleStar(gq);soft();var sb=$('[data-sxg-star="'+(+t.dataset.sxgStar)+'"]');if(sb)sb.focus();}return;}
    if (t.classList.contains('sxX')) { sxElimToggle(t.dataset.x); return; }
    if (t.classList.contains('sxOpt') && t.classList.contains('s-x')) { sxElimToggle(t.dataset.l); return; }
    if (t.classList.contains('sxOpt')) { answer(t.dataset.l); return; }
    if (t.classList.contains('sxSq')) { idx = +t.dataset.i; asking=false; shownAt=Date.now();soft();touch();var g=sxmActive(),gs=g&&g.rows?null:sxgActive(),a=g&&g.rows?$('#sxmItem'+(g.m.start+g.p.indexOf(idx))):gs&&$('#sxgRow'+(idx-gs.a));if(a){a.focus({preventScroll:true});a.scrollIntoView({block:'nearest'});}else $('#sxCard').scrollIntoView({block:'nearest',behavior:'smooth'});return; }
    switch (t.id) {
      case 'sxSync': refreshHistory(true); break;
      case 'sxPrev': go(-1); break;
      case 'sxNext': go(1); break;
      case 'sxHintBtn': hint(); break;
      case 'sxIdGo': answerTyped(false); break;
      case 'sxIdShow': answerTyped(true); break;
      case 'sxIdReveal': sxIDReveal(); break;
      case 'sxIdGradeCorrect': sxIDGrade(true); break;
      case 'sxIdGradeWrong': sxIDGrade(false); break;
      case 'sxCountOk': var q = view[idx]; if (q && S.ans[q.id]) { S.ans[q.id].ok = true; soft(); } break;
      case 'sxStarBtn': var qs = view[idx]; if (qs) { toggleStar(qs); soft(); } break;
      case 'sxFlagBtn': var qf = view[idx]; if (qf) { if (!flagOn(qf.id)) { flagSet(qf, true); flagEdit = qf.id; } else flagEdit = flagEdit === qf.id ? '' : qf.id; soft(); var na = $('#sxFlagNote'); if (na) na.focus(); } break;
      case 'sxFlagSave': var qn = view[idx], ta = $('#sxFlagNote'); if (qn) { flagSet(qn, true, ta ? ta.value : ''); flagEdit = ''; soft(); var fbn = $('#sxFlagBtn'); if (fbn) fbn.focus(); } break;
      case 'sxFlagDel': var qd = view[idx]; if (qd) { flagSet(qd, false); flagEdit = ''; soft(); var fbd = $('#sxFlagBtn'); if (fbd) fbd.focus(); } break;
      case 'sxFlagsBtn': var pnl = $('#sxFlagsPanel'); flagPanel(pnl && pnl.hidden); break;
      case 'sxFlagsClose': flagPanel(false); break;
      case 'sxFlagsCopy': var txt = flagText(), tb = $('#sxFlagsText'), done = function () { t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy'; }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { if (tb) { tb.focus(); tb.select(); } });
        else if (tb) { tb.focus(); tb.select(); try { document.execCommand('copy'); done(); } catch (e) {} }
        break;
      case 'sxShuffle': S.shuffle = S.shuffle ? 0 : (Date.now() % 100000) + 1; touch(); all(); break;
      case 'sxRounds': askAgain(); break;
      case 'sxExitMode': exitMode(); break;
      case 'sxClearFilters': clearSbrFilters(); break;
      case '__none__': break;
      case 'sxDrill':
        closeRound(); asking = false;
        S.tab = 'year';
        S.f = { as: [], yr: [], sh: [], tp: S.f.tp.slice(), ty: [], src: [], sf: [], more: ['Missed 2+'], rc: [] };
        S.qx = '';
        view.forEach(function (q) { reopenQuestion(q.id); });
        D.forEach(function (q) { var gh = grpH(q); if (gh && gh.w >= 2) { reopenQuestion(q.id); } });
        idx = 0; view = []; viewKey = null; touch(); all();
        $('#sxCard').scrollIntoView({ block: 'start' });
        break;
      case 'sxFiltToggle':
        try { localStorage.setItem(FILT_KEY, filtersOpen() ? '0' : '1'); } catch (e) {}
        applyFilterToggle();
        break;
      case 'sxRetry':
        if (loading) break;
        var wasPartial=mounted&&mounted.quotaPartial&&D.length;
        delete PREPPED[SUBJ];
        $('#sxFilters').hidden = false;
        $('#sxFilters').innerHTML = '<div class="sxLoad" id="sxLoad" style="margin:0">Loading questions…</div>';
        $('#sxSub').textContent = wasPartial ? $('#sxSub').textContent.replace(/ · Partial bank \(download interrupted\).*$/,'') : 'Loading…';
        fillHub(SUBJ);
        if(wasPartial && !view.length && (S.tab==='sbr'||S.tab==='rep'))renderCard();
        break;
      case 'sxToLessons': var tl = document.getElementById('topicList'); if (tl) tl.scrollIntoView({ block: 'start', behavior: 'smooth' }); break;
    }
  });
  document.addEventListener('change', function (e) {
    if (!mounted || !e.target || (e.target.id !== 'sxClPick' && e.target.id !== 'sxLesPick')) return;
    cancelTopicResume();
    var pid = e.target.id;
    idx = +e.target.value || 0; asking = false; shownAt = Date.now(); soft(); touch();
    var b = $('#' + pid); if (b) b.focus();
  });
  var qxT = 0;
  document.addEventListener('input', function (e) {
    if (!mounted || !e.target) return;
    if (e.target.closest && e.target.closest('#sxHub')) cancelTopicResume();
    if (e.target.id === 'sxQx') {
      clearTimeout(qxT);
      var v = e.target.value, state = S, subject = SUBJ, who = stateOwner, hub = mounted;
      qxT = setTimeout(function () {
        qxT = 0;
        if (!mounted || mounted !== hub || S !== state || SUBJ !== subject || stateOwner !== who || owner() !== who) return;
        S.qx = v.trim(); touch(); all();
      }, 250);
    }
  });
  document.addEventListener('change', function (e) {
    if (!mounted || !e.target) return;
    if (e.target.closest && e.target.closest('#sxHub')) cancelTopicResume();
    if(e.target.dataset&&e.target.dataset.sxmPick!=null&&e.target.closest('#sxHub')){var g=sxmActive(),i=+e.target.dataset.sxmPick,v=e.target.value,q=g&&g.rows&&g.rows[i];if(!q||S.ans[q.id])return;var picks=sxmPending(g);if(!v)delete g.draft[q.id];else if(g.ls.indexOf(v)>=0&&(!picks.used.has(v)||picks.accepted[q.id]===v))g.draft[q.id]=v;renderCard();var s=$('#sxmPick'+i);if(s)s.focus({preventScroll:true});return;}
    if (e.target.id === 'sxType') { sbrOpen = false; S.tab = e.target.value; touch(); all(); return; }
    if (e.target.id === 'sxEx') { S.f.as = e.target.value ? [e.target.value] : []; touch(); all(); }
    if (e.target.id === 'sxSubj') { switchSubject(e.target.value); }
    if (e.target.id === 'sxSf') { S.f.sf = e.target.value ? [e.target.value] : []; touch(); all(); }
  });
  document.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('#sxHub')) window.__bmsomActiveHub = 'sxHub';
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!mounted || !view.length || e.metaKey || e.ctrlKey || e.altKey) return;
    var tg = e.target && e.target.tagName;
    if (e.target && e.target.id === 'sxIdIn' && e.key === 'Enter') { answerTyped(false); e.preventDefault(); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(tg) || (e.target && e.target.isContentEditable)) return;
    if (!mounted.sec.offsetParent) return;
    /* Two hubs can share the home page (Year 2 and USMLE): keys act only on
       the one the reader last touched. */
    if (window.__bmsomActiveHub && window.__bmsomActiveHub !== 'sxHub') return;
    var k = e.key.toUpperCase();
    /* Letters answer only when that choice exists, so H still opens a hint
       on questions with fewer than eight choices. */
    var cq = view[idx], mg=sxmActive();
    if(mg&&mg.rows&&(/^[A-J]$/.test(k)||k==='H'))return;
    var gk=!(mg&&mg.rows)&&sxgActive();
    if(gk&&gk.solo&&/^[A-J]$/.test(k)){if(gk.ls.indexOf(k)>=0){sxgAnswer(0,k);e.preventDefault();}return;}
    if(gk&&(/^[A-J]$/.test(k)||k==='H'||k==='S'))return;
    var cqc = cq && !asking ? sxQC(cq) : null;
    if (cqc && /^[A-J]$/.test(k)) { var cb = qcButtonsList(cq, cqc, S.ans[cq.id])[k.charCodeAt(0) - 65]; if (cb) { answer(cb.letter); e.preventDefault(); } }
    else if (/^[A-J]$/.test(k) && cq && (sxShown.id === cq.id && sxShown.toOrig ? sxShown.toOrig[k] : cq.letters.indexOf(k) >= 0 && k)) { answer(sxShown.id === cq.id && sxShown.toOrig ? sxShown.toOrig[k] : k); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
    else if (k === 'H') hint();
    else if (k === 'S') { var q = view[idx]; if (q && !asking) { toggleStar(q); soft(); } }
  });

  function start() {
    var panel = $('#topicListStep');
    if (!panel) { syncHome(); setTimeout(start, 500); return; }
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; syncEntry(); });
    });
    obs.observe(panel, { childList: true, subtree: false, characterData: false });
    var title = $('#topicListTitle');
    if (title) obs.observe(title, { childList: true, characterData: true, subtree: true });
    syncEntry();
    setInterval(function () { if (document.hidden) return; syncEntry(); syncHome(); refreshHistory(false); }, 1500);
    syncHome();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
