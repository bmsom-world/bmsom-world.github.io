/* BMSOM Radio — study playlist player for BMSOM World.
   One slot per lecture. You add the audio (upload a file or paste a link);
   uploads stay in this browser (IndexedDB). A bottom bar keeps playing while
   you use the rest of the site. Loaded with "defer"; does nothing heavy until used. */
(function () {
  'use strict';
  if (window.BMWRadio) return;

  var LIBRARY = {
    pharma: {
      name: 'Pharmacology', short: 'Pharma',
      lectures: [
        ['01', 1, 'Pharmacokinetics'], ['02', 1, 'Pharmacodynamics'],
        ['03', 1, 'Autonomic Nervous System'], ['04', 1, 'Autacoids'],
        ['05', 1, 'Prescription Writing'], ['06', 1, 'NSAIDs, Analgesia and Anesthesia'],
        ['07', 1, 'Anti-Seizure, Anti-Parkinson, Dementia'], ['08', 1, 'Psychopharmacology Drugs'],
        ['09', 2, 'Respiratory Drugs'], ['10.1', 2, 'Adrenocorticosteroids'],
        ['10.2', 2, 'DMARDs'], ['10.3', 2, 'Anti-Gout'], ['11', 2, 'Diuretics'],
        ['12', 2, 'Antihypertensives'],
        ['13', 2, 'Antianginals, Antiplatelets, Fibrinolytics, Anticoagulants, Antihyperlipidemics'],
        ['14.1', 2, 'Drugs for Heart Failure'], ['14.2', 2, 'Anti-Arrhythmic Drugs'],
        ['15', 3, 'Generalities of Antibiotic Therapy'], ['16', 3, 'Specific Antimicrobials'],
        ['17', 3, 'Anti-Mycobacterials, Anti-Fungals'], ['18', 3, 'Antivirals'],
        ['19', 3, 'Antimalarials, Antiprotozoals, Antihelmintics'], ['20', 3, 'Antineoplastic Agents'],
        ['21', 4, 'GI Drugs & Pharmaconutrition'],
        ['22', 4, 'Thyroid Hormones, Anti-Thyroid & Anti-Osteoporosis Agents'],
        ['23', 4, 'Pancreatic Hormones and Anti-Diabetic Drugs'], ['24', 4, 'Gonadal Pharmacology'],
        ['25', 4, 'Developmental Pharmacology'], ['26', 4, 'Toxicology'],
        ['27', 4, 'Dermatologicals & ADRs']
      ]
    },
    soon: ['Pathology', 'Microbiology', 'Pediatrics', 'OB-GYN', 'Psychiatry']
  };

  var tracks = LIBRARY.pharma.lectures.map(function (l) {
    return { id: 'pharma-' + l[0], n: l[0], shift: l[1], lec: l[2], subject: 'pharma' };
  });
  var byId = {}; tracks.forEach(function (t) { byId[t.id] = t; });

  /* ---------- storage ---------- */
  var LS = 'bmw-radio-state';
  function loadState() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function saveState() {
    try {
      localStorage.setItem(LS, JSON.stringify({
        id: cur && cur.id, t: audio ? Math.floor(audio.currentTime || 0) : 0,
        vol: audio ? audio.volume : 1, shuffle: shuffle, repeat: repeat, mini: mini
      }));
    } catch (e) {}
  }
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('bmw-radio', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('audio'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function dbOp(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction('audio', mode), st = tx.objectStore('audio'), out;
        var q = fn(st); if (q) q.onsuccess = function () { out = q.result; };
        tx.oncomplete = function () { res(out); };
        tx.onerror = tx.onabort = function () { rej(tx.error); };
      });
    });
  }
  var sources = {}; // id -> {kind:'file'|'link', name, url?}
  var sourcesLoaded = null;
  function loadSources() {
    if (sourcesLoaded) return sourcesLoaded;
    sourcesLoaded = dbOp('readonly', function (st) { return st.getAll(); }).then(function (rows) {
      (rows || []).forEach(function (r) { if (r && r.id) sources[r.id] = { kind: r.kind, name: r.name, url: r.url }; });
    }).catch(function () {});
    return sourcesLoaded;
  }
  function getSourceUrl(id) {
    return dbOp('readonly', function (st) { return st.get(id); }).then(function (r) {
      if (!r) return null;
      if (r.kind === 'file' && r.blob) return URL.createObjectURL(r.blob);
      return r.url || null;
    });
  }
  function putFile(id, file) {
    return dbOp('readwrite', function (st) {
      return st.put({ id: id, kind: 'file', name: file.name, blob: file }, id);
    }).then(function () { sources[id] = { kind: 'file', name: file.name }; });
  }
  function putLink(id, url) {
    return dbOp('readwrite', function (st) {
      return st.put({ id: id, kind: 'link', name: url, url: url }, id);
    }).then(function () { sources[id] = { kind: 'link', name: url, url: url }; });
  }
  function removeSource(id) {
    return dbOp('readwrite', function (st) { return st.delete(id); }).then(function () { delete sources[id]; });
  }

  // Turn common share links into something an <audio> tag can play.
  function normalizeLink(u) {
    u = String(u || '').trim();
    if (!/^https?:\/\//i.test(u)) return null;
    var m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{20,})/);
    if (m) return 'https://drive.google.com/uc?export=download&id=' + m[1];
    m = u.match(/suno\.(?:com|ai)\/song\/([0-9a-f-]{36})/i);
    if (m) return 'https://cdn1.suno.ai/' + m[1] + '.mp3';
    m = u.match(/dropbox\.com\/.+/);
    if (m) return u.replace(/[?&]dl=0/, '').replace('www.dropbox.com', 'dl.dropboxusercontent.com');
    return u;
  }

  /* ---------- player state ---------- */
  var audio = null, cur = null, curUrl = null, shuffle = false, repeat = 'all', mini = false;
  var root, bar, page, launcher, built = false;

  function playable() { return tracks.filter(function (t) { return sources[t.id]; }); }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'metadata';
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('play', render);
    audio.addEventListener('pause', function () { render(); saveState(); });
    audio.addEventListener('ended', function () {
      if (repeat === 'one') { audio.currentTime = 0; audio.play(); } else next(true);
    });
    audio.addEventListener('error', function () {
      toast(cur ? 'Could not play “' + cur.lec + '”. If it is a link, it may not allow direct playback — try uploading the file instead.' : 'Could not play that audio.');
      render();
    });
    audio.addEventListener('loadedmetadata', render);
    var st = loadState();
    if (typeof st.vol === 'number') audio.volume = st.vol;
    return audio;
  }

  function load(t, autoplay, startAt) {
    ensureAudio();
    return getSourceUrl(t.id).then(function (url) {
      if (!url) { toast('Add a song to “' + t.lec + '” first.'); return; }
      if (curUrl && curUrl.indexOf('blob:') === 0) URL.revokeObjectURL(curUrl);
      cur = t; curUrl = url; audio.src = url;
      if (startAt) {
        var seek = function () { audio.currentTime = startAt; audio.removeEventListener('loadedmetadata', seek); };
        audio.addEventListener('loadedmetadata', seek);
      }
      setMediaSession();
      saveState(); render();
      if (autoplay) return audio.play().catch(function () {});
    });
  }

  function playId(id) { var t = byId[id]; if (!t) return; if (cur && cur.id === id && audio) return toggle(); load(t, true); }
  function toggle() {
    if (!cur) { var list = playable(); if (list.length) load(list[0], true); else openPage(); return; }
    ensureAudio();
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
  }
  function step(dir, auto) {
    var list = playable(); if (!list.length) return;
    var i = cur ? list.indexOf(list.filter(function (t) { return t.id === cur.id; })[0]) : -1;
    var j;
    if (shuffle && list.length > 1) { do { j = Math.floor(Math.random() * list.length); } while (j === i); }
    else {
      j = i + dir;
      if (j >= list.length) { if (auto && repeat === 'off') { audio.pause(); return; } j = 0; }
      if (j < 0) j = list.length - 1;
    }
    load(list[j], true);
  }
  function next(auto) { step(1, auto); }
  function prev() { if (audio && audio.currentTime > 3) { audio.currentTime = 0; return; } step(-1); }

  function setMediaSession() {
    if (!('mediaSession' in navigator) || !cur) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: cur.lec, artist: 'BMSOM Radio · ' + LIBRARY[cur.subject].short + ' ' + cur.n, album: LIBRARY[cur.subject].name
      });
      navigator.mediaSession.setActionHandler('play', function () { audio.play(); });
      navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { next(); });
      navigator.mediaSession.setActionHandler('previoustrack', prev);
    } catch (e) {}
  }

  /* ---------- UI ---------- */
  var CSS = '' +
