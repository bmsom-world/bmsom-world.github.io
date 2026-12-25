/* BMSOM World: faster question downloads.
   The page's own question-cache download asks the server for four blocks,
   waits for the slowest of the four, pauses, then asks for four more, and
   starts again from block 0 if any one block fails. This replaces it with the
   same download, done as a steady queue (no waiting on the slowest block),
   a few quiet retries per block, and resume: blocks that already arrived are
   kept, so a dropped connection or a closed tab carries on where it stopped.
   It stores exactly what the page stores, so the page reads it unchanged. */
(function () {
  'use strict';
  var W = window, CONC = 8, TRIES = 4;
  var quota = Object.create(null);
  function quotaFor(subject) { var hit=quota[subject]; return !!hit && hit.key===W.bmsomQCacheMetaKey_(subject) && W.bmsomCanReadPackedQuiz_(); }
  function storageLabelFor(subject) { return quotaFor(subject) && quota[subject].label==='device storage unavailable' ? 'device storage unavailable' : 'device storage full'; }
  /* Only exceptions raised by the local IndexedDB write itself qualify here,
     not server requests, unpacking, authorization, or programming errors. */
  function cacheWrite(subject,key,store,fn) {
    return Promise.resolve().then(function(){return W.bmsomQCacheTx_(store,'readwrite',fn);}).catch(function(err) {
      var name=String(err&&err.name||'');
      var quotaError=name==='QuotaExceededError';
      /* An aborted transaction or invalid input is not evidence that storage is unavailable. */
      var domException=!!err && Object.prototype.toString.call(err)==='[object DOMException]';
      var localDomException=domException && !/^(?:AbortError|DataError|DataCloneError|ConstraintError|ReadOnlyError|TransactionInactiveError|InvalidAccessError|NotFoundError|SyntaxError)$/.test(name);
      var eligible=(quotaError||localDomException) && key===W.bmsomQCacheMetaKey_(subject) && W.bmsomCanReadPackedQuiz_();
      if(quotaError || domException) console.warn('question cache storage write failed',subject,store,'name='+(name||'DOMException'),'code='+String(err.code==null?'unknown':err.code),eligible?'direct fallback':'no fallback');
      if (!eligible) throw err;
      quota[subject]={key:key,label:quotaError?'device storage full':'device storage unavailable'};
      var marked=new Error('Device question storage unavailable'); marked.bmsomCacheUnavailable=true; throw marked;
    });
  }
  function ready() {
    return typeof W.bmsomQCacheSync_ === 'function' && typeof W.bmsomQCacheMetaKey_ === 'function' &&
      typeof W.bmsomQCacheReadyFile_ === 'function' && typeof W.bmsomQCacheTx_ === 'function' &&
      typeof W.bmsomQCacheUnzip_ === 'function' && W.bmsomQCacheSyncing_ && W.bmsomQCacheMem_ &&
      typeof W.bmsomCanReadPackedQuiz_ === 'function';
  }
  function rpc(fn, args) {
    return new Promise(function (resolve, reject) {
      google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)[fn].apply(null, args);
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function readMeta(key) {
    var rec = null;
    return Promise.resolve(W.bmsomQCacheTx_('meta', 'readonly', function (s) {
      var r = s.get(key); r.onsuccess = function () { rec = r.result || null; };
    })).then(function () { return rec; }, function () { return null; });
  }
  function block(subject, file, i, n) {
    return rpc('getQuestionCacheBlock', [subject, file, i]).then(W.bmsomQCacheUnzip_).catch(function (err) {
      if (n + 1 >= TRIES) throw err;
      return wait(800 * Math.pow(2, n) + Math.random() * 400).then(function () { return block(subject, file, i, n + 1); });
    });
  }
  function sync(subject) {
    subject = String(subject || '').toUpperCase();
    var busy = W.bmsomQCacheSyncing_;
    if (!subject || busy[subject] || !W.bmsomCanReadPackedQuiz_() || quotaFor(subject)) return;
    busy[subject] = true;
    var key = W.bmsomQCacheMetaKey_(subject);
    rpc('getQuestionCacheManifest', [subject]).then(function (man) {
      if (!man || !man.file || !man.blocks) return;
      return W.bmsomQCacheReadyFile_(subject).then(function (have) {
        if (have === man.file) return prune(subject, man.file);
        return readMeta(key).then(function (rec) {
          var done = rec && rec.file === man.file && !rec.complete && Array.isArray(rec.done) ? rec.done.slice() : [];
          var seen = {}; done.forEach(function (i) { seen[i] = 1; });
          var todo = []; for (var i = 0; i < man.blocks; i++) if (!seen[i]) todo.push(i);
          var failed = 0, saveT = 0;
          function saveMeta() {
            return cacheWrite(subject,key,'meta',function(s) {
              s.put({ file: man.file, complete: false, at: Date.now(), done: done.slice() }, key);
            });
          }
          function worker() {
            if (quotaFor(subject)) return Promise.resolve();
            var i = todo.shift();
            if (i == null) return Promise.resolve();
            return block(subject, man.file, i, 0).then(function (b) {
              if (quotaFor(subject)) return;
              return cacheWrite(subject,key,'q',function(s) {
                (b.questions || []).forEach(function (q) { s.put({ f: man.file, q: q }, subject + '|' + q.id); });
              }).then(function () {
                done.push(i);
                clearTimeout(saveT); saveT = setTimeout(function () { saveMeta().catch(function (err) { if (!(err && err.bmsomCacheUnavailable)) console.warn('question cache checkpoint',subject,err); }); }, 400);
              });
            }, function (err) {
              failed++; console.warn('question cache block', subject, i, err);
              /* Several blocks in a row failing means the connection or the
                 server is down: stop and resume on the next visit. */
              if (failed >= 6) todo.length = 0;
            }).catch(function(err) {
              if (!(err && err.bmsomCacheUnavailable)) throw err;
              todo.length=0;clearTimeout(saveT);
            }).then(worker);
          }
          W.bmsomQCacheMem_[key] = '';
          return saveMeta().then(function () {
            var ws = []; for (var k = 0; k < Math.min(CONC, todo.length || 1); k++) ws.push(worker());
            return Promise.all(ws);
          }).then(function () {
            clearTimeout(saveT);
            if (quotaFor(subject)) return;
            if (failed || done.length < man.blocks) return saveMeta();
            return cacheWrite(subject,key,'meta',function(s) {
              s.put({ file: man.file, complete: true, at: Date.now(), count: man.count }, key);
            }).then(function () { W.bmsomQCacheMem_[key] = man.file; return prune(subject, man.file); });
          });
        });
      });
    }).catch(function (err) { if (!(err && err.bmsomCacheUnavailable)) console.warn('question cache sync', subject, err); })
      .then(function () { busy[subject] = false; });
  }
  /* Storage exhaustion is not a bank failure. The existing authorized block route
     can be read one block at a time without writing anything to this browser.
     Validate current subject/account before every request and callback. */
  function volatileRead(subject, onBlock, isCurrent, checkpoint) {
    var key=W.bmsomQCacheMetaKey_(subject);
    function active() { return (!isCurrent || isCurrent()) && W.bmsomCanReadPackedQuiz_() && key===W.bmsomQCacheMetaKey_(subject); }
    if (!quotaFor(subject) || !active()) return Promise.reject(new Error('Question bank is no longer current'));
    function boundedRpc(fn,args) {
      return new Promise(function(resolve,reject){
        var timer=setTimeout(function(){var error=new Error('Question bank request timed out');error.bmsomTimedOut=true;reject(error);},30000);
        rpc(fn,args).then(function(value){clearTimeout(timer);resolve(value);},function(err){clearTimeout(timer);reject(err);});
      });
    }
    return boundedRpc('getQuestionCacheManifest',[subject]).then(function(man) {
      if (!active()) return false;
      if (!man || !man.file || !Number.isSafeInteger(Number(man.blocks)) || Number(man.blocks)<1 || !Number.isSafeInteger(Number(man.count)) || Number(man.count)<1) throw new Error('Invalid question bank manifest');
      var blocks=Number(man.blocks), total=Number(man.count), i=0;
      /* Resume only a successful in-memory prefix of the exact same authorized manifest. */
      if (checkpoint) {
        var prior=Number.isSafeInteger(checkpoint.next)&&checkpoint.next>=0?checkpoint.next:0;
        var reason=checkpoint.key!==key?'manifest-scope-changed':!checkpoint.file?'manifest-no-prefix':
          checkpoint.file!==man.file?'manifest-file-changed':checkpoint.blocks!==blocks?'manifest-block-count-changed':
          checkpoint.total!==total?'manifest-record-count-changed':
          !Number.isSafeInteger(checkpoint.next)||checkpoint.next<0||checkpoint.next>blocks?'manifest-invalid-prefix':'manifest-matched';
        var same=checkpoint.key===key && checkpoint.file===man.file && checkpoint.blocks===blocks &&
          checkpoint.total===total && Number.isSafeInteger(checkpoint.next) && checkpoint.next>=0 && checkpoint.next<=blocks;
        if (!same) {
          checkpoint.reset();
          checkpoint.key=key;checkpoint.file=man.file;checkpoint.blocks=blocks;
          checkpoint.total=total;checkpoint.next=0;
        }
        i=checkpoint.next;
        try { console.info('BMSOM direct checkpoint',reason,prior,i); } catch(e) {}
        checkpoint.started(man);
      }
      function readCurrentBlock(index,attempt) {
        if (!active()) return Promise.resolve(null);
        return boundedRpc('getQuestionCacheBlock',[subject,man.file,index]).then(W.bmsomQCacheUnzip_).catch(function(err){
          if (!active()) return null;
          if (err && err.bmsomTimedOut || attempt+1>=TRIES) throw err;
          return wait(800*Math.pow(2,attempt)+Math.random()*400).then(function(){return readCurrentBlock(index,attempt+1);});
        });
      }
      function next() {
        if (!active()) return Promise.resolve(false);
        if (i>=blocks) return Promise.resolve(true);
        return readCurrentBlock(i++,0).then(function(b) {
          if (!active()) return false;
          if (!b || !Array.isArray(b.questions)) throw new Error('Invalid question bank block');
          onBlock(b.questions,man);
          if(checkpoint)checkpoint.next=i;
          return next();
        });
      }
      return next();
    });
  }
  /* Drop questions this browser kept from older banks whose ids no longer exist, so they stop
     showing as extra copies. */
  function prune(subject, file) {
    return W.bmsomQCacheTx_('q', 'readwrite', function (s) {
      var req = s.openCursor(IDBKeyRange.bound(subject + '|', subject + '|\uffff'));
      req.onsuccess = function () {
        var c = req.result; if (!c) return;
        if (c.value && c.value.f && c.value.f !== file) c.delete();
        c.continue();
      };
    }).catch(function () {});
  }
  function install() {
    if (!ready()) return false;
    if (W.bmsomQCacheSync_.__fast) return true;
    sync.__fast = true;
    W.bmsomQCacheSync_ = sync;
    W.bmsomQCacheQuotaFor_ = quotaFor;
    W.bmsomQCacheStorageLabelFor_ = storageLabelFor;
    W.bmsomQCacheReadVolatile_ = volatileRead;
    return true;
  }
  if (!install()) {
    var n = 0, t = setInterval(function () { if (install() || ++n > 40) clearInterval(t); }, 250);
  }
})();
