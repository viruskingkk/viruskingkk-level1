const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../game/creature-systems.js'),Save=require('../game/save-data.js');
const creatures=[{stats:{base_hp:26,base_attack:10,base_defense:9,hp_per_level:3,attack_per_level:1,defense_per_level:1}}];
const unit=(uid,level,iv={hp:0,attack:0,defense:0})=>({uid,id:1,level,iv,hp:20,xp:0});
test('individual bonuses affect actual stats and ratings',()=>{
 assert.deepEqual(S.rollIv(()=>.999),{hp:10,attack:10,defense:10});
 const a=unit('a',2),b=unit('b',2,{hp:3,attack:2,defense:1});
 assert.equal(S.stat(b,creatures,'hp')-S.stat(a,creatures,'hp'),3);
 assert.equal(S.power(b,creatures)-S.power(a,creatures),9);
});
test('capture sells lower duplicates and retains the team slot',()=>{
 const low=unit('low',1),high=unit('high',4),state={owned:[low],team:['low'],bag:{coins:30}};
 const result=S.resolveCapture(state,high,creatures);
 assert.equal(result.kept,true);assert.equal(result.sold[0].uid,'low');
 assert.deepEqual(state.team,['high']);assert.deepEqual(state.owned,[high]);assert.equal(state.bag.coins,30+result.coins);
});
test('lower or tied captures are sold without replacing the existing companion',()=>{
 for(const level of [1,3]){
  const old=unit('old',3),caught=unit('caught',level),state={owned:[old],team:['old'],bag:{coins:0}};
  const result=S.resolveCapture(state,caught,creatures);
  assert.equal(result.kept,false);assert.deepEqual(state.owned,[old]);assert.deepEqual(state.team,['old']);
  assert.equal(result.sold[0].uid,'caught');
 }
});
test('gym teams grow across maps without unlimited scaling',()=>{
 assert.equal(S.gymLevels(0,1).length,2);assert.equal(S.gymLevels(4,1).length,3);
 assert.equal(S.gymLevels(0,50)[0],12);
 for(let i=0;i<10;i++)assert.ok(S.gymLevels(i,50).every(n=>n>=1&&n<=50));
});
test('save decoder retains individual bonuses and accepts older saves',()=>{
 const u=unit('a',2,{hp:3,attack:2,defense:1});
 const s={version:1,map:0,unlocked:0,badges:[],owned:[u],team:['a'],bag:{balls:1,potions:1,coins:1},
  stats:{total:0,correct:0,subjects:{},kinds:{},byGrade:{},wrong:[]},quests:[],trainerWins:['0-7'],
  settings:{grade:1,subject:'all'},position:null};
 const ctx={fresh:()=>({bag:{},stats:{},settings:{}}),creatures,subjects:new Set(),kinds:new Set(),questionIds:new Set()};
 const read=()=>Save.decodeSave(JSON.stringify(s),ctx);
 assert.deepEqual(read().owned[0].iv,u.iv);
 u.iv.hp=11;assert.throws(read,/invalid/);
 delete u.iv;assert.equal(read().owned[0].iv,undefined);
});
