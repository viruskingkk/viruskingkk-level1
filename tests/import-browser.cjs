const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  for(const viewport of [{width:1200,height:900},{width:390,height:844}]){
   const p=await browser.newPage({viewport,acceptDownloads:true}),errors=[];
   p.on('pageerror',e=>errors.push(String(e)));
   const action=async a=>p.locator('[data-action="'+a+'"]').first().click();
   const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('creature-adventure-v1')));
   const choose=async buffer=>{
    const chooser=p.waitForEvent('filechooser');await action('import');
    await (await chooser).setFiles({name:'adventure-save.json',mimeType:'application/json',buffer});
   };
   await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
   await p.locator('[data-action="starter"][data-id="1"]').click();await action('parent');
   await p.locator('[data-action="grade"][data-value="3"]').click();
   const downloading=p.waitForEvent('download');await action('export');const dl=await downloading;
   const stream=await dl.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);
   const backup=Buffer.concat(chunks),original=JSON.parse(backup);
   await p.locator('[data-action="grade"][data-value="6"]').click();
   const before=await saved();assert.equal(before.settings.grade,6);
   await choose(Buffer.from('{broken'));await p.locator('#import-status .zhuyin-pair').first().waitFor();
   assert.deepEqual(await saved(),before);
   await choose(Buffer.from(JSON.stringify({...original,version:99})));
   await p.waitForTimeout(100);assert.deepEqual(await saved(),before);
   await choose(backup);await p.locator('[data-action="import-cancel"]').waitFor();await action('import-cancel');
   assert.deepEqual(await saved(),before);
   await choose(backup);await action('import-confirm');
   const restored=await saved();assert.equal(restored.settings.grade,3);
   assert.deepEqual(restored.owned,original.owned);assert.deepEqual(restored.bag,original.bag);
   assert.deepEqual(restored.stats,original.stats);
   await p.reload();assert.equal((await saved()).settings.grade,3);
   assert.deepEqual(errors,[]);await p.close();
  }
  console.log('PASS export/import round trip, cancel, invalid JSON, version and persistence on desktop/mobile');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
