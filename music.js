/* bmsom radio - shared study playlists for BMSOM World.
   One playlist per subject. Songs are uploaded once by whoever holds the upload
   key and then play for everyone. A small bar keeps playing while you use the
   rest of the site. Loaded with "defer"; nothing is fetched until the radio is opened. */
(function () {
  'use strict';
  if (window.BMWRadio) return;

  var API = window.__BMW_RADIO_API || 'https://script.google.com/macros/s/AKfycbwPeTIM8KuY6KmGWDKAsl3XMdBptJlQandoWpfzWBmYV0vvQhPf_Y3cLUTWKxarYct2wQ/exec';
  var SUBJECTS = [
    { id: 'pharma', name: 'pharma', blurb: 'drugs, doses, and the stuff that shows up on the exam.', c1: '#1db954', c2: '#0b3d2a' },
    { id: 'patho', name: 'patho', blurb: 'when cells start acting up.', c1: '#e8743b', c2: '#5a1f0c' },
    { id: 'micro', name: 'micro', blurb: 'bugs, drugs, and gram stains.', c1: '#3fa7d6', c2: '#0d2f45' },
    { id: 'pedia', name: 'pedia', blurb: 'little patients, big milestones.', c1: '#e05f8c', c2: '#4a0f2a' },
    { id: 'ob', name: 'ob-gyn', blurb: 'trimesters on repeat.', c1: '#9b6bd3', c2: '#2c1450' },
    { id: 'med1', name: 'medicine 1', blurb: 'rounds, differentials, and clinical reasoning.', c1: '#d9a441', c2: '#4a3510' },
    { id: 'clinpath', name: 'clin path', blurb: 'labs, smears, and what the numbers mean.', c1: '#d65d6c', c2: '#4a1520' },
    { id: 'prev2', name: 'prev med 2', blurb: 'populations, prevention, and public health.', c1: '#4cc2a8', c2: '#0d3a30' },
    { id: 'neuro2', name: 'neuro 2', blurb: 'tracts, lesions, and localizing the problem.', c1: '#7aa2f7', c2: '#16254d' },
    { id: 'psych', name: 'psych', blurb: 'for the overthinkers.', c1: '#5b7be0', c2: '#141f4d' }
  ];
  var SUB = {}; SUBJECTS.forEach(function (s) { SUB[s.id] = s; });
  var MAX_MB = 30;
  /* Lecture playlists on YouTube. Played through YouTube's own embedded player (docked above the bar). */
  var YTL = { pharma: 'PLQpaUvItHqRI', patho: 'PLQpy1DREn0to', micro: 'PLAvd8bT-fPag', pedia: 'PLaPnHwtmfgMo', ob: 'PLfh2BS1fx6MI',
             med1: 'PLITYrcy5usJY', clinpath: 'PLR-rvDDsyDH8', prev2: 'PLBmt1voVgUqE', neuro2: 'PLIHMltIKjEhU' };
  var ytCache = {}, ytBusy = {};
  function ytData(sub) { return ytCache[sub] || (ytCache[sub] = lsGet('bmw-yt-' + sub, null)); }
  function ytTracks(sub) {
    var c = ytData(sub); if (!c || !c.ids || !c.ids.length) return [ytSong(sub)];
    return c.ids.map(function (v, i) {
      return { id: 'yt:' + sub + ':' + i, subject: sub, title: (c.t && c.t[v]) || ('video ' + (i + 1)), note: 'lecture video', yt: YTL[sub], ytIndex: i, ytv: v, added: 'x' };
    });
  }
  function ytSong(sub) { return { id: 'yt:' + sub, subject: sub, title: (SUB[sub] ? SUB[sub].name : sub) + ' lectures', note: 'youtube lecture playlist', yt: YTL[sub], added: 'x' }; }

  /* ---------- state ---------- */
  var LS = 'bmw-radio-state', LS_SONGS = 'bmw-radio-songs', LS_KEY = 'bmw-radio-key';
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var songs = lsGet(LS_SONGS, []) || [];
  var key = lsGet(LS_KEY, null);
  var audio = null, cur = null, shuffle = false, repeat = 'all', mini = false;
  var tab = 'pharma', panel = null, busy = false, fetched = null;
  var root, bar, page, launcher, built = false;

  function saveState() {
    lsSet(LS, { id: cur && cur.id, t: audio ? Math.floor(audio.currentTime || 0) : 0, vol: audio ? audio.volume : 1,
                shuffle: shuffle, repeat: repeat, mini: mini, tab: tab });
  }

  /* ---------- server ---------- */
  function call(fn, args) {
    return fetch(API, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args || {} }), redirect: 'follow', credentials: 'omit'
    }).then(function (r) { if (!r.ok) throw new Error('Server returned ' + r.status); return r.json(); })
      .then(function (d) { if (!d || !d.ok) throw new Error((d && d.error) || 'Server error'); return d.result; });
  }
  function refresh(force) {
    if (fetched && !force) return fetched;
    fetched = call('list').then(function (list) {
      songs = Array.isArray(list) ? list : []; lsSet(LS_SONGS, songs);
      if (cur && !byId(cur.id)) { if (audio) { audio.pause(); audio.removeAttribute('src'); } hideSpotify(); cur = null; needsLoad = false; saveState(); }
      render(); return songs;
    }).catch(function (e) { fetched = null; toast('couldn’t load the playlist — ' + e.message); });
    return fetched;
  }
  function srcFor(s) { return s.src || s.url || 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(s.id); }
  function inTab(id) { var l = songs.filter(function (s) { return s.subject === id; }); return YTL[id] ? ytTracks(id).concat(l) : l; }
  function byId(id) { if (typeof id === 'string' && id.indexOf('yt:') === 0) {
      var pr = id.split(':'), sb = pr[1];
      if (!YTL[sb]) return null;
      if (pr.length === 3) { var tr = ytTracks(sb); for (var q = 0; q < tr.length; q++) if (tr[q].id === id) return tr[q]; return null; }
      return ytSong(sb);
    } for (var i = 0; i < songs.length; i++) if (songs[i].id === id) return songs[i]; return null; }

  /* ---------- player ---------- */
  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio(); audio.preload = 'none';
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('play', render);
    audio.addEventListener('pause', function () { render(); saveState(); });
    audio.addEventListener('ended', function () { if (repeat === 'one') { audio.currentTime = 0; audio.play(); } else step(1, true); });
    audio.addEventListener('waiting', function () { if (bar) bar.classList.add('loading'); });
    audio.addEventListener('playing', function () { if (bar) bar.classList.remove('loading'); });
    audio.addEventListener('error', function () { if (bar) bar.classList.remove('loading'); if (cur) toast('couldn’t play “' + cur.title + '”. try again in a bit.'); render(); });
    audio.addEventListener('loadedmetadata', render);
    var st = lsGet(LS, {}) || {}; if (typeof st.vol === 'number') audio.volume = st.vol;
    return audio;
  }
  var loadToken = 0, blobUrl = null, needsLoad = false, pendingAt = 0;
  function resolveSrc(s) { return Promise.resolve(srcFor(s)); }
  var SUNO_MSG = 'suno links can’t play outside suno — on suno, open the song → ⋯ → download → mp3, then upload that file here.';
  /* Spotify can't be streamed into <audio>; it plays in Spotify's own embed, docked above the bar.
     Signed-in Spotify users hear full tracks; everyone else gets 30-second previews. */
  var spBox = null, spUri = '';
  function showSpotify(s) {
    hideYT();
    if (!spBox) {
      spBox = document.createElement('div'); spBox.className = 'bmw-sp'; root.appendChild(spBox);
      spBox.addEventListener('click', function (e) { if (e.target.closest('[data-a=spclose]')) { hideSpotify(); cur = null; saveState(); render(); } });
    }
    var kind = s.spotify.split('/')[0], h = kind === 'track' || kind === 'episode' ? 80 : 152;
    if (spUri !== s.spotify) {
      spUri = s.spotify;
      spBox.innerHTML = '<button class="ic" data-a="spclose" title="Close Spotify player" aria-label="Close Spotify player">' + I.close + '</button>' +
        '<iframe title="Spotify player" src="https://open.spotify.com/embed/' + s.spotify + '?theme=0" width="100%" height="' + h + '" frameborder="0" ' +
        'allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
    }
    spBox.style.height = h + 'px'; spBox.hidden = false;
  }
  function hideSpotify() { hideYT(); if (spBox) { spBox.hidden = true; spBox.innerHTML = ''; spUri = ''; } }
  /* ---- YouTube lecture playlists (IFrame Player API; keeps playing while you move around the site) ---- */
  var ytBox = null, ytp = null, ytReady = false, ytState = -1, ytList = '', ytApi = null;
  function ytLoadApi() {
    if (ytApi) return ytApi;
    ytApi = new Promise(function (ok, no) {
      if (window.YT && window.YT.Player) return ok();
      var t = document.createElement('script'); t.src = 'https://www.youtube.com/iframe_api'; t.onerror = no; document.head.appendChild(t);
      var n = 0, iv = setInterval(function () { if (window.YT && window.YT.Player) { clearInterval(iv); ok(); } else if (++n > 300) { clearInterval(iv); no(); } }, 100);
    });
    ytApi.catch(function () { ytApi = null; });
    return ytApi;
  }
  function ytEnsure(sub) {
    if (!YTL[sub] || ytBusy[sub]) return; ytBusy[sub] = 1;
    function paint() { if (page && !page.hidden && !panel && tab === sub) renderPage(); }
    function titles(c) {
      var todo = c.ids.filter(function (v) { return !(c.t && c.t[v]); }), n = 0, run = 0;
      if (!todo.length) return;
      function next() {
        if (n >= todo.length) { if (!run) { lsSet('bmw-yt-' + sub, c); paint(); } return; }
        var v = todo[n++]; run++;
        fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v))
          .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
          .then(function (d) { run--; if (d && d.title) c.t[v] = d.title; if (n % 6 === 0) { lsSet('bmw-yt-' + sub, c); paint(); } next(); });
      }
      for (var k = 0; k < 6; k++) next();
    }
    ytLoadApi().then(function () {
      var holder = document.createElement('div'); holder.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:120px;pointer-events:none';
      var inner = document.createElement('div'); holder.appendChild(inner); document.body.appendChild(holder);
      var pl = new YT.Player(inner, { width: 200, height: 120, events: { onReady: function () {
        pl.cuePlaylist({ listType: 'playlist', list: YTL[sub] });
        var tries = 0, iv = setInterval(function () {
          var ids = []; try { ids = pl.getPlaylist() || []; } catch (e) {}
          if (ids.length || ++tries > 40) {
            clearInterval(iv); try { pl.destroy(); } catch (e) {} holder.remove();
            if (!ids.length) { ytBusy[sub] = 0; return; }
            var old = ytData(sub) || {}, c = { ids: ids, t: old.t || {} };
            ytCache[sub] = c; lsSet('bmw-yt-' + sub, c); paint(); titles(c);
          }
        }, 250);
      } } });
    }).catch(function () { ytBusy[sub] = 0; });
  }
  function ytPlaying() { return !!(cur && cur.yt && ytState === 1); }
  function hideYT() {
    try { if (ytp && ytp.destroy) ytp.destroy(); } catch (e) {}
    ytp = null; ytReady = false; ytState = -1; ytList = '';
    if (ytBox) { ytBox.hidden = true; ytBox.innerHTML = ''; }
  }
  function ytTitle() { try { var d = ytp.getVideoData(); return d && d.title || ''; } catch (e) { return ''; } }
  function showYT(s) {
    if (ytp && ytReady && ytList === s.yt && ytBox && !ytBox.hidden) { try { if (s.ytIndex != null) ytp.playVideoAt(s.ytIndex); else ytp.playVideo(); } catch (e) {} return; }
    hideSpotify();
    if (!ytBox) {
      ytBox = document.createElement('div'); ytBox.className = 'bmw-sp bmw-yt'; root.appendChild(ytBox);
      ytBox.addEventListener('click', function (e) { if (e.target.closest('[data-a=ytclose]')) { hideYT(); cur = null; saveState(); render(); } });
    }
    ytList = s.yt;
    ytBox.innerHTML = '<button class="ic" data-a="ytclose" title="Close player" aria-label="Close player">' + I.close + '</button><div id="bmw-ytp"></div>';
    ytBox.hidden = false;
    if (bar) bar.classList.add('loading');
    ytLoadApi().then(function () {
      if (ytList !== s.yt) return;
      ytp = new YT.Player('bmw-ytp', { width: '100%', height: '100%',
        playerVars: { listType: 'playlist', list: s.yt, autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: function () { ytReady = true; try { var v = audio ? audio.volume : 1; ytp.setVolume(Math.round(v * 100)); if (s.ytIndex) ytp.playVideoAt(s.ytIndex); else ytp.playVideo(); } catch (e) {} },
          onStateChange: function (e) {
            ytState = e.data; if (bar) bar.classList.toggle('loading', e.data === 3);
            if (e.data === 1 && cur && cur.yt) { try { var ix = ytp.getPlaylistIndex(); if (ix >= 0 && cur.ytIndex !== ix) { var nx = byId('yt:' + cur.subject + ':' + ix); if (nx) { cur = nx; saveState(); } } } catch (er) {} if (page && !page.hidden && !panel) renderPage(); }
            render(); },
          onError: function () { if (bar) bar.classList.remove('loading'); toast('that video can’t be played here — skipping.'); try { ytp.nextVideo(); } catch (e) {} }
        } });
    }).catch(function () { if (bar) bar.classList.remove('loading'); toast('couldn’t reach YouTube. check your connection.'); });
  }
  function ytCmd(c) { if (!ytp || !ytReady) return false; try { if (c === 'toggle') { if (ytState === 1) ytp.pauseVideo(); else ytp.playVideo(); } else if (c === 'next') ytp.nextVideo(); else if (c === 'prev') ytp.previousVideo(); else if (c === 'play') ytp.playVideo(); else if (c === 'pause') ytp.pauseVideo(); } catch (e) { return false; } return true; }
  function load(s, autoplay, startAt) {
    ensureAudio(); var my = ++loadToken;
    if (s.yt) {
      audio.pause(); cur = s; needsLoad = false;
      if (autoplay) showYT(s); else { hideYT(); needsLoad = true; }
      setMediaSession(); saveState(); render(); return;
    }
    if (s.spotify) {
      audio.pause(); cur = s; needsLoad = false;
      if (autoplay) showSpotify(s); else needsLoad = true;
      setMediaSession(); saveState(); render(); return;
    }
    hideSpotify(); cur = s;
    needsLoad = false;
    if (bar) bar.classList.add('loading');
    audio.pause();
    setMediaSession(); saveState(); render();
    resolveSrc(s).then(function (url) {
      if (my !== loadToken) { if (url.indexOf('blob:') === 0) URL.revokeObjectURL(url); return; }
      if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
      if (url.indexOf('blob:') === 0) blobUrl = url;
      audio.src = url; audio.preload = autoplay ? 'auto' : 'metadata';
      if (startAt) { var seek = function () { audio.currentTime = startAt; audio.removeEventListener('loadedmetadata', seek); }; audio.addEventListener('loadedmetadata', seek); }
      if (autoplay) audio.play().catch(function () {}); else if (bar) bar.classList.remove('loading');
    }).catch(function () {
      if (my !== loadToken) return;
      if (bar) bar.classList.remove('loading');
      toast('couldn’t play “' + s.title + '”.');
    });
  }
  function playId(id) { var s = byId(id); if (!s) return; if (cur && cur.id === id) return toggle(); load(s, true); }
  function playTab() {
    var l = inTab(tab); if (!l.length) { toast('nothing here yet.'); return; }
    if (cur && cur.subject === tab) return toggle();
    load(shuffle ? l[Math.floor(Math.random() * l.length)] : l[0], true);
  }
  function toggle() {
    if (!cur) { openPage(); return; }
    ensureAudio(); if (needsLoad) { load(cur, true, pendingAt); return; }
    if (cur.yt) { if (!ytp || !ytBox || ytBox.hidden) showYT(cur); else ytCmd('toggle'); return; }
    if (cur.spotify) { if (!spBox || spBox.hidden) showSpotify(cur); else toast('use the spotify player above the bar to play or pause.'); return; }
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
  }
  function step(dir, auto) {
    if (!cur) return;
    if (cur.yt && ytp) { ytCmd(dir > 0 ? 'next' : 'prev'); return; }
    var l = inTab(cur.subject); if (!l.length) return;
    var i = -1; for (var k = 0; k < l.length; k++) if (l[k].id === cur.id) i = k;
    var j;
    if (shuffle && l.length > 1) { do { j = Math.floor(Math.random() * l.length); } while (j === i); }
    else { j = i + dir; if (j >= l.length) { if (auto && repeat === 'off') { audio.pause(); return; } j = 0; } if (j < 0) j = l.length - 1; }
    load(l[j], true);
  }
  function prev() { if (cur && cur.yt) { step(-1); return; } if (audio && audio.currentTime > 3) { audio.currentTime = 0; return; } step(-1); }
  function setMediaSession() {
    if (!('mediaSession' in navigator) || !cur) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: cur.title, artist: 'bmsom radio', album: SUB[cur.subject].name });
      navigator.mediaSession.setActionHandler('play', function () { if (cur && cur.yt) ytCmd('play'); else audio.play(); });
      navigator.mediaSession.setActionHandler('pause', function () { if (cur && cur.yt) ytCmd('pause'); else audio.pause(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { step(1); });
      navigator.mediaSession.setActionHandler('previoustrack', prev);
    } catch (e) {}
  }

  /* ---------- look (spotify-ish) ---------- */
  var CSS = '' +
