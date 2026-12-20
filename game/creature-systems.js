/* Shared combat ratings, duplicate sales and gym teams. */
(function(root){
 'use strict';
 const ivKeys=['hp','attack','defense'];
 function rollIv(random=Math.random){return Object.fromEntries(ivKeys.map(k=>[k,Math.floor(random()*11)]))}
 function stat(u,creatures,key){
  const s=creatures[u.id-1].stats;
  return s['base_'+key]+(u.level-1)*s[key+'_per_level']+(u.iv?.[key]||0);
 }
 function power(u,creatures){return stat(u,creatures,'hp')+2*stat(u,creatures,'attack')+2*stat(u,creatures,'defense')}
 function resolveCapture(state,caught,creatures){
  const same=state.owned.filter(u=>u.id===caught.id),all=[...same,caught];
  // Keep the existing individual on a tie.
  const best=all.reduce((a,b)=>power(b,creatures)>power(a,creatures)?b:a);
  const losers=all.filter(u=>u!==best);
  const sold=losers.map(u=>({uid:u.uid,score:power(u,creatures),price:Math.max(5,Math.floor(power(u,creatures)/8))}));
  const removed=new Set(sold.map(u=>u.uid)),coins=sold.reduce((n,u)=>n+u.price,0);
  state.owned=[...state.owned.filter(u=>!removed.has(u.uid)),...(best===caught?[caught]:[])];
  state.team=[...new Set(state.team.map(uid=>removed.has(uid)?best.uid:uid))];
  if(best===caught&&!state.team.includes(best.uid)&&state.team.length<3)state.team.push(best.uid);
  state.bag.coins+=coins;
  return {kept:best===caught,best,sold,coins};
 }
 function gymLevels(map,playerLevel){
  const first=Math.min(50,Math.max(4+map*3,Math.min(playerLevel+2,12+map*4)));
  return Array.from({length:map>=4?3:2},(_,i)=>Math.min(50,first+i));
 }
 const api={ivKeys,rollIv,stat,power,resolveCapture,gymLevels};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CreatureSystems=api;
})(typeof window!=='undefined'?window:globalThis);
