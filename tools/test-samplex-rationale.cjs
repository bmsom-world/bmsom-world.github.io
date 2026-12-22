const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const src=fs.readFileSync('samplex-hub.js','utf8');
function between(a,b){return src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));}
const ctx={}; vm.createContext(ctx);
vm.runInContext(between('  function plain(s)', '\n')+
  '\n'+between('  function choiceRatioLabelKey(', '  function printedMatchingStem(')+
  '\n'+between('  function sxPlainRatioKey(', '  var sxModifiedErgotaminePick'),ctx);
const prose='Each drug has the same effect.';
const options={A:prose,B:prose,C:'The effect is weaker.'};
const reflow=ctx.sxWithoutRepeatedMainChoiceBodies;
assert.equal(reflow('(Choice A) '+prose,options,['A','B','C']), '');
assert.equal(reflow('Choice A: '+prose+'<br>Choice C: The effect is weaker.',options,['A','B','C']), '');
assert.equal(reflow('Teaching point.\n\n'+prose,options,['A','B','C']).trim(),'Teaching point.');
assert.equal(reflow('A. '+prose+'\n\nDifferent clinical context.',options,['A','B','C']).trim(),'Different clinical context.');
assert.equal(reflow('B. This remains distinct.\n\nEducational objective: '+prose,options,['A','B','C']),'B. This remains distinct.\n\nEducational objective: '+prose);
assert.equal(reflow('C. '+prose,options,['A','B','C']),'C. '+prose);
assert.equal(reflow('A. <a href="https://example.com">Each drug</a> has the same effect.',options,['A','B','C']),'A. <a href="https://example.com">Each drug</a> has the same effect.');
const q={raw:{rationale:'A. '+prose+'\nB. '+prose+'\n\nLesson link: https://example.com',choices:{A:'One',B:'Two',C:'Three'},choiceRationales:{A:'A ONE: '+prose,B:'(Choice B) '+prose,C:'A separate explanation.'}},letters:['A','B','C']};
const snap=JSON.stringify(q), result=ctx.sxChoiceRatioPlan(q.raw,q.letters);
assert.equal(result.texts.A,prose);assert.equal(result.texts.B,'');assert.equal(result.labels.A.join(','),'A,B');
assert.equal(result.texts.C,'A separate explanation.');assert.equal(result.main.trim(),'Lesson link: https://example.com');
assert.equal(JSON.stringify(q),snap);
assert.match(src,/var ratioPlan = x && !q\.open && !worked && !tf \? sxChoiceRatioPlan\(r,q\.letters\)/);
assert.match(src,/var fullImgs=.*ratioPlan=sxChoiceRatioPlan\(r,g\.ls\)/);
console.log('Samplex rationale matches, distinct material, original source, matching and single-card integration passed');
