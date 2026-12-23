/* BMSOM World — Notes Reader
   Upgrades every "complete notes" view on the site (the .ce6 studios: Clin
   Path, Pharma HF/anti-arrhythmics, Katzung, Neuro) into one reader:
   sticky toolbar, section navigator with read ticks, find-in-notes with
   match stepping, text size, continue-where-you-left-off, prev/next per
   section, keyboard shortcuts and a clean print layout.
   It only adds UI around the existing sections; notes content is untouched. */
(function () {
  'use strict';
  if (window.__bmsomNotesReader) return;
  window.__bmsomNotesReader = true;

  var LS = 'bmsom-notes-reader-v1|';
  function get(k, d) { try { var v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function txt(el) { return (el && el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function hash(s) { var x = 5381; for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); }
  var HL = !!(window.CSS && CSS.highlights && window.Highlight);
  var tocWide = window.matchMedia('(min-width:980px)'), nextTocId = 0;

  /* ---------- styles ---------- */
  var css = [
    '.nrOn{--nrFs:14.5px}',
    '.nrBar{position:sticky;top:0;z-index:30;margin:0 0 12px;background:color-mix(in srgb,var(--bg,#fffaf4) 92%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid var(--line);border-radius:14px;padding:8px;box-shadow:0 6px 18px rgba(0,0,0,.08)}',
    '.nrRow{display:flex;gap:6px;align-items:center;flex-wrap:wrap}',
    ':is(#home,html) .nrBar .nrFind{flex:1 1 220px!important;display:flex!important;width:auto!important;margin:0!important;align-items:center;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:0 4px 0 10px;min-width:0}',
    '.nrFind:focus-within{border-color:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 18%,transparent)}',
    ':is(#home,html) .nrBar .nrFind input[type=search]{flex:1 1 auto!important;min-width:0!important;max-width:none!important;border:0!important;border-radius:0!important;background:transparent!important;background-color:transparent!important;color:var(--ink)!important;font:inherit;font-size:13.5px!important;padding:8px 0!important;margin:0!important;outline:0!important;box-shadow:none!important;width:auto!important;height:auto!important;min-height:0!important;-webkit-appearance:none!important;appearance:none!important;display:block!important}',
    '.nrFind .nrCnt{font-size:11.5px;color:var(--mute);white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.nrB{appearance:none;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:9px;padding:6px 10px;font:700 12.5px/1.2 system-ui,sans-serif;cursor:pointer;width:auto!important;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;margin:0}',
    '.nrB:hover{border-color:var(--c);color:var(--c)}',
    '.nrB.on{background:var(--c);border-color:var(--c);color:#fff}',
    '.nrB.ic{padding:6px 8px;min-width:30px;justify-content:center}',
    '.nrFind .nrB{border:0;background:transparent;padding:5px 6px}',
    '.nrSize{display:inline-flex;border:1px solid var(--line);border-radius:9px;overflow:hidden}',
    '.nrSize .nrB{border:0;border-radius:0}',
    '.nrSize .nrB+.nrB{border-left:1px solid var(--line)}',
    '.nrMeta{display:flex;align-items:center;gap:8px;margin-top:7px;font-size:12px;color:var(--mute)}',
    '.nrTrack{flex:1;height:6px;border-radius:9px;background:color-mix(in srgb,var(--line) 70%,transparent);overflow:hidden}',
    '.nrTrack i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,var(--c),var(--c2,var(--c)));transition:width .3s}',
    '.nrMeta b{color:var(--ink);font-variant-numeric:tabular-nums}',
    '.nrCont{margin-top:7px;display:flex;flex-wrap:wrap;min-width:0;align-items:center;gap:8px;font-size:12.5px;color:var(--mute)}',
    '.nrCont[hidden]{display:none!important}',
    '.nrCont .nrB{min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:left;border-color:color-mix(in srgb,var(--c) 45%,var(--line));color:var(--c)}',
    '.nrLay{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}',
    '@media (min-width:980px){.nrLay.toc{grid-template-columns:230px minmax(0,1fr)}}',
    '.nrToc{display:none;position:sticky;top:var(--nrTop,90px);max-height:calc(100vh - var(--nrTop,90px) - 16px);overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 6px;font-size:12.5px;overscroll-behavior:contain}',
    '@media (min-width:980px){.nrLay.toc>.nrToc{display:block}}',
    '.nrToc.drop{display:block;position:static;max-height:52vh;margin:0 0 12px}',
    '.nrToc .nrP{font:800 10.5px/1.2 system-ui,sans-serif;letter-spacing:1px;text-transform:uppercase;color:var(--mute);padding:9px 8px 4px}',
    '.nrToc a{display:flex;gap:7px;align-items:flex-start;padding:6px 8px;border-radius:8px;color:var(--ink);text-decoration:none;line-height:1.3;cursor:pointer;border-left:3px solid transparent}',
    '.nrToc a:hover{background:color-mix(in srgb,var(--c) 8%,transparent)}',
    '.nrToc a.cur{background:color-mix(in srgb,var(--c) 12%,transparent);border-left-color:var(--c);font-weight:700}',
    '.nrToc a .t{width:14px;height:14px;flex:0 0 14px;border-radius:50%;border:1.5px solid var(--line);margin-top:1px;display:grid;place-items:center;font-size:9px;color:#fff}',
    '.nrToc a.rd .t{background:var(--ok,#2f8a57);border-color:var(--ok,#2f8a57)}',
    '.nrToc a.rd .t:after{content:"\\2713"}',
    '.nrToc a.hit:after{content:attr(data-hits);margin-left:auto;font-size:10.5px;font-weight:800;color:var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);border-radius:9px;padding:1px 6px}',
    '.nrToc a.miss{opacity:.38}',
    /* hide the per-widget controls the reader replaces */
    '.nrOn .ce6Toc,.nrHost .ce6Toc,.nrHost .katzToc,.nrHost .openAll,.nrHost .closeAll,.nrHost .ce6Mode .prog,.nrHost>.bar{display:none!important}',
    /* reading typography */
    '.nrOn .ce6Sec{font-size:var(--nrFs);line-height:1.62;scroll-margin-top:var(--nrTop,90px);overflow:clip;transition:box-shadow .2s,border-color .2s}',
    '.nrOn .ce6Sec li{line-height:1.6;margin:4px 0}',
    '.nrOn .ce6Sec p{margin:8px 14px}',
    '.nrOn details.ce6Sec[open]{box-shadow:0 8px 24px rgba(0,0,0,.08);border-color:color-mix(in srgb,var(--c) 35%,var(--line))}',
    '.nrOn details.ce6Sec>summary{font-size:calc(var(--nrFs) + .5px);padding:12px 14px}',
    '.nrOn details.ce6Sec[open]>summary{position:sticky;top:var(--nrTop,90px);z-index:5;background:var(--card);border-bottom:1px solid var(--line);margin-bottom:6px}',
    '.nrOn .ce6Sec.done>summary{color:color-mix(in srgb,var(--ink) 70%,var(--mute))}',
    '.nrOn section.ce6Sec{padding-bottom:4px}',
    '.nrOn section.ce6Sec>h5:first-child{position:sticky;top:var(--nrTop,90px);z-index:5;background:var(--card);margin:0;padding:12px 14px;border-bottom:1px solid var(--line);font-size:calc(var(--nrFs) - .5px)}',
    '.nrOn .ce6Sec table{border-collapse:collapse;font-size:calc(var(--nrFs) - 1.5px)}',
    '.nrTableScroll{max-width:100%;min-width:0;overflow-x:auto;overscroll-behavior-inline:contain}',
    '.nrTableScroll:focus-visible{outline:2px solid var(--c,#689dff);outline-offset:-2px}',
    '@media print{.nrTableScroll{overflow:visible}}',
    '.nrOn .ce6Sec th{background:color-mix(in srgb,var(--c) 12%,var(--card));color:var(--ink);text-align:left;font-weight:800;padding:7px 9px;border-bottom:1px solid var(--line)}',
    '.nrOn .ce6Sec td{padding:7px 9px;border-top:1px solid color-mix(in srgb,var(--line) 70%,transparent);vertical-align:top}',
    '.nrOn .ce6Sec tr:nth-child(even) td{background:color-mix(in srgb,var(--c) 3%,transparent)}',
    '.nrOn .ce6Sec .rb,.nrOn .ce6Sec .pt,.nrOn .ce6Sec .tr{font-size:calc(var(--nrFs) - 1.5px);line-height:1.55;border-radius:0 10px 10px 0}',
    '.nrOn .ce6Sec .tr:before{content:"\\26A0\\FE0F  ";}',
    '.nrOn .ce6Sec .rb:before{content:"\\1F4D8  ";}',
    '.nrOn .ce6Sec .pt:before{content:"\\1F4CC  ";}',
    '.nrOn .ce6Part{position:relative;display:flex;align-items:center;gap:10px;margin:22px 0 10px}',
    '.nrOn .ce6Part:after{content:"";flex:1;height:1px;background:var(--line)}',
    '.nrOn mark{background:#ffe36e;color:#222;border-radius:3px}',
    '.nrOn mark.nrNow{background:#ff9f43;box-shadow:0 0 0 2px #ff9f43}',
    '::highlight(nr-hit){background-color:#ffe36e;color:#222}',
    '::highlight(nr-now){background-color:#ff9f43;color:#111}',
    /* per-section footer */
    '.nrFoot{display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:12px 14px 12px!important;padding-top:10px;border-top:1px dashed var(--line)}',
    '.nrFoot .nrB.rdOn{background:var(--ok,#2f8a57);border-color:var(--ok,#2f8a57);color:#fff}',
    '.nrFoot .sp{flex:1}',
    '.nrHint{font-size:11.5px;color:var(--mute);margin-top:6px}',
    '.nrHint kbd{font:700 10.5px/1 ui-monospace,monospace;border:1px solid var(--line);border-bottom-width:2px;border-radius:5px;padding:2px 5px;background:var(--card);color:var(--ink)}',
    '@media (max-width:640px){.nrHint{display:none}.nrMeta{margin-top:5px}.nrB .lb{display:none}.nrBar{padding:6px}.nrOn .ce6Sec>*:not(summary){margin-left:10px;margin-right:10px}}',
    '@media print{body.nrPrint *{visibility:hidden!important}body.nrPrint .nrPrinting,body.nrPrint .nrPrinting *{visibility:visible!important}' +
      'body.nrPrint .nrPrinting{position:absolute;left:0;top:0;width:100%}body.nrPrint .nrBar,body.nrPrint .nrToc,body.nrPrint .nrFoot,body.nrPrint .rd{display:none!important}' +
      'body.nrPrint .ce6Sec{break-inside:avoid-page;box-shadow:none!important;border:1px solid #ccc!important}body.nrPrint details.ce6Sec>summary{position:static!important}}'
  ].join('\n');
  var st = h('style'); st.id = 'nrStyle'; st.textContent = css; document.head.appendChild(st);

  /* ---------- reader ---------- */
  function title(sec) {
    var s = sec.querySelector(':scope>summary') || sec.querySelector(':scope>h5');
    if (!s) return 'Section';
    var c = s.cloneNode(true);
    c.querySelectorAll('.rd,.nrX').forEach(function (x) { x.remove(); });
    return txt(c) || 'Section';
  }
  function isDet(sec) { return sec.tagName === 'DETAILS'; }

  function wrapNoteTables(secs) {
    // Keep wide direct-child tables readable without widening the whole page.
    // Leave nested tables and any existing responsive wrapper alone.
    var tables = [];
    secs.forEach(function (sec) {
      sec.querySelectorAll(':scope>table').forEach(function (table) {
        var wrapper = h('div', 'nrTableScroll');
        var label = table.getAttribute('aria-label') || txt(table.caption) || title(sec) + ' table';
        table.before(wrapper); wrapper.appendChild(table);
        tables.push({ wrapper: wrapper, table: table, label: label });
      });
    });
    function tableFocus() {
      tables.forEach(function (entry) {
        var wrap = entry.wrapper;
        if (wrap.clientWidth > 0 && wrap.scrollWidth > wrap.clientWidth + 1) {
          wrap.tabIndex = 0;
          wrap.setAttribute('role', 'region');
          wrap.setAttribute('aria-label', entry.label);
        } else {
          wrap.removeAttribute('tabindex');
          wrap.removeAttribute('role');
          wrap.removeAttribute('aria-label');
        }
      });
    }
    if (tables.length) {
      requestAnimationFrame(tableFocus);
      if (window.ResizeObserver) {
        var tableObserver = new ResizeObserver(tableFocus);
        tables.forEach(function (entry) { tableObserver.observe(entry.wrapper); tableObserver.observe(entry.table); });
      } else {
        window.addEventListener('resize', tableFocus, {passive:true});
        secs.forEach(function (sec) { if (isDet(sec)) sec.addEventListener('toggle', tableFocus); });
      }
    }
  }

  function enhance(group) {
    if (group.dataset.nr) return;
    var secs = Array.prototype.filter.call(group.children, function (c) { return c.classList && c.classList.contains('ce6Sec'); });
    // Short notes retain their native UI, but tables still need mobile scrolling.
    wrapNoteTables(secs);
    if (secs.length < 3) return;
    group.dataset.nr = '1';
    var root = group.closest('.ce6') || group;
    var scope = group;
    scope.classList.add('nrOn');
    if (group.parentNode) group.parentNode.classList.add('nrHost');
    var key = hash(secs.map(title).join('|')).slice(0, 10);
    var own = get('read.' + key, {});
    var size = get('size', 14.5);

    /* toolbar */
    var bar = h('div', 'nrBar');
    bar.innerHTML =
      '<div class="nrRow">' +
        '<div class="nrFind" title="Find in notes (press /)"><span aria-hidden="true">&#128269;</span>' +
          '<input type="search" placeholder="Find in these notes" aria-label="Find in notes" enterkeyhint="search">' +
          '<span class="nrCnt"></span>' +
          '<button type="button" class="nrB ic nrUp" title="Previous match (Shift+Enter)" aria-label="Previous match">&#8593;</button>' +
          '<button type="button" class="nrB ic nrDn" title="Next match (Enter)" aria-label="Next match">&#8595;</button></div>' +
        '<button type="button" class="nrB nrSecs" title="Sections"><span>&#9776;</span><span class="lb">Sections</span></button>' +
        (secs.some(isDet) ? '<button type="button" class="nrB nrAll" title="Open or close every section"><span>&#8597;</span><span class="lb">Open all</span></button>' : '') +
        '<span class="nrSize" role="group" aria-label="Text size"><button type="button" class="nrB ic nrSm" title="Smaller text">A&#8722;</button><button type="button" class="nrB ic nrLg" title="Larger text">A+</button></span>' +
        '<button type="button" class="nrB ic nrPr" title="Print or save these notes as PDF" aria-label="Print notes">&#128424;</button>' +
      '</div>' +
      '<div class="nrMeta"><span><b class="nrN">0</b> / ' + secs.length + ' read</span><div class="nrTrack" aria-hidden="true"><i></i></div><span class="nrPct">0%</span></div>' +
      '<div class="nrCont" hidden></div>';
    var lay = h('div', 'nrLay toc');
    var toc = h('nav', 'nrToc'); toc.setAttribute('aria-label', 'Note sections');
    var main = h('div', 'nrMain');
    while (group.firstChild) main.appendChild(group.firstChild);
    lay.appendChild(toc); lay.appendChild(main);
    group.appendChild(bar); group.appendChild(lay);

    var inp = bar.querySelector('input'), cnt = bar.querySelector('.nrCnt');
    function applySize() { scope.style.setProperty('--nrFs', size + 'px'); }
    applySize();
    function topOff() {
      var t = Math.round(bar.getBoundingClientRect().height + 4);
      scope.style.setProperty('--nrTop', t + 'px');
    }
    topOff();

    /* read state: use the widget's own "mark read" badge when it has one */
    function isRead(s) { return s.querySelector(':scope>summary .rd') ? s.classList.contains('done') : !!own[s.id || s.dataset.nrid]; }
    function setRead(s, v) {
      var badge = s.querySelector(':scope>summary .rd');
      if (badge) { if (s.classList.contains('done') !== v) badge.click(); }
      else { own[s.id || s.dataset.nrid] = v; put('read.' + key, own); s.classList.toggle('done', v); }
      refresh();
    }

    /* table of contents */
    var links = [];
    var lastPart = null;
    Array.prototype.forEach.call(main.children, function (c) {
      if (c.classList.contains('ce6Part')) { toc.appendChild(h('div', 'nrP', c.innerHTML)); lastPart = c; return; }
      if (!c.classList.contains('ce6Sec')) return;
      if (!c.id) c.dataset.nrid = 's' + links.length;
      if (!c.querySelector(':scope>summary .rd') && own[c.id || c.dataset.nrid]) c.classList.add('done');
      var a = h('a', null, '<span class="t"></span><span>' + title(c).replace(/[<&]/g, function (m) { return m === '<' ? '&lt;' : '&amp;'; }) + '</span>');
      a.href = '#'; a.onclick = function (e) { e.preventDefault(); go(c); if (toc.classList.contains('drop')) toggleDrop(false); };
      a._sec = c; c._nrLink = a; links.push(a); toc.appendChild(a);
    });

    function go(sec, noScroll) {
      if (isDet(sec)) sec.open = true;
      put('last.' + key, secs.indexOf(sec));
      if (!noScroll) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /* per-section footer: prev · mark read · next */
    secs.forEach(function (s, i) {
      var f = h('div', 'nrFoot nrX');
      if (!isDet(s)) {
        f.innerHTML = '<span class="sp"></span><button type="button" class="nrB rdB"></button>';
        f.querySelector('.rdB').onclick = function () { setRead(s, !isRead(s)); };
        s._nrRb = f.querySelector('.rdB'); s.appendChild(f); return;
      }
      f.innerHTML = (i ? '<button type="button" class="nrB pv">&#8592; <span class="lb">Previous</span></button>' : '<span></span>') +
        '<span class="sp"></span><button type="button" class="nrB rdB"></button><span class="sp"></span>' +
        (i < secs.length - 1 ? '<button type="button" class="nrB nx"><span class="lb">Next</span> &#8594;</button>' : '<span></span>');
      var pv = f.querySelector('.pv'), nx = f.querySelector('.nx'), rb = f.querySelector('.rdB');
      if (pv) pv.onclick = function () { if (isDet(s)) s.open = false; go(secs[i - 1]); };
      if (nx) nx.onclick = function () { if (!isRead(s)) setRead(s, true); if (isDet(s)) s.open = false; go(secs[i + 1]); };
      rb.onclick = function () { setRead(s, !isRead(s)); };
      s._nrRb = rb;
      s.appendChild(f);
      if (isDet(s)) s.addEventListener('toggle', function () { if (s.open) put('last.' + key, i); });
    });

    function refresh() {
      var n = 0;
      secs.forEach(function (s) {
        var r = isRead(s); if (r) n++;
        if (s._nrLink) s._nrLink.classList.toggle('rd', r);
        if (s._nrRb) { s._nrRb.className = 'nrB rdB' + (r ? ' rdOn' : ''); s._nrRb.innerHTML = r ? '&#10003; Read' : 'Mark as read'; }
      });
      bar.querySelector('.nrN').textContent = n;
      var p = Math.round(n / secs.length * 100);
      bar.querySelector('.nrTrack i').style.width = p + '%';
      bar.querySelector('.nrPct').textContent = p + '%';
    }
    /* the widgets' own badges change .done; keep the reader in sync */
    var mo = new MutationObserver(function () { refresh(); });
    secs.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ['class'] }); });
    refresh();

    /* continue where you left off */
    var last = get('last.' + key, -1);
    if (last > 0 && secs[last]) {
      var cont = bar.querySelector('.nrCont'); cont.hidden = false;
      cont.innerHTML = '<span>Continue where you left off:</span>';
      var cb = h('button', 'nrB');
      cb.textContent = '\u25b6 ' + title(secs[last]).slice(0, 60);
      cb.type = 'button'; cb.onclick = function () { go(secs[last]); cont.hidden = true; topOff(); };
      cont.appendChild(cb);
    }

    /* current section tracking (cheap: one pass per animation frame while scrolling) */
    var curSec = null, ticking = false;
    function track() {
      ticking = false;
      if (!group.isConnected) return;
      var gb = group.getBoundingClientRect();
      if (gb.bottom < 0 || gb.top > window.innerHeight) return;
      var lim = (parseFloat(getComputedStyle(group).getPropertyValue('--nrTop')) || 90) + 40, best = secs[0];
      for (var i = 0; i < secs.length; i++) {
        if (secs[i].style.display === 'none') continue;
        if (secs[i].getBoundingClientRect().top <= lim) best = secs[i]; else break;
      }
      if (best === curSec) return;
      curSec = best;
      links.forEach(function (a) { a.classList.toggle('cur', a._sec === best); });
      if (best && best._nrLink && toc.scrollHeight > toc.clientHeight) {
        var a = best._nrLink, r = a.offsetTop - toc.scrollTop;
        if (r < 0 || r > toc.clientHeight - 30) toc.scrollTop = a.offsetTop - toc.clientHeight / 2;
      }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(track); } }, { passive: true });
    track();

    /* buttons */
    var all = bar.querySelector('.nrAll');
    if (all) all.onclick = function () {
      var open = !secs.filter(isDet).every(function (s) { return s.open; });
      secs.forEach(function (s) { if (isDet(s)) s.open = open; });
      all.querySelector('.lb').textContent = open ? 'Close all' : 'Open all';
    };
    var secsButton = bar.querySelector('.nrSecs');
    toc.id = 'nr-toc-' + (++nextTocId);
    secsButton.setAttribute('aria-label', 'Sections');
    secsButton.setAttribute('aria-controls', toc.id);
    function reflectSections() {
      var expanded = tocWide.matches ? lay.classList.contains('toc') : toc.classList.contains('drop');
      secsButton.setAttribute('aria-expanded', String(expanded));
      secsButton.classList.toggle('on', expanded);
    }
    function resetSectionPlacement() {
      toc.classList.remove('drop');
      if (toc.parentNode !== lay) lay.insertBefore(toc, main);
      reflectSections();
    }
    function toggleDrop(on) {
      if (tocWide.matches) {
        lay.classList.toggle('toc');
        put('toc', lay.classList.contains('toc'));
      } else {
        if (on === undefined) on = !toc.classList.contains('drop');
        toc.classList.toggle('drop', on);
        if (on) bar.after(toc); else lay.insertBefore(toc, main);
      }
      reflectSections();
    }
    if (get('toc', true) === false) lay.classList.remove('toc');
    resetSectionPlacement();
    secsButton.onclick = function () { toggleDrop(); };
    bar.querySelector('.nrSm').onclick = function () { size = Math.max(12.5, size - 1); put('size', size); applySize(); };
    bar.querySelector('.nrLg').onclick = function () { size = Math.min(20.5, size + 1); put('size', size); applySize(); };
    bar.querySelector('.nrPr').onclick = function () {
      var wasOpen = secs.map(function (s) { return isDet(s) && s.open; });
      secs.forEach(function (s) { if (isDet(s)) s.open = true; });
      root.classList.add('nrPrinting'); document.body.classList.add('nrPrint');
      var done = function () {
        document.body.classList.remove('nrPrint'); root.classList.remove('nrPrinting');
        secs.forEach(function (s, i) { if (isDet(s)) s.open = wasOpen[i]; });
        window.removeEventListener('afterprint', done);
      };
      window.addEventListener('afterprint', done);
      setTimeout(function () { window.print(); }, 60);
    };

    /* find in notes */
    var ranges = [], at = -1, marks = [];
    function clearFind() {
      if (HL) { CSS.highlights.delete('nr-hit'); CSS.highlights.delete('nr-now'); }
      marks.forEach(function (m) { var t = document.createTextNode(m.textContent); if (m.parentNode) m.parentNode.replaceChild(t, m); });
      if (marks.length) main.normalize();
      marks = []; ranges = []; at = -1;
      secs.forEach(function (s) { s.style.display = ''; });
      links.forEach(function (a) { a.classList.remove('hit', 'miss'); a.removeAttribute('data-hits'); });
      cnt.textContent = '';
    }
    function find() {
      clearFind();
      var q = inp.value.trim();
      if (q.length < 2) return;
      var lq = q.toLowerCase(), any = 0;
      secs.forEach(function (s) {
        var hits = 0, w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT, {
          acceptNode: function (n) { return n.parentNode.closest('.nrX,.rd,script,style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
        }), n, found = [];
        while ((n = w.nextNode())) {
          var v = n.nodeValue.toLowerCase(), i = v.indexOf(lq);
          while (i >= 0) { found.push([n, i]); i = v.indexOf(lq, i + lq.length); }
        }
        found.forEach(function (f) {
          if (HL) { var r = new Range(); r.setStart(f[0], f[1]); r.setEnd(f[0], f[1] + q.length); ranges.push({ r: r, s: s }); }
          hits++;
        });
        if (!HL && found.length) {
          for (var k = found.length - 1; k >= 0; k--) {
            var node = found[k][0], i0 = found[k][1];
            var after = node.splitText(i0); after.splitText(q.length);
            var m = h('mark'); m.textContent = after.nodeValue; after.parentNode.replaceChild(m, after);
            marks.unshift(m);
          }
        }
        if (s._nrLink) { s._nrLink.classList.toggle('hit', hits > 0); s._nrLink.classList.toggle('miss', !hits); if (hits) s._nrLink.setAttribute('data-hits', hits); }
        s.style.display = hits ? '' : 'none';
        if (hits && isDet(s)) s.open = true;
        if (hits) any++;
      });
      if (!HL) ranges = marks.map(function (m) { return { m: m, s: m.closest('.ce6Sec') }; });
      if (HL) { var hl = new Highlight(); ranges.forEach(function (x) { hl.add(x.r); }); CSS.highlights.set('nr-hit', hl); }
      cnt.textContent = ranges.length ? (ranges.length + ' in ' + any + ' section' + (any > 1 ? 's' : '')) : 'No match';
      if (ranges.length) step(1, true);
    }
    function step(d, first) {
      if (!ranges.length) return;
      at = first ? 0 : (at + d + ranges.length) % ranges.length;
      var x = ranges[at];
      if (HL) CSS.highlights.set('nr-now', new Highlight(x.r));
      else { marks.forEach(function (m) { m.classList.remove('nrNow'); }); x.m.classList.add('nrNow'); }
      var rect = (x.r || x.m).getBoundingClientRect();
      var y = rect.top + window.scrollY - window.innerHeight / 3;
      window.scrollTo({ top: y, behavior: first ? 'auto' : 'smooth' });
      cnt.textContent = (at + 1) + ' / ' + ranges.length;
    }
    var tmr;
    inp.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(find, 200); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); if (!ranges.length) find(); else step(e.shiftKey ? -1 : 1); }
      if (e.key === 'Escape') { inp.value = ''; clearFind(); inp.blur(); }
    });
    bar.querySelector('.nrUp').onclick = function (e) { e.preventDefault(); step(-1); };
    bar.querySelector('.nrDn').onclick = function (e) { e.preventDefault(); step(1); };

    var hint = h('div', 'nrHint', '<kbd>/</kbd> find &nbsp; <kbd>j</kbd>/<kbd>k</kbd> next/previous section &nbsp; <kbd>m</kbd> mark read');
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) bar.appendChild(hint);
    if (window.ResizeObserver) new ResizeObserver(topOff).observe(bar);

    readers.push({ scope: scope, secs: secs, inp: inp, go: go, setRead: setRead, isRead: isRead, resetSectionPlacement: resetSectionPlacement });
  }

  /* ---------- keyboard: acts on the reader currently on screen ---------- */
  var readers = [];
  function placeSectionsOnResize() {
    readers.forEach(function (r) { if (r.scope.isConnected) r.resetSectionPlacement(); });
  }
  if (tocWide.addEventListener) tocWide.addEventListener('change', placeSectionsOnResize);
  else if (tocWide.addListener) tocWide.addListener(placeSectionsOnResize);
  function active() {
    for (var i = 0; i < readers.length; i++) {
      var r = readers[i]; if (!r.scope.isConnected) continue;
      var b = r.scope.getBoundingClientRect();
      if (b.top < window.innerHeight * 0.6 && b.bottom > window.innerHeight * 0.3 && r.scope.offsetParent) return r;
    }
    return null;
  }
  function currentIdx(r) {
    var best = 0, bt = -Infinity;
    r.secs.forEach(function (s, i) { var t = s.getBoundingClientRect().top; if (t <= 140 && t > bt) { bt = t; best = i; } });
    return best;
  }
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var r = active(); if (!r) return;
    if (e.key === '/') { e.preventDefault(); r.inp.focus(); r.inp.select(); }
    else if (e.key === 'j' || e.key === 'k') {
      var i = currentIdx(r) + (e.key === 'j' ? 1 : -1);
      if (r.secs[i]) { e.preventDefault(); r.go(r.secs[i]); }
    } else if (e.key === 'm') { var s = r.secs[currentIdx(r)]; if (s) { e.preventDefault(); r.setRead(s, !r.isRead(s)); } }
  });

  /* ---------- find note groups as the studios render them ---------- */
  var pending = false;
  function scan() {
    pending = false;
    var seen = new Set();
    document.querySelectorAll('.ce6Sec').forEach(function (s) {
      var g = s.parentNode; if (!g || seen.has(g) || g.dataset.nr || g.closest('[data-nr]')) return; seen.add(g);
      try { enhance(g); } catch (e) { if (window.console) console.warn('notes reader', e); }
    });
  }
  function queue() { if (!pending) { pending = true; (window.requestIdleCallback || setTimeout)(scan, { timeout: 400 }); } }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var a = ms[i].addedNodes;
      for (var j = 0; j < a.length; j++) {
        var n = a[j];
        if (n.nodeType === 1 && (n.classList.contains('ce6Sec') || (n.querySelector && n.querySelector('.ce6Sec')))) { queue(); return; }
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  queue();
})();
