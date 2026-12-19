const test=require('node:test'),assert=require('node:assert/strict'),{decodeSave}=require('../game/save-data.js');
const fresh=()=>({version:1,map:0,unlocked:0,badges:[],owned:[],team:[],bag:{balls:15,potions:3,coins:30},
 stats:{total:0,correct:0,subjects:{},byGrade:{},kinds:{},wrong:[]},quests:[],
 settings:{grade:1,subject:'all',health:false,sound:false,voice:true},avatar:'boy',trainerWins:[],position:null});
const context={fresh,creatures:[{stats:{base_hp:30,hp_per_level:3}}],subjects:new Set(['國語']),kinds:new Set(['cloze']),questionIds:new Set(['國001'])};
function fixture(){const s=fresh();s.owned=[{uid:'test-1',id:1,level:2,hp:33,xp:4}];s.team=['test-1'];s.stats={total:2,correct:1,subjects:{國語:[2,1]},byGrade:{1:{國語:[2,1]}},kinds:{cloze:[2,1]},wrong:['國001']};return s}
const decode=s=>decodeSave(JSON.stringify(s),context);
test('copies a valid save without retaining unknown properties',()=>{
 const s=fixture();s.extra='ignored';const restored=decode(s);delete s.extra;
 assert.deepEqual(restored,s);assert.notEqual(restored.owned,s.owned);
});
test('rejects damaged or inconsistent saves',()=>{
 assert.throws(()=>decodeSave('{',context),/invalid/);
 assert.throws(()=>decode({...fixture(),version:2}),/version/);
 for(const change of [
  s=>s.team=['missing'],s=>s.owned[0].id=999,s=>s.owned[0].hp=999,
  s=>s.owned[0].uid='"><script>',s=>s.map=1,s=>s.bag.coins=-1,
  s=>s.stats.wrong=['unknown'],s=>s.stats.byGrade={1:{'__bad__':[1,1]}},
  s=>s.position={x:1000,y:1}
 ]){const s=fixture();change(s);assert.throws(()=>decode(s),/invalid/)}
});
