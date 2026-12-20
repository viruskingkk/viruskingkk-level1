const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function boot(){
 const root=path.resolve(__dirname,'..'),elements=new Map(),created=[];
 const ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 function element(){
  const classes=new Set();
  return {innerHTML:'',hidden:false,style:{setProperty(){}},dataset:{},children:[],
   classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x)},
   setAttribute(){},addEventListener(){},focus(){},append(...xs){this.children.push(...xs)},
   querySelector(){return element()},getContext(){return ctx}};
 }
 const document={activeElement:null,getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},
  querySelector(){return element()},querySelectorAll(){return []},addEventListener(){},createElement(){let e=element();created.push(e);return e}};
 let counter=0;const storage=new Map(),c={document,console,Math,performance:{now:()=>0},requestAnimationFrame(){},
  setTimeout(){},clearTimeout(){},addEventListener(){},matchMedia:()=>({matches:false}),
  crypto:{randomUUID:()=>String(++counter)},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
  Image:class{addEventListener(){}}};c.window=c;vm.createContext(c);
 for(const f of ['content.js','curriculum.js','world.js','save-data.js','creature-systems.js'])
  vm.runInContext(fs.readFileSync(path.join(root,'game',f),'utf8'),c);
 let source=fs.readFileSync(path.join(root,'game/game.js'),'utf8');
 source=source.replace(/\}\)\(\);\s*$/, `window.testApi={unit,teamPanel,replaceSlot,creatureDetail,beginEncounter,trainerNext,renderBattle,
  get state(){return state},get battle(){return battle},setSlot(i){teamSlot=i}};})();`);
 vm.runInContext(source,c);return {api:c.testApi,c,document,created};
}
test('team selection, evolution details, gym roster and attack effects are wired',()=>{
 const {api,c,document,created}=boot(),a=api.unit(1),b=api.unit(2);
 api.state.owned.push(a,b);api.state.team.push(a.uid);
 api.setSlot(0);api.teamPanel();
 assert.match(document.getElementById('dialog-body').innerHTML,/choose-slot/);
 api.replaceSlot(b.uid);assert.equal(api.state.team[0],b.uid);
 api.creatureDetail(1,a.uid);
 assert.match(document.getElementById('dialog-body').innerHTML,/evolution-chain/);
 assert.match(document.getElementById('dialog-body').innerHTML,/assets\/sprites\/011.png/);
 api.beginEncounter(true);assert.equal(api.battle.roster.length,2);
 api.renderBattle('attack');assert.ok(created.some(e=>e.className?.includes('attack-fx')));
 api.battle.hp=0;assert.equal(api.trainerNext(api.battle),true);
 api.battle.hp=0;assert.equal(api.trainerNext(api.battle),false);
});