'#bmw-radio{--g:#1db954;--bg:#121212;--bg2:#181818;--bg3:#282828;--tx:#fff;--mu:#b3b3b3;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--tx)}' +
'#bmw-radio *{box-sizing:border-box}#bmw-radio [hidden]{display:none!important}' +
'#bmw-radio button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0;margin:0;min-width:0;min-height:0;width:auto;height:auto;box-shadow:none;text-transform:none;letter-spacing:normal;line-height:inherit}#bmw-radio svg{flex:none}' +
'#bmw-radio .ic{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;color:var(--mu)}' +
'#bmw-radio .ic:hover{color:var(--tx)}#bmw-radio .ic.on{color:var(--g)}' +
'#bmw-radio .play{width:38px;height:38px;border-radius:50%;background:#fff;color:#000;display:inline-flex;align-items:center;justify-content:center}' +
'#bmw-radio .play:hover{transform:scale(1.05)}' +
'#bmw-radio svg{width:18px!important;height:18px!important;fill:currentColor;display:block}' +
'#bmw-radio h1,#bmw-radio h2{font-family:inherit!important;color:#fff!important;background:none!important;-webkit-text-fill-color:#fff!important;text-shadow:none!important;text-transform:none!important}' +
'#bmw-radio .bmw-launch{position:fixed;left:16px;bottom:16px;z-index:2147483000;width:46px;height:46px;border-radius:50%;background:#121212!important;color:#1db954!important;box-shadow:0 4px 16px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center}' +
'#bmw-radio .bmw-launch svg{width:22px!important;height:22px!important}' +
'.bmw-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;height:68px;background:#181818;border-top:1px solid #282828;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;padding:0 12px}' +
'.bmw-bar .now{display:flex;align-items:center;gap:10px;min-width:0;cursor:pointer}' +
'.bmw-art{flex:none;width:46px;height:46px;border-radius:4px;display:flex;align-items:flex-end;padding:4px;font-weight:800;font-size:13px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.4)}' +
'.bmw-bar .tt{min-width:0}.bmw-bar .tt b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}' +
'.bmw-bar .tt span{display:block;color:var(--mu);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.bmw-mid{display:flex;flex-direction:column;align-items:center;gap:2px;width:min(46vw,520px)}' +
'.bmw-ctl{display:flex;align-items:center;gap:6px}' +
'.bmw-seek{display:flex;align-items:center;gap:8px;width:100%;font-size:11px;color:var(--mu)}' +
'.bmw-seek input{flex:1}' +
'#bmw-radio input[type=range]{-webkit-appearance:none;appearance:none;height:4px;border-radius:2px;background:#4d4d4d;outline:none;cursor:pointer}' +
'#bmw-radio input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#fff}' +
'#bmw-radio input[type=range]::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:#fff}' +
'.bmw-right{display:flex;align-items:center;justify-content:flex-end;gap:4px}' +
'.bmw-right input{width:90px}' +
'.bmw-bar.min{left:auto;right:16px;bottom:16px;width:auto;height:52px;border-radius:26px;border:1px solid #282828;box-shadow:0 4px 16px rgba(0,0,0,.35);grid-template-columns:auto auto auto;padding:0 6px 0 8px}' +
'.bmw-bar.min .tt,.bmw-bar.min .bmw-seek,.bmw-bar.min .vol,.bmw-bar.min .x-shuf,.bmw-bar.min .x-rep{display:none}' +
'.bmw-bar.min .bmw-art{width:36px;height:36px;border-radius:50%;font-size:10px;padding:0;align-items:center;justify-content:center}' +
'.bmw-bar.min .bmw-mid{width:auto}' +
'@media (max-width:640px){#bmw-radio .bmw-bar:not(.min){grid-template-columns:minmax(0,1fr) auto auto;gap:4px;padding:0 8px}#bmw-radio .bmw-bar .vol,#bmw-radio .bmw-bar .x-shuf,#bmw-radio .bmw-bar .x-rep,#bmw-radio .bmw-bar .bmw-seek{display:none}#bmw-radio .bmw-mid{width:auto}}' +
'.bmw-page{position:fixed;inset:0;z-index:2147482999;background:#121212;display:grid;grid-template-columns:230px minmax(0,1fr)}.bmw-page.withbar{padding-bottom:68px}' +
'.bmw-side{background:#000;padding:18px 10px;overflow:auto}' +
'.bmw-side h2{font-size:15px;margin:4px 10px 14px;display:flex;align-items:center;gap:8px}' +
'#bmw-radio .bmw-side .sub{display:block;width:100%;text-align:left;padding:9px 10px;border-radius:6px;color:var(--mu);font-weight:600}' +
'#bmw-radio .bmw-side .sub.on{background:#282828;color:#fff}' +
'.bmw-side .sub[disabled]{opacity:.45;cursor:default}' +
'.bmw-side .sub small{font-weight:400;font-size:11px;margin-left:6px}' +
'.bmw-main{overflow:auto;position:relative}' +
'.bmw-hero{display:flex;align-items:flex-end;gap:22px;padding:56px 28px 24px;background:linear-gradient(180deg,#1e5c3a,#121212)}' +
'.bmw-cover{width:180px;height:180px;flex:none;border-radius:6px;box-shadow:0 8px 30px rgba(0,0,0,.5);background:linear-gradient(135deg,#1db954,#0b3d2a 70%);display:flex;flex-direction:column;justify-content:flex-end;padding:16px;font-weight:800;font-size:26px;line-height:1.05}' +
'.bmw-cover small{font-size:12px;font-weight:600;opacity:.85}' +
'.bmw-hero .k{font-size:12px;font-weight:600}' +
'.bmw-hero h1{font-size:clamp(28px,5vw,64px);margin:4px 0 8px;line-height:1;letter-spacing:-.02em}' +
'.bmw-hero p{margin:0;color:#ddd}' +
'.bmw-tools{display:flex;align-items:center;gap:14px;padding:18px 28px}' +
'#bmw-radio .bmw-tools .big{width:54px;height:54px;border-radius:50%;background:var(--g);color:#000;display:inline-flex;align-items:center;justify-content:center}' +
'#bmw-radio .bmw-tools .big svg{width:24px!important;height:24px!important}' +
'#bmw-radio .bmw-close{position:absolute;top:14px;right:16px;width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,.55)!important;display:flex;align-items:center;justify-content:center;z-index:2}' +
'.bmw-table{padding:0 20px 30px}' +
'.bmw-row{display:grid;grid-template-columns:44px minmax(0,1fr) 90px 180px;align-items:center;gap:10px;padding:8px 8px;border-radius:6px}' +
'.bmw-row:hover{background:#2a2a2a}' +
'.bmw-row.head{color:var(--mu);font-size:12px;border-bottom:1px solid #2a2a2a;border-radius:0;margin-bottom:8px}' +
'.bmw-row.head:hover{background:none}' +
'.bmw-row .num{color:var(--mu);text-align:center;position:relative}' +
'#bmw-radio .bmw-row .num button{display:none}#bmw-radio .bmw-row:not(.empty):hover .num span{display:none}#bmw-radio .bmw-row:hover .num button{display:inline-flex}' +
'.bmw-row:not(.empty) .lec{cursor:pointer}' +
'.bmw-row.cur .lec b,.bmw-row.cur .num span{color:var(--g)}' +
'.bmw-row .lec{min-width:0}.bmw-row .lec b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.bmw-row .lec span{color:var(--mu);font-size:12px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.bmw-row .sh{color:var(--mu);font-size:12px}' +
'.bmw-row .act{display:flex;gap:6px;justify-content:flex-end}' +
'#bmw-radio .bmw-pill{border:1px solid #535353!important;border-radius:16px!important;padding:5px 12px!important;font-size:12px!important;font-weight:600;color:#fff}' +
'.bmw-pill:hover{border-color:#fff!important}' +
'.bmw-row.empty .lec b{color:#9a9a9a}' +
'.bmw-help{margin:6px 28px 28px;padding:14px 16px;background:#1a1a1a;border-radius:8px;color:var(--mu);font-size:13px}' +
'.bmw-help b{color:#fff}' +
'.bmw-toast{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:#fff;color:#000;padding:10px 16px;border-radius:8px;font:13px system-ui,sans-serif;z-index:2147483001;max-width:min(90vw,520px);box-shadow:0 6px 20px rgba(0,0,0,.35)}' +
'.bmw-link{display:flex;gap:6px;padding:4px 8px 10px 62px}' +
'.bmw-link input{flex:1;background:#2a2a2a;border:1px solid #3e3e3e;border-radius:6px;color:#fff;padding:7px 10px;font:inherit}' +
'@media (max-width:760px){.bmw-page{grid-template-columns:1fr}.bmw-side{display:none}.bmw-hero{padding:56px 16px 18px;gap:14px}.bmw-cover{width:110px;height:110px;font-size:18px}.bmw-row{grid-template-columns:36px minmax(0,1fr) auto}.bmw-row .sh{display:none}.bmw-tools{padding:14px 16px}.bmw-table{padding:0 8px 24px}.bmw-link{padding-left:44px}}';

  var I = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M5 5v14l9-7zm10 0h3v14h-3z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M19 5v14l-9-7zM6 5h3v14H6z"/></svg>',
    shuf: '<svg viewBox="0 0 24 24"><path d="M17 3l4 4-4 4V8h-2.6l-8 9H3v-2h2.6l8-9H17zm0 10l4 4-4 4v-3h-3.4l-2.2-2.5 1.3-1.5 1.8 2H17zM3 7h3.4l2.2 2.5-1.3 1.5L5.6 9H3z"/></svg>',
    rep: '<svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M3 6h13v2H3zm0 5h13v2H3zm0 5h9v2H3zm15-6v6.3A3 3 0 1 0 20 19V9h3V7h-5z"/></svg>',
    min: '<svg viewBox="0 0 24 24"><path d="M5 12h14v2H5z"/></svg>',
    expand: '<svg viewBox="0 0 24 24"><path d="M4 4h7v2H6v5H4zm16 16h-7v-2h5v-5h2z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z"/></svg>'
  };

  function hue(t) { var h = 0; for (var i = 0; i < t.id.length; i++) h = (h * 31 + t.id.charCodeAt(i)) % 360; return h; }
  function artStyle(t) { var h = hue(t); return 'background:linear-gradient(135deg,hsl(' + h + ',55%,45%),hsl(' + ((h + 50) % 360) + ',60%,22%))'; }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function toast(msg) {
    var old = document.querySelector('.bmw-toast'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'bmw-toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4500);
  }

  function build() {
    if (built) return; built = true;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'bmw-radio'; document.body.appendChild(root);
    launcher = document.createElement('button'); launcher.className = 'bmw-launch'; launcher.title = 'BMSOM Radio';
    launcher.setAttribute('aria-label', 'Open BMSOM Radio'); launcher.innerHTML = I.note; launcher.onclick = openPage;
    root.appendChild(launcher);
    bar = document.createElement('div'); bar.className = 'bmw-bar'; bar.hidden = true; root.appendChild(bar);
    bar.innerHTML =
      '<div class="now" data-a="open"><div class="bmw-art"></div><div class="tt"><b></b><span></span></div></div>' +
      '<div class="bmw-mid"><div class="bmw-ctl">' +
        '<button class="ic x-shuf" data-a="shuf" title="Shuffle">' + I.shuf + '</button>' +
        '<button class="ic" data-a="prev" title="Previous">' + I.prev + '</button>' +
        '<button class="play" data-a="toggle" title="Play/Pause"></button>' +
        '<button class="ic" data-a="next" title="Next">' + I.next + '</button>' +
        '<button class="ic x-rep" data-a="rep" title="Repeat">' + I.rep + '</button>' +
      '</div><div class="bmw-seek"><span class="c">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="Seek"><span class="d">0:00</span></div></div>' +
      '<div class="bmw-right"><span class="vol ic">' + I.vol + '</span><input class="vol" type="range" min="0" max="100" aria-label="Volume">' +
        '<button class="ic" data-a="open" title="Playlist">' + I.list + '</button>' +
        '<button class="ic" data-a="mini" title="Shrink / expand">' + I.min + '</button></div>';
    bar.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return;
      var k = a.getAttribute('data-a');
      if (k === 'toggle') toggle(); else if (k === 'next') next(); else if (k === 'prev') prev();
      else if (k === 'shuf') { shuffle = !shuffle; saveState(); render(); }
      else if (k === 'rep') { repeat = repeat === 'all' ? 'one' : repeat === 'one' ? 'off' : 'all'; saveState(); render(); }
      else if (k === 'open') { if (mini) { mini = false; saveState(); render(); } else openPage(); }
      else if (k === 'mini') { mini = !mini; saveState(); render(); }
    });
    var seek = bar.querySelector('.bmw-seek input');
    seek.addEventListener('input', function () { if (audio && audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; });
    var vol = bar.querySelector('input.vol');
    vol.addEventListener('input', function () { ensureAudio().volume = vol.value / 100; saveState(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && page && !page.hidden) closePage(); });
    window.addEventListener('pagehide', saveState);
    setInterval(function () { if (audio && !audio.paused) saveState(); }, 5000);
  }

  function onTime() {
    if (!bar || !audio) return;
    var d = audio.duration || 0, c = audio.currentTime || 0;
    bar.querySelector('.c').textContent = fmt(c);
    bar.querySelector('.d').textContent = d ? fmt(d) : '0:00';
    var s = bar.querySelector('.bmw-seek input'); if (document.activeElement !== s) s.value = d ? Math.round(c / d * 1000) : 0;
  }

  function render() {
    if (!built) return;
    var has = !!cur;
    launcher.hidden = has;
    bar.hidden = !has;
    bar.classList.toggle('min', mini);
    document.body.style.paddingBottom = has && !mini ? '68px' : '';
    if (has) {
      var art = bar.querySelector('.bmw-art'); art.setAttribute('style', artStyle(cur)); art.textContent = cur.n;
      bar.querySelector('.tt b').textContent = cur.lec;
      bar.querySelector('.tt span').textContent = LIBRARY[cur.subject].name + ' · Shift ' + cur.shift;
      var playing = audio && !audio.paused;
      bar.querySelector('[data-a=toggle]').innerHTML = playing ? I.pause : I.play;
      bar.querySelector('[data-a=shuf]').classList.toggle('on', shuffle);
      var r = bar.querySelector('[data-a=rep]'); r.classList.toggle('on', repeat !== 'off'); r.title = 'Repeat: ' + repeat;
      bar.querySelector('[data-a=mini]').innerHTML = mini ? I.expand : I.min;
      bar.querySelector('input.vol').value = Math.round((audio ? audio.volume : 1) * 100);
      onTime();
    }
    if (page) page.classList.toggle('withbar', has && !mini);
    if (page && !page.hidden) renderPage();
  }

  /* ---------- full playlist page ---------- */
  var linkOpen = null;
  function openPage() {
    build();
    if (!page) {
      page = document.createElement('div'); page.className = 'bmw-page'; page.setAttribute('role', 'region');
      page.setAttribute('aria-label', 'BMSOM Radio'); root.insertBefore(page, root.firstChild);
      page.addEventListener('click', onPageClick);
      page.addEventListener('change', onPageChange);
      page.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.matches('.bmw-link input')) saveLink(e.target);
      });
    }
    page.hidden = false; launcher.hidden = true;
    loadSources().then(renderPage);
    renderPage();
  }
  function closePage() { if (page) page.hidden = true; linkOpen = null; render(); }

  function renderPage() {
    var list = playable(), P = LIBRARY.pharma, playing = audio && !audio.paused;
    var shiftNames = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };
    var side = '<aside class="bmw-side"><h2><span style="color:#1db954">' + I.note + '</span>BMSOM Radio</h2>' +
      '<button class="sub on">Pharmacology<small>' + list.length + '/' + tracks.length + '</small></button>' +
      LIBRARY.soon.map(function (s) { return '<button class="sub" disabled>' + esc(s) + '<small>soon</small></button>'; }).join('') + '</aside>';
    var rows = tracks.map(function (t, i) {
      var src = sources[t.id], isCur = cur && cur.id === t.id;
      var r = '<div class="bmw-row' + (src ? '' : ' empty') + (isCur ? ' cur' : '') + '" data-id="' + t.id + '">' +
        '<div class="num"><span>' + (isCur && playing ? '♪' : t.n) + '</span>' +
          (src ? '<button class="ic" data-a="play" title="Play">' + (isCur && playing ? I.pause : I.play) + '</button>' : '') + '</div>' +
        '<div class="lec"><b>' + esc(t.lec) + '</b><span>' + (src ? (src.kind === 'file' ? 'File · ' : 'Link · ') + esc(src.name) : 'No song yet') + '</span></div>' +
        '<div class="sh">' + shiftNames[t.shift] + ' shift</div>' +
        '<div class="act">' + (src
          ? '<button class="bmw-pill" data-a="replace">Replace</button><button class="bmw-pill" data-a="remove">Remove</button>'
          : '<button class="bmw-pill" data-a="file">Upload</button><button class="bmw-pill" data-a="link">Paste link</button>') + '</div></div>';
      if (linkOpen === t.id) r += '<div class="bmw-link"><input type="url" placeholder="Paste an audio link (mp3, Google Drive, Suno, Dropbox)…" aria-label="Audio link for ' + esc(t.lec) + '"><button class="bmw-pill" data-a="savelink" data-id="' + t.id + '">Save</button><button class="bmw-pill" data-a="cancellink">Cancel</button></div>';
      return r;
    }).join('');
    var scroll = page.querySelector('.bmw-main'); var top = scroll ? scroll.scrollTop : 0;
    page.innerHTML = side + '<main class="bmw-main"><button class="bmw-close ic" data-a="close" title="Back to BMSOM World" aria-label="Close">' + I.close + '</button>' +
      '<section class="bmw-hero"><div class="bmw-cover"><small>BMSOM RADIO</small>Pharma<br>Lectures</div><div>' +
        '<div class="k">Playlist</div><h1>Pharmacology</h1><p>One slot per lecture · ' + list.length + ' of ' + tracks.length + ' have songs</p></div></section>' +
      '<div class="bmw-tools"><button class="big" data-a="playall" title="Play all">' + (playing ? I.pause : I.play) + '</button>' +
        '<button class="ic' + (shuffle ? ' on' : '') + '" data-a="shuf" title="Shuffle">' + I.shuf + '</button></div>' +
      '<div class="bmw-table"><div class="bmw-row head"><div class="num">#</div><div>Lecture</div><div class="sh">Shift</div><div></div></div>' + rows + '</div>' +
      '<div class="bmw-help"><b>How it works.</b> Add a song to any lecture by uploading an audio file or pasting a link. Uploaded files are saved in this browser only, so add them again on another device. ' +
        'Press play, then close this page — the bar at the bottom keeps playing while you use the rest of BMSOM World.</div></main>' +
      '<input type="file" accept="audio/*" hidden class="bmw-file">';
    var m = page.querySelector('.bmw-main'); m.scrollTop = top;
    var li = page.querySelector('.bmw-link input'); if (li) li.focus();
  }

  var fileTarget = null;
  function onPageClick(e) {
    var a = e.target.closest('[data-a]');
    if (!a) { var rr = e.target.closest('.bmw-row:not(.empty):not(.head) .lec'); if (rr) playId(rr.closest('.bmw-row').getAttribute('data-id')); return; }
    var k = a.getAttribute('data-a'), row = a.closest('.bmw-row'), id = row && row.getAttribute('data-id');
    if (k === 'close') closePage();
    else if (k === 'play') playId(id);
    else if (k === 'playall') { if (cur) toggle(); else { var l = playable(); if (l.length) load(shuffle ? l[Math.floor(Math.random() * l.length)] : l[0], true); else toast('Add a song to a lecture first.'); } }
    else if (k === 'shuf') { shuffle = !shuffle; saveState(); render(); }
    else if (k === 'file' || k === 'replace') { fileTarget = id; page.querySelector('.bmw-file').click(); }
    else if (k === 'link') { linkOpen = id; renderPage(); }
    else if (k === 'cancellink') { linkOpen = null; renderPage(); }
    else if (k === 'savelink') saveLink(page.querySelector('.bmw-link input'));
    else if (k === 'remove') {
      if (cur && cur.id === id) { audio.pause(); audio.removeAttribute('src'); cur = null; saveState(); }
      removeSource(id).then(render);
    }
  }
  function saveLink(input) {
    var id = linkOpen, url = normalizeLink(input && input.value);
    if (!url) { toast('That doesn’t look like a web link.'); return; }
    putLink(id, url).then(function () { linkOpen = null; render(); toast('Link saved.'); })
      .catch(function () { toast('Could not save the link.'); });
  }
  function onPageChange(e) {
    if (!e.target.matches('.bmw-file')) return;
    var f = e.target.files && e.target.files[0], id = fileTarget; e.target.value = '';
    if (!f || !id) return;
    putFile(id, f).then(function () { render(); toast('Saved “' + f.name + '” to ' + byId[id].lec + '.'); })
      .catch(function () { toast('Could not save that file — your browser storage may be full.'); });
  }

  /* ---------- boot ---------- */
  function boot() {
    build();
    var st = loadState();
    shuffle = !!st.shuffle; repeat = st.repeat || 'all'; mini = !!st.mini;
    if (st.id && byId[st.id]) {
      // Restore the last track paused where you left off (browsers block autoplay on reload).
      loadSources().then(function () { if (sources[st.id]) load(byId[st.id], false, st.t || 0); else render(); });
    }
    render();
  }

  window.BMWRadio = { open: openPage, close: closePage, toggle: toggle, next: next, prev: prev };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
