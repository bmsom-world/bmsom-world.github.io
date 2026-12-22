/* BMSOM fast-site bridge.
   Stands in for google.script.* so the page can run outside Apps Script.
   Every server call goes to the same Apps Script web app as before. */
(function () {
  'use strict';
  var EXEC_URL = 'https://script.google.com/macros/s/AKfycbz-Rp0KBD6_Pzlzb15eC4aLGBt0NrO6WNQOUd4HfNXKcuV8qBKFBe_oFEVMFnv5mvXV/exec';

  // The password is verified by Apps Script; the browser stores only an expiring token.
  var ACCESS_KEY = 'bmsom-site-access-token-v1';
  var gate = window.__bmsomSiteGateState || (window.__bmsomSiteGateState = { token: '', pending: null });

  function currentToken() {
    if (gate.token) return gate.token;
    try { gate.token = sessionStorage.getItem(ACCESS_KEY) || ''; } catch (_) {}
    return gate.token;
  }
  function setToken(token) {
    gate.token = token || '';
    try {
      if (gate.token) sessionStorage.setItem(ACCESS_KEY, gate.token);
      else sessionStorage.removeItem(ACCESS_KEY);
    } catch (_) {}
  }
  // A signed-in account the owner listed on the server skips the site password.
  // The server checks the signed account token; a name alone is never enough.
  function accountToken() {
    try { return localStorage.getItem('bmsom_auth_token') || ''; } catch (_) { return ''; }
  }
  function rawRequest(fn, args, token) {
    return fetch(EXEC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args || [], gateToken: token || '', accountToken: accountToken() }),
      redirect: 'follow',
      credentials: 'omit',
      cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) throw new Error('Server returned ' + res.status);
      return res.json();
    }).then(function (data) {
      if (!data || !data.ok) {
        var err = new Error((data && data.error) || 'Server error');
        err.name = 'ScriptError';
        throw err;
      }
      return data.result;
    });
  }
  function unlockPrompt() {
    if (currentToken()) return Promise.resolve(currentToken());
    if (gate.pending) return gate.pending;
    gate.pending = new Promise(function (resolve) {
      var overlay = document.createElement('div');
      overlay.id = 'bmsom-site-password-gate';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'bmsom-access-title');
      // Use the same MedievalSharp/Cinzel type, burgundy crest and gold portal as BMSOM's original Common Room.
      var fontLink = document.getElementById('bmsom-access-fonts');
      if (!fontLink) {
        fontLink = document.createElement('link');
        fontLink.id = 'bmsom-access-fonts';
        fontLink.rel = 'stylesheet';
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=MedievalSharp&display=swap';
        (document.head || document.documentElement).appendChild(fontLink);
      }
      overlay.style.cssText = 'position:fixed!important;inset:0!important;z-index:2147483647!important;display:flex!important;align-items:flex-start;justify-content:center;padding:clamp(24px,7vh,80px) 18px 24px;box-sizing:border-box;overflow:auto;background:radial-gradient(ellipse at 50% 26%,#382626 0%,#1d2025 39%,#0b1018 82%);font-family:system-ui,-apple-system,sans-serif;color:#f2e2c6;';
      overlay.innerHTML = '<style>' +
        '#bmsom-site-password-gate *{box-sizing:border-box}#bmsom-site-password-gate .gate-aura{position:absolute;inset:0;pointer-events:none;overflow:hidden;background:repeating-linear-gradient(90deg,transparent 0 19.8%,#c59c6110 20%,transparent 20.3% 40%),radial-gradient(ellipse at 14% 52%,#99724e14,transparent 36%),radial-gradient(ellipse at 84% 52%,#98713e19,transparent 32%)}' +
        '#bmsom-site-password-gate .gate-arches{position:absolute;inset:40px 8% auto;height:76vh;opacity:.17;border:1px solid #bd9858;border-radius:45% 45% 0 0;box-shadow:inset 0 0 0 16px #b48b4f18,0 0 0 10px #a3804b12}' +
        '#bmsom-site-password-gate .gate-panel{position:relative;width:min(100%,570px);border:1px solid #cf9f50;border-top:3px solid #f2d68c;border-radius:17px;padding:0;overflow:hidden;background:radial-gradient(ellipse at 15% 10%,#44212775,transparent 62%),linear-gradient(128deg,#28201f,#171b23 72%);box-shadow:0 0 0 5px #755c2c30,0 28px 80px #000b;color:#f4e3c4;text-align:left}' +
        '#bmsom-site-password-gate .gate-panel:after{content:"";position:absolute;inset:8px;border:1px solid #a17b3d65;border-radius:10px;pointer-events:none}' +
        '#bmsom-site-password-gate .gate-banner{height:97px;position:relative;display:flex;align-items:flex-start;justify-content:center;overflow:hidden;border-bottom:1px solid #b38d5070;background:radial-gradient(ellipse at 50% 115%,#c498563a,transparent 55%),repeating-linear-gradient(88deg,transparent 0 25px,#d0975b0a 26px,#230b16aa 28px,transparent 31px),linear-gradient(90deg,#3f111e,#5e2530 30%,#2e101b 50%,#5b2630 70%,#3e1420)}' +
        '#bmsom-site-password-gate .gate-banner:before{content:"";width:218px;height:180px;border:3px double #e3b65b80;border-radius:50% 50% 0 0;position:absolute;top:-41px;box-shadow:0 0 0 5px #e8b76114}' +
        '#bmsom-site-password-gate .gate-shield{position:relative;z-index:1;margin-top:10px;width:67px;height:77px;clip-path:polygon(5% 0,95% 0,100% 72%,50% 100%,0 72%);background:linear-gradient(145deg,#8c3c43,#622331 70%,#471722);filter:drop-shadow(0 5px 6px #160b0d);color:#e6bc74;display:flex;align-items:center;justify-content:center;flex-direction:column;font-family:Georgia,serif;font-weight:700;font-size:27px;line-height:.9;text-shadow:0 1px 3px #5a2916}' +
        '#bmsom-site-password-gate .gate-content{position:relative;z-index:2;padding:15px 44px 23px}#bmsom-site-password-gate .gate-kicker{font-family:"Cinzel Decorative",Georgia,serif;text-align:center;color:#d7b86e;letter-spacing:.046em;font-weight:700;font-size:11px;margin:0 0 8px}' +
        '#bmsom-site-password-gate h1{font-family:MedievalSharp,Georgia,serif;font-weight:400;font-size:clamp(29px,5.4vw,42px);line-height:1.12;letter-spacing:.01em;color:#ffe0a4;text-shadow:0 2px 12px #b57e2e40;text-align:center;margin:0 0 12px}' +
        '#bmsom-site-password-gate .gate-copy{text-align:center;color:#e6d4b9;font-size:14px;line-height:1.55;margin:0 0 20px}' +
        '#bmsom-site-password-gate label{display:block;color:#e8d8b9;font-size:13px;font-weight:650;margin-bottom:7px}#bmsom-site-password-gate input{display:block;width:100%;height:49px;border:1px solid #bc955c80;border-radius:7px;padding:0 13px;background:#0d1219;color:#fae9c6;font-size:18px;outline:none}#bmsom-site-password-gate input:focus-visible{border-color:#efcf8b;box-shadow:0 0 0 3px #c796402a}' +
        '#bmsom-site-password-gate [role=alert]{min-height:16px;color:#f6a49b;font-size:13px;margin:6px 0}#bmsom-site-password-gate [role=alert]:empty{min-height:0;margin:0}' +
        '#bmsom-site-password-gate button{display:block;width:100%;height:49px;border:1px solid #f4d494;border-radius:8px;font-size:14px;font-weight:750;background:linear-gradient(105deg,#f3d899,#bf8b3b);color:#27160d;cursor:pointer;box-shadow:0 3px 10px #0004;margin-top:18px}#bmsom-site-password-gate button:focus-visible{outline:2px solid #f6dca8;outline-offset:3px}#bmsom-site-password-gate button:disabled{opacity:.72;cursor:wait}' +
        '#bmsom-site-password-gate .gate-ornament{text-align:center;letter-spacing:16px;color:#d3a85a9c;font-size:12px;margin:23px 0 -13px}#bmsom-site-password-gate .gate-brand{position:absolute;bottom:8vh;left:50%;transform:translateX(-50%);font-family:MedievalSharp,Georgia,serif;font-size:clamp(50px,14vw,150px);line-height:1;color:#dfbc7620;letter-spacing:.08em;white-space:nowrap;pointer-events:none;text-shadow:0 0 20px #deaf5820}' +
        '@media(max-width:500px){#bmsom-site-password-gate .gate-content{padding:16px 24px 25px}#bmsom-site-password-gate .gate-banner{height:83px}#bmsom-site-password-gate .gate-shield{height:65px;width:57px;font-size:23px}}' +
        '</style><div class="gate-aura" aria-hidden="true"><div class="gate-arches"></div><div class="gate-brand">BMSOM</div></div>' +
        '<form id="bmsom-site-unlock-form" class="gate-panel"><div class="gate-banner" aria-hidden="true"><div class="gate-shield"><span>♜</span><span>G</span></div></div>' +
        '<div class="gate-content"><div class="gate-kicker">✦ BMSOM COMMON ROOM ✦</div><h1 id="bmsom-access-title">Enter the Common Room</h1>' +
        '<p class="gate-copy">Enter the site password to access your private study space.</p>' +
        '<label for="bmsom-access-password">Site password</label><input id="bmsom-access-password" type="password" name="password" autocomplete="current-password" required maxlength="128">' +
        '<p id="bmsom-access-error" role="alert"></p><button type="submit">Enter</button><div class="gate-ornament" aria-hidden="true">◇ ✦ ◇</div></div></form>';
      (document.body || document.documentElement).appendChild(overlay);
      var form = overlay.querySelector('form');
      var input = overlay.querySelector('input');
      var button = overlay.querySelector('button');
      var error = overlay.querySelector('[role="alert"]');
      input.focus();
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (button.disabled || !input.value) return;
        var password = input.value;
        input.value = '';
        input.disabled = button.disabled = true;
        button.textContent = 'Checking…';
        error.textContent = '';
        rawRequest('bmsomUnlockSite', [password], '').then(function (result) {
          if (!result || !/^[a-f0-9]{64}$/.test(result.token || '')) throw new Error('Unlock did not return a valid session.');
          setToken(result.token);
          overlay.remove();
          gate.pending = null;
          resolve(result.token);
        }).catch(function (err) {
          error.textContent = err && err.message ? err.message : 'Could not unlock. Try again.';
          input.disabled = button.disabled = false;
          button.textContent = 'Enter';
          input.focus();
        });
      });
      overlay.addEventListener('keydown', function (event) {
        if (event.key === 'Tab' && !input.disabled && !button.disabled) {
          if (event.shiftKey && document.activeElement === input) { event.preventDefault(); button.focus(); }
          else if (!event.shiftKey && document.activeElement === button) { event.preventDefault(); input.focus(); }
        }
      });
    });
    return gate.pending;
  }
  // The owner can turn the site password on or off, so ask the server first and
  // show the password screen only when the server says it is needed.
  function callServer(fn, args) {
    if (gate.pending) return gate.pending.then(function (token) { return rawRequest(fn, args, token); });
    var token = currentToken();
    return rawRequest(fn, args, token).catch(function (err) {
      if (!err || err.message !== 'BMSOM_ACCESS_REQUIRED') throw err;
      // No session, or it expired or was revoked. Re-authenticate without dropping an open quiz.
      if (currentToken() === token) setToken('');
      return unlockPrompt().then(function (freshToken) { return rawRequest(fn, args, freshToken); });
    });
  }
  window.__bmsomRequireAccess = unlockPrompt;
  window.__bmsomLockSite = function () {
    var token = currentToken();
    var request = token ? rawRequest('bmsomLockSite', [], token).catch(function () {}) : Promise.resolve();
    return request.then(function () { setToken(''); location.reload(); });
  };

  function makeRunner(success, failure, userObject) {
    var base = {
      withSuccessHandler: function (fn) { return makeRunner(fn, failure, userObject); },
      withFailureHandler: function (fn) { return makeRunner(success, fn, userObject); },
      withUserObject: function (obj) { return makeRunner(success, failure, obj); }
    };
    return new Proxy(base, {
      get: function (target, name) {
        if (name in target) return target[name];
        if (typeof name !== 'string') return undefined;
        return function () {
          var args = Array.prototype.slice.call(arguments);
          callServer(name, args).then(function (result) {
            if (success) success(result, userObject);
          }, function (err) {
            if (failure) failure(err, userObject);
            else console.error('[bmsom] ' + name + ' failed:', err);
          });
        };
      }
    });
  }

  function parseQuery(search) {
    var parameter = {}, parameters = {};
    new URLSearchParams(search).forEach(function (value, key) {
      if (!(key in parameter)) parameter[key] = value;
      (parameters[key] = parameters[key] || []).push(value);
    });
    return { parameter: parameter, parameters: parameters };
  }

  function buildUrl(query, hash) {
    var url = location.pathname;
    if (query && typeof query === 'object') {
      var p = new URLSearchParams();
      Object.keys(query).forEach(function (k) {
        var v = query[k];
        (Array.isArray(v) ? v : [v]).forEach(function (x) { p.append(k, x); });
      });
      var s = p.toString();
      if (s) url += '?' + s;
    } else {
      url += location.search;
    }
    if (hash != null) url += hash ? '#' + String(hash).replace(/^#/, '') : '';
    else url += location.hash;
    return url;
  }

  var changeHandler = null;
  window.addEventListener('popstate', function (e) {
    if (!changeHandler) return;
    var q = parseQuery(location.search);
    changeHandler({ state: e.state, location: { parameter: q.parameter, parameters: q.parameters, hash: location.hash.replace(/^#/, '') } });
  });

  window.google = window.google || {};
  window.google.script = {
    run: makeRunner(null, null, undefined),
    url: {
      getLocation: function (cb) {
        var q = parseQuery(location.search);
        cb({ parameter: q.parameter, parameters: q.parameters, hash: location.hash.replace(/^#/, '') });
      }
    },
    history: {
      push: function (state, query, hash) { history.pushState(state, '', buildUrl(query, hash)); },
      replace: function (state, query, hash) { history.replaceState(state, '', buildUrl(query, hash)); },
      setChangeHandler: function (fn) { changeHandler = fn; }
    },
    host: {
      origin: location.origin,
      close: function () {},
      setHeight: function () {},
      setWidth: function () {},
      editor: { focus: function () {} }
    }
  };

  window.__bmsomCallServer = callServer;
})();
