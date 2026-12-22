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
  function rawRequest(fn, args, token) {
    return fetch(EXEC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args || [], gateToken: token || '' }),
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
      overlay.style.cssText = 'position:fixed!important;inset:0!important;z-index:2147483647!important;display:flex!important;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:radial-gradient(ellipse at 50% 25%,#2d231b 0%,#101115 68%);font-family:system-ui,-apple-system,sans-serif;color:#f5ede0;';
      overlay.innerHTML = '<form id="bmsom-site-unlock-form" style="width:min(100%,380px);box-sizing:border-box;padding:36px 28px;background:#17191d;border:1px solid #705c42;border-radius:18px;box-shadow:0 18px 70px #0009;text-align:left;color:#f5ede0">' +
        '<h1 id="bmsom-access-title" style="font-size:38px;letter-spacing:.12em;color:#e6c38b;text-align:center;margin:0 0 8px;font-weight:750">BMSOM</h1>' +
        '<p style="font-size:15px;text-align:center;color:#bbb4a9;margin:0 0 26px">Private study space</p>' +
        '<label for="bmsom-access-password" style="display:block;font-size:14px;font-weight:650;margin-bottom:8px;color:#eae0d1">Site password</label>' +
        '<input id="bmsom-access-password" type="password" name="password" autocomplete="current-password" required maxlength="128" style="display:block;box-sizing:border-box;width:100%;height:48px;border:1px solid #665c4a;border-radius:10px;padding:0 12px;background:#101115;color:#fff;font-size:18px;outline-offset:3px">' +
        '<p id="bmsom-access-error" role="alert" style="min-height:20px;color:#ffaca5;font-size:13px;margin:9px 0"></p>' +
        '<button type="submit" style="display:block;width:100%;height:46px;border:0;border-radius:10px;font-size:16px;font-weight:700;background:#e6c38b;color:#211a12;cursor:pointer">Unlock BMSOM</button></form>';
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
          button.textContent = 'Unlock BMSOM';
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
  function callServer(fn, args) {
    return unlockPrompt().then(function (token) {
      return rawRequest(fn, args, token).catch(function (err) {
        if (!err || err.message !== 'BMSOM_ACCESS_REQUIRED') throw err;
        // Session expired or was revoked. Re-authenticate without dropping an open quiz.
        if (currentToken() === token) setToken('');
        return unlockPrompt().then(function (freshToken) { return rawRequest(fn, args, freshToken); });
      });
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
