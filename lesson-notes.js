/* BMSOM World \u2014 Lecture notes (full trans) for lesson pages.
   - Lesson page: tabs (Lecture notes \u00b7 Practice \u00b7 Video & more); the notes render inline.
   - Full page view at #notes/<slug>/<unit> (used by Samplex Hub ratio links; Back returns to the quiz).
   - Samplex Hub: each ratio / explanation gets a link to the part of the notes that covers it.
   Notes data: /lesson-notes/<SUBJECT>/index.json and <slug>.json, figures in img/<slug>/. */
(function () {
  'use strict';
  if (window.__bmsomLessonNotes) return;
  window.__bmsomLessonNotes = true;
  var VER = '1';
  var BASE = '/lesson-notes/';
  var IDX = {}, LES = {}, SRCH = {};

  function getIdx(subj) {
    return IDX[subj] || (IDX[subj] = fetch(BASE + subj + '/index.json?v=' + VER, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { delete IDX[subj]; return { lessons: {} }; }));
  }
  function getLesson(subj, slug) {
    var k = subj + '/' + slug;
    return LES[k] || (LES[k] = fetch(BASE + k + '.json?v=' + VER, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { delete LES[k]; throw e; }));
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
    '.lnFind .lnCnt{font-size:12px;color:var(--ln-mute);white-space:nowrap}','.lnBar:not(.lnHas) .lnPrev,.lnBar:not(.lnHas) .lnNext{display:none!important}',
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
    '.lnSec{scroll-margin-top:70px}',
    '.lnArt h3.lnH1{font:700 19px/1.3 Georgia,serif;color:#f6e3bd!important;margin:26px 0 10px;padding:10px 14px;background:linear-gradient(90deg,#3b2a1f,transparent);border-left:4px solid var(--ln-gold);border-radius:8px}',
    '.lnArt h4.lnH2{font:700 16.5px/1.35 system-ui,sans-serif;color:var(--ln-teal)!important;margin:20px 0 8px;padding-bottom:4px;border-bottom:1px solid var(--ln-line)}',
    '.lnArt h5.lnH3{font:700 15px/1.35 system-ui,sans-serif;color:var(--ln-rose)!important;margin:16px 0 6px}',
    '.lnArt h5.lnH4{font:700 14px/1.35 system-ui,sans-serif;color:var(--ln-mute)!important;margin:14px 0 6px}',
    '.lnNum{opacity:.7;margin-right:6px;font-variant-numeric:tabular-nums}',
    '.lnArt ul{margin:4px 0 8px;padding-left:22px}.lnArt ul ul{margin:2px 0 4px;padding-left:20px}',
    '.lnArt li{margin:3px 0}.lnArt li::marker{color:var(--ln-gold)}.lnArt ul ul>li::marker{color:var(--ln-teal)}.lnArt ul ul ul>li::marker{color:var(--ln-rose)}',
    '.lnArt p{margin:6px 0}',
    '.lnArt strong{color:#fff3d6}.lnArt em{color:#d9e6f2}',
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
    '#lnPage{position:fixed;inset:0;z-index:2147482000;overflow:auto;-webkit-overflow-scrolling:touch;background:#0f151d;padding:0 clamp(10px,3vw,28px) 40px}',
    '#lnPage .lnTop{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:10px;background:#0f151d;padding:10px 0 8px}',
    '#lnPage .lnTop .lnBack{font-size:14px!important}',
    '#lnPage .lnTop .lnTT{font:700 15px/1.2 system-ui,sans-serif;color:#f6e3bd;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#lnPage .lnBar{top:50px}',
    '@media(min-width:980px){#lnPage .lnToc{top:118px;max-height:calc(100vh - 130px)}}',
    '#lnPage .lnSec{scroll-margin-top:120px}',
    'html.lnLock,html.lnLock body{overflow:hidden!important}',
    /* samplex links */
    '.lnLink{display:inline-flex;align-items:center;gap:6px;margin:8px 0 0;padding:5px 10px;border-radius:999px;border:1px solid rgba(127,211,199,.55);background:rgba(127,211,199,.10);color:inherit!important;text-decoration:none!important;font:600 12.5px/1.3 system-ui,sans-serif!important;max-width:100%}',
    '.lnLink:hover{background:rgba(127,211,199,.2)}',
    '.lnLink span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.lnLinkRow{display:block;margin-top:2px}'
  ].join('\n');
  function addCss() {
    if (document.getElementById('lnCss')) return;
    var st = document.createElement('style'); st.id = 'lnCss'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- rich text ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rich(s) {
    var h = esc(s);
    h = h.replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/(^|[\s(\u201c"'\-\u2013\u2014\/>])_([^_]+?)_(?=$|[\s).,;:!?\u201d"'\-\u2013\u2014\/<])/g, '$1<em>$2</em>');
    h = h.replace(/\*\*/g, '').replace(/\u2217/g, '*');
    return h;
  }
  function plain(s) { return String(s || '').replace(/\*\*|(^|\s)_|_(\s|$)/g, ' ').replace(/\u2217/g, '*'); }

  /* ---------- render ---------- */
  function ulHtml(items, top, sec, ctr) {
    var h = '<ul>';
    items.forEach(function (it) {
      var attr = '';
      if (top) { var u = sec + '.' + (ctr.n++); attr = ' class="lnU" id="u-' + u + '" data-u="' + u + '"'; }
      h += '<li' + attr + '>' + rich(it.x) + (it.k && it.k.length ? ulHtml(it.k, false) : '') + '</li>';
    });
    return h + '</ul>';
  }
  function cellHtml(cell) {
    // cell: [[level, text], ...] -> paragraphs + nested lists
    var h = '', stack = [];
    cell = cell || [];
    function closeTo(l) { while (stack.length > l) { h += '</li></ul>'; stack.pop(); } }
    cell.forEach(function (p) {
      var lv = p[0], tx = rich(p[1]);
      if (!lv) { closeTo(0); h += '<div class="lnCellP">' + tx + '</div>'; return; }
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
    var out = '<div class="lnTblW"><table class="lnTbl">';
    if (hasHead) out += '<thead><tr>' + rows[0].map(function (c) { return '<th>' + c.map(function (p) { return rich(p[1]); }).join('<br>') + '</th>'; }).join('') + '</tr></thead>';
    out += '<tbody>';
    rows.forEach(function (r, ri) {
      if (hasHead && ri === 0) return;
      var u = sec + '.' + (ctr.n++);
      var live = r.filter(function (c) { return c !== null; });
      var filled = live.filter(function (c) { return c.length; });
      if (live.length === r.length && filled.length === 1 && r.length > 1 && r[0] && r[0].length) {
        out += '<tr class="lnU" id="u-' + u + '" data-u="' + u + '"><td colspan="' + ncol + '" class="lnRowH">' + cellHtml(r[0]) + '</td></tr>';
        return;
      }
      out += '<tr class="lnU" id="u-' + u + '" data-u="' + u + '">';
      r.forEach(function (c, ci) {
        if (c === null) return;
        var span = rs[ri + ',' + ci];
        out += '<td' + (ci === 0 ? ' class="lnC0"' : '') + (span > 1 ? ' rowspan="' + span + '"' : '') + '>' + cellHtml(c) + '</td>';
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
      case 'p': ctr.n++; return '<p class="lnU" id="u-' + u + '" data-u="' + u + '">' + rich(b.x) + '</p>';
      case 'lab': ctr.n++; return '<div class="lnLab lnU" id="u-' + u + '" data-u="' + u + '">' + rich(b.x) + '</div>';
      case 'note': ctr.n++; return '<div class="lnNote lnU" id="u-' + u + '" data-u="' + u + '">' + rich(b.x) + '</div>';
      case 'cap': return '<div class="lnCap">' + rich(b.x) + '</div>';
      case 'tbl': return tableHtml(b, sec, ctr);
      case 'fig': ctr.n++; return '<figure class="lnFig lnU" id="u-' + u + '" data-u="' + u + '"><img loading="lazy" decoding="async" src="' + imgBase + esc(b.s) + '" width="' + (b.w || '') + '" height="' + (b.h || '') + '" alt="' + esc(plain(b.c) || 'Figure') + '">' + (b.c ? '<figcaption>' + rich(b.c) + '</figcaption>' : '') + '</figure>';
      case 'eq': return '<img class="lnEq" loading="lazy" decoding="async" src="' + imgBase + esc(b.s) + '" width="' + Math.round((b.w || 0) / 2) + '" height="' + Math.round((b.h || 0) / 2) + '" alt="Formula">';
      default: return '';
    }
  }
  function lessonHtml(L) {
    var imgBase = BASE + L.subject + '/img/' + L.slug + '/';
    var toc = '', art = '';
    (L.sections || []).forEach(function (s) {
      var lvl = Math.min(4, s.l || 1);
      if (s.id !== 'intro' || s.t !== 'Overview') toc += '<a class="l' + lvl + '" href="#" data-go="' + esc(s.id) + '">' + (s.n ? '<span class="lnNum">' + esc(s.n) + '</span>' : '') + esc(titleCase(s.t)) + '</a>';
      var tag = lvl === 1 ? 'h3 class="lnH1"' : lvl === 2 ? 'h4 class="lnH2"' : lvl === 3 ? 'h5 class="lnH3"' : 'h5 class="lnH4"';
      var ctr = { n: 0 };
      art += '<section class="lnSec" id="s-' + esc(s.id) + '" data-sec="' + esc(s.id) + '">' +
        (s.id === 'intro' && s.t === 'Overview' ? '' : '<' + tag + '>' + (s.n ? '<span class="lnNum">' + esc(s.n) + '</span>' : '') + esc(titleCase(s.t)) + '</' + tag.split(' ')[0] + '>') +
        (s.b || []).map(function (b) { return blockHtml(b, s.id, ctr, imgBase); }).join('') + '</section>';
    });
    var meta = [L.lecturer, L.date, L.batch ? 'Batch ' + L.batch + ' trans' : ''].filter(Boolean).join(' \u00b7 ');
    return '<div class="lnHead"><h2>' + esc(L.title) + '</h2><div class="lnMeta">' + esc(meta) + '</div></div>' +
      '<div class="lnBar"><button type="button" class="lnBtn lnTocBtn">\u2630 Contents</button>' +
      '<label class="lnFind"><span aria-hidden="true">\ud83d\udd0e</span><input type="search" placeholder="Find in these notes" aria-label="Find in these notes"><span class="lnCnt"></span></label>' +
      '<button type="button" class="lnBtn lnPrev" title="Previous match">\u2191</button><button type="button" class="lnBtn lnNext" title="Next match">\u2193</button>' +
      '<button type="button" class="lnBtn lnTopBtn" title="Back to the top">\u2912 Top</button></div>' +
      '<div class="lnBody"><nav class="lnToc" hidden aria-label="Contents">' + toc + '</nav><article class="lnArt">' + art + '</article></div>';
  }
  var SMALL = /^(and|or|of|the|in|on|to|for|vs|a|an|by|with|at|as|from)$/i;
  function titleCase(t) {
    t = String(t || '');
    var letters = t.replace(/[^A-Za-z]/g, '');
    if (!letters || letters.replace(/[^A-Z]/g, '').length / letters.length < 0.7) return t;
    var keep = /^(?:PK|PD|ADME|CYP\d*[A-Z]*\d*|NSAIDS?|NSAIDs|DMARDS?|DMARDs|ACE|ARBS?|ANS|CNS|PNS|GI|GIT|HIV|TB|DNA|RNA|AUC|CL|VD|IV|IM|SC|SL|PO|MAO|MAOI|MAOIS|SSRIS?|SNRIS?|TCAS?|COX|COX-?\d|HMG|COA|LDL|HDL|NO|CO|ATP|GABA|NMDA|AMPA|HPA|ACTH|TSH|T3|T4|PTH|GH|LH|FSH|ADH|RAAS|ECG|EKG|HF|AF|MI|HTN|DM|SLE|RA|OA|UTI|MRSA|PCN|BBB|CSF|DDI|ADR|ADRS|FDA|WHO|EM|PM|UM|IM|NAT2?|G6PD|NAPQI|P450|II|III|IV|VI|VII|VIII|IX|X|XI|XII|HIV|HBV|HCV|HSV|CMV|VZV|RSV|5-HT\d*[A-Z]?|H1|H2|H3|H4|M1|M2|M3|A1|A2|B1|B2|D1|D2|NE|EPI|ACH|ACHE|RBC|WBC|CHF|CAD|PCI|ICU|ER|OTC|RX|S2|S3|AV|SA|AVN|DAD|EAD|PSVT|VT|VF|QT|AED)$/;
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
    root.querySelector('.lnTocBtn').onclick = function () { toc.hidden = !toc.hidden; if (!toc.hidden) toc.scrollIntoView({ block: 'nearest' }); };
    root.querySelector('.lnTopBtn').onclick = function () { root.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    toc.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-go]'); if (!a) return; e.preventDefault();
      var t = root.querySelector('#s-' + cssId(a.getAttribute('data-go'))); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' });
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
      if (HL && ranges.length) CSS.highlights.set('lnFind', new Highlight(ranges));
      cnt.textContent = ranges.length ? ranges.length + ' found' : 'No match';
      root.querySelector('.lnBar').classList.toggle('lnHas', ranges.length > 1);
      if (ranges.length) step(1);
    }
    function step(d) {
      if (!ranges.length) return;
      cur = (cur + d + ranges.length) % ranges.length;
      var r = ranges[cur];
      if (HL) CSS.highlights.set('lnFindCur', new Highlight(r));
      var el = r.startContainer.parentElement; if (el) el.scrollIntoView({ block: 'center' });
      cnt.textContent = (cur + 1) + ' of ' + ranges.length;
    }
    input.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(run, 220); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); } });
    root.querySelector('.lnNext').onclick = function () { step(1); };
    root.querySelector('.lnPrev').onclick = function () { step(-1); };
  }
  function cssId(s) { return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/([^\w-])/g, '\\$1'); }
  function goUnit(root, unit) {
    if (!unit) return;
    var el = root.querySelector('#u-' + cssId(unit)) || root.querySelector('#s-' + cssId(unit.split('.')[0]));
    if (!el) return;
    el.scrollIntoView({ block: 'center' });
    el.classList.remove('lnFlash'); void el.offsetWidth; el.classList.add('lnFlash');
  }
  function renderInto(host, L, scroller) {
    addCss();
    host.classList.add('lnRoot');
    host.innerHTML = lessonHtml(L);
    wire(host, scroller);
  }

  /* ---------- full page view (#notes/<slug>/<unit>) ---------- */
  var pageOpen = false, pageScrollY = 0;
  function parseHash(h) {
    var m = String(h || '').match(/^#notes\/([A-Z0-9_]+)\/([a-z0-9_-]+)(?:\/([^\s]*))?$/i);
    return m ? { subj: m[1].toUpperCase(), slug: m[2], unit: m[3] ? decodeURIComponent(m[3]) : '' } : null;
  }
  function openPage(subj, slug, unit, push) {
    addCss();
    var pg = document.getElementById('lnPage');
    if (!pg) {
      pg = document.createElement('div'); pg.id = 'lnPage'; pg.className = 'lnRoot';
      pg.setAttribute('role', 'region'); pg.setAttribute('aria-label', 'Lecture notes');
      document.body.appendChild(pg);
    }
    if (!pageOpen) pageScrollY = window.scrollY;
    pageOpen = true;
    document.documentElement.classList.add('lnLock');
    pg.hidden = false;
    pg.innerHTML = '<div class="lnTop"><button type="button" class="lnBtn lnBack">\u2190 Back</button><span class="lnTT">Loading notes\u2026</span></div><div class="lnHost"></div>';
    pg.querySelector('.lnBack').onclick = function () { if (history.state && history.state.lnPage) history.back(); else closePage(); };
    if (push) { try { history.pushState({ lnPage: 1 }, '', '#notes/' + subj + '/' + slug + (unit ? '/' + encodeURIComponent(unit) : '')); } catch (e) {} }
    getLesson(subj, slug).then(function (L) {
      if (!pageOpen) return;
      pg.querySelector('.lnTT').textContent = L.title + ' \u00b7 Lecture notes';
      var host = pg.querySelector('.lnHost');
      renderInto(host, L, pg);
      host.classList.remove('lnRoot');
      requestAnimationFrame(function () { goUnit(pg, unit); });
    }).catch(function () { pg.querySelector('.lnTT').textContent = 'These notes could not load. Check your connection and try again.'; });
  }
  function closePage() {
    var pg = document.getElementById('lnPage'); if (!pg) return;
    pageOpen = false; pg.hidden = true; pg.innerHTML = '';
    document.documentElement.classList.remove('lnLock');
    window.scrollTo(0, pageScrollY);
  }
  window.addEventListener('popstate', function () {
    var h = parseHash(location.hash);
    if (h) openPage(h.subj, h.slug, h.unit, false); else if (pageOpen) closePage();
  });
  window.bmsomOpenLessonNotes = function (subj, slug, unit) { openPage(subj, slug, unit, true); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.lnLink, a[data-ln-href]');
    if (!a) return;
    var h = parseHash(a.getAttribute('href') || a.getAttribute('data-ln-href'));
    if (!h) return;
    e.preventDefault();
    openPage(h.subj, h.slug, h.unit, true);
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
      function renderNotes() {
        if (rendered) return; rendered = true;
        getLesson(subj, info.slug).then(function (L) { if (notesHost.isConnected) renderInto(notesHost, L, null); })
          .catch(function () { rendered = false; notesHost.innerHTML = '<div class="lnEmpty">These notes could not load. Check your connection, then open this tab again.</div>'; });
      }
      function select(name) {
        tabs.querySelectorAll('.lnTab').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === name)); });
        Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== name; });
        try { localStorage.setItem(TABKEY, name); } catch (e) {}
        if (name === 'notes') renderNotes();
      }
      tabs.addEventListener('click', function (e) { var b = e.target.closest('.lnTab'); if (b) select(b.dataset.tab); });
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
        if (b.t === 'ul') (b.it || []).forEach(function (it) { out.push({ u: s.id + '.' + (ctr++), sec: s, text: plain(it.x) + ' ' + flat(it.k || []) }); });
        else if (b.t === 'p' || b.t === 'lab' || b.t === 'note') out.push({ u: s.id + '.' + (ctr++), sec: s, text: plain(b.x) });
        else if (b.t === 'fig') out.push({ u: s.id + '.' + (ctr++), sec: s, text: plain(b.c) });
        else if (b.t === 'tbl') {
          var ncol = (b.r || []).reduce(function (m, r) { return Math.max(m, r.length); }, 0);
          var rows = b.r || [];
          var ctext = function (c) { return (c || []).map(function (p) { return plain(p[1]); }).join(' '); };
          var headRow = ncol > 1 && rows.length > 1 && !(b.rs || []).some(function (x) { return x[0] === 0; }) && rows[0].every(function (c) { return c && (!c.length || isBoldCell(c)); }) && rows[0].some(function (c) { return c && c.length; });
          var hdr = headRow ? rows[0].map(ctext).join(' ') : '';
          if (ncol <= 1) { out.push({ u: s.id + '.' + (ctr++), sec: s, text: rows.map(function (r) { return ctext(r[0]); }).join(' ') }); return; }
          var carry = [];
          rows.forEach(function (r, ri) {
            if (headRow && ri === 0) return;
            r.forEach(function (c, ci) { if (c !== null) carry[ci] = ctext(c); });
            out.push({ u: s.id + '.' + (ctr++), sec: s, text: r.map(function (c, ci) { return c === null ? (carry[ci] || '') : ctext(c); }).join(' '), hdr: hdr });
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
      return {
        L: L,
        best: function (q) {
          var qt = toks(q), seen = {}, qs = [];
          qt.forEach(function (w) { if (!seen[w] && df[w]) { seen[w] = 1; qs.push(w); } });
          if (!qs.length) return null;
          var top = null;
          units.forEach(function (u) {
            var sc = 0, hit = 0;
            qs.forEach(function (w) {
              var f = u.tf[w]; if (!f) return; hit++;
              var idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
              sc += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * u.len / avg));
            });
            if (hit >= 2 && (!top || sc > top.sc)) top = { sc: sc, u: u, hit: hit };
          });
          return top && top.sc > 2.2 ? top : null;
        }
      };
    }));
  }
  var linkTmr = 0;
  function scheduleLinks() { clearTimeout(linkTmr); linkTmr = setTimeout(addLinks, 160); }
  function addLinks() {
    var card = document.getElementById('sxCard'); if (!card) return;
    var lid = card.getAttribute('data-lid') || '', subj = subjOf(lid) || (card.getAttribute('data-subj') || '').toUpperCase();
    if (!subj || !lid) return;
    var targets = card.querySelectorAll('.sxWhy:not([data-ln]), .sxXp:not([data-ln]), .sxRat:not([data-ln])');
    if (!targets.length) return;
    targets.forEach(function (t) { t.setAttribute('data-ln', '1'); });
    getIdx(subj).then(function (idx) {
      var info = idx.lessons && idx.lessons[lid]; if (!info) return;
      searcher(subj, info.slug).then(function (S) {
        addCss();
        var stem = (card.querySelector('.sxQ') || {}).textContent || '';
        targets.forEach(function (t) {
          if (!t.isConnected || t.querySelector('.lnLink')) return;
          var block = t.closest('.sxBlock, .sxGRow') || t;
          var q = (block === t ? '' : block.textContent) + ' ' + t.textContent;
          if (t.classList.contains('sxXp') || t.classList.contains('sxRat')) q = stem + ' ' + t.textContent;
          var hit = S.best(q);
          if (!hit) return;
          var a = document.createElement('a');
          a.className = 'lnLink';
          a.href = '#notes/' + subj + '/' + info.slug + '/' + encodeURIComponent(hit.u.u);
          a.innerHTML = '\ud83d\udcd6 <span>Notes: ' + esc(titleCase(hit.u.sec.t)) + '</span> \u203a';
          a.title = 'Open this part of the ' + S.L.title + ' lecture notes';
          var row = document.createElement('span'); row.className = 'lnLinkRow'; row.appendChild(a);
          t.appendChild(row);
        });
      });
    });
  }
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
    if (h) setTimeout(function () { openPage(h.subj, h.slug, h.unit, false); }, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
