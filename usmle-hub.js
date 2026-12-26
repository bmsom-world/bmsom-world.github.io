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
    '#usHub #usBankSwitch{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}#usHub #usBankSwitch button[aria-pressed=true]{border-color:var(--acc,#8ab4ff);font-weight:700}#usHub #usUworldPanel[hidden],#usHub #usMockPanel[hidden]{display:none!important}',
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
    'body.darkMode #usHub .usStar.s-on{background:#3a2f12;border-color:#6d5a24;color:#f0cd6a}',
    '#usHub .usQ{font:500 17px/1.55 Arial,Helvetica,sans-serif;margin:0 0 14px;color:var(--ink);overflow-wrap:anywhere}',
    '#usHub .usQ .usN{font-weight:900;color:var(--blue);margin-right:8px}',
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
    '#usHub .usRat{margin-top:8px;font-size:14px;color:var(--ink)}#usHub .usRat .s-h{font-weight:700;color:var(--mute);margin-right:6px}',
    '#usHub .usXp{margin-top:10px;font-size:14px;background:var(--p2);border:1px solid var(--line);border-radius:6px;padding:10px 12px;color:var(--ink)}',
    /* justified stems, per-choice rationales and the full rationale */
    '#usHub .usQ,#usHub .usWhy,#usHub .usXp,#usHub .usRat{text-align:justify;text-justify:inter-word;-webkit-hyphens:auto;hyphens:auto}',
    '#usHub .usXp summary{cursor:pointer;font-weight:700;color:var(--blue)}',
    '#usHub .usNav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px}',
    '#usHub .usNb{border:1px solid var(--blue2);background:var(--blue2);color:#fff;border-radius:4px;padding:9px 18px;font-weight:700;min-height:42px}',
    '#usHub .usNb:hover:not(:disabled){filter:brightness(1.1)}',
    '#usHub .usNb:disabled{opacity:.35;cursor:default}',
    '#usHub .usCtr{font-weight:700;color:var(--mute);font-size:13.5px}',
    '#usHub .usEmpty{text-align:center;color:var(--mute);padding:28px 0}',
    '#usHub .usGridBox{background:var(--p);border:1px solid var(--line);border-radius:6px;padding:11px}',
    '#usHub .usGh{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute);font-weight:700;margin-bottom:8px}',
    '#usHub .usGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:5px;max-height:240px;overflow-y:auto;overflow-x:hidden;padding:2px;scrollbar-color:var(--line2) var(--p);scrollbar-width:thin}',
    '#usHub .usSq{width:100%;padding:0;line-height:30px;text-align:center;border:1px solid var(--line);background:var(--p2);border-radius:3px;height:32px;font-size:11.5px;font-weight:700;color:var(--mute)}',
    '#usHub .usSq.s-ok{background:#2f855a;border-color:#2f855a;color:#fff}#usHub .usSq.s-bad{background:#c2414b;border-color:#c2414b;color:#fff}',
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
    '#usHub .usSwap select{font:inherit;font-size:13px;text-transform:none;letter-spacing:0;padding:6px 10px;border-radius:4px;border:1px solid var(--line);background:var(--p2);color:var(--ink);max-width:260px}'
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
      return {
        id: id, stem: usOcrStudyText(r.Question, femoral, 'stem'), choices: choices, correctAnswer: key,
        choiceRationales: cr, authoredChoiceRationale: authored,
        choiceTable: approvedChoiceTable(r, id, choices, key),
        rationale: usOcrStudyText(String(r.Rationale || ''), femoral, 'rationale') + (edu ? '\n\n**Educational objective:** ' + edu : ''),
        referenceImages: list(r.Question_Images).map(function (f) { return { fileId: f, imageType: 'QUESTION_FIGURE' }; }),
        rationaleImages: list(r.Rationale_Images),
        discipline: String(r.Discipline || '').trim() || 'USMLE',
        lessonLabel: sys || topic, topic: topic, subtopic: sys && topic !== sys ? topic : '',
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
    return { tab: 'year', f: { as: [], yr: [], sh: [], tp: [], ty: [], src: [], sf: [], more: [] }, qx: '', ans: {}, hint: {}, star: {}, pos: {}, shuffle: 0, h: {}, rounds: [], mode: '', modeIds: null };
  }
  var restoreUsmleView = false;
  function loadState() {
    S = blankState();
    try {
      var s = JSON.parse(localStorage.getItem(STORE_KEY + SUBJ) || 'null');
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
        if (!/^(year|type|exam|case|trend|stats)$/.test(S.tab)) S.tab = 'year';
        if (!/^(mistakes|unfinished|dues|studyCoverage|studyReview)$/.test(S.mode) ||
            !S.modeIds || typeof S.modeIds !== 'object' || Array.isArray(S.modeIds)) {
          S.mode = ''; S.modeIds = null;
        }
      }
    } catch (e) {}
  }
  var saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { try { localStorage.setItem(STORE_KEY + SUBJ, JSON.stringify(S)); } catch (e) {} }, 250);
  }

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

  function pass(q, skip) {
    var f = S.f;
    if (S.mode && S.modeIds && !S.modeIds[q.id]) return false;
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
        /* Answered and wrong mean answered anywhere, not just in this view:
           S.h carries the shared record, so a question done from a lesson
           samplex button is not offered again here as unanswered. */
        if (m === 'Unanswered' && (a || (S.h[q.id] && S.h[q.id].n))) return false;
        if (m === 'Wrong' && !(a ? !a.ok : (S.h[q.id] && S.h[q.id].n && !S.h[q.id].l))) return false;
        if (m === 'Missed 2+' && !(S.h[q.id] && S.h[q.id].w >= 2)) return false;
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
    if (S.shuffle) {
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
    var opts = ['High-yield ★', 'Starred', 'Unanswered', 'Wrong', 'Missed 2+'];
    var counts = { 'High-yield ★': 0, Starred: 0, Unanswered: 0, Wrong: 0, 'Missed 2+': 0 };
    D.forEach(function (q) {
      if (!pass(q, 'more')) return;
      var a = S.ans[q.id], h = S.h[q.id];
      if (q.hy) counts['High-yield ★']++;
      if (S.star[q.id]) counts.Starred++;
      if (!a && !(h && h.n)) counts.Unanswered++;
      if (a ? !a.ok : (h && h.n && !h.l)) counts.Wrong++;
      if (h && h.w >= 2) counts['Missed 2+']++;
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
    var open = filtersOpen();
    box.hidden = empty || !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.firstChild.nodeValue = open ? 'Hide filters' : 'Show filters';
    if (n) n.textContent = on ? on + ' on' : '';
  }
  function renderFilters() {
    var rows = {
      as: chipRow('Exam', 'as', EXO), yr: chipRow('Discipline', 'yr', YRO), sh: chipRow('Shift', 'sh', SHO),
      tp: chipRow('System', 'tp', TPO), ty: chipRow('Type', 'ty', TYPE_ORDER),
      src: chipRow('Source', 'src', ['Original samplex', 'Modified samplex', 'Authentic exam archive', 'Other']),
      sf: ''
    };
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
    view.forEach(function (q) { var a = S.ans[q.id]; if (a) { n++; if (a.ok) c++; } });
    if (!n) return;
    S.rounds = (S.rounds || []).concat([{ t: Date.now(), n: n, c: c }]).slice(-24);
    flush();
  }
  function masteryOf(list) {
    var mastered = 0, seen = 0, firstOk = 0, firstN = 0, stuck = 0;
    list.forEach(function (q) {
      var h = S.h[q.id];
      if (!h || !h.n) return;
      seen++; firstN++; if (h.f) firstOk++;
      if (h.l) mastered++;
      if (h.w >= 2) stuck++;
    });
    return { total: list.length, seen: seen, mastered: mastered, firstOk: firstOk, firstN: firstN, stuck: stuck };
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
      var h = S.h[q.id]; if (!h || !h.n) return;
      var b = byLesson[q.tp] || (byLesson[q.tp] = { n: 0, ok: 0 });
      b.n++; if (h.l) b.ok++;
    });
    var weak = Object.keys(byLesson).map(function (k) {
      return { tp: k, n: byLesson[k].n, ok: byLesson[k].ok, pct: byLesson[k].ok / byLesson[k].n };
    }).filter(function (x) { return x.ok < x.n; }).sort(function (a, b) { return a.pct - b.pct || b.n - a.n; }).slice(0, 8);

    var h = '<div class="usStats">';
    h += '<div class="usRings">' +
      ring(m.total ? 100 * m.mastered / m.total : 0, 'mastered', m.mastered + ' of ' + m.total + ' in view') +
      ring(m.firstN ? 100 * m.firstOk / m.firstN : 0, 'first try', m.firstOk + ' of ' + m.firstN + ' attempted') +
      ring(m.total ? 100 * m.seen / m.total : 0, 'covered', m.seen + ' seen, ' + (m.total - m.seen) + ' untouched') +
      '</div>';

    if (!m.seen) {
      h += '<p class="usNote">Answer some questions and this fills in: what you have mastered, what you got right first time, and which lessons are still costing you marks.</p>';
      return h + '</div>';
    }

    h += '<div class="usStatGrid">';
    h += '<div class="usStatBox"><h4>Rounds</h4>' + (rounds.length
      ? '<table class="usTbl"><tbody>' + rounds.map(function (r, i) {
          var pct = r.n ? Math.round(100 * r.c / r.n) : 0;
          return '<tr><td>Round ' + (rounds.length - i) + '</td><td>' + r.c + ' / ' + r.n + '</td><td><b>' + pct + '%</b></td>' +
            '<td class="usDim">' + new Date(r.t).toLocaleDateString() + '</td></tr>';
        }).join('') + '</tbody></table>'
      : '<p class="usNote">Finish a pass, then press “Reset answers in view” to close the round and start a fresh one. Each round is listed here.</p>') + '</div>';

    h += '<div class="usStatBox"><h4>Weak systems</h4>' + (weak.length
      ? '<ul class="usBars">' + weak.map(function (x) {
          return '<li><span class="usBarL">' + esc(x.tp) + '</span>' +
            '<span class="usMeter"><i style="width:' + Math.round(100 * x.pct) + '%"></i></span>' +
            '<span class="usBarN">' + x.ok + '/' + x.n + '</span></li>';
        }).join('') + '</ul>'
      : '<p class="usNote">Nothing is lagging — every lesson you have touched is fully mastered.</p>') + '</div>';
    h += '</div>';

    h += '<div class="usStatBox"><h4>Persistent mistakes</h4>' +
      (m.stuck
        ? '<p class="usNote">' + m.stuck + ' question' + (m.stuck === 1 ? ' has' : 's have') + ' been missed twice or more. These are the ones worth retesting.</p>' +
          '<button class="usBtn s-go" id="usDrill">Retest these ' + m.stuck + '</button>'
        : '<p class="usNote">No question has been missed twice. ' + (m.mastered < m.total ? 'Keep going — ' + (m.total - m.mastered) + ' still to master.' : 'Everything in view is mastered.') + '</p>') +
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
    view.forEach(function (q) { var x = S.ans[q.id]; if (x) { a++; if(q.raw.completeBank&&q.raw.ungraded){ungradedN++;return;}gradeN++;if (x.ok) c++; } });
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
  function dueCount() { var n = 0; D.forEach(function (q) { if (isDue(S.h[q.id])) n++; }); return n; }
  function modeIds(m) {
    var ids = {}, n = 0, keep = S.mode; S.mode = '';
    D.forEach(function (q) {
      if (!pass(q)) return;
      var h = S.h[q.id];
      var hit = m === 'mistakes' ? !!(S.ans[q.id] ? !S.ans[q.id].ok : (h && h.n && !h.l))
        : m === 'unfinished' ? !S.ans[q.id]
        : isDue(h);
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
    S.tab = 'year';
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
      else if (a ? a.ok === false : (h && h.n && (h.l === 0 || h.l === false))) retest.push(q.id);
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
    closeRound();
    S.mode = ''; S.modeIds = null; computeView();
    view.forEach(function (q) { delete S.ans[q.id]; delete S.hint[q.id]; });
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
      return '<button class="usSq ' + (x ? (x.ok ? 's-ok' : 's-bad') : '') + (S.star[q.id] ? ' s-st' : '') + (i === idx ? ' s-cur' : '') + '" data-i="' + i + '" title="' + esc(q.yr + ' · ' + q.tp) + '">' + (i + 1) + '</button>';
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
    return '<img loading="lazy" decoding="async" alt="' + esc(alt) + '" src="https://lh3.googleusercontent.com/d/' + encodeURIComponent(id) + '=w1200">';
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
  function usRatioSourceLabel(v) {
    var same = usRatioExact(v), m = /^\((Choices?) ([A-K](?:[ \t]*(?:,[ \t]*(?:and[ \t]+)?|and[ \t]+|&[ \t]*)[A-K])*)\)[ \t]+/i.exec(same);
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
    if (/[>*_`]/.test(t)) return 'exact:'+t;
    return 'plain:'+t.normalize('NFC').replace(/\s+/g,' ').trim();
  }
  function usChoiceRatioPlan(q) {
    var r=q.raw, authored=r.authoredChoiceRationale||{}, texts=Object.create(null),
      labels=Object.create(null), groups=new Map(), visible=new Map(), main=r.rationale;
    var eligible=!q.open&&q.ty!=='True or False';
    q.letters.forEach(function(l){
      var rt=r.choiceRationales&&r.choiceRationales[l], tagged=usRatioSourceLabel(rt);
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
          var mark=usRatioSourceLabel(block), owners=visible.get(usRatioDisplayKey(mark.text));
          if(owners&&mark.letters.every(function(l){return owners.indexOf(l)>=0;}))ended=stop+1;
        }
        if(ended>at){for(var i=at;i<ended;i++)pieces[i]='';at=ended-1;changed=true;}
      }
      if(changed)main=pieces.join('');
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
    S.pos[posKey()] = q.id;
    var out = q.open ? '' : eliminated(q), ratioPlan=x&&!q.open?usChoiceRatioPlan(q):null;
    var html = '<div class="usTags"><span class="usTag s-yr">' + esc(q.yr) + '</span>' + (TYN > 1 ? '<span class="usTag s-ty">' + esc(q.ty) + '</span>' : '') + '<span class="usTag">' + esc(q.tp) + '</span>' +
      (r.subtopic && r.subtopic !== q.tp ? '<span class="usTag">' + esc(r.subtopic) + '</span>' : '') +
      (q.ex && q.as !== q.tp ? '<span class="usTag" title="' + esc(q.exRaw || q.ex) + '">' + esc(q.as) + '</span>' : '') +
      (q.sf && q.sf !== 'Source not recorded' && q.sf.toLowerCase() !== String(q.ex || '').toLowerCase() ? '<span class="usTag s-sf" title="Source file: ' + esc(String(q.raw.sourceTitle || q.sf)) + '">\uD83D\uDCC4 ' + esc(q.sf.length > 38 ? q.sf.slice(0, 36) + '…' : q.sf) + '</span>' : '') +
      (q.hy ? '<span class="usTag s-hy">★ High-yield</span>' : '') +
      (r.completeBank?'<span class="usTag">'+esc(r.grading)+'</span>':'') +
      '<button class="usStar ' + (S.star[q.id] ? 's-on' : '') + '" id="usStarBtn" aria-pressed="' + !!S.star[q.id] + '">' + (S.star[q.id] ? '★ Starred' : '☆ Star') + '</button></div>' +
      '<div class="usQ"><span class="usN">' + (idx + 1) + '.</span>' + rich(r.stem) + '</div>' +
      (q.fig.length ? '<div class="usFig">' + q.fig.map(function (f) { return img(f, 'Question figure'); }).join('') + '</div>' : '') +
      (r.completeBank&&r.imageNeeded?'<p class="usHint">Original exhibit required; public image not yet available.</p>':'');
    if (q.open) {
      if (!x) html += '<div class="usIdRow"><input class="usIdIn" id="usIdIn" placeholder="Type your answer" autocomplete="off"><button class="usNb" id="usIdGo">Check</button><button class="usBtn" id="usIdShow">Show answer</button></div>';
    } else {
      /* Each choice carries its own rationale directly underneath once answered. */
      var choiceTable=r.choiceTable;
      html += (choiceTable ? '<div class="usChoiceTable" tabindex="0" role="region" aria-label="Answer choices"><table><thead><tr><th scope="col">Choice</th>'+choiceTable.headings.map(function(v){return '<th scope="col">'+esc(v)+'</th>';}).join('')+'</tr></thead><tbody>' : '<div class="usOpts">') + q.letters.map(function (l,i) {
        var cl = '', bl = '';
        if (x) { cl = l === q.key ? 's-ok' : (l === x.p ? 's-bad' : 's-dim'); bl = l === q.key ? 's-key' : (l === x.p ? 's-pick' : ''); }
        else if (h >= 2 && l === out) cl = 's-out';
        var why = '';
        if (x) {
          var rt = ratioPlan.texts[l], tied=ratioPlan.labels[l], originalVisual=usOriginalChoiceVisual(q,l);
          if (plain(rt) || q.cut[l] || originalVisual) {
            why = '<div class="usWhy rBlocks">' + (tied ? '<div class="s-h"><strong>Choices '+esc(tied.join(', '))+'</strong></div>' : '') + rationaleRich(rt || '') +
              (q.cut[l] ? '<div class="usCut">' + img(q.cut[l], 'Reference for choice ' + l) + '</div>' : '') + originalVisual + '</div>';
          }
        }
        if(choiceTable){
          var cells=choiceTable.rows[l.charCodeAt(0)-65], label='Choice '+l+', '+cells.map(function(v,j){return choiceTable.headings[j]+': '+v;}).join('; ');
          return '<tr class="'+cl+'"><th scope="row"><button class="usOpt '+cl+'" data-l="'+l+'" '+(x?'disabled':'')+' aria-label="'+esc(label)+'"><span class="s-L">'+l+'</span></button></th>'+cells.map(function(v){return '<td>'+esc(v)+'</td>';}).join('')+'</tr>'+
            (why?'<tr><td colspan="5"><div class="usBlock '+bl+'">'+why+'</div></td></tr>':'');
        }
        return '<div class="usBlock ' + bl + '">' +
          '<button class="usOpt ' + cl + '" data-l="' + l + '" ' + (x ? 'disabled' : '') + '><span class="s-L">' + l + '</span><span>' + rich(r.choices[l]) + '</span></button>' +
          why + '</div>';
      }).join('') + (choiceTable?'</tbody></table></div>':'</div>');
    }
    html += '<div class="usHints">';
    if (!x && h < 2) html += '<button class="usBtn" id="usHintBtn">💡 Hint ' + (h + 1) + '</button>';
    if (h >= 1) {
      var where = [lessonName(r), r.lecturer ? 'Lecturer: ' + r.lecturer : ''].filter(Boolean).join(' · ');
      html += '<div class="usHint"><b>Hint 1 · Where to look:</b> ' + esc(where || 'This lesson’s trans') + '</div>';
    }
    if (h >= 2) {
      if (q.open) {
        var a0 = accepted(q)[0] || '';
        html += '<div class="usHint"><b>Hint 2 · Clue:</b> starts with “' + esc(a0.slice(0, Math.max(1, Math.ceil(a0.length / 4)))) + '…” (' + a0.split(/\s+/).length + ' word' + (a0.split(/\s+/).length > 1 ? 's' : '') + ')</div>';
      } else if (out) {
        html += '<div class="usHint"><b>Hint 2 · Eliminate ' + out + ':</b> ' + rich(plain(r.choiceRationales && r.choiceRationales[out]) ? r.choiceRationales[out] : 'this choice does not fit the stem.') + '</div>';
      } else html += '<div class="usHint"><b>Hint 2 · Clue:</b> reread the stem’s underlined words.</div>';
    }
    html += '</div>';
    if (x) {
      html += '<div class="usFb ' + (x.ok ? 's-ok' : 's-bad') + '"><div class="usVd">' + (r.completeBank&&r.ungraded?(x.ok?'Matches study key (ungraded)':'Does not match study key (ungraded) — you picked '+esc(x.p)+'.'):(x.ok ? '✔ Correct' : (q.open ? '✘ Not quite.' : '✘ Not quite — you picked ' + esc(x.p) + '.'))) + '</div>';
      if (q.open) {
        html += '<div class="usAns">Answer: ' + rich(r.correctAnswer || r.correctAnswerText) + '</div>' +
          (x.p ? '<div class="usRat"><span class="s-h">You wrote:</span>' + esc(x.p) + '</div>' : '') +
          (!x.ok ? '<div style="margin-top:8px"><button class="usBtn" id="usCountOk">I was right — count it</button></div>' : '');
        if (plain(r.rationale)) html += '<div class="usXp rBlocks">' + rationaleRich(r.rationale) + '</div>';
      } else {
        html += '<div class="usAns">'+(r.completeBank&&r.ungraded?'Study key: ':'Answer: ') + esc(q.key) + '. ' + rich(r.choices[q.key] || r.correctAnswerText || '') + '</div>';
      }
      html += '</div>';
      var rImgs = (r.rationaleImages || []).filter(Boolean);
      var mainExplanation=ratioPlan?ratioPlan.main:r.rationale;
      var hadVisibleImages=rImgs.length&&plain(r.rationale).length>40;
      if (!q.open && (plain(mainExplanation).trim()||hadVisibleImages)) html += '<section class="usXp rBlocks" aria-label="Full rationale">' + rationaleRich(mainExplanation) + (hadVisibleImages ? '<div class="usFig">' + rImgs.map(function (f) { return img(f, 'Rationale figure'); }).join('') + '</div>' : '') + '</section>';
    }
    html += '<div class="usNav"><button class="usNb" id="usPrev" ' + (idx ? '' : 'disabled') + '>← Prev</button><span class="usCtr">' + (idx + 1) + ' of ' + view.length + '</span><button class="usNb" id="usNext" ' + (idx < view.length - 1 ? '' : 'disabled') + '>Next →</button></div>';
    el.innerHTML = html;
    var inp = $('#usIdIn'); if (inp && document.activeElement && document.activeElement.closest && document.activeElement.closest('#usHub')) inp.focus({ preventScroll: true });
  }
  /* When the current card was first shown, so an attempt can carry a response
     time comparable to the one the lesson quiz records. */
  var shownAt = Date.now();
  function all(resumeTopic) {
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
    S.ans[q.id] = { p: l, ok: ok }; record(q, ok); queueAttempt(q, l, ok, shownAt); soft();
  }
  function answerTyped(show) {
    var q = view[idx]; if (!q || S.ans[q.id] || !q.open) return;
    var v = show ? '' : (($('#usIdIn') || {}).value || '').trim();
    if (!show && !v) return;
    var ok = !show && checkTyped(q, v);
    S.ans[q.id] = { p: v, ok: ok }; record(q, ok); queueAttempt(q, v, ok, shownAt); soft();
  }
  function go(d) { var n = idx + d; if (n < 0 || n >= view.length) return; idx = n; shownAt = Date.now(); soft(); $('#usCard').scrollIntoView({ block: 'nearest' }); }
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
  function nbMap(doc,nb){
    var seen=new Set(),letters=['A','B','C','D'];
    var str=function(v,n){return typeof v==='string'&&!!v.trim()&&v.length<=n&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v);};
    if(!doc||doc.version!==1||doc.bank!==nb.bank||!Array.isArray(doc.items)||!doc.items.length||doc.items.length>5000)throw Error('Malformed practice');
    return doc.items.map(function(x){
      if(!x||!str(x.id,100)||!nb.re.test(x.id)||seen.has(x.id)||x.edition!==nb.edition||
        (x.block!==undefined&&(!Number.isSafeInteger(x.block)||x.block<1))||!Number.isSafeInteger(x.item)||x.item<1||
        !str(x.stem,15000)||!x.choices||Object.keys(x.choices).length!==4||!letters.every(function(k){return str(x.choices[k],5000);})||
        letters.indexOf(x.key)<0||!str(x.rationale,20000)||(x.reference!==undefined))throw Error('Malformed item');
      seen.add(x.id);var opts={},why={};letters.forEach(function(k){opts[k]=x.choices[k];if(x.perChoice&&str(x.perChoice[k],10000))why[k]=x.perChoice[k];});
      return {id:nb.pre+x.id,stem:x.stem,choices:opts,correctAnswer:x.key,rationale:x.rationale,choiceRationales:why,
        discipline:str(x.discipline,120)?x.discipline:'Unclassified',lessonLabel:str(x.topic,160)?x.topic:'Unclassified',
        assessmentLabel:nb.label,sourceTitle:'',questionBankCategory:nb.code};
    }).map(prep);
  }
  // Keep the prior complete-bank local progress namespace; no login is required.
  function nbCompleteMap(items,nb) {
    var seen=new Set();
    return items.map(function(x){
      if(!x||typeof x.id!=='string'||!x.id.trim()||seen.has(x.id)||typeof x.stem!=='string'||!x.stem.trim()||!x.choices||typeof x.key!=='string'||!x.choices[x.key]) throw Error('Malformed question record');
      var opts={},why={};
      Object.keys(x.choices).sort().forEach(function(k){if(!/^[A-K]$/.test(k)||typeof x.choices[k]!=='string'||!x.choices[k].trim())throw Error('Malformed choice');opts[k]=x.choices[k];if(x.perChoice&&typeof x.perChoice[k]==='string')why[k]=x.perChoice[k];});
      if(Object.keys(opts).length<2)throw Error('Malformed options');
      seen.add(x.id);
      return prep({id:x.id,stem:x.stem,choices:opts,correctAnswer:x.key,rationale:(x.rationale||'No source rationale was supplied.')+(x.reconstructionNote?'\n\nReconstruction note: '+x.reconstructionNote:''),choiceRationales:why,
        discipline:x.topic||'Unclassified',lessonLabel:x.topic||'Unclassified',assessmentLabel:x.edition||'Unclassified assessment',
        sourceTitle:x.sourcePage||x.edition||'',questionBankCategory:nb===NB.Recall?'MOCK_RECALLS_RECON':'NBMSOM_COMPLETE',completeBank:true,ungraded:!!x.ungraded,
        grading:x.grading||'Practice study key',imageNeeded:!!x.imageNeeded,canonicalId:x.canonicalId||'',sourceBlock:x.block||'',sourceItem:x.item||''});
    });
  }
  function fillNbmsom(){
    var m=mounted,nb=nbBank();if(!nb)return;
    nbClear();loadState();restoreUsmleView=true;var ticket=nbEpoch;
    loading=true;nbStatus('Loading '+nb.name+'…',false);
    function current(){return mounted===m&&m.sec.isConnected&&nbBank()===nb&&ticket===nbEpoch;}
    var recall=nb===NB.Recall,base=[];
    if(typeof window.__bmsomCallServer!=='function'){
      loading=false;nbStatus('The '+nb.name+' question feed is unavailable. Try again.',true);return;
    }
    var pageSize=400,parts={},total=0,got=0,next=0,active=0,failed=false;
    var method=recall?'getMockRecallsPublicBankPage':'getNbmsomPublicBankPage';
    var bank=recall?'mock-recalls-public-complete':'nbmsom-public-complete';
    function fail(err){if(!current()||failed)return;failed=true;loading=false;
      nbStatus('The complete '+nb.name+' bank could not be loaded. '+got.toLocaleString()+' imported questions received'+(total?' of '+total.toLocaleString():'')+'. Try again to load the full bank.',true);
    }
    function fetchPage(offset,attempt){
      active++;
      window.__bmsomCallServer(method,[offset,pageSize]).then(function(r){
        active--;if(!current()||failed)return;
        if(!r||r.bank!==bank||r.version!==2||r.offset!==offset||!Number.isInteger(r.total)||r.total<1||!Array.isArray(r.items)||r.items.length!==Math.min(pageSize,r.total-offset)){fail(Error('Invalid question bank page'));return;}
        if(offset===0){total=r.total;next=pageSize;}
        if(r.total!==total||parts[offset]){fail(Error('Bank changed during loading'));return;}
        parts[offset]=r.items;got+=r.items.length;nbStatus('Loading '+got.toLocaleString()+' of '+total.toLocaleString()+' imported '+nb.name+' questions…',false);
        if(got===total){
          try{
            var allItems=Object.keys(parts).map(Number).sort(function(a,b){return a-b;}).reduce(function(out,n){return out.concat(parts[n]);},[]);
            var mapped=nbCompleteMap(allItems,nb);
            if(mapped.length!==total)throw Error('Missing records');
            var combined=base.concat(mapped),ids=new Set();
            combined.forEach(function(q){if(ids.has(q.id))throw Error('Duplicate question ID');ids.add(q.id);});
            SUBJ=nb.code;m.subj=SUBJ;loadState();usResetView();restoreUsmleView=false;loading=false;
            show(SUBJ,combined,false);
            $('#usSub').textContent=recall?combined.length.toLocaleString()+' Mock Recalls questions · '+total.toLocaleString()+' imported practice reconstructions + '+base.length.toLocaleString()+' original mock questions · All available':total.toLocaleString()+' / '+total.toLocaleString()+' NBMSOM questions · All imported questions available · Practice bank';
          }catch(e){fail(e);}
          return;
        }
        pump();
      },function(e){active--;if(!current()||failed)return;if(attempt<2){fetchPage(offset,attempt+1);}else{fail(e);}});
    }
    function pump(){while(current()&&!failed&&active<3&&next<total){var offset=next;next+=pageSize;fetchPage(offset,0);}}
    if(recall){
      fetch('/usmle/data/'+nb.file,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw Error('Original mock practice unavailable');return r.json();}).then(function(doc){
        if(!current())return;base=nbMap(doc,nb);fetchPage(0,0);
      }).catch(fail);
    }else fetchPage(0,0);
  }
  function selectUsBank(bank) {
    if(!mounted)return;
    var from=mounted.activeBank||'Uworld';
    if(from===bank)return;
    var oldNb=!!NB[from],nb=NB[bank]||null;
    if(oldNb){if(S)try{localStorage.setItem(STORE_KEY+SUBJ,JSON.stringify(S));}catch(_){}nbClear();}
    if(nb&&!oldNb){
      clearTimeout(qxT);clearTimeout(saveT);
      if(S&&SUBJ)try{localStorage.setItem(STORE_KEY+SUBJ,JSON.stringify(S));}catch(_){}
    }
    mounted.activeBank=bank;
    ['Uworld','Mock','Recall'].forEach(function(name){
      var button=$('#usSelect'+name);
      if(button)button.setAttribute('aria-pressed',String(bank===name));
    });
    var title=$('.usTitle',mounted.sec), band=$('.usBand',mounted.sec);
    if(title)title.textContent=nb?nb.name+' · Samplex':'USMLE Question Bank';
    if(band)band.textContent=nb?nb.name:'USMLE';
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
      '<nav id="usBankSwitch" aria-label="USMLE banks"><button type="button" class="usBtn" id="usSelectUworld" aria-controls="usUworldPanel" aria-pressed="true">USMLE Question Bank</button><button type="button" class="usBtn" id="usSelectMock" aria-controls="usUworldPanel" aria-pressed="false">NBMSOM</button><button type="button" class="usBtn" id="usSelectRecall" aria-controls="usUworldPanel" aria-pressed="false">Mock Recalls</button></nav>' +
      '<section id="usMockPanel" hidden aria-hidden="true"></section>' +
      '<div id="usUworldPanel"><div class="usHead"><div class="usHL"><div class="usTitle" role="heading" aria-level="2">USMLE Question Bank</div><p id="usSub">Loading…</p>' + subjectSwitcher() + '</div><div class="usBand">' + esc(SUBJ) + '</div></div>' +
      "<nav class=\"usBtns usWorkspaceNav\" aria-label=\"USMLE study workspace\"><a class=\"usBtn\" href=\"#usCard\">Question bank</a><button type=\"button\" class=\"usBtn\" id=\"usShowAll\" hidden>Show all questions</button><a class=\"usBtn\" href=\"#usStudy\">Study next</a><button type=\"button\" class=\"usBtn\" id=\"usOpenResources\" aria-controls=\"usResourcePanel\">Resources</button></nav>" +
      '<div class="usBar"><div class="usPill" id="usScore">0 / 0 correct</div><div class="usBtns">' +
      '<button class="usBtn" id="usNewRound" title="Clear the answers in this view and start a fresh shuffled round">🆕 New round</button>' +
      '<button class="usBtn" id="usMistakes" title="Only questions whose latest attempt was wrong, here or in a lesson samplex">❌ Mistakes only</button>' +
      '<button class="usBtn" id="usUnfinished" title="Only questions in this view you have not answered in this round">⏳ Unfinished only</button>' +
      '<button class="usBtn" id="usDues" title="Questions due for spaced review">📆 Dues</button>' +
      '<button class="usBtn" id="usShuffle">🔀 Shuffle</button><button class="usBtn" id="usReset">Reset answers in view</button></div></div>' +
      '<div class="usTabs" role="tablist"><button class="usTab" role="tab" data-tab="year">📚 By discipline</button><button class="usTab" role="tab" data-tab="type">🧩 By question type</button><button class="usTab" role="tab" data-tab="exam">📝 By assessment</button><button class="usTab" role="tab" data-tab="case">🩺 Case analysis</button><button class="usTab" role="tab" data-tab="trend">📈 Exam trends</button><button class="usTab" role="tab" data-tab="stats">📊 Progress</button></div>' +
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
      D.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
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
    var band = $('.usBand', mounted.sec); if (band) band.textContent = code;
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
    if(nbActive()){try{localStorage.setItem(STORE_KEY+SUBJ,JSON.stringify(S));}catch(_){}nbClear();}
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
    if (/^usSelect(?:Uworld|Mock|Recall)$/.test(t.id)) {
      selectUsBank(t.id.slice('usSelect'.length)); return;
    }
    if (t.closest('#usMockPanel')) return;
    if(nbActive()&&loading)return;
    restoreUsmleView = false;
    var viewNotice = $('#usViewNotice'); if (viewNotice) viewNotice.hidden = true;
    if (t.classList.contains('usTab')) { S.tab = t.dataset.tab; all(); return; }
    if (t.dataset.more) { chipOpen[t.dataset.more] = !chipOpen[t.dataset.more]; renderFilters(); return; }
    if (t.dataset.gp) { gridPage = Math.max(0, (gridPage < 0 ? Math.floor(idx / GRID_PAGE) : gridPage) + (+t.dataset.gp)); renderGrid(); return; }
    if (t.dataset.rep) {
      var want = t.dataset.rep;
      S.tab = 'year'; computeView();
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
      case 'usStarBtn': var qs = view[idx]; if (qs) { if (S.star[qs.id]) delete S.star[qs.id]; else S.star[qs.id] = 1; soft(); } break;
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
        S.tab = 'year';
        S.f = { as: [], yr: [], sh: [], tp: S.f.tp.slice(), ty: [], src: [], sf: [], more: ['Missed 2+'] };
        S.qx = '';
        view.forEach(function (q) { delete S.ans[q.id]; delete S.hint[q.id]; });
        D.forEach(function (q) { if (S.h[q.id] && S.h[q.id].w >= 2) { delete S.ans[q.id]; delete S.hint[q.id]; } });
        idx = 0; all();
        $('#usCard').scrollIntoView({ block: 'start' });
        break;
      case 'usReset': closeRound(); view.forEach(function (q) { delete S.ans[q.id]; delete S.hint[q.id]; }); all(); break;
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
    if (/^[A-K]$/.test(k) && cq && cq.letters.indexOf(k) >= 0) { answer(k); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
    else if (k === 'H') hint();
    else if (k === 'S') { var q = view[idx]; if (q) { if (S.star[q.id]) delete S.star[q.id]; else S.star[q.id] = 1; soft(); } }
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
    if(new URLSearchParams(window.location.search).get('bank')==='nbmsom')selectUsBank('Mock');else if(new URLSearchParams(window.location.search).get('bank')==='mock-recalls')selectUsBank('Recall');else fillHub(SUBJ);
  }
  function start() {
    mountUsmle();
    setInterval(function () { if (!document.hidden) mountUsmle(); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
