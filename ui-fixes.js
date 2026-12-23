/* BMSOM World: small layout fixes that sit on top of the main page.
   Music and generic sync controls can slide away while reading. Friends · Map
   and the Samplex save-status pills instead stay on the visible bottom edge. */
(function () {
  'use strict';
  if (window.__bmsomUiFixes) return; window.__bmsomUiFixes = true;
  var FLOAT = '#bmw-radio .bmw-launch,#bmsomSyncPill:not(.sp-failed)';
  var DOCK = '#sxSavePending,#usSavePending';
  var css = [
    FLOAT.split(',').map(function (s) { return s; }).join(',') + '{transition:transform .25s ease,opacity .25s ease}',
    'body.bmFloatAway ' + FLOAT.split(',').join(',body.bmFloatAway ') + '{transform:translateY(140%)!important;opacity:0!important;pointer-events:none!important}',
    DOCK + '{bottom:calc(12px + env(safe-area-inset-bottom,0px))!important;translate:0 var(--bm-visible-dock-y,0px)!important}',
    /* Friends · Map no longer floats: in iPad split view and Stage Manager a
       fixed pill landed in the middle of the question. It now sits in its own
       row above the samplex hub (or at the end of the page), so it can never
       cover a question or a button. */
    '#bmFriendsSlot{display:flex;justify-content:flex-end;margin:6px 0 8px}#bmFriendsSlot.bmFriendsTop{margin:0 0 0 8px;align-items:center}',
    '#bmFriendsSlot>#mmFriendsControls{position:relative!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;translate:none!important;transform:none!important;z-index:5!important}',
    /* The music button sat on top of the start of the Friends · Map pill. */
    '#bmw-radio .bmw-launch{bottom:calc(70px + env(safe-area-inset-bottom,0px))!important}',
    /* Keep the generic save note small so it never hides an answer choice. */
    '#bmsomSyncPill{font-size:11px!important;padding:3px 9px!important;line-height:1.4!important;opacity:.9}',
    // On phones the music button sat on top of labels; keep it smaller and faded until touched.
    '@media (max-width:640px){#bmw-radio .bmw-launch{width:38px!important;height:38px!important;left:10px!important;opacity:.55}#bmw-radio .bmw-launch:hover,#bmw-radio .bmw-launch:focus-visible,#bmw-radio .bmw-launch:active{opacity:1}#bmw-radio .bmw-launch svg{width:18px!important;height:18px!important}}',
    /* Question pictures in the main quiz: centred, never wider than the card. */
    '#imageBox{text-align:center}',
    '#imageBox img,#questionImage,.stem img,#referenceImages img{display:block;margin-left:auto!important;margin-right:auto!important;max-width:100%;height:auto}',
    /* Phones: the quiz footer tools (jumpscare, FocusTown, donate, light/dark)
       ran into each other. Show them as one row of icons that scrolls. */
    '@media (max-width:640px){' +
      '.uwBottomBar .uwFooterLeft{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px;min-width:0;flex:1 1 auto;overflow-x:auto;scrollbar-width:none}' +
      '.uwBottomBar .uwFooterLeft::-webkit-scrollbar{display:none}' +
      '.uwBottomBar .uwFooterLeft>*{flex:0 0 auto!important;position:static!important;margin:0!important}' +
      '.uwBottomBar .footerUtilityMain,.uwBottomBar .footerUtilitySub,.uwBottomBar .darkModeButton .footerUtilityText{display:none!important}' +
      '.uwBottomBar .footerUtilityButton{width:auto!important;min-width:40px;padding:6px 9px!important}' +
      '.uwBottomBar .scareControlRow{display:flex;align-items:center;gap:4px}' +
      '.uwBottomBar .scareControlRow>span:first-child{font-size:0!important}' +
      '.uwBottomBar .scareControlRow>span:first-child::before{content:"\\1F631";font-size:16px}' +
      '.uwBottomBar .uiVersionBadge{display:none}' +
    '}',
    '@media (prefers-reduced-motion:reduce){' + FLOAT + '{transition:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'bmsomUiFixes'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  // Hide floating pills while scrolling down, in the page or in an inner
  // scroll area such as the quiz panel; bring them back on scroll up.
  var lastBy = typeof WeakMap === 'function' ? new WeakMap() : null, lastY = 0, ticking = false, pending = null;
  function metrics(t) {
    if (!t || t === document || t === document.documentElement || t === document.body || t === window) {
      return { key: null, y: window.pageYOffset || 0, h: window.innerHeight, full: document.documentElement.scrollHeight };
    }
    return { key: t, y: t.scrollTop || 0, h: t.clientHeight, full: t.scrollHeight };
  }
  function onScroll(e) {
    pending = e && e.target;
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var m = metrics(pending);
      if (m.key && m.full - m.h < 200) return; // ignore small scrollers (tab strips, chips)
      var prev = m.key ? (lastBy && lastBy.has(m.key) ? lastBy.get(m.key) : m.y) : lastY;
      var d = m.y - prev, atEnd = m.h + m.y >= m.full - 40;
      if (Math.abs(d) > 6) {
        document.body.classList.toggle('bmFloatAway', d > 0 && m.y > 120 && !atEnd);
        if (m.key) { if (lastBy) lastBy.set(m.key, m.y); } else lastY = m.y;
      } else if (m.key && lastBy && !lastBy.has(m.key)) lastBy.set(m.key, m.y);
      if (atEnd || m.y < 120) document.body.classList.remove('bmFloatAway');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true, capture: true });

  // Fixed positions can follow the layout viewport or a transformed ancestor
  // in Safari. Correct the measured edge against the visual viewport instead
  // of assuming which fixed containing block the browser selected.
  var vv = window.visualViewport, dockFrame = 0;
  function dockVisible() {
    dockFrame = 0;
    if (window.CSS && window.CSS.supports && !window.CSS.supports('translate', '0 1px')) return;
    var top = vv && isFinite(vv.offsetTop) ? vv.offsetTop : 0;
    var height = vv && vv.height > 0 ? vv.height : (window.innerHeight || document.documentElement.clientHeight);
    if (!height) return;
    var edge = top + height, all = document.querySelectorAll(DOCK);
    for (var i = 0; i < all.length; i++) {
      var el = all[i], rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      var gap = parseFloat(window.getComputedStyle(el).bottom);
      if (!isFinite(gap) || gap < 12) gap = 12;
      if (height < rect.height + gap) continue;
      var delta = edge - gap - rect.bottom;
      if (Math.abs(delta) < 1) continue;
      var scaleY = el.offsetHeight > 0 ? rect.height / el.offsetHeight : 1;
      if (!isFinite(scaleY) || scaleY < .1) scaleY = 1;
      var prev = parseFloat(el.style.getPropertyValue('--bm-visible-dock-y')) || 0;
      /* In iPad split views and Stage Manager windows the visual viewport can
         report a short height, which lifted these pills into the middle of the
         question. Never move them more than 80px from their normal place. */
      var next = Math.max(-80, Math.min(80, Math.round(prev + delta / scaleY)));
      if (isFinite(next) && next !== prev) el.style.setProperty('--bm-visible-dock-y', next + 'px');
    }
  }
  function scheduleDock() {
    if (!dockFrame) dockFrame = requestAnimationFrame(dockVisible);
  }
  window.addEventListener('resize', scheduleDock, { passive: true });
  window.addEventListener('scroll', scheduleDock, { passive: true, capture: true });
  window.addEventListener('pageshow', scheduleDock);
  if (vv && vv.addEventListener) {
    vv.addEventListener('resize', scheduleDock, { passive: true });
    vv.addEventListener('scroll', scheduleDock, { passive: true });
  }
  if (typeof MutationObserver === 'function') {
    new MutationObserver(function (records) {
      for (var r = 0; r < records.length; r++) {
        var added = records[r].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var el = added[j];
          if (el.nodeType === 1 && ((el.matches && el.matches(DOCK)) || (el.querySelector && el.querySelector(DOCK)))) {
            scheduleDock();
            return;
          }
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  scheduleDock();

  function placeFriends() {
    var el = document.getElementById('mmFriendsControls');
    if (!el || !document.body) return;
    var hub = [document.getElementById('sxHub'), document.getElementById('usHub')].filter(function (h) { return h && h.getClientRects().length; })[0];
    var slot = document.getElementById('bmFriendsSlot');
    if (!slot) { slot = document.createElement('div'); slot.id = 'bmFriendsSlot'; }
    var acct = document.querySelector('#bmsomAccountButton.lnAcctTop');
    if (acct && acct.parentNode) { if (acct.nextSibling !== slot) acct.after(slot); slot.classList.add('bmFriendsTop'); }
    else if (hub && hub.parentNode) { if (slot.parentNode !== hub.parentNode || slot.nextSibling !== hub) hub.parentNode.insertBefore(slot, hub); }
    else if (slot.parentNode !== document.body) document.body.appendChild(slot);
    if (el.parentNode !== slot) slot.appendChild(el);
    ['position:relative','left:auto','right:auto','top:auto','bottom:auto','transform:none','translate:none'].forEach(function (d) { var kv = d.split(':'); if (el.style.getPropertyValue(kv[0]) !== kv[1] || el.style.getPropertyPriority(kv[0]) !== 'important') el.style.setProperty(kv[0], kv[1], 'important'); });
  }
  var friendsTimer = null;
  function scheduleFriends() { if (friendsTimer) return; friendsTimer = setTimeout(function () { friendsTimer = null; placeFriends(); }, 80); }
  if (typeof MutationObserver === 'function') new MutationObserver(scheduleFriends).observe(document.documentElement, { childList: true, subtree: true });
  scheduleFriends();
  document.addEventListener('click', scheduleFriends, true);

  // The quiz's strike-out buttons carry the wrong letter in their screen-reader
  // label (row A says "option D"). Relabel each from the answer beside it.
  function fixElimLabels(root) {
    var btns = (root || document).querySelectorAll ? (root || document).querySelectorAll('button[aria-label^="Eliminate option"]') : [];
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i], sib = b.nextElementSibling;
      var lab = sib && sib.getAttribute && sib.getAttribute('aria-label');
      var m = lab && /^Answer ([A-Z])\b/.exec(lab);
      if (m && b.getAttribute('aria-label') !== 'Eliminate option ' + m[1]) b.setAttribute('aria-label', 'Eliminate option ' + m[1]);
    }
  }
  var elimTimer = null;
  function scheduleElim() { if (elimTimer) return; elimTimer = setTimeout(function () { elimTimer = null; fixElimLabels(document); }, 60); }
  if (typeof MutationObserver === 'function') {
    new MutationObserver(scheduleElim).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] });
  }
  scheduleElim();
})();
