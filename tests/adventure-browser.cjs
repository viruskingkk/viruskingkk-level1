const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1200,height:850}}),errors=[],url=pathToFileURL(path.resolve(__dirname,'../index.html')).href,key='creature-adventure-v1';
  p.on('pageerror',e=>errors.push(String(e)));await p.addInitScript(()=>Math.random=()=>.01);
  const action=async a=>p.locator('[data-action="'+a+'"]').first().click();
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await p.goto(url);await p.locator('[data-action="avatar"][data-value="girl"]').click();
  await p.locator('[data-action="starter"][data-id="1"]').click();
  let s=await state();assert.equal(s.avatar,'girl');s.position={x:33.5,y:22.5};
  s.owned[0].level=50;s.owned[0].hp=170;
  s.owned.push({...s.owned[0],id:2,uid:'test-second'});s.team.push('test-second');
  await p.addInitScript(({key,s})=>localStorage.setItem(key,JSON.stringify(s)),{key,s});await p.reload();
  await action('interact');await action('trainer-battle');
  await action('type-chart');assert.equal(await p.locator('.element-chart tbody tr').count(),10);
  await p.keyboard.press('Escape');await action('switch-panel');await action('switch-fighter');
  await p.waitForTimeout(800);assert.equal((await state()).team[0],'test-second');
  for(let i=0;i<15;i++){
   if(!await p.locator('[data-action="attack"]').count())break;
   await action('attack');let id=await p.locator('.quiz-panel').getAttribute('data-question-id');
   let answer=await p.evaluate(id=>[...GAME_DATA.questions,...CURRICULUM_DATA.questions].find(q=>q.id===id).answer,id);
   await p.locator('[data-action="answer"][data-index="'+answer+'"]').click();await p.waitForTimeout(800);
  }
  assert.equal((await state()).trainerWins.length,1);await action('close');
  await action('avatar-menu');await p.locator('[data-action="avatar"][data-value="boy"]').click();await action('close');
  assert.equal((await state()).avatar,'boy');
  await action('maps');assert.equal(await p.locator('[data-action="goto-zone"]').count(),5);
  assert.equal(await p.locator('[data-action="goto-trainer"]').count(),8);
  await p.locator('[data-action="goto-zone"][data-index="1"]').click();
  assert.deepEqual(errors,[]);console.log('PASS avatar, trainer battle, switching, type chart and zone navigation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
