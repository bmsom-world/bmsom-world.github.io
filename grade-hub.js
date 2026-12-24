/* BMSOM Grade Hub — every Year 2 subject's grade calculator in one place,
   at the bottom of the BMSOM home page.
   - Weights come from the page's own grade-ledger script (same source as the
     old per-subject "Enchanted Marks Ledger"), so nothing is duplicated here.
   - Signed in: grades save to the same private server record the old ledger
     used (getMySubjectGradeCalculator / saveMySubjectGradeCalculator).
     Signed out: grades save on this device.
   - Nothing is drawn or requested until the hub is opened. */
(function () {
  'use strict';
  if (window.__bmsomGradeHub) return;
  window.__bmsomGradeHub = true;

  var FALLBACK = {
    ANES: ['Anesthesiology', 0.5], BEHMED: ['Behavioral Medicine 1', 1], 'CLIN EPI': ['Clinical Epidemiology', 1],
    CP: ['Clinical Pathology', 3], ETH: ['Medical Ethics 2', 1], MCB: ['Microbiology', 4], MED1: ['Medicine 1', 6],
    MPPRC: ['Medical Pathologic Pharmacologic Radiologic Conference', null], NEURO: ['Neuroscience 2', 1],
    OB: ['Obstetrics 1', 1.5], PARA: ['Parasitology', 1.5], PATHO: ['Pathology', 7], PEDIA: ['Pediatrics 1', 0.5],
    PHARMA: ['Pharmacology', 5], PREV: ['Preventive Medicine 2', 1], SURG: ['Surgery 1', 3]
  };
  var LS = 'bmsom-gradehub-v1|';
  var S = { schemes: null, subjects: null, cur: '', recs: {}, acct: null, open: false, edit: false,
    fetched: {}, fetching: {}, timers: {}, saving: {}, again: {}, seq: 0, msg: {} };

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function num(v) { if (v == null || String(v).trim() === '') return null; var n = Number(v); return isFinite(n) ? n : null; }
  function nice(v) { return (Math.round(v * 100) / 100).toFixed(2); }
  function short(v) { var s = nice(v); return s.replace(/\.00$/, '').replace(/(\.\d)0$/, '$1'); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function vstr(v) { return v == null ? '' : String(v); }
  var idn = 0;
  function newId(p) { return p + '_' + (++idn) + '_' + Date.now().toString(36); }
  function token() { try { return (typeof authToken !== 'undefined' && authToken) ? authToken : ''; } catch (e) { return ''; } }
  function acctKey() {
    try { if (typeof bmsomAccountKey_ === 'function') { var k = bmsomAccountKey_(); if (k && token()) return k; } } catch (e) {}
    return 'guest';
  }
  function runner() { return window.google && google.script && google.script.run ? google.script.run : null; }

  function schemes() {
    if (S.schemes) return S.schemes;
    var sc = $('bmsomHogwartsGradeLedgerScript'), t = sc ? sc.textContent : '', out = {};
    var i = t.indexOf('var SCHEMES=');
    if (i >= 0) {
      var j = t.indexOf('\n', i);
      var line = t.slice(i + 12, j < 0 ? undefined : j).trim().replace(/;\s*$/, '');
      try { out = JSON.parse(line); } catch (e) { out = {}; }
    }
    if (Object.keys(out).length) S.schemes = out;
    return out;
  }

  /* units shown on the home subject card, when the record has none */
  function cardUnits(code) {
    var c = document.querySelector('#homeSubjectGrid .studySubjectCard[data-subject="' + String(code).replace(/"/g, '') + '"]'); if (!c) return null;
    var m = (c.textContent || '').match(/([\d.]+)\s*units?\b/i); return m ? parseFloat(m[1]) || null : null;
  }
  function subjects() {
    if (S.subjects && S.subjects.length) return S.subjects;
    var sch = schemes(), list = [], seen = {};
    var boot = null;
    try { boot = (typeof bootstrapData !== 'undefined' && bootstrapData) ? bootstrapData.subjects : null; } catch (e) {}
    (boot || []).forEach(function (s) {
      var code = String(s.code || '').toUpperCase();
      if (!code || !sch[code] || seen[code]) return;
      seen[code] = 1;
      var units = s.studyProfile && Number(s.studyProfile.units) > 0 ? Number(s.studyProfile.units) : (FALLBACK[code] && FALLBACK[code][1] ? FALLBACK[code][1] : cardUnits(code));
      list.push({ code: code, name: s.displayName || (FALLBACK[code] || [code])[0], units: units });
    });
    Object.keys(sch).forEach(function (code) {
      if (seen[code]) return;
      list.push({ code: code, name: (FALLBACK[code] || [code])[0], units: FALLBACK[code] ? FALLBACK[code][1] : null });
    });
    list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (boot) S.subjects = list;
    return list;
  }
  function subj(code) { var l = subjects(); for (var i = 0; i < l.length; i++) if (l[i].code === code) return l[i]; return { code: code, name: code, units: null }; }
  /* the Samplex Hub shows a subject's units beside its name; null when none are on record */
  window.bmsomSubjectUnits = function (code) { try { var u = subj(String(code || '').toUpperCase()).units; return u > 0 ? u : null; } catch (e) { return null; } };

  /* ---------- records ---------- */
  function freshGroups(code) {
    var cfg = schemes()[code] || { groups: [{ title: 'Course grade', weight: '100', parts: [{ label: 'Examinations', weight: '100', marks: [{ label: 'Exam 1' }] }] }] };
    var groups = clone(cfg.groups);
    // A subject with a single grade section: that section is the whole grade.
    if (groups.length === 1 && vstr(groups[0].weight).trim() === '') groups[0].weight = '100';
    return groups.map(function (g, gi) {
      return { id: 'grp_' + gi, title: g.title || 'Grade section', weight: vstr(g.weight), certainty: g.certainty || '', note: g.note || '',
        parts: (g.parts || []).map(function (p, pi) {
          return { id: 'p_' + gi + '_' + pi, label: p.label || 'Assessment', weight: vstr(p.weight),
            marks: (p.marks && p.marks.length ? p.marks : [{ label: 'Score 1' }]).map(function (m) { return { id: newId('m'), label: m.label || 'Score', score: '', outOf: '' }; }) };
        }) };
    });
  }
  function freshRec(code) { return { groups: freshGroups(code), legacyRows: [], target: 75, updatedAt: '' }; }
  function fromServerRecord(code, rec, updatedAt) {
    if (rec && Number(rec.version) >= 2 && Array.isArray(rec.groups) && rec.groups.length) {
      return { groups: clone(rec.groups), legacyRows: Array.isArray(rec.legacyRows) ? clone(rec.legacyRows) : [], target: num(rec.target) != null ? Number(rec.target) : 75, updatedAt: updatedAt || '' };
    }
    var r = freshRec(code);
    if (rec && Array.isArray(rec.rows)) r.legacyRows = clone(rec.rows);
    if (rec && num(rec.target) != null) r.target = Number(rec.target);
    r.updatedAt = updatedAt || '';
    return r;
  }
  function hasScores(rec) {
    return !!(rec && rec.groups && rec.groups.some(function (g) { return g.parts.some(function (p) { return p.marks.some(function (m) { return String(m.score).trim() !== '' || String(m.outOf).trim() !== ''; }); }); }));
  }
  function lsKey(code) { return LS + acctKey() + '|' + code; }
  function readLocal(code, acct) {
    try { var t = localStorage.getItem(LS + (acct || acctKey()) + '|' + code); return t ? JSON.parse(t) : null; } catch (e) { return null; }
  }
  function writeLocal(code) {
    try { var r = S.recs[code]; if (r) localStorage.setItem(lsKey(code), JSON.stringify(r)); } catch (e) {}
  }

  /* ---------- the maths (same rules as the old ledger) ---------- */
  function calc(rec) {
    var total = 0, earned = 0, completed = 0, errors = [], provisional = false, allOk = true, gv = [], pv = [];
    rec.groups.forEach(function (g, gi) {
      var gw = num(g.weight);
      if (gw === null) { errors.push('Set how much "' + g.title + '" counts'); allOk = false; gw = 0; }
      else if (gw < 0 || gw > 100) { errors.push('"' + g.title + '" share must be 0–100%'); allOk = false; gw = 0; }
      total += gw;
      var ptotal = 0, gE = 0, gC = 0; pv[gi] = [];
      g.parts.forEach(function (p, pi) {
        var pw = num(p.weight);
        if (pw === null) { if (gw > 0) { errors.push('Set the weight of "' + p.label + '"'); allOk = false; } pw = 0; }
        else if (pw < 0 || pw > 100) { errors.push('"' + p.label + '" weight must be 0–100%'); allOk = false; pw = 0; }
        ptotal += pw;
        var sc = 0, mx = 0, blank = 0, bad = false, filled = 0;
        p.marks.forEach(function (m) {
          var s = num(m.score), t = num(m.outOf);
          if (s === null && t === null) { blank++; return; }
          if (s === null || t === null || t <= 0 || s < 0 || s > t) { bad = true; return; }
          sc += s; mx += t; filled++;
        });
        pv[gi][pi] = bad ? 'bad' : (filled && mx ? sc / mx * 100 : null);
        if (bad) { errors.push('Check the scores in "' + p.label + '"'); allOk = false; }
        else if (mx > 0 && gw > 0 && pw > 0) { var eff = gw * pw / 100; earned += eff * sc / mx; completed += eff; gE += pw * sc / mx; gC += pw; if (blank) provisional = true; }
      });
      if (gw > 0 && Math.abs(ptotal - 100) > 0.015) { errors.push('Weights in "' + g.title + '" add up to ' + short(ptotal) + '%, not 100%'); allOk = false; }
      gv[gi] = gC ? gE / gC * 100 : null;
    });
    if (Math.abs(total - 100) > 0.015) { errors.push('Section shares add up to ' + short(total) + '%, not 100%'); allOk = false; }
    var valid = allOk && !errors.length;
    var target = num(rec.target); if (target === null || target < 0 || target > 100) target = 75;
    var left = 100 - completed, needed = left > 0.0001 ? (target - earned) * 100 / left : null;
    return { valid: valid, errors: errors, earned: earned, completed: completed, current: completed ? earned / completed * 100 : null,
      needed: needed, target: target, provisional: provisional, gv: gv, pv: pv };
  }
  function badPoints(rec) { var c = calc(rec); return c.pv.some(function (row) { return row.some(function (v) { return v === 'bad'; }); }); }

  /* ---------- server ---------- */
  function fetchOne(code, done) {
    var run = runner(), tok = token(), acct = acctKey();
    if (!run || !tok) { if (done) done(); return; }
    if (S.fetching[code]) { if (done) S.fetching[code].push(done); return; }
    S.fetching[code] = done ? [done] : [];
    var finish = function () { var cbs = S.fetching[code] || []; delete S.fetching[code]; cbs.forEach(function (f) { try { f(); } catch (e) {} }); };
    run.withSuccessHandler(function (data) {
      if (acct !== acctKey()) return finish();
      S.fetched[code] = true;
      var local = S.recs[code];
      var rec = data && data.record;
      if (rec) {
        if (!(S.timers[code] || S.saving[code])) { S.recs[code] = fromServerRecord(code, rec, data.updatedAt); writeLocal(code); }
        else if (local) local.updatedAt = String(data.updatedAt || local.updatedAt || '');
      } else {
        // Nothing on the server yet: keep what is on this device (also brings guest grades over once).
        if (!local) {
          var guest = readLocal(code, 'guest');
          S.recs[code] = guest && hasScores(guest) ? (guest.updatedAt = '', guest) : freshRec(code);
          if (guest && hasScores(guest)) queueSave(code, 300);
        } else { local.updatedAt = ''; if (hasScores(local)) queueSave(code, 300); }
      }
      if (S.open) { if (code === S.cur) renderSubject(); renderSide(); renderOverall(); }
      finish();
    }).withFailureHandler(function (err) {
      S.msg[code] = 'Could not load your saved grades: ' + String(err && err.message || err || '').slice(0, 140);
      if (S.open && code === S.cur) setStatus(S.msg[code], true);
      finish();
    }).getMySubjectGradeCalculator(tok, code);
  }
  function fetchAll() {
    if (!token() || !runner()) return;
    var list = subjects().map(function (s) { return s.code; }).filter(function (c) { return !S.fetched[c] && c !== S.cur; });
    var i = 0, active = 0;
    function next() {
      while (active < 2 && i < list.length) {
        active++;
        fetchOne(list[i++], function () { active--; next(); });
      }
    }
    next();
  }
  function payloadRecord(rec) {
    return { version: 2, target: num(rec.target) != null ? Number(rec.target) : 75, legacyRows: rec.legacyRows || [],
      groups: rec.groups.map(function (g) {
        return { id: g.id, title: String(g.title || '').trim() || 'Grade section', weight: vstr(g.weight).trim(), certainty: g.certainty || '', note: g.note || '',
          parts: g.parts.map(function (p) {
            return { id: p.id, label: String(p.label || '').trim() || 'Assessment', weight: vstr(p.weight).trim(),
              marks: p.marks.map(function (m) { return { id: m.id, label: String(m.label || '').trim() || 'Score', score: vstr(m.score).trim(), outOf: vstr(m.outOf).trim() }; }) };
          }) };
      }) };
  }
  function queueSave(code, ms) {
    writeLocal(code);
    clearTimeout(S.timers[code]);
    S.timers[code] = setTimeout(function () { delete S.timers[code]; saveNow(code); }, ms == null ? 1500 : ms);
  }
  function saveNow(code) {
    var rec = S.recs[code]; if (!rec) return;
    writeLocal(code);
    var run = runner(), tok = token();
    if (!run || !tok) { if (code === S.cur) setStatus('Saved on this device. Sign in to keep your grades on every device.', false); return; }
    if (!S.fetched[code]) { fetchOne(code, function () { saveNow(code); }); return; }
    if (badPoints(rec)) { if (code === S.cur) setStatus('Saved on this device. Fix the scores marked in red to save to your account.', true); return; }
    var w = rec.groups.some(function (g) { return [g.weight].concat(g.parts.map(function (p) { return p.weight; })).some(function (x) { var n = num(x); return String(x).trim() !== '' && (n === null || n < 0 || n > 100); }); });
    if (w) { if (code === S.cur) setStatus('Saved on this device. Weights must be between 0 and 100% to save to your account.', true); return; }
    if (S.saving[code]) { S.again[code] = true; return; }
    S.saving[code] = true;
    if (code === S.cur) setStatus('Saving…', false);
    var acct = acctKey();
    run.withSuccessHandler(function (res) {
      S.saving[code] = false;
      if (acct !== acctKey()) return;
      if (S.recs[code]) { S.recs[code].updatedAt = String(res && res.updatedAt || ''); writeLocal(code); }
      if (code === S.cur) setStatus('Saved to your account ✓', false);
      if (S.again[code]) { S.again[code] = false; saveNow(code); }
    }).withFailureHandler(function (e) {
      S.saving[code] = false; S.again[code] = false;
      var m = String(e && e.message || e || '');
      if (/another tab|not found/i.test(m)) {
        S.fetched[code] = false;
        S.msg[code] = 'These grades were changed on another device or tab, so the newest saved copy is shown. Type your change again.';
        if (code === S.cur) setStatus(S.msg[code], true);
        fetchOne(code);
      } else if (code === S.cur) setStatus('Saved on this device, but not to your account yet: ' + m.slice(0, 140), true);
    }).saveMySubjectGradeCalculator({ authToken: tok, subject: code, expectedUpdatedAt: rec.updatedAt || '', record: payloadRecord(rec) });
  }

  function ensureRec(code) {
    if (S.recs[code]) return S.recs[code];
    var local = readLocal(code);
    S.recs[code] = local && local.groups ? local : freshRec(code);
    return S.recs[code];
  }

  /* ---------- UI ---------- */
  var STYLE = '' +
    '#bmsomGradeHub{--gh-bg:#0f1420;--gh-panel:#151c2c;--gh-line:#2a3550;--gh-text:#e9edf7;--gh-dim:#9aa6c2;--gh-acc:#8ab4ff;--gh-ok:#6fd3a5;--gh-bad:#ff8a80;' +
    'margin:28px 0 12px;padding:0;border:1px solid var(--gh-line);border-radius:16px;background:linear-gradient(180deg,#121a2b,#0d1220);color:var(--gh-text);text-align:left;font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}' +
    '#bmsomGradeHub *{box-sizing:border-box}' +
    '#bmsomGradeHub .ghHead{display:flex;gap:14px;align-items:center;justify-content:space-between;padding:18px 20px}' +
    '#bmsomGradeHub .ghKick{margin:0 0 2px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--gh-acc)}' +
    '#bmsomGradeHub h3.ghTitle{margin:0!important;font:800 22px/1.25 system-ui,-apple-system,sans-serif!important;color:#fff!important;letter-spacing:0!important;text-transform:none!important}' +
    '#bmsomGradeHub h3.ghTitle::before,#bmsomGradeHub h3.ghTitle::after{display:none!important;content:none!important}' +
    '#bmsomGradeHub .ghSub{margin:4px 0 0;color:var(--gh-dim);font-size:13px}' +
    '#bmsomGradeHub button{width:auto!important;min-width:0!important;margin:0!important;font:600 13px/1.2 system-ui,-apple-system,sans-serif!important;border-radius:9px!important;cursor:pointer;text-transform:none!important;letter-spacing:0!important;box-shadow:none!important}' +
    '#bmsomGradeHub .ghBtn{padding:10px 16px!important;border:1px solid #3d5a8f!important;background:#1d2a45!important;color:#dfe8ff!important}' +
    '#bmsomGradeHub .ghBtn:hover{background:#25365a!important}' +
    '#bmsomGradeHub .ghBtn.ghPrimary{background:#8ab4ff!important;border-color:#8ab4ff!important;color:#0b1220!important}' +
    '#bmsomGradeHub .ghLink{padding:6px 10px!important;border:1px dashed #3d4c6d!important;background:transparent!important;color:var(--gh-dim)!important}' +
    '#bmsomGradeHub .ghLink:hover{color:#fff!important;border-color:#6b7fa8!important}' +
    '#bmsomGradeHub .ghBody{border-top:1px solid var(--gh-line)}' +
    '#bmsomGradeHub .ghBody[hidden]{display:none!important}' +
    '#bmsomGradeHub .ghOverall{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:baseline;padding:14px 20px;background:#111827;border-bottom:1px solid var(--gh-line);color:var(--gh-dim);font-size:13px}' +
    '#bmsomGradeHub .ghOverall strong{font-size:22px;color:#fff;font-variant-numeric:tabular-nums}' +
    '#bmsomGradeHub .ghWrap{display:grid;grid-template-columns:270px minmax(0,1fr);min-height:420px}' +
    '#bmsomGradeHub .ghSide{border-right:1px solid var(--gh-line);background:#10172a;padding:10px 8px;max-height:760px;overflow:auto;scrollbar-color:#3d4c6d #10172a;scrollbar-width:thin}' +
    '#bmsomGradeHub .ghSide ol{list-style:none;margin:0;padding:0;counter-reset:gh}' +
    '#bmsomGradeHub .ghSide li{counter-increment:gh;margin:0 0 4px}' +
    '#bmsomGradeHub .ghSide button{display:grid!important;grid-template-columns:26px minmax(0,1fr) auto;gap:8px;align-items:center;width:100%!important;padding:9px 10px!important;border:1px solid transparent!important;background:transparent!important;color:var(--gh-text)!important;text-align:left!important;font-weight:600!important}' +
    '#bmsomGradeHub .ghSide button::before{content:counter(gh);display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#1f2a44;color:var(--gh-dim);font-size:11px;font-weight:800}' +
    '#bmsomGradeHub .ghSide button:hover{background:#18223a!important}' +
    '#bmsomGradeHub .ghSide button[aria-current=true]{background:#1e2d4d!important;border-color:#3d5a8f!important}' +
    '#bmsomGradeHub .ghSide button[aria-current=true]::before{background:var(--gh-acc);color:#0b1220}' +
    '#bmsomGradeHub .ghSName{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#bmsomGradeHub .ghSName small{display:block;color:var(--gh-dim);font-weight:500;font-size:11px}' +
    '#bmsomGradeHub .ghSVal{font-variant-numeric:tabular-nums;font-size:13px;color:var(--gh-dim)}' +
    '#bmsomGradeHub .ghSVal.ghHas{color:var(--gh-ok);font-weight:800}' +
    '#bmsomGradeHub .ghMain{padding:16px 20px 22px;min-width:0}' +
    '#bmsomGradeHub .ghSubHead{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;margin-bottom:12px}' +
    '#bmsomGradeHub .ghSubHead h4{margin:0!important;font:800 19px/1.3 system-ui,-apple-system,sans-serif!important;color:#fff!important;text-transform:none!important;letter-spacing:0!important}' +
    '#bmsomGradeHub .ghSubHead small{display:block;color:var(--gh-dim);font-size:12px;font-weight:500}' +
    '#bmsomGradeHub .ghTarget{display:flex;align-items:center;gap:6px;color:var(--gh-dim);font-size:13px}' +
    '#bmsomGradeHub input{display:block;width:100%!important;max-width:100%;min-width:0!important;height:36px!important;margin:0!important;padding:6px 9px!important;border:1px solid #33415f!important;border-radius:8px!important;background:#0c1220!important;color:#f2f5fc!important;font:14px/1.2 system-ui,-apple-system,sans-serif!important;box-shadow:none!important}' +
    '#bmsomGradeHub input:focus{outline:2px solid var(--gh-acc)!important;outline-offset:0;border-color:transparent!important}' +
    '#bmsomGradeHub input[type=number]{text-align:center;font-variant-numeric:tabular-nums}' +
    '#bmsomGradeHub input.ghBad{border-color:var(--gh-bad)!important;background:#2a1418!important}' +
    '#bmsomGradeHub .ghTarget input{width:70px!important}' +
    '#bmsomGradeHub .ghMetrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:4px 0 10px}' +
    '#bmsomGradeHub .ghMetric{padding:12px;border:1px solid var(--gh-line);border-radius:12px;background:var(--gh-panel);text-align:center}' +
    '#bmsomGradeHub .ghMetric span{display:block;color:var(--gh-dim);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}' +
    '#bmsomGradeHub .ghMetric strong{display:block;margin:4px 0 2px;font-size:26px;line-height:1.15;color:#fff;font-variant-numeric:tabular-nums}' +
    '#bmsomGradeHub .ghMetric small{display:block;color:var(--gh-dim);font-size:11px}' +
    '#bmsomGradeHub .ghBar{height:8px;border-radius:99px;background:#1f2a44;overflow:hidden;margin:0 0 6px}' +
    '#bmsomGradeHub .ghBar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4c7bd9,#8ab4ff,#6fd3a5);transition:width .25s}' +
    '#bmsomGradeHub .ghWarn{min-height:18px;margin:0 0 10px;color:#ffcf8a;font-size:12.5px}' +
    '#bmsomGradeHub details.ghAbout{margin:0 0 12px;padding:8px 12px;border:1px solid var(--gh-line);border-radius:10px;background:#111827;color:var(--gh-dim);font-size:12.5px}' +
    '#bmsomGradeHub details.ghAbout summary{cursor:pointer;color:#cdd6ea;font-weight:600}' +
    '#bmsomGradeHub details.ghAbout p{margin:6px 0}' +
    '#bmsomGradeHub .ghTools{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}' +
    '#bmsomGradeHub .ghGroup{border:1px solid var(--gh-line);border-radius:12px;background:var(--gh-panel);margin:0 0 12px;overflow:hidden}' +
    '#bmsomGradeHub .ghGHead{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between;padding:10px 14px;background:#18213a;border-bottom:1px solid var(--gh-line)}' +
    '#bmsomGradeHub .ghGName{font-weight:800;color:#fff}' +
    '#bmsomGradeHub .ghGName small{display:block;font-weight:500;color:var(--gh-dim);font-size:11.5px}' +
    '#bmsomGradeHub .ghGVal{font-variant-numeric:tabular-nums;font-weight:800;color:var(--gh-ok);font-size:14px}' +
    '#bmsomGradeHub .ghPart{padding:10px 14px;border-top:1px dashed #26314a}' +
    '#bmsomGradeHub .ghPart:first-of-type{border-top:0}' +
    '#bmsomGradeHub .ghPHead{display:flex;gap:10px;align-items:center;justify-content:space-between;margin:0 0 6px}' +
    '#bmsomGradeHub .ghPName{font-weight:700;color:#dfe6f6;font-size:14px;min-width:0}' +
    '#bmsomGradeHub .ghPName em{font-style:normal;color:var(--gh-acc);font-weight:700;margin-left:6px;font-size:12.5px}' +
    '#bmsomGradeHub .ghPVal{font-variant-numeric:tabular-nums;color:var(--gh-dim);font-size:13px;white-space:nowrap}' +
    '#bmsomGradeHub .ghPVal.ghHas{color:var(--gh-ok);font-weight:700}' +
    '#bmsomGradeHub .ghRow{display:grid;grid-template-columns:minmax(90px,1fr) 78px 12px 78px 30px;gap:6px;align-items:center;margin:0 0 5px}' +
    '#bmsomGradeHub .ghSlash{text-align:center;color:var(--gh-dim)}' +
    '#bmsomGradeHub button.ghX{height:30px;width:30px!important;padding:0!important;border:1px solid transparent!important;background:transparent!important;color:#7f8bab!important;font-size:16px!important}' +
    '#bmsomGradeHub button.ghX:hover{color:var(--gh-bad)!important;border-color:#4a2a33!important}' +
    '#bmsomGradeHub .ghEditRow{display:grid;grid-template-columns:minmax(0,1fr) 96px;gap:8px;align-items:center;margin:0 0 8px}' +
    '#bmsomGradeHub .ghEditRow label{display:flex;align-items:center;gap:5px;color:var(--gh-dim);font-size:12px;white-space:nowrap}' +
    '#bmsomGradeHub .ghEditG{display:grid;grid-template-columns:minmax(0,1fr) 120px;gap:8px;align-items:center;width:100%}' +
    '#bmsomGradeHub .ghEditG label{display:flex;align-items:center;gap:5px;color:var(--gh-dim);font-size:12px;white-space:nowrap}' +
    '#bmsomGradeHub .ghStatus{min-height:18px;margin:8px 0 0;font-size:12.5px;color:var(--gh-dim)}' +
    '#bmsomGradeHub .ghStatus[data-bad=true]{color:#ffb38a}' +
    '#bmsomGradeHub .ghFine{margin:10px 0 0;color:#7d89a6;font-size:11.5px}' +
    '#bmsomGradeHub .ghFine a{color:#9fbfff}' +
    '#bmsomGradeHub .ghLegacy{margin:0 0 12px;padding:8px 12px;border:1px dotted #4b5a7c;border-radius:10px;color:var(--gh-dim);font-size:12.5px}' +
    '@media(max-width:760px){#bmsomGradeHub .ghWrap{grid-template-columns:1fr}#bmsomGradeHub .ghSide{border-right:0;border-bottom:1px solid var(--gh-line);max-height:none}' +
    '#bmsomGradeHub .ghSide ol{display:grid;grid-template-columns:1fr 1fr;gap:4px}#bmsomGradeHub .ghSide li{margin:0}' +
    '#bmsomGradeHub .ghSide button{grid-template-columns:22px minmax(0,1fr);padding:7px 6px!important;font-size:12px!important}#bmsomGradeHub .ghSide button::before{width:20px;height:20px;font-size:10px}' +
    '#bmsomGradeHub .ghSVal{grid-column:2;font-size:11.5px}#bmsomGradeHub .ghSName small{font-size:10.5px}' +
    '#bmsomGradeHub .ghMain{padding:14px 12px 18px}#bmsomGradeHub .ghHead{padding:16px 14px}' +
    '#bmsomGradeHub .ghMetric{padding:9px 4px}#bmsomGradeHub .ghMetric strong{font-size:20px}#bmsomGradeHub .ghMetric span{font-size:9.5px;letter-spacing:.02em}' +
    '#bmsomGradeHub .ghRow{grid-template-columns:minmax(70px,1fr) 58px 10px 58px 26px;gap:4px}#bmsomGradeHub .ghPart{padding:10px}' +
    '#bmsomGradeHub .ghEditG{grid-template-columns:1fr}}' +
    /* The grade calculator now lives in the Grade Hub; subject pages get a short link instead. */
    '#home #bmsomGradeLedger{display:none!important}' +
    '#bmsomGradeHubLink{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin:18px 0 8px;padding:12px 16px;border:1px solid #2a3550;border-radius:12px;background:#121a2b;color:#cdd6ea;font:14px/1.4 system-ui,-apple-system,sans-serif;text-align:left}' +
    '#bmsomGradeHubLink button{width:auto!important;margin:0!important;padding:8px 14px!important;border-radius:9px!important;border:1px solid #8ab4ff!important;background:#8ab4ff!important;color:#0b1220!important;font:700 13px/1.2 system-ui,-apple-system,sans-serif!important;cursor:pointer;text-transform:none!important;box-shadow:none!important}';

  function addCss() {
    if ($('bmsomGradeHubCss')) return;
    var st = document.createElement('style'); st.id = 'bmsomGradeHubCss'; st.textContent = STYLE;
    (document.head || document.documentElement).appendChild(st);
  }

  function shell() {
    var sec = h('section'); sec.id = 'bmsomGradeHub'; sec.setAttribute('aria-labelledby', 'ghTitle');
    var head = h('div', 'ghHead');
    var left = h('div');
    left.appendChild(h('p', 'ghKick', '✦ Grade Calculator'));
    var t = h('h3', 'ghTitle', 'Your grades, every subject'); t.id = 'ghTitle'; left.appendChild(t);
    left.appendChild(h('p', 'ghSub', 'Type your scores and the hub works out your grade and what you need on the rest. Kept closed until you open it.'));
    var btn = h('button', 'ghBtn ghPrimary', 'Open Grade Calculator'); btn.type = 'button'; btn.id = 'ghToggle'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ghBody');
    head.appendChild(left); head.appendChild(btn); sec.appendChild(head);
    var body = h('div', 'ghBody'); body.id = 'ghBody'; body.hidden = true; sec.appendChild(body);
    btn.addEventListener('click', function () { S.open ? closeHub() : openHub(); });
    return sec;
  }

  function openHub(code) {
    var body = $('ghBody'), btn = $('ghToggle'); if (!body) return;
    if (acctKey() !== S.acct) { S.acct = acctKey(); S.recs = {}; S.fetched = {}; }
    S.open = true; body.hidden = false;
    if (btn) { btn.textContent = 'Hide grades'; btn.setAttribute('aria-expanded', 'true'); btn.className = 'ghBtn'; }
    var list = subjects();
    if (code && list.some(function (s) { return s.code === code; })) S.cur = code;
    if (!S.cur) {
      var keep = ''; try { keep = localStorage.getItem(LS + 'last') || ''; } catch (e) {}
      if (!list.some(function (s) { return s.code === keep; })) {
        // Start on a subject that already has grades, else one whose weights are known.
        keep = '';
        list.forEach(function (s) { var l = readLocal(s.code); if (!keep && l && hasScores(l)) keep = s.code; });
        list.forEach(function (s) { if (!keep && !calc(freshRec(s.code)).errors.length) keep = s.code; });
      }
      S.cur = keep || (list[0] ? list[0].code : '');
    }
    list.forEach(function (s) { if (!S.recs[s.code]) { var l = readLocal(s.code); if (l && l.groups) S.recs[s.code] = l; } });
    buildBody();
    if (S.cur) { ensureRec(S.cur); renderSubject(); if (token()) fetchOne(S.cur, function () { fetchAll(); }); }
    renderSide(); renderOverall();
  }
  function closeHub() {
    var body = $('ghBody'), btn = $('ghToggle');
    S.open = false; S.edit = false;
    if (body) { body.hidden = true; body.innerHTML = ''; }
    if (btn) { btn.textContent = 'Open Grade Calculator'; btn.setAttribute('aria-expanded', 'false'); btn.className = 'ghBtn ghPrimary'; }
  }

  function buildBody() {
    var body = $('ghBody'); body.innerHTML = '';
    var ov = h('div', 'ghOverall'); ov.id = 'ghOverall'; body.appendChild(ov);
    var wrap = h('div', 'ghWrap');
    var side = h('nav', 'ghSide'); side.setAttribute('aria-label', 'Subjects'); side.id = 'ghSide';
    var main = h('div', 'ghMain'); main.id = 'ghMain';
    wrap.appendChild(side); wrap.appendChild(main); body.appendChild(wrap);
    side.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-code]'); if (!b) return;
      S.cur = b.dataset.code; S.edit = false;
      try { localStorage.setItem(LS + 'last', S.cur); } catch (x) {}
      ensureRec(S.cur); renderSide(); renderSubject();
      if (token() && !S.fetched[S.cur]) fetchOne(S.cur);
      if (window.innerWidth <= 760) { var m = $('ghMain'); if (m && m.scrollIntoView) m.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    });
    main.addEventListener('input', onInput);
    main.addEventListener('click', onClick);
  }

  function subjCalc(code) { var r = S.recs[code]; return r ? calc(r) : null; }

  function renderSide() {
    var side = $('ghSide'); if (!side) return;
    var ol = h('ol');
    subjects().forEach(function (s) {
      var li = h('li'), b = h('button'); b.type = 'button'; b.dataset.code = s.code;
      if (s.code === S.cur) b.setAttribute('aria-current', 'true');
      var name = h('span', 'ghSName', s.name);
      name.appendChild(h('small', null, s.units ? short(s.units) + (s.units === 1 ? ' unit' : ' units') : 'units not listed'));
      var c = subjCalc(s.code), val = h('span', 'ghSVal', '—');
      if (c && c.valid && c.current != null) { val.textContent = short(c.current) + '%'; val.className += ' ghHas'; }
      else if (c && hasScores(S.recs[s.code]) && !c.valid) val.textContent = 'check';
      b.appendChild(name); b.appendChild(val); li.appendChild(b); ol.appendChild(li);
    });
    side.innerHTML = ''; side.appendChild(ol);
  }

  function renderOverall() {
    var ov = $('ghOverall'); if (!ov) return;
    var sumW = 0, sumV = 0, n = 0, noUnits = 0;
    subjects().forEach(function (s) {
      var c = subjCalc(s.code);
      if (!c || !c.valid || c.current == null) return;
      n++;
      if (s.units) { sumW += s.units; sumV += s.units * c.current; } else noUnits++;
    });
    ov.innerHTML = '';
    var a = h('div'); a.appendChild(document.createTextNode('Overall so far (by units) '));
    a.appendChild(h('strong', null, sumW ? short(sumV / sumW) + '%' : '—')); ov.appendChild(a);
    ov.appendChild(h('div', null, n ? n + ' of ' + subjects().length + ' subjects have grades' + (noUnits ? ' (' + noUnits + ' without units not in the overall)' : '') : 'No grades entered yet. Pick a subject and type a score.'));
    ov.appendChild(h('div', null, token() ? 'Saves to your account' : 'Saves on this device · sign in to keep grades on every device'));
  }

  function inp(field, val, attrs, ph, isNum) {
    var i = h('input'); i.type = isNum ? 'number' : 'text'; i.value = vstr(val); i.placeholder = ph || '';
    i.dataset.f = field;
    Object.keys(attrs || {}).forEach(function (k) { i.dataset[k] = attrs[k]; });
    if (isNum) { i.step = 'any'; i.min = '0'; i.inputMode = 'decimal'; } else i.maxLength = 100;
    i.setAttribute('aria-label', ph || field);
    return i;
  }
  function btn(text, cls, act, attrs) {
    var b = h('button', cls, text); b.type = 'button'; b.dataset.act = act;
    Object.keys(attrs || {}).forEach(function (k) { b.dataset[k] = attrs[k]; });
    return b;
  }

  function renderSubject() {
    var main = $('ghMain'); if (!main || !S.cur) return;
    var code = S.cur, s = subj(code), rec = ensureRec(code), sch = schemes()[code] || {};
    var focusInfo = null, ae = document.activeElement;
    if (ae && main.contains(ae) && ae.dataset && ae.dataset.f) focusInfo = { f: ae.dataset.f, g: ae.dataset.g, p: ae.dataset.p, m: ae.dataset.m };
    main.innerHTML = '';

    var head = h('div', 'ghSubHead'), ht = h('div');
    ht.appendChild(h('h4', null, s.name));
    ht.appendChild(h('small', null, (s.units ? short(s.units) + (s.units === 1 ? ' unit' : ' units') + ' · ' : '') + (token() ? 'saved to your account' : 'saved on this device')));
    head.appendChild(ht);
    var tg = h('label', 'ghTarget'); tg.appendChild(document.createTextNode('My target'));
    tg.appendChild(inp('target', rec.target, {}, 'Target %', true)); tg.appendChild(document.createTextNode('%'));
    head.appendChild(tg); main.appendChild(head);

    var mets = h('div', 'ghMetrics');
    [['ghCur', 'Grade so far', 'ghCurSub'], ['ghPts', 'Points earned', null], ['ghNeed', 'Needed on the rest', 'ghNeedSub']].forEach(function (m) {
      var d = h('div', 'ghMetric'); d.appendChild(h('span', null, m[1]));
      var st = h('strong', null, '—'); st.id = m[0]; d.appendChild(st);
      var sm = h('small', null, m[0] === 'ghPts' ? 'out of 100' : ''); if (m[2]) sm.id = m[2]; d.appendChild(sm);
      mets.appendChild(d);
    });
    main.appendChild(mets);
    var bar = h('div', 'ghBar'); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Share of the grade already scored'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.id = 'ghBar';
    bar.appendChild(h('i')); main.appendChild(bar);
    var warn = h('p', 'ghWarn'); warn.id = 'ghWarn'; warn.setAttribute('aria-live', 'polite'); main.appendChild(warn);

    if (sch.source || (sch.notes && sch.notes.length)) {
      var ab = h('details', 'ghAbout'); ab.appendChild(h('summary', null, 'Where these weights come from'));
      if (sch.source) ab.appendChild(h('p', null, sch.source));
      (sch.notes || []).forEach(function (t) { ab.appendChild(h('p', null, '⚠ ' + t)); });
      ab.appendChild(h('p', null, 'If your syllabus says otherwise, tap "Edit weights" and change them.'));
      main.appendChild(ab);
    }
    if (rec.legacyRows && rec.legacyRows.length) {
      var lg = h('details', 'ghLegacy'); lg.appendChild(h('summary', null, 'Grades saved in the older calculator (' + rec.legacyRows.length + ')'));
      rec.legacyRows.forEach(function (r) { lg.appendChild(h('div', null, (r.label || 'Assessment') + ': ' + (r.score || '—') + ' / ' + (r.outOf || '—') + ' · ' + (r.weight || '—') + '%')); });
      main.appendChild(lg);
    }

    var tools = h('div', 'ghTools');
    tools.appendChild(btn(S.edit ? '✓ Done editing' : '✎ Edit weights & names', 'ghBtn', 'edit'));
    tools.appendChild(btn('Start over', 'ghLink', 'reset'));
    main.appendChild(tools);

    rec.groups.forEach(function (g, gi) {
      var card = h('section', 'ghGroup'), gh = h('div', 'ghGHead');
      if (S.edit) {
        var eg = h('div', 'ghEditG');
        eg.appendChild(inp('gtitle', g.title, { g: gi }, 'Section name'));
        var lw = h('label'); lw.appendChild(inp('gweight', g.weight, { g: gi }, 'Share %', true)); lw.appendChild(document.createTextNode('% of grade'));
        eg.appendChild(lw); gh.appendChild(eg);
        if (rec.groups.length > 1) gh.appendChild(btn('Remove section', 'ghLink', 'rmgroup', { g: gi }));
      } else {
        var nm = h('div', 'ghGName', g.title);
        var share = num(g.weight);
        nm.appendChild(h('small', null, share === null ? 'Share of grade not set yet' : short(share) + '% of the ' + s.name + ' grade'));
        gh.appendChild(nm);
      }
      var gv = h('span', 'ghGVal', ''); gv.id = 'ghG_' + gi; gh.appendChild(gv);
      card.appendChild(gh);
      g.parts.forEach(function (p, pi) {
        var part = h('div', 'ghPart');
        if (S.edit) {
          var er = h('div', 'ghEditRow');
          er.appendChild(inp('plabel', p.label, { g: gi, p: pi }, 'Category name'));
          var pl = h('label'); pl.appendChild(inp('pweight', p.weight, { g: gi, p: pi }, 'Weight %', true)); pl.appendChild(document.createTextNode('%'));
          er.appendChild(pl); part.appendChild(er);
        } else {
          var ph = h('div', 'ghPHead'), pn = h('div', 'ghPName', p.label);
          var pw = num(p.weight); pn.appendChild(h('em', null, pw === null ? 'weight not set' : short(pw) + '%'));
          ph.appendChild(pn); var pv = h('span', 'ghPVal', '—'); pv.id = 'ghP_' + gi + '_' + pi; ph.appendChild(pv);
          part.appendChild(ph);
        }
        p.marks.forEach(function (m, mi) {
          var row = h('div', 'ghRow'), at = { g: gi, p: pi, m: mi };
          row.appendChild(inp('mlabel', m.label, at, 'Name'));
          row.appendChild(inp('score', m.score, at, 'Score', true));
          row.appendChild(h('span', 'ghSlash', '/'));
          row.appendChild(inp('outOf', m.outOf, at, 'Out of', true));
          var x = btn('×', 'ghX', 'rmmark', at); x.setAttribute('aria-label', 'Remove ' + (m.label || 'score')); x.title = 'Remove this score';
          row.appendChild(x);
          part.appendChild(row);
        });
        part.appendChild(btn('＋ Add score', 'ghLink', 'addmark', { g: gi, p: pi }));
        if (S.edit && g.parts.length > 1) { var rp = btn('Remove category', 'ghLink', 'rmpart', { g: gi, p: pi }); rp.style.marginLeft = '8px'; part.appendChild(rp); }
        card.appendChild(part);
      });
      if (S.edit) { var ap = h('div', 'ghPart'); ap.appendChild(btn('＋ Add category', 'ghLink', 'addpart', { g: gi })); card.appendChild(ap); }
      main.appendChild(card);
    });
    if (S.edit) main.appendChild(btn('＋ Add section (e.g. a shifting)', 'ghLink', 'addgroup'));

    var stt = h('p', 'ghStatus'); stt.id = 'ghStatus'; stt.setAttribute('role', 'status'); main.appendChild(stt);
    if (S.msg[code]) setStatus(S.msg[code], true);
    var fine = h('p', 'ghFine');
    fine.appendChild(document.createTextNode('This is an estimate from your scores and the weights above. Your official grade can differ because of transmutation and passing levels. '));
    var a = h('a', null, 'UST-FMS grading guidance ↗'); a.href = 'https://medicine.ust.edu.ph/wp-content/uploads/2024/10/FMS-Handbook-2024-2025.pdf'; a.target = '_blank'; a.rel = 'noopener noreferrer';
    fine.appendChild(a); main.appendChild(fine);

    update();
    if (focusInfo) {
      var sel = 'input[data-f="' + focusInfo.f + '"]' + (focusInfo.g != null ? '[data-g="' + focusInfo.g + '"]' : '') + (focusInfo.p != null ? '[data-p="' + focusInfo.p + '"]' : '') + (focusInfo.m != null ? '[data-m="' + focusInfo.m + '"]' : '');
      var back = main.querySelector(sel); if (back) back.focus();
    }
  }

  function update() {
    var rec = S.recs[S.cur]; if (!rec || !$('ghMain')) return;
    var c = calc(rec);
    var set = function (id, t) { var e = $(id); if (e) e.textContent = t; };
    set('ghCur', c.valid && c.completed ? short(c.current) + '%' : '—');
    set('ghCurSub', c.valid && c.completed ? short(c.completed) + '% of the grade scored' : (c.valid ? 'type a score to start' : 'weights need a look'));
    set('ghPts', c.valid && c.completed ? short(c.earned) : '—');
    var need = '—', needSub = 'to reach ' + short(c.target) + '%';
    if (c.valid && c.completed) {
      if (c.needed === null) { need = c.earned >= c.target ? 'Reached' : 'Not reached'; needSub = 'everything is scored'; }
      else if (c.needed <= 0) { need = 'Reached'; needSub = short(c.target) + '% is already secured'; }
      else if (c.needed > 100) { need = '>100%'; needSub = short(c.target) + '% is out of reach on paper'; }
      else { need = short(c.needed) + '%'; needSub = 'average on the rest for ' + short(c.target) + '%'; }
    }
    set('ghNeed', need); set('ghNeedSub', needSub);
    var bar = $('ghBar'); if (bar) { var w = c.valid ? Math.max(0, Math.min(100, c.completed)) : 0; bar.firstChild.style.width = w + '%'; bar.setAttribute('aria-valuenow', short(w)); }
    var noWeights = rec.groups.every(function (g) { return g.parts.every(function (p) { return vstr(p.weight).trim() === ''; }); });
    set('ghWarn', noWeights ? 'The official weights for this subject are not known yet. Tap "Edit weights & names" and type them from your syllabus.' : c.errors.length ? c.errors.slice(0, 2).join(' · ') : (c.provisional ? 'Categories with blank scores use only the scores typed so far.' : ''));
    rec.groups.forEach(function (g, gi) {
      var gv = $('ghG_' + gi); if (gv) gv.textContent = c.gv[gi] != null ? short(c.gv[gi]) + '% so far' : '';
      g.parts.forEach(function (p, pi) {
        var pv = $('ghP_' + gi + '_' + pi), v = c.pv[gi][pi];
        if (pv) { pv.textContent = v === 'bad' ? 'check scores' : (v != null ? short(v) + '%' : '—'); pv.className = 'ghPVal' + (v != null && v !== 'bad' ? ' ghHas' : ''); }
        p.marks.forEach(function (m, mi) {
          var s = num(m.score), t = num(m.outOf), bad = !(s === null && t === null) && (s === null || t === null || t <= 0 || s < 0 || s > t);
          var main = $('ghMain'); if (!main) return;
          main.querySelectorAll('input[data-g="' + gi + '"][data-p="' + pi + '"][data-m="' + mi + '"]').forEach(function (el) {
            if (el.dataset.f === 'score' || el.dataset.f === 'outOf') el.classList.toggle('ghBad', bad);
          });
        });
      });
    });
    renderSideValues(); renderOverall();
  }
  function renderSideValues() {
    var side = $('ghSide'); if (!side) return;
    var b = side.querySelector('button[data-code="' + S.cur + '"]'); if (!b) return;
    var v = b.querySelector('.ghSVal'), c = subjCalc(S.cur);
    if (!v) return;
    if (c && c.valid && c.current != null) { v.textContent = short(c.current) + '%'; v.className = 'ghSVal ghHas'; }
    else { v.textContent = c && hasScores(S.recs[S.cur]) && !c.valid ? 'check' : '—'; v.className = 'ghSVal'; }
  }

  function setStatus(t, bad) { var e = $('ghStatus'); if (e) { e.textContent = t || ''; e.dataset.bad = bad ? 'true' : 'false'; } }

  function onInput(e) {
    var el = e.target, f = el.dataset && el.dataset.f; if (!f) return;
    var code = S.cur, rec = S.recs[code]; if (!rec) return;
    delete S.msg[code];
    if (f === 'target') { var n = num(el.value); if (n === null || n < 0 || n > 100) return; rec.target = n; }
    else {
      var g = rec.groups[+el.dataset.g]; if (!g) return;
      if (f === 'gtitle') g.title = el.value; else if (f === 'gweight') g.weight = el.value;
      else {
        var p = g.parts[+el.dataset.p]; if (!p) return;
        if (f === 'plabel') p.label = el.value; else if (f === 'pweight') p.weight = el.value;
        else { var m = p.marks[+el.dataset.m]; if (!m) return; if (f === 'mlabel') m.label = el.value; else if (f === 'score') m.score = el.value; else if (f === 'outOf') m.outOf = el.value; }
      }
    }
    update();
    setStatus(token() ? 'Saving soon…' : 'Saved on this device.', false);
    queueSave(code);
  }

  function onClick(e) {
    var b = e.target.closest('button[data-act]'); if (!b) return;
    var code = S.cur, rec = S.recs[code]; if (!rec) return;
    var act = b.dataset.act, g = rec.groups[+b.dataset.g], changed = true;
    if (act === 'edit') { S.edit = !S.edit; renderSubject(); return; }
    if (act === 'reset') {
      if (!confirm('Clear every score for ' + subj(code).name + ' and go back to the original weights?')) return;
      var keep = rec.updatedAt, legacy = rec.legacyRows; S.recs[code] = freshRec(code); S.recs[code].updatedAt = keep; S.recs[code].legacyRows = legacy || [];
    } else if (act === 'addmark' && g) {
      var p = g.parts[+b.dataset.p]; if (!p) return;
      if (p.marks.length >= 40) { setStatus('A category can hold up to 40 scores.', true); return; }
      p.marks.push({ id: newId('m'), label: (p.label.replace(/\s*\(.*\)\s*$/, '') || 'Score') + ' ' + (p.marks.length + 1), score: '', outOf: '' });
    } else if (act === 'rmmark' && g) {
      var p2 = g.parts[+b.dataset.p]; if (!p2) return;
      if (p2.marks.length <= 1) { var only = p2.marks[0]; if (only.score === '' && only.outOf === '') { setStatus('Each category keeps at least one score row.', true); return; } only.score = ''; only.outOf = ''; }
      else p2.marks.splice(+b.dataset.m, 1);
    } else if (act === 'addpart' && g) {
      if (g.parts.length >= 35) return;
      g.parts.push({ id: newId('p'), label: 'New category', weight: '', marks: [{ id: newId('m'), label: 'Score 1', score: '', outOf: '' }] });
    } else if (act === 'rmpart' && g) {
      if (g.parts.length <= 1) return;
      if (!confirm('Remove the category "' + g.parts[+b.dataset.p].label + '" and its scores?')) return;
      g.parts.splice(+b.dataset.p, 1);
    } else if (act === 'addgroup') {
      if (rec.groups.length >= 16) { setStatus('Up to 16 sections.', true); return; }
      rec.groups.push({ id: newId('grp'), title: 'New section', weight: '', certainty: '', note: '', parts: [{ id: newId('p'), label: 'Assessment', weight: '100', marks: [{ id: newId('m'), label: 'Score 1', score: '', outOf: '' }] }] });
    } else if (act === 'rmgroup') {
      if (rec.groups.length <= 1 || !g) return;
      if (!confirm('Remove the section "' + g.title + '" and its scores?')) return;
      rec.groups.splice(+b.dataset.g, 1);
    } else changed = false;
    if (!changed) return;
    renderSubject();
    queueSave(code);
  }

  /* ---------- mounting ---------- */
  function mount() {
    var hub = $('studyModeHub'); if (!hub) return false;
    addCss();
    var sec = $('bmsomGradeHub');
    if (!sec) { sec = shell(); hub.appendChild(sec); }
    else if (hub.lastElementChild !== sec) hub.appendChild(sec);
    return true;
  }
  var observing = false;
  function keepLast() {
    var hub = $('studyModeHub'); if (observing || !hub || !window.MutationObserver) return;
    observing = true;
    new MutationObserver(function () {
      var sec = $('bmsomGradeHub');
      if (sec && hub.lastElementChild !== sec) hub.appendChild(sec);
    }).observe(hub, { childList: true });
  }

  // Subject pages: a small link to the hub where the old ledger used to be.
  function subjectLink(code) {
    var ledger = $('bmsomGradeLedger'); if (!ledger || !code || !schemes()[code]) { var old = $('bmsomGradeHubLink'); if (old) old.hidden = true; return; }
    addCss();
    var box = $('bmsomGradeHubLink');
    if (!box) {
      box = h('div'); box.id = 'bmsomGradeHubLink';
      box.appendChild(h('span', null, '📊 Your ' + subj(code).name + ' grades are in the Grade Calculator on the home page.'));
      var b = h('button', null, 'Open my grades'); b.type = 'button'; box.appendChild(b);
      b.addEventListener('click', function () { goToHub(box.dataset.code); });
      ledger.parentNode.insertBefore(box, ledger);
    }
    box.dataset.code = code; box.hidden = false;
    box.firstChild.textContent = '📊 Your ' + subj(code).name + ' grades are in the Grade Calculator on the home page.';
  }
  function goToHub(code) {
    try { if (typeof showStudyModeHub === 'function') showStudyModeHub(); } catch (e) {}
    setTimeout(function () {
      mount();
      if (S.open) { if (code) { S.cur = code; S.edit = false; ensureRec(code); renderSide(); renderSubject(); if (token() && !S.fetched[code]) fetchOne(code); } }
      else openHub(code);
      try { if (window.bmsomHomeTab) window.bmsomHomeTab('gr'); } catch (e) {}
      var sec = $('bmsomGradeHub'); if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 60);
  }
  function hookSubject() {
    var orig = window.bmsomGradeSubjectSelected_;
    if (typeof orig !== 'function' || orig.__gh) return typeof orig === 'function';
    var wrapped = function (subject) {
      var r; try { r = orig.apply(this, arguments); } catch (e) {}
      try { subjectLink(String(subject || '').trim().toUpperCase()); } catch (e) {}
      return r;
    };
    wrapped.__gh = true;
    window.bmsomGradeSubjectSelected_ = wrapped;
    return true;
  }

  // Sign-in changes: reload grades for the new account the next time the hub is open.
  setInterval(function () {
    if (!S.open || document.hidden) return;
    if (acctKey() !== S.acct) { closeHub(); openHub(); }
  }, 4000);

  window.bmsomOpenGradeHub = goToHub;

  function start() {
    var tries = 0;
    (function wait() {
      var ok = mount();
      var hooked = hookSubject();
      if (ok && hooked) { keepLast(); return; }
      if (ok && tries === 0) keepLast();
      if (++tries < 120) setTimeout(wait, ok ? 1000 : 250);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
