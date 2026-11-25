/* BMSOM World fast-site bridge.
   Stands in for google.script.* so the page can run outside Apps Script.
   Every server call goes to the same Apps Script web app as before. */
(function () {
  'use strict';
  var EXEC_URL = 'https://script.google.com/macros/s/AKfycbz-Rp0KBD6_Pzlzb15eC4aLGBt0NrO6WNQOUd4HfNXKcuV8qBKFBe_oFEVMFnv5mvXV/exec';

  function callServer(fn, args) {
    return fetch(EXEC_URL, {
      method: 'POST',
      // text/plain keeps this a "simple" request, so there is no CORS preflight.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args || [] }),
      redirect: 'follow',
      credentials: 'omit'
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
