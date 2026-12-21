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
    /* Question pictures in the main quiz: centred, never wider than the card. */
    '#quiz img:not([class*="Dog"]):not([width="1"]){max-width:100%;height:auto}',
    '@media (prefers-reduced-motion:reduce){' + FLOAT + '{transition:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'bmsomUiFixes'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  var lastY = window.pageYOffset || 0, ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.pageYOffset || 0, d = y - lastY;
      var atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 40;
      if (Math.abs(d) > 6) {
        document.body.classList.toggle('bmFloatAway', d > 0 && y > 120 && !atEnd);
        lastY = y;
      }
      if (atEnd || y < 120) document.body.classList.remove('bmFloatAway');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
})();
