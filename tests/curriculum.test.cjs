const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={window:{}};vm.createContext(ctx);
for(const f of ['content.js','curriculum.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',f),'utf8'),ctx);
const old=ctx.window.GAME_DATA,cur=ctx.window.CURRICULUM_DATA;
test('every grade and selectable subject has questions',()=>{
 for(let g=1;g<=6;g++){
  for(const sub of [...cur.subjects[g],...cur.optionalSubjects[g]]){
   const count=cur.questions.filter(q=>q.grade===g&&q.subject===sub).length+(g===1?old.questions.filter(q=>q.subject===sub).length:0);
   assert.ok(count>=30,g+' '+sub);
  }
 }
});
test('new questions have unique ids, four options and valid answers',()=>{
 const ids=new Set(old.questions.map(q=>q.id)),prompts=new Set();
 for(const q of cur.questions){
  assert.ok(!ids.has(q.id),q.id);ids.add(q.id);
  assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);
  assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
  const key=[q.grade,q.subject,q.prompt].join('|');assert.ok(!prompts.has(key),key);prompts.add(key);
  assert.ok([...cur.subjects[q.grade],...cur.optionalSubjects[q.grade]].includes(q.subject));
  for(const s of [q.prompt,q.hint,...q.options]){
   for(const run of s.match(/[\u3400-\u9fff]+/g)||[]){
    const reading=cur.readings[run];assert.ok(reading&&reading.length===run.length&&reading.every(Boolean),run);
   }
  }
 }
});

test('only common exam subjects enter mixed practice',()=>{
 assert.deepEqual(Array.from(cur.subjects[1]),['國語','數學','生活']);
 for(let g=3;g<=6;g++){
  assert.deepEqual(Array.from(cur.subjects[g]),['國語','數學','英語','社會','自然科學']);
  assert.deepEqual(Array.from(cur.optionalSubjects[g]),['健康']);
 }
 assert.equal(cur.questions.length+old.questions.length,4371);
});
