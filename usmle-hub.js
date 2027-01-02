/* USMLE production build. Currently maintained separately from Samplex;
   do not regenerate from the older generator without reconciling USMLE changes. */
/* BMSOM World — Samplex Hub.
   A full-page samplex browser at the top of every subject page.
   Reads the subject's published question pack from the site's own browser
   cache (bmsom-question-cache-v2), so it adds no server load. */
(function () {
  'use strict';
  if (window.__bmsomUsmleHub) return;
  window.__bmsomUsmleHub = true;

  var DB_NAME = 'bmsom-question-cache-v2';
  var STORE_KEY = 'bmsom-usmle-hub-v1|';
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
    '#usHub{--p:#ffffff;--p2:#f6f8fb;--ink:#111827;--mute:#44566c;--line:#d8e0e9;--line2:#9fb3d2;--blue:#2a6db0;--blue2:#34539b;--navy:#0f2f57;--soft:#eef4ff;--lbg:#e8efff;--lbd:#b9cdf0;--lfg:#2a4f8f;--okb:#8dd6ae;--okg:#f1fff7;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#eafaf0;--okrt:#1d6b40;--badb:#ef9eae;--badg:#fff3f5;--badl:#fee2e2;--badt:#991b1b;--badln:#e05566;--badrb:#fdeef1;--badrt:#9c3346;--nrb:#f4f6f9;--nrt:#52606d;--nrl:#c7cfd9;--chipb:#eaf6ef;--chipt:#2f6b4c;--chipl:#bcdfca;color:var(--ink);font:15px/1.5 Arial,Helvetica,sans-serif;display:block;margin:0 0 16px}',
    'body.darkMode #usHub{--p:#15143c;--p2:#191b20;--ink:#edefff;--mute:#b8bdc8;--line:#454367;--line2:#454367;--blue:#73a8ff;--blue2:#73a8ff;--navy:#0a092d;--soft:#1d1c4d;--lbg:rgba(77,141,255,.16);--lbd:rgba(77,141,255,.28);--lfg:#73a8ff;--okb:#68b7a2;--okg:#173b37;--okl:#dcfce7;--okt:#166534;--okln:#45c97a;--okrb:#133224;--okrt:#baf0cf;--badb:#cc8396;--badg:#422437;--badl:#fee2e2;--badt:#991b1b;--badln:#ff6675;--badrb:#3a1d24;--badrt:#ffc7cd;--nrb:#191b20;--nrt:#b8bdc8;--nrl:#444851;--chipb:#15392a;--chipt:#aee8c5;--chipl:#376f54}',
    '#usHub *{box-sizing:border-box;min-width:0}',
    '#usHub button{font:inherit;color:inherit;cursor:pointer;width:auto;display:inline-block;margin:0;text-transform:none;letter-spacing:normal}',
    '#usHub [hidden]{display:none!important}',
    '#usHub .usFiltBar{display:flex;align-items:center;gap:8px;margin:0 0 6px}',
    '#usHub .usFiltT b{margin-left:6px;font-weight:700;color:var(--lfg)}',
    '#usHub .usEmpty .usBtn{margin-top:12px}',
    '#usHub .usGpage{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-top:8px;font-size:12.5px;font-weight:700;color:var(--mute)}#usHub .usGpage:empty{display:none}#usHub .usGpage .usBtn{min-height:32px;padding:4px 12px}#usHub .usGpage .usBtn:disabled{opacity:.35;cursor:default}',
    '@media (hover:none) and (pointer:coarse){#usHub .usLegend .usKeys{display:none}}',
    '#usHub button:focus-visible,#usHub input:focus-visible,#usHub select:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
    '#usHub .usHead{display:grid;grid-template-columns:minmax(0,1fr) auto;border:1px solid var(--line);background:var(--p);border-radius:6px;overflow:hidden}',
    '#usHub .usHL{padding:14px 16px}',
    '#usHub .usHL .usTitle{margin:0;font:700 clamp(18px,2.6vw,23px)/1.2 Arial,Helvetica,sans-serif;color:var(--ink);letter-spacing:-.2px}',
    '#usHub .usHL p{margin:4px 0 0;color:var(--mute);font-size:12.5px}',
    '#usHub .usBand{background:linear-gradient(135deg,var(--navy),var(--blue2));color:#fff;font:900 clamp(20px,4vw,30px)/1 Arial,Helvetica,sans-serif;letter-spacing:.04em;display:grid;place-items:center;padding:0 20px;min-width:118px}',
    '#usHub .usBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:9px 0 0;height:auto;overflow:visible}',
    '#usHub .usBar .usBtns{display:flex;flex-wrap:wrap;gap:8px}',
    '#usHub .usPill{background:var(--lbg);border:1px solid var(--lbd);color:var(--lfg);border-radius:4px;padding:7px 13px;font-weight:700;font-size:13.5px}',
    '#usHub .usPill small{font-weight:500;opacity:.8;margin-left:6px;color:var(--mute)}',
    '#usHub .usWorkspaceNav{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}#usHub .usWorkspaceNav a.usBtn{box-sizing:border-box;display:inline-flex;align-items:center;text-decoration:none}',
    '#usHub #usBankSwitch{display:none!important}#usHub #usBankSwitch button[aria-pressed=true]{border-color:var(--acc,#8ab4ff);font-weight:700}#usHub #usUworldPanel[hidden],#usHub #usMockPanel[hidden]{display:none!important}',
    '#usHub #usStudy,#usHub #usResourcePanel{scroll-margin-top:14px;margin-top:14px}#usHub #usResourceSummary{cursor:pointer;padding:10px 0;font-weight:700}',
    '#usHub #usResources a{color:var(--ink);text-decoration:underline;text-underline-offset:2px}#usHub #usResourceSummary:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
    '#usHub .usStudyCard{border:1px solid var(--line);border-radius:6px;padding:12px;margin:8px 0;overflow-wrap:anywhere}',
    '#usHub .usStudyCard h5{margin:0 0 6px;font:inherit;font-weight:700}',
    '#usHub .usStudyCard summary{cursor:pointer;padding:8px 0;min-height:28px;font-weight:700}',
    '#usHub .usStudyCard summary:focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
    '#usHub .usStudySr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',
    '#usHub .usBtn{border:1px solid var(--line);background:var(--p);color:var(--ink);border-radius:4px;padding:8px 13px;font-weight:700;font-size:13px;min-height:38px}',
    '#usHub .usBtn:hover{border-color:var(--blue);color:var(--blue)}',
    '#usHub .usBtn.s-on{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}',
    '#usHub .usTabs{display:flex;gap:6px;margin:12px 0 9px;flex-wrap:wrap}',
    '#usHub .usTab{display:block;flex:1 1 140px;border:1px solid var(--line);background:var(--p);border-radius:4px 4px 0 0;padding:9px 11px;font:700 13.5px Arial,Helvetica,sans-serif;color:var(--mute);min-height:42px}',
    '#usHub .usTab[aria-selected=true]{background:var(--lbg);border-color:var(--lbd);color:var(--lfg);box-shadow:inset 0 -3px 0 var(--blue)}',
    '#usHub .usFilters{background:var(--p);border:1px solid var(--line);border-radius:6px;padding:6px 12px}',
    '#usHub .usRow{display:flex;gap:10px;align-items:flex-start;padding:6px 0}',
    '#usHub .usRow+.usRow{border-top:1px dashed var(--line)}',
    '#usHub .usLab{flex:none;width:64px;font:700 10.5px Arial,Helvetica,sans-serif;color:var(--mute);padding-top:8px;letter-spacing:.06em;text-transform:uppercase}',
    '#usHub .usChips{display:flex;flex-wrap:wrap;gap:6px;flex:1}',
    '#usHub .usChip{line-height:1.3;border:1px solid var(--line);border-radius:4px;padding:5px 10px;font-size:12px;font-weight:700;background:var(--p2);color:var(--ink);min-height:30px}',
    '#usHub .usChip b{font-weight:700;margin-left:6px;color:var(--mute)}',
    '#usHub .usChip.s-on{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}#usHub .usChip.s-on b{color:var(--lfg)}',
    '#usHub .usChip.s-zero{opacity:.42}',
    '#usHub .usSearch{display:flex;gap:8px;flex:1;flex-wrap:wrap}',
    '#usHub .usSearch input,#usHub .usSearch select,#usHub .usIdIn{flex:1 1 220px;background:var(--p);border:1px solid var(--line);color:var(--ink);border-radius:4px;padding:8px 10px;font:500 13.5px Arial,Helvetica,sans-serif;min-height:38px}',
    '#usHub .usSearch select{flex:1 1 260px}',
    '@media(max-width:640px){#usHub .usHead{grid-template-columns:1fr}#usHub .usBand{order:-1;padding:9px;min-width:0}#usHub .usChips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}#usHub .usChip{flex:none;white-space:nowrap}#usHub .usLab{width:52px}}',
    '#usHub .usCard{background:var(--p);border:1px solid var(--line);border-radius:6px;margin:12px 0;padding:16px clamp(13px,3vw,22px) 18px}',
    '#usHub .usTags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;align-items:center}',
    '#usHub .usTag{font-size:11px;font-weight:700;border-radius:4px;padding:5px 7px;border:1px solid var(--line);background:var(--p2);color:var(--mute)}',
    '#usHub .usTag.s-yr{background:var(--chipb);border-color:var(--chipl);color:var(--chipt)}',
    '#usHub .usTag.s-ty{background:var(--lbg);border-color:var(--lbd);color:var(--lfg)}',
    '#usHub .usTag.s-hy{color:#b07c00;border-color:#e2c37a;background:#fff8e4}',
    '#usHub .usTag.s-sf{font-weight:600;opacity:.85;max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    'body.darkMode #usHub .usTag.s-hy{color:#f0cd6a;background:#3a2f12;border-color:#6d5a24}',
    '#usHub .usStar{margin-left:auto;border:1px solid var(--line);background:var(--p2);border-radius:4px;padding:5px 10px;font-size:12px;font-weight:700;color:var(--mute)}',
    '#usHub .usStar.s-on{background:#fff8e4;border-color:#e2c37a;color:#b07c00}',
    /* Dec 28: Year 2 tools in this bank too: COTE, cross-out and scratch */
    '#usHub .usFlag{margin-left:6px;border:1px solid var(--line);background:var(--p2);border-radius:4px;padding:5px 10px;font-size:12px;font-weight:700;color:var(--mute);cursor:pointer}#usHub .usFlag.s-on{border-color:#d9534f;color:#d9534f}',
    '#usHub .usFlagBox{margin:8px 0 12px;padding:10px 12px;border:1px solid #e3a19a;border-left:4px solid #d9534f;border-radius:8px;background:var(--p2)}#usHub .usFlagBox label{display:block;font-size:13px;font-weight:700;margin-bottom:6px}#usHub .usFlagBox textarea,#usHub .usFlagsPanel textarea{width:100%;box-sizing:border-box;min-height:52px;font:14px/1.4 Arial,Helvetica,sans-serif;padding:8px;border:1px solid var(--line);border-radius:6px;background:var(--p);color:var(--ink)}#usHub .usFlagAct{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '#usHub .usFlagShow{margin:6px 0 10px;font-size:13px;color:#b3261e}body.darkMode #usHub .usFlagShow{color:#f2a49c}#usHub .usFlagShow button{margin-left:8px}',
    '#usHub .usFlagsPanel{margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--p2)}#usHub .usFlagsPanel textarea{min-height:120px;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace}#usHub .usFlagsPanel p{margin:0 0 6px;font-size:13px}',
    '#usHub .usXw{position:relative;display:block}#usHub .usXw>.usOpt{padding-right:46px}',
    '#usHub .usX{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:30px;height:30px;min-height:0;padding:0;border-radius:50%;border:1px solid var(--line);background:var(--p);color:var(--mute);font:700 13px/1 Arial,Helvetica,sans-serif;cursor:pointer;opacity:.75;z-index:2}#usHub .usX:hover,#usHub .usX.s-on{opacity:1;color:#e5484d;border-color:#e5484d}',
    '#usHub .usOpt.s-x{opacity:.45;text-decoration:line-through}',
    '#usHub .usPadT.s-on{border-color:var(--blue);color:var(--blue)}#usHub .usPad{border:1px solid var(--line);border-radius:8px;background:var(--p2);padding:8px;margin:10px 0 12px}#usHub .usPadTools{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 8px}#usHub .usPadTools .usBtn.s-on{border-color:var(--blue);color:var(--blue)}#usHub .usPadTools .usBtn,#usHub .usHints .usBtn{min-height:0;padding:4px 10px;font-size:12.5px;line-height:1.3;border-radius:6px}#usHub .usPadCv{display:block;width:100%;background-color:#2b2f36;background-image:linear-gradient(rgba(255,255,255,.11) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.11) 1px,transparent 1px);background-size:20px 20px;background-position:-1px -1px;border:1px dashed var(--line);border-radius:6px;touch-action:none;cursor:crosshair}#usHub .usPadNote{display:block;width:100%;box-sizing:border-box;margin:8px 0 0;padding:8px;border:1px solid var(--line);border-radius:6px;background:#2b2f36;color:#f3f5fa;font:14px/1.45 Arial,Helvetica,sans-serif;resize:vertical}',
    'body.darkMode #usHub .usStar.s-on{background:#3a2f12;border-color:#6d5a24;color:#f0cd6a}',
    '#usHub .usQ{font:500 17px/1.55 Arial,Helvetica,sans-serif;margin:0 0 14px;color:var(--ink);overflow-wrap:anywhere}',
    '#usHub .usFig{margin:6px 0 13px}#usHub .usFig img,#usHub .usCut img{max-width:100%;height:auto;border-radius:4px;border:1px solid var(--line);background:#fff;display:block;margin-left:auto;margin-right:auto}',
    '#usHub .usOpts{display:block}',
    '#usHub .usChoiceTable{overflow-x:auto;max-width:100%;margin:8px 0}#usHub .usChoiceTable table{border-collapse:collapse;width:100%;text-align:left}#usHub .usChoiceTable th,#usHub .usChoiceTable td{padding:6px;border:1px solid var(--line2);overflow-wrap:anywhere}#usHub .usChoiceTable tbody tr.s-ok{background:var(--okg)}#usHub .usChoiceTable tbody tr.s-bad{background:var(--badg)}#usHub .usChoiceTable tbody tr.s-out{opacity:.45;text-decoration:line-through}#usHub .usChoiceTable [scope=row]{width:1%}#usHub .usChoiceTable .usOpt{padding:4px}',
    '#usHub .usBlock{margin-bottom:8px}',
    '#usHub .usOpt{display:flex !important;gap:12px;align-items:center;text-align:left;border:1px solid var(--line2);background:var(--p);border-radius:2px;padding:11px 13px;min-height:44px;width:100%;font:700 16px/1.4 Arial,Helvetica,sans-serif;color:var(--ink)}',
    '#usHub .usOpt:hover:not(:disabled){background:var(--soft);border-color:var(--blue)}',
    '#usHub .usOpt .s-L{flex:none;width:34px;height:34px;border-radius:3px;display:grid;place-items:center;font:900 16px Arial,Helvetica,sans-serif;background:var(--lbg);border:1px solid var(--lbd);color:var(--lfg)}',
    '#usHub .usOpt:disabled{cursor:default}',
    '#usHub .usOpt.s-ok{border-color:var(--okb);background:var(--okg)}#usHub .usOpt.s-ok .s-L{background:var(--okl);border-color:var(--okl);color:var(--okt)}',
    '#usHub .usOpt.s-bad{border-color:var(--badb);background:var(--badg)}#usHub .usOpt.s-bad .s-L{background:var(--badl);border-color:var(--badl);color:var(--badt)}',
    '#usHub .usOpt.s-dim{opacity:.85}#usHub .usOpt.s-out{opacity:.45;text-decoration:line-through}',
    /* inline per-choice rationale, directly under its own choice */
    '#usHub .usWhy{border-left:4px solid var(--nrl);border-radius:0 0 12px 12px;background:var(--nrb);color:var(--nrt);margin:0 14px 0 58px;padding:10px 14px 12px;font:400 14px/1.5 Arial,Helvetica,sans-serif}',
    '#usHub .rBlocks{min-width:0;overflow-wrap:anywhere}',
    '#usHub .rBlocks p{margin:0 0 .65em}',
    '#usHub .rBlocks ul,#usHub .rBlocks ol{margin:.25em 0 .7em;padding-inline-start:1.55em}',
    '#usHub .rBlocks li+li{margin-top:.28em}',
    '#usHub .rBlocks .rTable{max-width:100%;overflow-x:auto;margin:.5em 0 .7em}',
    '#usHub .rBlocks table{border-collapse:collapse;width:max-content;min-width:100%;max-width:none}',
    '#usHub .rBlocks th,#usHub .rBlocks td{padding:.35em .6em;border:1px solid var(--line);text-align:start;vertical-align:top;white-space:normal;max-width:18rem}',
    '#usHub .rBlocks th{font-weight:700;background:var(--p2);color:var(--ink)}',
    '#usHub .rBlocks>p:last-child,#usHub .rBlocks>ul:last-child,#usHub .rBlocks>ol:last-child,#usHub .rBlocks>.rTable:last-child{margin-bottom:0}',
    '#usHub .usWhy .s-h{font-weight:700;margin-right:6px}',
    '#usHub .usBlock.s-key .usWhy{border-left-color:var(--okln);background:var(--okrb);color:var(--okrt)}',
    '#usHub .usBlock.s-pick .usWhy{border-left-color:var(--badln);background:var(--badrb);color:var(--badrt)}',
    '#usHub .usCut{margin-top:8px}',
    '#usHub .usIdRow{display:flex;gap:8px;flex-wrap:wrap}',
    '#usHub .usHints{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}',
    '#usHub .usHint{flex:1 1 100%;background:var(--p2);border-left:4px solid var(--blue);border-radius:0 8px 8px 0;padding:9px 13px;font-size:14px;color:var(--ink)}',
    '#usHub .usHint b{color:var(--blue)}',
    '#usHub .usFb{margin-top:13px;border-radius:6px;padding:11px 14px;border:1px solid}',
    '#usHub .usFb.s-ok{background:var(--okg);border-color:var(--okb)}#usHub .usFb.s-bad{background:var(--badg);border-color:var(--badb)}',
    '#usHub .usVd{font-weight:900;font-size:14.5px;color:var(--ink)}',
    '#usHub .usAns{font-weight:700;margin-top:6px;color:var(--ink)}',
    /* Dec 30: case breakdown */
    '#usHub .usBd{margin-top:12px;border:1px solid var(--line);border-radius:8px;background:var(--p);padding:12px 14px}',
    '#usHub .usBd>h3{margin:0 0 4px;font:800 15px Arial,Helvetica,sans-serif;color:var(--ink)}#usHub .usBd .bdSub{margin:0 0 10px;font-size:12.5px;color:var(--mute)}',
    '#usHub .bdFlow{display:flex;flex-direction:column;align-items:center;gap:6px;margin:6px 0 14px;padding:10px;border-radius:8px;background:var(--p2);border:1px dashed var(--line)}',
    '#usHub .bdChips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}#usHub .bdChip{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:5px 11px;font-size:12.5px;font-weight:700;background:#e8f1ff;color:#1d4f9c;border:1px solid #b8d0f5}',
    '#usHub .bdChip b{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#1d4f9c;color:#fff;font-size:11px}',
    '#usHub .bdBoxes{align-items:stretch}#usHub .bdBox{background:var(--p);border:1px solid var(--line);border-left:4px solid #4a86d8;border-radius:8px;padding:8px 11px;font-size:13px;line-height:1.5;color:var(--ink)}#usHub .bdBox.k-bg{border-left-color:var(--line);opacity:.85}#usHub .bdBox.k-ask{border-left-color:#e2a72e}#usHub .bdBox.k-trap{border-left-color:#b07c00}#usHub .bdBoxQ{font-style:italic}#usHub .bdBoxQ .bdNum{font-style:normal;margin-right:6px}#usHub .bdBoxN{margin-top:5px;padding-top:5px;border-top:1px dashed var(--line);font-style:normal}#usHub .bdBoxes .bdArrow{align-self:center}#usHub .bdBoxes .bdAns{align-self:center}',
    '#usHub .bdArrow{font-size:20px;line-height:1;color:var(--mute)}#usHub .bdMid{font-size:12.5px;color:var(--ink);text-align:center;max-width:560px}',
    '#usHub .bdAns{border-radius:8px;padding:7px 14px;font-weight:800;font-size:13.5px;background:var(--okg);border:1px solid var(--okb);color:var(--ink);text-align:center}',
    '#usHub .bdList{list-style:none;margin:0;padding:0;display:grid;gap:8px}#usHub .bdSeg{display:grid;grid-template-columns:28px minmax(0,1fr);gap:8px;align-items:start}',
    '#usHub .bdNum{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;font:800 12px Arial,Helvetica,sans-serif;background:var(--p2);border:1px solid var(--line);color:var(--mute)}',
    '#usHub .bdSeg.k-clue .bdNum{background:#1d4f9c;border-color:#1d4f9c;color:#fff}#usHub .bdSeg.k-ask .bdNum{background:#b07c00;border-color:#b07c00;color:#fff}',
    '#usHub .bdTxt{border-left:3px solid var(--line);padding:2px 0 2px 10px}#usHub .bdSeg.k-clue .bdTxt{border-left-color:#4a86d8}#usHub .bdSeg.k-ask .bdTxt{border-left-color:#e2a72e}',
    '#usHub .bdQ{font-size:13.5px;color:var(--ink);font-style:italic}#usHub .bdQ mark{background:#fff2b3;color:inherit;padding:0 2px;border-radius:2px;font-style:normal;font-weight:700}',
    '#usHub .bdTag{display:inline-block;margin:4px 6px 0 0;font:800 10.5px Arial,Helvetica,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:var(--mute)}#usHub .bdSeg.k-clue .bdTag{color:#1d4f9c}#usHub .bdSeg.k-ask .bdTag{color:#b07c00}',
    '#usHub .bdN{font-size:13.5px;color:var(--ink);margin-top:2px}#usHub .bdSeg.k-bg .bdN{color:var(--mute)}',
    '#usHub .usQ.usQbd{display:flex;gap:6px;align-items:flex-start}#usHub .usQbd .bdInline{flex:1;min-width:0}#usHub .bdP{margin:0 0 4px}#usHub .bdS.k-clue{background:rgba(74,134,216,.12);border-radius:4px;padding:1px 3px}#usHub .bdS.k-trap{background:rgba(176,124,0,.10);border-radius:4px;padding:1px 3px}#usHub .bdS mark{background:#fff2b3;color:inherit;padding:0 2px;border-radius:2px;font-weight:700}',
    '#usHub .bdS .bdNum{display:inline-grid;width:18px;height:18px;font-size:10.5px;margin-right:5px;vertical-align:1px}#usHub .bdS.k-clue .bdNum{background:#1d4f9c;border-color:#1d4f9c;color:#fff}#usHub .bdS.k-ask .bdNum{background:#b07c00;border-color:#b07c00;color:#fff}#usHub .bdS.k-trap .bdNum{background:#8a5a00;border-color:#8a5a00;color:#fff}',
    '#usHub .bdNote{margin:2px 0 10px 4px;padding:5px 10px;border-left:3px solid #4a86d8;background:var(--p2);border-radius:0 6px 6px 0;font-size:13px;line-height:1.45;color:var(--ink);font-weight:400}#usHub .bdNote.k-ask{border-left-color:#e2a72e}#usHub .bdNote.k-trap{border-left-color:#b07c00}#usHub .bdNote .bdTag{display:block;margin:0 0 1px}#usHub .bdNote.k-clue .bdTag{color:#1d4f9c}#usHub .bdNote.k-ask .bdTag{color:#b07c00}',
    'body.darkMode #usHub .bdS mark{background:#5a4a12;color:#fff}body.darkMode #usHub .bdNote.k-clue .bdTag{color:#8db8f0}',
    '#usHub .bdFlowH{align-self:flex-start;font:800 11px Arial,Helvetica,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--mute)}#usHub .bdMid{background:var(--p);border:1px solid var(--line);border-radius:8px;padding:7px 10px;text-align:left;width:100%;max-width:600px;font-size:13px;line-height:1.45}#usHub .bdStepN{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#6b4fbf;color:#fff;font:800 10.5px Arial,Helvetica,sans-serif;margin-right:6px;vertical-align:1px}',
    '#usHub .bdOut{width:100%;max-width:600px;margin-top:8px;border-top:1px dashed var(--line);padding-top:6px}#usHub .bdOutH{font:800 11px Arial,Helvetica,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--mute);margin-bottom:3px}#usHub .bdOutR{font-size:12.5px;line-height:1.4;color:var(--ink);margin:2px 0}#usHub .bdOutR b{display:inline-grid;place-items:center;min-width:18px;height:18px;border-radius:4px;background:var(--badg);margin-right:5px;font-size:11px}',
    '#usHub .usBkF{gap:6px}#usHub .usBkB{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);background:var(--p);color:var(--mute);border-radius:999px;padding:3px 9px 3px 4px;font:600 11.5px Arial,Helvetica,sans-serif;cursor:pointer;opacity:.55}#usHub .usBkB.s-on{opacity:1;color:var(--ink);border-color:var(--lbd,#8ab4ff)}#usHub .usBkB b{pointer-events:none}#usHub .usHL .usSwap.usSetSwap,#usHub .usSetSwap{display:none!important}',
    '#usHub .bdU{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:2px;font-weight:700}#usHub .bdLegs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 2px}#usHub .bdLeg{font-size:11.5px;font-weight:700;padding:1px 8px;border-radius:999px;border:1px solid currentColor}#usHub .bdRow .bdTag{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}#usHub .bdRow.k-clue.c-h .bdL{background:rgba(74,134,216,.13)}#usHub .bdRow.c-h .bdR{border-left-color:#4a86d8}#usHub .bdRow.c-h .bdTag,#usHub .bdLeg.c-h{color:#4a86d8}#usHub .bdRow.c-h .bdU{text-decoration-color:#4a86d8}#usHub .bdRow.k-clue.c-e .bdL{background:rgba(46,158,106,.13)}#usHub .bdRow.c-e .bdR{border-left-color:#2e9e6a}#usHub .bdRow.c-e .bdTag,#usHub .bdLeg.c-e{color:#2e9e6a}#usHub .bdRow.c-e .bdU{text-decoration-color:#2e9e6a}#usHub .bdRow.k-clue.c-l .bdL{background:rgba(138,92,214,.13)}#usHub .bdRow.c-l .bdR{border-left-color:#8a5cd6}#usHub .bdRow.c-l .bdTag,#usHub .bdLeg.c-l{color:#8a5cd6}#usHub .bdRow.c-l .bdU{text-decoration-color:#8a5cd6}#usHub .bdRow.k-clue.c-i .bdL{background:rgba(208,103,42,.13)}#usHub .bdRow.c-i .bdR{border-left-color:#d0672a}#usHub .bdRow.c-i .bdTag,#usHub .bdLeg.c-i{color:#d0672a}#usHub .bdRow.c-i .bdU{text-decoration-color:#d0672a}#usHub .bdRow.k-clue.c-p .bdL{background:rgba(194,65,122,.13)}#usHub .bdRow.c-p .bdR{border-left-color:#c2417a}#usHub .bdRow.c-p .bdTag,#usHub .bdLeg.c-p{color:#c2417a}#usHub .bdRow.c-p .bdU{text-decoration-color:#c2417a}#usHub .bdRow.k-trap .bdU{text-decoration-color:#b07c00}#usHub .bdRow.k-ask .bdU{text-decoration-color:#e2a72e}',
    'body.darkMode #usHub .bdRow.k-clue.c-h .bdL{background:rgba(74,134,216,.24)}body.darkMode #usHub .bdRow.c-h .bdTag,body.darkMode #usHub .bdLeg.c-h{color:#8db8f0}body.darkMode #usHub .bdRow.c-h .bdU{text-decoration-color:#8db8f0}body.darkMode #usHub .bdRow.c-h .bdR{border-left-color:#8db8f0}body.darkMode #usHub .bdRow.k-clue.c-e .bdL{background:rgba(46,158,106,.24)}body.darkMode #usHub .bdRow.c-e .bdTag,body.darkMode #usHub .bdLeg.c-e{color:#7fd6a8}body.darkMode #usHub .bdRow.c-e .bdU{text-decoration-color:#7fd6a8}body.darkMode #usHub .bdRow.c-e .bdR{border-left-color:#7fd6a8}body.darkMode #usHub .bdRow.k-clue.c-l .bdL{background:rgba(138,92,214,.24)}body.darkMode #usHub .bdRow.c-l .bdTag,body.darkMode #usHub .bdLeg.c-l{color:#c3a6f5}body.darkMode #usHub .bdRow.c-l .bdU{text-decoration-color:#c3a6f5}body.darkMode #usHub .bdRow.c-l .bdR{border-left-color:#c3a6f5}body.darkMode #usHub .bdRow.k-clue.c-i .bdL{background:rgba(208,103,42,.24)}body.darkMode #usHub .bdRow.c-i .bdTag,body.darkMode #usHub .bdLeg.c-i{color:#f2a77a}body.darkMode #usHub .bdRow.c-i .bdU{text-decoration-color:#f2a77a}body.darkMode #usHub .bdRow.c-i .bdR{border-left-color:#f2a77a}body.darkMode #usHub .bdRow.k-clue.c-p .bdL{background:rgba(194,65,122,.24)}body.darkMode #usHub .bdRow.c-p .bdTag,body.darkMode #usHub .bdLeg.c-p{color:#f08cb8}body.darkMode #usHub .bdRow.c-p .bdU{text-decoration-color:#f08cb8}body.darkMode #usHub .bdRow.c-p .bdR{border-left-color:#f08cb8}',
    '#usHub .bdAnn{display:flex;flex-direction:column;gap:6px}#usHub .bdRow{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;border-radius:6px}#usHub .bdRow .bdL{font:inherit}#usHub .bdRow .bdR{font-size:13.5px;line-height:1.45;font-weight:400;color:var(--ink);padding:6px 10px;border-left:3px solid #4a86d8;background:var(--p2);border-radius:0 6px 6px 0}#usHub .bdRow .bdR:empty{display:none}#usHub .bdRow.k-clue .bdL{background:rgba(74,134,216,.12);border-radius:4px;padding:2px 5px}#usHub .bdRow.k-trap .bdL{background:rgba(176,124,0,.10);border-radius:4px;padding:2px 5px}#usHub .bdRow.k-ask .bdR{border-left-color:#e2a72e}#usHub .bdRow.k-trap .bdR{border-left-color:#b07c00}#usHub .bdRow.k-plain .bdL{color:var(--mute)}#usHub .bdRow mark{background:#fff2b3;color:#1b1b2b;padding:0 2px;border-radius:2px;font-weight:700}#usHub .bdRow .bdTag{display:block;margin:0 0 2px}@container (min-width:640px){#usHub .bdRow{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:12px;align-items:start}#usHub .bdRow.k-plain{grid-template-columns:minmax(0,1fr)}}',
    '#usHub .bdTake{margin-top:10px;padding:8px 10px;border-radius:6px;background:var(--p2);font-size:13.5px;color:var(--ink)}',
    'body.darkMode #usHub .bdChip{background:#17325c;color:#cfe0ff;border-color:#2f5a96}body.darkMode #usHub .bdQ mark{background:#5a4a12;color:#fff}',
    '#usHub .usRat{margin-top:8px;font-size:14px;color:var(--ink)}#usHub .usRat .s-h{font-weight:700;color:var(--mute);margin-right:6px}',
    '#usHub .usXp{margin-top:10px;font-size:14px;background:var(--p2);border:1px solid var(--line);border-radius:6px;padding:10px 12px;color:var(--ink)}',
    /* justified stems, per-choice rationales and the full rationale */
    '#usHub .usQ,#usHub .usWhy,#usHub .usXp,#usHub .usRat{text-align:justify;text-justify:inter-word;-webkit-hyphens:auto;hyphens:auto}',
    '#usHub .usXp summary{cursor:pointer;font-weight:700;color:var(--blue)}',
    '#usHub .usNav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;position:relative;z-index:16;transform:translateY(var(--bm-nav-y,0px));background:var(--p);border:1px solid var(--line);border-radius:8px;padding:8px 10px max(8px,env(safe-area-inset-bottom,0px));box-sizing:border-box}',
    '#usHub .usNav[data-bm-docked]{box-shadow:0 -5px 16px rgba(0,0,0,.28)}',
    '#usHub .usNb{border:1px solid var(--blue2);background:var(--blue2);color:#fff;border-radius:4px;padding:9px 18px;font-weight:700;min-height:42px}',
    '#usHub .usNb:hover:not(:disabled){filter:brightness(1.1)}',
    '#usHub .usNb:disabled{opacity:.35;cursor:default}',
    '#usHub .usCtr{font-weight:700;color:var(--mute);font-size:13.5px}',
    '#usHub .usEmpty{text-align:center;color:var(--mute);padding:28px 0}',
    '#usHub .usGridBox{background:var(--p);border:1px solid var(--line);border-radius:6px;padding:11px}',
    '#usHub .usGh{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute);font-weight:700;margin-bottom:8px}',
    '#usHub .usGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:5px;max-height:240px;overflow-y:auto;overflow-x:hidden;padding:2px;scrollbar-color:var(--line2) var(--p);scrollbar-width:thin}',
    '#usHub .usSq{width:100%;padding:0;line-height:30px;text-align:center;border:1px solid var(--line);background:var(--p2);border-radius:3px;height:32px;font-size:11.5px;font-weight:700;color:var(--mute)}',
    /* Dec 29: answered squares are green or red in every set, as in Year 2; ungraded study items still stay out of scores */
    '#usHub .usSq.s-ok{background:#2f855a;border-color:#2f855a;color:#fff} #usHub .usSq.s-bad{background:#c2414b;border-color:#c2414b;color:#fff}#usHub .usSq.s-seen{background:var(--lbg);border-color:var(--blue);color:var(--lfg)}',
    '#usHub .usSq.s-st{box-shadow:inset 0 -3px 0 #e0a92a}',
    '#usHub .usSq.s-cur{outline:2px solid var(--blue);outline-offset:1px;color:var(--blue)}',
    '#usHub .usLegend{margin:12px 0 4px;background:var(--p);border:1px solid var(--line);border-radius:6px;padding:11px 13px;font-size:12.5px;color:var(--mute);display:grid;gap:5px}',
    '#usHub .usLegend kbd{font:700 11.5px Arial,sans-serif;border:1px solid var(--line);border-bottom-width:2px;border-radius:3px;padding:1px 6px;color:var(--ink);background:var(--p2)}',
    '#usHub strong{font-weight:700;color:var(--ink)}#usHub u{text-underline-offset:3px}',
    '#usHub .k-red{color:#c2414b}#usHub .k-green{color:#2f855a}#usHub .k-blue{color:#2a6db0}#usHub .k-purple{color:#7a4fbd}#usHub .k-orange{color:#b86a16}#usHub .k-gold{color:#9a7a12}',
    'body.darkMode #usHub .k-red{color:#ff9b9b}body.darkMode #usHub .k-green{color:#8be0ac}body.darkMode #usHub .k-blue{color:#9cc8f5}body.darkMode #usHub .k-purple{color:#cfa8ff}body.darkMode #usHub .k-orange{color:#ffb878}body.darkMode #usHub .k-gold{color:#f5c542}',
    '#usHub .usLoad{background:var(--p);border:1px solid var(--line);border-radius:6px;padding:24px;text-align:center;color:var(--mute);margin-top:12px}',
    /* home page: Pharmacology finals launcher above the Year 2 subjects */
    '.usHome{display:flex;align-items:center;gap:13px;width:100%;text-align:left;margin:0 0 14px;padding:13px 16px;border:1px solid #34539b;border-radius:6px;background:linear-gradient(135deg,#0f2f57,#34539b);color:#fff;cursor:pointer;font:15px/1.4 Arial,Helvetica,sans-serif}',
    '.usHome:hover{filter:brightness(1.12)}',
    '.usHome .usGlyph{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,255,255,.45);font-size:17px}',
    '.usHome b{display:block;font-size:17px;font-weight:700}',
    '.usHome small{display:block;color:rgba(255,255,255,.82);font-size:12.5px;margin-top:2px}',
    '.usHome .usGo{margin-left:auto;font-size:19px}',
    '@media (prefers-reduced-motion:reduce){#usHub *{transition:none!important;animation:none!important}}',
    '#usHub .usMore{opacity:.78;font-style:italic;font-weight:600}',
    '#usHub.usHubHome{margin-top:18px}',
    '#usHub .usStats{display:grid;gap:16px}',
    '#usHub .usRings{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}',
    '#usHub .usRing{position:relative;display:grid;justify-items:center;gap:4px;padding:14px 8px;border:1px solid var(--line);border-radius:6px;background:var(--p2)}',
    '#usHub .usRing svg{width:92px;height:92px;transform:rotate(-90deg)}',
    '#usHub .usRingBg{fill:none;stroke:var(--line);stroke-width:8}',
    '#usHub .usRingFg{fill:none;stroke:var(--gold,#c9a84a);stroke-width:8;stroke-linecap:round;transition:stroke-dashoffset .5s ease}',
    '#usHub .usRingT{position:absolute;top:28px;display:grid;justify-items:center;line-height:1.1;pointer-events:none}',
    '#usHub .usRingT b{font-size:21px}',
    '#usHub .usRingT span{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--dim)}',
    '#usHub .usRing small{color:var(--dim);font-size:11.5px;text-align:center}',
    '#usHub .usStatGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}',
    '#usHub .usStatBox{border:1px solid var(--line);border-radius:6px;background:var(--p2);padding:14px}',
    '#usHub .usStatBox h4{margin:0 0 10px;font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:var(--dim)}',
    '#usHub .usNote{margin:0;color:var(--dim);font-size:13px;line-height:1.5}',
    '#usHub .usTbl{width:100%;border-collapse:collapse;font-size:13px}',
    '#usHub .usTbl td{padding:5px 6px;border-top:1px solid var(--line)}',
    '#usHub .usTbl tr:first-child td{border-top:0}',
    '#usHub .usDim{color:var(--dim);text-align:right}',
    '#usHub .usBars{list-style:none;margin:0;padding:0;display:grid;gap:8px}',
    '#usHub .usBars li{display:grid;grid-template-columns:1fr 84px 42px;align-items:center;gap:9px;font-size:12.5px}',
    '#usHub .usBarL{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#usHub .usMeter{height:7px;border-radius:4px;background:var(--line);overflow:hidden}',
    '#usHub .usMeter i{display:block;height:100%;background:var(--gold,#c9a84a)}',
    '#usHub .usBarN{text-align:right;color:var(--dim);font-variant-numeric:tabular-nums}',
    '#usHub .usBtn.s-go{margin-top:10px}',
    '#usHub .usBarsWide li{grid-template-columns:1fr 150px 46px 40px}',
    '#usHub .usReps{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}',
    '#usHub .usRep{width:100%;display:grid;grid-template-columns:38px 1fr 110px 150px;align-items:center;gap:10px;text-align:left;padding:8px 10px;border:1px solid var(--line);border-radius:5px;background:var(--p2);color:var(--ink);font:inherit;font-size:12.5px;cursor:pointer}',
    '#usHub .usRep:hover{border-color:var(--gold,#c9a84a)}',
    '#usHub .usRepN{font-weight:800;color:var(--gold,#c9a84a)}',
    '#usHub .usRepT{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#usHub .usRepY,#usHub .usRepL{color:var(--dim);font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '@media(max-width:640px){#usHub .usRep{grid-template-columns:34px 1fr}#usHub .usRepY,#usHub .usRepL{display:none}#usHub .usBarsWide li{grid-template-columns:1fr 84px 42px}#usHub .usBarsWide li .usBarN:last-child{display:none}}',
    '@media(max-width:640px){#usHub .usRings{grid-template-columns:1fr}#usHub .usStatGrid{grid-template-columns:1fr}}',
    '#usHub .usSwap{display:inline-flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--dim)}',
    '#usHub .usSwap select{font:inherit;font-size:13px;text-transform:none;letter-spacing:0;padding:6px 10px;border-radius:4px;border:1px solid var(--line);background:var(--p2);color:var(--ink);max-width:260px}',
    '#usHub .sxOl{margin:10px 0 8px;border:1px solid var(--line);border-radius:6px;background:var(--p);overflow:hidden}#usHub .sxOlTog{display:flex;justify-content:space-between;width:100%;text-align:left;background:none;border:0;padding:9px 12px;font:700 13px Arial,Helvetica,sans-serif;color:var(--ink);cursor:pointer}#usHub .sxOlL,#usHub .sxOlCs{list-style:none;margin:0;padding:0}#usHub .sxOlL{max-height:42vh;overflow:auto;-webkit-overflow-scrolling:touch;border-top:1px solid var(--line)}#usHub .sxOlLi+.sxOlLi{border-top:1px solid var(--line)}#usHub .sxOlLes,#usHub .sxOlC{display:flex;align-items:center;gap:8px;width:100%;background:none;border:0;text-align:left;font:inherit;color:var(--ink);cursor:pointer;min-height:40px}#usHub .sxOlLes{padding:7px 12px;font-weight:700;font-size:14px}#usHub .sxOlLi.s-cur>.sxOlLes{color:var(--blue)}#usHub .sxOlCar{flex:none;width:1em;color:var(--mute)}#usHub .sxOlC{padding:5px 12px 5px 34px;font-size:13px;color:var(--mute);border-left:3px solid transparent}#usHub .sxOlC.s-cur{color:var(--ink);font-weight:700;background:var(--p2);border-left-color:var(--blue)}#usHub .sxOlC.s-done .sxOlP{color:var(--okln);font-weight:700}#usHub .sxOlC.s-part .sxOlP{color:var(--blue)}#usHub .sxOlN{flex:none;min-width:1.7em;color:var(--mute);font-weight:700}#usHub .sxOlT{flex:1;min-width:0}#usHub .sxOlP{flex:none;font-size:12px;color:var(--mute)}#usHub .sxOlBar{flex:none;width:56px;height:5px;border-radius:3px;background:var(--line);overflow:hidden;display:block}#usHub .sxOlBar b{display:block;height:100%;background:var(--blue)}#usHub .sxOlGrp{padding:7px 12px 2px 34px;font:700 10.5px Arial,Helvetica,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--mute)}#usHub .sxOlShift{position:sticky;top:0;z-index:1;padding:7px 12px 5px;font:700 11px Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--blue);background:var(--p2);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}#usHub .sxOlShift:first-child{border-top:0}#usHub .sxOl .sxOlShift{top:-5px;padding:12px 12px 7px;font-size:12px;letter-spacing:.07em;color:#a9c1ff;background:linear-gradient(rgba(90,130,255,.22),rgba(90,130,255,.22)),var(--p2);border-left:3px solid var(--blue);box-shadow:0 2px 6px rgba(0,0,0,.35)}',
    '#usHub .sxOlLes,#usHub .sxOlC{flex-wrap:wrap;row-gap:4px}#usHub .sxOlLes .sxOlBar,#usHub .sxOlC .sxOlBar{order:9;flex:0 0 calc(100% - 1.7em - 8px);width:auto;height:5px;margin:0 0 2px calc(1.7em + 8px)}#usHub .sxOlLes .sxOlBar{flex-basis:calc(100% - 2.7em - 16px);margin-left:calc(2.7em + 16px);height:7px}#usHub .sxOlBar.s-prog b{background:var(--blue)}#usHub .sxOlBar.s-fix b{background:#e0a030}#usHub .sxOlBar.s-ok b{background:#2fb36f}#usHub .sxOlC.s-fixme .sxOlP{color:#d08a14;font-weight:700}#usHub .sxOlC.s-done .sxOlP{color:#2fb36f}',
    '#usHub .sxOlKey{display:flex;flex-wrap:wrap;gap:4px 12px;padding:0 12px 8px;font:600 11px Arial,Helvetica,sans-serif;color:var(--mute)}#usHub .sxOlKey span{display:inline-flex;align-items:center;gap:5px}#usHub .sxOlKey i{display:inline-block;width:14px;height:6px;border-radius:3px}#usHub .sxOlKey .s-prog{background:var(--blue)}#usHub .sxOlKey .s-fix{background:#e0a030}#usHub .sxOlKey .s-ok{background:#2fb36f}#usHub .sxOl.s-shut .sxOlKey{display:none}',
    '#usHub .sxHyC{display:inline-flex;gap:3px;flex:none;align-items:center}#usHub .sxHyC b,#usHub .sxOlKey b{display:inline-block;min-width:1.9em;text-align:center;font:700 10px/16px Arial,Helvetica,sans-serif;border-radius:8px;color:#fff;padding:0 4px}#usHub .sxHyC b.s-29,#usHub .sxOlKey b.s-29{background:#e8590c}#usHub .sxHyC b.s-28,#usHub .sxOlKey b.s-28{background:#1098ad}#usHub .sxHyC b.s-emp,#usHub .sxOlKey b.s-emp{background:none;min-width:0;padding:0;font-size:12px}#usHub .sxClName .sxHyC{margin-left:8px;vertical-align:2px}#usHub .sxClKey{display:flex;flex-wrap:wrap;gap:4px 12px;margin:-3px 0 9px;font:600 11px Arial,Helvetica,sans-serif;color:var(--mute)}#usHub .sxClKey i{display:inline-block;width:14px;height:4px;border-radius:2px;margin-right:5px;vertical-align:middle}',
    '#usHub .sxHyC b.s-qb,#usHub .sxOlKey b.s-qb{background:#2f6fd6}#usHub .sxHyC b.s-nb,#usHub .sxOlKey b.s-nb{background:#8a4fd0}#usHub .sxHyC b.s-mr,#usHub .sxOlKey b.s-mr{background:#23905a}#usHub .usTag.usBkTag{display:inline-flex;gap:6px;align-items:center;font-weight:700}#usHub .sxOl .sxOlKey.usBkKey{padding-top:2px}#usHub .usSq.usSqBk{border-top-width:3px}#usHub .usSq.usSqBk.s-bqb{border-top-color:#2f6fd6}#usHub .usSq.usSqBk.s-bnb{border-top-color:#8a4fd0}#usHub .usSq.usSqBk.s-bmr{border-top-color:#23905a}',
    '#usHub .usCard{container-type:inline-size}#usHub .sxSbWrap{display:flex;flex-direction:column}#usHub .sxSbMain{min-width:0}#usHub .sxSbSide .sxOl{margin:0 0 12px}#usHub .sxOl.s-shut .sxOlL{display:none}#usHub .sxSbSide .sxOlLes .sxOlT{white-space:normal}@container (min-width:640px){#usHub .sxSbWrap{display:grid;grid-template-columns:clamp(230px,32%,340px) minmax(0,1fr);grid-template-areas:"side main";gap:16px;align-items:stretch}#usHub .sxSbMain{grid-area:main}#usHub .sxSbSide{grid-area:side;min-width:0}#usHub .sxSbSide .sxOl{position:sticky;top:10px;margin:0;display:flex;flex-direction:column;max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px)}#usHub .sxSbSide .sxOl.s-shut .sxOlL,#usHub .sxSbSide .sxOlL{display:block;max-height:none;flex:1 1 auto;min-height:0}#usHub .sxSbSide .sxOlTog{pointer-events:none;cursor:default}#usHub .sxSbSide .sxOlCaret{display:none}#usHub .sxSbSide .sxOlLes{font-size:13px;padding:7px 10px}#usHub .sxSbSide .sxOlC{padding:5px 10px 5px 26px;font-size:12.5px}#usHub .sxSbSide .sxOl.s-shut .sxOlKey{display:flex}#usHub .sxSbSide .sxOlKey{padding:0 10px 8px}#usHub .sxSbSide .sxOlT{overflow-wrap:anywhere}#usHub .sxSbSide .sxOlGrp{padding-left:26px}}',
    '#usHub .sxCl{border:1px solid var(--line);background:var(--p2);border-radius:8px;padding:12px 14px;margin:0 0 12px}#usHub .sxClTop{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;justify-content:space-between}#usHub .sxClLes{font-weight:700;color:var(--gold,#c9a84a);font-size:14px}#usHub .sxClMeta,#usHub .sxClSub{font-size:12px;color:var(--mute)}#usHub .sxClName{font-weight:700;font-size:16px;line-height:1.35;color:var(--ink);margin:4px 0 8px}#usHub .sxClProg{height:5px;border-radius:3px;background:var(--line);overflow:hidden;margin:0 0 5px}#usHub .sxClProg i{display:block;height:100%;background:var(--okln,#45c97a)}',
    '#usHub .sxOl .sxOlL{padding:4px 0}#usHub .sxOl .sxOlLi{margin:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--p2);overflow:hidden}#usHub .sxOl .sxOlLi+.sxOlLi{border-top:1px solid var(--line)}#usHub .sxOl .sxOlLi.s-cur{border-color:var(--blue);box-shadow:0 0 0 1px var(--blue)}#usHub .sxOl .sxOlLes{padding:8px 10px 6px}#usHub .sxOl .sxOlLes .sxOlK{flex:0 0 100%;order:-1;margin:0 0 -2px calc(1em + 8px);font:700 10px/1.2 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}#usHub .sxOl .sxOlLi.s-cur .sxOlLes .sxOlK{color:var(--blue)}#usHub .sxOl .sxOlLes .sxOlT{font-size:14px}#usHub .sxOl .sxOlCs{position:relative;margin:2px 8px 8px 20px;padding:2px 0;border-left:2px solid var(--line);background:transparent;border-radius:0 6px 6px 0}#usHub .sxOl .sxOlCs .sxOlC{position:relative;padding:6px 8px 6px 22px;border-left:0;font-size:12.5px;min-height:36px}#usHub .sxOl .sxOlCs .sxOlC::before{content:"";position:absolute;left:0;top:18px;width:14px;height:2px;background:var(--line)}#usHub .sxOl .sxOlCs .sxOlC.s-cur{background:var(--p2);border-radius:0 6px 6px 0}#usHub .sxOl .sxOlCs .sxOlC.s-cur::before{background:var(--blue);height:3px}#usHub .sxOl .sxOlCs .sxOlC.s-cur::after{content:"";position:absolute;left:-2px;top:0;bottom:0;width:2px;background:var(--blue)}#usHub .sxOl .sxOlCs .sxOlN{min-width:2.3em;font-size:11px}#usHub .sxOl .sxOlCs .sxOlBar{margin-left:calc(2.3em + 8px);flex-basis:calc(100% - 2.3em - 8px);height:4px}#usHub .sxClLes .sxClK,#usHub .sxClName .sxClK{display:inline-block;font:700 10px/1.6 Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;border-radius:4px;padding:0 6px;margin-right:6px;vertical-align:2px}#usHub .sxClLes .sxClK{background:var(--gold,#c9a84a);color:#1b1b2b}#usHub .sxClName .sxClK{background:var(--blue);color:#fff}#usHub .sxClName{padding-left:12px;border-left:3px solid var(--blue);margin-left:2px}',
    '#usHub .sxOl .sxOlCs .sxOlC{align-items:flex-start;row-gap:3px}#usHub .sxOl .sxOlCs .sxOlN{line-height:1.35;padding-top:1px}#usHub .sxOl .sxOlCs .sxOlT,#usHub .sxSbSide .sxOl .sxOlCs .sxOlT{flex:1 1 calc(100% - 2.3em - 8px);min-width:0;line-height:1.35;overflow-wrap:normal;word-break:normal;hyphens:none}#usHub .sxOl .sxOlCs .sxHyC{margin-left:calc(2.3em + 8px)}#usHub .sxOl .sxOlCs .sxOlP{margin-left:auto;align-self:center}#usHub .sxOl .sxOlCs .sxHyC+.sxOlP{margin-left:auto}#usHub .sxOl .sxOlCs .sxOlT+.sxOlP{margin-left:calc(2.3em + 8px)}',
    '#usHub .sxCr{margin:4px 0 10px;padding:10px 12px;border:1px solid var(--line);border-radius:6px;background:var(--p2)}#usHub .sxCrHd{font-weight:700;margin-bottom:6px}#usHub .sxCrGo{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#usHub .sxCrGo .usBtn{padding:3px 10px;font-size:11.5px;min-height:26px;line-height:18px;border-radius:999px}#usHub .sxCrPast{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:12.5px;color:var(--mute);margin:4px 0}#usHub .sxCrR{padding:1px 7px;border-radius:10px;border:1px solid var(--line);white-space:nowrap}#usHub .sxCrR.s-ok{color:#2fb36f;border-color:#2fb36f}',
    '#usHub .sxClDots{display:flex;flex-wrap:wrap;gap:5px;margin:9px 0}#usHub .sxClDots .usSq{width:34px;flex:0 0 34px}#usHub .sxClNav{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}#usHub .sxClSel{display:flex;flex-direction:column;gap:2px;flex:1 1 14rem;min-width:0;font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}#usHub .sxClSel select{width:100%;min-width:0;max-width:100%;padding:7px;border:1px solid var(--line);border-radius:5px;background:var(--p);color:var(--ink);font:inherit;font-size:13px;font-weight:400;text-transform:none;letter-spacing:normal}#usHub .sxClBtns{display:flex;gap:6px;flex:1 1 100%}#usHub .sxClBtns .usBtn{flex:1 1 0}',
    '#usHub .usWorkspaceNav,#usHub .usBar,#usHub .usTabs,#usHub .usFiltBar,#usHub #usStudy,#usHub #usResourcePanel{display:none!important}#usHub .usHL p.usSubLine{margin:4px 0 0}',
    /* Lessons and concepts occupy the side column; only the question footer follows the viewport. */
    '@container (min-width:640px){#usHub .sxSbSide{position:relative;min-height:460px}#usHub .sxSbSide .sxOl{position:absolute!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;max-height:none!important;margin:0!important;transform:none!important}#usHub .sxSbSide .sxOl .sxOlL{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain}}',
    '#usHub .usCard{container-type:inline-size}#usHub .sxClDots .usSq{width:34px;height:32px;flex:0 0 34px;line-height:30px;padding:0}#usHub .sxCl .usBtn{flex:1 1 0}#usHub .sxClBtns{display:flex;gap:6px}#usHub .usNavSide .usCtr{font-size:12px}',
  ].join('\n');
  var style = document.createElement('style');
  style.id = 'usHubStyle';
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
  function rich(s) {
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
  /* Rationale-only blocks. Text still passes through the existing escaping
     and inline emphasis renderer; supplied HTML never becomes a table/list. */
  function rationaleRich(value) {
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
  function plain(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/\*\*/g, ''); }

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
    NBMSOM_COMPLETE: 'Imported practice record',
    MOCK_RECALLS_RECON: 'Original practice reconstruction',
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
    if (GENERATED_CAT[cat]) return false;
    var tbl = String(q && q.sourceTable || '').trim().toUpperCase();
    if (GENERATED_TABLE[tbl]) return false;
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
  function yearOf(q) { return String(q.discipline || 'USMLE');
    var n = batchFrom(q.batchYear) || batchFrom(q.samplexBatch) || batchFrom(q.sourceYearBatch);
    return n ? 'Batch ' + n : 'Batch unknown';
  }
  function yearRank(y) { var m = String(y).match(/\d{4}/); return m ? +m[0] : -1; }
  /* A question belongs to the shift of its lesson, as set in the subject's
     lesson catalog, not the shift of the exam it was taken from: finals and
     compiled exams re-ask earlier lessons, and tagging those by the exam put
     1st-shifting lessons under 2nd shifting. The exam's shift is only the
     fallback for a question no catalog lesson claims. */
  function ordShift(n) { n = parseInt(n, 10); return n === 1 ? '1st shifting' : n === 2 ? '2nd shifting' : n === 3 ? '3rd shifting' : n > 3 ? n + 'th shifting' : ''; }
  function shiftOf(q) {
    var id = lessonIdOf(q);
    var byLesson = id && LESSH[id] ? ordShift(LESSH[id]) : '';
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
  function examLabel(text) { return String(text == null ? '' : text).trim();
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

  /* The file a question was transcribed from. Titles arrive as raw filenames,
     so the extension and the "compressed"/"done" bookkeeping are trimmed and
     the variants of one scan collapse to a single entry. */
  function sourceFile(t) {
    var s = String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
    if (!s) return 'Source not recorded';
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

  function prep(raw, i) {
    var q = raw;
    var letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'].filter(function (l) { return q.choices && String(q.choices[l] || '').trim(); });
    var ty = typeOf(q);
    var open = !letters.length;
    var key = String(q.correctAnswer || '').trim();
    if (!open && !/^[A-K]$/.test(key.toUpperCase())) {
      var hit = letters.filter(function (l) { return plain(q.choices[l]).trim().toLowerCase() === key.toLowerCase(); })[0];
      key = hit || key.charAt(0).toUpperCase();
    } else if (!open) key = key.toUpperCase();
    var imgs = q.referenceImages || [];
    var choiceCut = {}, figure = [];
    imgs.forEach(function (im) {
      if (!im || !im.fileId) return;
      var t = String(im.imageType || ''), L = String(im.choiceLetter || '').toUpperCase();
      if (/QUESTION_FIGURE/.test(t)) figure.push(im.fileId);
      else if (L && !choiceCut[L] && /CUTOUT|RATIONALE/.test(t)) choiceCut[L] = im.fileId;
    });
    if (!open && key && !choiceCut[key]) {
      var ans = imgs.filter(function (im) { return im && im.fileId && !im.choiceLetter && /ANSWER_CUTOUT|HIGHLIGHTED_CUTOUT|TRANS_RATIONALE/.test(String(im.kind) + String(im.imageType)); })[0];
      if (ans) choiceCut[key] = ans.fileId;
    }
    if (q.imageFileId) figure.unshift(q.imageFileId);
    return {
      id: String(q.id), raw: q, o: i, ty: ty, open: open, letters: letters, key: key,
      yr: yearOf(q), sh: shiftOf(q), tp: lessonName(q),
      src: SRC[String(q.questionBankCategory || '').toUpperCase()] || 'Other',
      sf: sourceFile(q.sourceTitle || q.sourceFile || q.sourceId),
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
  function readAll(db, subj) {
    return new Promise(function (res) {
      try {
        var r = db.transaction('q').objectStore('q').getAll(range(subj));
        r.onsuccess = function () { res((r.result || []).map(function (x) { return x && x.q; }).filter(Boolean)); };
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
  var LES = {}, LESSH = {}, LESAL = {}, lesLoaded = {};
  function alKey(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function seedLessons(subj) {
    if (lesLoaded[subj]) return Promise.resolve();
    var run = bridge();
    if (!run) { lesLoaded[subj] = 1; return Promise.resolve(); }
    return new Promise(function (resolve) {
      var done = false;
      var fin = function () { if (!done) { done = true; lesLoaded[subj] = 1; resolve(); } };
      setTimeout(fin, 8000);
      try {
        run.withSuccessHandler(function (rows) {
          (rows || []).forEach(function (l) {
            var id = String(l && l.id || '').trim(), lb = String(l && l.label || '').trim();
            if (id && lb) LES[id] = lb;
            if (id && l.shifting) LESSH[id] = l.shifting;
            if (id) [lb].concat(l.aliases || []).forEach(function (a) { var k = alKey(a); if (k && !LESAL[k]) LESAL[k] = id; });
          });
          fin();
        }).withFailureHandler(fin).getSubjectLessons(subj, token());
      } catch (e) { fin(); }
    });
  }
  /* The catalog lesson a question belongs to: its lessonId, or else a catalog
     lesson whose name or alias matches its lesson label, topic or lecture. */
  function lessonIdOf(q) {
    var id = String(q && q.lessonId || '').trim();
    if (id && LES[id]) return id;
    var c = [q && q.lessonLabel, q && q.topic, q && q.lectureLabel];
    for (var i = 0; i < c.length; i++) { var k = alKey(c[i]); if (k && LESAL[k]) return LESAL[k]; }
    return '';
  }
  function lessonName(q) {
    var id = lessonIdOf(q);
    if (id) return LES[id];
    var lb = String(q && q.lessonLabel || '').trim();
    if (lb) return lb;
    return String(q && (q.topic || q.lectureLabel) || '').trim() || 'Unsorted';
  }

  function loadSubject(subj, onProgress, onPartial) {
    var SHEET = 'https://docs.google.com/spreadsheets/d/1i6U2OJ8baS89p_B4sfg3_BKBjlde7q-ffDdxT5MYXsA/gviz/tq?tqx=out:csv&headers=1&sheet=USMLE_SBR';
    function csv(text) {
      var rows = [], row = [], f = '', q = false;
      for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
        else if (c === '"') q = true;
        else if (c === ',') { row.push(f); f = ''; }
        else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
        else if (c !== '\r') f += c;
      }
      if (f || row.length) { row.push(f); rows.push(row); }
      var head = rows.shift() || [];
      return rows.map(function (r) { var o = {}; head.forEach(function (h, k) { o[String(h).trim()] = r[k] || ''; }); return o; });
    }
    /* Source PDFs keep their Drive names; only the label on screen is tidied. */
    function tidyName(f) {
      return String(f || '').replace(/\.pdf$/i, '').trim()
        .replace(/\bBichem\b/, 'Biochem').replace(/\bBehaviorla\b/, 'Behavioral').replace(/\bPsyciatry\b/, 'Psychiatry')
        .replace(/\bblock\s*(\d)/gi, 'Block $1').replace(/^Patho neuro\b/, 'Patho Neuro');
    }
    function list(s) { return String(s || '').split(/\s*[|\n]\s*/).map(function (x) { return x.trim(); }).filter(Boolean); }
    // Source-checked OCR spacing repair only; keep the CSV/snapshot immutable.
    function usOcrStudyText(value, femoral, field) {
      if (typeof value !== 'string') return value;
      if (field === 'stem') return femoral ? value.replace(/\bassoc iated\b/g, 'associated') : value;
      if (field !== 'rationale') return value;
      var t = value.replace(/\bHoweve r\b/g, 'However');
      if (!femoral) return t;
      return t.replace(/\bforame n ova le\b/g, 'foramen ovale')
        .replace(/\basce nding\b/g, 'ascending')
        .replace(/\bmyoca rdium\b/g, 'myocardium')
        .replace(/\bcatherization\b/g, 'catheterization')
        .replace(/\baccesse d\b/g, 'accessed');
    }

    function approvedChoiceTable(r, id, choices, key) {
      if(id!=='USMLE-SBR-0040'||r.Source_File!=='Renal Patho Block 1.pdf'||typeof r.Source_Page!=='string'||!/^pp\. 161–167 · Item 26 ·/.test(r.Source_Page))return null;
      const order=Object.keys(choices), head=r.Choice_Table_Headers_JSON, data=r.Choice_Table_Rows_JSON;
      if(order.join('')!=='ABCDEF'||!order.includes(key)||typeof head!=='string'||typeof data!=='string'||head.length>400||data.length>1000)return null;
      const revision=JSON.stringify([id,r.Source_File,r.Source_Page,head,data,order.map(l=>choices[l])]);
      let n=2166136261;
      for(let i=0;i<revision.length;i++)n=Math.imul(n^revision.charCodeAt(i),16777619);
      // Drift detection only; this is not a security or authorization boundary and includes no key.
      if((n>>>0).toString(16)!=='19f6c33a')return null;
      try{
        const headings=JSON.parse(head), rows=JSON.parse(data);
        const safe=v=>typeof v==='string'&&v.length>0&&v.length<=120&&v===v.trim()&&!/[\r\n|<>]/.test(v);
        if(!Array.isArray(headings)||headings.length!==4||!headings.every(safe)||new Set(headings).size!==4||
           !Array.isArray(rows)||rows.length!==6||!rows.every((cells,i)=>Array.isArray(cells)&&cells.length===4&&cells.every(safe)&&cells.join(' | ')===choices[order[i]]))return null;
        return {headings,rows};
      }catch(_){return null;}
    }
    /* Dec 30: questions whose stem ends with "Choice columns: a | b | c" or
       "Column order: a | b" show their choices as a real table; the column
       line leaves the stem. */
    function colTable(stem, choices) {
      var m = /\n\s*(?:Choice columns|Column order)\s*:\s*\n?\s*([^\n]*\|[^\n]*)\s*$/i.exec(String(stem || ''));
      if (!m) return null;
      var heads = m[1].split('|').map(function (v) { return v.trim(); });
      if (heads.length < 2 || heads.some(function (v) { return !v; })) return null;
      var rows = [], ok = true;
      Object.keys(choices).forEach(function (l) {
        var cells = String(choices[l]).split('|').map(function (v) { return v.trim(); });
        if (cells.length !== heads.length) ok = false;
        rows[l.charCodeAt(0) - 65] = cells;
      });
      if (!ok) return null;
      return { headings: heads, rows: rows, stem: String(stem).slice(0, m.index).replace(/\s+$/, '') };
    }
    function toQ(r) {
      var id = String(r.Question_ID || '').trim(), femoral = id === 'USMLE-SBR-0659';
      var L = 'ABCDEFGHIJ'.split(''), choices = {}, cr = {}, authored = {};
      var key = String(r.Correct_Answer || '').trim().toUpperCase();
      var edu = String(r.Educational_Objective || '').trim();
      /* System comes from the sheet's System column (filled from SYSTEM_MAP by
         source file); the per-question Topic shows on the card instead. */
      var sys = String(r.System || '').trim(), topic = String(r.Topic || '').trim();
      if (sys === 'Unmapped') sys = '';
      L.forEach(function (l) {
        var c = String(r['Choice_' + l] || '').trim(); if (!c) return;
        choices[l] = c;
        var t = usOcrStudyText(String(r['Rationale_' + l] || '').trim(), femoral, 'rationale');
        if (t) authored[l] = true;
        if (!t && l === key) t = edu;
        if (!t) t = 'Not discussed separately in the source explanation; see the full rationale below.';
        cr[l] = t;
      });
      var stemT = usOcrStudyText(r.Question, femoral, 'stem'), ctab = approvedChoiceTable(r, id, choices, key) || colTable(stemT, choices);
      return {
        id: id, stem: ctab && ctab.stem ? ctab.stem : stemT, choices: choices, correctAnswer: key,
        choiceRationales: cr, authoredChoiceRationale: authored,
        choiceTable: ctab,
        rationale: usOcrStudyText(String(r.Rationale || ''), femoral, 'rationale') + (edu ? '\n\n**Educational objective:** ' + edu : ''),
        referenceImages: list(r.Question_Images).map(function (f) { return { fileId: f, imageType: 'QUESTION_FIGURE' }; }),
        rationaleImages: list(r.Rationale_Images),
        discipline: String(r.Discipline || '').trim() || 'USMLE',
        lessonLabel: sys || topic, topic: topic, subtopic: sys && topic !== sys ? topic : '', eduObjective: edu,
        assessmentLabel: tidyName(r.Source_File) || 'USMLE SBR', sourceTitle: tidyName(r.Source_File), studyStatus: String(r.Status || '').trim().toUpperCase(), hasSourceRationale: !!String(r.Rationale || '').trim(), questionType: 'MULTIPLE_CHOICE'
      };
    }
    function keep(r) {
      var st = String(r.Status || '').trim().toUpperCase();
      // This endpoint/snapshot is the UWorld SBR bank, not the private NBME bank.
      // If explicitly marked official practice ever reaches this feed, do not mix it in.
      var official = /\b(?:nbme(?=\b|\d)|cbssa\b|cbse\b|free\s*120\b|official\s+(?:(?:usmle|step\s*1)\s+){0,2}(?:sample|practice)\b)/i;
      var otherBank = [r.Source_Bank, r.Provider, r.Source_File, r.Question_ID].some(function (value) {
        return official.test(String(value || '').replace(/[_-]+/g, ' '));
      });
      return r.Question_ID && String(r.Question || '').trim() && st !== 'HIDDEN' && st !== 'DRAFT' && !otherBank;
    }
    var live = fetch(SHEET, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).then(function (t) { if (/^\s*</.test(t)) throw new Error('not shared'); var rows = csv(t); if (!rows.length || !('Question_ID' in rows[0])) throw new Error('no rows'); return rows; });
    return live.catch(function () {
      return fetch('/usmle-sbr.json?v=' + (window.__BMSOM_USMLE_V || '1'), { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (p) { return (p && p.rows) || []; });
    }).then(function (rows) { return rows.filter(keep).map(toQ); });
  }
  function loadSubjectFromCache_unused(subj, onProgress, onPartial) {
    return openDb().then(function (db) {
      try { if (typeof window.bmsomQCacheSync_ === 'function') window.bmsomQCacheSync_(subj); } catch (e) {}
      var last = -1, same = 0, t0 = Date.now(), partialAt = 0;
      var ready = typeof window.bmsomQCacheReadyFile_ === 'function' ? window.bmsomQCacheReadyFile_ : null;
      return seedLessons(subj).then(function () {
      return new Promise(function (resolve) {
        (function poll() {
          Promise.all([countFor(db, subj), ready ? Promise.resolve(ready(subj)).catch(function () { return ''; }) : Promise.resolve(null)]).then(function (got) {
            var n = got[0], done = got[1];
            onProgress(n);
            same = n === last ? same + 1 : 0;
            last = n;
            var waited = Date.now() - t0;
            var settled = ready ? (!!done && n > 0 && same >= 1) : (n > 0 && same >= 5);
            if (settled || waited > 300000 || (!n && waited > 120000)) {
              readAll(db, subj).then(function (rows) { rows.complete = settled; resolve(rows); });
              return;
            }
            /* On a first visit the bank arrives in blocks over a minute or
               two. Show what has arrived so far instead of a blank wait, and
               refresh it as more lands; the full set replaces it at the end. */
            if (onPartial && n >= 300 && n >= partialAt * 2.5) {
              partialAt = n;
              readAll(db, subj).then(function (rows) { rows.complete = false; onPartial(rows); }).then(function () { setTimeout(poll, 1200); });
              return;
            }
            setTimeout(poll, 1200);
          });
        })();
      });
      });
    });
  }

  /* ---------- state ---------- */
  var SUBJ = '', D = [], view = [], idx = 0, S = null, mounted = null, loading = false;
  var TPO = [], YRO = [], EXO = [], SFO = [], SHO = ['1st shifting', '2nd shifting', 'Other'], TYN = 0;
  function blankState() {
    return { tab: 'sbr', ucV: 1, f: { as: [], yr: [], sh: [], tp: [], ty: [], src: [], sf: [], more: [] }, qx: '', ans: {}, hint: {}, star: {}, pos: {}, shuffle: 0, h: {}, rounds: [], cr: {}, cra: {}, mode: '', modeIds: null, fl: {}, notes: {}, padOn: false, starT: {}, noteT: {}, clr: {} };
  }
  var restoreUsmleView = false;
  /* Dec 30: "when i refresh it should go back to the original concept i was currently on".
     The question on screen is noted on this device each time a card shows. A reload (which
     resets shuffle and modes) comes back on that question, or on its concept if it left the view. */
  var HERE_KEY = 'usHere:', hereWant = null, hereScrollT = [];
  function hereKey() { return HERE_KEY + stKey(); }
  function hereArm() {
    hereWant = null;
    try { var m = JSON.parse(localStorage.getItem(hereKey()) || 'null'); if (m && m.id && Date.now() - (Number(m.t) || 0) < 14 * 864e5) hereWant = { id: m.id, cl: Array.isArray(m.cl) ? m.cl : null, subj: SUBJ, state: S }; } catch (e) {}
  }
  function hereMark(q) {
    if (hereWant || !q || !q.id || !SUBJ) return;
    try { localStorage.setItem(hereKey(), JSON.stringify({ id: q.id, t: Date.now(), cl: q.cl ? [q.cl.lesson || '', q.cl.label || ''] : null })); } catch (e) {}
  }
  function hereTry() {
    var r = hereWant; if (!r) return -1;
    if (r.state !== S || r.subj !== SUBJ) { hereWant = null; return -1; }
    if (!view.length || S.tab === 'stats' || S.tab === 'trend') return -1;
    for (var i = 0; i < view.length; i++) if (view[i].id === r.id) { hereWant = null; hereScroll(); return i; }
    if (loading) return -1;
    hereWant = null;
    if (r.cl) for (var j = 0; j < view.length; j++) { var c = view[j].cl; if (c && (c.lesson || '') === r.cl[0] && (c.label || '') === r.cl[1]) { hereScroll(); return j; } }
    return -1;
  }
  function hereScroll() {
    if (window.performance && performance.now() > 60000) return;
    hereScrollT.forEach(clearTimeout); hereScrollT = [];
    var stop = function () { hereScrollT.forEach(clearTimeout); hereScrollT = []; ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.removeEventListener(ev, stop, true); }); };
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, stop, true); });
    [80, 600, 1400, 2600].forEach(function (ms) { hereScrollT.push(setTimeout(function () { var c = $('#usCard'); if (c && c.getClientRects().length) c.scrollIntoView({ block: 'start' }); }, ms)); });
    hereScrollT.push(setTimeout(stop, 2700));
  }
  function loadState() {
    S = blankState();
    try {
      stOwner = owner();
      var raw = localStorage.getItem(stKey());
      if (raw == null && stOwner) raw = localStorage.getItem(STORE_KEY + SUBJ); /* Dec 30: this device's copy from before account sync */
      var s = JSON.parse(raw || 'null');
      if (s && typeof s === 'object' && !Array.isArray(s)) {
        S = Object.assign(S, s);
        var restored = blankState().f;
        Object.keys(restored).forEach(function (key) {
          var selected = s.f && s.f[key];
          // The source-file facet was retired in this hub. Do not reapply it invisibly.
          if (key !== 'sf' && Array.isArray(selected)) restored[key] = selected.filter(function (v, i) {
            return typeof v === 'string' && v.trim() && selected.indexOf(v) === i;
          });
        });
        S.f = restored;
        if (typeof S.qx !== 'string') S.qx = '';
        if (!S.fl || typeof S.fl !== 'object') S.fl = {};
        if (!S.notes || typeof S.notes !== 'object') S.notes = {};
        ['starT', 'noteT', 'clr'].forEach(function (k) { if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) S[k] = {}; });
        /* Dec 27: the hub has one view, Lessons and concepts, like the Year 2 page */
        S.tab = 'sbr'; S.ucV = 1; S.mode = ''; S.modeIds = null; S.shuffle = 0;
        if (!/^(mistakes|unfinished|dues|studyCoverage|studyReview)$/.test(S.mode) ||
            !S.modeIds || typeof S.modeIds !== 'object' || Array.isArray(S.modeIds)) {
          S.mode = ''; S.modeIds = null;
        }
      }
    } catch (e) {}
    hereArm();
    acPull(false);
  }
  var saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { try { localStorage.setItem(stKey(), JSON.stringify(S)); } catch (e) {} }, 250);
    acDirty();
  }

  /* ---------- account sync (Dec 30) ----------
     Progress follows the signed-in account to every device: answers in the
     current round, answer history (so Mistakes only works anywhere), finished
     rounds, stars and scratch notes. One small file per bank in the account
     (key ushub.<bank>), with question ids stored as short hashes. Each save
     reads the account copy, merges, then writes, so two open devices never
     erase each other: per question the newer change wins. COTE reports sync
     on their own (key cote.<bank>). Drawings stay on the device. */
  var stOwner = '', AC = {}, acHash = Object.create(null);
  function owner() { try { return authToken && currentUser && currentUser.userId ? String(currentUser.userId) : ''; } catch (e) { return ''; } }
  function stKey(subj) { var w = owner(); return STORE_KEY + (w ? w + '|' : '') + (subj == null ? SUBJ : subj); }
  function qh(id) {
    id = String(id); if (acHash[id]) return acHash[id];
    var a = 0x811c9dc5, b = 0x9e3779b1;
    for (var i = 0; i < id.length; i++) { var c = id.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519); b ^= b >>> 13; }
    a = (a ^ (a >>> 15)) >>> 0; b = (b ^ (b >>> 16)) >>> 0;
    var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', out = '';
    for (var k = 0; k < 3; k++) out += A[(a >>> (k * 6)) & 63] + A[(b >>> (k * 6)) & 63];
    return (acHash[id] = out);
  }
  function acSlot(subj, who) { var k = who + '|' + subj; return AC[k] || (AC[k] = { subj: subj, who: who, doc: null, busy: false, again: false, t: 0, at: 0, state: null, applied: null, dirty: 0 }); }
  function acEnc(st) {
    var d = { v: 1, h: {}, a: {}, c: {}, s: {}, n: {}, rounds: (st.rounds || []).slice(-24) };
    Object.keys(st.h || {}).forEach(function (id) { var h = st.h[id]; if (h && h.n) d.h[qh(id)] = [h.n, h.w || 0, h.f || 0, h.l || 0, h.at || 0]; });
    Object.keys(st.ans || {}).forEach(function (id) { var a = st.ans[id]; if (a) d.a[qh(id)] = [String(a.p == null ? '' : a.p).slice(0, 120), a.ok ? 1 : 0, a.at || 0]; });
    Object.keys(st.clr || {}).forEach(function (id) { d.c[qh(id)] = st.clr[id]; });
    Object.keys(st.star || {}).forEach(function (id) { if (st.star[id]) d.s[qh(id)] = (st.starT && st.starT[id]) || 1; });
    Object.keys(st.starT || {}).forEach(function (id) { if (!st.star[id]) d.s[qh(id)] = -st.starT[id]; });
    Object.keys(st.notes || {}).forEach(function (id) { d.n[qh(id)] = [(st.noteT && st.noteT[id]) || 1, String(st.notes[id]).slice(0, 4000)]; });
    Object.keys(st.noteT || {}).forEach(function (id) { if (!st.notes[id]) d.n[qh(id)] = [st.noteT[id], '']; });
    return d;
  }
  function acMerge(x, y) {
    if (!x) return y; if (!y) return x;
    var o = { v: 1, h: {}, a: {}, c: {}, s: {}, n: {}, rounds: [] }, ob = function (v) { return v && typeof v === 'object' ? v : {}; };
    [x, y].forEach(function (d) {
      Object.keys(ob(d.h)).forEach(function (k) { var n = d.h[k], p = o.h[k]; if (!Array.isArray(n)) return;
        if (!p) { o.h[k] = n; return; } var last = (n[4] || 0) > (p[4] || 0) ? n : p;
        o.h[k] = [Math.max(p[0], n[0]), Math.max(p[1], n[1]), p[2], last[3], last[4]]; });
      Object.keys(ob(d.c)).forEach(function (k) { o.c[k] = Math.max(o.c[k] || 0, Number(d.c[k]) || 0); });
      Object.keys(ob(d.a)).forEach(function (k) { var n = d.a[k], p = o.a[k]; if (Array.isArray(n) && (!p || (n[2] || 0) > (p[2] || 0))) o.a[k] = n; });
      Object.keys(ob(d.s)).forEach(function (k) { var n = Number(d.s[k]) || 0; if (!o.s[k] || Math.abs(n) > Math.abs(o.s[k])) o.s[k] = n; });
      Object.keys(ob(d.n)).forEach(function (k) { var n = d.n[k]; if (Array.isArray(n) && (!o.n[k] || n[0] > o.n[k][0])) o.n[k] = n; });
      (Array.isArray(d.rounds) ? d.rounds : []).forEach(function (r) { if (r && r.t && !o.rounds.some(function (z) { return z.t === r.t; })) o.rounds.push(r); });
    });
    Object.keys(o.a).forEach(function (k) { if (o.c[k] && (o.a[k][2] || 0) <= o.c[k]) delete o.a[k]; });
    o.rounds = o.rounds.sort(function (a, b) { return a.t - b.t; }).slice(-24);
    return o;
  }
  /* keep the file small: the newest history first, up to about 280 kB */
  function acPack(d) {
    var out = { v: 1, h: {}, a: d.a, c: d.c, s: d.s, n: d.n, rounds: d.rounds }, room = 280000 - JSON.stringify(out).length;
    Object.keys(d.h).sort(function (p, q) { return (d.h[q][4] || 0) - (d.h[p][4] || 0); }).some(function (k) {
      room -= JSON.stringify(d.h[k]).length + 12; if (room < 0) return true; out.h[k] = d.h[k]; return false; });
    return out;
  }
  /* Fold the account copy into the open bank once its questions are loaded. */
  function acApply(slot) {
    var d = slot.doc, st = S;
    if (!d || !D.length || !st || slot.state !== st || slot.subj !== SUBJ || owner() !== slot.who) return false;
    var ch = false;
    D.forEach(function (q) {
      var id = q.id, k = qh(id), h = d.h[k], c = d.c[k] || 0, a = d.a[k], s = d.s[k], n = d.n[k];
      if (h) { var cur = st.h[id];
        if (!cur || !cur.n) { st.h[id] = { n: h[0], w: h[1], f: h[2], l: h[3], at: h[4] }; ch = true; }
        else if (h[0] > cur.n || (h[4] || 0) > (cur.at || 0)) { var last = (h[4] || 0) > (cur.at || 0); st.h[id] = { n: Math.max(cur.n, h[0]), w: Math.max(cur.w || 0, h[1]), f: cur.f, l: last ? h[3] : cur.l, at: last ? h[4] : cur.at }; ch = true; } }
      if (c > (st.clr[id] || 0)) { st.clr[id] = c; if (st.ans[id] && (st.ans[id].at || 0) <= c) { delete st.ans[id]; delete st.hint[id]; } ch = true; }
      if (a && (a[2] || 0) > (st.clr[id] || 0) && (!st.ans[id] || (st.ans[id].at || 0) < (a[2] || 0))) { st.ans[id] = { p: a[0], ok: !!a[1], at: a[2] }; ch = true; }
      if (s) { var mine = st.starT[id] || (st.star[id] ? 1 : 0); if (Math.abs(s) > mine) { if (s > 0) st.star[id] = 1; else delete st.star[id]; st.starT[id] = Math.abs(s); ch = true; } }
      if (n && n[0] > (st.noteT[id] || 0)) { if (n[1]) st.notes[id] = n[1]; else delete st.notes[id]; st.noteT[id] = n[0]; ch = true; }
    });
    var before = (st.rounds || []).length;
    st.rounds = acMerge({ rounds: st.rounds || [] }, { rounds: d.rounds || [] }).rounds;
    if (st.rounds.length !== before) ch = true;
    slot.applied = d;
    if (ch) try { localStorage.setItem(stKey(), JSON.stringify(st)); } catch (e) {}
    return ch;
  }
  function acPull(force) {
    var run = bridge(), who = owner(), subj = SUBJ, st = S;
    if (!run || !who || !subj || !st) return;
    var slot = acSlot(subj, who); slot.state = st;
    if (slot.busy || (!force && Date.now() - slot.at < 60000 && slot.doc)) { if (slot.doc && slot.applied !== slot.doc && acApply(slot) && mounted && D.length) soft(); return; }
    slot.busy = true; slot.at = Date.now();
    run.withSuccessHandler(function (res) {
      slot.busy = false;
      slot.doc = acMerge(slot.doc, res && res.data && res.data.v === 1 ? res.data : null) || slot.doc;
      if (S === st && slot.doc && acApply(slot) && mounted && D.length) all();
      if (slot.again || slot.dirty) { slot.again = false; acPush(slot, 800); }
    }).withFailureHandler(function (err) {
      slot.busy = false; slot.at = Date.now() - 45000;
      try { console.warn('[usmle hub] account progress not loaded yet:', err && err.message || err); } catch (e) {}
      if (slot.again || slot.dirty) { slot.again = false; acPush(slot, 15000); }
    }).getMyStudyProgress(token(), 'ushub.' + subj);
  }
  function acDirty() {
    var who = owner(); if (!who || !SUBJ || !S || stOwner !== who) return;
    var slot = acSlot(SUBJ, who); slot.state = S; slot.dirty = Date.now(); acPush(slot, 3000);
  }
  /* Read, merge, then write. */
  function acPush(slot, ms) {
    clearTimeout(slot.t);
    slot.t = setTimeout(function () {
      var run = bridge(), st = slot.state;
      if (!run || owner() !== slot.who || !st) return;
      if (slot.busy) { slot.again = true; return; }
      slot.busy = true; var sentAt = slot.dirty;
      var fail = function (err) { slot.busy = false; try { console.warn('[usmle hub] progress not saved to the account yet:', err && err.message || err); } catch (e) {} acPush(slot, 20000); };
      run.withSuccessHandler(function (res) {
        slot.doc = acMerge(slot.doc, res && res.data && res.data.v === 1 ? res.data : null);
        if (S === st && slot.doc && slot.applied !== slot.doc && acApply(slot) && mounted && D.length) soft();
        var merged = acMerge(slot.doc, acEnc(st));
        (bridge() || run).withSuccessHandler(function () {
          slot.busy = false; slot.doc = merged; slot.applied = merged; if (slot.dirty === sentAt) slot.dirty = 0;
          if (slot.dirty || slot.again) { slot.again = false; acPush(slot, 3000); }
        }).withFailureHandler(fail).saveMyStudyProgress({ authToken: token(), key: 'ushub.' + slot.subj, data: acPack(merged), clientUpdatedAt: new Date().toISOString() });
      }).withFailureHandler(fail).getMyStudyProgress(token(), 'ushub.' + slot.subj);
    }, ms);
  }
  function acBeacon() {
    if (!navigator.sendBeacon || !token()) return;
    var access = ''; try { access = sessionStorage.getItem('bmsom-site-access-token-v1') || ''; } catch (_) {}
    Object.keys(AC).forEach(function (k) {
      var slot = AC[k]; if (!slot.dirty || !slot.doc || !slot.state || slot.who !== owner()) return;
      try {
        var body = JSON.stringify({ fn: 'saveMyStudyProgress', args: [{ authToken: token(), key: 'ushub.' + slot.subj, data: acPack(acMerge(slot.doc, acEnc(slot.state))), clientUpdatedAt: new Date().toISOString() }], gateToken: access, accountToken: (function () { try { return localStorage.getItem('bmsom_auth_token') || ''; } catch (_) { return ''; } })() });
        if (body.length < 60000) navigator.sendBeacon(BEACON_URL(), new Blob([body], { type: 'text/plain;charset=utf-8' }));
      } catch (e) {}
    });
  }
  try {
    window.addEventListener('pagehide', function () { acBeacon(); });
    window.addEventListener('visibilitychange', function () { if (document.hidden) { Object.keys(AC).forEach(function (k) { if (AC[k].dirty) acPush(AC[k], 0); }); } else if (mounted && SUBJ) acPull(true); });
    /* signing in or out after the bank opened: switch to that account's progress */
    setInterval(function () { if (!mounted || !SUBJ || !S || loading) return; if (owner() !== stOwner) { loadState(); if (D.length) all(); } }, 4000);
  } catch (e) {}

  /* ---------- shared answer history ----------
     The hub is not a separate scorebook. Every answer here goes into
     USER_REVIEW_LOG, the same table the per-lesson samplex buttons write to,
     and the hub seeds itself from that table when a subject opens. So a
     question answered in a lesson already counts as answered in the hub, and
     an answer given here shows up in lesson mastery, mistakes and dues.

     localStorage stays as the outbox, not as the record: unsent attempts
     survive a reload or a lost connection and are flushed on the next chance. */
  var OUT_KEY = 'bmsom-usmle-hub-outbox-';
  var sending = false, histLoaded = {};

  function bridge() {
    try {
      if (typeof google === 'undefined' || !google.script || !google.script.run) return null;
      if (typeof authToken === 'undefined' || !authToken) return null;
      return google.script.run;
    } catch (e) { return null; }
  }
  function token() { try { return authToken; } catch (e) { return ''; } }

  function outbox(subj) {
    try { return JSON.parse(localStorage.getItem(OUT_KEY + subj) || '[]') || []; } catch (e) { return []; }
  }
  function setOutbox(subj, list) {
    try { localStorage.setItem(OUT_KEY + subj, JSON.stringify(list)); } catch (e) {}
  }

  /* Fold one server record into the local one. The server is authoritative for
     anything it already knows; local-only attempts that have not been sent yet
     are layered back on top by replayOutbox. */
  function seedHistory(subj) { return;
    if (histLoaded[subj]) return;
    var run = bridge(); if (!run) return;
    histLoaded[subj] = 1;
    run.withSuccessHandler(function (res) {
      if (!res || !res.history || !mounted || mounted.subj !== subj) return;
      var n = 0;
      Object.keys(res.history).forEach(function (id) {
        var r = res.history[id];
        if (!r || !r.n) return;
        var cur = S.h[id];
        /* Keep whichever record has seen more attempts, so a reload never
           loses ground and a lesson answer is never overwritten by a stale
           local copy. */
        if (!cur || r.n >= cur.n) { S.h[id] = { n: r.n, w: r.w, f: r.f, l: r.l, at: Date.parse(r.at) || (cur && cur.at) || 0 }; n++; }
      });
      replayOutbox(subj);
      if (n) { save(); if (S.tab === 'stats') renderStats(); renderGrid(); scoreView(); }
    }).withFailureHandler(function () { histLoaded[subj] = 0; })
      .getSamplexHubHistory({ subject: subj, authToken: token() });
  }

  /* Attempts waiting to be sent still count locally, so the screen never
     disagrees with what the student just did. */
  function replayOutbox(subj) {
    outbox(subj).forEach(function (a) {
      var h = S.h[a.questionId] || (S.h[a.questionId] = { n: 0, w: 0, f: 0, l: 0 });
      if (!h.n) h.f = a.ok ? 1 : 0;
      h.n++; if (!a.ok) h.w++; h.l = a.ok ? 1 : 0;
      h.at = Math.max(h.at || 0, Date.parse(a.answeredAt) || 0);
    });
  }

  function queueAttempt(q, picked, ok, startedAt) { return;
    if (!SUBJ) return;
    var list = outbox(SUBJ);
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
      answeredAt: new Date().toISOString()
    });
    setOutbox(SUBJ, list);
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
  function pendingSubjects() { return [];
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(OUT_KEY) === 0 && outbox(k.slice(OUT_KEY.length)).length) out.push(k.slice(OUT_KEY.length));
      }
    } catch (e) {}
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
    var batch = outbox(subj).slice(0, BATCH);
    sending = true; showPending();
    run.withSuccessHandler(function () {
      sending = false; retryMs = 0;
      /* Drop exactly the attempts that were sent, by id, from the subject they
         were sent for, even if the student switched subjects meanwhile. */
      var sent = {}; batch.forEach(function (a) { sent[a.cid] = 1; });
      setOutbox(subj, outbox(subj).filter(function (a) { return !sent[a.cid]; }));
      showPending();
      if (pendingSubjects().length) flushSoon(500);
    }).withFailureHandler(function (err) {
      sending = false;
      retryMs = Math.min(60000, retryMs ? retryMs * 2 : 5000);
      try { console.warn('[usmle hub] save not accepted yet, retrying in ' + retryMs / 1000 + 's:', err && err.message || err); } catch (e) {}
      showPending();
      flushSoon(retryMs);
    }).commitSamplexHubRound(payload(subj, batch));
  }

  /* Small "n answers saving" note in the hub, so unsent answers are visible
     instead of silently waiting. */
  function showPending() {
    var n = 0; pendingSubjects().forEach(function (s) { n += outbox(s).length; });
    var el = document.getElementById('usSavePending');
    if (!n) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'usSavePending';
      el.style.cssText = 'position:fixed;right:14px;bottom:58px;z-index:9999;padding:6px 12px;border-radius:999px;font:600 12px/1.4 system-ui,sans-serif;background:#2a2340;color:#ffd479;border:1px solid #6b5a2a;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.4)';
      el.title = 'Tap to retry now';
      el.onclick = function () { retryMs = 0; flush(); };
      document.body.appendChild(el);
    }
    el.textContent = (sending ? 'Saving ' : 'Waiting to save ') + n + ' samplex answer' + (n === 1 ? '' : 's') + '…';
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
    window.addEventListener('visibilitychange', function () { if (document.hidden) { flush(); } else { retryMs = 0; flushSoon(500); } });
    window.addEventListener('pagehide', beaconAll);
    window.addEventListener('online', function () { retryMs = 0; flushSoon(500); });
    /* Answers left over from an earlier visit go out as soon as the page is up. */
    setTimeout(function () { flushSoon(0); }, 2000);
  } catch (e) {}

  /* Keep imported ungraded study-key attempts available for coverage and feedback,
     but never treat them as scored performance. Historical attempts remain intact. */
  function isGraded(q) { return !(q && q.raw && q.raw.completeBank && q.raw.ungraded); }
  /* Dec 30: in the mixed view the 3 sets are filters, all on by default */
  var BKOFF = {}; try { BKOFF = JSON.parse(localStorage.getItem('usBkOff') || '{}') || {}; } catch (e) { BKOFF = {}; }
  function pass(q, skip) {
    var f = S.f;
    if (q.bk && BKOFF[q.bk] && mixOn()) return false;
    if (S.mode && S.modeIds && !S.modeIds[q.id]) return false;
    if (/^(mistakes|dues|studyReview)$/.test(S.mode) && !isGraded(q)) return false;
    if (S.tab === 'case' && !q.isCase) return false;
    if (skip !== 'as' && f.as.length && f.as.indexOf(q.as) < 0) return false;
    if (skip !== 'yr' && f.yr.length && f.yr.indexOf(q.yr) < 0) return false;
    if (skip !== 'sh' && f.sh.length && f.sh.indexOf(q.sh) < 0) return false;
    if (skip !== 'tp' && f.tp.length && f.tp.indexOf(q.tp) < 0) return false;
    if (skip !== 'ty' && f.ty.length && f.ty.indexOf(q.ty) < 0) return false;
    if (skip !== 'src' && f.src.length && f.src.indexOf(q.src) < 0) return false;
    if (skip !== 'sf' && f.sf.length && f.sf.indexOf(q.sf) < 0) return false;
    if (skip !== 'more' && f.more.length) {
      var a = S.ans[q.id];
      for (var i = 0; i < f.more.length; i++) {
        var m = f.more[i];
        if (m === 'High-yield ★' && !q.hy) return false;
        if (m === 'Starred' && !S.star[q.id]) return false;
        if (m === 'COTE' && !flagOn(q.id)) return false;
        /* Answered and wrong mean answered anywhere, not just in this view:
           S.h carries the shared record, so a question done from a lesson
           samplex button is not offered again here as unanswered. */
        if (m === 'Unanswered' && (a || (S.h[q.id] && S.h[q.id].n))) return false;
        if (m === 'Wrong' && (!isGraded(q) || !(a ? !a.ok : (S.h[q.id] && S.h[q.id].n && !S.h[q.id].l)))) return false;
        if (m === 'Missed 2+' && (!isGraded(q) || !(S.h[q.id] && S.h[q.id].w >= 2))) return false;
      }
    }
    if (S.qx && q.search.indexOf(S.qx.toLowerCase()) < 0) return false;
    return true;
  }
  function seeded(n) { var x = Math.sin(n) * 10000; return x - Math.floor(x); }
  // Keep the selected topics in view, but resume in the topic just opened.
  // This moves the cursor without changing answers, history, or filters.
  function nextUnansweredInTopic(items, start, answers, history, topic) {
    var firstInTopic = -1;
    for (var step = 0; step < items.length; step++) {
      var at = (start + step) % items.length, item = items[at];
      if (item.tp !== topic) continue;
      if (firstInTopic < 0) firstInTopic = at;
      var id = item.id, prior = history[id];
      if (!answers[id] && !(prior && prior.n)) return at;
    }
    return firstInTopic < 0 ? start : firstInTopic;
  }
  function computeView() {
    view = D.filter(function (q) { return pass(q); });
    if (S.tab === 'sbr') {
      ucAssign();
      if (S.shuffle) view.forEach(function (q) { q.r = seeded(S.shuffle + q.o * 7.13); });
      view.sort(function (a, b) { return (a.cl ? a.cl.k : 1e9) - (b.cl ? b.cl.k : 1e9) || (S.shuffle ? a.r - b.r : a.o - b.o); });
    } else if (S.shuffle) {
      view.forEach(function (q) { q.r = seeded(S.shuffle + q.o * 7.13); });
      view.sort(function (a, b) { return a.r - b.r; });
    } else if (S.tab === 'type') {
      view.sort(function (a, b) { return TYPE_ORDER.indexOf(a.ty) - TYPE_ORDER.indexOf(b.ty) || a.o - b.o; });
    } else if (S.tab === 'exam') {
      view.sort(function (a, b) { return EXO.indexOf(a.as) - EXO.indexOf(b.as) || a.o - b.o; });
    } else view.sort(function (a, b) { return a.o - b.o; });
    var p = S.pos[posKey()];
    var at = -1;
    for (var i = 0; i < view.length; i++) if (view[i].id === p) { at = i; break; }
    if (at < 0 && S.tab === 'sbr') at = ucFirstOpen();
    var here = hereTry(); if (here >= 0) { at = here; S.pos[posKey()] = view[here].id; }
    idx = Math.min(Math.max(0, at), Math.max(0, view.length - 1));
  }
  function posKey() { return S.tab + JSON.stringify(S.f) + '|' + S.qx + '|' + S.shuffle + '|' + (S.mode || ''); }

  /* ---------- rendering ---------- */
  /* A filter row shows the busiest chips and hides the tail behind one
     "+N more" button, so a facet with a long tail stays one line deep. */
  var CHIP_CAP = 12, chipOpen = {};
  function chipRow(lab, key, order) {
    var counts = {};
    D.forEach(function (q) { if (pass(q, key)) counts[q[key]] = (counts[q[key]] || 0) + 1; });
    var total = 0; Object.keys(counts).forEach(function (k) { total += counts[k]; });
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
    return '<div class="usRow"><span class="usLab">' + lab + '</span><div class="usChips">' +
      '<button class="usChip ' + (sel.length ? '' : 's-on') + '" data-k="' + key + '" data-v="">All<b>' + total + '</b></button>' +
      shown.map(function (v) {
        var n = counts[v] || 0, on = sel.indexOf(v) >= 0;
        var txt = key === 'yr' ? String(v).replace(/^Batch /, '') : v;
        return '<button class="usChip ' + (on ? 's-on' : '') + '" data-k="' + key + '" data-v="' + esc(v) + '">' + esc(txt) + '<b>' + n + '</b></button>';
      }).join('') +
      (hidden ? '<button class="usChip usMore" data-more="' + key + '">+' + hidden + ' more</button>' : '') +
      (open && live.length > CHIP_CAP ? '<button class="usChip usMore" data-more="' + key + '">Show fewer</button>' : '') +
      '</div></div>';
  }
  function moreRow() {
    var opts = ['High-yield ★', 'Starred', 'COTE', 'Unanswered', 'Wrong', 'Missed 2+'];
    var counts = { 'High-yield ★': 0, Starred: 0, COTE: 0, Unanswered: 0, Wrong: 0, 'Missed 2+': 0 };
    D.forEach(function (q) {
      if (!pass(q, 'more')) return;
      var a = S.ans[q.id], h = S.h[q.id];
      if (q.hy) counts['High-yield ★']++;
      if (S.star[q.id]) counts.Starred++;
      if (flagOn(q.id)) counts.COTE++;
      if (!a && !(h && h.n)) counts.Unanswered++;
      if (isGraded(q) && (a ? !a.ok : (h && h.n && !h.l))) counts.Wrong++;
      if (isGraded(q) && h && h.w >= 2) counts['Missed 2+']++;
    });
    return '<div class="usRow"><span class="usLab">Focus</span><div class="usChips">' + opts.map(function (v) {
      var on = S.f.more.indexOf(v) >= 0;
      return '<button class="usChip ' + (on ? 's-on' : '') + ' ' + (!counts[v] && !on ? 's-zero' : '') + '" data-k="more" data-v="' + esc(v) + '">' + esc(v) + '<b>' + counts[v] + '</b></button>';
    }).join('') + '</div></div>';
  }
  function searchRow() {
    var exCounts = {}, sfCounts = {};
    D.forEach(function (q) { if (pass(q, 'as')) exCounts[q.as] = (exCounts[q.as] || 0) + 1; });
    D.forEach(function (q) { if (pass(q, 'sf')) sfCounts[q.sf] = (sfCounts[q.sf] || 0) + 1; });
    var one = S.f.as.length === 1 ? S.f.as[0] : '';
    var oneSf = S.f.sf.length === 1 ? S.f.sf[0] : '';
    return '<div class="usRow"><span class="usLab">Find</span><div class="usSearch">' +
      '<input type="search" id="usQx" placeholder="Search question or choice text" value="' + esc(S.qx) + '">' +
      (S.tab === 'exam' ? '' : '<select id="usEx" aria-label="Assessment"><option value="">All assessments</option>' +
      EXO.filter(function (e) { return exCounts[e] || e === one; }).map(function (e) { return '<option value="' + esc(e) + '"' + (one === e ? ' selected' : '') + '>' + esc(e) + ' (' + (exCounts[e] || 0) + ')</option>'; }).join('') +
      '</select>') +
      /* Subjects carry hundreds of source files, far too many for chips, so the
         full list lives in a dropdown and the chip row shows only the busiest. */
      (false ? '<select id="usSf" aria-label="Source file"><option value="">All source files</option>' +
        SFO.filter(function (e) { return sfCounts[e] || e === oneSf; }).map(function (e) { return '<option value="' + esc(e) + '"' + (oneSf === e ? ' selected' : '') + '>' + esc(e) + ' (' + (sfCounts[e] || 0) + ')</option>'; }).join('') +
        '</select>' : '') + '</div></div>';
  }
  var FILT_KEY = STORE_KEY + 'filters-open';
  function filtersOpen() {
    var v = null;
    try { v = localStorage.getItem(FILT_KEY); } catch (e) {}
    if (v === '1') return true;
    if (v === '0') return false;
    return !(window.matchMedia && window.matchMedia('(max-width: 640px)').matches);
  }
  function activeFilterCount() {
    var on = S.qx ? 1 : 0;
    Object.keys(S.f).forEach(function (k) { if (S.f[k] && S.f[k].length) on += S.f[k].length; });
    return on;
  }
  function clearFilters() {
    clearTimeout(qxT);
    qxT = 0;
    S.f = blankState().f;
    S.qx = '';
    all();
  }
  function applyFilterToggle() {
    var box = $('#usFilters'), btn = $('#usFiltToggle'), n = $('#usFiltN'), clear = $('#usClearFilters');
    if (!box || !btn) return;
    var on = activeFilterCount();
    if (clear) clear.hidden = !on;
    var empty = !box.innerHTML.trim();
    btn.parentNode.hidden = empty;
    var open = true;
    box.hidden = empty;
    btn.setAttribute('aria-expanded', String(open));
    btn.firstChild.nodeValue = open ? 'Hide filters' : 'Show filters';
    if (n) n.textContent = on ? on + ' on' : '';
  }
  function renderFilters() {
    if (S && S.tab === 'sbr' && D && D.length) { try { ucAssign(); } catch (e) {} }
    var rows = {
      as: chipRow('Exam', 'as', EXO), yr: chipRow('Discipline', 'yr', YRO), sh: chipRow('Shift', 'sh', SHO),
      tp: chipRow('System', 'tp', TPO), ty: chipRow('Type', 'ty', TYPE_ORDER),
      src: mixOn() ? '' : chipRow('Source', 'src', ['Original samplex', 'Modified samplex', 'Authentic exam archive', 'Other']),
      sf: ''
    };
    if (mixOn() && S.f.src && S.f.src.length) { S.f.src = []; computeView(); }
    if (S.tab === 'sbr') { $('#usFilters').innerHTML = rows.yr + searchRow(); applyFilterToggle(); return; }
    var order = S.tab === 'type' ? ['ty', 'yr', 'sh', 'tp', 'sf', 'src'] : S.tab === 'case' ? ['yr', 'sh', 'tp', 'sf', 'src'] : S.tab === 'exam' ? ['yr', 'as', 'sh', 'ty', 'sf', 'src'] : ['yr', 'sh', 'tp', 'ty', 'sf', 'src'];
    var focused = document.activeElement && document.activeElement.id;
    if (S.tab === 'stats') $('#usFilters').innerHTML = chipRow('System', 'tp', TPO) + chipRow('Discipline', 'yr', YRO);
    else if (S.tab === 'trend') $('#usFilters').innerHTML = chipRow('Discipline', 'yr', YRO) + chipRow('Shift', 'sh', SHO) + chipRow('Exam', 'as', EXO) + searchRow();
    else $('#usFilters').innerHTML = order.map(function (k) { return rows[k]; }).join('') + moreRow() + searchRow();
    Array.prototype.forEach.call(document.querySelectorAll('#usHub .usTab'), function (t) { t.setAttribute('aria-selected', String(t.dataset.tab === S.tab)); });
    applyFilterToggle();
    if (focused === 'usQx') { var i = $('#usQx'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  /* ---------- progress ---------- */
  function closeRound() {
    var n = 0, c = 0;
    view.forEach(function (q) { var a = S.ans[q.id]; if (a && isGraded(q)) { n++; if (a.ok) c++; } });
    if (!n) return;
    S.rounds = (S.rounds || []).concat([{ t: Date.now(), n: n, c: c, gradedOnly: true }]).slice(-24);
    flush();
  }
  function masteryOf(list) {
    var mastered = 0, seen = 0, firstOk = 0, firstN = 0, stuck = 0, gradedTotal = 0, ungradedSeen = 0;
    list.forEach(function (q) {
      var graded = isGraded(q), h = S.h[q.id];
      if (graded) gradedTotal++;
      if (!h || !h.n) return;
      seen++;
      if (!graded) { ungradedSeen++; return; }
      firstN++; if (h.f) firstOk++;
      if (h.l) mastered++;
      if (h.w >= 2) stuck++;
    });
    return { total: list.length, gradedTotal: gradedTotal, seen: seen, ungradedSeen: ungradedSeen, mastered: mastered, firstOk: firstOk, firstN: firstN, stuck: stuck };
  }
  function ring(pct, label, sub) {
    var r = 34, circ = 2 * Math.PI * r, off = circ * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<div class="usRing"><svg viewBox="0 0 80 80" aria-hidden="true">' +
      '<circle cx="40" cy="40" r="' + r + '" class="usRingBg"></circle>' +
      '<circle cx="40" cy="40" r="' + r + '" class="usRingFg" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle>' +
      '</svg><div class="usRingT"><b>' + Math.round(pct) + '%</b><span>' + esc(label) + '</span></div>' +
      (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
  }
  function renderStats() {
    var inView = D.filter(function (q) { return pass(q); });
    var m = masteryOf(inView);
    var rounds = (S.rounds || []).slice().reverse();
    /* weak lessons: fewest mastered as a share of what has been attempted */
    var byLesson = {};
    inView.forEach(function (q) {
      var h = S.h[q.id]; if (!isGraded(q) || !h || !h.n) return;
      var b = byLesson[q.tp] || (byLesson[q.tp] = { n: 0, ok: 0 });
      b.n++; if (h.l) b.ok++;
    });
    var weak = Object.keys(byLesson).map(function (k) {
      return { tp: k, n: byLesson[k].n, ok: byLesson[k].ok, pct: byLesson[k].ok / byLesson[k].n };
    }).filter(function (x) { return x.ok < x.n; }).sort(function (a, b) { return a.pct - b.pct || b.n - a.n; }).slice(0, 8);

    var h = '<div class="usStats">';
    h += '<div class="usRings">' +
      ring(m.gradedTotal ? 100 * m.mastered / m.gradedTotal : 0, 'latest correct', m.mastered + ' of ' + m.gradedTotal + ' graded in view') +
      ring(m.firstN ? 100 * m.firstOk / m.firstN : 0, 'first try', m.firstOk + ' of ' + m.firstN + ' attempted') +
      ring(m.total ? 100 * m.seen / m.total : 0, 'covered', m.seen + ' seen, ' + (m.total - m.seen) + ' untouched') +
      '</div>';

    if (m.total !== m.gradedTotal) h += '<p class="usNote">' + (m.total - m.gradedTotal) + ' ungraded practice items in this view (' + m.ungradedSeen + ' seen). They count toward coverage, not scores or scored retests.</p>';
    if (!m.seen) {
      h += '<p class="usNote">Answer some questions and this fills in: what you got right on your latest attempt, what you got right first time, and which lessons are still costing you marks.</p>';
      return h + '</div>';
    }

    h += '<div class="usStatGrid">';
    h += '<div class="usStatBox"><h4>Rounds</h4>' + (rounds.length
      ? '<table class="usTbl"><tbody>' + rounds.map(function (r, i) {
          var pct = r.n ? Math.round(100 * r.c / r.n) : 0;
          return '<tr><td>Round ' + (rounds.length - i) + '</td><td>' + r.c + ' / ' + r.n + '</td><td><b>' + pct + '%</b></td>' +
            '<td class="usDim">' + new Date(r.t).toLocaleDateString() + '</td></tr>';
        }).join('') + '</tbody></table>' + (D.some(function(q){return !isGraded(q);}) && rounds.some(function(r){return !r.gradedOnly;}) ? '<p class="usNote">Older round totals are retained as recorded and may include ungraded practice items.</p>' : '')
      : '<p class="usNote">Finish a pass, then press “Reset answers in view” to close the round and start a fresh one. Each round is listed here.</p>') + '</div>';

    h += '<div class="usStatBox"><h4>Weak systems</h4>' + (weak.length
      ? '<ul class="usBars">' + weak.map(function (x) {
          return '<li><span class="usBarL">' + esc(x.tp) + '</span>' +
            '<span class="usMeter"><i style="width:' + Math.round(100 * x.pct) + '%"></i></span>' +
            '<span class="usBarN">' + x.ok + '/' + x.n + '</span></li>';
        }).join('') + '</ul>'
      : '<p class="usNote">' + (m.firstN ? 'No scored system is lagging on its latest attempts.' : 'No graded attempts yet.') + '</p>') + '</div>';
    h += '</div>';

    h += '<div class="usStatBox"><h4>Persistent mistakes</h4>' +
      (m.stuck
        ? '<p class="usNote">' + m.stuck + ' question' + (m.stuck === 1 ? ' has' : 's have') + ' been missed twice or more. These are the ones worth retesting.</p>' +
          '<button class="usBtn s-go" id="usDrill">Retest these ' + m.stuck + '</button>'
        : '<p class="usNote">No question has been missed twice. ' + (!m.gradedTotal ? 'No graded items in this view.' : m.mastered < m.gradedTotal ? 'Keep going — ' + (m.gradedTotal - m.mastered) + ' graded items not yet correct on the latest attempt.' : 'All graded items in view are currently correct.') + '</p>') +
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
    var repeats = Object.keys(groups).map(function (k) {
      var g = groups[k];
      var yrs = Object.keys(g.yrs).sort(function (a, b) { return yearRank(a) - yearRank(b); });
      return { key: k, ids: g.ids, tp: g.tp, yrs: yrs, n: yrs.length };
    }).filter(function (g) { return g.n >= 2; }).sort(function (a, b) { return b.n - a.n || b.ids.length - a.ids.length; });
    return { total: total, topics: topics, repeats: repeats, inView: inView };
  }
  function renderTrends() {
    var t = trendData();
    if (!t.total) return '<div class="usStats"><p class="usNote">No questions match the current filters.</p></div>';
    var top = t.topics.slice(0, 12);
    var h = '<div class="usStats">';

    h += '<div class="usStatBox"><h4>Topic mix of the questions in view</h4>' +
      '<p class="usNote">Filter to one batch or assessment above to see how that paper was actually divided up.</p>' +
      '<ul class="usBars usBarsWide">' + top.map(function (x) {
        return '<li><span class="usBarL">' + esc(x.tp) + '</span>' +
          '<span class="usMeter"><i style="width:' + Math.max(2, Math.round(x.pct)) + '%"></i></span>' +
          '<span class="usBarN">' + x.pct.toFixed(x.pct < 10 ? 1 : 0) + '%</span>' +
          '<span class="usBarN usDim">' + x.n + '</span></li>';
      }).join('') + '</ul>' +
      (t.topics.length > top.length ? '<p class="usNote">' + (t.topics.length - top.length) + ' further lesson' + (t.topics.length - top.length === 1 ? '' : 's') + ' below 1 in ' + Math.round(t.total / Math.max(1, top[top.length - 1].n)) + '.</p>' : '') +
      '</div>';

    h += '<div class="usStatBox"><h4>Concepts that keep coming back</h4>';
    if (!t.repeats.length) {
      h += '<p class="usNote">Nothing in this view has been asked in two different batches yet. Widen the filters — the whole subject, all batches — and the repeats show up.</p>';
    } else {
      h += '<p class="usNote">' + t.repeats.length.toLocaleString() + ' concept' + (t.repeats.length === 1 ? '' : 's') +
        ' asked in two or more batches. These are the ones history says to learn first.</p><ul class="usReps">' +
        t.repeats.slice(0, 25).map(function (g) {
          var q = t.inView.filter(function (x) { return x.id === g.ids[0]; })[0];
          var label = q ? plain(q.raw.stem).replace(/\s+/g, ' ').slice(0, 110) : g.key;
          return '<li><button class="usRep" data-rep="' + esc(g.ids[0]) + '">' +
            '<span class="usRepN">' + g.n + '\u00d7</span>' +
            '<span class="usRepT">' + esc(label) + (label.length >= 110 ? '…' : '') + '</span>' +
            '<span class="usRepY">' + esc(g.yrs.map(function (y) { return String(y).replace(/^Batch /, ''); }).join(' · ')) + '</span>' +
            '<span class="usRepL">' + esc(g.tp) + '</span></button></li>';
        }).join('') + '</ul>';
      if (t.repeats.length > 25) h += '<p class="usNote">Showing the 25 most repeated.</p>';
    }
    h += '</div>';
    return h + '</div>';
  }
  function scoreView() {
    var c = 0, a = 0, gradeN=0, ungradedN=0;
    view.forEach(function (q) { var x = S.ans[q.id]; if (x) { a++; if(!isGraded(q)){ungradedN++;return;}gradeN++;if (x.ok) c++; } });
    /* Dec 27, like the Year 2 page: the score sits as text after the bank's counts */
    var st = $('#usSubStat'); if (st) st.textContent = view.length ? ' · ' + c + '/' + gradeN + ' correct · ' + a + ' of ' + view.length.toLocaleString() + ' answered' : '';
    $('#usScore').innerHTML = c + ' / ' + gradeN + (SUBJ==='NBMSOM_PRIVATE'?' source-key practice correct':' correct')+'<small>' + a + ' of ' + view.length + ' answered'+(ungradedN?' · '+ungradedN+' ungraded study items':'')+'</small>';
    var gs = $('#usGstat'); if (gs) gs.textContent = a + ' answered · ' + (gradeN ? Math.round(100 * c / gradeN) : 0) + '%'+(ungradedN?' source-key score':'');
    $('#usShuffle').classList.toggle('s-on', !!S.shuffle);
    [['usMistakes', 'mistakes'], ['usUnfinished', 'unfinished'], ['usDues', 'dues']].forEach(function (b) {
      var el = $('#' + b[0]); if (el) el.classList.toggle('s-on', S.mode === b[1]);
    });
    var showAll = $('#usShowAll'); if (showAll) showAll.hidden = !usViewLimited();
    var sa = $('#usStudyAll'); if (sa) sa.hidden = !/^study/.test(S.mode);
    var du = $('#usDues'); if (du) du.textContent = '📆 Dues (' + dueCount() + ')';
    if (S.mode) $('#usScore').innerHTML += '<small>' + MODE_NAME[S.mode] + ' · <button type="button" id="usExitMode" style="background:none;border:0;padding:0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit">show all</button></small>';
  }
  var MODE_NAME = { studyCoverage: 'Study next: coverage', studyReview: 'Study next: review misses', mistakes: 'Mistakes only', unfinished: 'Unfinished only', dues: 'Dues' };
  /* Spaced review: a question answered wrong is due again a day later; one
     answered right waits 2, 4, 8, 16, then 32 days as correct answers add up. */
  function isDue(h) {
    if (!h || !h.n) return false;
    var days = h.l ? Math.pow(2, Math.min(5, Math.max(1, h.n - h.w))) : 1;
    return Date.now() >= (h.at || 0) + days * 86400000;
  }
  function dueCount() { var n = 0; D.forEach(function (q) { if (isGraded(q) && isDue(S.h[q.id])) n++; }); return n; }
  function modeIds(m) {
    var ids = {}, n = 0, keep = S.mode; S.mode = '';
    D.forEach(function (q) {
      if (!pass(q)) return;
      var h = S.h[q.id];
      var hit = m === 'mistakes' ? isGraded(q) && !!(S.ans[q.id] ? !S.ans[q.id].ok : (h && h.n && !h.l))
        : m === 'unfinished' ? !S.ans[q.id]
        : isGraded(q) && isDue(h);
      if (hit) { ids[q.id] = 1; n++; }
    });
    S.mode = keep;
    return n ? ids : null;
  }
  /* Mistakes and Dues reopen their questions so they can be answered again;
     Unfinished keeps the answers already given in this round. */
  function startMode(m) {
    if (S.mode === m) { exitMode(); return; }
    var ids = modeIds(m);
    if (!ids) { flashSub(m === 'mistakes' ? 'No mistakes in this view yet.' : m === 'unfinished' ? 'Everything in this view is answered. Press New round to go again.' : 'Nothing is due for review right now.'); return; }
    closeRound();
    if (m !== 'unfinished') Object.keys(ids).forEach(function (id) { delete S.ans[id]; delete S.hint[id]; });
    S.mode = m; S.modeIds = ids; idx = 0; all();
    $('#usCard').scrollIntoView({ block: 'start' });
  }
  function usViewLimited() { return !!(activeFilterCount() || S.mode || S.tab === 'case' || S.tab === 'stats' || S.tab === 'trend'); }
  function usResetView() {
    clearTimeout(qxT);
    qxT = 0;
    S.f = blankState().f;
    S.qx = '';
    S.mode = '';
    S.modeIds = null;
    S.tab = 'sbr';
  }
  function usShowAllQuestions() {
    restoreUsmleView = false;
    usResetView();
    all();
    var status = $('#usStudyStatus'), card = $('#usCard');
    if (status) status.textContent = loading && !D.length ? 'Filters cleared. The bank is still loading.' : 'Showing all ' + view.length.toLocaleString() + ' available questions. Answer history is unchanged.';
    if (card) { card.setAttribute('tabindex', '-1'); card.focus(); }
  }
  function usStudyEligible(q) {
    if (!q || q.open || !q.raw || !q.id || q.letters.length < 2) return false;
    var r = q.raw;
    if(r.completeBank)return q.letters.indexOf(q.key)>=0;
    return /^(READY|VERIFIED)$/.test(r.studyStatus || '') &&
      /^[A-K]$/.test(String(r.correctAnswer || '')) && q.letters.indexOf(r.correctAnswer) >= 0 &&
      !!String(r.sourceTitle || '').trim() && r.hasSourceRationale === true;
  }
  function usStudyPlan(items, ans, hist) {
    var coverage = [], retest = [];
    items.forEach(function (q) {
      if (!usStudyEligible(q)) return;
      var a = ans[q.id], h = hist[q.id];
      if (!a && !(h && h.n)) coverage.push(q.id);
      else if (isGraded(q) && (a ? a.ok === false : (h && h.n && (h.l === 0 || h.l === false)))) retest.push(q.id);
    });
    if (coverage.length) return { mode: 'studyCoverage', ids: coverage };
    if (retest.length) return { mode: 'studyReview', ids: retest };
    return { mode: '', ids: [] };
  }
  function usStudyNext() {
    var keep = S.mode, tab = S.tab, candidates;
    try {
      S.mode = '';
      if (tab === 'stats' || tab === 'trend') S.tab = 'year';
      candidates = D.filter(function (q) { return pass(q); });
    } finally { S.mode = keep; S.tab = tab; }
    var plan = usStudyPlan(candidates, S.ans, S.h);
    var status = $('#usStudyStatus');
    if (!plan.ids.length) {
      status.textContent = loading ? 'The question bank is still loading.' : 'No eligible unseen questions or recorded misses match this view. If the view is limited, use Show all questions, or browse the question bank.';
      return;
    }
    var ids = Object.create(null);
    plan.ids.forEach(function (id) { ids[id] = 1; });
    if (tab === 'stats' || tab === 'trend') S.tab = 'year';
    S.mode = plan.mode; S.modeIds = ids; idx = 0; gridPage = -1; all();
    status.textContent = plan.ids.length + (plan.mode === 'studyCoverage' ? ' unseen eligible questions' : ' recorded misses to review. Existing answers stay visible');
    var card = $('#usCard');
    if (card) { card.setAttribute('tabindex', '-1'); card.focus(); }
  }
  function exitMode() { S.mode = ''; S.modeIds = null; all(); }
  function newRound() {
    ELIM = {};
    closeRound();
    S.mode = ''; S.modeIds = null; computeView();
    var clrAt = Date.now(); view.forEach(function (q) { if (S.ans[q.id]) S.clr[q.id] = clrAt; delete S.ans[q.id]; delete S.hint[q.id]; });
    S.shuffle = (Date.now() % 100000) + 1; idx = 0; all();
    $('#usCard').scrollIntoView({ block: 'start' });
  }
  function flashSub(msg) {
    var el = $('#usScore'); if (!el) return;
    var keep = el.innerHTML; el.innerHTML = '<small>' + esc(msg) + '</small>';
    setTimeout(function () { scoreView(); }, 2600);
  }
  var GRID_PAGE = 200, gridPage = -1;
  function renderGrid() {
    var hide = S.tab === 'stats' || S.tab === 'trend';
    var box = $('#usHub .usGridBox'); if (box) box.style.display = hide ? 'none' : '';
    if (hide) return;
    var g = $('#usGrid');
    var pages = Math.max(1, Math.ceil(view.length / GRID_PAGE));
    if (gridPage < 0 || gridPage >= pages) gridPage = Math.floor(idx / GRID_PAGE);
    var from = gridPage * GRID_PAGE, to = Math.min(view.length, from + GRID_PAGE);
    g.innerHTML = view.slice(from, to).map(function (q, k) {
      var i = from + k, x = S.ans[q.id];
      return '<button class="usSq ' + (x ? (x.ok ? 's-ok' : 's-bad') : '') + (S.star[q.id] ? ' s-st' : '') + (i === idx ? ' s-cur' : '') + '" data-i="' + i + '" title="' + esc(q.yr + ' · ' + q.tp + (!isGraded(q) ? ' · Ungraded practice' : '')) + '">' + (i + 1) + '</button>';
    }).join('');
    var gp = $('#usGpage');
    if (gp) gp.innerHTML = pages > 1
      ? '<button class="usBtn" data-gp="-1"' + (gridPage ? '' : ' disabled') + ' aria-label="Earlier questions">‹</button><span>' + (from + 1) + '–' + to + ' of ' + view.length + '</span><button class="usBtn" data-gp="1"' + (gridPage < pages - 1 ? '' : ' disabled') + ' aria-label="Later questions">›</button>' +
        (nbBank()?'<label for="usJumpNumber">Jump to</label><input type="number" id="usJumpNumber" aria-label="Jump to question number" required min="1" max="'+view.length+'" placeholder="1–'+view.length+'" style="width:90px;max-width:100%;padding:6px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink)"><button class="usBtn" id="usJumpGo" type="button">Go</button>':'')
      : '';
    var c = $('.usSq.s-cur', g);
    if (c) { var t = c.offsetTop - g.offsetTop; if (t < g.scrollTop || t > g.scrollTop + g.clientHeight - 40) g.scrollTop = t - 80; }
  }
  function img(id, alt) {
    /* A path or full address (images kept with the site) is used as is;
       anything else is a Drive file id. */
    if (/^(\/|https?:)/.test(String(id))) return '<img loading="lazy" decoding="async" alt="' + esc(alt) + '" src="' + esc(id) + '">';
    /* Drive pictures are kept on the site under usmle/dimg so they show for
       everyone; a picture not copied yet falls back to Drive. */
    var did = String(id).replace(/[^A-Za-z0-9_-]/g, '');
    return '<img loading="lazy" decoding="async" alt="' + esc(alt) + '" src="/usmle/dimg/' + did + '.jpg" data-gd="' + did + '" onerror="if(this.dataset.gd){this.src=\'https://lh3.googleusercontent.com/d/\'+this.dataset.gd+\'=w1200\';this.removeAttribute(\'data-gd\');}">';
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
  function usRatioExact(v) {
    // Only transport line endings and surrounding blank lines are immaterial.
    return String(v==null?'':v).replace(/\r\n?/g,'\n').replace(/^(?:[ \t]*\n)+|(?:\n[ \t]*)+$/g,'');
  }
  function usRatioSourceLabel(v, allowColon) {
    var same = usRatioExact(v), m = /^\((Choices?) ([A-K](?:[ \t]*(?:,[ \t]*(?:and[ \t]+)?|and[ \t]+|&[ \t]*)[A-K])*)\)[ \t]+/i.exec(same);
    if (!m && allowColon) m = /^(Choices?) ([A-K](?:[ \t]*(?:,[ \t]*(?:and[ \t]+)?|and[ \t]+|&[ \t]*)[A-K])*)[ \t]*:[ \t]+/i.exec(same);
    if (!m) return {letters:[], text:same};
    var labels = m[2].replace(/,[ \t]*and[ \t]+/gi, ',').split(/[ \t]*(?:,|and|&)[ \t]*/i).map(function(v){return v.toUpperCase();});
    if ((m[1].toLowerCase()==='choice' && labels.length!==1) || (m[1].toLowerCase()==='choices' && labels.length<2) ||
        new Set(labels).size!==labels.length) return {letters:[],text:same};
    return {letters:labels,text:same.slice(m[0].length)};
  }
  // Match only equivalent display text, not similar vocabulary. Keep structured,
  // educational, figure, and citation blocks in the original explanation.
  function usRatioProtected(text) {
    return /(?:educational\s+objective|^\s*(?:[-*+•◦▪‣]\s|\d+[.)]\s|#{1,6}\s|```|~~~)|[|<]|!?\[[^\]]+\]\(|https?:\/\/)/im.test(text);
  }
  function usRatioDisplayKey(v) {
    var t = usRatioExact(v);
    if (!t.trim() || usRatioProtected(t)) return '';
    /* Dec 30: a closing full stop or spacing difference does not make two
       copies of the same choice note different */
    if (/[>*_`]/.test(t)) return 'exact:'+t.replace(/[\s.;:]+$/,'');
    return 'plain:'+t.normalize('NFC').replace(/\s+/g,' ').trim().replace(/[\s.;:]+$/,'');
  }
  function usChoiceRatioPlan(q) {
    var r=q.raw, authored=r.authoredChoiceRationale||{}, texts=Object.create(null),
      labels=Object.create(null), groups=new Map(), visible=new Map(), main=r.rationale;
    var eligible=!q.open&&q.ty!=='True or False', nbLabels=r.questionBankCategory==='NBMSOM_COMPLETE';
    q.letters.forEach(function(l){
      var rt=r.choiceRationales&&r.choiceRationales[l], tagged=usRatioSourceLabel(rt,nbLabels);
      texts[l]=rt;
      if(!eligible || !plain(tagged.text).trim())return;
      // A legacy full explanation projection belongs once in the main section,
      // including its objective or figures. Do not alter the stored source.
      if(!authored[l]&&l===q.key&&plain(main).trim()&&usRatioExact(rt).trim()===usRatioExact(main).trim()){
        texts[l]='';return;
      }
      if(tagged.letters.length && (tagged.letters.indexOf(l)<0 || !tagged.letters.every(function(k){return q.letters.indexOf(k)>=0;})))return;
      if(tagged.letters.length===1)texts[l]=tagged.text;
      var key=usRatioDisplayKey(tagged.text);
      if(!key)return;
      var group=groups.get(key)||[];
      group.push({letter:l,tagged:tagged});groups.set(key,group);
    });
    groups.forEach(function(entries,key){
      // A plural choice label is redundant only when all named options actually
      // share the same explanation. Otherwise retain its original attribution.
      var keep=entries.slice(), last=-1;
      while(keep.length!==last){
        last=keep.length;var owns=keep.map(function(e){return e.letter;});
        keep=keep.filter(function(e){return e.tagged.letters.every(function(l){return owns.indexOf(l)>=0;});});
      }
      if(!keep.length)return;
      var ls=keep.map(function(e){return e.letter;}), head=ls.indexOf(q.key)>=0?q.key:ls[0];
      visible.set(key,ls);
      if(ls.length<2)return;
      labels[head]=ls.slice();
      keep.forEach(function(e){
        texts[e.letter]=e.letter===head?e.tagged.text:'';
      });
    });
    if(visible.size&&typeof main==='string'){
      var raw=main.replace(/\r\n?/g,'\n');
      var pieces=raw.split(/(\n[ \t]*\n(?:[ \t]*\n)*)/);
      var longest=0, changed=false;
      visible.forEach(function(ls,key){longest=Math.max(longest,key.length);});
      for(var at=0;at<pieces.length;at+=2) {
        var ended=0;
        for(var stop=at;stop<pieces.length;stop+=2){
          var block=pieces.slice(at,stop+1).join('');
          if(!block||block.length>longest+128||usRatioProtected(block))break;
          var mark=usRatioSourceLabel(block,nbLabels), owners=visible.get(usRatioDisplayKey(mark.text));
          if(owners&&mark.letters.every(function(l){return owners.indexOf(l)>=0;}))ended=stop+1;
        }
        if(ended>at){for(var i=at;i<ended;i++)pieces[i]='';at=ended-1;changed=true;}
      }
      if(changed)main=pieces.join('');
    }
    /* Dec 30, "if the ratio was already at the per choice ratio remove them
       from here": a (Choice X) paragraph goes when every choice it names
       already shows its own explanation under the choice. */
    if(eligible&&typeof main==='string'){
      var shown=Object.create(null);
      q.letters.forEach(function(l){if(plain(texts[l]||'').trim())shown[l]=1;});
      Object.keys(labels).forEach(function(h){(labels[h]||[]).forEach(function(l){shown[l]=1;});});
      var segs=main.replace(/\r\n?/g,'\n').split(/\n[ \t]*\n|\n(?=[ \t]*\(Choices? [A-K])/), cut=false;
      segs=segs.filter(function(b){
        var mk=usRatioSourceLabel(b,nbLabels);
        if(mk.letters.length&&!/educational\s+objective/i.test(b)&&mk.letters.every(function(l){return shown[l];})){cut=true;return false;}
        return true;
      });
      if(cut)main=segs.join('\n\n');
    }
    return {texts:texts,labels:labels,main:main};
  }

  // An original learning aid, separate from the source answer and source artwork.
  function usOriginalChoiceVisual(q, letter) {
    if (q.id !== 'USMLE-SBR-0659' || letter !== 'B' || q.key !== 'B' ||
        q.raw.sourceTitle !== 'Cardiovascular' || q.raw.choices.B !== 'Interatrial septum' ||
        !/right femoral vein/i.test(q.raw.stem) || !/left atrium/i.test(q.raw.stem)) return '';
    return '<figure class="usCut"><img loading="lazy" src="/assets/transseptal-study-route.svg" alt="Femoral vein through the iliac vein and inferior vena cava to the right atrium, then through the interatrial septum at the fossa ovalis to the left atrium."><figcaption>Original anatomy schematic · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11632303/">Reference: 2024 AF ablation consensus</a></figcaption></figure>';
  }
  // Supplementary archive exhibits are deliberately separated by reveal phase.
  function isAllowedRecallVisual(v, phase) {
    return v && v.phase === phase && typeof v.src === 'string' &&
        (v.src === '/usmle/figures/nbmsom/f23-q-p105-1.jpg' || /^\/usmle\/figures\/mock-recalls\/p\d{3,5}-\d+\.jpg$/.test(v.src) || /^\/usmle\/figures\/nbmsom\/f\d{1,2}-(?:b0[1-4]-)?p\d{3,5}-\d+\.jpg$/.test(v.src) || /^\/usmle\/figures\/nbmsom\/sample20\d{2}-q\d{3}-\d+\.jpg$/.test(v.src));
  }
  function renderRecallVisuals(q, phase) {
    var refs = q.raw.recallVisuals || [];
    var listed = refs.filter(function(v) { return isAllowedRecallVisual(v, phase); });
    if (!listed.length) return '';
    return '<div class="usFig usRecallFigures">' + listed.map(function(v) {
      return '<figure class="usCut" style="margin:6px 0;max-width:100%">' +
        img(v.src, phase === 'question' ? 'Question exhibit' : 'Supplemental figure') +
        '<figcaption style="font-size:12px;line-height:1.45">' +
        esc(phase === 'question' ? (v.caption === 'Answer-choice table' ? 'Answer-choice table' : v.caption === 'Laboratory findings' ? 'Laboratory findings' : 'Exhibit') : (v.caption || 'Supplemental figure')) +
        '</figcaption></figure>';
    }).join('') + '</div>';
  }
  /* ---------- Lessons and concepts (Dec 27) ----------
     "Prioritize fixing usmle ui for the lessons and concepts": the same side list as the Year 2 hub. Each
     system (or the bank's own topic) is a lesson; its questions group into concepts by usmle-concepts.json,
     tried on the question's topic, then its educational objective, then its stem. Questions no concept
     claims sit in the lesson's "Unclassified" concept, so every question shows. */
  var UC = null, ucWait = null, ucFor = null, ucOpen = {}, ucSide = '', ucOutline = (function () { try { return localStorage.getItem('usOutlineM') === '1'; } catch (e) { return false; } })();
  function ucLoad(done) {
    if (UC) { done(); return; }
    if (!ucWait) {
      ucWait = [];
      fetch('/usmle-concepts.json?v=5', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); }).then(function (j) {
        var rx = {};
        Object.keys(j.systems || {}).forEach(function (s) { rx[s] = (j.systems[s] || []).map(function (c) { return [c[0], new RegExp(c[1], 'i')]; }); });
        UC = { rx: rx, ids: j.ids || {}, nb: j.nb || {}, order: j.order || [], al: (j.alias || []).map(function (a) { return [new RegExp(a[0], 'i'), a[1]]; }) };
      }).catch(function () { UC = { rx: {}, order: [], al: [] }; }).then(function () { var w = ucWait; ucWait = null; ucFor = null; w.forEach(function (f) { try { f(); } catch (e) {} }); });
    }
    ucWait.push(done);
  }
  function ucSys(lesson) {
    if (!UC) return '';
    if (UC.rx[lesson]) return lesson;
    for (var i = 0; i < UC.al.length; i++) if (UC.al[i][0].test(lesson)) return UC.al[i][1];
    return '';
  }
  /* the system and concept whose patterns match a text best (used to place a question with no system) */
  function ucScan(txt) {
    var gb = '', gs = '', gn = 0;
    (UC && UC.order || []).forEach(function (sy) {
      (UC.rx[sy] || []).forEach(function (c) {
        if (c[1].source === '.') return;
        var re = new RegExp(c[1].source, 'gi'), m, seen = {}, k = 0;
        while ((m = re.exec(txt))) { if (!m[0]) { re.lastIndex++; continue; } var w = m[0].toLowerCase(); if (!seen[w]) { seen[w] = 1; k++; } }
        if (k > gn) { gn = k; gb = c[0]; gs = sy; }
      });
    });
    return [gs, gb];
  }
  function ucAssign() {
    if (ucFor === D) return;
    ucFor = D;
    var MIXQ = mixOn();
    var byKey = {}, list = [], topicN = {};
    /* a topic shared by many questions is a section name, not a topic */
    D.forEach(function (q) { var t = (q.tp || '') + '\u0001' + String((q.raw && q.raw.topic) || ''); topicN[t] = (topicN[t] || 0) + 1; });
    var best = function (rl, s) {
      var b = '', bs = 0;
      for (var k = 0; k < rl.length; k++) {
        var re = new RegExp(rl[k][1].source, 'gi'), m, seen = {}, n = 0;
        while ((m = re.exec(s))) { if (!m[0]) { re.lastIndex++; continue; } var w = m[0].toLowerCase(); if (!seen[w]) { seen[w] = 1; n++; } }
        if (n > bs) { bs = n; b = rl[k][0]; }
      }
      return b;
    };
    D.forEach(function (q) {
      var r = q.raw || {}, les = q.tp || 'Other questions', name = r.conceptLabel ? String(r.conceptLabel).trim() : '';
      var sys = ucSys(les), rl = (UC && UC.rx[sys]) || [];
      /* Dec 27, "have all of them classified": NBMSOM questions carry no system, so each one is placed by the map
         built from its stem and key (usmle-concepts.json "nb", system*100 + concept), and lessons are the 21 systems. */
      if (!name && UC && UC.nb) {
        var nk = [q.id, r.canonicalId, String(q.id || '').replace(/^NBMSOM-/i, '')], nv = null;
        for (var z = 0; z < nk.length && nv == null; z++) if (nk[z] && UC.nb[nk[z]] != null) nv = UC.nb[nk[z]];
        if (nv != null && UC.order[Math.floor(nv / 100)]) {
          sys = UC.order[Math.floor(nv / 100)]; rl = UC.rx[sys] || []; les = sys;
          if (rl[nv % 100]) name = rl[nv % 100][0];
        }
      }
      if (!name && !r.conceptLabel && UC && sys && les !== sys && UC.nb && !UC.ids[q.id]) les = sys;
      if (!name && !sys && UC && UC.order.length) {
        var txt = plain(r.stem || '') + ' ' + plain((r.choices && r.choices[q.key]) || ''), gb = '', gs = '', gn = 0;
        UC.order.forEach(function (sy) {
          (UC.rx[sy] || []).forEach(function (c) {
            if (c[1].source === '.') return;
            var re = new RegExp(c[1].source, 'gi'), m, seen = {}, k = 0;
            while ((m = re.exec(txt))) { if (!m[0]) { re.lastIndex++; continue; } var w = m[0].toLowerCase(); if (!seen[w]) { seen[w] = 1; k++; } }
            if (k > gn) { gn = k; gb = c[0]; gs = sy; }
          });
        });
        sys = gs || UC.order[0]; rl = UC.rx[sys] || []; les = sys; name = gb || (rl[0] && rl[0][0]) || '';
      }
      if (!name && UC && UC.ids && UC.ids[q.id] != null && rl[UC.ids[q.id]]) name = rl[UC.ids[q.id]][0];
      if (!name) {
        var tp = String(r.topic || '');
        if (tp && tp !== les && topicN[les + '\u0001' + tp] < 12) for (var k = 0; k < rl.length; k++) if (rl[k][1].test(tp)) { name = rl[k][0]; break; }
        if (!name && r.eduObjective) name = best(rl, String(r.eduObjective));
        if (!name) name = best(rl, plain(r.stem || '') + ' ' + plain((r.choices && r.choices[q.key]) || ''));
      }
      if (!name && rl.length) name = best(rl, les + ' ' + String(r.topic || '') + ' ' + plain(r.stem || '')) || best(rl, String(r.topic || '')) || rl[rl.length > 7 ? 7 : 0][0];
      /* Mixed set: every question sits under one of the systems, so the three sets share lessons */
      if (MIXQ && UC && UC.order.length && UC.order.indexOf(les) < 0) {
        var txt2 = plain(r.stem || '') + ' ' + plain((r.choices && r.choices[q.key]) || ''), s2 = ucSys(les) || ucSys(String(r.topic || ''));
        if (!s2) s2 = ucScan(String(name || '') + ' ' + String(r.topic || '') + ' ' + txt2)[0] || UC.order[0];
        var rl2 = UC.rx[s2] || [], kept = false;
        for (var z2 = 0; z2 < rl2.length; z2++) if (rl2[z2][0] === name) { kept = true; break; }
        if (!kept) name = best(rl2, String(name || '') + ' ' + String(r.topic || '') + ' ' + txt2) || name || '';
        les = s2; sys = s2; rl = rl2;
      }
      var uncl = !name; if (uncl) name = 'Unclassified';
      var key = les + '\u0001' + name, c = byKey[key];
      if (!c) {
        var ri = -1; for (var m = 0; m < rl.length; m++) if (rl[m][0] === name) { ri = m; break; }
        c = byKey[key] = { lesson: les, short: les, label: name, uncl: uncl, n: 0, sys: sys, ri: uncl ? 998 : ri < 0 ? 500 : ri };
        list.push(c);
      }
      c.n++; q.cl = c;
    });
    var order = (UC && UC.order) || [];
    var lo = function (c) { var i = order.indexOf(c.sys); return i < 0 ? 999 : i; };
    list.sort(function (a, b) { return lo(a) - lo(b) || (a.lesson < b.lesson ? -1 : a.lesson > b.lesson ? 1 : 0) || a.ri - b.ri || b.n - a.n || (a.label < b.label ? -1 : 1); });
    list.forEach(function (c, k) { c.id = 'uc' + k; c.k = k; });
    /* NBMSOM items come with no discipline ("Unclassified"): their Discipline chip shows the system they were placed in */
    var yc = {}, moved = false;
    D.forEach(function (q) {
      if (q.raw && q.raw.questionBankCategory === 'NBMSOM_COMPLETE' && q.cl && q.yr !== q.cl.lesson && (!q.yr0 || q.yr === q.yr0)) { q.yr0 = q.yr0 || q.yr; q.yr = q.cl.lesson; moved = true; }
      yc[q.yr] = 1;
    });
    if (moved) { var od = (UC && UC.order) || []; YRO = Object.keys(yc).sort(function (a, b) { var x = od.indexOf(a), y = od.indexOf(b); return (x < 0 ? 999 : x) - (y < 0 ? 999 : y) || (a < b ? -1 : 1); }); }
  }
  function ucRec(q) { var a = S.ans[q.id]; return a ? a : null; }
  /* the sets (QB / NB / MR) that have questions in a lesson or concept of the mixed set */
  function ucBkMarks(bk) {
    if (!bk || !mixOn()) return '';
    var h = ['QB', 'NB', 'MR'].filter(function (k) { return bk[k]; }).map(function (k) { return '<b class="s-' + k.toLowerCase() + '" title="' + esc(MIXB[k].n) + ': ' + bk[k] + '">' + k + '</b>'; }).join('');
    return h ? '<span class="sxHyC">' + h + '</span>' : '';
  }
  function ucMBar(done, n, bad, practice) {
    var st = !done ? 'none' : done < n ? 'prog' : bad ? 'fix' : practice ? 'prog' : 'ok', pct = n ? Math.max(done ? 4 : 0, Math.round(100 * done / n)) : 0;
    return '<i class="sxOlBar s-' + st + '"><b style="width:' + pct + '%"></b></i>';
  }
  /* Dec 29: rounds per concept, as in Year 2. Each time every question in a
     concept has an answer, the round's score is kept in S.cr. A new round
     clears the concept's answers; a mistakes-only round clears just the
     questions whose latest answer was wrong. Ungraded practice items count
     as done but not toward the score. Older attempts stay in history. */
  function crKey(c) { return String(c.lesson || '') + '\u0001' + String(c.label || ''); }
  /* The concept count comes from the entire loaded bank, not the filtered view. */
  function crWhole(c, n) { return !loading && n > 0 && n === c.n; }
  function crHtml(c, from, to) {
    S.cr = S.cr || {}; S.cra = S.cra || {};
    var n = 0, done = 0, ok = 0, bad = 0, g = 0;
    for (var j = from; j <= to; j++) {
      var q = view[j], r = ucRec(q); n++;
      if (r) { done++; if (isGraded(q)) { g++; if (r.ok) ok++; else bad++; } } else if (isGraded(q)) g++;
    }
    var cid = crKey(c), act = S.cra[cid] || null, list = S.cr[cid] || [];
    var whole = crWhole(c, n);
    if (whole && done >= n && g && !(act && act.logged)) {
      var rec = { t: Date.now(), n: g, ok: ok, k: act ? act.k : 'r' };
      if (act && act.k === 'm' && act.ids) {
        var redo = 0, fixed = 0;
        for (var m = from; m <= to; m++) if (act.ids.indexOf(view[m].id) >= 0) { redo++; var rr = ucRec(view[m]); if (rr && rr.ok) fixed++; }
        rec.rn = redo; rec.rok = fixed;
      }
      list = S.cr[cid] = list.concat([rec]).slice(-30);
      S.cra[cid] = { k: rec.k, t: act ? act.t : 0, logged: true };
      save();
    }
    var past = list.length ? '<div class="sxCrPast"><b>Your rounds:</b> ' + list.map(function (x, i) {
      return '<span class="sxCrR' + (x.ok >= x.n ? ' s-ok' : '') + '">' + (i + 1) + '. ' + (x.k === 'm' ? 'Mistakes ' + (x.rok || 0) + '/' + (x.rn || 0) + ' fixed' : x.ok + '/' + x.n) + '</span>';
    }).join('') + '</div>' : '';
    if (!(n && done >= n)) return past;
    if (!whole) return '<div class="sxCr" role="group" aria-label="Selection finished"><div class="sxCrHd">' + (loading ? '✔ Loaded selection finished (bank still loading)' : '✔ Filtered selection finished') + '</div>' + past + '</div>';
    var head = !g ? '✔ Concept finished (practice only)' : bad ? '✔ Concept finished: ' + ok + ' of ' + g + ' right now' : '🏆 Concept mastered: all ' + g + ' right';
    return '<div class="sxCr" role="group" aria-label="Concept finished"><div class="sxCrHd">' + head + '</div>' + past +
      '<div class="sxCrGo">' + (bad ? '<button type="button" class="usBtn s-main" data-crmis="' + from + '">❌ Mistakes only (' + bad + ')</button>' : '') +
      '<button type="button" class="usBtn" data-crnew="' + from + '">🔁 New round</button></div></div>';
  }
  function crStart(at, onlyWrong) {
    var c = view[at] && view[at].cl; if (!c) return;
    var visible = view.filter(function (q) { return q.cl === c; }).length;
    if (!crWhole(c, visible)) return;
    S.cr = S.cr || {}; S.cra = S.cra || {};
    var ids = [], first = -1;
    view.forEach(function (q, j) {
      if (q.cl !== c) return;
      var r = ucRec(q);
      if (onlyWrong && (!r || r.ok || !isGraded(q))) return;
      ids.push(q.id); delete S.ans[q.id]; if (S.hint) delete S.hint[q.id]; delete ELIM[q.id];
      if (first < 0) first = j;
    });
    if (first < 0) return;
    S.cra[crKey(c)] = { k: onlyWrong ? 'm' : 'r', t: Date.now(), ids: onlyWrong ? ids : null, logged: false };
    save(); idx = first; shownAt = Date.now(); all();
    for (var i = 0; i < view.length; i++) if (view[i].id === ids[0]) { idx = i; break; }
    soft(); $('#usCard').scrollIntoView({ block: 'start' });
  }
  function ucBar(q) {
    var c = q.cl; if (!c) return '';
    var from = idx, to = idx;
    while (from > 0 && view[from - 1].cl === c) from--;
    while (to < view.length - 1 && view[to + 1].cl === c) to++;
    var lessons = [], byL = {}, seen = {};
    view.forEach(function (x, j) {
      var k = x.cl; if (!k) return;
      var L = byL[k.lesson];
      if (!L) { L = byL[k.lesson] = { name: k.lesson, short: k.short, at: j, list: [], done: 0, total: 0, bad: 0, practice: 0 }; lessons.push(L); }
      var rx = ucRec(x);
      L.total++; if (rx) { L.done++; if (!isGraded(x)) L.practice++; else if (!rx.ok) L.bad++; }
      if (!seen[k.id]) { seen[k.id] = { c: k, at: j, n: 0, done: 0, bad: 0, practice: 0 }; L.list.push(seen[k.id]); }
      var E = seen[k.id]; E.n++; if (rx) { E.done++; if (!isGraded(x)) E.practice++; else if (!rx.ok) E.bad++; }
      if (x.bk) { E.bk = E.bk || {}; E.bk[x.bk] = (E.bk[x.bk] || 0) + 1; L.bk = L.bk || {}; L.bk[x.bk] = (L.bk[x.bk] || 0) + 1; }
    });
    var allC = []; lessons.forEach(function (L) { L.list.forEach(function (e) { allC.push(e); }); });
    var at = 0; allC.forEach(function (e, k) { if (e.c === c) at = k; });
    var L = byL[c.lesson], li = lessons.indexOf(L), ci = 0;
    L.list.forEach(function (e, k) { if (e.c === c) ci = k; });
    var dots = '';
    for (var j = from; j <= to; j++) {
      var r = ucRec(view[j]);
      dots += '<button type="button" class="usSq' + (view[j].bk ? ' usSqBk s-b' + view[j].bk.toLowerCase() : '') + (r ? (r.ok ? ' s-ok' : ' s-bad') : '') + (S.star[view[j].id] ? ' s-st' : '') + (j === idx ? ' s-cur' : '') + '" data-i="' + j + '" aria-label="Question ' + (j - from + 1) + ' of this concept' + (view[j].bk ? ', ' + MIXB[view[j].bk].n : '') + (!isGraded(view[j]) ? ', ungraded practice' : '') + '">' + (j - from + 1) + '</button>';
    }
    ucSide = ucOutlineHtml(lessons, L, c);
    var pct = L.total ? Math.round(100 * L.done / L.total) : 0;
    return '<div class="sxCl" role="group" aria-label="Concept">' +
      '<div class="sxClTop"><span class="sxClLes"><span class="sxClK">Lesson ' + (li + 1) + '</span> ' + esc(L.short) + '</span></div>' +
      '<div class="sxClName"><span class="sxClK">Concept ' + (li + 1) + '.' + (ci + 1) + '</span> ' + esc(c.label) + (seen[c.id] ? ucBkMarks(seen[c.id].bk) : '') + '</div>' +
      '<div class="sxClProg" title="' + L.done + ' of ' + L.total + ' answered in ' + esc(L.short) + '"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sxClDots">' + dots + '</div>' + crHtml(c, from, to) +
      '<div class="sxClNav"><div class="sxClBtns"><button type="button" class="usBtn" data-clgo="' + (at > 0 ? allC[at - 1].at : '') + '"' + (at > 0 ? '' : ' disabled') + '>◀ Previous concept</button>' +
      '<button type="button" class="usBtn" data-clgo="' + (at < allC.length - 1 ? allC[at + 1].at : '') + '"' + (at < allC.length - 1 ? '' : ' disabled') + '>Next concept ▶</button></div></div></div>';
  }
  function ucOutlineHtml(lessons, L, c) {
    var h = '<div class="sxOl' + (ucOutline ? '' : ' s-shut') + '"><button type="button" class="sxOlTog" data-sbol="1" aria-expanded="' + ucOutline + '"><span><span class="sxOlCaret">' + (ucOutline ? '▾' : '▸') + ' </span>Lessons and concepts</span><span class="sxOlP">' + lessons.length + (lessons.length === 1 ? ' lesson' : ' lessons') + '</span></button>';
    if (mixOn()) h += '<div class="sxOlKey usBkKey usBkF" role="group" aria-label="Show questions from">' + ['QB', 'NB', 'MR'].map(function (k) { var on = !BKOFF[k]; return '<button type="button" class="usBkB' + (on ? ' s-on' : '') + '" data-bkf="' + k + '" aria-pressed="' + on + '"><b class="s-' + k.toLowerCase() + '">' + k + '</b>' + esc(MIXB[k].n) + '</button>'; }).join('') + '</div>';
    h += '<ol class="sxOlL">' + lessons.map(function (x, k) {
      var open = ucOpen[x.name] != null ? ucOpen[x.name] : x === L;
      var row = '<li class="sxOlLi' + (x === L ? ' s-cur' : '') + '"><button type="button" class="sxOlLes" data-sbles="' + esc(x.name) + '" aria-expanded="' + open + '"><span class="sxOlK">Lesson ' + (k + 1) + ' · ' + x.list.length + (x.list.length === 1 ? ' concept' : ' concepts') + '</span><span class="sxOlCar">' + (open ? '▾' : '▸') + '</span><span class="sxOlN">' + (k + 1) + '.</span><span class="sxOlT">' + esc(x.short) + '</span>' + ucBkMarks(x.bk) + '<span class="sxOlP">' + x.done + '/' + x.total + '</span>' + ucMBar(x.done, x.total, x.bad, x.practice) + '</button>';
      if (open) {
        row += '<ol class="sxOlCs">' + x.list.map(function (e, j) {
          var cur = e.c === c, full = e.done >= e.n;
          return '<li><button type="button" class="sxOlC' + (cur ? ' s-cur' : '') + (full && !e.bad && !e.practice ? ' s-done' : full && e.bad ? ' s-fixme' : e.done ? ' s-part' : '') + '" data-clgo="' + e.at + '"' + (cur ? ' aria-current="true"' : '') + '><span class="sxOlN">' + (k + 1) + '.' + (j + 1) + '</span><span class="sxOlT">' + esc(e.c.label) + '</span>' + ucBkMarks(e.bk) + '<span class="sxOlP">' + (full && !e.bad && !e.practice ? '✔ ' : '') + e.done + '/' + e.n + '</span>' + ucMBar(e.done, e.n, e.bad, e.practice) + '</button></li>';
        }).join('') + '</ol>';
      }
      return row + '</li>';
    }).join('') + '</ol>';
    return h + '</div>';
  }
  function ucWrap(html) {
    var side = ucSide; ucSide = '';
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
    var nav = document.querySelector('#usCard .usNav');
    if (!nav || !nav.getClientRects().length) return;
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
    var dy = active ? Math.round(Math.max(question.top - naturalTop, edge - naturalBottom) / scale) : 0;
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
  function ucScroll() {
    var list = $('#usCard .sxOlL'), cur = list && list.querySelector('.sxOlC.s-cur');
    if (!list || !cur || !list.clientHeight) return;
    var top = cur.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - 40) list.scrollTop = Math.max(0, top - 60);
  }
  /* First unanswered question from the start of the list, for a fresh open. */
  ucLoad(function () { if (mounted && S && S.tab === 'sbr' && D.length) all(); });
  function ucFirstOpen() {
    for (var i = 0; i < view.length; i++) { var id = view[i].id; if (!S.ans[id] && !(S.h[id] && S.h[id].n)) return i; }
    return 0;
  }
  /* ---------- Dec 28: Year 2 tools ----------
     COTE uses the same device list as Year 2 and Year 3, so one copy holds every bank.
     Cross-outs last for the visit and reset each round. Scratch notes save with this
     bank's progress; drawings stay on this device. */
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
    if (ch) { try { flagMirror(); } catch (e) {} save(); coteAcct(true); }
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
    S.fl = S.fl || {};
    var o = S.fl[q.id] || {};
    S.fl[q.id] = { t: Date.now(), n: note == null ? (o.n || '') : String(note).trim().slice(0, 300), d: on ? 0 : 1 };
    flagMirror(); save(); coteAcct(true);
  }
  /* Dec 29: COTE reports also go to the signed-in account (key cote.<bank>), so they can be read and
     fixed without copying them out of the device. Read, merge (newer wins), then write. */
  var coteAcctAt = {}, coteAcctBusy = false;
  function coteAcct(push) {
    var run = bridge(), subj = SUBJ, st = S; if (!run || !token() || !subj || !st) return;
    if (!push && coteAcctAt[subj]) return;
    if (coteAcctBusy) { setTimeout(function () { coteAcct(push); }, 3000); return; }
    coteAcctBusy = true; coteAcctAt[subj] = Date.now();
    var done = function () { coteAcctBusy = false; };
    run.withSuccessHandler(function (res) {
      var acc = (res && res.data && res.data.fl) || {}, ch = false;
      st.fl = st.fl || {};
      Object.keys(acc).forEach(function (id) { var n = acc[id], o = st.fl[id];
        if (Array.isArray(n) && (!o || n[0] > (o.t || 0))) { st.fl[id] = { t: n[0], n: n[1] || '', d: n[2] ? 1 : 0 }; ch = true; } });
      if (ch && S === st) { try { flagMirror(); save(); soft(); } catch (e) {} }
      var mine = {}, diff = !push ? false : true;
      Object.keys(st.fl).forEach(function (id) { var f = st.fl[id]; if (f && f.t) { mine[id] = [f.t, String(f.n || '').slice(0, 300), f.d ? 1 : 0]; var a = acc[id]; if (!a || a[0] !== f.t || a[2] !== (f.d ? 1 : 0)) diff = true; } });
      if (!diff) { done(); return; }
      run.withSuccessHandler(done).withFailureHandler(done).saveMyStudyProgress({ authToken: token(), key: 'cote.' + subj, data: { v: 1, fl: mine }, clientUpdatedAt: new Date().toISOString() });
    }).withFailureHandler(done).getMyStudyProgress(token(), 'cote.' + subj);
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
    var pn = $('#usFlagsPanel'); if (!pn) return;
    if (!open) { pn.hidden = true; pn.innerHTML = ''; return; }
    var n = flagCount();
    pn.hidden = false;
    pn.innerHTML = '<p><strong>' + n + ' COTE question' + (n === 1 ? '' : 's') + '</strong> on this device, every bank. When you are signed in they are saved to your account and get fixed from there, and each one clears once its question is fixed.</p>' +
      '<textarea id="usFlagsText" readonly aria-label="COTE questions">' + esc(flagText()) + '</textarea>' +
      '<div class="usFlagAct"><button class="usBtn" id="usFlagsCopy">Copy</button><button class="usBtn" id="usFlagsClose">Close</button></div>';
  }
  var ELIM = {};
  function usElimDecorate() {
    var card = $('#usCard'), q = view[idx]; if (!card || !q || !q.id || q.open) return;
    var st = ELIM[q.id] || {};
    if (Array.isArray(q.letters) && q.letters.length <= 2) return;
    Array.prototype.forEach.call(card.querySelectorAll('.usOpts .usOpt[data-l]'), function (b) {
      if (b.closest('table')) return;
      var l = b.dataset.l, on = !b.disabled && !!st[l];
      b.classList.toggle('s-x', on);
      var w = b.parentNode && b.parentNode.classList.contains('usXw') ? b.parentNode : null;
      if (b.disabled) { if (w) { var ox = w.querySelector('.usX'); if (ox) ox.parentNode.removeChild(ox); } return; }
      if (!w) { w = document.createElement('div'); w.className = 'usXw'; b.parentNode.insertBefore(w, b); w.appendChild(b); }
      var x = w.querySelector('.usX');
      if (!x) { x = document.createElement('button'); x.type = 'button'; x.className = 'usX'; x.dataset.x = l; x.textContent = '\u2715'; w.appendChild(x); }
      x.classList.toggle('s-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
      x.setAttribute('aria-label', (on ? 'Bring back choice ' : 'Cross out choice ') + (b.querySelector('.s-L') ? b.querySelector('.s-L').textContent : l));
      x.title = on ? 'Bring back' : 'Cross out';
    });
  }
  function usElimToggle(l) {
    var q = view[idx]; if (!q || !q.id) return;
    var st = ELIM[q.id] || (ELIM[q.id] = {}); st[l] = !st[l];
    usElimDecorate();
  }
  var PAD_KEY = 'bmsom-sx-pad|', padPencil = false, padTool = 'pen', padClearAt = 0, padNoteT = 0;
  function padLoad(id) { try { return JSON.parse(localStorage.getItem(PAD_KEY + id) || 'null') || { h: 260, s: [] }; } catch (e) { return { h: 260, s: [] }; } }
  function padSave(id, d) { try { if (!d.s.length && d.h <= 260) localStorage.removeItem(PAD_KEY + id); else localStorage.setItem(PAD_KEY + id, JSON.stringify(d)); } catch (e) {} }
  function padHtml(q, part) {
    var id = q ? String(q.id) : ''; if (!id) return '';
    var d = padLoad(id), note = (S.notes && S.notes[id]) || '', has = d.s.length || note;
    if (part === 'btn') return '<button type="button" class="usBtn usPadT' + (S.padOn ? ' s-on' : '') + '" data-pad="toggle" aria-expanded="' + (S.padOn ? 'true' : 'false') + '">✏️ Scratch' + (has && !S.padOn ? ' · has work' : '') + '</button>';
    if (!S.padOn) return '';
    return '<div class="usPad" data-padid="' + esc(id) + '">' +
      '<div class="usPadTools" role="toolbar" aria-label="Scratch tools">' +
      '<button type="button" class="usBtn' + (padTool === 'pen' ? ' s-on' : '') + '" data-pad="pen">✒️ Pen</button>' +
      '<button type="button" class="usBtn' + (padTool === 'erase' ? ' s-on' : '') + '" data-pad="erase">🧽 Eraser</button>' +
      '<button type="button" class="usBtn" data-pad="undo">↶ Undo</button>' +
      '<button type="button" class="usBtn" data-pad="clear">' + (Date.now() - padClearAt < 3000 ? 'Tap again to clear' : '🗑 Clear') + '</button>' +
      '<button type="button" class="usBtn" data-pad="taller">↕ More space</button></div>' +
      '<canvas class="usPadCv" id="usPadCv" style="height:' + d.h + 'px" aria-label="Drawing area for working this question"></canvas>' +
      '<textarea class="usPadNote" id="usPadNote" rows="2" placeholder="Typed notes for this question">' + esc(note) + '</textarea></div>';
  }
  function padStroke(c, st, w) {
    var pts = st.p; if (!pts || pts.length < 2) return;
    c.globalCompositeOperation = st.e ? 'destination-out' : 'source-over';
    c.strokeStyle = '#ffffff'; c.lineWidth = st.e ? 22 : 2.2;
    c.beginPath(); c.moveTo(pts[0] / 1000 * w, pts[1]);
    if (pts.length === 2) c.lineTo(pts[0] / 1000 * w + 0.1, pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i] / 1000 * w, pts[i + 1]);
    c.stroke(); c.globalCompositeOperation = 'source-over';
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
  function padMount() {
    var box = document.querySelector('#usHub .usPad'), cv = box && box.querySelector('#usPadCv');
    if (!cv) return;
    var id = box.getAttribute('data-padid'), d = padLoad(id), cur = null;
    padDraw(cv, d);
    var pm = { id: id, d: d };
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
    var note = box.querySelector('#usPadNote');
    if (note) note.addEventListener('input', function () {
      var v = note.value; S.notes = S.notes || {};
      if (v.trim()) S.notes[pm.id] = v.slice(0, 4000); else delete S.notes[pm.id]; S.noteT = S.noteT || {}; S.noteT[pm.id] = Date.now();
      clearTimeout(padNoteT); padNoteT = setTimeout(save, 700);
    });
  }
  function padAct(a) {
    var box = document.querySelector('#usHub .usPad'), id = box ? box.getAttribute('data-padid') : '';
    if (a === 'toggle') { S.padOn = !S.padOn; soft(); return; }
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
  function renderCard() {
    if (S.tab === 'stats') { $('#usCard').innerHTML = renderStats(); return; }
    if (S.tab === 'trend') { $('#usCard').innerHTML = renderTrends(); return; }
    var el = $('#usCard');
    if (!view.length) {
      el.innerHTML = '<div class="usEmpty">' + (loading && !D.length ? 'Loading questions…' :
        D.length && usViewLimited() ? 'No questions match these filters.<br><button type="button" class="usBtn" id="usEmptyShowAll">Show all questions</button>' :
        'No questions loaded yet.') + '</div>';
      return;
    }
    var q = view[idx], r = q.raw, x = S.ans[q.id], h = S.hint[q.id] || 0;
    S.pos[posKey()] = q.id; hereMark(q);
    var examUnanswered=nbActive()&&!x&&!(mixOn()&&q.bk==='QB');
    if(examUnanswered)h=0;
    var out = q.open ? '' : eliminated(q), ratioPlan=x&&!q.open?usChoiceRatioPlan(q):null;
    var ord = !q.open ? usChoiceOrder(q, r) : null, show = null;
    if (ord) { show = {}; var back = {}; ord.forEach(function (l, i) { var d = String.fromCharCode(65 + i); show[l] = d; back[d] = l; }); usShown = { id: q.id, toOrig: back }; }
    else usShown = { id: q.id, toOrig: null };
    var L = function (l) { return show && show[l] ? show[l] : l; }, RM = function (t) { return show ? usRemapLetters(t, show) : t; };
    var bdI = null; try { if (x && !q.open) bdI = bdInline(q, L, RM); } catch (e) { bdI = null; }
    var html = (S.tab === 'sbr' ? ucBar(q) : '') + '<div class="usTags">' + (q.bk ? '<span class="usTag usBkTag sxHyC">' + mixTag(q) + '<span>' + esc(MIXB[q.bk].n) + '</span></span>' : '') + (examUnanswered ? (r.ungraded?'<span class="usTag">Ungraded practice item</span>':'') : '<span class="usTag s-yr">' + esc(q.yr) + '</span>' + (TYN > 1 ? '<span class="usTag s-ty">' + esc(q.ty) + '</span>' : '') + '<span class="usTag">' + esc(/^unclassified$/i.test(String(q.tp||'')) && q.cl && q.cl.label ? q.cl.label : q.tp) + '</span>' +
      (r.subtopic && r.subtopic !== q.tp ? '<span class="usTag">' + esc(r.subtopic) + '</span>' : '') +
      (q.ex && q.as !== q.tp ? '<span class="usTag" title="' + esc(q.exRaw || q.ex) + '">' + esc(q.as) + '</span>' : '') +
      (q.sf && q.sf !== 'Source not recorded' && q.sf.toLowerCase() !== String(q.ex || '').toLowerCase() ? '<span class="usTag s-sf" title="Source file: ' + esc(String(q.raw.sourceTitle || q.sf)) + '">\uD83D\uDCC4 ' + esc(q.sf.length > 38 ? q.sf.slice(0, 36) + '…' : q.sf) + '</span>' : '') +
      (q.hy ? '<span class="usTag s-hy">★ High-yield</span>' : '') +
      (r.completeBank?'<span class="usTag">'+esc(r.grading)+'</span>':'')) +
      '<button class="usStar ' + (S.star[q.id] ? 's-on' : '') + '" id="usStarBtn" aria-pressed="' + !!S.star[q.id] + '">' + (S.star[q.id] ? '★ Starred' : '☆ Star') + '</button>' +
      '<button class="usFlag ' + (flagOn(q.id) ? 's-on' : '') + '" id="usFlagBtn" aria-pressed="' + flagOn(q.id) + '" title="COTE: mark this question for fixing">' + (flagOn(q.id) ? '⚑ COTE ✓' : '⚑ COTE') + '</button></div>' +
      (flagEdit === q.id && flagOn(q.id) ? '<div class="usFlagBox"><label for="usFlagNote">COTE. What looks wrong? (optional)</label>' +
        '<textarea id="usFlagNote" maxlength="300" placeholder="Wrong key, typo, missing text, rationale…">' + esc(S.fl[q.id].n || '') + '</textarea>' +
        '<div class="usFlagAct"><button class="usBtn" id="usFlagSave">Save</button><button class="usBtn" id="usFlagDel">Remove flag</button></div></div>'
       : flagOn(q.id) ? '<p class="usFlagShow">⚑ COTE' + (S.fl[q.id].n ? ': ' + esc(S.fl[q.id].n) : '') + '<button class="usBtn" id="usFlagsBtn">All COTE (' + flagCount() + ')</button></p>' : '') +
      '<div class="usFlagsPanel" id="usFlagsPanel" hidden></div>' +
      (bdI ? '<div class="usQ usQbd">' + bdI + '</div>' : '<div class="usQ">' + rich(r.stem) + '</div>') +
      (q.fig.length ? '<div class="usFig">' + q.fig.map(function (f) { return img(f, 'Question figure'); }).join('') + '</div>' : '') +
      renderRecallVisuals(q,'question') +
      (r.completeBank&&r.imageNeeded?'<p class="usHint">A required or referenced question exhibit is unavailable in this view.</p>':'');
    if (q.open) {
      if (!x) html += '<div class="usIdRow"><input class="usIdIn" id="usIdIn" placeholder="Type your answer" autocomplete="off"><button class="usNb" id="usIdGo">Check</button><button class="usBtn" id="usIdShow">Show answer</button></div>';
    } else {
      /* Each choice carries its own rationale directly underneath once answered. */
      var choiceTable=r.choiceTable;
      html += (choiceTable ? '<div class="usChoiceTable" tabindex="0" role="region" aria-label="Answer choices"><table><thead><tr><th scope="col">Choice</th>'+choiceTable.headings.map(function(v){return '<th scope="col">'+esc(v)+'</th>';}).join('')+'</tr></thead><tbody>' : '<div class="usOpts">') + (ord || q.letters).map(function (l,i) {
        var cl = '', bl = '';
        if (x) { cl = l === q.key ? 's-ok' : (l === x.p ? 's-bad' : 's-dim'); bl = l === q.key ? 's-key' : (l === x.p ? 's-pick' : ''); }
        else if (h >= 2 && l === out) cl = 's-out';
        var why = '';
        if (x) {
          var rt = RM(ratioPlan.texts[l]), tied=ratioPlan.labels[l], originalVisual=usOriginalChoiceVisual(q,l);
          if (plain(rt) || q.cut[l] || originalVisual) {
            why = '<div class="usWhy rBlocks">' + (tied ? '<div class="s-h"><strong>Choices '+esc(tied.map(L).sort().join(', '))+'</strong></div>' : '') + rationaleRich(rt || '') +
              (q.cut[l] ? '<div class="usCut">' + img(q.cut[l], 'Reference for choice ' + L(l)) + '</div>' : '') + originalVisual + '</div>';
          }
        }
        if(choiceTable){
          var cells=choiceTable.rows[l.charCodeAt(0)-65], label='Choice '+L(l)+', '+cells.map(function(v,j){return choiceTable.headings[j]+': '+v;}).join('; ');
          return '<tr class="'+cl+'"><th scope="row"><button class="usOpt '+cl+'" data-l="'+l+'" '+(x?'disabled':'')+' aria-label="'+esc(label)+'"><span class="s-L">'+L(l)+'</span></button></th>'+cells.map(function(v){return '<td>'+esc(v)+'</td>';}).join('')+'</tr>'+
            (why?'<tr><td colspan="'+(choiceTable.headings.length+1)+'"><div class="usBlock '+bl+'">'+why+'</div></td></tr>':'');
        }
        return '<div class="usBlock ' + bl + '">' +
          '<button class="usOpt ' + cl + '" data-l="' + l + '" ' + (x ? 'disabled' : '') + '><span class="s-L">' + L(l) + '</span><span>' + rich(r.choices[l]) + '</span></button>' +
          why + '</div>';
      }).join('') + (choiceTable?'</tbody></table></div>':'</div>');
      if(x&&r.questionBankCategory==='NBMSOM_COMPLETE'){
        var missing=q.letters.filter(function(l){return !plain(r.choiceRationales&&r.choiceRationales[l]).trim();});
        if(missing.length===q.letters.length)html+='<div class="usHint">No separate choice explanations supplied; see the source rationale below.</div>';
        else if(missing.length)html+='<div class="usHint">Separate explanations were not supplied for '+esc(missing.map(L).sort().join(', '))+'.</div>';
      }
    }
    html += '<div class="usHints">';
    if (!examUnanswered && !x && h < 2) html += '<button class="usBtn" id="usHintBtn">💡 Hint ' + (h + 1) + '</button>';
    html += padHtml(q, 'btn');
    if (h >= 1) {
      var where = [lessonName(r), r.lecturer ? 'Lecturer: ' + r.lecturer : ''].filter(Boolean).join(' · ');
      html += '<div class="usHint"><b>Hint 1 · Where to look:</b> ' + esc(where || 'This lesson’s trans') + '</div>';
    }
    if (h >= 2) {
      if (q.open) {
        var a0 = accepted(q)[0] || '';
        html += '<div class="usHint"><b>Hint 2 · Clue:</b> starts with “' + esc(a0.slice(0, Math.max(1, Math.ceil(a0.length / 4)))) + '…” (' + a0.split(/\s+/).length + ' word' + (a0.split(/\s+/).length > 1 ? 's' : '') + ')</div>';
      } else if (out) {
        html += '<div class="usHint"><b>Hint 2 · Eliminate ' + L(out) + ':</b> ' + rich(plain(r.choiceRationales && r.choiceRationales[out]) ? RM(r.choiceRationales[out]) : 'this choice does not fit the stem.') + '</div>';
      } else html += '<div class="usHint"><b>Hint 2 · Clue:</b> reread the stem’s underlined words.</div>';
    }
    html += '</div>';
    html += padHtml(q, 'pad');
    if (x) {
      html += '<div class="usFb ' + (x.ok ? 's-ok' : 's-bad') + '"><div class="usVd">' + (r.completeBank&&r.ungraded?(x.ok?'Matches study key (ungraded)':'Does not match study key (ungraded) — you picked '+esc(L(x.p))+'.'):(x.ok ? '✔ Correct' : (q.open ? '✘ Not quite.' : '✘ Not quite — you picked ' + esc(L(x.p)) + '.'))) + '</div>';
      if (q.open) {
        html += '<div class="usAns">Answer: ' + rich(r.correctAnswer || r.correctAnswerText) + '</div>' +
          (x.p ? '<div class="usRat"><span class="s-h">You wrote:</span>' + esc(x.p) + '</div>' : '') +
          (!x.ok ? '<div style="margin-top:8px"><button class="usBtn" id="usCountOk">I was right — count it</button></div>' : '');
        if (plain(r.rationale)) html += '<div class="usXp rBlocks">' + rationaleRich(r.rationale) + '</div>';
      } else {
        html += '<div class="usAns">'+(r.completeBank&&r.ungraded?'Study key: ':'Answer: ') + esc(L(q.key)) + '. ' + rich(r.choices[q.key] || r.correctAnswerText || '') + '</div>';
      }
      html += '</div>';
      if (!bdI) { try { html += bdHtml(q, L, RM); } catch (e) { console.warn('[usmle] breakdown', e); } }
      var rImgs = (r.rationaleImages || []).filter(Boolean);
      var mainExplanation=RM(ratioPlan?ratioPlan.main:r.rationale);
      var hadVisibleImages=rImgs.length&&plain(r.rationale).length>40;
      if (!q.open && (plain(mainExplanation).trim()||hadVisibleImages)) html += '<section class="usXp rBlocks" aria-label="Full rationale">' + rationaleRich(mainExplanation) + (hadVisibleImages ? '<div class="usFig">' + rImgs.map(function (f) { return img(f, 'Rationale figure'); }).join('') + '</div>' : '') + '</section>';
      html += renderRecallVisuals(q,'rationale');
    }
    html += '<div class="usNav"><button class="usNb" id="usPrev" ' + (idx ? '' : 'disabled') + '>← Prev</button><span class="usCtr">' + (idx + 1) + ' of ' + view.length + '</span><button class="usNb" id="usNext" ' + (nextOpen(idx) < view.length ? '' : 'disabled') + '>Next →</button></div>';
    el.innerHTML = S.tab === 'sbr' ? ucWrap(html) : html;
    try { padMount(); usElimDecorate(); } catch (e) {}
    try { if (S && S !== coteSweptS) { coteSweptS = S; coteSweep(); } } catch (e) {}
    try { coteAcct(false); } catch (e) {}
    if (S.tab === 'sbr') ucScroll();
    sideFollowNow();
    var inp = $('#usIdIn'); if (inp && document.activeElement && document.activeElement.closest && document.activeElement.closest('#usHub')) inp.focus({ preventScroll: true });
  }
  /* When the current card was first shown, so an attempt can carry a response
     time comparable to the one the lesson quiz records. */
  var shownAt = Date.now();
  function all(resumeTopic) {
    try { var acs = owner() && SUBJ && AC[owner() + '|' + SUBJ]; if (acs && acs.doc && acs.applied !== acs.doc && acs.state === S) acApply(acs); } catch (e) {}
    var previousId = view[idx] && view[idx].id;
    gridPage = -1;
    computeView();
    if (typeof resumeTopic === 'string' && resumeTopic && (!S.mode || S.mode === 'unfinished') && S.tab !== 'stats' && S.tab !== 'trend' &&
        S.f.more.indexOf('Wrong') < 0 && S.f.more.indexOf('Missed 2+') < 0) {
      // Unfinished rounds track current attempts, not prior-round history.
      idx = nextUnansweredInTopic(view, idx, S.ans, S.mode === 'unfinished' ? {} : S.h, resumeTopic);
      if (view[idx] && view[idx].id !== previousId) shownAt = Date.now();
    }
    renderFilters(); renderCard(); renderGrid(); scoreView(); save();
  }
  function soft() { gridPage = -1; renderCard(); renderGrid(); scoreView(); save(); }
  /* Every attempt is folded into a small per-question record:
     n attempts, w wrong answers, f first attempt correct, l latest correct.
     Mastery is "latest attempt correct"; first-attempt accuracy is kept
     separately so retesting cannot flatter the original score. */
  function record(q, ok) {
    var h = S.h[q.id] || (S.h[q.id] = { n: 0, w: 0, f: 0, l: 0 });
    if (!h.n) h.f = ok ? 1 : 0;
    h.n++; if (!ok) h.w++; h.l = ok ? 1 : 0;
    h.at = Date.now();
  }
  function answer(l) {
    var q = view[idx]; if (!q || S.ans[q.id] || q.open || q.letters.indexOf(l) < 0) return;
    var ok = l === q.key;
    var pin = keepPlace('#usCard .usOpt[data-l="' + l + '"]');
    S.ans[q.id] = { p: l, ok: ok, at: Date.now() }; record(q, ok); queueAttempt(q, l, ok, shownAt); soft(); pin();
  }
  /* Dec 30: answering keeps the screen where it was. The picked choice is
     held at the same spot on screen after the card redraws, so the reader
     does not have to scroll back down to the explanation. */
  function keepPlace(sel) {
    var el = document.querySelector(sel), top = el ? el.getBoundingClientRect().top : null, y = window.scrollY;
    return function () {
      var fix = function () {
        var n = document.querySelector(sel);
        if (n && top != null) { var d = n.getBoundingClientRect().top - top; if (Math.abs(d) > 1) window.scrollBy(0, d); }
        else if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
      };
      fix(); try { requestAnimationFrame(fix); } catch (e) {} setTimeout(fix, 120);
    };
  }
  function answerTyped(show) {
    var q = view[idx]; if (!q || S.ans[q.id] || !q.open) return;
    var v = show ? '' : (($('#usIdIn') || {}).value || '').trim();
    if (!show && !v) return;
    var ok = !show && checkTyped(q, v);
    var pin = keepPlace('#usIdIn');
    S.ans[q.id] = { p: v, ok: ok, at: Date.now() }; record(q, ok); queueAttempt(q, v, ok, shownAt); soft(); pin();
  }
  /* Dec 30: choices shuffle each round, as in the Year 2 hub. Items whose
     choices or explanations point at other choices ("both A and B", "all of
     the above", a loose letter) keep their printed order. Answers are still
     saved by original letter; only the letters shown change. */
  var US_ORDER_RE = /\b(?:all|none|both|neither|either)\b|\b(?:above|below|of these|preceding|following)\b|\b[A-J]\s*(?:,|&|\+|and|or)\s*[A-J]\b|^\s*\(?[A-J1-9]\)?\s*$|^\s*(?:I|II|III|IV|V)\b|\b(?:1|2|3|4|I|II|III|IV)\s*(?:,|&|and)\s*(?:2|3|4|II|III|IV)\b|\bonly\b/i;
  var US_LET_SAFE = /\b(?:Choices?|Options?|Answers?|Letters?)\s+\(?[A-J]\)?(?:\s*(?:,|&|and|or)\s*\(?[A-J]\)?)*\b|\((?:Choice\s+)?[A-J]\)|(?:^|\n|<br\s*\/?>)[ \t]*(?:\*\*)?\(?[A-J][.):](?=\s|\*)/gi;
  function usLooseLetters(t) {
    t = String(t || '').replace(US_LET_SAFE, ' ');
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
  function usChoiceOrder(q, r) {
    var ls = q.letters || [];
    if (ls.length < 3 || q.open || r.choiceTable) return null;
    if (ls.join('') !== 'ABCDEFGHIJ'.slice(0, ls.length)) return null;
    if (ls.some(function (l) { return US_ORDER_RE.test(plain(r.choices[l] || '')); })) return null;
    if (ls.every(function (l) { return /^[\s\d.,%<>=+\-–\/]+(?:\s*[a-zµμ%\/]+)?$/i.test(plain(r.choices[l] || '')); })) return null;
    if (/(?:^|\s)\(?[A-J][.)]\s/.test(String(r.stem || '')) || usLooseLetters(r.stem)) return null;
    var notes = [r.rationale].concat(ls.map(function (l) { return r.choiceRationales && r.choiceRationales[l]; }));
    if (notes.some(usLooseLetters)) return null;
    var hx = S.h && S.h[q.id], tries = Math.max(0, ((hx && hx.n) || 0) - (S.ans[q.id] ? 1 : 0));
    var seed = String(q.id) + '|' + ((S.rounds && S.rounds.length) || 0) + '|' + tries, h = 0;
    for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
    var out = ls.slice(), rnd = function () { h = (h * 1103515245 + 12345) | 0; return ((h >>> 0) % 100000) / 100000; };
    for (var j = out.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)), t = out[j]; out[j] = out[k]; out[k] = t; }
    return out.join('') === ls.join('') ? out.reverse() : out;
  }
  function usRemapLetters(t, map) {
    if (typeof t !== 'string' || !map) return t;
    var f = function (l) { return map[l.toUpperCase()] ? '\u0000' + map[l.toUpperCase()] : l; };
    return t.replace(US_LET_SAFE, function (all) { return all.replace(/([^A-Za-z]|^)([A-J])(?![A-Za-z])/g, function (x, a, l) { return a + f(l); }); }).replace(/\u0000/g, '');
  }
  var usShown = { id: '', toOrig: null };
  /* Dec 30: case breakdown. After an answer, a long case is split into its
     parts. Each part says what it tells you and how it leads to the answer,
     under a small clues → answer diagram. A hand-written breakdown in
     /usmle/breakdown.json replaces the automatic one for that question. */
  var BD_VER = '472', BD = null, BD_ASKED = false;
  function bdLoad() {
    if (BD || BD_ASKED) return; BD_ASKED = true;
    try {
      fetch('/usmle/breakdown.json?v=' + BD_VER, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (d) { BD = (d && d.items) || {}; try { if (view[idx] && S.ans[view[idx].id]) renderCard(); } catch (e) {} })
        .catch(function () { BD = {}; });
    } catch (e) { BD = {}; }
  }
  var BD_STOP = {};
  ('about above after again against also although among another because been before being below between both came comes come could does doing done down during each either even every following from further have having here hers himself however into itself just last least less like likely made many might more most much must near need next none other over past patient patients person same seen several shall should show shows showed since some such than that their them then there these they this those through times today under until upon very well were what when where which while whom whose will with within without would year years old woman man boy girl child infant mother father history physical examination exam reveals revealed following department emergency office clinic comes brought presents presented normal otherwise likely condition conditions change changes finding findings result results increase increased decrease decreased caused causes cause associated common commonly typically usually patient\u2019s identified identify gene genes protein proteins mutation mutations cell cells level levels result shows show found reveal reveals performed perform test tested testing evaluated evaluation following significant several months weeks days hours history medical').split(' ').forEach(function (w) { BD_STOP[w] = 1; });
  function bdKey(w) {
    w = w.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!w || BD_STOP[w] || (w.length < 4 && !/\d/.test(w))) return '';
    w = w.replace(/ies$/, 'y').replace(/(?:ing|ed|es|s)$/, '');
    return w.length < 4 && !/\d/.test(w) ? '' : w;
  }
  function bdKeys(t) { var o = {}; String(t || '').split(/[^A-Za-z0-9]+/).forEach(function (w) { var k = bdKey(w); if (k) o[k] = 1; }); return o; }
  function bdSentences(t) {
    t = String(t || '').replace(/\r\n?/g, '\n').replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
    if (!t) return [];
    var safe = t.replace(/\b(eg|ie|vs|Dr|Mr|Mrs|Ms|St|approx|no|Fig)\.\s/gi, function (m) { return m.replace('. ', '.\u0001'); })
      .replace(/(\d)\.(\d)/g, '$1\u0002$2').replace(/([^.?!])\s+(?=(?:Which|What) (?:of the following|is the most)\b)/g, '$1\u0003');
    return safe.split(/\u0003|(?<=[.?!]["”’')]?)\s+(?=["“(]?[A-Z0-9])/).map(function (x) { return x.replace(/\u0001/g, ' ').replace(/\u0002/g, '.').trim(); }).filter(Boolean);
  }
  function bdMainParts(r) {
    var main = plain(r.rationale || ''), edu = '';
    var m = /\*?\*?Educational objective:?\*?\*?\s*([\s\S]+)$/i.exec(String(r.rationale || ''));
    if (m) { edu = plain(m[1]).trim(); main = plain(String(r.rationale || '').slice(0, m.index)); }
    return { main: main, edu: edu };
  }
  function bdAuto(q) {
    var r = q.raw, segs = bdSentences(plain(r.stem));
    /* Dec 31: every question gets the annotated case, short ones too. */
    if (segs.length < 2) return null;
    var cr0 = r.choiceRationales || {}, ansK = bdKeys([r.choices[q.key], cr0[q.key]].join(' '));
    var parts = bdMainParts(r), rs = bdSentences(parts.main).filter(function (x) { return x.length > 25; });
    var df = {}; rs.forEach(function (x) { Object.keys(bdKeys(x)).forEach(function (k) { df[k] = (df[k] || 0) + 1; }); });
    var used = {}, out = [];
    segs.forEach(function (seg, i) {
      var isAsk = i === segs.length - 1 && /\?\s*$/.test(seg);
      if (isAsk) { out.push({ t: seg, k: 'ask', n: '' }); return; }
      var sk = bdKeys(seg), best = -1, bestS = 0, bestHit = [];
      rs.forEach(function (x, j) {
        var xk = bdKeys(x), sc = 0, hit = [];
        Object.keys(sk).forEach(function (k) { if (xk[k] && (df[k] || 0) <= 3) { sc += 1 + 0.5 / Math.sqrt(df[k] || 1); hit.push(k); } });
        if (sc > bestS) { bestS = sc; best = j; bestHit = hit; }
      });
      if (best >= 0 && bestHit.length >= 2) {
        var n = used[best] !== undefined ? '' : rs[best];
        if (used[best] === undefined) used[best] = i;
        out.push({ t: seg, k: 'clue', n: n, hit: bestHit });
      } else {
        var ah = Object.keys(sk).filter(function (k) { return ansK[k] && (df[k] || 0) <= 3; }).slice(0, 4);
        out.push({ t: seg, k: ah.length ? 'clue' : 'bg', n: '', hit: ah });
      }
    });
    return { segs: out, take: parts.edu, auto: true };
  }
  /* Hand-written: k is one letter per part of the stem (c clue, b case
     detail, t distractor, a the question), n the note for each part, c the
     chip label for a clue, m the reasoning step shown in the diagram. */
  function bdHand(q, h) {
    var r = q.raw, segs = bdSentences(plain(r.stem)), K = { c: 'clue', b: 'bg', t: 'trap', a: 'ask' };
    if (h.k && h.k.length !== segs.length) return bdAuto(q);
    var out = segs.map(function (t, i) {
      var k = K[(h.k || '')[i]] || 'bg', sg = { t: t, k: k, n: (h.n || [])[i] || '' };
      if (h.c && h.c[i]) sg.c = h.c[i];
      if (h.hl && h.hl[i]) sg.hit = String(h.hl[i]).split('|').map(bdKey).filter(Boolean);
      if (h.u && h.u[i]) sg.u = String(h.u[i]).split('|').map(function (x) { return x.trim(); }).filter(Boolean);
      if (h.g && h.g[i] && h.g[i] !== '.') sg.g = h.g[i];
      return sg;
    });
    var steps = h.s && h.s.length ? h.s : (h.m ? String(h.m).split(/\s*\u2192\s*/).filter(Boolean) : null);
    return { segs: out, take: h.take || h.m || '', mid: '', steps: steps && steps.length > 1 ? steps : null, outs: h.o || null, hand: true };
  }
  function bdMark(seg, hit) {
    var t = esc(seg.t);
    /* Dec 31: key words are bold and underlined in the colour of their clue
       kind. Hand-written notes name the exact phrases (u); otherwise the
       matched key words are used. */
    if (seg.u && seg.u.length) {
      var ps = seg.u.map(esc).sort(function (a, b) { return b.length - a.length; })
        .map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
      return t.replace(new RegExp('(' + ps.join('|') + ')', 'gi'), '<u class="bdU">$1</u>');
    }
    if (!hit || !hit.length) return t;
    return t.replace(/[A-Za-z0-9]+(?:[-\/][A-Za-z0-9]+)*/g, function (w) {
      var k = bdKey(w.split(/[-\/]/)[0]) || bdKey(w);
      return k && hit.indexOf(k) >= 0 ? '<u class="bdU">' + w + '</u>' : w;
    });
  }
  /* Dec 31: each clue gets a colour by what kind of finding it is. */
  var BD_CAT = { h: 'History', e: 'Exam', l: 'Labs', i: 'Imaging', p: 'Pathology' };
  function bdCat(seg) {
    if (seg.g && BD_CAT[seg.g]) return seg.g;
    var t = String(seg.t);
    if (/\b(?:biops|histolog|microscop|smear|stain|aspirat\w* shows|specimen|autopsy|gross examination|light microscopy|electron microscopy|immunofluoresc|cytolog|section of|Rosenthal|cells are mixed|cells show)/i.test(t)) return 'p';
    if (/\b(?:x-ray|radiograph|CT scan|\bCT\b|MRI|ultraso|sonograph|echocardiogra|angiogra|imaging|scan of|mammogra|endoscop|colonoscop|bronchoscop|ECG|electrocardiogra|EEG|EMG|doppler)/i.test(t)) return 'i';
    if (/\b(?:serum|laborator|studies show|blood (?:count|test|culture)|hemoglobin|hematocrit|leukocyte count|platelet count|urinalysis|mg\/dL|mEq\/L|mmol\/L|U\/L|g\/dL|\/mm3|mm\/h|sedimentation|\/\u00b5L|\/\u03bcL|ng\/mL|pg\/mL|IU\/mL|mOsm|titer|antibod\w* (?:are|is) (?:positive|negative|detected)|arterial blood gas|PCO2|PO2|culture|assay|concentration of|serum concentration|(?:serum|plasma|blood) levels?|level of (?!the\b|consciousness)|levels? (?:is|are)|PCR)/i.test(t)) return 'l';
    if (/\b(?:temperature is|pulse is|respirations are|blood pressure is|BMI|examination shows|on examination|physical examination|exam(?:ination)? (?:shows|reveals)|palpat|auscultat|tender|murmur|rash|reflexes|on inspection|appears|is noted|are noted|there is|vital signs|febrile|afebrile|sign is|signs are|pupils?\b|proprioception|vibrat\w* sensation|Romberg|based gait|gait is|motor power|somnolent|oriented to|dysarthri|facial droop|hemiparesis|muscle strength|nystagmus|ptosis|pallor|jaundiced|cyanosis|clubbing|splenomegaly|hepatomegaly|lymphadenopathy|mental status examination|state examination)/i.test(t)) return 'e';
    return 'h';
  }
  function bdChipLabel(seg) {
    if (seg.c) return seg.c;
    var words = [], seen = {};
    String(seg.t).split(/\s+/).forEach(function (w) {
      var c = w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9%\/]+$/g, ''), k = bdKey(c);
      if (k && seg.hit && seg.hit.indexOf(k) >= 0 && !seen[k] && words.length < 3) { seen[k] = 1; words.push(c); }
    });
    return words.join(' \u00b7 ') || String(seg.t).split(/\s+/).slice(0, 4).join(' ');
  }
  /* Dec 30: the breakdown sits on the question itself. After answering, the
     stem is shown part by part; each clue, distractor and the question line
     carries its note right under it, then the clues to answer diagram. */
  function bdData(q) {
    var r = q.raw;
    if (q.open || plain(r.stem).length < 80) return null;
    bdLoad();
    var hand = BD && (BD[q.id] || (r.canonicalId && BD[r.canonicalId]) || BD[String(q.id || '').replace(/^NBMSOM-/i, '')]), bd = hand ? bdHand(q, hand) : bdAuto(q);
    return bd && bd.segs.length ? bd : null;
  }
  /* Dec 30: the flowchart walks the reasoning: the clues, then the steps of
     the explanation that link them to the answer, then the answer, then a
     line on why each other choice falls out. */
  function bdTrim(t, n) { t = plain(t).replace(/\s+/g, ' ').trim(); if (t.length <= n) return t; var c = t.slice(0, n); c = c.slice(0, c.lastIndexOf(' ')); return c.replace(/[,;:]$/, '') + '\u2026'; }
  function bdSteps(q, bd) {
    var r = q.raw, parts = bdMainParts(r), cr = r.choiceRationales || {};
    var ks = bdKeys([r.choices[q.key], cr[q.key], parts.edu].join(' ')), clueK = {};
    (bd ? bd.segs : []).forEach(function (sg) { if (sg.k === 'clue') (sg.hit || []).forEach(function (k) { clueK[k] = 1; }); });
    var sents = bdSentences(parts.main).filter(function (x) { return x.length > 30 && !/^(?:Choice|Choices|\(Choice)/.test(x); });
    var scored = sents.map(function (x, i) {
      var k = bdKeys(x), sc = 0;
      Object.keys(k).forEach(function (w) { if (ks[w]) sc += 2; if (clueK[w]) sc += 1; });
      if (/\b(?:adverse|side effect|also used|other uses|in contrast|unlike)\b/i.test(x)) sc -= 2;
      return { i: i, t: x, sc: sc };
    }).filter(function (o) { return o.sc >= 3; });
    scored.sort(function (a, b) { return b.sc - a.sc; });
    return scored.slice(0, 3).sort(function (a, b) { return a.i - b.i; }).map(function (o) { return bdTrim(o.t, 170); });
  }
  /* Dec 30: the case cut into boxes. Each box quotes one piece of the stem
     with a short plain note on what it tells you, and the boxes flow down to
     the answer. Only hand-written breakdowns get it; an auto-built one could
     only repeat the explanation. */
  function bdFlowHtml(q, bd, L, RM) {
    if (!bd || !bd.hand) return '';
    var r = q.raw, ans = (L ? L(q.key) : q.key) + '. ' + plain(r.choices[q.key] || '');
    var arrow = '<div class="bdArrow" aria-hidden="true">\u2193</div>', out = '', bg = [], bgN = 0;
    function flushBg() { if (bg.length) { out += '<div class="bdBox k-bg"><div class="bdBoxQ"><span class="bdNum">' + bgN + '</span>' + bg.join(' ') + '</div></div>' + arrow; bg = []; } }
    bd.segs.forEach(function (sg, i) {
      var k = sg.k || 'bg', note = sg.n ? rich(RM ? RM(sg.n) : sg.n) : '';
      if (k === 'ask' && !note) note = 'The case points to <b>' + esc(ans) + '</b>.';
      if (!note) { if (!bg.length) bgN = i + 1; bg.push(bdMark(sg, sg.hit)); return; }
      flushBg();
      out += '<div class="bdBox k-' + esc(k) + '"><div class="bdBoxQ"><span class="bdNum">' + (i + 1) + '</span>' + bdMark(sg, sg.hit) + '</div><div class="bdBoxN">' + note + '</div></div>' + arrow;
    });
    flushBg();
    return '<div class="bdFlow bdBoxes" role="group" aria-label="How the case leads to the answer">' + out + '<div class="bdAns">' + esc(ans) + '</div></div>';
  }
  /* Dec 30: the case annotated in place. After answering, the stem is shown
     piece by piece: the words of the case on the left and what each piece
     tells you beside it on the right (stacked on a narrow screen). Plain
     background lines run on with no note. Nothing is repeated under it. */
  function bdInline(q, L, RM) {
    var r = q.raw, st = String(r.stem || '');
    if (/<table|(^|\n)\s*\|.*\|/i.test(st) || (q.fig && q.fig.length && /\b(?:shown|below|image|figure)\b/i.test(st) && /\n\s*\n/.test(st))) return null;
    var bd = bdData(q); if (!bd) return null;
    var ans = (L ? L(q.key) : q.key) + '. ' + plain(r.choices[q.key] || ''), out = '', bg = [], seen = {};
    function flushBg() { if (bg.length) { out += '<div class="bdRow k-plain"><div class="bdL">' + bg.join(' ') + '</div></div>'; bg = []; } }
    bd.segs.forEach(function (sg, i) {
      var k = sg.k || 'bg', txt = bdMark(sg, sg.hit);
      var note = k === 'ask' && !sg.n ? 'The case points to <b>' + esc(ans) + '</b>.' : (sg.n ? rich(RM ? RM(sg.n) : sg.n) : '');
      if (!note) { bg.push(txt); return; }
      flushBg();
      var cat = k === 'clue' || k === 'bg' ? bdCat(sg) : '';
      if (cat) seen[cat] = 1;
      var tag = k === 'ask' ? 'The question' : k === 'trap' ? 'Distractor' : cat ? BD_CAT[cat] : '';
      out += '<div class="bdRow k-' + esc(k) + (cat ? ' c-' + cat : '') + '"><div class="bdL">' + txt + '</div><div class="bdR">' + (tag ? '<span class="bdTag">' + tag + '</span>' : '') + note + '</div></div>';
    });
    flushBg();
    if (bd.take && bd.hand) out += '<div class="bdTake"><b>Takeaway:</b> ' + rich(RM ? RM(bd.take) : bd.take) + '</div>';
    var leg = Object.keys(BD_CAT).filter(function (c) { return seen[c]; }).map(function (c) { return '<span class="bdLeg c-' + c + '">' + BD_CAT[c] + '</span>'; }).join('');
    return '<div class="bdInline bdAnn" role="group" aria-label="The case, annotated">' + (leg ? '<div class="bdLegs">' + leg + '</div>' : '') + out + '</div>';
  }
  function bdHtml(q, L, RM) { return ''; }
  /* Next: the next question not yet answered this round, later in the list
     first, then from the top; with every question answered, the next one. */
  function nextOpen(i) {
    for (var k = i + 1; k < view.length; k++) if (!S.ans[view[k].id]) return k;
    for (k = 0; k < i; k++) if (!S.ans[view[k].id]) return k;
    return i + 1;
  }
  function go(d) { var n = d === 1 ? nextOpen(idx) : idx + d; if (n < 0 || n >= view.length) return; idx = n; shownAt = Date.now(); soft(); $('#usCard').scrollIntoView({ block: 'nearest' }); }
  function hint() { var q = view[idx]; if (!q || S.ans[q.id]) return; S.hint[q.id] = Math.min(2, (S.hint[q.id] || 0) + 1); soft(); }

  /* ---------- page shell ---------- */
  var PREPPED = {};
  /* Every Year 2 subject the site knows about, for the hub's subject switcher. */
  function subjectList() {
    var out = [], seen = {};
    try {
      var b = window.bootstrapData && window.bootstrapData.subjects;
      if (b && b.length) b.forEach(function (x) {
        var c = String(x.code || '').trim();
        if (c && !seen[c]) { seen[c] = 1; out.push({ code: c, name: String(x.displayName || c) }); }
      });
    } catch (e) {}
    if (!out.length) {
      var grid = document.getElementById('homeSubjectGrid');
      if (grid) Array.prototype.forEach.call(grid.querySelectorAll('.studySubjectCard[data-subject]'), function (t) {
        var c = String(t.getAttribute('data-subject') || '').trim();
        if (c && !seen[c]) { seen[c] = 1; out.push({ code: c, name: (t.textContent || c).trim() }); }
      });
    }
    return out;
  }
  function subjectSwitcher() { return '';
    var list = subjectList();
    if (list.length < 2) return '';
    return '<label class="usSwap"><span>Subject</span><select id="usSubj">' + list.map(function (x) {
      return '<option value="' + esc(x.code) + '"' + (x.code === SUBJ ? ' selected' : '') + '>' + esc(x.name) + '</option>';
    }).join('') + '</select></label>';
  }

  function subjectName() { return 'USMLE SBR';
    /* On a subject page the page's own heading is the best name. On the home
       page that heading reads "Topics", so fall back to the subject list. */
    var panel = document.getElementById('topicListStep');
    if (panel && panel.offsetParent) {
      var t = $('#topicListTitle');
      if (t && t.textContent.trim()) return t.textContent.trim();
    }
    var hit = subjectList().filter(function (x) { return x.code === SUBJ; })[0];
    return (hit && hit.name) || SUBJ;
  }
  // NBMSOM swaps the input bank in the SAME native UWorld shell and engine.
  // Mock Recalls is a second bank of the same kind, with its own saved progress.
  var nbEpoch=0;
  var NB={
    Mock:{name:'NBMSOM',code:'NBMSOM_PRIVATE',file:'nbmsom-mock-v1.json',bank:'mock-practice',edition:'NBMSOM',re:/^nbm-\d{3,6}$/,pre:'NBMSOM-',label:'NBMSOM mock practice',sub:' questions · 1 mock assessment · Unofficial NBME-style practice'},
    Mix:{name:'Mixed set',code:'USMLE_MIXED',mix:true,label:'Mixed set'},
    Recall:{name:'Mock Recalls',code:'MOCK_RECALLS_PUBLIC',file:'mock-recalls-v1.json',bank:'mock-recalls',edition:'MOCK-RECALLS',re:/^mrc-\d{3,6}$/,pre:'MOCKREC-',label:'Mock recalls',sub:' questions · Original recall-style practice, not real exam items'}
  };
  function nbBank(){return mounted&&NB[mounted.activeBank]||null;}
  function nbActive(){return !!nbBank();}
  function nbClear(){
    ++nbEpoch;clearTimeout(qxT);clearTimeout(saveT);
    D=[];view=[];S=blankState();idx=0;gridPage=-1;loading=false;restoreUsmleView=false;
    ['usCard','usGrid','usGpage','usGstat','usFilters'].forEach(function(id){var n=$('#'+id);if(n)n.replaceChildren();});
    var score=$('#usScore');if(score)score.textContent='0 / 0 correct';
    var notice=$('#usViewNotice');if(notice){notice.replaceChildren();notice.hidden=true;}
    var study=$('#usStudyStatus');if(study)study.replaceChildren();
  }
  function nbStatus(t,retry){
    var host=$('#usFilters'),sub=$('#usSub');
    if(sub)sub.textContent=t;
    if(!host)return;
    host.hidden=false;host.replaceChildren();
    var p=document.createElement('p');p.className='usEmpty';p.textContent=t;host.append(p);
    if(retry){var b=document.createElement('button');b.id='usRetry';b.className='usBtn';b.type='button';b.textContent='Try again';host.append(b);}
  }
  // Keep source lineage in the audit while presenting direct clinical questions.
  function nbExamText(value, isExplanation){
    if(typeof value!=='string')return value;
    var phrase=/\b(?:according|acc\.?)\s+to\s+(?:the\s+)?(?:original\s+)?recalls?\b/gi;
    if(!phrase.test(value))return value;
    phrase.lastIndex=0;
    if(isExplanation)return value.replace(phrase,'according to the source record');
    return value.replace(/\(\s*(?:according|acc\.?)\s+to\s+(?:the\s+)?(?:original\s+)?recalls?\s*\)/gi,'')
      .replace(/^\s*(?:according|acc\.?)\s+to\s+(?:the\s+)?(?:original\s+)?recalls?\s*[,;:–—-]?\s*/i,'')
      .replace(phrase,'').replace(/[ \t]+([?!.,;:])/g,'$1').replace(/ {2,}/g,' ')
      .trim().replace(/^(which|what|how|when|where|why|a|an|the|this|in)\b/i,(m)=>m.charAt(0).toUpperCase()+m.slice(1));
  }
  function nbMap(doc,nb){
    var seen=new Set(),letters=['A','B','C','D'];
    var str=function(v,n){return typeof v==='string'&&!!v.trim()&&v.length<=n&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v);};
    if(!doc||doc.version!==1||doc.bank!==nb.bank||!Array.isArray(doc.items)||!doc.items.length||doc.items.length>5000)throw Error('Malformed practice');
    return doc.items.map(function(x){
      if(!x||!str(x.id,100)||!nb.re.test(x.id)||seen.has(x.id)||x.edition!==nb.edition||
        (x.block!==undefined&&(!Number.isSafeInteger(x.block)||x.block<1))||!Number.isSafeInteger(x.item)||x.item<1||
        !str(x.stem,15000)||!x.choices||Object.keys(x.choices).length!==4||!letters.every(function(k){return str(x.choices[k],5000);})||
        letters.indexOf(x.key)<0||!str(x.rationale,20000)||(x.reference!==undefined))throw Error('Malformed item');
      seen.add(x.id);var opts={},why={};letters.forEach(function(k){opts[k]=nbExamText(x.choices[k],false)||x.choices[k];if(x.perChoice&&str(x.perChoice[k],10000))why[k]=nbExamText(x.perChoice[k],true);});
      return {id:nb.pre+x.id,stem:nbExamText(x.stem,false)||x.stem,choices:opts,correctAnswer:x.key,rationale:nbExamText(x.rationale,true),choiceRationales:why,
        discipline:str(x.discipline,120)?x.discipline:'Unclassified',lessonLabel:str(x.topic,160)?x.topic:'Unclassified',
        assessmentLabel:nb.label,sourceTitle:'',questionBankCategory:nb.code};
    }).map(prep);
  }
  // Keep the prior complete-bank local progress namespace; no login is required.
  var NBPC={},NBPC_V='253';
  // Existing NBMSOM source display only: explicit labelled explanations may
  // be moved under the named choices. Never infer an unlabelled distractor.
  function nbSourceChoiceBlocks(value,opts,why,authored) {
    var proposed=new Map(),rejected=new Set();
    var owns=function(k){return Object.prototype.hasOwnProperty.call(opts,k);};
    var has=function(k){return typeof why[k]==='string'&&!!why[k].trim();};
    function propose(block,owner) {
      var t=usRatioSourceLabel(block,true),ls=t.letters,d=usRatioDisplayKey(t.text);
      if(!ls.length||!ls.every(owns)||!d||(owner&&ls.indexOf(owner)<0))return;
      var group=ls.slice().sort().join(','),signature=group+'\u0000'+d;
      ls.forEach(function(k){
        var p=proposed.get(k);
        if(p&&p.signature!==signature)rejected.add(k);
        else if(!p)proposed.set(k,{block:block,letters:ls,text:t.text,display:d,signature:signature});
      });
    }
    if(typeof value==='string'&&value.trim())value.replace(/\r\n?/g,'\n').split(/\n[ \t]*\n+/).forEach(function(block){propose(block,'');});
    Object.keys(opts).forEach(function(k){
      if(has(k)&&usRatioSourceLabel(why[k],true).letters.length>1)propose(why[k],k);
    });
    proposed.forEach(function(p,k){
      if(has(k)||p.letters.some(function(l){
        return rejected.has(l)||!proposed.has(l)||proposed.get(l).signature!==p.signature||
          (has(l)&&usRatioDisplayKey(usRatioSourceLabel(why[l],true).text)!==p.display);
      }))return;
      why[k]=p.block;authored[k]=true;
    });
  }
  function nbCompleteMap(items,nb,visuals,corrections) {
    var seen=new Set();
    return items.map(function(x){
      if(!x||typeof x.id!=='string'||!x.id.trim()||seen.has(x.id)||typeof x.stem!=='string'||!x.stem.trim()||!x.choices||typeof x.key!=='string'||!x.choices[x.key]) throw Error('Malformed question record');
      var opts={},why={},authored={},refs=visuals&&(visuals[x.id]||visuals[x.canonicalId]||visuals[String(x.id).replace(/^NBMSOM-/i,'')])||[];
      if(!Array.isArray(refs))refs=[];
      // Source-checked presentation corrections supplement the archived server feed.
      // Keys, grading, question IDs and progress are deliberately not changed.
      var display=corrections&&(corrections[x.id]||corrections[x.canonicalId]||corrections[String(x.id).replace(/^NBMSOM-/i,'')]);
      var stem=x.stem,rawChoices=x.choices;
      if(display&&typeof display==='object'){
        if(typeof display.stem==='string'&&display.stem.trim()&&display.stem.length<=15000)stem=display.stem;
        if(display.choices&&typeof display.choices==='object'&&!Array.isArray(display.choices)){
          var candidate=display.replaceChoices?Object.assign({},display.choices):Object.assign({},rawChoices,display.choices);
          var labels=Object.keys(candidate);
          if(labels.length>=2&&labels.length<=11&&candidate[x.key]&&labels.every(function(k){return /^[A-K]$/.test(k)&&typeof candidate[k]==='string'&&candidate[k].trim()&&candidate[k].length<=5000;}))rawChoices=candidate;
        }
      }
      Object.keys(rawChoices).sort().forEach(function(k){if(!/^[A-K]$/.test(k)||typeof rawChoices[k]!=='string'||!rawChoices[k].trim())throw Error('Malformed choice');opts[k]=nbExamText(rawChoices[k],false)||rawChoices[k];if(x.perChoice&&typeof x.perChoice[k]==='string')why[k]=nbExamText(x.perChoice[k],true);});
      if(Object.keys(opts).length<2)throw Error('Malformed options');
      /* written per-choice explanations fill choices that came with none; the key is checked so a mismatched entry is ignored */
      var pcx=nb!==NB.Recall&&(NBPC[x.id]||NBPC[x.canonicalId]||NBPC[String(x.id).replace(/^NBMSOM-/i,'')]),pcUsed=false;
      if(pcx&&pcx.k===x.key&&pcx.pc&&typeof pcx.pc==='object'){Object.keys(opts).forEach(function(k){if(!why[k]&&typeof pcx.pc[k]==='string'&&pcx.pc[k].trim()){why[k]=pcx.pc[k];pcUsed=true;}});}
      if(nb!==NB.Recall){
        Object.keys(why).forEach(function(k){
          if(plain(why[k]).trim()&&(k!==x.key||usRatioExact(why[k]).trim()!==usRatioExact(x.rationale).trim()||usRatioSourceLabel(why[k],true).letters.length))authored[k]=true;
        });
        nbSourceChoiceBlocks(nbExamText(x.rationale,true),opts,why,authored);
      }
      if(pcUsed&&(!x.rationale||!String(x.rationale).trim())&&why[x.key])x=Object.assign({},x,{rationale:why[x.key]});
      seen.add(x.id);
      return prep({id:x.id,stem:nbExamText(stem,false)||stem,choices:opts,correctAnswer:x.key,rationale:nbExamText((x.rationale||'No source rationale was supplied.')+(x.reconstructionNote?'\n\nSource note: '+x.reconstructionNote:''),true),choiceRationales:why,authoredChoiceRationale:authored,
        discipline:x.topic||'Unclassified',lessonLabel:(nb===NB.Recall&&x.discipline&&x.topic?x.discipline:x.topic)||'Unclassified',conceptLabel:nb===NB.Recall&&x.discipline&&x.topic?x.topic:'',topic:x.topic||'',assessmentLabel:x.edition||'Unclassified assessment',
        sourceTitle:x.sourcePage||x.edition||'',questionBankCategory:nb===NB.Recall?'MOCK_RECALLS_RECON':'NBMSOM_COMPLETE',completeBank:true,ungraded:!!x.ungraded,
        grading:x.grading||'Practice study key',recallVisuals:refs,imageNeeded:(!!x.imageNeeded&&!refs.some(function(v){return isAllowedRecallVisual(v,'question');}))||refs.some(function(v){return v&&v.phase==='question'&&!isAllowedRecallVisual(v,'question');}),canonicalId:x.canonicalId||'',sourceBlock:x.block||'',sourceItem:x.item||''});
    });
  }
  /* Loads one complete bank (NBMSOM or Mock Recalls) and resolves with its
     mapped questions. alive() says whether the caller still wants the result;
     status(text) reports progress. Rejects with {got,total} on failure. */
  function nbLoad(nb,alive,status){
    return new Promise(function(resolve,reject){
      var recall=nb===NB.Recall,base=[],visuals={},corrections={},figureWarning=false;
      if(typeof window.__bmsomCallServer!=='function'){reject({got:0,total:0,feed:true});return;}
      var pageSize=400,parts={},total=0,got=0,next=0,active=0,failed=false;
      var method=recall?'getMockRecallsPublicBankPage':'getNbmsomPublicBankPage';
      var bank=recall?'mock-recalls-public-complete':'nbmsom-public-complete';
      function fail(err){if(!alive()||failed)return;failed=true;reject({got:got,total:total,err:err});}
      function fetchPage(offset,attempt){
        active++;
        window.__bmsomCallServer(method,[offset,pageSize]).then(function(r){
          active--;if(!alive()||failed)return;
          if(!r||r.bank!==bank||r.version!==2||r.offset!==offset||!Number.isInteger(r.total)||r.total<1||!Array.isArray(r.items)||r.items.length!==Math.min(pageSize,r.total-offset)){fail(Error('Invalid question bank page'));return;}
          if(offset===0){total=r.total;next=pageSize;}
          if(r.total!==total||parts[offset]){fail(Error('Bank changed during loading'));return;}
          parts[offset]=r.items;got+=r.items.length;status(got,total);
          if(got===total){
            try{
              var allItems=Object.keys(parts).map(Number).sort(function(a,b){return a-b;}).reduce(function(out,n){return out.concat(parts[n]);},[]);
              var mapped=nbCompleteMap(allItems,nb,visuals,corrections);
              if(mapped.length!==total)throw Error('Missing records');
              var combined=base.concat(mapped),ids=new Set();
              combined.forEach(function(q){if(ids.has(q.id))throw Error('Duplicate question ID');ids.add(q.id);});
              resolve({items:combined,total:total,base:base.length,figureWarning:figureWarning});
            }catch(e){fail(e);}
            return;
          }
          pump();
        },function(e){active--;if(!alive()||failed)return;if(attempt<2){fetchPage(offset,attempt+1);}else{fail(e);}});
      }
      function pump(){while(alive()&&!failed&&active<3&&next<total){var offset=next;next+=pageSize;fetchPage(offset,0);}}
      if(recall){
        Promise.all([
          fetch('/usmle/data/'+nb.file,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw Error('Original mock practice unavailable');return r.json();}),
          fetch('/usmle/data/mock-recalls-figures-v1.json',{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw Error('Exhibits unavailable');return r.json();}).then(function(doc){if(!doc||doc.version!==1||!doc.items||typeof doc.items!=='object')throw Error('Malformed exhibits');return doc;}).catch(function(){figureWarning=true;return {items:{}};})
        ]).then(function(docs){
          if(!alive())return;base=nbMap(docs[0],nb);visuals=docs[1].items;corrections=docs[1].displayCorrections&&typeof docs[1].displayCorrections==='object'?docs[1].displayCorrections:{};fetchPage(0,0);
        }).catch(fail);
      }else{
        fetch('/usmle/data/nbmsom-figures-v1.json',{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw Error('Exhibits unavailable');return r.json();}).then(function(doc){if(!doc||doc.version!==1||doc.bank!=='nbmsom-public-complete'||!doc.items||typeof doc.items!=='object')throw Error('Malformed exhibits');return doc;}).catch(function(){figureWarning=true;return {items:{}};}).then(function(data){if(!alive())return;visuals=data.items;corrections=data.displayCorrections&&typeof data.displayCorrections==='object'?data.displayCorrections:{};
          /* Dec 27: an explanation under every choice (key unchanged), loaded beside the feed */
          fetch('/usmle/data/nbmsom-perchoice-v1.json?v='+NBPC_V,{credentials:'omit',cache:'no-cache'}).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};}).then(function(pc){if(!alive())return;NBPC=pc&&pc.items&&typeof pc.items==='object'?pc.items:{};fetchPage(0,0);});});
      }
    });
  }
  function fillNbmsom(){
    var m=mounted,nb=nbBank();if(!nb)return;
    if(nb.mix){fillMixed();return;}
    nbClear();loadState();restoreUsmleView=true;var ticket=nbEpoch;
    loading=true;nbStatus('Loading '+nb.name+'…',false);
    function current(){return mounted===m&&m.sec.isConnected&&nbBank()===nb&&ticket===nbEpoch;}
    var recall=nb===NB.Recall;
    nbLoad(nb,current,function(got,total){nbStatus('Loading '+got.toLocaleString()+' of '+total.toLocaleString()+' imported '+nb.name+' questions…',false);}).then(function(res){
      if(!current())return;
      var combined=res.items,total=res.total,figureWarning=res.figureWarning;
      SUBJ=nb.code;m.subj=SUBJ;loadState();usResetView();restoreUsmleView=false;loading=false;
      show(SUBJ,combined,false);
      $('#usSub').textContent=recall?combined.length.toLocaleString()+' Mock Recalls questions · '+total.toLocaleString()+' imported practice reconstructions + '+res.base.toLocaleString()+' original mock questions · All available'+(figureWarning?' · Figures temporarily unavailable; reload to retry':''):total.toLocaleString()+' / '+total.toLocaleString()+' NBMSOM questions · All imported questions available · Practice bank'+(figureWarning?' · Figures temporarily unavailable; reload to retry':'');
    },function(e){
      if(!current())return;loading=false;
      if(e&&e.feed){nbStatus('The '+nb.name+' question feed is unavailable. Try again.',true);return;}
      var got=e&&e.got||0,total=e&&e.total||0;
      nbStatus('The complete '+nb.name+' bank could not be loaded. '+got.toLocaleString()+' imported questions received'+(total?' of '+total.toLocaleString():'')+'. Try again to load the full bank.',true);
    });
  }
  /* Dec 30, "the usmle should have a mixed set where its all the questions from all 3 qbanks":
     the USMLE Question Bank, NBMSOM and Mock Recalls loaded together into one list, every
     question kept (none dropped as a duplicate), each placed in the same system lessons and
     concepts and carrying its own set mark (QB / NB / MR). Progress is saved as its own set. */
  var MIXB={QB:{k:'QB',n:'USMLE Question Bank',r:0},NB:{k:'NB',n:'NBMSOM',r:1},MR:{k:'MR',n:'Mock Recalls',r:2}};
  function mixOn(){var b=nbBank();return !!(b&&b.mix);}
  function mixTag(q){var b=q&&q.bk&&MIXB[q.bk];return b?'<b class="s-'+b.k.toLowerCase()+'" title="'+esc(b.n)+'">'+b.k+'</b>':'';}
  function fillMixed(){
    var m=mounted,nb=nbBank();if(!nb)return;
    nbClear();loadState();restoreUsmleView=true;var ticket=nbEpoch;
    loading=true;
    function current(){return mounted===m&&m.sec.isConnected&&nbBank()===nb&&ticket===nbEpoch;}
    var prog={QB:'loading',NB:'loading',MR:'loading'};
    function say(){if(current())nbStatus('Loading all 3 sets… USMLE Question Bank: '+prog.QB+' · NBMSOM: '+prog.NB+' · Mock Recalls: '+prog.MR,false);}
    say();
    function counter(k){return function(got,total){prog[k]=got.toLocaleString()+' of '+total.toLocaleString();say();};}
    var qb=loadSubject('USMLE').then(function(rows){
      if(!rows||!rows.length)throw {got:0,total:0,set:'USMLE Question Bank'};
      prog.QB=rows.length.toLocaleString()+' ✓';say();
      return rows.map(function(r){return prep(Object.assign({},r));});
    },function(){throw {got:0,total:0,set:'USMLE Question Bank'};});
    var nbP=nbLoad(NB.Mock,current,counter('NB')).then(function(res){prog.NB=res.items.length.toLocaleString()+' ✓';say();return res;},function(e){e=e||{};e.set='NBMSOM';throw e;});
    var mrP=nbLoad(NB.Recall,current,counter('MR')).then(function(res){prog.MR=res.items.length.toLocaleString()+' ✓';say();return res;},function(e){e=e||{};e.set='Mock Recalls';throw e;});
    Promise.all([qb,nbP,mrP]).then(function(got){
      if(!current())return;
      var parts=[['QB',got[0]],['NB',got[1].items],['MR',got[2].items]],ids={},all=[],renamed=0,n={};
      parts.forEach(function(p){
        var b=MIXB[p[0]];n[p[0]]=p[1].length;
        p[1].forEach(function(q){
          q.bk=b.k;q.src=b.n;q.raw=Object.assign({},q.raw,{mixBank:b.k});
          if(ids[q.id]){q.id=q.id+'~'+b.k;renamed++;}
          ids[q.id]=1;all.push(q);
        });
      });
      if(all.length!==n.QB+n.NB+n.MR)throw Error('Missing records');
      SUBJ=nb.code;m.subj=SUBJ;loadState();usResetView();restoreUsmleView=false;loading=false;
      show(SUBJ,all,false);
      $('#usSub').textContent=all.length.toLocaleString()+' questions · USMLE Question Bank '+n.QB.toLocaleString()+' + NBMSOM '+n.NB.toLocaleString()+' + Mock Recalls '+n.MR.toLocaleString()+' · All 3 sets complete'+(got[1].figureWarning||got[2].figureWarning?' · Figures temporarily unavailable; reload to retry':'');
      try{console.info('[usmle hub] mixed set',{total:all.length,QB:n.QB,NB:n.NB,MR:n.MR,sameIdKeptTwice:renamed});}catch(_){}
    }).catch(function(e){
      if(!current())return;loading=false;e=e||{};
      nbStatus('The mixed set could not load all 3 sets'+(e.set?' ('+e.set+' stopped'+(e.total?' at '+(e.got||0).toLocaleString()+' of '+e.total.toLocaleString():'')+')':'')+'. Try again to load every question.',true);
    });
  }
  /* the band's text changes with the set; the account button that sits in the band must stay */
  function usBandText(band, t) { var n = band.firstChild; if (n && n.nodeType === 3) { if (n.nodeValue !== t) n.nodeValue = t; } else band.insertBefore(document.createTextNode(t), band.firstChild); [].slice.call(band.childNodes, 1).forEach(function (c) { if (c.nodeType === 3) band.removeChild(c); }); }
  function selectUsBank(bank) {
    if(!mounted)return;
    var from=mounted.activeBank||'Uworld';
    if(from===bank)return;
    var oldNb=!!NB[from],nb=NB[bank]||null;
    if(oldNb){if(S)try{localStorage.setItem(stKey(),JSON.stringify(S));}catch(_){}nbClear();}
    if(nb&&!oldNb){
      clearTimeout(qxT);clearTimeout(saveT);
      if(S&&SUBJ)try{localStorage.setItem(stKey(),JSON.stringify(S));}catch(_){}
    }
    mounted.activeBank=bank;
    try{localStorage.setItem('usSetLast',bank);}catch(_){}
    ['Uworld','Mock','Recall','Mix'].forEach(function(name){
      var button=$('#usSelect'+name);
      if(button)button.setAttribute('aria-pressed',String(bank===name));
    });
    var setSel=$('#usSetSel',mounted.sec);if(setSel&&setSel.value!==bank)setSel.value=bank;
    var title=$('.usTitle',mounted.sec), band=$('.usBand',mounted.sec);
    if(title)title.textContent=nb?(nb.mix?'USMLE · all 3 question sets':nb.name+' · Samplex'):'USMLE Question Bank';
    if(band)usBandText(band,nb?(nb.mix?'USMLE':nb.name):'USMLE');
    var legend=$('#usSavedLegend',mounted.sec);if(legend)legend.textContent=nb?nb.name+' progress is saved separately in this browser.':'Your answers and stars are saved in this browser, so reloading keeps your progress.';
    var select=$('#usSubj',mounted.sec);if(select&&select.parentElement)select.parentElement.hidden=!!nb;
    if(nb){
      if(!oldNb)mounted.previousSubject=SUBJ;SUBJ=nb.code;mounted.subj=SUBJ;fillNbmsom();return;
    }
    if(oldNb){
      SUBJ=mounted.previousSubject||'USMLE';mounted.subj=SUBJ;loadState();restoreUsmleView=true;
      if(bank==='Uworld')fillHub(SUBJ);else mounted.reloadUworld=true;
    }else if(bank==='Uworld'&&mounted.reloadUworld){mounted.reloadUworld=false;fillHub(SUBJ);}
  }
  function shell() {
    var sec = document.createElement('section');
    sec.id = 'usHub';
    sec.innerHTML =
      '<nav id="usBankSwitch" aria-label="USMLE banks"><button type="button" class="usBtn" id="usSelectUworld" aria-controls="usUworldPanel" aria-pressed="true">USMLE Question Bank</button><button type="button" class="usBtn" id="usSelectMock" aria-controls="usUworldPanel" aria-pressed="false">NBMSOM</button><button type="button" class="usBtn" id="usSelectRecall" aria-controls="usUworldPanel" aria-pressed="false">Mock Recalls</button><button type="button" class="usBtn" id="usSelectMix" aria-controls="usUworldPanel" aria-pressed="false">Mixed set</button></nav>' +
      '<section id="usMockPanel" hidden aria-hidden="true"></section>' +
      '<div id="usUworldPanel"><div class="usHead"><div class="usHL"><div class="usTitle" role="heading" aria-level="2">USMLE Question Bank</div><p class="usSubLine"><span id="usSub">Loading…</span><span id="usSubStat"></span></p>' + subjectSwitcher() + '<label class="usSwap usSetSwap"><span>Set</span><select id="usSetSel" aria-label="Question set"><option value="Uworld">USMLE Question Bank</option><option value="Mock">NBMSOM</option><option value="Recall">Mock Recalls</option><option value="Mix">Mixed · all 3 sets</option></select></label></div><div class="usBand">' + esc(SUBJ) + '</div></div>' +
      "<nav class=\"usBtns usWorkspaceNav\" aria-label=\"USMLE study workspace\"><a class=\"usBtn\" href=\"#usCard\">Question bank</a><button type=\"button\" class=\"usBtn\" id=\"usShowAll\" hidden>Show all questions</button><a class=\"usBtn\" href=\"#usStudy\">Study next</a><button type=\"button\" class=\"usBtn\" id=\"usOpenResources\" aria-controls=\"usResourcePanel\">Resources</button></nav>" +
      '<div class="usBar"><div class="usPill" id="usScore">0 / 0 correct</div><div class="usBtns">' +
      '<button class="usBtn" id="usNewRound" title="Clear the answers in this view and start a fresh shuffled round">🆕 New round</button>' +
      '<button class="usBtn" id="usMistakes" title="Only questions whose latest attempt was wrong, here or in a lesson samplex">❌ Mistakes only</button>' +
      '<button class="usBtn" id="usUnfinished" title="Only questions in this view you have not answered in this round">⏳ Unfinished only</button>' +
      '<button class="usBtn" id="usDues" title="Questions due for spaced review">📆 Dues</button>' +
      '<button class="usBtn" id="usShuffle">🔀 Shuffle</button><button class="usBtn" id="usReset">Reset answers in view</button></div></div>' +
      '<div class="usTabs" role="tablist"><button class="usTab" role="tab" data-tab="sbr">🧠 Lessons &amp; concepts</button><button class="usTab" role="tab" data-tab="year">📚 By discipline</button><button class="usTab" role="tab" data-tab="type">🧩 By question type</button><button class="usTab" role="tab" data-tab="exam">📝 By assessment</button><button class="usTab" role="tab" data-tab="case">🩺 Case analysis</button><button class="usTab" role="tab" data-tab="trend">📈 Exam trends</button><button class="usTab" role="tab" data-tab="stats">📊 Progress</button></div>' +
      '<div class="usFiltBar"><button class="usBtn usFiltT" id="usFiltToggle" aria-controls="usFilters" aria-expanded="true">Filters<b id="usFiltN"></b></button><button class="usBtn" type="button" id="usClearFilters" hidden>Clear filters</button></div>' +
      '<div class="usFilters" id="usFilters"><div class="usLoad" id="usLoad" style="margin:0">Loading questions…</div></div>' +
      '<p id="usViewNotice" role="status" hidden></p><section class="usCard" id="usCard" aria-live="polite"></section>' +
      '<section class="usGridBox"><div class="usGh"><span>Jump to a question</span><span id="usGstat"></span></div><div class="usGrid" id="usGrid"></div><div class="usGpage" id="usGpage"></div></section>' +
      "<section id=\"usStudy\" aria-labelledby=\"usStudyLabel\"><h3 id=\"usStudyLabel\">Study next</h3><p>Start with questions you have not seen, then review misses saved on this browser. This does not reset answers.</p><div class=\"usBtns\"><button type=\"button\" class=\"usBtn\" id=\"usStudyNext\">Find questions</button><button type=\"button\" class=\"usBtn\" id=\"usStudyAll\" hidden>Exit Study Next</button></div><p id=\"usStudyStatus\" role=\"status\" aria-live=\"polite\"></p></section><details id=\"usResourcePanel\"><summary id=\"usResourceSummary\">Resources</summary><section id=\"usResources\" aria-labelledby=\"usResourcesLabel\"><h3 id=\"usResourcesLabel\">Resources and private study tools</h3><p><strong>Official Step 1 format:</strong> 14 blocks of 30 minutes in one testing day, with up to 20 questions per block. When you want a timed practice run, use one block from the public sample booklet.</p><ul><li><a href=\"https://www.usmle.org/step-exams/step-1/step-1-exam-content\">Official exam format and content outline</a></li><li><a href=\"https://www.usmle.org/sites/default/files/2021-10/Step_1_Sample_Items.pdf\">Official sample-question booklet (April 2026 PDF)</a></li><li><a href=\"https://www.usmle.org/exam-resources/step-1-materials/step-1-sample-test-questions\">Official interactive practice and audio examples</a></li></ul><p><strong>Private references and flashcards:</strong> Not connected here. Review personal Anki decks in Anki on your device; this page does not read or upload decks.</p><p><strong>Readiness:</strong> Log official practice/self-assessment results separately in a private record. This bank’s score reflects practice here, not readiness or a predicted result.</p><section id=\"usOriginalStudyCards\" aria-labelledby=\"usOriginalStudyCardsLabel\"><h4 id=\"usOriginalStudyCardsLabel\">Original study cards</h4><p>Recall the answer before you reveal it. These practice examples are separate from the question bank and do not change your score.</p><article class=\"usStudyCard\" aria-labelledby=\"usStudyCard1\"><h5 id=\"usStudyCard1\">Heart sounds: dynamic outflow obstruction</h5><p>When someone stands up from a squat, what happens to the murmur of obstructive hypertrophic cardiomyopathy, and why?</p><details><summary>Reveal answer<span class=\"usStudySr\">: Heart sounds: dynamic outflow obstruction</span></summary><p>It usually gets louder. Standing reduces venous return, leaving a smaller left ventricular cavity and worsening dynamic obstruction. Squatting again generally softens that murmur. Handgrip increases afterload and tends to make mitral regurgitation louder instead.</p><ul><li><a href=\"https://www.nejm.org/doi/10.1056/NEJM198806163182404\">Bedside maneuver study</a></li></ul></details></article><article class=\"usStudyCard\" aria-labelledby=\"usStudyCard2\"><h5 id=\"usStudyCard2\">Acid–base: potassium and the anion gap</h5><p>Sodium is 140, chloride 113, bicarbonate 17 and potassium 5.7 mmol/L. Which renal tubular acidosis pattern best fits?</p><details><summary>Reveal answer<span class=\"usStudySr\">: Acid–base: potassium and the anion gap</span></summary><p>Type 4 RTA is the pattern to recognize: hyperkalemia with normal-anion-gap metabolic acidosis. The anion gap is 140 − (113 + 17) = 10 mmol/L. Chloride rises as bicarbonate falls, so the gap stays normal. Aldosterone production or effect is impaired. Types 1 and 2 usually have low potassium. These example labs alone do not establish a diagnosis.</p><ul><li><a href=\"https://www.niddk.nih.gov/health-information/kidney-disease/renal-tubular-acidosis\">NIH/NIDDK: Renal tubular acidosis</a></li></ul></details></article><article class=\"usStudyCard\" aria-labelledby=\"usStudyCard3\"><h5 id=\"usStudyCard3\">Endocrine feedback: PTH and calcitriol</h5><p>Calcitriol can be low in chronic kidney disease and in postsurgical hypoparathyroidism. How does PTH usually differ, and what is the upstream problem in each?</p><details><summary>Reveal answer<span class=\"usStudySr\">: Endocrine feedback: PTH and calcitriol</span></summary><p>In CKD, the kidney makes less calcitriol and may retain phosphate; PTH often rises in compensation. In postsurgical hypoparathyroidism, loss of parathyroid function comes first: PTH is low or inappropriately normal for the low calcium, and less PTH stimulation can lower calcitriol production.</p><ul><li><a href=\"https://www.niddk.nih.gov/health-information/kidney-disease/mineral-bone-disorder\">NIH/NIDDK: Mineral and bone disorder in CKD</a></li><li><a href=\"https://pubmed.ncbi.nlm.nih.gov/18991283/\">Prospective study of PTH after thyroid surgery</a></li><li><a href=\"https://asbmr.onlinelibrary.wiley.com/doi/10.1002/jbmr.4691\">International Workshop guideline</a></li></ul></details></article><p><strong>Official Step 1 blueprint context:</strong> cardiovascular 7–11%; respiratory plus renal/urinary 11–15%; reproductive plus endocrine 12–16%. These are broad system ranges, not predictions for individual topics or exam forms. <a href=\"https://www.usmle.org/exam-resources/step-1-materials/step-1-content-outline-and-specifications\">View the full USMLE blueprint</a>.</p></section></section></details>" +
      '<section class="usLegend"><div class="usKeys"><b style="color:var(--ink)">Shortcuts:</b> <kbd>A</kbd>–<kbd>K</kbd> answer · <kbd>←</kbd> <kbd>→</kbd> previous / next · <kbd>H</kbd> hint · <kbd>S</kbd> star · True/False: <kbd>A</kbd> = True, <kbd>B</kbd> = False</div>' +
      '<div id="usSavedLegend">Your answers and stars are saved in this browser, so reloading keeps your progress.</div></section></div>';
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
    mounted = { subj: SUBJ, sec: sec };
    fillHub(SUBJ);
  }
  /* Load a subject's pack and render it into the mounted hub. */
  var usLoadGeneration = 0;
  function fillHub(subj) {
    if(nbActive()){fillNbmsom();return;}
    var generation = ++usLoadGeneration, mount = mounted;
    function current() { return generation === usLoadGeneration && !!mount && mounted === mount && !nbActive() && mount.subj === subj; }
    loading = true;
    /* Let the lesson list paint first; the hub fills itself in a moment. */
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
    new Promise(function (go) { idle(function () { go(); }, { timeout: 600 }); }).then(function () {
      if (!current()) return [];
      if (PREPPED[subj]) return PREPPED[subj];
      var partialN = 0;
      return loadSubject(subj, function (n) {
        if(!current())return;
        var l = $('#usLoad'); if (l) l.textContent = n ? 'Downloading the question bank… ' + n.toLocaleString() + ' so far. Questions appear as soon as the first part arrives.' : 'Loading questions…';
        else if (partialN && mounted && mounted.subj === subj) { var sb = $('#usSub'); if (sb && !/still downloading/.test(sb.textContent)) sb.textContent += ' · still downloading, more questions will appear'; }
      }, function (rows) {
        if (!current()) return;
        var p = rows.map(prep);
        if (!p.length) return;
        partialN = p.length; show(subj, p, true);
      }).then(function (rows) { if (!current()) return []; var p = rows.map(prep); if (p.length && rows.complete !== false) PREPPED[subj] = p; return p; });
    }).then(function (prepped) {
      if(!current())return;
      loading = false;
      show(subj, prepped, false);
    }).catch(function () {
      if(!current())return;
      loading = false;
      var f = $('#usFilters'); if (f) { f.hidden = false; f.innerHTML = '<div class="usEmpty">Could not load the questions. Reload the page, then try again.<br><button class="usBtn" id="usRetry">Try again</button></div>'; }
    });
  }
  function show(subj, prepped, partial) {
      if (!mounted || mounted.subj !== subj) return;
      D = prepped.slice();
      D.sort(function (a, b) { return (a.bk && b.bk ? MIXB[a.bk].r - MIXB[b.bk].r : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
      D.forEach(function (q, i) { q.o = i; q.as = (q.ex || 'Unlabeled assessment') + (yearRank(q.yr) > 0 ? ' — ' + q.yr : ''); });
      var tc = {}, yc = {}, ec = {}, ey = {}, fc = {}, shc = {};
      D.forEach(function (q) { shc[q.sh] = 1; });
      var tyc = {}; D.forEach(function (q) { tyc[q.ty] = 1; }); TYN = Object.keys(tyc).length;
      SHO = Object.keys(shc).sort(function (a, b) { return (a === 'Other') - (b === 'Other') || parseInt(a, 10) - parseInt(b, 10); });
      D.forEach(function (q) { tc[q.tp] = (tc[q.tp] || 0) + 1; yc[q.yr] = 1; ec[q.as] = (ec[q.as] || 0) + 1; ey[q.as] = yearRank(q.yr); fc[q.sf] = (fc[q.sf] || 0) + 1; });
      TPO = Object.keys(tc).sort(function (a, b) { var na = parseInt(a, 10), nb = parseInt(b, 10); return (isNaN(na) ? 999 : na) - (isNaN(nb) ? 999 : nb) || tc[b] - tc[a] || (a < b ? -1 : 1); });
      YRO = Object.keys(yc).sort(function (a, b) { return yearRank(b) - yearRank(a) || (a < b ? -1 : 1); });
      EXO = Object.keys(ec).sort(function (a, b) { return ey[b] - ey[a] || (a < b ? -1 : a > b ? 1 : 0); });
      SFO = Object.keys(fc).sort(function (a, b) {
        if (a === 'Source not recorded') return 1;
        if (b === 'Source not recorded') return -1;
        return fc[b] - fc[a] || (a < b ? -1 : 1);
      });
      /* Pull this subject's answers out of the shared log, so what the student
         did from the lesson samplex buttons is already here. */
      seedHistory(subj);
      var yrs = YRO.filter(function (y) { return yearRank(y) > 0; });
      $('#usSub').textContent = D.length ? (D.length.toLocaleString() + ' questions · ' + TPO.length + ' systems · ' + EXO.length + ' assessments' + (yrs.length ? ' · Batches ' + yearRank(yrs[yrs.length - 1]) + '–' + yearRank(yrs[0]) : '') + (partial ? ' · still downloading, more questions will appear' : '')) : 'No questions loaded yet.';
      if (!D.length) {
        $('#usFilters').hidden = false;
        $('#usFilters').innerHTML = '<div class="usEmpty">No questions have reached this device yet. The first time you open a subject, its question bank can take a minute to download.<br><button class="usBtn" id="usRetry">Try again</button></div>';
        return;
      }
      var resetRestoredView = false;
      if (!partial && restoreUsmleView) {
        restoreUsmleView = false;
        // Recover an empty saved quiz view only on entry, not during live searches.
        if (S.tab !== 'stats' && S.tab !== 'trend' && usViewLimited() &&
            !D.some(function (q) { return pass(q); })) {
          usResetView();
          resetRestoredView = true;
        }
      }
      all();
      if (resetRestoredView) {
        var recovered = $('#usViewNotice');
        if (recovered) {
          recovered.textContent = 'Showing all questions because your saved view was empty. Your answers are unchanged.';
          recovered.hidden = false;
        }
      }
      if (!partial) applyPending();
  }
  /* Switching subject inside the hub: keep the panel where it is, swap the
     data. Each subject keeps its own saved answers and filters. */
  var pinned = '', pinnedPage = '';
  function switchSubject(code) {
    if(nbActive())return;
    code = String(code || '').trim();
    if (!code || !mounted || code === SUBJ) return;
    pinned = code;
    pinnedPage = String(window.currentTopicSubject || '').trim();
    if (mounted && mounted.home) { try { localStorage.setItem('bmsom-samplex-hub-home', code); } catch (e) {} }
    SUBJ = code;
    mounted.subj = code;
    loadState();
    var band = $('.usBand', mounted.sec); if (band) usBandText(band, code);
    var title = $('.usTitle', mounted.sec);
    var nice = (subjectList().filter(function (x) { return x.code === code; })[0] || {}).name || code;
    if (title) title.textContent = 'Samplex · ' + nice;
    var sub = $('#usSub', mounted.sec); if (sub) sub.textContent = 'Loading…';
    $('#usFilters').hidden = false;
    $('#usFilters').innerHTML = '<div class="usLoad" id="usLoad" style="margin:0">Loading questions…</div>';
    $('#usCard').innerHTML = ''; $('#usGrid').innerHTML = '';
    D = []; view = []; idx = 0;
    fillHub(code);
  }

  function closeHub(silent) {
    if (!mounted) return;
    if(nbActive()){try{localStorage.setItem(stKey(),JSON.stringify(S));}catch(_){}nbClear();}
    if (mounted.sec && mounted.sec.parentNode) mounted.sec.remove();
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
      if (hits.length) { S.tab = 'exam'; S.f = { as: hits, yr: [], sh: [], tp: [], ty: [], src: [], more: [] }; S.qx = ''; all(); }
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
    var stale = $('.usEntry', panel); if (stale) stale.remove();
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
  function syncHome() {
    var grid = document.getElementById('homeSubjectGrid');
    if (!grid || !grid.offsetParent) {
      if (homeMounted && homeMounted.sec && !homeMounted.sec.isConnected) homeMounted = null;
      return;
    }
    var legacy = grid.parentElement.querySelector('.usHome');
    if (legacy) legacy.remove();
    if (homeMounted && homeMounted.sec.isConnected) return;
    if (mounted) return;               /* a subject page owns the hub instead */
    var list = subjectList();
    if (!list.length) return;
    var want = '';
    try { want = localStorage.getItem('bmsom-samplex-hub-home') || ''; } catch (e) {}
    if (!list.filter(function (x) { return x.code === want; }).length) {
      want = (list.filter(function (x) { return x.code === 'PHARMA'; })[0] || list[0]).code;
    }
    SUBJ = want;
    loadState();
    var sec = shell();
    sec.classList.add('usHubHome');
    grid.parentElement.insertBefore(sec, grid);
    mounted = { subj: SUBJ, sec: sec, home: true };
    homeMounted = mounted;
    fillHub(SUBJ);
  }

  document.addEventListener('click', function (e) {
    if (!mounted) return;
    var t = e.target.closest && e.target.closest('#usHub button');
    if (!t) return;
    // Switching banks only changes which panel is visible; it never touches attempts or filters.
    if (/^usSelect(?:Uworld|Mock|Recall|Mix)$/.test(t.id)) {
      selectUsBank(t.id.slice('usSelect'.length)); return;
    }
    if (t.closest('#usMockPanel')) return;
    if(nbActive()&&loading)return;
    restoreUsmleView = false;
    var viewNotice = $('#usViewNotice'); if (viewNotice) viewNotice.hidden = true;
    if (t.classList.contains('usTab')) { S.tab = t.dataset.tab; all(); return; }
    if (t.dataset.bkf) { var bk = t.dataset.bkf; BKOFF[bk] = !BKOFF[bk]; if (!['QB', 'NB', 'MR'].some(function (k) { return !BKOFF[k]; })) BKOFF = {}; try { localStorage.setItem('usBkOff', JSON.stringify(BKOFF)); } catch (e3) {} var cur = view[idx] && view[idx].id; computeView(); var at = -1; view.forEach(function (x, i) { if (x.id === cur) at = i; }); idx = at >= 0 ? at : Math.min(idx, Math.max(0, view.length - 1)); all(); return; }
    if (t.dataset.sbol) { ucOutline = !ucOutline; try { localStorage.setItem('usOutlineM', ucOutline ? '1' : '0'); } catch (e2) {} renderCard(); return; }
    if (t.dataset.sbles != null) { var lk = t.dataset.sbles, isOpen = t.getAttribute('aria-expanded') === 'true'; ucOpen[lk] = !isOpen; renderCard(); return; }
    if (t.dataset.crnew != null || t.dataset.crmis != null) { crStart(+(t.dataset.crnew != null ? t.dataset.crnew : t.dataset.crmis), t.dataset.crmis != null); return; }
    if (t.dataset.clgo != null && t.dataset.clgo !== '') { idx = +t.dataset.clgo; shownAt = Date.now(); soft(); $('#usCard').scrollIntoView({ block: 'start' }); return; }
    if (t.dataset.more) { chipOpen[t.dataset.more] = !chipOpen[t.dataset.more]; renderFilters(); return; }
    if (t.dataset.gp) { gridPage = Math.max(0, (gridPage < 0 ? Math.floor(idx / GRID_PAGE) : gridPage) + (+t.dataset.gp)); renderGrid(); return; }
    if (t.dataset.rep) {
      var want = t.dataset.rep;
      S.tab = 'sbr'; computeView();
      var at = -1;
      for (var ri = 0; ri < view.length; ri++) { if (view[ri].id === want) { at = ri; break; } }
      if (at < 0) { S.f = { as: [], yr: [], sh: [], tp: [], ty: [], src: [], sf: [], more: [] }; S.qx = ''; computeView();
        for (var rj = 0; rj < view.length; rj++) { if (view[rj].id === want) { at = rj; break; } } }
      idx = Math.max(0, at); gridPage = -1;
      renderFilters(); renderCard(); renderGrid(); scoreView(); save();
      $('#usCard').scrollIntoView({ block: 'start' });
      return;
    }
    if (t.classList.contains('usChip')) {
      var k = t.dataset.k, v = t.dataset.v;
      var enterTopic = k === 'tp' && !!v && S.f.tp.indexOf(v) < 0;
      if (!v) S.f[k] = []; else { var a = S.f[k], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); }
      // Removing one of two selected topics also opens the sole remaining topic.
      var resumeTopic = enterTopic ? v : k === 'tp' && !!v && S.f.tp.length === 1 ? S.f.tp[0] : null;
      all(resumeTopic); return;
    }
    if (t.dataset.pad) { padAct(t.dataset.pad); return; }
    if (t.classList.contains('usX')) { usElimToggle(t.dataset.x); return; }
    if (t.classList.contains('usOpt') && t.classList.contains('s-x')) { usElimToggle(t.dataset.l); return; }
    if (t.classList.contains('usOpt')) { answer(t.dataset.l); return; }
    if (t.classList.contains('usSq')) { idx = +t.dataset.i; soft(); $('#usCard').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    switch (t.id) {
      case 'usJumpGo': {var input=$('#usJumpNumber'), n=input?Number(input.value):NaN;if(Number.isInteger(n)&&n>=1&&n<=view.length){go(n-1-idx);}else if(input){input.reportValidity();input.focus();}break;}
      case 'usPrev': go(-1); break;
      case 'usNext': go(1); break;
      case 'usHintBtn': hint(); break;
      case 'usIdGo': answerTyped(false); break;
      case 'usIdShow': answerTyped(true); break;
      case 'usCountOk': var q = view[idx]; if (q && S.ans[q.id]) { S.ans[q.id].ok = true; soft(); } break;
      case 'usFlagBtn': var qf = view[idx]; if (qf) { if (!flagOn(qf.id)) { flagSet(qf, true); flagEdit = qf.id; } else flagEdit = flagEdit === qf.id ? '' : qf.id; soft(); var na = $('#usFlagNote'); if (na) na.focus(); } break;
      case 'usFlagSave': var qn = view[idx], ta = $('#usFlagNote'); if (qn) { flagSet(qn, true, ta ? ta.value : ''); flagEdit = ''; soft(); var fbn = $('#usFlagBtn'); if (fbn) fbn.focus(); } break;
      case 'usFlagDel': var qd = view[idx]; if (qd) { flagSet(qd, false); flagEdit = ''; soft(); var fbd = $('#usFlagBtn'); if (fbd) fbd.focus(); } break;
      case 'usFlagsBtn': var pnl = $('#usFlagsPanel'); flagPanel(pnl && pnl.hidden); break;
      case 'usFlagsClose': flagPanel(false); break;
      case 'usFlagsCopy': var txt = flagText(), tb = $('#usFlagsText'), done = function () { t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy'; }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { if (tb) { tb.focus(); tb.select(); } });
        else if (tb) { tb.focus(); tb.select(); try { document.execCommand('copy'); done(); } catch (e) {} }
        break;
      case 'usStarBtn': var qs = view[idx]; if (qs) { if (S.star[qs.id]) delete S.star[qs.id]; else S.star[qs.id] = 1; S.starT[qs.id] = Date.now(); soft(); } break;
      case 'usShuffle': S.shuffle = S.shuffle ? 0 : (Date.now() % 100000) + 1; all(); break;
      case 'usNewRound': newRound(); break;
      case 'usMistakes': startMode('mistakes'); break;
      case 'usUnfinished': startMode('unfinished'); break;
      case 'usDues': startMode('dues'); break;
      case 'usOpenResources': {
        var detail = $('#usResourcePanel'), summary = $('#usResourceSummary');
        if (detail && summary) { detail.open = true; summary.focus({ preventScroll: true }); detail.scrollIntoView({ block: 'start' }); }
        break;
      }
      case 'usShowAll':
      case 'usEmptyShowAll': usShowAllQuestions(); break;
      case 'usStudyNext': usStudyNext(); break;
      case 'usStudyAll': exitMode(); $('#usStudyStatus').textContent = 'Showing all questions in this view.'; $('#usStudyNext').focus(); break;
      case 'usExitMode': exitMode(); break;
      case '__none__': break;
      case 'usDrill':
        closeRound();
        S.tab = 'sbr';
        S.f = { as: [], yr: [], sh: [], tp: S.f.tp.slice(), ty: [], src: [], sf: [], more: ['Missed 2+'] };
        S.qx = '';
        view.forEach(function (q) { if (isGraded(q)) { delete S.ans[q.id]; delete S.hint[q.id]; } });
        D.forEach(function (q) { if (isGraded(q) && S.h[q.id] && S.h[q.id].w >= 2) { delete S.ans[q.id]; delete S.hint[q.id]; } });
        idx = 0; all();
        $('#usCard').scrollIntoView({ block: 'start' });
        break;
      case 'usReset': closeRound(); var clrAt = Date.now(); view.forEach(function (q) { if (S.ans[q.id]) S.clr[q.id] = clrAt; delete S.ans[q.id]; delete S.hint[q.id]; }); all(); break;
      case 'usClearFilters':
        clearFilters();
        if ($('#usFiltToggle')) $('#usFiltToggle').focus();
        break;
      case 'usFiltToggle':
        if(!nbActive())try { localStorage.setItem(FILT_KEY, filtersOpen() ? '0' : '1'); } catch (e) {}
        applyFilterToggle();
        break;
      case 'usRetry':
        if (loading) break;
        delete PREPPED[SUBJ];
        $('#usFilters').hidden = false;
        $('#usFilters').innerHTML = '<div class="usLoad" id="usLoad" style="margin:0">Loading questions…</div>';
        $('#usSub').textContent = 'Loading…';
        fillHub(SUBJ);
        break;
      case 'usToLessons': var tl = document.getElementById('topicList'); if (tl) tl.scrollIntoView({ block: 'start', behavior: 'smooth' }); break;
    }
  });
  var qxT = 0;
  document.addEventListener('input', function (e) {
    if (!mounted || !e.target) return;
    if (e.target.id === 'usQx') { restoreUsmleView = false; clearTimeout(qxT); var v = e.target.value; qxT = setTimeout(function () { S.qx = v.trim(); all(); }, 250); }
  });
  document.addEventListener('change', function (e) {
    if (!mounted || !e.target) return;
    if (e.target.id === 'usEx') { S.f.as = e.target.value ? [e.target.value] : []; all(); }
    if (e.target.id === 'usSubj') { switchSubject(e.target.value); }
    if (e.target.id === 'usSetSel') { selectUsBank(e.target.value); }
    if (e.target.id === 'usSf') { S.f.sf = e.target.value ? [e.target.value] : []; all(); }
  });
  document.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('#usHub')) window.__bmsomActiveHub = 'usHub';
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!mounted || !view.length || e.metaKey || e.ctrlKey || e.altKey || ($('#usUworldPanel') && $('#usUworldPanel').hidden)) return;
    var tg = e.target && e.target.tagName;
    if (e.target && e.target.closest && e.target.closest('#usStudy, #usResources, nav[aria-label="USMLE study workspace"]')) return;
    if (e.target && e.target.id === 'usIdIn' && e.key === 'Enter') { answerTyped(false); e.preventDefault(); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(tg) || (e.target && e.target.isContentEditable)) return;
    if (!mounted.sec.offsetParent) return;
    /* Two hubs can share the home page (Year 2 and USMLE): keys act only on
       the one the reader last touched. */
    if (window.__bmsomActiveHub && window.__bmsomActiveHub !== 'usHub') return;
    var k = e.key.toUpperCase();
    /* Letters answer only when that choice exists, so H still opens a hint
       on questions with fewer than eight choices. */
    var cq = view[idx];
    if (/^[A-K]$/.test(k) && cq && usShown.toOrig && usShown.id === cq.id && usShown.toOrig[k]) k = usShown.toOrig[k];
    if (/^[A-K]$/.test(k) && cq && cq.letters.indexOf(k) >= 0) { answer(k); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
    else if (k === 'H') hint();
    else if (k === 'S') { var q = view[idx]; if (q) { if (S.star[q.id]) delete S.star[q.id]; else S.star[q.id] = 1; S.starT[q.id] = Date.now(); soft(); } }
  });

  function mountUsmle() {
    var grid = document.getElementById('homeSubjectGrid');
    if (!grid || !grid.parentElement) return;
    var home = grid.parentElement;
    var head = document.getElementById('usmleHeader');
    if (!head) {
      head = document.createElement('h3');
      head.id = 'usmleHeader';
      head.textContent = 'USMLE';
      head.style.marginTop = '28px';
    }
    if (head.parentElement !== home || head.previousElementSibling !== grid) grid.after(head);
    if (mounted && mounted.sec.isConnected) {
      if (head.nextElementSibling !== mounted.sec) head.after(mounted.sec);
      return;
    }
    SUBJ = 'USMLE';
    loadState();
    restoreUsmleView = true;
    var sec = shell();
    sec.classList.add('usHubHome');
    head.after(sec);
    mounted = { subj: SUBJ, sec: sec, home: true };
    homeMounted = mounted;
    var qBank=new URLSearchParams(window.location.search).get('bank'),lastSet='';try{lastSet=localStorage.getItem('usSetLast')||'';}catch(_){}
    /* Dec 30: a refresh reopens the set that was open (the place inside it is kept per set) */
    if(qBank==='nbmsom')selectUsBank('Mock');else if(qBank==='mock-recalls')selectUsBank('Recall');else if(qBank==='uworld')fillHub(SUBJ);else selectUsBank('Mix');
  }
  function start() {
    mountUsmle();
    setInterval(function () { if (!document.hidden) mountUsmle(); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
