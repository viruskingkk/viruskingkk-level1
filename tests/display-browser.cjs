const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  for(const viewport of [{width:1200,height:900},{width:390,height:844}]){
   const p=await browser.newPage({viewport}),errors=[];
   p.on('pageerror',e=>errors.push(String(e)));
   await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
   await p.locator('[data-action="starter"][data-id="1"]').click();
   const key='creature-adventure-v1';
   const state=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   state.position={x:33.5,y:22.5};
   await p.addInitScript(({key,state})=>localStorage.setItem(key,JSON.stringify(state)),{key,state});
   await p.reload();
   await p.locator('[data-action="interact"]').click();
   await p.locator('[data-action="trainer-battle"]').click();
   const layout=await p.evaluate(()=>{
    const pairs=[...document.querySelectorAll('#dialog .zhuyin-pair')].map(el=>{
     const a=el.querySelector('.zy-base').getBoundingClientRect(),b=el.querySelector('.zy-reading').getBoundingClientRect();
     return {gap:b.left-a.right,center:Math.abs((a.top+a.bottom-b.top-b.bottom)/2),size:parseFloat(getComputedStyle(el.querySelector('.zy-reading')).fontSize)};
    });
    return {pairs,sprites:[...document.querySelectorAll('.battle-sprite')].map(el=>el.getBoundingClientRect().width),width:document.documentElement.scrollWidth};
   });
   assert.ok(layout.pairs.length>5);
   assert.ok(layout.pairs.every(q=>q.gap>=-1&&q.center<2&&q.size>=14),'readings must be beside characters');
   assert.ok(layout.sprites.every(w=>w>=(viewport.width>680?220:130)),'battle creatures should be large');
   assert.ok(layout.width<=viewport.width,'no horizontal page overflow');
   assert.deepEqual(errors,[]);
   await p.screenshot({path:'/tmp/battle-'+viewport.width+'.png'});await p.close();
  }
  console.log('PASS battle text placement, sprite size and desktop/mobile layout');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
