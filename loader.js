/* BMSOM loader: validate the current Apps Script page before rendering;
   render cached HTML only after verified site access. */
(function () {
  'use strict';
  var CACHE_NAME = 'bmsom-page-access-v2';
  var CACHE_KEY = 'bmsom-page-cache';

  function openCache() {
    try { return window.caches ? caches.open(CACHE_NAME) : Promise.resolve(null); }
    catch (e) { return Promise.resolve(null); }
  }

  function readCached() {
    return openCache().then(function (cache) {
      if (!cache) return null;
      return cache.match(CACHE_KEY).then(function (res) {
        if (!res) return null;
        var hash = res.headers.get('x-bmsom-hash') || '';
        return res.text().then(function (html) { return html ? { hash: hash, html: html } : null; });
      });
    }).catch(function () { return null; });
  }

  function saveCached(hash, html) {
    return openCache().then(function (cache) {
      if (!cache) return;
      return cache.put(CACHE_KEY, new Response(html, {
        headers: { 'Content-Type': 'text/html;charset=utf-8', 'x-bmsom-hash': hash }
      }));
    }).catch(function () {});
  }

  function fetchFresh(knownHash) {
    return window.__bmsomCallServer('getBmsomPageBundle', [knownHash || '']);
  }

  // Older Apps Script bundles only render one level of nested note bullets.
  function supportNestedNoteBullets(html) {
    var oldRenderer = "else if(type==='bullets'||type==='numbered'){var list=el(type==='bullets'?'ul':'ol');(c.items||[]).forEach(function(v){var item=el('li');if(v&&Array.isArray(v.children)){var label=el('strong');rich(label,v.label);item.appendChild(label);var nested=el('ul');v.children.forEach(function(text){var detail=el('li');rich(detail,text);nested.appendChild(detail);});item.appendChild(nested);}else rich(item,v);list.appendChild(item);});root.appendChild(list);}";
    var newRenderer = "else if(type==='bullets'||type==='numbered'){\n   function appendItems(list, values){\n    values.forEach(function(value){\n     var item=el('li');\n     if(value && Array.isArray(value.children)){\n      var label=el('strong');\n      rich(label,value.label);\n      item.appendChild(label);\n      var nested=el('ul');\n      appendItems(nested,value.children);\n      item.appendChild(nested);\n     }else{\n      rich(item,value && typeof value==='object' && !Array.isArray(value) ? [value] : value);\n     }\n     list.appendChild(item);\n    });\n   }\n   var list=el(type==='bullets'?'ul':'ol');\n   appendItems(list,c.items||[]);\n   root.appendChild(list);\n  }";
    return html.replace(oldRenderer, function () { return newRenderer; });
  }

  function render(html, hash, checkForUpdate) {
    html = supportNestedNoteBullets(html);
    html = /<title[^>]*>[\s\S]*?<\/title>/i.test(html) ? html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, '<title>bmsom-sbr</title>') : html;
    var inject = '<script src="bridge.js?v=sbr-51"><\/script>' +
      '<script src="/music.js?v=sbr" defer><\/script>' +
      '<script src="/microbiology-reviewer-link.js?v=samplex" defer><\/script>' +
      '<script src="/samplex-repeat-evidence.js?v=2" defer><\/script>' +
      '<script src="/samplex-hub.js?v=346-sbr" defer><\/script>' +
      '<script src="/lesson-notes.js?v=117-sbr" defer><\/script>' +
      '<script src="/year3-hub.js?v=13" defer><\/script>' +
      '<script src="/bmsom-study-tips.js?v=3" defer><\/script>' +
      '<script src="/usmle-hub.js?v=581-sbr" defer><\/script>' +
      '<script src="/grade-hub.js?v=7" defer><\/script>' +
      '<script src="/practice-bank.js?v=2" defer><\/script>' +
      '<script src="/notes-reader.js?v=7" defer><\/script>' +
      '<script src="/speed.js?v=9" defer><\/script>' +
      '<script src="/ui-fixes.js?v=11-sbr" defer><\/script>' +
      '<script src="/stem-format.js?v=1" defer><\/script>' +
      '<script src="/owner-lock.js?v=1" defer><\/script>' +
      '<script src="/christmas.js?v=5" defer><\/script>' +
      '<style>#home .homeHeader{display:none!important}#home .samplexTrends .samplexTrendHelp{display:none}#home .homeSubjects>h3,#bmsomRecentLessons,#bmsomFinalsOpen,#savedProgressHome,.nrCont,.bmsomYear2Guide,#home #bmsomGradeLedger,#year3 .year3Tools a.year3Guide[href$="#year-3"]{display:none!important}#homeSubjectGrid{display:block!important;height:0!important;min-height:0!important;overflow:hidden!important;margin:0!important;padding:0!important;border:0!important;opacity:0;pointer-events:none}html:not(.lnReady) #home>:not(.homeHeader){visibility:hidden}html:not(.lnReady) .brandBar{visibility:hidden}.krLaunchWrap,#photoCollageHome,.lnHeroTab[data-k="kr"],#year3>:not(#sxHub):not(.sxYearBar){display:none!important}</style>' +
      '<script>setTimeout(function(){document.documentElement.classList.add("lnReady")},6000);<\/script>' +
      '<script>window.__BMSOM_PAGE_HASH=' + JSON.stringify(hash) + ';<\/script>';
    if (checkForUpdate) {
      inject += '<script>addEventListener("load",function(){setTimeout(function(){' +
        'window.__bmsomCheckForUpdate&&window.__bmsomCheckForUpdate();},5000);});<\/script>' +
        '<script src="loader.js?v=sbr-78" data-role="updater"><\/script>';
    }
    var out = /<head[^>]*>/i.test(html)
      ? html.replace(/<head[^>]*>/i, function (m) { return m + inject; })
      : inject + html;
    document.open();
    document.write(out);
    document.close();
  }

  function showStatus(text) {
    var el = document.getElementById('bmsom-boot-status');
    if (el) el.textContent = text;
  }

  // When loaded again inside the rendered page, only provide the update check.
  var me = document.currentScript;
  if (me && me.getAttribute('data-role') === 'updater') {
    window.__bmsomCheckForUpdate = function () {
      var known = window.__BMSOM_PAGE_HASH || '';
      fetchFresh(known).then(function (res) {
        if (!res || res.unchanged || !res.html) return;
        return saveCached(res.hash, res.html).then(function () {
          var t = document.createElement('div');
          t.textContent = 'The site was updated. Reload to get the new version.';
          t.setAttribute('role', 'status');
          t.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);' +
            'background:#222;color:#fff;padding:10px 16px;border-radius:10px;font:14px system-ui,sans-serif;' +
            'z-index:2147483647;box-shadow:0 4px 18px rgba(0,0,0,.3);cursor:pointer';
          t.onclick = function () { location.reload(); };
          document.body.appendChild(t);
          setTimeout(function () { t.remove(); }, 12000);
        });
      }).catch(function () {});
    };
    return;
  }

  // Validate the cached application bundle before rendering it. An old
  // cached frontend can otherwise retain outdated quiz-loading logic.
  // Never render the cached application unless the server confirms site access.
  readCached().then(function (cached) {
    showStatus(cached ? 'Checking for the latest bmsom-sbr…' : 'Loading bmsom-sbr for the first time…');
    return fetchFresh(cached ? cached.hash : '').then(function (res) {
      if (res && res.unchanged && cached) {
        render(cached.html, cached.hash, true);
        return;
      }
      if (!res || !res.html) throw new Error('The server sent an empty page.');
      return saveCached(res.hash, res.html).then(function () { render(res.html, res.hash, true); });
    });
  }).catch(function (err) {
    showStatus('Could not load bmsom-sbr: ' + ((err && err.message) || err) + '. Check your connection and reload.');
  });
})();
