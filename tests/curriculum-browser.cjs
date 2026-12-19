const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1100,height:900}}),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  const act=async a=>p.locator('[data-action="'+a+'"]').first().click();
  await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await p.locator('[data-action="starter"][data-id="1"]').click();await act('parent');
  for(let grade=1;grade<=6;grade++){
   await p.locator('[data-action="grade"][data-value="'+grade+'"]').click();
   await p.locator('[data-action="subject"][data-value="數學"]').click();await act('practice');
   const id=await p.locator('.quiz-panel').getAttribute('data-question-id');
   const q=await p.evaluate(id=>[...GAME_DATA.questions.map(q=>({...q,grade:1})),...CURRICULUM_DATA.questions].find(q=>q.id===id),id);
   assert.equal(q.grade,grade);assert.equal(q.subject,'數學');
   await p.locator('[data-action="answer"][data-index="'+q.answer+'"]').click();
  }
  assert.equal(await p.locator('[data-action="subject"][data-value="健康"]').count(),0);
  await p.locator('#health').check();
  await p.locator('[data-action="subject"][data-value="健康"]').click();await act('practice');
  const healthId=await p.locator('.quiz-panel').getAttribute('data-question-id');
  assert.equal(await p.evaluate(id=>CURRICULUM_DATA.questions.find(q=>q.id===id).subject,healthId),'健康');
  await act('cancel-quiz');await p.locator('#health').uncheck();
  assert.equal(await p.locator('[data-action="subject"][data-value="all"]').getAttribute('aria-pressed'),'true');
  await p.locator('[data-action="subject"][data-value="自然科學"]').click();await act('practice');
  const scienceId=await p.locator('.quiz-panel').getAttribute('data-question-id');
  assert.equal(await p.evaluate(id=>CURRICULUM_DATA.questions.find(q=>q.id===id).subject,scienceId),'自然科學');await act('cancel-quiz');
  await p.reload();await act('parent');
  assert.equal(await p.locator('[data-action="grade"][data-value="6"]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('[data-action="subject"][data-value="自然科學"]').getAttribute('aria-pressed'),'true');
  const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('creature-adventure-v1')));
  assert.equal(state.stats.total,6);assert.equal(state.stats.byGrade[6]['數學'][0],1);
  assert.deepEqual(errors,[]);console.log('PASS grade selection, subject filtering, answers, persistence and reports');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
