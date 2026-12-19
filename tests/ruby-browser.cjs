const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const ctx={window:{}};vm.createContext(ctx);
 for(const f of ['content.js','curriculum.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',f),'utf8'),ctx);
 const pool=[...ctx.window.GAME_DATA.questions.map(q=>({...q,grade:1})),...ctx.window.CURRICULUM_DATA.questions].filter(q=>q.grade===1&&q.subject==='國語');
 const i=pool.findIndex(q=>q.kind==='cloze'&&/[\u3400-\u9fff]/.test(q.prompt));assert.ok(i>=0);
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  for(const viewport of [{width:1200,height:850},{width:390,height:844}]){
   const p=await browser.newPage({viewport});await p.addInitScript(rand=>Math.random=()=>rand,(i+.5)/pool.length);
   await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
   await p.locator('[data-action="starter"][data-id="1"]').click();
   await p.locator('[data-action="parent"]').first().click();
   await p.locator('[data-action="subject"][data-value="國語"]').click();
   await p.locator('[data-action="practice"]').click();
   assert.equal(await p.locator('.quiz-panel').getAttribute('data-question-id'),pool[i].id);
   assert.ok(await p.locator('.quiz-prompt .zy-reading').count()>0);
   assert.equal(await p.locator('.answer .zhuyin-pair').count(),0);
   let size=await p.locator('.quiz-prompt .zy-reading').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
   assert.ok(size>=12, 'readings should be at least 12px');
   const placement=await p.locator('.quiz-prompt .zhuyin-pair').first().evaluate(el=>{
    const base=el.querySelector('.zy-base').getBoundingClientRect(),reading=el.querySelector('.zy-reading').getBoundingClientRect();
    return {baseRight:base.right,readingLeft:reading.left,readingHeight:reading.height,centerDelta:Math.abs((base.top+base.bottom-reading.top-reading.bottom)/2)};
   });
   assert.ok(placement.readingLeft>=placement.baseRight-1 && placement.readingHeight>0 && placement.centerDelta<2,'readings should sit beside characters');

   const dimensions=await p.evaluate(()=>({w:innerWidth,x:scrollX,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:e.className,r:Math.round(e.getBoundingClientRect().right+scrollX),l:Math.round(e.getBoundingClientRect().left+scrollX)})).filter(e=>e.r+scrollX>innerWidth+1||e.l+scrollX< -1).slice(0,20)}));
   if(dimensions.scroll>dimensions.w)console.log(dimensions);
   assert.ok(dimensions.scroll<=dimensions.w);
   if(viewport.width===1200)await p.screenshot({path:'/tmp/ruby-quiz.png'});
   await p.close();
  }
  console.log('PASS cloze prompt readings, plain choices, enlarged ruby and mobile layout');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
