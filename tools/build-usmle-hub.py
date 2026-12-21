"""Build usmle-hub.js from samplex-hub.js.

The USMLE SBR hub is the same Samplex Hub, run as a second, independent copy:
its own element ids (us* instead of sx*), its own saved state, its questions
read from the static usmle-sbr.json in this repository, and mounted on the home
page under a "USMLE" header below the Year 2 subjects. Run this again whenever
samplex-hub.js changes:  python3 tools/build-usmle-hub.py
"""
import re, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'samplex-hub.js').read_text()
out = src


def sub(old, new, count=1):
    global out
    n = out.count(old)
    if n < 1:
        raise SystemExit('pattern not found: ' + old[:80])
    out = out.replace(old, new, count if count else n)


# 1. Separate identity: every sx* id/class becomes us*, own guard and storage.
out = re.sub(r'\bsx([A-Z])', r'us\1', out)
sub("window.__bmsomSamplexHub", "window.__bmsomUsmleHub", 0)
sub("'bmsom-samplex-hub-v1|'", "'bmsom-usmle-hub-v1|'")
sub("'bmsom-samplex-hub-outbox-'", "'bmsom-usmle-hub-outbox-'")
sub("'[samplex hub]", "'[usmle hub]")

# 2. Questions come from the USMLE master bank sheet (live), falling back to
#    the snapshot usmle-sbr.json kept in this repository.
LOADER = r"""function loadSubject(subj, onProgress, onPartial) {
    var SHEET = 'https://docs.google.com/spreadsheets/d/1i6U2OJ8baS89p_B4sfg3_BKBjlde7q-ffDdxT5MYXsA/gviz/tq?tqx=out:csv&headers=1&sheet=USMLE_SBR';
    function csv(text) {
      var rows = [], row = [], f = '', q = false;
      for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
        else if (c === '"') q = true;
        else if (c === ',') { row.push(f); f = ''; }
        else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
        else if (c !== '\r') f += c;
      }
      if (f || row.length) { row.push(f); rows.push(row); }
      var head = rows.shift() || [];
      return rows.map(function (r) { var o = {}; head.forEach(function (h, k) { o[String(h).trim()] = r[k] || ''; }); return o; });
    }
    /* Source PDFs keep their Drive names; only the label on screen is tidied. */
    function tidyName(f) {
      return String(f || '').replace(/\.pdf$/i, '').trim()
        .replace(/\bBichem\b/, 'Biochem').replace(/\bBehaviorla\b/, 'Behavioral').replace(/\bPsyciatry\b/, 'Psychiatry')
        .replace(/\bblock\s*(\d)/gi, 'Block $1').replace(/^Patho neuro\b/, 'Patho Neuro');
    }
    function list(s) { return String(s || '').split(/\s*[|\n]\s*/).map(function (x) { return x.trim(); }).filter(Boolean); }
    function toQ(r) {
      var L = 'ABCDEFGHIJ'.split(''), choices = {}, cr = {};
      var key = String(r.Correct_Answer || '').trim().toUpperCase();
      var edu = String(r.Educational_Objective || '').trim();
      /* System comes from the sheet's System column (filled from SYSTEM_MAP by
         source file); the per-question Topic shows on the card instead. */
      var sys = String(r.System || '').trim(), topic = String(r.Topic || '').trim();
      if (sys === 'Unmapped') sys = '';
      L.forEach(function (l) {
        var c = String(r['Choice_' + l] || '').trim(); if (!c) return;
        choices[l] = c;
        var t = String(r['Rationale_' + l] || '').trim();
        if (!t && l === key) t = edu;
        if (!t) t = 'Not discussed separately in the source explanation; see the full rationale below.';
        cr[l] = t;
      });
      return {
        id: String(r.Question_ID || '').trim(), stem: r.Question, choices: choices, correctAnswer: key,
        choiceRationales: cr,
        rationale: String(r.Rationale || '') + (edu ? '\n\n**Educational objective:** ' + edu : ''),
        referenceImages: list(r.Question_Images).map(function (f) { return { fileId: f, imageType: 'QUESTION_FIGURE' }; }),
        rationaleImages: list(r.Rationale_Images),
        discipline: String(r.Discipline || '').trim() || 'USMLE',
        lessonLabel: sys || topic, topic: topic, subtopic: sys && topic !== sys ? topic : '',
        assessmentLabel: tidyName(r.Source_File) || 'USMLE SBR', sourceTitle: tidyName(r.Source_File), questionType: 'MULTIPLE_CHOICE'
      };
    }
    function keep(r) { var st = String(r.Status || '').trim().toUpperCase(); return r.Question_ID && String(r.Question || '').trim() && st !== 'HIDDEN' && st !== 'DRAFT'; }
    var live = fetch(SHEET, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).then(function (t) { if (/^\s*</.test(t)) throw new Error('not shared'); var rows = csv(t); if (!rows.length || !('Question_ID' in rows[0])) throw new Error('no rows'); return rows; });
    return live.catch(function () {
      return fetch('/usmle-sbr.json?v=' + (window.__BMSOM_USMLE_V || '1'), { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (p) { return (p && p.rows) || []; });
    }).then(function (rows) { return rows.filter(keep).map(toQ); });
  }
  function loadSubjectFromCache_unused(subj, onProgress, onPartial) {"""
