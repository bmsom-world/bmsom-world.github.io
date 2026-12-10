/* BMSOM World — Samplex Hub.
   A full-page samplex browser at the top of every subject page.
   Reads the subject's published question pack from the site's own browser
   cache (bmsom-question-cache-v2), so it adds no server load. */
(function () {
  'use strict';
  if (window.__bmsomSamplexHub) return;
  window.__bmsomSamplexHub = true;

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
    '#sxHub{--n0:#0f161f;--n1:#17232a;--n2:#1d2b33;--n3:#22323b;--gold:#ad8a4f;--gold2:#e1c18a;--gold3:#f3dfbc;--cream:#eedfc6;--mute:#a99d88;--line:rgba(211,174,109,.28);--ok:#3f8f5e;--ok1:rgba(63,143,94,.18);--bad:#b34b4b;--bad1:rgba(179,75,75,.18);color:var(--cream);font:16px/1.55 "DM Sans",Nunito,sans-serif;margin:0 0 18px}',
    '#sxHub *{box-sizing:border-box;min-width:0}',
    '#sxHub button{font:inherit;color:inherit;cursor:pointer;width:auto;display:inline-block;margin:0;text-transform:none;letter-spacing:normal}',
    '#sxHub button:focus-visible,#sxHub input:focus-visible,#sxHub select:focus-visible{outline:2px solid var(--gold2);outline-offset:2px}',
    '.sxEntry{display:flex;align-items:center;gap:14px;width:100%;text-align:left;margin:14px 0 4px;padding:14px 16px;border:1px solid #ad8a4f;border-radius:3px;background:linear-gradient(135deg,#302617,#1d2b33);color:#f5ddb3;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.03)}',
    '.sxEntry:hover{background:linear-gradient(135deg,#3a2e1b,#22323b)}',
    '.sxEntry[hidden],#sxHub [hidden]{display:none!important}',
    '.sxEntry .sxGlyph{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;border:1px solid #ad8a4f;color:#e1c18a;font-size:18px}',
    '.sxEntry b{display:block;font:500 19px/1.2 Cinzel,serif;color:#f3dfbc;letter-spacing:.02em}',
    '.sxEntry small{display:block;color:#c9b48f;font-size:13px;margin-top:3px}',
    '.sxEntry .sxGo{margin-left:auto;color:#e1c18a;font-size:20px}',
    '#sxHub .sxHead{display:grid;grid-template-columns:minmax(0,1fr) auto;border:1px solid var(--gold);background:var(--n1);border-radius:3px;overflow:hidden}',
    '#sxHub .sxHL{padding:16px 18px}',
    '#sxHub .sxHL .sxTitle{margin:0;font:500 clamp(20px,3vw,28px)/1.15 Cinzel,serif;color:var(--gold3)}',
    '#sxHub .sxHL p{margin:5px 0 0;color:var(--mute);font-size:13px}',
    '#sxHub .sxBand{background:linear-gradient(135deg,#302617,#5a4422 70%,#ad8a4f);color:#f5ddb3;font:600 clamp(26px,5vw,40px)/1 Cinzel,serif;letter-spacing:.06em;display:grid;place-items:center;padding:0 24px;min-width:130px}',
    '#sxHub .sxBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:10px 0 0}',
    '#sxHub .sxBar .sxBtns{display:flex;flex-wrap:wrap;gap:8px}',
    '#sxHub .sxPill{background:#302617;border:1px solid var(--gold);color:#f5ddb3;border-radius:3px;padding:7px 14px;font-weight:700;font-size:14px}',
    '#sxHub .sxPill small{font-weight:500;opacity:.8;margin-left:6px}',
    '#sxHub .sxBtn{border:1px solid var(--line);background:var(--n3);color:#f0dcb8;border-radius:3px;padding:8px 13px;font-weight:700;font-size:14px;min-height:40px}',
    '#sxHub .sxBtn:hover{border-color:var(--gold)}',
    '#sxHub .sxBtn.s-on{background:#302617;border-color:var(--gold);color:#f5ddb3}',
    '#sxHub .sxTabs{display:flex;gap:8px;margin:14px 0 10px;flex-wrap:wrap}',
    '#sxHub .sxTab{display:block;flex:1 1 140px;border:1px solid var(--line);background:var(--n1);border-radius:3px;padding:10px 12px;font:600 15px Cinzel,serif;color:var(--gold2);min-height:46px}',
    '#sxHub .sxTab[aria-selected=true]{background:#302617;border-color:var(--gold);color:#f5ddb3}',
    '#sxHub .sxFilters{background:var(--n1);border:1px solid var(--line);border-radius:3px;padding:8px 12px}',
    '#sxHub .sxRow{display:flex;gap:10px;align-items:flex-start;padding:6px 0}',
    '#sxHub .sxRow+.sxRow{border-top:1px dashed var(--line)}',
    '#sxHub .sxLab{flex:none;width:62px;font:600 11.5px Cinzel,serif;color:var(--gold2);padding-top:7px;letter-spacing:.04em}',
    '#sxHub .sxChips{display:flex;flex-wrap:wrap;gap:6px;flex:1}',
    '#sxHub .sxChip{line-height:1.3;border:1px solid var(--line);border-radius:3px;padding:5px 10px;font-size:13px;font-weight:600;background:var(--n2);color:var(--cream);min-height:32px}',
    '#sxHub .sxChip b{font-weight:700;margin-left:6px;color:var(--gold2);opacity:.85}',
    '#sxHub .sxChip.s-on{background:#302617;border-color:var(--gold);color:#f5ddb3}',
    '#sxHub .sxChip.s-zero{opacity:.45}',
    '#sxHub .sxSearch{display:flex;gap:8px;flex:1;flex-wrap:wrap}',
    '#sxHub .sxSearch input,#sxHub .sxSearch select,#sxHub .sxIdIn{flex:1 1 220px;background:var(--n0);border:1px solid var(--line);color:var(--cream);border-radius:3px;padding:8px 10px;font:600 14px Nunito,sans-serif;min-height:38px}',
    '#sxHub .sxSearch select{flex:1 1 260px}',
    '@media(max-width:640px){#sxHub .sxHead{grid-template-columns:1fr}#sxHub .sxBand{order:-1;padding:10px;min-width:0}#sxHub .sxChips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}#sxHub .sxChip{flex:none;white-space:nowrap}#sxHub .sxLab{width:50px}}',
    '#sxHub .sxCard{background:var(--n1);border:1px solid var(--gold);border-radius:3px;margin:14px 0;padding:18px clamp(14px,3vw,26px) 20px}',
    '#sxHub .sxTags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;align-items:center}',
    '#sxHub .sxTag{font-size:12px;font-weight:700;border-radius:3px;padding:3px 8px;border:1px solid var(--line);background:var(--n2);color:var(--cream)}',
    '#sxHub .sxTag.s-yr{background:#302617;border-color:var(--gold);color:#f5ddb3}',
    '#sxHub .sxTag.s-ty{color:#9cc8f5;border-color:rgba(156,200,245,.35)}',
    '#sxHub .sxTag.s-hy{color:#f5c542;border-color:rgba(245,197,66,.45)}',
    '#sxHub .sxStar{margin-left:auto;border:1px solid var(--line);background:var(--n2);border-radius:3px;padding:4px 10px;font-size:13px;font-weight:700;color:var(--gold2)}',
    '#sxHub .sxStar.s-on{background:#302617;border-color:var(--gold);color:#f5c542}',
    '#sxHub .sxQ{font-size:clamp(16px,2.2vw,18px);font-weight:600;line-height:1.55;margin:0 0 14px;color:#f4ead8}',
    '#sxHub .sxQ .sxN{font:600 1em Cinzel,serif;color:var(--gold2);margin-right:8px}',
    '#sxHub .sxFig{margin:6px 0 14px}#sxHub .sxFig img,#sxHub .sxCut img{max-width:100%;border-radius:3px;border:1px solid var(--line);background:#fff;display:block}',
    '#sxHub .sxOpts{display:grid;gap:9px}',
    '#sxHub .sxOpt{display:flex !important;gap:12px;align-items:center;text-align:left;border:1px solid var(--line);background:var(--n2);border-radius:3px;padding:10px 12px;min-height:50px;width:100%}',
    '#sxHub .sxOpt:hover:not(:disabled){border-color:var(--gold);background:var(--n3)}',
    '#sxHub .sxOpt .s-L{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font:600 14px Cinzel,serif;border:1px solid var(--gold);color:var(--gold2)}',
    '#sxHub .sxOpt:disabled{cursor:default}',
    '#sxHub .sxOpt.s-ok{border-color:var(--ok);background:var(--ok1)}#sxHub .sxOpt.s-ok .s-L{background:var(--ok);border-color:var(--ok);color:#fff}',
    '#sxHub .sxOpt.s-bad{border-color:var(--bad);background:var(--bad1)}#sxHub .sxOpt.s-bad .s-L{background:var(--bad);border-color:var(--bad);color:#fff}',
    '#sxHub .sxOpt.s-dim{opacity:.6}#sxHub .sxOpt.s-out{opacity:.45;text-decoration:line-through}',
    '#sxHub .sxIdRow{display:flex;gap:8px;flex-wrap:wrap}',
    '#sxHub .sxHints{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}',
    '#sxHub .sxHint{flex:1 1 100%;background:var(--n2);border-left:3px solid var(--gold);border-radius:3px;padding:8px 12px;font-size:14px}',
    '#sxHub .sxHint b{color:var(--gold2)}',
    '#sxHub .sxFb{margin-top:14px;border-radius:3px;padding:14px 16px;border:1px solid}',
    '#sxHub .sxFb.s-ok{background:var(--ok1);border-color:var(--ok)}#sxHub .sxFb.s-bad{background:var(--bad1);border-color:var(--bad)}',
    '#sxHub .sxVd{font-weight:800;margin-bottom:6px}#sxHub .sxFb.s-ok .sxVd{color:#8be0ac}#sxHub .sxFb.s-bad .sxVd{color:#ffadb3}',
    '#sxHub .sxAns{font-weight:700;margin-bottom:10px}',
    '#sxHub .sxRats{display:grid;gap:8px}',
    '#sxHub .sxRat{background:var(--n1);border:1px solid var(--line);border-radius:3px;padding:9px 12px;font-size:14.5px}',
    '#sxHub .sxRat.s-key{border-color:var(--ok)}#sxHub .sxRat.s-pick{border-color:var(--bad)}',
    '#sxHub .sxRat .s-h{font-weight:800;color:var(--gold2);margin-right:6px}#sxHub .sxRat.s-key .s-h{color:#8be0ac}',
    '#sxHub .sxCut{margin-top:8px}',
    '#sxHub .sxXp{margin-top:10px;font-size:14.5px;background:var(--n1);border:1px solid var(--line);border-radius:3px;padding:10px 12px}',
    '#sxHub .sxXp summary{cursor:pointer;font-weight:700;color:var(--gold2)}',
    '#sxHub .sxSrc{margin-top:10px;padding-top:8px;border-top:1px dashed var(--line);font-size:12.5px;color:var(--mute);font-style:italic}',
    '#sxHub .sxNav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px}',
    '#sxHub .sxNb{border:1px solid var(--gold);background:#302617;color:#f5ddb3;border-radius:3px;padding:10px 18px;font-weight:700;min-height:44px}',
    '#sxHub .sxNb:disabled{opacity:.35;cursor:default}',
    '#sxHub .sxCtr{font-weight:700;color:var(--mute);font-size:14px}',
    '#sxHub .sxEmpty{text-align:center;color:var(--mute);padding:30px 0}',
    '#sxHub .sxGridBox{background:var(--n1);border:1px solid var(--line);border-radius:3px;padding:12px}',
    '#sxHub .sxGh{display:flex;justify-content:space-between;font-size:13px;color:var(--mute);font-weight:600;margin-bottom:8px}',
    '#sxHub .sxGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:5px;max-height:260px;overflow-y:auto;overflow-x:hidden;padding:2px;background:transparent;scrollbar-color:var(--gold) var(--n1);scrollbar-width:thin}',
    '#sxHub .sxSq{width:100%;padding:0;line-height:32px;text-align:center;border:1px solid var(--line);background:var(--n2);border-radius:3px;height:34px;font-size:12px;font-weight:700;color:var(--mute)}',
    '#sxHub .sxSq.s-ok{background:var(--ok);border-color:var(--ok);color:#fff}#sxHub .sxSq.s-bad{background:var(--bad);border-color:var(--bad);color:#fff}',
    '#sxHub .sxSq.s-st{box-shadow:inset 0 -3px 0 #f5c542}',
    '#sxHub .sxSq.s-cur{outline:2px solid var(--gold2);outline-offset:1px;color:var(--cream)}',
    '#sxHub .sxLegend{margin:14px 0 4px;background:var(--n1);border:1px solid var(--line);border-radius:3px;padding:12px 14px;font-size:13px;color:var(--mute);display:grid;gap:6px}',
    '#sxHub .sxLegend kbd{font:600 12px "DM Sans",sans-serif;border:1px solid var(--line);border-bottom-width:2px;border-radius:3px;padding:1px 6px;color:var(--cream);background:var(--n2)}',
    '#sxHub strong{color:#fff;font-weight:800}#sxHub u{text-underline-offset:3px}',
    '#sxHub .k-red{color:#ff9b9b}#sxHub .k-green{color:#8be0ac}#sxHub .k-blue{color:#9cc8f5}#sxHub .k-purple{color:#cfa8ff}#sxHub .k-orange{color:#ffb878}#sxHub .k-gold{color:#f5c542}',
    '#sxHub .sxLoad{background:var(--n1);border:1px solid var(--line);border-radius:3px;padding:26px;text-align:center;color:var(--mute);margin-top:14px}',
    '@media (prefers-reduced-motion:reduce){#sxHub *{transition:none!important;animation:none!important}}'
  ].join('\n');
  var style = document.createElement('style');
  style.id = 'sxHubStyle';
  style.textContent = css;
  document.head.appendChild(style);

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
  var SRC = { SAMPLEX: 'Original samplex', MODIFIED_SAMPLEX: 'Modified samplex', SBR: 'SBR', TRANS_GENERATED: 'Trans-generated' };
  var CASE_RE = /\b(case|pertains? to|refer to the following|for (items|nos?\.?|numbers|questions)\s*\d|questions?\s*\d+\s*(-|–|to)\s*\d+|nos?\.\s*\d+\s*(-|–|to)\s*\d+)/i;
  function yearOf(q) {
    var y = String(q.batchYear || '').trim();
    if (y && y.length <= 12) return y;
    var m = String(q.samplexBatch || q.sourceYearBatch || '').match(/\b(19|20)\d{2}\b/);
    return m ? m[0] : 'Year unknown';
  }
  function yearRank(y) { var m = String(y).match(/\d{4}/); return m ? +m[0] - (/\d{4}\D+\d{4}|≤/.test(y) ? 0.5 : 0) : -1; }
  function shiftOf(q) { var s = String(q.shifting || ''); return s === '1' ? '1st shifting' : s === '2' ? '2nd shifting' : 'Other'; }

  function prep(raw, i) {
    var q = raw;
    var letters = ['A', 'B', 'C', 'D', 'E'].filter(function (l) { return q.choices && String(q.choices[l] || '').trim(); });
    var ty = typeOf(q);
    var open = !letters.length;
    var key = String(q.correctAnswer || '').trim();
    if (!open && !/^[A-E]$/.test(key.toUpperCase())) {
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
      yr: yearOf(q), sh: shiftOf(q), tp: String(q.lessonLabel || q.topic || q.lectureLabel || 'Unsorted').trim(),
      src: SRC[String(q.questionBankCategory || '').toUpperCase()] || 'Other',
      ex: String(q.assessmentLabel || q.examPeriod || q.examType || '').trim(),
      as: '',
      hy: !!q.highYield, isCase: CASE_RE.test(String(q.stem || '')),
      fig: figure.filter(function (v, k, a) { return a.indexOf(v) === k; }).slice(0, 2), cut: choiceCut,
      search: (plain(q.stem) + ' ' + letters.map(function (l) { return plain(q.choices[l]); }).join(' ')).toLowerCase()
    };
  }

  /* ---------- data: the site's per-browser question cache ---------- */
  function openDb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB_NAME);
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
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
  function loadSubject(subj, onProgress) {
    return openDb().then(function (db) {
      try { if (typeof window.bmsomQCacheSync_ === 'function') window.bmsomQCacheSync_(subj); } catch (e) {}
      var last = -1, same = 0, t0 = Date.now();
      return new Promise(function (resolve) {
        (function poll() {
          countFor(db, subj).then(function (n) {
            onProgress(n);
            same = n === last ? same + 1 : 0;
            last = n;
            var waited = Date.now() - t0;
            if ((n > 0 && same >= 2 && waited > 2500) || waited > 90000) {
              readAll(db, subj).then(resolve);
            } else setTimeout(poll, 1200);
          });
        })();
      });
    });
  }

  /* ---------- state ---------- */
  var SUBJ = '', D = [], view = [], idx = 0, S = null, mounted = null, loading = false;
  var TPO = [], YRO = [], EXO = [];
  function blankState() {
    return { tab: 'year', f: { as: [], yr: [], sh: [], tp: [], ty: [], src: [], more: [] }, qx: '', ans: {}, hint: {}, star: {}, pos: {}, shuffle: 0 };
  }
  function loadState() {
    S = blankState();
    try {
      var s = JSON.parse(localStorage.getItem(STORE_KEY + SUBJ) || 'null');
      if (s) { S = Object.assign(S, s); S.f = Object.assign(blankState().f, s.f || {}); }
    } catch (e) {}
  }
  var saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { try { localStorage.setItem(STORE_KEY + SUBJ, JSON.stringify(S)); } catch (e) {} }, 250);
  }

  function pass(q, skip) {
    var f = S.f;
    if (S.tab === 'case' && !q.isCase) return false;
    if (skip !== 'as' && f.as.length && f.as.indexOf(q.as) < 0) return false;
    if (skip !== 'yr' && f.yr.length && f.yr.indexOf(q.yr) < 0) return false;
    if (skip !== 'sh' && f.sh.length && f.sh.indexOf(q.sh) < 0) return false;
    if (skip !== 'tp' && f.tp.length && f.tp.indexOf(q.tp) < 0) return false;
    if (skip !== 'ty' && f.ty.length && f.ty.indexOf(q.ty) < 0) return false;
    if (skip !== 'src' && f.src.length && f.src.indexOf(q.src) < 0) return false;
    if (skip !== 'more' && f.more.length) {
      var a = S.ans[q.id];
      for (var i = 0; i < f.more.length; i++) {
        var m = f.more[i];
        if (m === 'High-yield ★' && !q.hy) return false;
        if (m === 'Starred' && !S.star[q.id]) return false;
        if (m === 'Unanswered' && a) return false;
        if (m === 'Wrong' && !(a && !a.ok)) return false;
      }
    }
    if (S.qx && q.search.indexOf(S.qx.toLowerCase()) < 0) return false;
    return true;
  }
  function seeded(n) { var x = Math.sin(n) * 10000; return x - Math.floor(x); }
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
  function posKey() { return S.tab + JSON.stringify(S.f) + '|' + S.qx + '|' + S.shuffle; }

  /* ---------- rendering ---------- */
  function chipRow(lab, key, order) {
    var counts = {};
    D.forEach(function (q) { if (pass(q, key)) counts[q[key]] = (counts[q[key]] || 0) + 1; });
    var total = 0; Object.keys(counts).forEach(function (k) { total += counts[k]; });
    var sel = S.f[key];
    return '<div class="sxRow"><span class="sxLab">' + lab + '</span><div class="sxChips">' +
      '<button class="sxChip ' + (sel.length ? '' : 's-on') + '" data-k="' + key + '" data-v="">All<b>' + total + '</b></button>' +
      order.map(function (v) {
        var n = counts[v] || 0, on = sel.indexOf(v) >= 0;
        if (!n && !on) return '';
        return '<button class="sxChip ' + (on ? 's-on' : '') + '" data-k="' + key + '" data-v="' + esc(v) + '">' + esc(v) + '<b>' + n + '</b></button>';
      }).join('') + '</div></div>';
  }
  function moreRow() {
    var opts = ['High-yield ★', 'Starred', 'Unanswered', 'Wrong'];
    var counts = { 'High-yield ★': 0, Starred: 0, Unanswered: 0, Wrong: 0 };
    D.forEach(function (q) {
      if (!pass(q, 'more')) return;
      var a = S.ans[q.id];
      if (q.hy) counts['High-yield ★']++;
      if (S.star[q.id]) counts.Starred++;
      if (!a) counts.Unanswered++;
      if (a && !a.ok) counts.Wrong++;
    });
    return '<div class="sxRow"><span class="sxLab">Focus</span><div class="sxChips">' + opts.map(function (v) {
      var on = S.f.more.indexOf(v) >= 0;
      return '<button class="sxChip ' + (on ? 's-on' : '') + ' ' + (!counts[v] && !on ? 's-zero' : '') + '" data-k="more" data-v="' + esc(v) + '">' + esc(v) + '<b>' + counts[v] + '</b></button>';
    }).join('') + '</div></div>';
  }
  function searchRow() {
    var exCounts = {};
    D.forEach(function (q) { if (pass(q, 'as')) exCounts[q.as] = (exCounts[q.as] || 0) + 1; });
    var one = S.f.as.length === 1 ? S.f.as[0] : '';
    return '<div class="sxRow"><span class="sxLab">Find</span><div class="sxSearch">' +
      '<input type="search" id="sxQx" placeholder="Search question or choice text" value="' + esc(S.qx) + '">' +
      (S.tab === 'exam' ? '' : '<select id="sxEx" aria-label="Assessment"><option value="">All assessments</option>' +
      EXO.filter(function (e) { return exCounts[e] || e === one; }).map(function (e) { return '<option value="' + esc(e) + '"' + (one === e ? ' selected' : '') + '>' + esc(e) + ' (' + (exCounts[e] || 0) + ')</option>'; }).join('') +
      '</select>') + '</div></div>';
  }
  function renderFilters() {
    var rows = {
      as: chipRow('Exam', 'as', EXO), yr: chipRow('Year', 'yr', YRO), sh: chipRow('Shift', 'sh', ['1st shifting', '2nd shifting', 'Other']),
      tp: chipRow('Lesson', 'tp', TPO), ty: chipRow('Type', 'ty', TYPE_ORDER),
      src: chipRow('Source', 'src', ['Original samplex', 'Modified samplex', 'SBR', 'Trans-generated', 'Other'])
    };
    var order = S.tab === 'type' ? ['ty', 'yr', 'sh', 'tp', 'src'] : S.tab === 'case' ? ['yr', 'sh', 'tp', 'src'] : S.tab === 'exam' ? ['yr', 'as', 'sh', 'ty', 'src'] : ['yr', 'sh', 'tp', 'ty', 'src'];
    var focused = document.activeElement && document.activeElement.id;
    $('#sxFilters').innerHTML = order.map(function (k) { return rows[k]; }).join('') + moreRow() + searchRow();
    Array.prototype.forEach.call(document.querySelectorAll('#sxHub .sxTab'), function (t) { t.setAttribute('aria-selected', String(t.dataset.tab === S.tab)); });
    if (focused === 'sxQx') { var i = $('#sxQx'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  function scoreView() {
    var c = 0, a = 0;
    view.forEach(function (q) { var x = S.ans[q.id]; if (x) { a++; if (x.ok) c++; } });
    $('#sxScore').innerHTML = c + ' / ' + a + ' correct<small>' + a + ' of ' + view.length + ' answered</small>';
    $('#sxGstat').textContent = a + ' answered · ' + (a ? Math.round(100 * c / a) : 0) + '%';
    $('#sxShuffle').classList.toggle('s-on', !!S.shuffle);
  }
  function renderGrid() {
    var g = $('#sxGrid');
    g.innerHTML = view.map(function (q, i) {
      var x = S.ans[q.id];
      return '<button class="sxSq ' + (x ? (x.ok ? 's-ok' : 's-bad') : '') + (S.star[q.id] ? ' s-st' : '') + (i === idx ? ' s-cur' : '') + '" data-i="' + i + '" title="' + esc(q.yr + ' · ' + q.tp) + '">' + (i + 1) + '</button>';
    }).join('');
    var c = $('.sxSq.s-cur', g);
    if (c) { var t = c.offsetTop - g.offsetTop; if (t < g.scrollTop || t > g.scrollTop + g.clientHeight - 40) g.scrollTop = t - 80; }
  }
  function img(id, alt) {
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
  function renderCard() {
    var el = $('#sxCard');
    if (!view.length) { el.innerHTML = '<div class="sxEmpty">No questions match these filters. Tap “All” in a row to widen them.</div>'; return; }
    var q = view[idx], r = q.raw, x = S.ans[q.id], h = S.hint[q.id] || 0;
    S.pos[posKey()] = q.id;
    var out = q.open ? '' : eliminated(q);
    var html = '<div class="sxTags"><span class="sxTag s-yr">' + esc(q.yr) + '</span><span class="sxTag s-ty">' + esc(q.ty) + '</span><span class="sxTag">' + esc(q.tp) + '</span>' +
      (q.ex ? '<span class="sxTag">' + esc(q.as) + '</span>' : '') + (q.hy ? '<span class="sxTag s-hy">★ High-yield</span>' : '') +
      '<button class="sxStar ' + (S.star[q.id] ? 's-on' : '') + '" id="sxStarBtn" aria-pressed="' + !!S.star[q.id] + '">' + (S.star[q.id] ? '★ Starred' : '☆ Star') + '</button></div>' +
      '<div class="sxQ"><span class="sxN">' + (idx + 1) + '.</span>' + rich(r.stem) + '</div>' +
      (q.fig.length ? '<div class="sxFig">' + q.fig.map(function (f) { return img(f, 'Question figure'); }).join('') + '</div>' : '');
    if (q.open) {
      if (!x) html += '<div class="sxIdRow"><input class="sxIdIn" id="sxIdIn" placeholder="Type your answer" autocomplete="off"><button class="sxNb" id="sxIdGo">Check</button><button class="sxBtn" id="sxIdShow">Show answer</button></div>';
    } else {
      html += '<div class="sxOpts">' + q.letters.map(function (l) {
        var cl = '';
        if (x) cl = l === q.key ? 's-ok' : (l === x.p ? 's-bad' : 's-dim');
        else if (h >= 2 && l === out) cl = 's-out';
        return '<button class="sxOpt ' + cl + '" data-l="' + l + '" ' + (x ? 'disabled' : '') + '><span class="s-L">' + l + '</span><span>' + rich(r.choices[l]) + '</span></button>';
      }).join('') + '</div>';
    }
    html += '<div class="sxHints">';
    if (!x && h < 2) html += '<button class="sxBtn" id="sxHintBtn">💡 Hint ' + (h + 1) + '</button>';
    if (h >= 1) {
      var where = [r.lessonLabel || r.lectureLabel || r.topic, r.lecturer ? 'Lecturer: ' + r.lecturer : ''].filter(Boolean).join(' · ');
      html += '<div class="sxHint"><b>Hint 1 · Where to look:</b> ' + esc(where || 'This lesson’s trans') + '</div>';
    }
    if (h >= 2) {
      if (q.open) {
        var a0 = accepted(q)[0] || '';
        html += '<div class="sxHint"><b>Hint 2 · Clue:</b> starts with “' + esc(a0.slice(0, Math.max(1, Math.ceil(a0.length / 4)))) + '…” (' + a0.split(/\s+/).length + ' word' + (a0.split(/\s+/).length > 1 ? 's' : '') + ')</div>';
      } else if (out) {
        html += '<div class="sxHint"><b>Hint 2 · Eliminate ' + out + ':</b> ' + rich(plain(r.choiceRationales && r.choiceRationales[out]) ? r.choiceRationales[out] : 'this choice does not fit the stem.') + '</div>';
      } else html += '<div class="sxHint"><b>Hint 2 · Clue:</b> reread the stem’s underlined words.</div>';
    }
    html += '</div>';
    if (x) {
      html += '<div class="sxFb ' + (x.ok ? 's-ok' : 's-bad') + '"><div class="sxVd">' + (x.ok ? '✔ Correct!' : (q.open ? '✘ Not quite.' : '✘ Not quite. You picked ' + esc(x.p) + '.')) + '</div>';
      if (q.open) {
        html += '<div class="sxAns">Answer: ' + rich(r.correctAnswer || r.correctAnswerText) + '</div>' +
          (x.p ? '<div class="sxRat"><span class="s-h">You wrote:</span>' + esc(x.p) + '</div>' : '') +
          (!x.ok ? '<div style="margin-top:8px"><button class="sxBtn" id="sxCountOk">I was right — count it</button></div>' : '');
        if (plain(r.rationale)) html += '<div class="sxXp">' + rich(r.rationale) + '</div>';
      } else {
        html += '<div class="sxAns">Answer: ' + esc(q.key) + '. ' + rich(r.choices[q.key] || r.correctAnswerText || '') + '</div><div class="sxRats">' +
          q.letters.map(function (l) {
            var rt = r.choiceRationales && r.choiceRationales[l];
            return '<div class="sxRat ' + (l === q.key ? 's-key' : (l === x.p ? 's-pick' : '')) + '"><span class="s-h">' + l + '.</span>' + rich(rt || '') +
              (q.cut[l] ? '<div class="sxCut">' + img(q.cut[l], 'Cutout for choice ' + l) + '</div>' : '') + '</div>';
          }).join('') + '</div>';
        if (plain(r.rationale) && plain(r.rationale).length > 40) html += '<details class="sxXp"><summary>Full rationale</summary>' + rich(r.rationale) + '</details>';
      }
      var pv = String(r.provenanceDisplay || ''), stt = String(r.sourceTitle || '');
      var src = [/[a-z]/.test(pv) ? pv : (/[a-z]/.test(stt) ? stt : (q.ex || '')), r.sourcePage ? 'p. ' + r.sourcePage : ''].filter(Boolean).join(' · ');
      if (src) html += '<div class="sxSrc">📖 ' + esc(src) + '</div>';
      html += '</div>';
    }
    html += '<div class="sxNav"><button class="sxNb" id="sxPrev" ' + (idx ? '' : 'disabled') + '>← Prev</button><span class="sxCtr">' + (idx + 1) + ' of ' + view.length + '</span><button class="sxNb" id="sxNext" ' + (idx < view.length - 1 ? '' : 'disabled') + '>Next →</button></div>';
    el.innerHTML = html;
    var inp = $('#sxIdIn'); if (inp && document.activeElement && document.activeElement.closest && document.activeElement.closest('#sxHub')) inp.focus({ preventScroll: true });
  }
  function all() { computeView(); renderFilters(); renderCard(); renderGrid(); scoreView(); save(); }
  function soft() { renderCard(); renderGrid(); scoreView(); save(); }
  function answer(l) {
    var q = view[idx]; if (!q || S.ans[q.id] || q.open || q.letters.indexOf(l) < 0) return;
    S.ans[q.id] = { p: l, ok: l === q.key }; soft();
  }
  function answerTyped(show) {
    var q = view[idx]; if (!q || S.ans[q.id] || !q.open) return;
    var v = show ? '' : (($('#sxIdIn') || {}).value || '').trim();
    if (!show && !v) return;
    S.ans[q.id] = { p: v, ok: !show && checkTyped(q, v) }; soft();
  }
  function go(d) { var n = idx + d; if (n < 0 || n >= view.length) return; idx = n; soft(); $('#sxCard').scrollIntoView({ block: 'nearest' }); }
  function hint() { var q = view[idx]; if (!q || S.ans[q.id]) return; S.hint[q.id] = Math.min(2, (S.hint[q.id] || 0) + 1); soft(); }

  /* ---------- page shell ---------- */
  function subjectName() { var t = $('#topicListTitle'); return t ? t.textContent.trim() : SUBJ; }
  function shell() {
    var sec = document.createElement('section');
    sec.id = 'sxHub';
    sec.innerHTML =
      '<div class="sxHead"><div class="sxHL"><div class="sxTitle" role="heading" aria-level="2">Samplex Hub · ' + esc(subjectName()) + '</div><p id="sxSub">Loading…</p></div><div class="sxBand">' + esc(SUBJ) + '</div></div>' +
      '<div class="sxBar"><div class="sxPill" id="sxScore">0 / 0 correct</div><div class="sxBtns">' +
      '<button class="sxBtn" id="sxShuffle">🔀 Shuffle</button><button class="sxBtn" id="sxReset">Reset answers in view</button><button class="sxBtn" id="sxBack">← Lessons</button></div></div>' +
      '<div class="sxTabs" role="tablist"><button class="sxTab" role="tab" data-tab="year">📅 By exam year</button><button class="sxTab" role="tab" data-tab="type">🧩 By question type</button><button class="sxTab" role="tab" data-tab="exam">📝 By assessment</button><button class="sxTab" role="tab" data-tab="case">🩺 Case analysis</button></div>' +
      '<div class="sxFilters" id="sxFilters"><div class="sxLoad" id="sxLoad" style="margin:0">Loading questions…</div></div>' +
      '<section class="sxCard" id="sxCard" aria-live="polite"></section>' +
      '<section class="sxGridBox"><div class="sxGh"><span>Jump to a question</span><span id="sxGstat"></span></div><div class="sxGrid" id="sxGrid"></div></section>' +
      '<section class="sxLegend"><div><b style="color:var(--cream)">Shortcuts:</b> <kbd>A</kbd>–<kbd>E</kbd> answer · <kbd>←</kbd> <kbd>→</kbd> previous / next · <kbd>H</kbd> hint · <kbd>S</kbd> star · True/False: <kbd>A</kbd> = True, <kbd>B</kbd> = False</div>' +
      '<div>Your answers and stars are saved in this browser, so reloading keeps your progress.</div></section>';
    return sec;
  }
  function siblingsOf(panel) { return Array.prototype.filter.call(panel.children, function (c) { return c.id !== 'sxHub' && !c.classList.contains('studyPanelHeader') && !c.classList.contains('sxEntry'); }); }
  function openHub() {
    var panel = $('#topicListStep'); if (!panel) return;
    SUBJ = String(window.currentTopicSubject || '').trim(); if (!SUBJ) return;
    closeHub(true);
    loadState();
    var sec = shell();
    var head = $('.studyPanelHeader', panel);
    if (head) head.after(sec); else panel.insertBefore(sec, panel.firstChild);
    siblingsOf(panel).forEach(function (c) { c.dataset.sxHidden = c.style.display || '-'; c.style.display = 'none'; });
    var entry = $('.sxEntry', panel); if (entry) entry.hidden = true;
    mounted = { subj: SUBJ, sec: sec };
    sec.scrollIntoView({ block: 'start' });
    loading = true;
    loadSubject(SUBJ, function (n) {
      var l = $('#sxLoad'); if (l) l.textContent = n ? 'Loading questions… ' + n : 'Loading questions…';
    }).then(function (rows) {
      loading = false;
      if (!mounted || mounted.subj !== SUBJ) return;
      D = rows.map(prep);
      D.sort(function (a, b) { return yearRank(b.yr) - yearRank(a.yr) || (a.ex < b.ex ? -1 : a.ex > b.ex ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
      D.forEach(function (q, i) { q.o = i; q.as = (q.ex || 'Unlabeled assessment') + (yearRank(q.yr) > 0 ? ' — ' + q.yr : ''); });
      var tc = {}, yc = {}, ec = {}, ey = {};
      D.forEach(function (q) { tc[q.tp] = (tc[q.tp] || 0) + 1; yc[q.yr] = 1; ec[q.as] = (ec[q.as] || 0) + 1; ey[q.as] = yearRank(q.yr); });
      TPO = Object.keys(tc).sort(function (a, b) { var na = parseInt(a, 10), nb = parseInt(b, 10); return (isNaN(na) ? 999 : na) - (isNaN(nb) ? 999 : nb) || tc[b] - tc[a] || (a < b ? -1 : 1); });
      YRO = Object.keys(yc).sort(function (a, b) { return yearRank(b) - yearRank(a) || (a < b ? -1 : 1); });
      EXO = Object.keys(ec).sort(function (a, b) { return ey[b] - ey[a] || (a < b ? -1 : a > b ? 1 : 0); });
      var yrs = YRO.filter(function (y) { return yearRank(y) > 0; });
      $('#sxSub').textContent = D.length ? (D.length.toLocaleString() + ' questions · ' + TPO.length + ' lessons · ' + EXO.length + ' assessments' + (yrs.length ? ' · Batches ' + Math.ceil(yearRank(yrs[yrs.length - 1])) + '–' + Math.ceil(yearRank(yrs[0])) : '')) : 'No questions yet for this subject.';
      if (!D.length) { $('#sxFilters').innerHTML = '<div class="sxEmpty">This subject has no published samplex questions yet.</div>'; return; }
      all();
    }).catch(function () {
      loading = false;
      var f = $('#sxFilters'); if (f) f.innerHTML = '<div class="sxEmpty">Could not load the questions. Please reload the page.</div>';
    });
  }
  function closeHub(silent) {
    if (!mounted) return;
    var panel = $('#topicListStep');
    if (mounted.sec && mounted.sec.parentNode) mounted.sec.remove();
    if (panel) Array.prototype.forEach.call(panel.children, function (c) {
      if (c.dataset && c.dataset.sxHidden != null) { c.style.display = c.dataset.sxHidden === '-' ? '' : c.dataset.sxHidden; delete c.dataset.sxHidden; }
    });
    var entry = panel && $('.sxEntry', panel); if (entry) entry.hidden = false;
    mounted = null; D = []; view = [];
    if (!silent && panel) panel.scrollIntoView({ block: 'start' });
  }

  /* ---------- entry card on every subject page ---------- */
  function syncEntry() {
    var panel = $('#topicListStep');
    if (!panel) return;
    var subj = String(window.currentTopicSubject || '').trim();
    if (mounted && mounted.subj !== subj) closeHub(true);
    var entry = $('.sxEntry', panel);
    if (!subj) { if (entry) entry.remove(); return; }
    if (!entry) {
      entry = document.createElement('button');
      entry.type = 'button';
      entry.className = 'sxEntry';
      entry.innerHTML = '<span class="sxGlyph" aria-hidden="true">✦</span><span><b>Samplex Hub</b><small></small></span><span class="sxGo" aria-hidden="true">›</span>';
      entry.addEventListener('click', openHub);
      var head = $('.studyPanelHeader', panel);
      if (head) head.after(entry); else panel.insertBefore(entry, panel.firstChild);
    }
    var label = 'Every past exam question · by year, type and case · hints, per-choice ratios and progress';
    var sm = $('small', entry); if (sm.textContent !== label) sm.textContent = label;
    if (entry.dataset.subj !== subj) entry.dataset.subj = subj;
    var want = !!mounted;
    if (entry.hidden !== want) entry.hidden = want;
  }

  document.addEventListener('click', function (e) {
    if (!mounted) return;
    var t = e.target.closest && e.target.closest('#sxHub button');
    if (!t) return;
    if (t.classList.contains('sxTab')) { S.tab = t.dataset.tab; all(); return; }
    if (t.classList.contains('sxChip')) {
      var k = t.dataset.k, v = t.dataset.v;
      if (!v) S.f[k] = []; else { var a = S.f[k], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); }
      all(); return;
    }
    if (t.classList.contains('sxOpt')) { answer(t.dataset.l); return; }
    if (t.classList.contains('sxSq')) { idx = +t.dataset.i; soft(); $('#sxCard').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    switch (t.id) {
      case 'sxPrev': go(-1); break;
      case 'sxNext': go(1); break;
      case 'sxHintBtn': hint(); break;
      case 'sxIdGo': answerTyped(false); break;
      case 'sxIdShow': answerTyped(true); break;
      case 'sxCountOk': var q = view[idx]; if (q && S.ans[q.id]) { S.ans[q.id].ok = true; soft(); } break;
      case 'sxStarBtn': var qs = view[idx]; if (qs) { if (S.star[qs.id]) delete S.star[qs.id]; else S.star[qs.id] = 1; soft(); } break;
      case 'sxShuffle': S.shuffle = S.shuffle ? 0 : (Date.now() % 100000) + 1; all(); break;
      case 'sxReset': view.forEach(function (q) { delete S.ans[q.id]; delete S.hint[q.id]; }); all(); break;
      case 'sxBack': closeHub(false); break;
    }
  });
  var qxT = 0;
  document.addEventListener('input', function (e) {
    if (!mounted || !e.target) return;
    if (e.target.id === 'sxQx') { clearTimeout(qxT); var v = e.target.value; qxT = setTimeout(function () { S.qx = v.trim(); all(); }, 250); }
  });
  document.addEventListener('change', function (e) {
    if (!mounted || !e.target) return;
    if (e.target.id === 'sxEx') { S.f.as = e.target.value ? [e.target.value] : []; all(); }
  });
  document.addEventListener('keydown', function (e) {
    if (!mounted || !view.length || e.metaKey || e.ctrlKey || e.altKey) return;
    var tg = e.target && e.target.tagName;
    if (e.target && e.target.id === 'sxIdIn' && e.key === 'Enter') { answerTyped(false); e.preventDefault(); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(tg) || (e.target && e.target.isContentEditable)) return;
    if (!mounted.sec.offsetParent) return;
    var k = e.key.toUpperCase();
    if (/^[A-E]$/.test(k)) { answer(k); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
    else if (k === 'H') hint();
    else if (k === 'S') { var q = view[idx]; if (q) { if (S.star[q.id]) delete S.star[q.id]; else S.star[q.id] = 1; soft(); } }
  });

  function start() {
    var panel = $('#topicListStep');
    if (!panel) { setTimeout(start, 500); return; }
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; syncEntry(); });
    });
    obs.observe(panel, { childList: true, subtree: false, characterData: false });
    var title = $('#topicListTitle');
    if (title) obs.observe(title, { childList: true, characterData: true, subtree: true });
    syncEntry();
    setInterval(syncEntry, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
