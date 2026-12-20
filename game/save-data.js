/* Validate and copy a version 1 save before it can replace local progress. */
(function(root){
 'use strict';
 function decodeSave(text,context){
  const fail=()=>{throw new Error('invalid')},object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),
   integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max,
   check=(v)=>{if(!v)fail();return v};
  let s;try{s=JSON.parse(text)}catch(e){throw new Error('invalid')}
  check(object(s));if(s.version!==1)throw new Error('version');
  const out=context.fresh(),range=(v,max)=>integer(v,0,max),unique=a=>new Set(a).size===a.length;
  check(range(s.map,9)&&range(s.unlocked,9)&&s.map<=s.unlocked);
  out.map=s.map;out.unlocked=s.unlocked;
  function numbers(a,max){check(Array.isArray(a)&&a.every(v=>range(v,max))&&unique(a));return a.slice()}
  out.badges=numbers(s.badges,9);
  check(Array.isArray(s.owned)&&Array.isArray(s.team)&&s.team.length<=3);
  const uids=new Set();
  out.owned=s.owned.map(u=>{
   check(object(u)&&typeof u.uid==='string'&&/^[a-zA-Z0-9.-]{1,128}$/.test(u.uid)&&!uids.has(u.uid));
   const creature=context.creatures[u.id-1];
   check(integer(u.id,1,context.creatures.length)&&creature&&integer(u.level,1,50));
   let iv;
   if(u.iv!=null){
    check(object(u.iv)&&['hp','attack','defense'].every(k=>integer(u.iv[k],0,10)));
    iv={hp:u.iv.hp,attack:u.iv.attack,defense:u.iv.defense};
   }
   const maxHp=creature.stats.base_hp+(u.level-1)*creature.stats.hp_per_level+(iv?.hp||0);
   check(integer(u.hp,0,maxHp)&&integer(u.xp));
   uids.add(u.uid);return {uid:u.uid,id:u.id,level:u.level,hp:u.hp,xp:u.xp,...(iv?{iv}:{})};
  });
  check(unique(s.team)&&s.team.every(id=>typeof id==='string'&&uids.has(id)));
  check(!out.owned.length||s.team.length>0);out.team=s.team.slice();
  check(object(s.bag)&&['balls','potions','coins'].every(k=>integer(s.bag[k])));
  for(const k of ['balls','potions','coins'])out.bag[k]=s.bag[k];
  check(object(s.stats)&&integer(s.stats.total)&&integer(s.stats.correct,0,s.stats.total));
  out.stats.total=s.stats.total;out.stats.correct=s.stats.correct;
  function counts(src,allowed){
   check(object(src));const result={};
   for(const k of Object.keys(src)){
    check(allowed.has(k));const v=src[k];
    check(Array.isArray(v)&&v.length===2&&integer(v[0])&&integer(v[1],0,v[0]));
    result[k]=[v[0],v[1]];
   }return result;
  }
  const subjects=context.subjects,kinds=context.kinds;
  out.stats.subjects=counts(s.stats.subjects||{},subjects);
  out.stats.kinds=counts(s.stats.kinds||{},kinds);
  const grades=s.stats.byGrade||{1:out.stats.subjects};check(object(grades));out.stats.byGrade={};
  for(const g of Object.keys(grades)){check(/^[1-6]$/.test(g));out.stats.byGrade[g]=counts(grades[g],subjects)}
  const wrong=s.stats.wrong||[];
  check(Array.isArray(wrong)&&unique(wrong)&&wrong.every(id=>context.questionIds.has(id)));
  out.stats.wrong=wrong.slice();
  out.quests=numbers(s.quests||[],9);
  const wins=s.trainerWins||[];
  check(Array.isArray(wins)&&unique(wins)&&wins.every(v=>typeof v==='string'&&/^[0-9]-[0-7]$/.test(v)));
  out.trainerWins=wins.slice();
  check(object(s.settings)&&integer(s.settings.grade,1,6));
  const settings=s.settings;out.settings.grade=settings.grade;
  for(const k of ['health','sound','voice'])if(typeof settings[k]==='boolean')out.settings[k]=settings[k];
  check(settings.subject==='all'||subjects.has(settings.subject));out.settings.subject=settings.subject;
  out.avatar=s.avatar==='girl'?'girl':'boy';
  if(s.position!=null){
   check(object(s.position)&&Number.isFinite(s.position.x)&&Number.isFinite(s.position.y)
    &&s.position.x>=1&&s.position.x<67&&s.position.y>=1&&s.position.y<43);
   out.position={x:s.position.x,y:s.position.y};
  }
  return out;
 }
 const api={decodeSave};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.SaveData=api;
})(typeof window!=='undefined'?window:globalThis);
