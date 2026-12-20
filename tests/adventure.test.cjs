const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'../game/world.js'),'utf8'),c);
const {World,WorldSize,ElementRules:E}=c.window;
test('larger maps have reachable mixed environments and trainers',()=>{
 assert.ok(WorldSize.W*WorldSize.H>=2*42*28);
 for(let i=0;i<10;i++){
  const w=new World(i);
  assert.ok(new Set(w.zones.map(z=>z.element)).size>=3);
  assert.equal(w.trainers.length,8);
  for(const t of w.trainers)assert.ok(w.route(Math.floor(t.x+.5),t.y),'unreachable trainer '+i+'-'+t.id);
  for(let z=0;z<w.zones.length;z++){
   assert.ok(w.routeToZone(z),'map '+i+' zone '+z);
   const last=w.path.at(-1);
   if(last)assert.equal(w.encounterElement(last.x,last.y),w.zones[z].element);
  }
  const before=w.trainers.map(t=>t.x);
  for(let n=0;n<100;n++)w.updateTrainers(.05);
  assert.ok(w.trainers.some((t,j)=>t.x!==before[j]));
  assert.ok(w.trainers.every(t=>w.passable(Math.floor(t.x+.5),t.y)));
 }
});
test('element multipliers are consistent and counter relationships are reciprocal',()=>{
 assert.equal(E.elements.length,10);
 for(const a of E.elements)for(const b of E.elements){
  let m=E.multiplier(a,b),reverse=E.multiplier(b,a);
  if(a===b)assert.equal(m,.85);
  else if(m===1.5)assert.equal(reverse,.75,a+' '+b);
  else if(m===.75)assert.equal(reverse,1.5,a+' '+b);
  else assert.equal(reverse,1);
 }
});