'#bmw-radio{--g:#1db954;--bg:#121212;--bg2:#181818;--bg3:#282828;--tx:#fff;--mu:#b3b3b3;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--tx)}' +
'#bmw-radio *{box-sizing:border-box}#bmw-radio [hidden]{display:none!important}' +
'#bmw-radio button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0;margin:0;min-width:0;min-height:0;width:auto;height:auto;box-shadow:none;text-transform:none;letter-spacing:normal;line-height:inherit}' +
'#bmw-radio svg{width:18px!important;height:18px!important;fill:currentColor;display:block;flex:none}' +
'#bmw-radio h1,#bmw-radio h2,#bmw-radio h3{font-family:inherit!important;color:#fff!important;background:none!important;-webkit-text-fill-color:#fff!important;text-shadow:none!important;text-transform:none!important;margin:0}' +
'#bmw-radio .ic{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;color:var(--mu)}' +
'#bmw-radio .ic:hover{color:var(--tx)}#bmw-radio .ic.on{color:var(--g)}' +
'#bmw-radio .play{width:38px;height:38px;border-radius:50%;background:#fff;color:#000;display:inline-flex;align-items:center;justify-content:center}' +
'#bmw-radio .play:hover{transform:scale(1.05)}' +
'#bmw-radio .bmw-launch{position:fixed;left:16px;bottom:16px;z-index:2147483000;width:46px;height:46px;border-radius:50%;background:#121212;color:#1db954;box-shadow:0 4px 16px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center}' +
'#bmw-radio .bmw-launch svg{width:22px!important;height:22px!important}' +
'.bmw-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;height:68px;background:#181818;border-top:1px solid #282828;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;padding:0 12px}' +
'.bmw-bar .now{display:flex;align-items:center;gap:10px;min-width:0;cursor:pointer}' +
'.bmw-art{flex:none;width:46px;height:46px;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#fff}' +
'.bmw-sp{position:fixed;right:12px;bottom:76px;width:min(420px,calc(100vw - 24px));z-index:2147483001;border-radius:12px;overflow:hidden;box-shadow:0 8px 28px rgba(0,0,0,.45);background:#121212}' +
'#bmw-radio .bmw-sp .ic{position:absolute;top:4px;right:4px;z-index:2;width:26px;height:26px;background:rgba(0,0,0,.6);color:#fff}#bmw-radio .bmw-sp .ic svg{width:14px!important;height:14px!important}' +
'.bmw-sp iframe{display:block;border:0}' +
'.bmw-yt{width:min(360px,calc(100vw - 24px));aspect-ratio:16/9}.bmw-yt #bmw-ytp,.bmw-yt iframe{width:100%;height:100%}' +
'.bmw-bar.sp .bmw-seek,.bmw-bar.sp .x-shuf,.bmw-bar.sp .x-rep,.bmw-bar.sp .vol{visibility:hidden}' +
'.bmw-spb{font-style:normal;font-size:10px;font-weight:700;color:#000;background:#1db954;border-radius:8px;padding:1px 6px;margin-right:6px}' +
'.bmw-bar.loading .play{opacity:.5;animation:bmwpulse 1s ease-in-out infinite}@keyframes bmwpulse{50%{opacity:.25}}' +
'.bmw-bar .tt{min-width:0}.bmw-bar .tt b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}' +
'.bmw-bar .tt span{display:block;color:var(--mu);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.bmw-mid{display:flex;flex-direction:column;align-items:center;gap:2px;width:min(46vw,520px)}' +
'.bmw-ctl{display:flex;align-items:center;gap:6px}' +
'.bmw-seek{display:flex;align-items:center;gap:8px;width:100%;font-size:11px;color:var(--mu)}.bmw-seek input{flex:1}' +
'#bmw-radio input[type=range]{-webkit-appearance:none;appearance:none;height:4px;border-radius:2px;background:#4d4d4d;outline:none;cursor:pointer}' +
'#bmw-radio input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#fff}' +
'#bmw-radio input[type=range]::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:#fff}' +
'.bmw-right{display:flex;align-items:center;justify-content:flex-end;gap:4px}.bmw-right input{width:90px}' +
'.bmw-bar.min{left:auto;right:16px;bottom:16px;width:auto;height:52px;border-radius:26px;border:1px solid #282828;box-shadow:0 4px 16px rgba(0,0,0,.35);grid-template-columns:auto auto auto;padding:0 6px 0 8px}' +
'.bmw-bar.min .tt,.bmw-bar.min .bmw-seek,.bmw-bar.min .vol,.bmw-bar.min .x-shuf,.bmw-bar.min .x-rep{display:none}' +
'.bmw-bar.min .bmw-art{width:36px;height:36px;border-radius:50%}.bmw-bar.min .bmw-mid{width:auto}' +
'@media (max-width:640px){#bmw-radio .bmw-bar:not(.min){grid-template-columns:minmax(0,1fr) auto auto;gap:4px;padding:0 8px}#bmw-radio .bmw-bar .vol,#bmw-radio .bmw-bar .x-shuf,#bmw-radio .bmw-bar .x-rep,#bmw-radio .bmw-bar .bmw-seek{display:none}#bmw-radio .bmw-mid{width:auto}}' +
'.bmw-page{position:fixed;inset:0;z-index:2147482999;background:#121212;display:grid;grid-template-columns:230px minmax(0,1fr)}.bmw-page.withbar{padding-bottom:68px}' +
'.bmw-side{background:#000;padding:18px 10px;overflow:auto}' +
'.bmw-side h2{font-size:15px;margin:4px 10px 14px!important;display:flex;align-items:center;gap:8px}' +
'#bmw-radio .bmw-side .sub{display:flex;justify-content:space-between;width:100%;text-align:left;padding:9px 10px;border-radius:6px;color:var(--mu);font-weight:600}' +
'#bmw-radio .bmw-side .sub:hover{color:#fff}#bmw-radio .bmw-side .sub.on{background:#282828;color:#fff}' +
'.bmw-side .sub small{font-weight:400;font-size:11px;opacity:.8}' +
'.bmw-main{overflow:auto;position:relative}' +
'.bmw-hero{display:flex;align-items:flex-end;gap:22px;padding:56px 28px 24px}' +
'.bmw-cover{width:180px;height:180px;flex:none;border-radius:6px;box-shadow:0 8px 30px rgba(0,0,0,.5);display:flex;flex-direction:column;justify-content:flex-end;padding:16px;font-weight:800;font-size:28px;line-height:1.05}' +
'.bmw-cover small{font-size:12px;font-weight:600;opacity:.85}' +
'.bmw-hero .k{font-size:12px;font-weight:600}' +
'.bmw-hero h1{font-size:clamp(32px,6vw,72px)!important;margin:4px 0 8px!important;line-height:1;letter-spacing:-.02em;font-weight:800}' +
'.bmw-hero p{margin:0;color:#ddd}' +
'.bmw-tools{display:flex;align-items:center;gap:14px;padding:18px 28px;flex-wrap:wrap}' +
'#bmw-radio .bmw-big{width:54px;height:54px;border-radius:50%;background:var(--g);color:#000;display:inline-flex;align-items:center;justify-content:center}' +
'#bmw-radio .bmw-big:hover{transform:scale(1.04)}' +
'#bmw-radio .bmw-big svg{width:24px!important;height:24px!important}' +
'#bmw-radio .bmw-close{position:absolute;top:14px;right:16px;width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:2}' +
'#bmw-radio .bmw-btn{border:1px solid #535353;border-radius:16px;padding:6px 14px;font-size:13px;font-weight:700;color:#fff}' +
'#bmw-radio .bmw-btn:hover{border-color:#fff}#bmw-radio .bmw-btn.dark{background:var(--g);border-color:var(--g);color:#000}' +
'.bmw-list{padding:0 20px 20px}' +
'.bmw-list.owner .bmw-row{grid-template-columns:44px minmax(0,1fr) 120px 150px}' +
'.bmw-row{display:grid;grid-template-columns:44px minmax(0,1fr) 120px 48px;align-items:center;gap:10px;padding:8px;border-radius:6px;cursor:pointer}' +
'.bmw-row:hover{background:#2a2a2a}' +
'.bmw-row.head{color:var(--mu);font-size:12px;border-bottom:1px solid #2a2a2a;border-radius:0;margin-bottom:8px;cursor:default}.bmw-row.head:hover{background:none}' +
'.bmw-row .num{color:var(--mu);text-align:center}' +
'.bmw-row.cur .num,.bmw-row.cur .t b{color:var(--g)}' +
'.bmw-row .t{min-width:0}.bmw-row .t b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.bmw-row .t span{display:block;color:var(--mu);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.bmw-row .when{color:var(--mu);font-size:12px}' +
'.bmw-row .own{display:flex;gap:2px;justify-content:flex-end}' +
'.bmw-empty{padding:28px 8px;color:var(--mu)}' +
'.bmw-panel{margin:0 28px 18px;padding:16px;border-radius:8px;background:#1f1f1f}' +
'.bmw-panel h3{font-size:16px;font-weight:700;margin-bottom:10px!important}' +
'.bmw-panel .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
'.bmw-panel label{display:flex;flex-direction:column;gap:4px;font-weight:600;font-size:12px;color:var(--mu)}' +
'.bmw-panel label.full{grid-column:1/-1}' +
'#bmw-radio .bmw-panel input,#bmw-radio .bmw-panel select{font:inherit;font-size:14px;color:#fff;background:#2a2a2a;border:1px solid #3e3e3e;border-radius:6px;padding:8px 10px;width:100%;margin:0;height:auto;box-shadow:none}' +
'.bmw-panel .row{display:flex;gap:8px;margin-top:12px;align-items:center;flex-wrap:wrap}' +
'.bmw-panel .hint{color:var(--mu);font-size:12px}' +
'.bmw-foot{margin:6px 28px 28px;padding:14px 16px;background:#1a1a1a;border-radius:8px;color:var(--mu);font-size:13px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}' +
'#bmw-radio .bmw-link{text-decoration:underline;color:var(--mu)}' +
'.bmw-toast{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:#fff;color:#000;padding:10px 16px;border-radius:8px;font:13px system-ui,sans-serif;z-index:2147483001;max-width:min(90vw,520px);box-shadow:0 6px 20px rgba(0,0,0,.35)}' +
'@media (max-width:760px){.bmw-page{grid-template-columns:1fr}.bmw-side{display:none}.bmw-mtabs{display:flex!important}.bmw-hero{padding:56px 16px 18px;gap:14px}.bmw-cover{width:110px;height:110px;font-size:18px}#bmw-radio .bmw-row{grid-template-columns:30px minmax(0,1fr) auto}.bmw-row .when{display:none}.bmw-tools{padding:14px 16px}.bmw-list{padding:0 8px 20px}.bmw-panel{margin:0 12px 16px}.bmw-panel .grid{grid-template-columns:1fr}.bmw-foot{margin:6px 12px 24px}}' +
'.bmw-mtabs{display:none;gap:8px;overflow-x:auto;padding:14px 0 0 16px;margin-right:60px}' +
'#bmw-radio .bmw-mtabs .sub{flex:none;padding:6px 12px;border-radius:16px;background:#2a2a2a;font-weight:600;font-size:13px}' +
'#bmw-radio .bmw-mtabs .sub.on{background:var(--g);color:#000}' +
'#bmw-radio .bmw-mtabs .sub small{margin-left:6px;opacity:.7}';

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
    note: '<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z"/></svg>',
    sp: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.6 14.4a.6.6 0 0 1-.9.2c-2.4-1.5-5.4-1.8-9-1a.6.6 0 1 1-.3-1.2c3.9-.9 7.3-.5 10 1.1.3.2.4.6.2.9zm1.2-2.7a.8.8 0 0 1-1.1.3c-2.7-1.7-6.9-2.2-10.1-1.2a.8.8 0 0 1-.5-1.5c3.7-1.1 8.3-.6 11.4 1.3.4.2.5.7.3 1.1zm.1-2.8C14.7 9 9.4 8.8 6.3 9.7a.9.9 0 1 1-.5-1.8c3.5-1.1 9.4-.9 13.1 1.3a.9.9 0 1 1-1 1.7z"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M12 6l6 6-1.4 1.4-3.6-3.6V19h-2V9.8l-3.6 3.6L6 12z"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 18l-6-6 1.4-1.4 3.6 3.6V5h2v9.2l3.6-3.6L18 12z"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 17.2V20h2.8l8.3-8.3-2.8-2.8zM19.7 7.3a1 1 0 0 0 0-1.4l-1.6-1.6a1 1 0 0 0-1.4 0l-1.3 1.3 2.8 2.8z"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M7 6V4h10v2h4v2H3V6zm-1 3h12l-1 11H7z"/></svg>'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function ago(iso) {
    var d = (Date.now() - new Date(iso).getTime()) / 864e5;
    if (isNaN(d)) return ''; if (d < 1) return 'today'; if (d < 2) return 'yesterday'; if (d < 14) return Math.floor(d) + ' days ago';
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toLowerCase();
  }
  function artStyle(s) { var c = SUB[s.subject] || SUBJECTS[0]; return 'background:linear-gradient(135deg,' + c.c1 + ',' + c.c2 + ')'; }
  function toast(msg) {
    var old = document.querySelector('.bmw-toast'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'bmw-toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4500);
  }

  /* ---------- build ---------- */
  function build() {
    if (built) return; built = true;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'bmw-radio'; document.body.appendChild(root);
    launcher = document.createElement('button'); launcher.className = 'bmw-launch'; launcher.title = 'bmsom radio';
    launcher.setAttribute('aria-label', 'Open bmsom radio'); launcher.innerHTML = I.note; launcher.onclick = openPage;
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
      if (k === 'toggle') toggle(); else if (k === 'next') step(1); else if (k === 'prev') prev();
      else if (k === 'shuf') { shuffle = !shuffle; saveState(); render(); }
      else if (k === 'rep') { repeat = repeat === 'all' ? 'one' : repeat === 'one' ? 'off' : 'all'; saveState(); render(); }
      else if (k === 'open') { if (mini) { mini = false; saveState(); render(); } else { if (cur) tab = cur.subject; openPage(); } }
      else if (k === 'mini') { mini = !mini; saveState(); render(); }
    });
    var seek = bar.querySelector('.bmw-seek input');
    seek.addEventListener('input', function () { if (audio && audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; });
    var vol = bar.querySelector('input.vol');
    vol.addEventListener('input', function () { ensureAudio().volume = vol.value / 100; try { if (ytp && ytReady) ytp.setVolume(+vol.value); } catch (e) {} saveState(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && page && !page.hidden) closePage(); });
    window.addEventListener('pagehide', saveState);
    setInterval(function () { if (audio && !audio.paused) saveState(); }, 5000);
  }

  function onTime() {
    if (!bar || !audio) return;
    var d = audio.duration || 0, c = audio.currentTime || 0;
    bar.querySelector('.c').textContent = fmt(c);
    bar.querySelector('.d').textContent = d && isFinite(d) ? fmt(d) : '0:00';
    var s = bar.querySelector('.bmw-seek input'); if (document.activeElement !== s) s.value = d ? Math.round(c / d * 1000) : 0;
  }

  function render() {
    if (!built) return;
    var has = !!cur, playing = !!(audio && !audio.paused) || ytPlaying();
    launcher.hidden = has || !!(page && !page.hidden);
    bar.hidden = !has;
    bar.classList.toggle('min', mini);
    bar.classList.toggle('sp', !!(cur && (cur.spotify || cur.yt)));
    document.body.style.paddingBottom = has && !mini ? '68px' : '';
    if (has) {
      var art = bar.querySelector('.bmw-art'); art.setAttribute('style', cur.yt ? 'background:#e62117' : cur.spotify ? 'background:#1db954' : artStyle(cur)); art.innerHTML = cur.spotify ? I.sp : I.note;
      bar.querySelector('.tt b').textContent = (cur.yt && ytTitle()) || cur.title;
      bar.querySelector('.tt span').textContent = (cur.yt ? 'youtube · ' : cur.spotify ? 'spotify · ' : '') + (SUB[cur.subject] || {}).name + (cur.note ? ' · ' + cur.note : '');
      bar.querySelector('[data-a=toggle]').innerHTML = playing && !cur.spotify ? I.pause : I.play;
      bar.querySelector('[data-a=shuf]').classList.toggle('on', shuffle);
      var r = bar.querySelector('[data-a=rep]'); r.classList.toggle('on', repeat !== 'off'); r.title = 'Repeat: ' + repeat;
      bar.querySelector('[data-a=mini]').innerHTML = mini ? I.expand : I.min;
      bar.querySelector('input.vol').value = Math.round((audio ? audio.volume : 1) * 100);
      onTime();
    }
    if (page) { page.classList.toggle('withbar', has && !mini); }
    if (page && !page.hidden) renderPage();
  }

  /* ---------- playlist page ---------- */
  function openPage() {
    build();
    if (!page) {
      page = document.createElement('div'); page.className = 'bmw-page'; page.setAttribute('role', 'region');
      page.setAttribute('aria-label', 'bmsom radio'); root.insertBefore(page, root.firstChild);
      page.addEventListener('click', onPageClick);
      page.addEventListener('submit', onSubmit);
    }
    page.hidden = false; refresh(true); render();
  }
  function closePage() { if (page) page.hidden = true; panel = null; render(); }

  function renderPage() {
    if (busy) return; // don't wipe a form mid-upload
    if (YTL[tab]) ytEnsure(tab);
    var S = SUB[tab], list = inTab(tab), playing = (audio && !audio.paused) || ytPlaying();
    var subs = SUBJECTS.map(function (s) {
      return '<button class="sub' + (s.id === tab ? ' on' : '') + '" data-a="tab" data-id="' + s.id + '">' + esc(s.name) + '<small>' + inTab(s.id).length + '</small></button>';
    }).join('');
    var rows = list.map(function (s, i) {
      var isCur = cur && cur.id === s.id;
      return '<div class="bmw-row' + (isCur ? ' cur' : '') + '" data-id="' + esc(s.id) + '">' +
        '<div class="num">' + (isCur && playing ? '♪' : (i + 1)) + '</div>' +
        '<div class="t"><b>' + esc(s.title) + '</b><span>' + (s.yt ? '<i class="bmw-spb" style="background:#e62117;color:#fff">youtube</i>' : '') + (s.spotify ? '<i class="bmw-spb">spotify ' + esc(s.spotify.split('/')[0]) + '</i>' : '') + esc(s.note || (s.spotify ? '' : ' ')) + '</span></div>' +
        '<div class="when">' + esc(ago(s.added)) + '</div>' +
        (key ? '<div class="own">' +
          '<button class="ic" data-a="up" title="Move up">' + I.up + '</button>' +
          '<button class="ic" data-a="down" title="Move down">' + I.down + '</button>' +
          '<button class="ic" data-a="edit" title="Edit">' + I.edit + '</button>' +
          '<button class="ic" data-a="del" title="Remove">' + I.del + '</button></div>'
          : '<div class="own"><button class="ic" data-a="play" title="Play">' + (isCur && playing ? I.pause : I.play) + '</button></div>') +
        '</div>';
    }).join('');
    var empty = '<div class="bmw-empty">nothing here yet' + (key ? ' — hit “add a track”.' : '. check back soon.') + '</div>';
    var opts = SUBJECTS.map(function (s) { return '<option value="' + s.id + '"' + (s.id === tab ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('');
    var form = '';
    if (panel === 'unlock') {
      form = '<form class="bmw-panel" data-f="unlock"><h3>uploader key</h3>' +
        '<label class="full">key<input name="key" type="password" autocomplete="off" required></label>' +
        '<div class="row"><button class="bmw-btn dark" type="submit">unlock</button><button class="bmw-btn" type="button" data-a="cancel">cancel</button>' +
        '<span class="hint">only needed on devices you upload from.</span></div></form>';
    } else if (panel === 'add') {
      form = '<form class="bmw-panel" data-f="add"><h3>add a track</h3><div class="grid">' +
        '<label class="full">upload a file (mp3, m4a, wav · up to ' + MAX_MB + ' mb) — made it on suno? download the mp3 there first<input name="file" type="file" accept="audio/*"></label>' +
        '<label class="full">or paste a link (spotify song or playlist, google drive, or a direct mp3 link)<input name="url" type="text" inputmode="url" placeholder="https://open.spotify.com/playlist/…"></label>' +
        '<label>title<input name="title" maxlength="120" placeholder="optional for spotify links"></label>' +
        '<label>playlist<select name="subject">' + opts + '</select></label>' +
        '<label class="full">little note (optional)<input name="note" maxlength="140" placeholder="e.g. the diuretics one"></label></div>' +
        '<div class="row"><button class="bmw-btn dark" type="submit">add for everyone</button><button class="bmw-btn" type="button" data-a="cancel">cancel</button>' +
        '<span class="hint">everyone on the site will be able to play it.</span></div></form>';
    } else if (panel && panel.indexOf('edit:') === 0) {
      var s = byId(panel.slice(5));
      if (s) form = '<form class="bmw-panel" data-f="edit" data-id="' + esc(s.id) + '"><h3>edit track</h3><div class="grid">' +
        '<label>title<input name="title" maxlength="120" required value="' + esc(s.title) + '"></label>' +
        '<label>playlist<select name="subject">' + SUBJECTS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === s.subject ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>' +
        '<label class="full">little note<input name="note" maxlength="140" value="' + esc(s.note || '') + '"></label></div>' +
        '<div class="row"><button class="bmw-btn dark" type="submit">save</button><button class="bmw-btn" type="button" data-a="cancel">cancel</button></div></form>';
    }
    var main = page.querySelector('.bmw-main'), top = main ? main.scrollTop : 0;
    page.innerHTML = '<aside class="bmw-side"><h2><span style="color:#1db954">' + I.note + '</span>bmsom radio</h2>' + subs + '</aside>' +
      '<main class="bmw-main"><button class="bmw-close" data-a="close" title="Back to BMSOM World" aria-label="Close">' + I.close + '</button>' +
      '<div class="bmw-mtabs">' + subs + '</div>' +
      '<section class="bmw-hero" style="background:linear-gradient(180deg,' + S.c2 + ',#121212)"><div class="bmw-cover" style="background:linear-gradient(135deg,' + S.c1 + ',' + S.c2 + ' 75%)"><small>bmsom radio</small>' + esc(S.name) + '<br>tape</div><div>' +
        '<div class="k">playlist</div><h1>' + esc(S.name) + ' tape</h1><p>' + esc(S.blurb) + ' · ' + list.length + (list.length === 1 ? ' track' : ' tracks') + '</p></div></section>' +
      '<div class="bmw-tools"><button class="bmw-big" data-a="playtab" title="Play">' + (playing && cur && cur.subject === tab ? I.pause : I.play) + '</button>' +
        '<button class="ic' + (shuffle ? ' on' : '') + '" data-a="shuf" title="Shuffle">' + I.shuf + '</button>' +
        (key ? '<button class="bmw-btn" data-a="add">+ add a track</button>' : '') + '</div>' +
      form +
      '<div class="bmw-list' + (key ? ' owner' : '') + '">' + (list.length ? '<div class="bmw-row head"><div class="num">#</div><div>title</div><div class="when">added</div><div></div></div>' + rows : empty) + '</div>' +
      '<div class="bmw-foot"><span>press play, then close this — it keeps going while you study.</span>' +
        (key ? '<button class="bmw-link" data-a="lock">lock uploader</button>' : '<button class="bmw-link" data-a="unlock">uploader?</button>') + '</div></main>';
    main = page.querySelector('.bmw-main'); main.scrollTop = top;
    var f = page.querySelector('.bmw-panel[data-f=unlock] input');
    if (f) f.focus();
  }

  function onPageClick(e) {
    var a = e.target.closest('[data-a]');
    var row = e.target.closest('.bmw-row:not(.head)'), id = row && row.getAttribute('data-id');
    if (!a) { if (row) playId(id); return; }
    var k = a.getAttribute('data-a');
    if (k === 'close') closePage();
    else if (k === 'tab') { tab = a.getAttribute('data-id'); panel = null; saveState(); render(); }
    else if (k === 'play') playId(id);
    else if (k === 'playtab') playTab();
    else if (k === 'shuf') { shuffle = !shuffle; saveState(); render(); }
    else if (k === 'add') { panel = 'add'; renderPage(); }
    else if (k === 'unlock') { panel = 'unlock'; renderPage(); }
    else if (k === 'cancel') { panel = null; renderPage(); }
    else if (k === 'lock') { key = null; lsSet(LS_KEY, null); panel = null; renderPage(); }
    else if (k === 'edit') { if (String(id).indexOf('yt:') === 0) { toast('that’s a built-in youtube playlist.'); return; } panel = 'edit:' + id; renderPage(); }
    else if (k === 'up' || k === 'down') move(id, k === 'up' ? -1 : 1);
    else if (k === 'del') {
      var s = byId(id); if (!s) return;
      if (s.yt) { toast('that’s a built-in youtube playlist.'); return; }
      if (a.getAttribute('data-sure') !== '1') { a.setAttribute('data-sure', '1'); a.style.color = '#c0392b'; a.title = 'Click again to remove'; toast('click the bin again to remove “' + s.title + '” for everyone.'); return; }
      if (cur && cur.id === id) { audio.pause(); audio.removeAttribute('src'); hideSpotify(); cur = null; saveState(); }
      songs = songs.filter(function (x) { return x.id !== id; }); render();
      call('remove', { key: key, id: id }).then(function () { refresh(true); toast('removed.'); }).catch(function (err) { toast(err.message); refresh(true); });
    }
  }
  function move(id, dir) {
    if (String(id).indexOf('yt:') === 0) return;
    var l = inTab(tab).filter(function (s) { return !s.yt; }).map(function (s) { return s.id; }), i = l.indexOf(id), j = i + dir;
    if (i < 0 || j < 0 || j >= l.length) return;
    l.splice(j, 0, l.splice(i, 1)[0]);
    var others = songs.filter(function (s) { return s.subject !== tab; });
    songs = others.concat(l.map(byId)); render();
    call('reorder', { key: key, subject: tab, order: l }).catch(function (err) { toast(err.message); refresh(true); });
  }

  function onSubmit(e) {
    e.preventDefault();
    var f = e.target, kind = f.getAttribute('data-f');
    if (kind === 'unlock') {
      var k = f.key.value.trim();
      call('check', { key: k }).then(function () { key = k; lsSet(LS_KEY, k); panel = null; renderPage(); toast('uploader unlocked on this device.'); })
        .catch(function (err) { toast(err.message); });
    } else if (kind === 'edit') {
      var id = f.getAttribute('data-id');
      call('edit', { key: key, id: id, title: f.title.value, note: f.note.value, subject: f.subject.value })
        .then(function () { panel = null; refresh(true); toast('saved.'); }).catch(function (err) { toast(err.message); });
    } else if (kind === 'add') {
      var file = f.file.files && f.file.files[0], url = f.url.value.trim();
      if (url && /suno\.(com|ai)/i.test(url)) { toast(SUNO_MSG); return; }
      if (url) {
        var lb = f.querySelector('[type=submit]');
        busy = true; lb.disabled = true; lb.textContent = 'adding…';
        call('addLink', { key: key, url: url, title: f.title.value, subject: f.subject.value, note: f.note.value })
          .then(function (s) { busy = false; panel = null; tab = s.subject; refresh(true); toast('“' + s.title + '” is up for everyone.'); })
          .catch(function (err) { busy = false; lb.disabled = false; lb.textContent = 'add for everyone'; toast(err.message); });
        return;
      }
      if (!file) { toast('paste a link or pick a file first.'); return; }
      if (!f.title.value.trim()) { toast('give the track a title.'); return; }
      if (file.size > MAX_MB * 1048576) { toast('that file is over ' + MAX_MB + ' mb — try a smaller mp3.'); return; }
      var btn = f.querySelector('[type=submit]'), meta = { title: f.title.value, subject: f.subject.value, note: f.note.value };
      busy = true; btn.disabled = true; btn.textContent = 'uploading…';
      var rd = new FileReader();
      rd.onload = function () {
        var data = String(rd.result).split(',')[1] || '';
        call('upload', { key: key, data: data, name: file.name, mime: file.type || 'audio/mpeg', title: meta.title, subject: meta.subject, note: meta.note })
          .then(function (s) { busy = false; panel = null; tab = s.subject; refresh(true); toast('“' + s.title + '” is up for everyone.'); })
          .catch(function (err) { busy = false; btn.disabled = false; btn.textContent = 'add for everyone'; toast(err.message); });
      };
      rd.onerror = function () { busy = false; btn.disabled = false; btn.textContent = 'add for everyone'; toast('couldn’t read that file.'); };
      rd.readAsDataURL(file);
    }
  }

  /* ---------- boot ---------- */
  function boot() {
    build();
    var st = lsGet(LS, {}) || {};
    shuffle = !!st.shuffle; repeat = st.repeat || 'all'; mini = !!st.mini; if (SUB[st.tab]) tab = st.tab;
    if (st.id) { var s = byId(st.id); if (s) load(s, false, st.t || 0); }
    render();
    if (st.id) refresh();
  }

  window.BMWRadio = { open: openPage, close: closePage, toggle: toggle, next: function () { step(1); }, prev: prev };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
