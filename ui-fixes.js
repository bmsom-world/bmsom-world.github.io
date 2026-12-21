/* BMSOM World: small layout fixes that sit on top of the main page.
   Floating buttons (music, Friends · Map, the save pills) stay in the screen
   corners and used to cover answer choices while reading. They now slide out
   of the way while you scroll down and come back when you scroll up or reach
   the end of the page. A save that failed is never hidden. */
(function () {
  'use strict';
  if (window.__bmsomUiFixes) return; window.__bmsomUiFixes = true;
  var FLOAT = '#mmFriendsControls,#bmw-radio .bmw-launch,#bmsomSyncPill:not(.sp-failed),#sxSavePending,#usSavePending';
  var css = [
    FLOAT.split(',').map(function (s) { return s; }).join(',') + '{transition:transform .25s ease,opacity .25s ease}',
    'body.bmFloatAway ' + FLOAT.split(',').join(',body.bmFloatAway ') + '{transform:translateY(140%)!important;opacity:0!important;pointer-events:none!important}',
    /* The music button sat on top of the start of the Friends · Map pill. */
    '#bmw-radio .bmw-launch{bottom:calc(70px + env(safe-area-inset-bottom,0px))!important}',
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
