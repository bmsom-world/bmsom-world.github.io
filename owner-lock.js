/* BMSOM: site password on/off switch inside "Your account".
   Only the owner account sees it. The server checks the owner on every read and
   change, so hiding the switch here is only for tidiness, not for security. */
(function () {
  'use strict';
  if (window.__bmsomOwnerLock) return; window.__bmsomOwnerLock = true;
  var box = null, locked = true, busy = false, seq = 0;

  function token() { try { return authToken || ''; } catch (e) { return ''; } }
  function ask(value) {
    var args = [token()];
    if (typeof value === 'boolean') args.push(value);
    return window.__bmsomCallServer('bmsomSiteLockSetting', args);
  }
  function build(dialog) {
    if (box && box.isConnected) return;
    if (!document.getElementById('bmsomOwnerLockCss')) {
      var st = document.createElement('style'); st.id = 'bmsomOwnerLockCss';
      st.textContent = '#bmsomOwnerLock{border-top:1px solid #8885;margin-top:14px;padding-top:14px}' +
        '#bmsomOwnerLock[hidden]{display:none!important}' +
        '#bmsomOwnerLock .olRow{display:flex;align-items:center;justify-content:space-between;gap:14px}' +
        '#bmsomOwnerLock .olName{font-weight:700}' +
        '#bmsomOwnerLock .olSwitch{all:unset;box-sizing:border-box;flex:0 0 auto;width:54px;height:32px;border-radius:99px;background:#7a7f8a;position:relative;cursor:pointer;transition:background .15s}' +
        '#bmsomOwnerLock .olSwitch::after{content:"";position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}' +
        '#bmsomOwnerLock .olSwitch[aria-checked=true]{background:#2f8f5b}' +
        '#bmsomOwnerLock .olSwitch[aria-checked=true]::after{transform:translateX(22px)}' +
        '#bmsomOwnerLock .olSwitch:focus-visible{outline:3px solid #e6bc74;outline-offset:2px}' +
        '#bmsomOwnerLock .olSwitch:disabled{opacity:.6;cursor:wait}' +
        '#bmsomOwnerLock .olNote{margin:8px 0 14px;font-size:13px;line-height:1.45}';
      document.head.appendChild(st);
    }
    box = document.createElement('section'); box.id = 'bmsomOwnerLock'; box.hidden = true;
    box.innerHTML = '<div class="olRow"><span class="olName" id="bmsomOwnerLockName">Site password</span>' +
      '<button type="button" class="olSwitch" role="switch" aria-labelledby="bmsomOwnerLockName" aria-checked="true"></button></div>' +
      '<p class="olNote" role="status" aria-live="polite"></p>';
    var footer = dialog.querySelector('footer');
    if (footer) dialog.insertBefore(box, footer); else dialog.appendChild(box);
    box.querySelector('button').addEventListener('click', change);
  }
  function paint(note) {
    var b = box.querySelector('button');
    b.setAttribute('aria-checked', String(locked)); b.disabled = busy;
    box.querySelector('.olNote').textContent = note || (locked
      ? 'On. Visitors need the password to open the site.'
      : 'Off. Anyone with the link can open the site.');
  }
  function change() {
    if (busy) return;
    var want = !locked, mine = ++seq; busy = true; paint(want ? 'Turning on…' : 'Turning off…');
    ask(want).then(function (r) { if (mine !== seq) return; busy = false; locked = r.locked !== false; paint(); },
      function (e) { if (mine !== seq) return; busy = false; paint('Not changed. ' + ((e && e.message) || 'Try again.')); });
  }
  function opened(dialog) {
    var mine = ++seq; busy = false; build(dialog); box.hidden = true;
    if (!token()) return;
    // Everyone except the owner gets an error here, and the switch stays hidden.
    ask().then(function (r) { if (mine !== seq || !r) return; locked = r.locked !== false; box.hidden = false; paint(); }, function () {});
  }
  function start() {
    var dialog = document.getElementById('bmsomAccountDialog'); if (!dialog) return;
    new MutationObserver(function () { if (dialog.open) opened(dialog); }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    if (dialog.open) opened(dialog);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