sub("function loadSubject(subj, onProgress, onPartial) {", LOADER)
# Every SBR item belongs in this hub, so the past-paper-only filter is off.
sub("rows.filter(isSamplex).map(prep)", "rows.map(prep)", 0)

# 3. Answers stay in this browser: no server history, no outbox.
sub("function seedHistory(subj) {", "function seedHistory(subj) { return;")
sub("function queueAttempt(q, picked, ok, startedAt) {", "function queueAttempt(q, picked, ok, startedAt) { return;")
sub("function pendingSubjects() {", "function pendingSubjects() { return [];")

sub("  function examLabel(text) {", "  function examLabel(text) { return String(text == null ? '' : text).trim();")
# Keep the book's own order (question IDs follow it).
sub("D.sort(function (a, b) { return yearRank(b.yr) - yearRank(a.yr) || (a.ex < b.ex ? -1 : a.ex > b.ex ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });",
    "D.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });")
# Group by discipline where the Year 2 hub groups by batch.
sub("  function yearOf(q) {", "  function yearOf(q) { return String(q.discipline || 'USMLE');")
sub("data-tab=\"year\">📅 By batch", "data-tab=\"year\">📚 By discipline")
sub("chipRow('Batch', 'yr', YRO)", "chipRow('Discipline', 'yr', YRO)", 0)

# 4. One subject, its own name, no switcher, no lesson list to jump to.
sub("function subjectSwitcher() {", "function subjectSwitcher() { return '';")
sub("function subjectName() {", "function subjectName() { return 'USMLE SBR';")
sub("<button class=\"usBtn\" id=\"usToLessons\">Lessons ↓</button>", "")

# 5. Questions group by organ system (the sheet's System column), not by course
#    lesson, and the source
#    file is the same thing as the assessment, so name the first plainly and
#    drop the duplicate source-file filters.
sub("chipRow('Lesson', 'tp', TPO)", "chipRow('System', 'tp', TPO)", 0)
sub("' lessons · '", "' systems · '")
sub("<h4>Weak lessons</h4>", "<h4>Weak systems</h4>")
sub("sf: chipRow('Source file', 'sf', SFO)", "sf: ''")
sub("chipRow('Source file', 'sf', SFO) + searchRow()", "searchRow()")
sub("(SFO.length > CHIP_CAP ? '<select id=\"usSf\"", "(false ? '<select id=\"usSf\"")

# 6. Mounting: only on the home page, under its own "USMLE" header.
start_at = out.index("  function start() {")
end_at = out.index("  if (document.readyState === 'loading')")
mount = r'''  function mountUsmle() {
    var grid = document.getElementById('homeSubjectGrid');
    if (!grid || !grid.parentElement) return;
    var home = grid.parentElement;
    var head = document.getElementById('usmleHeader');
    if (!head) {
      head = document.createElement('h3');
      head.id = 'usmleHeader';
      head.textContent = 'USMLE';
      head.style.marginTop = '28px';
    }
    if (head.parentElement !== home || head.previousElementSibling !== grid) grid.after(head);
    if (mounted && mounted.sec.isConnected) {
      if (head.nextElementSibling !== mounted.sec) head.after(mounted.sec);
      return;
    }
    SUBJ = 'USMLE';
    loadState();
    var sec = shell();
    sec.classList.add('usHubHome');
    head.after(sec);
    mounted = { subj: SUBJ, sec: sec, home: true };
    homeMounted = mounted;
    fillHub(SUBJ);
  }
  function start() {
    mountUsmle();
    setInterval(mountUsmle, 1500);
  }
'''
out = out[:start_at] + mount + out[end_at:]

banner = ("/* GENERATED from samplex-hub.js by tools/build-usmle-hub.py - edit the\n"
          "   generator or samplex-hub.js, not this file. */\n")
(root / 'usmle-hub.js').write_text(banner + out)
print('wrote usmle-hub.js', len(out))
