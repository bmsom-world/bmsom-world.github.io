/* BMSOM World: Christmas look for the banner (Santa hats on the batch photo, light snow, string lights).
   It only adds a layer on top of the banner; the photo itself is untouched.
   On from Dec 1 to Jan 6. localStorage bmsomXmas = 'off' or 'on' overrides the dates. */
(function () {
  'use strict';
  if (window.__bmsomXmas) return; window.__bmsomXmas = true;
  function enabled() {
    try { var o = localStorage.getItem('bmsomXmas'); if (o === 'off') return false; if (o === 'on') return true; } catch (e) {}
    var d = new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  }
  if (!enabled()) return;

  /* Each head: [x as a share of the photo width, top of the head measured from the photo's middle
     as a share of the photo width, head width as a share of the photo width, tilt in degrees]. */
  var HEADS = [
    [0.4985, -0.0819, 0.0358, -12],
    [0.5461, -0.0488, 0.0338, 10],
    [0.6043, -0.0590, 0.0338, -8],
    [0.6641, -0.0640, 0.0338, 12],
    [0.7097, -0.0542, 0.0328, -10],
    [0.7737, -0.0884, 0.0389, 9],
    [0.3561, -0.0130, 0.0624, -16, 'o']   /* lying down: measured on his own overlay picture */
  ];
  var HAT = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs><linearGradient id="xmR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ef3b3b"/><stop offset="1" stop-color="#a50f1d"/></linearGradient>' +
    '<radialGradient id="xmW" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dcdfe6"/></radialGradient></defs>' +
    '<path d="M13 80 Q24 30 60 15 Q84 7 91 30 Q80 26 72 36 Q80 58 87 80 Z" fill="url(#xmR)"/>' +
    '<path d="M60 15 Q84 7 91 30 Q83 27 76 31 Q72 20 60 15 Z" fill="#000" opacity=".12"/>' +
    '<circle cx="90" cy="32" r="9.5" fill="url(#xmW)"/>' +
    '<rect x="5" y="71" width="90" height="19" rx="9.5" fill="url(#xmW)"/>' +
    '<rect x="5" y="83" width="90" height="7" rx="3.5" fill="#000" opacity=".07"/></svg>';

  var css = [
    '#home .homeHeader.xmOn{position:relative}',
    '.xmLayer{position:absolute;inset:0;pointer-events:none;z-index:30;overflow:hidden;border-radius:inherit}',
    '.xmHat{position:absolute;transform-origin:50% 90%;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}',
    '.xmHat svg{display:block;width:100%;height:auto}',
    '.xmSnow{position:absolute;inset:0;width:100%;height:100%}',
    '.xmLights{position:absolute;left:0;right:0;top:0;height:18px;background:' +
      'radial-gradient(circle at 12px 11px,#ff5a5a 0 3.5px,transparent 4.5px),' +
      'radial-gradient(circle at 36px 13px,#ffd65a 0 3.5px,transparent 4.5px),' +
      'radial-gradient(circle at 60px 11px,#5adf8a 0 3.5px,transparent 4.5px),' +
      'radial-gradient(circle at 84px 13px,#6ab8ff 0 3.5px,transparent 4.5px),' +
      'radial-gradient(ellipse 60px 8px at 48px 3px,transparent 6px,rgba(40,60,40,.9) 6.5px,transparent 8px);' +
      'background-size:96px 18px;background-repeat:repeat-x;filter:drop-shadow(0 0 3px rgba(255,230,160,.65));animation:xmTw 2.4s ease-in-out infinite alternate}',
    '@keyframes xmTw{from{opacity:.75}to{opacity:1}}',
    '.xmBadge{position:absolute;top:14px;right:14px;z-index:41;pointer-events:none;font:700 11.5px/1 system-ui,-apple-system,sans-serif;letter-spacing:.03em;color:#fff5dc;background:linear-gradient(135deg,#b3162a,#7c0d1c);border:1px solid rgba(255,215,140,.7);border-radius:14px;padding:5px 10px;box-shadow:0 2px 8px rgba(0,0,0,.45)}',
    '@media (max-width:640px){.xmBadge{top:10px;right:10px;font-size:10.5px;padding:4px 8px}.xmLights{transform:scale(.8);transform-origin:top left;width:125%}}',
    '@media (prefers-reduced-motion:reduce){.xmLights{animation:none}}'
  ].join('');

  var hdr, layer, hats = [], canvas, flakes = [], raf = 0, visible = true, still = false;
  try { still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* How the photo is drawn: background-size cover. Measured on the live site: height is about 0.326 of
     the width, and it is anchored about two thirds from the left. Read from the page when possible. */
  var PHOTO = { a: 0.326, px: 0.667, py: 0.5, el: null };
  function readPhoto() {
    var c = [hdr].concat([].slice.call(hdr.querySelectorAll('*'), 0, 60));
    var pick = function (cs, el) {
      var m = /url\(["']?([^"')]+)["']?\)/.exec(cs.backgroundImage || '');
      if (!m || !/cover/.test(cs.backgroundSize || '')) return false;
      var pos = (cs.backgroundPosition || '').split(',')[0].trim().split(/\s+/);
      var pc = function (v, d) { if (!v) return d; if (/%$/.test(v)) return parseFloat(v) / 100; return { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 }[v] != null ? { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 }[v] : d; };
      PHOTO.px = pc(pos[0], PHOTO.px); PHOTO.py = pc(pos[1], 0.5); PHOTO.el = el;
      var im = new Image(); im.onload = function () { if (im.naturalWidth) { PHOTO.a = im.naturalHeight / im.naturalWidth; placeHats(); } }; im.src = m[1];
      return true;
    };
    for (var i = 0; i < c.length; i++) {
      var el = c[i]; if (el.closest && el.closest('.xmLayer')) continue;
      if (el !== hdr && (el.clientWidth < hdr.clientWidth * 0.6 || el.clientHeight < hdr.clientHeight * 0.6)) continue;
      if (pick(getComputedStyle(el), el)) return;
    }
    if (pick(getComputedStyle(hdr, '::before'), hdr)) return;
    pick(getComputedStyle(hdr, '::after'), hdr);
  }
  /* where an object-fit:cover picture really draws its image, in the banner's own coordinates */
  function mapImg(img) {
    if (!img || !img.naturalWidth || !img.offsetParent) return null;
    var hr = hdr.getBoundingClientRect(), r = img.getBoundingClientRect(), cs = getComputedStyle(img);
    if (!r.width || !r.height) return null;
    var a = img.naturalHeight / img.naturalWidth, Wr = Math.max(r.width, r.height / a), Hr = Wr * a;
    var pos = (cs.objectPosition || '50% 50%').split(/\s+/), pc = function (v) { return /%$/.test(v || '') ? parseFloat(v) / 100 : 0.5; };
    return { left: r.left - hr.left - hdr.clientLeft + (r.width - Wr) * pc(pos[0]), top: r.top - hr.top - hdr.clientTop + (r.height - Hr) * pc(pos[1]), Wr: Wr, Hr: Hr };
  }
  function placeHats() {
    if (!hdr || !layer) return;
    var W = hdr.clientWidth, H = hdr.clientHeight;
    if (!W || !H) return;
    var ox = 0, oy = 0, bw = W, bh = H;
    if (PHOTO.el && PHOTO.el !== hdr) { var hr = hdr.getBoundingClientRect(), pr = PHOTO.el.getBoundingClientRect(); ox = pr.left - hr.left - hdr.clientLeft; oy = pr.top - hr.top - hdr.clientTop; bw = pr.width; bh = pr.height; }
    var Wr0 = Math.max(bw, bh / PHOTO.a), Hr0 = Wr0 * PHOTO.a;
    var fallback = { left: ox + (bw - Wr0) * PHOTO.px, top: oy + (bh - Hr0) * PHOTO.py, Wr: Wr0, Hr: Hr0 };
    var main = mapImg(hdr.querySelector('img.heroSchool:not(.bmsomDavidPortraitOverlay)')) || fallback;
    var over = mapImg(hdr.querySelector('img.bmsomDavidPortraitOverlay'));
    HEADS.forEach(function (h, i) {
      var el = hats[i], m = h[4] === 'o' ? over : main;
      if (!m) { el.style.display = 'none'; return; }
      var w = h[2] * m.Wr, hw = w * 1.3;
      var x = m.left + h[0] * m.Wr, top = m.top + m.Hr / 2 + h[1] * m.Wr;
      el.style.width = hw.toFixed(1) + 'px';
      el.style.left = (x - hw / 2 + w * 0.08).toFixed(1) + 'px';
      /* the brim's bottom edge rests just into the top of the hair, so the face stays clear */
      el.style.top = (top + w * 0.06 - hw * 0.90).toFixed(1) + 'px';
      el.style.transform = 'rotate(' + h[3] + 'deg)';
      el.style.display = (x < -w || x > W + w) ? 'none' : '';
    });
    if (canvas) {
      var r = window.devicePixelRatio || 1;
      canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
      var n = Math.round(Math.min(70, Math.max(24, W / 16)));
      while (flakes.length < n) flakes.push(newFlake(W, H, true));
      flakes.length = n;
      if (still) drawSnow();
    }
  }
  function newFlake(W, H, anywhere) {
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: 0.8 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.6, s: Math.random() * 6.28, a: 0.45 + Math.random() * 0.45 };
  }
  function drawSnow() {
    var W = hdr.clientWidth, H = hdr.clientHeight, ctx = canvas.getContext('2d'), r = window.devicePixelRatio || 1;
    ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, W, H);
    flakes.forEach(function (f) {
      if (!still) { f.y += f.v; f.s += 0.02; f.x += Math.sin(f.s) * 0.35; if (f.y > H + 4) { var g = newFlake(W, H, false); f.x = g.x; f.y = g.y; f.r = g.r; f.v = g.v; } }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')'; ctx.fill();
    });
  }
  function loop() { raf = 0; if (!visible || document.hidden) return; drawSnow(); raf = requestAnimationFrame(loop); }
  function wake() { if (!still && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop); }

  /* ?xmdebug=1 lists what the banner is made of, to line the hats up */
  function debugDump() {
    if (!/[?&]xmdebug=1/.test(location.search) || !hdr) return;
    var hr = hdr.getBoundingClientRect(), out = ['hdr ' + Math.round(hr.left) + ',' + Math.round(hr.top) + ' ' + Math.round(hr.width) + 'x' + Math.round(hr.height) + ' photo a=' + PHOTO.a.toFixed(3) + ' px=' + PHOTO.px + ' el=' + (PHOTO.el ? (PHOTO.el.tagName + '.' + PHOTO.el.className) : '-')];
    [].forEach.call(hdr.querySelectorAll('*'), function (el) {
      if (el.closest('.xmLayer')) return;
      var cs = getComputedStyle(el), r = el.getBoundingClientRect();
      var bg = /url\(/.test(cs.backgroundImage) ? ' bg:' + cs.backgroundSize + '/' + cs.backgroundPosition : '';
      if (el.tagName === 'IMG' || el.tagName === 'CANVAS' || el.tagName === 'svg' || bg) out.push(el.tagName + '.' + String(el.className && el.className.baseVal != null ? el.className.baseVal : el.className).slice(0, 40) + ' ' + Math.round(r.left - hr.left) + ',' + Math.round(r.top - hr.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + bg + (el.naturalWidth ? ' n=' + el.naturalWidth + 'x' + el.naturalHeight : '') + ' fit=' + cs.objectFit + '/' + cs.objectPosition);
    });
    ['::before', '::after'].forEach(function (ps) { var cs = getComputedStyle(hdr, ps); if (/url\(/.test(cs.backgroundImage)) out.push('hdr' + ps + ' bg:' + cs.backgroundSize + '/' + cs.backgroundPosition); });
    var d = document.getElementById('xmDebug') || document.body.appendChild(Object.assign(document.createElement('pre'), { id: 'xmDebug' }));
    d.style.cssText = 'position:fixed;left:0;bottom:0;z-index:2147483647;max-height:40vh;overflow:auto;background:#000;color:#0f0;font:11px monospace;margin:0;padding:6px;white-space:pre-wrap';
    d.textContent = out.join('\n');
  }
  function mount() {
    var h = document.querySelector('#home .homeHeader');
    if (!h) return false;
    if (h === hdr && layer && layer.isConnected) return true;
    hdr = h; hdr.classList.add('xmOn');
    if (!document.getElementById('xmCss')) { var st = document.createElement('style'); st.id = 'xmCss'; st.textContent = css; document.head.appendChild(st); }
    layer = document.createElement('div'); layer.className = 'xmLayer'; layer.setAttribute('aria-hidden', 'true');
    canvas = document.createElement('canvas'); canvas.className = 'xmSnow'; layer.appendChild(canvas);
    var lights = document.createElement('div'); lights.className = 'xmLights'; layer.appendChild(lights);
    hats = HEADS.map(function () { var d = document.createElement('div'); d.className = 'xmHat'; d.innerHTML = HAT; layer.appendChild(d); return d; });
    hdr.appendChild(layer);
    try { readPhoto(); } catch (e) {}
    [].forEach.call(hdr.querySelectorAll('img'), function (im) { if (!im.complete) im.addEventListener('load', placeHats); });
    setTimeout(debugDump, 2500);
    if (!hdr.querySelector('.xmBadge')) { var b = document.createElement('div'); b.className = 'xmBadge'; b.textContent = '\uD83C\uDF84 Merry Christmas'; hdr.appendChild(b); }
    placeHats();
    if (window.ResizeObserver) new ResizeObserver(placeHats).observe(hdr);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; wake(); }).observe(hdr);
    wake();
    return true;
  }
  window.addEventListener('resize', placeHats);
  document.addEventListener('visibilitychange', wake);
  var tries = 0;
  (function tick() { var ok = mount(); if (!ok || tries < 40) { tries++; setTimeout(tick, ok ? 1500 : 300); } })();
})();
