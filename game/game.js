(function(){
'use strict';
const D=window.GAME_DATA,C=window.CURRICULUM_DATA,$=id=>document.getElementById(id);
Object.assign(D.readings,C.readings,{
 '出售分數':['ㄔㄨ','ㄕㄡˋ','ㄈㄣ','ㄕㄨˋ'],
 '綜合實力':['ㄗㄨㄥ','ㄏㄜˊ','ㄕˊ','ㄌㄧˋ'],
 '選擇位置':['ㄒㄩㄢˇ','ㄗㄜˊ','ㄨㄟˋ','ㄓˋ'],
 '替換此位':['ㄊㄧˋ','ㄏㄨㄢˋ','ㄘˇ','ㄨㄟˋ'],
 '查看詳情':['ㄔㄚˊ','ㄎㄢˋ','ㄒㄧㄤˊ','ㄑㄧㄥˊ'],
 '所有寶貝':['ㄙㄨㄛˇ','ㄧㄡˇ','ㄅㄠˇ','ㄅㄟˋ'],
 '先選上方位置':['ㄒㄧㄢ','ㄒㄩㄢˇ','ㄕㄤˋ','ㄈㄤ','ㄨㄟˋ','ㄓˋ'],
 '再從下方選擇夥伴替換':['ㄗㄞˋ','ㄘㄨㄥˊ','ㄒㄧㄚˋ','ㄈㄤ','ㄒㄩㄢˇ','ㄗㄜˊ','ㄏㄨㄛˇ','ㄅㄢˋ','ㄊㄧˋ','ㄏㄨㄢˋ'],
 '目前階段':['ㄇㄨˋ','ㄑㄧㄢˊ','ㄐㄧㄝ','ㄉㄨㄢˋ'],
 '進化等級':['ㄐㄧㄣˋ','ㄏㄨㄚˋ','ㄉㄥˇ','ㄐㄧˊ'],
 '寶貝詳情':['ㄅㄠˇ','ㄅㄟˋ','ㄒㄧㄤˊ','ㄑㄧㄥˊ'],
 '專屬技能':['ㄓㄨㄢ','ㄕㄨˇ','ㄐㄧˋ','ㄋㄥˊ'],
 '進化資料':['ㄐㄧㄣˋ','ㄏㄨㄚˋ','ㄗ','ㄌㄧㄠˋ'],
 '較低分寶貝已自動出售':['ㄐㄧㄠˋ','ㄉㄧ','ㄈㄣ','ㄅㄠˇ','ㄅㄟˋ','ㄧˇ','ㄗˋ','ㄉㄨㄥˋ','ㄔㄨ','ㄕㄡˋ'],
 '空位':['ㄎㄨㄥ','ㄨㄟˋ'],
 '匯入存檔':['ㄏㄨㄟˋ','ㄖㄨˋ','ㄘㄨㄣˊ','ㄉㄤˇ'],
 '確認匯入':['ㄑㄩㄝˋ','ㄖㄣˋ','ㄏㄨㄟˋ','ㄖㄨˋ'],
 '匯入會覆蓋目前進度':['ㄏㄨㄟˋ','ㄖㄨˋ','ㄏㄨㄟˋ','ㄈㄨˋ','ㄍㄞˋ','ㄇㄨˋ','ㄑㄧㄢˊ','ㄐㄧㄣˋ','ㄉㄨˋ'],
 '存檔格式錯誤':['ㄘㄨㄣˊ','ㄉㄤˇ','ㄍㄜˊ','ㄕˋ','ㄘㄨㄛˋ','ㄨˋ'],
 '無法匯入':['ㄨˊ','ㄈㄚˇ','ㄏㄨㄟˋ','ㄖㄨˋ'],
 '存檔版本不支援':['ㄘㄨㄣˊ','ㄉㄤˇ','ㄅㄢˇ','ㄅㄣˇ','ㄅㄨˋ','ㄓ','ㄩㄢˊ'],
 '存檔檔案過大':['ㄘㄨㄣˊ','ㄉㄤˇ','ㄉㄤˇ','ㄢˋ','ㄍㄨㄛˋ','ㄉㄚˋ'],
 '無法儲存到此裝置':['ㄨˊ','ㄈㄚˇ','ㄔㄨˊ','ㄘㄨㄣˊ','ㄉㄠˋ','ㄘˇ','ㄓㄨㄤ','ㄓˋ'],
 '存檔匯入成功':['ㄘㄨㄣˊ','ㄉㄤˇ','ㄏㄨㄟˋ','ㄖㄨˋ','ㄔㄥˊ','ㄍㄨㄥ']
});
const QUESTIONS=[...D.questions.map(q=>({...q,grade:1})),...C.questions];
const questionById=new Map(QUESTIONS.map(q=>[q.id,q]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const han=/[\u3400-\u9fff]+/g;
function R(s,reading){
 const text=String(s);let pos=0;
 function run(chars,syll){return [...chars].map((ch,i)=>{
  const sound=syll[i]||D.readings[ch]?.[0]||'',tone=(sound.match(/[ˊˇˋ˙]/)||[])[0]||'';
  const letters=[...sound.replace(/[ˊˇˋ˙]/g,'')];
  if(!letters.length)return esc(ch);
  return '<span class="zhuyin-pair"><span class="zy-base">'+esc(ch)+'</span><span class="zy-reading" aria-hidden="true"><span class="zy-letters">'+
   letters.map(l=>'<span>'+esc(l)+'</span>').join('')+'</span>'+(tone?'<span class="zy-tone '+(tone==='˙'?'zy-neutral':'')+'">'+esc(tone)+'</span>':'')+'</span></span>';
 }).join('')}
 if(reading)return run(text,reading.split(' '));
 let out='',m;han.lastIndex=0;
 while((m=han.exec(text))){out+=esc(text.slice(pos,m.index));out+=run(m[0],D.readings[m[0]]||[]);pos=m.index+m[0].length}
 return out+esc(text.slice(pos));
}
const icons={
 paw:'<path d="M8 14c-3 2-4 5-1 6 2 1 3-1 5-1s3 2 5 1c3-1 2-4-1-6-3-3-5-3-8 0Z"/><ellipse cx="5" cy="9" rx="2" ry="3"/><ellipse cx="10" cy="5" rx="2" ry="3"/><ellipse cx="15" cy="5" rx="2" ry="3"/><ellipse cx="20" cy="9" rx="2" ry="3"/>',
 badge:'<path d="m12 2 3 3 4 1 1 4-2 4-6 4-6-4-2-4 1-4 4-1Z"/><path d="m8 16-2 6 6-3 6 3-2-6"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6"/>',
 bag:'<rect x="4" y="7" width="16" height="15" rx="4"/><path d="M8 7V5a4 4 0 0 1 8 0v2M8 14h8v5H8Z"/>',
 book:'<path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2Zm0 0v15"/>',
 map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3Zm6-3v15m8-12v15"/>',
 chart:'<path d="M3 21h19M6 17v-5m6 5V5m6 12V9"/>',
 settings:'<circle cx="12" cy="12" r="4"/><path d="m9 2 6 0 1 4 4 1 2 5-3 3 1 4-5 3-3-2-4 2-5-3 1-4-3-3 2-5 4-1Z"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>',
 hand:'<path d="M8 12V5a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v6c0 4-3 6-7 6h-2c-3 0-4-2-6-5l-2-3a2 2 0 0 1 3-2l2 2"/>'
};
function icon(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[n]||'')+'</svg>'}
function button(label,action,cls='primary',attrs=''){return '<button class="'+cls+'" data-action="'+action+'" '+attrs+'><span class="button-label">'+R(label)+'</span></button>'}
const S=window.CreatureSystems,SAVE='creature-adventure-v1',byId=id=>D.creatures[id-1],
 maxHp=u=>S.stat(u,D.creatures,'hp'),atk=u=>S.stat(u,D.creatures,'attack'),
 defense=u=>S.stat(u,D.creatures,'defense'),power=u=>S.power(u,D.creatures),need=l=>16+l*5;
function unit(id,level=1){let u={uid:window.crypto?.randomUUID?window.crypto.randomUUID():Date.now()+'-'+Math.random(),id,level,xp:0,hp:0,iv:S.rollIv()};u.hp=maxHp(u);return u}
function fresh(){return {version:1,map:0,unlocked:0,badges:[],owned:[],team:[],bag:{balls:15,potions:3,coins:30},stats:{total:0,correct:0,subjects:{國語:[0,0],數學:[0,0]},byGrade:{},kinds:{},wrong:[]},quests:[],settings:{grade:1,subject:'all',health:false,sound:false,voice:true},avatar:'boy',trainerWins:[],position:null}}
function valid(s){return s&&s.version===1&&Array.isArray(s.owned)&&Array.isArray(s.team)&&Array.isArray(s.badges)&&s.bag&&s.stats&&s.settings&&s.map>=0&&s.map<10&&s.unlocked>=0&&s.unlocked<10&&s.owned.every(u=>byId(u.id)&&u.level>=1&&u.level<=50&&typeof u.uid==='string')&&s.team.every(id=>s.owned.some(u=>u.uid===id))}
let state;try{state=JSON.parse(localStorage.getItem(SAVE))}catch(e){}if(!valid(state))state=fresh();
if(![1,2,3,4,5,6].includes(state.settings.grade))state.settings.grade=1;
state.settings.health=state.settings.health===true;
state.avatar=state.avatar==='girl'?'girl':'boy';state.trainerWins=Array.isArray(state.trainerWins)?state.trainerWins:[];
function availableSubjects(grade=state.settings.grade){
 return [...C.subjects[grade],...(state.settings.health?C.optionalSubjects[grade]:[])];
}
if(!availableSubjects().includes(state.settings.subject))state.settings.subject='all';
if(!state.stats.byGrade)state.stats.byGrade={1:JSON.parse(JSON.stringify(state.stats.subjects||{}))};
state.stats.subjects=state.stats.subjects||{};state.stats.kinds=state.stats.kinds||{};state.stats.wrong=state.stats.wrong||[];
let world=new World(state.map),mode='',battle=null,quiz=null,locked=false,keys=new Set(),touch=[0,0],lastInteract=null,saveTime=0,toastTimer,modalFocus=null,returnMode='',soundCtx=null,pendingImport=null,teamSlot=0,detailBack='team';
world.avatar=state.avatar;
if(state.position&&world.canStand(state.position.x,state.position.y)){world.player={...state.position}}
const worldCanvas=$('world'),ctx=worldCanvas.getContext('2d'),mini=$('mini'),mctx=mini.getContext('2d'),images=new Map();
const labels=window.BuildingLabels;
$('landmarks').innerHTML=Object.entries(labels).map(([kind,label])=>
 '<button class="landmark" data-action="goto-building" data-kind="'+kind+'" style="--landmark-color:'+label.color+'"><span class="landmark-icon" aria-hidden="true">'+label.icon+'</span><span>'+R(label.text,label.reading.join(' '))+'</span></button>').join('');
function resizeWorldCanvas(){
 const small=window.matchMedia('(max-width: 680px)').matches;
 worldCanvas.width=small?540:960;worldCanvas.height=small?360:540;
}
resizeWorldCanvas();window.addEventListener('resize',resizeWorldCanvas);

function imageFor(id){if(!images.has(id)){let im=new Image();im.src=byId(id).art.sprite;images.set(id,im)}return images.get(id)}
function save(){
 state.position={x:world.player.x,y:world.player.y};
 try{localStorage.setItem(SAVE,JSON.stringify(state));document.querySelector('.save-indicator i').style.background='#65d69b'}catch(e){document.querySelector('.save-indicator i').style.background='#df6251'}
}
function toast(s,reading){let el=$('toast');el.innerHTML=R(s,reading);el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2400)}
function beep(freq=480){if(!state.settings.sound)return;try{soundCtx=soundCtx||new (window.AudioContext||window.webkitAudioContext)();let o=soundCtx.createOscillator(),g=soundCtx.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.045,soundCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,soundCtx.currentTime+.12);o.connect(g);g.connect(soundCtx.destination);o.start();o.stop(soundCtx.currentTime+.13)}catch(e){}}
function active(){return state.owned.find(u=>u.uid===state.team[0])}
function team(){return state.team.map(id=>state.owned.find(u=>u.uid===id)).filter(Boolean)}
function sprite(id,cls=''){return '<img class="'+cls+'" src="'+byId(id).art.sprite+'" alt="">'}
function bar(v,max,cls=''){return '<div class="bar '+cls+'"><i style="width:'+Math.max(0,Math.min(100,100*v/Math.max(1,max)))+'%"></i></div>'}
function name(id){let r=byId(id);return R(r.name,r.name_zhuyin)}
function level(l){return '<span class="level">Lv. '+l+'</span>'}
function updateHUD(){
 let map=D.maps[state.map].name;$('map-title').innerHTML=R(map);$('chapter').innerHTML=R('冒險章節')+' '+String(state.map+1).padStart(2,'0')+' / 10';
 $('stage-location').innerHTML=R(map);let u=active();
 $('partner').innerHTML=u?'<div class="partner-art">'+sprite(u.id)+'</div><div class="partner-info"><span class="partner-name">'+name(u.id)+'</span>'+level(u.level)+'</div><div class="bar-label"><span>HP</span><span>'+u.hp+' / '+maxHp(u)+'</span></div>'+bar(u.hp,maxHp(u))+'<div class="bar-label"><span>EXP</span><span>'+u.xp+' / '+need(u.level)+'</span></div>'+bar(u.xp,need(u.level),'xp'):'<div class="empty-slot">＋</div>';
 let n=state.badges.length;$('progress').innerHTML='<div class="progress-line"><span>'+R('道館徽章')+'</span><strong>'+n+' / 10</strong></div><div class="badges">'+Array.from({length:10},(_,i)=>'<span class="badge-dot '+(state.badges.includes(i)?'earned':'')+'">★</span>').join('')+'</div>';
 world.mini(mctx,mini);$('sound-button').innerHTML=icon(state.settings.sound?'sound':'mute');
 let near=world.nearby();lastInteract=near?.kind||null;
 $('interact').innerHTML=icon('hand')+R(near?'互動':'靠近後互動');$('interact').disabled=!near;
}
function show(title,body,m,opts={}){
 if(!mode)modalFocus=document.activeElement;mode=m;keys.clear();touch=[0,0];world.path=[];world.moving=false;
 $('dialog-title').innerHTML=R(title);$('dialog-body').innerHTML=body;$('overlay').hidden=false;$('close-dialog').hidden=!!opts.noClose;
 $('dialog').focus();if(opts.noClose)$('close-dialog').hidden=true;
}
function close(){if(locked)return;if(mode==='creature-detail'){detailBack==='dex'?dexPanel():teamPanel();return}if(mode==='import-confirm'){pendingImport=null;parentPanel();return}if(['type-chart','switch-fighter'].includes(mode)&&battle){renderBattle();return}if(mode==='starter'&&!state.owned.length)return;
 if(mode==='quiz'&&battle){quiz=null;renderBattle();return}
 if(mode==='quiz'&&returnMode==='parent'){quiz=null;parentPanel();return}
 battle=null;quiz=null;mode='';$('overlay').hidden=true;$('dialog-body').innerHTML='';if(modalFocus?.focus)modalFocus.focus();updateHUD();save();
}
function actions(...buttons){return '<div class="dialog-actions">'+buttons.join('')+'</div>'}
function avatarChoices(){
 return '<div class="avatar-choices">'+[['boy','男生','explorer.png'],['girl','女生','explorer-girl.png']].map(([v,label,file])=>
  '<button class="avatar-card '+(state.avatar===v?'selected':'')+'" data-action="avatar" data-value="'+v+'" aria-pressed="'+(state.avatar===v)+'"><img src="game/characters/'+file+'" alt=""><strong>'+R(label)+'</strong></button>').join('')+'</div>';
}
function avatarPanel(){
 show('主角外觀',avatarChoices()+actions(button('完成','close')),'avatar');
}
function starter(){
 show('選擇第一隻寶貝','<p>'+R('先選主角外觀，再選一位夥伴。')+'</p>'+avatarChoices()+'<div class="grid-cards">'+[1,2,3].map(id=>'<div class="tile-card">'+sprite(id)+'<strong>'+name(id)+'</strong>'+button('選擇','starter','primary small','data-id="'+id+'"')+'</div>').join('')+'</div>','starter',{noClose:true});
}
function gainXP(u,xp){
 if(!u)return;u.xp+=xp;
 while(u.level<50&&u.xp>=need(u.level)){
  u.xp-=need(u.level);let old=maxHp(u);u.level++;u.hp=Math.min(maxHp(u),u.hp+maxHp(u)-old);
  let ev=byId(u.id).evolution;if(ev&&u.level>=ev.level){u.id=ev.next_id;u.hp=maxHp(u);toast('寶貝進化了')}
  else toast('寶貝升級了');
 }
 if(u.level===50)u.xp=0;
}
function chooseEnemy(gym=false,element=null){
 const map=D.maps[state.map].name,local=D.creatures.filter(c=>c.map===map);
 if(gym)return local[20]||local[0];
 const candidates=element?D.creatures.filter(c=>c.element===element):local;
 const preferred=candidates.filter(c=>c.map===map),pool=preferred.length&&Math.random()<.65?preferred:candidates;
 const weights={N:12,R:6,SR:3,SSR:1,UR:.35},total=pool.reduce((n,c)=>n+(weights[c.rarity]||1),0);
 let roll=Math.random()*total;for(let c of pool){roll-=weights[c.rarity]||1;if(roll<0)return c}
 return pool[0]||local[0]||byId(1);
}
function rival(id,level){
 const hp=S.stat({id,level},D.creatures,'hp');return {id,level,max:hp,hp};
}
function gymRoster(){
 const boss=chooseEnemy(true),levels=S.gymLevels(state.map,active().level);
 const local=D.creatures.filter(c=>c.map===D.maps[state.map].name&&c.id!==boss.id);
 const rest=[];
 for(const c of local){if(!rest.some(x=>x.element===c.element)){rest.push(c);if(rest.length>=levels.length-1)break}}
 for(const c of local){if(rest.length>=levels.length-1)break;if(!rest.includes(c))rest.push(c)}
 return [...rest.slice(0,levels.length-1).map(c=>c.id),boss.id].map((id,i)=>rival(id,levels[i]));
}
function beginEncounter(gym=false,element=null){
 if(!active())return;
 if(gym){
  battle={gym:true,roster:gymRoster(),slot:0,switched:false,attempts:0};
  setTrainerSlot(battle,0);renderBattle();return;
 }
 let enemy=chooseEnemy(false,element),l=Math.max(1,Math.min(48,active().level+Math.floor(Math.random()*3)-1));
 battle={gym:false,enemy:enemy.id,level:l,max:S.stat({id:enemy.id,level:l},D.creatures,'hp'),hp:0,attempts:0};
 battle.hp=battle.max;
 show('遇見野生寶貝','<div class="tile-card">'+sprite(enemy.id)+'<strong>'+name(enemy.id)+'</strong>'+level(l)+'<div>'+R(enemy.element+'屬性')+'</div></div>'+actions(button('對戰','fight'),button('捕捉','capture','secondary'),button('離開','close','secondary')),'encounter');
}
function trainerKey(t){return state.map+'-'+t.id}
function trainerPanel(t){
 if(!t)return;
 show('訓練家挑戰','<div class="tile-card"><img class="trainer-portrait" src="game/characters/'+(t.avatar==='girl'?'explorer-girl':'explorer')+'.png" alt=""><strong>'+R(t.name,t.reading)+'</strong><div>'+R(t.element+'屬性')+'</div></div>'+
 '<p>'+R('訓練家會使用兩隻寶貝，也可能更換上場的夥伴。')+'</p>'+actions(button('開始對戰','trainer-battle','primary','data-id="'+t.id+'"'),button('稍後再來','close','secondary')),'trainer-confirm');
}
function setTrainerSlot(b,i){
 const r=b.roster[i];b.slot=i;b.enemy=r.id;b.level=r.level;b.max=r.max;b.hp=r.hp;
}
function beginTrainer(id){
 const t=world.trainers.find(x=>x.id===id),u=active();if(!t||!u)return;
 const pool=D.creatures.filter(c=>c.element===t.element),other=D.creatures.filter(c=>c.element!==t.element);
 const ids=[pool[(state.map*7+id*11)%pool.length].id,other[(state.map*13+id*17)%other.length].id];
 const roster=ids.map((id,i)=>{let l=Math.max(1,Math.min(50,u.level+(i?0:1)));let hp=byId(id).stats.base_hp+(l-1)*3;return {id,level:l,max:hp,hp}});
 battle={gym:false,trainer:t,roster,slot:0,switched:false,attempts:0};setTrainerSlot(battle,0);renderBattle();
}
function trainerNext(b){
 if(!b.roster)return false;
 b.roster[b.slot].hp=b.hp;
 const next=b.roster.findIndex(r=>r.hp>0);
 if(next<0)return false;
 setTrainerSlot(b,next);b.lastEffect='對手派出下一隻寶貝';renderBattle();return true;
}
function trainerSwitch(b,u){
 if(!b.roster||b.switched)return false;
 let def=byId(u.id).element,att=byId(b.enemy).element;
 if(window.ElementRules.multiplier(att,def)>=1)return false;
 let next=b.roster.findIndex((r,i)=>i!==b.slot&&r.hp>0&&window.ElementRules.multiplier(byId(r.id).element,def)>1);
 if(next<0)return false;
 b.roster[b.slot].hp=b.hp;b.switched=true;setTrainerSlot(b,next);b.lastEffect='對手更換寶貝';renderBattle();return true;
}

function fighter(id,hp,maximum,enemy,l){return '<div class="fighter '+(enemy?'enemy':'ally')+'"><div class="battle-sprite" data-atlas="'+byId(id).art.atlas+'">'+sprite(id)+'</div><div class="fighter-name">'+name(id)+'</div>'+level(l)+bar(hp,maximum)+'<div class="muted">'+hp+' / '+maximum+'</div></div>'}
const atlases=new Map();
function animateFighters(){
 document.querySelectorAll('.battle-sprite').forEach(el=>{
  let url=el.dataset.atlas,im=atlases.get(url);
  if(!im){im=new Image();atlases.set(url,im);im.src=url}
  const ready=()=>{el.style.backgroundImage='url("'+url+'")';el.classList.add('ready')};
  if(im.complete&&im.naturalWidth)ready();else im.addEventListener('load',ready,{once:true});
 });
}
function renderBattle(effect=''){
 if(!battle)return;let u=active();if(!u)return close();
 let b=battle,att=byId(u.id).element,def=byId(b.enemy).element,m=window.ElementRules.multiplier(att,def);
 let relation=m>1?'屬性有利':m<1?'屬性不利':'屬性一般';
 let title=b.trainer?'訓練家對戰':b.gym?'道館挑戰':'寶貝對戰';
 show(title,(b.gym?'<p class="trainer-status">'+R('剩餘寶貝')+' '+b.roster.filter(r=>r.hp>0&&r!==b.roster[b.slot]).length+' + 1</p>':'')+(b.trainer?'<p class="trainer-status">'+R(b.trainer.name,b.trainer.reading)+' · '+R('剩餘寶貝')+' '+b.roster.filter(r=>r.hp>0&&r!==b.roster[b.slot]).length+' + 1</p>':'')+
 '<div class="battle-scene">'+fighter(u.id,u.hp,maxHp(u),false,u.level)+fighter(b.enemy,b.hp,b.max,true,b.level)+'</div>'+
 '<div class="element-match"><span>'+R(att+'屬性')+'</span><b>× '+m+'</b><span>'+R(def+'屬性')+'</span></div>'+
 '<p class="muted">'+R(relation)+(b.lastEffect?' · '+R(b.lastEffect):'')+'</p>'+
 actions('<button class="primary" data-action="attack"><span class="button-label">'+R(byId(u.id).skill,byId(u.id).skill_zhuyin)+'</span></button>',...(!b.gym&&!b.trainer?[button('捕捉','capture','secondary')]:[]),...(team().length>1?[button('更換夥伴','switch-panel','secondary')]:[]),button('屬性表','type-chart','secondary'),button('撤退','flee','secondary')),'battle');
 animateFighters();
 if(effect){
  const scene=$('dialog-body').querySelector('.battle-scene'),forward=effect==='attack',
   target=scene.querySelector(forward?'.enemy':'.ally'),source=scene.querySelector(forward?'.ally':'.enemy'),
   attacker=byId(forward?u.id:b.enemy),fx=attacker.animation;
  source.classList.add('lunge');target.classList.add('shake');
  const projectile=document.createElement('span');projectile.className='attack-fx '+(forward?'forward':'reverse');
  projectile.setAttribute('aria-hidden','true');projectile.style.setProperty('--fx-color',fx.color);
  const symbols={leaves:'❧',water:'◉',crystal:'◆',candy:'✿',ice:'❄',fire:'✦',rainbow:'✧',sand:'✦',moon:'☾',stars:'★'};
  for(let i=0;i<5;i++){
   const particle=document.createElement('i');particle.textContent=symbols[fx.type]||'✦';
   particle.style.setProperty('--i',i);projectile.append(particle);
  }
  const impact=document.createElement('span');impact.className='attack-impact '+(forward?'right':'left');
  impact.setAttribute('aria-hidden','true');impact.style.setProperty('--fx-color',fx.color);
  scene.append(projectile,impact);
 }
}
function pickQuestion(){
 let {grade,subject}=state.settings,allowed=availableSubjects(grade),pool=QUESTIONS.filter(q=>q.grade===grade&&allowed.includes(q.subject)&&(subject==='all'||q.subject===subject));
 let recent=pickQuestion.recent||[];let fresh=pool.filter(q=>!recent.includes(q.id));if(!fresh.length)fresh=pool;
 let q=fresh[Math.floor(Math.random()*fresh.length)];pickQuestion.recent=[q.id,...recent].slice(0,35);return q;
}
function clock(h,m){
 let marks=Array.from({length:12},(_,i)=>{let a=(i*30-90)*Math.PI/180;return '<text x="'+(60+42*Math.cos(a))+'" y="'+(64+42*Math.sin(a))+'" text-anchor="middle" font-size="10" fill="#324961">'+(i||12)+'</text>'}).join('');
 let a=((h%12)*30+m*.5-90)*Math.PI/180,b=(m*6-90)*Math.PI/180;
 return '<svg class="clock" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#648bab" stroke-width="4"/>'+marks+
 '<line x1="60" y1="60" x2="'+(60+24*Math.cos(a))+'" y2="'+(60+24*Math.sin(a))+'" stroke="#355d85" stroke-width="5" stroke-linecap="round"/><line x1="60" y1="60" x2="'+(60+34*Math.cos(b))+'" y2="'+(60+34*Math.sin(b))+'" stroke="#d67351" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#355d85"/></svg>';
}
const shapeSymbol={'圓形':'●','三角形':'▲','正方形':'■','長方形':'▬'};
function visual(q){let v=q.visual;if(q.icon)return '<div class="quiz-icon">'+esc(q.icon)+'</div>';if(!v)return '';
 if(v.type==='clock')return clock(v.hour,v.minute);
 if(v.type==='count')return '<div class="quiz-visual">'+Array(v.count).fill(esc(v.icon)).join('')+'</div>';
 if(v.type==='coins')return '<div class="quiz-visual">'+v.coins.map(x=>'<span class="coin">'+x+'</span>').join('')+'</div>';
 if(v.type==='shape'){let w=v.shape==='長方形'?78:48;return '<div class="quiz-visual"><svg viewBox="0 0 100 80" style="width:100px;height:80px;transform:rotate('+v.rotation+'deg)">'+(v.shape==='圓形'?'<circle cx="50" cy="40" r="25" fill="#659bd4"/>':v.shape==='三角形'?'<path d="M50 10 82 66H18Z" fill="#659bd4"/>':'<rect x="'+(50-w/2)+'" y="17" width="'+w+'" height="46" rx="1" fill="#659bd4"/>')+'</svg></div>'}
 if(v.type==='pattern')return '<div class="quiz-visual">'+v.sequence.map(x=>'<span class="shape">'+shapeSymbol[x]+'</span>').join('')+' <span class="shape">?</span></div>';
 return '';
}
function speak(s,lang='zh-TW'){if(!state.settings.voice)return false;if('speechSynthesis' in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(s);u.lang=lang;u.rate=.8;u.onerror=()=>toast('語音無法使用，請跳過這題。');speechSynthesis.speak(u);return true}return false}
function startQuiz(purpose,q){
 quiz={q:q||pickQuestion(),purpose,tries:0,recorded:false};returnMode=purpose==='practice'?'parent':'';renderQuiz();
}
function renderQuiz(feedback=''){
 let q=quiz.q,cloze=q.kind==='cloze',fmt=s=>cloze?esc(s):R(s);
 let audio=q.kind==='listen',available=state.settings.voice&&'speechSynthesis' in window;
 let content='<div class="quiz-panel" data-question-id="'+q.id+'"><div class="muted">'+R('第'+q.grade+'年級 · '+q.subject)+'</div><div class="quiz-prompt">'+R(q.prompt)+'</div>'+visual(q);
 if(audio)content+=available?button('播放語音','speak','secondary small'):'<p>'+R('語音無法使用，請跳過這題。')+'</p>';
 else if(available)content+=button('朗讀題目','speak','secondary small');
 content+='<div class="answers" style="margin-top:10px">'+q.options.map((o,i)=>'<button class="answer" data-action="answer" data-index="'+i+'">'+fmt(o)+'</button>').join('')+'</div><div class="feedback" id="feedback" aria-live="polite">'+(feedback?fmt(feedback):'')+'</div></div>';
 content+=actions(button('結束練習','cancel-quiz','secondary'));
 if(audio)content+=actions(button('跳過','skip','secondary'));
 show('解題挑戰',content,'quiz');
}
function record(q,correct){
 state.stats.total++;if(correct)state.stats.correct++;
 let gradeStats=state.stats.byGrade[q.grade]||(state.stats.byGrade[q.grade]={});
 let gs=gradeStats[q.subject]||(gradeStats[q.subject]=[0,0]);gs[0]++;if(correct)gs[1]++;
 let sub=state.stats.subjects[q.subject]||(state.stats.subjects[q.subject]=[0,0]);sub[0]++;if(correct)sub[1]++;
 let k=state.stats.kinds[q.kind]||(state.stats.kinds[q.kind]=[0,0]);k[0]++;if(correct)k[1]++;
 if(!correct&&!state.stats.wrong.includes(q.id))state.stats.wrong.push(q.id);
}
function answer(i){
 if(!quiz||locked)return;let q=quiz.q;if(i<0||i>=q.options.length)return;
 let correct=i===q.answer;if(!quiz.recorded){record(q,correct);quiz.recorded=true}
 if(!correct){quiz.tries++;let btn=$('dialog-body').querySelector('[data-action="answer"][data-index="'+i+'"]');if(btn){btn.classList.add('wrong');btn.disabled=true}
  $('feedback').innerHTML=q.kind==='cloze'?esc(q.hint):R(q.hint);beep(220);save();return}
 if(quiz.tries===0)state.stats.wrong=state.stats.wrong.filter(id=>id!==q.id);let purpose=quiz.purpose;quiz=null;locked=true;beep(690);
 if(purpose==='practice'){locked=false;save();parentPanel();toast('答對了');return}
 if(purpose==='capture'){
  let b=battle,u=active();if(!b){locked=false;close();return}state.bag.balls=Math.max(0,state.bag.balls-1);b.attempts++;
  let chance=Math.min(.98,byId(b.enemy).capture_base_probability+.1+(1-b.hp/b.max)*.25+(b.attempts-1)*.25);
  if(Math.random()<chance||b.attempts>=3){
   const caught=unit(b.enemy,Math.max(1,b.level-1)),result=S.resolveCapture(state,caught,D.creatures);
   gainXP(active(),8);battle=null;locked=false;save();updateHUD();
   show('捕捉成功','<div class="tile-card">'+sprite(result.best.id)+'<strong>'+name(result.best.id)+'</strong>'+
    level(result.best.level)+'<div>'+R('綜合實力')+' '+power(result.best)+'</div></div>'+
    (result.sold.length?'<p>'+R('較低分寶貝已自動出售')+' · '+R('出售分數')+' '+result.sold.map(x=>x.score).join('、')+' · +'+result.coins+' '+R('金幣')+'</p>':'')+
    actions(button('繼續冒險','close')),'result');return;
  }
  locked=false;save();renderBattle();toast('捕捉失敗，再試一次');return;
 }
 if(!battle){locked=false;close();return}
 let b=battle,u=active(),enemy=byId(b.enemy),mult=window.ElementRules.multiplier(byId(u.id).element,enemy.element);
 let base=Math.max(5,atk(u)+2-Math.floor(S.stat({id:enemy.id,level:b.level},D.creatures,'defense')/6));
 b.hp=Math.max(0,b.hp-Math.max(1,Math.round(base*mult)));
 b.lastEffect=mult>1?'屬性有利':mult<1?'屬性不利':'屬性一般';renderBattle('attack');
 setTimeout(()=>{
  if(battle!==b){locked=false;return}
  if(b.hp<=0){locked=false;if(!trainerNext(b))winBattle();return}
  enemyTurn(b,u);
 },340)
}
function enemyTurn(b,u){
 if(battle!==b){locked=false;return}
 if(trainerSwitch(b,u)){locked=false;save();return}
 let counter=window.ElementRules.multiplier(byId(b.enemy).element,byId(u.id).element);
 const strength=b.gym?(b.level*.55+3)*(1+state.map*.025):b.level*.45+2;
 u.hp=Math.max(0,u.hp-Math.max(1,Math.round(strength*counter-Math.floor(defense(u)/15))));
 b.lastEffect=counter>1?'對手屬性有利':counter<1?'對手屬性不利':'對手屬性一般';renderBattle('enemy');
 setTimeout(()=>{locked=false;if(u.hp<=0){u.hp=maxHp(u);battle=null;save();updateHUD();show('回到休息站','<p>'+R('夥伴已恢復體力，休息後再挑戰吧。')+'</p>'+actions(button('繼續冒險','close')),'result')}else{save();updateHUD()}},320);
}
function switchPanel(){
 if(!battle)return;
 show('更換夥伴','<p>'+R('更換會讓對手行動一次。')+'</p><div class="grid-cards">'+team().map((u,i)=>
 '<div class="tile-card">'+sprite(u.id)+'<strong>'+name(u.id)+'</strong><div>'+R(byId(u.id).element+'屬性')+'</div><div>HP '+u.hp+'/'+maxHp(u)+'</div>'+
 (i&&u.hp>0?button('上場','switch-fighter','primary small','data-uid="'+esc(u.uid)+'"'):'')+'</div>').join('')+'</div>'+
 actions(button('返回','back-battle','secondary')),'switch-fighter');
}
function typeChart(){
 const rules=window.ElementRules,
  attack=R('攻擊屬性','ㄍㄨㄥ ㄐㄧˊ ㄕㄨˇ ㄒㄧㄥˋ'),
  good=R('攻擊有利','ㄍㄨㄥ ㄐㄧˊ ㄧㄡˇ ㄌㄧˋ'),
  bad=R('攻擊不利','ㄍㄨㄥ ㄐㄧˊ ㄅㄨˋ ㄌㄧˋ');
 const rows=rules.elements.map(element=>{
  const targets=mult=>rules.elements.filter(other=>rules.multiplier(element,other)===mult);
  const list=mult=>R(targets(mult).join('、'))||'—';
  return '<tr><th scope="row">'+R(element)+'</th>'+
   '<td class="chart-good"><span class="chart-mobile-label">'+good+'</span>'+list(1.5)+'</td>'+
   '<td class="chart-bad"><span class="chart-mobile-label">'+bad+'</span>'+list(.75)+'</td></tr>';
 }).join('');
 show('屬性相剋表','<p>'+R('攻擊有利為一點五倍，不利為零點七五倍，相同屬性為零點八五倍，其餘為一倍。')+'</p>'+
  '<div class="element-chart-wrap"><table class="element-chart"><thead><tr><th scope="col">'+attack+'</th>'+
  '<th scope="col" class="chart-good">'+good+' × 1.5</th><th scope="col" class="chart-bad">'+bad+' × 0.75</th></tr></thead>'+
  '<tbody>'+rows+'</tbody></table></div>'+
  actions(button('返回','close','secondary')),'type-chart');
}

function winBattle(){
 let b=battle,u=active(),id=b.enemy;gainXP(u,b.gym?35+state.map*7:12+Math.floor(b.level/2));state.bag.coins+=b.gym?30:8;state.bag.balls+=1;
 let earned=false;
 if(b.trainer){let key=trainerKey(b.trainer),first=!state.trainerWins.includes(key);
  if(first){state.trainerWins.push(key);state.bag.coins+=15}else state.bag.coins+=4;
 }
 if(b.gym&&!state.badges.includes(state.map)){state.badges.push(state.map);state.unlocked=Math.min(9,Math.max(state.unlocked,state.map+1));earned=true}
 battle=null;save();updateHUD();show(earned?'獲得道館徽章':b.trainer?'訓練家對戰勝利':'對戰勝利','<div class="tile-card">'+sprite(id)+'<strong>'+name(id)+'</strong></div><p>'+R('夥伴獲得經驗值與獎勵。')+'</p>'+actions(button('繼續冒險','close')),'result');
}
function interact(){
 if(mode||!world.nearby())return;let o=world.nearby();
 switch(o.kind){
 case 'trainer':trainerPanel(world.trainers.find(t=>t.id===o.id));break;
 case 'npc':show('冒險夥伴','<p>'+R('到草叢尋找寶貝，挑戰道館就能開啟下一張地圖。')+'</p>'+actions(button(state.quests.includes(state.map)?'知道了':'接受任務','quest','primary'),button('關閉','close','secondary')),'npc');break;
 case 'home':show('村莊小屋','<p>'+R('歡迎來到冒險村莊。')+'</p>'+actions(button('知道了','close')),'home');break;
 case 'heal':show('休息站','<p>'+R('讓所有夥伴恢復體力。')+'</p>'+actions(button('恢復體力','heal'),button('離開','close','secondary')),'heal');break;
 case 'shop':shop();break;
 case 'gym':show('道館挑戰','<p>'+R('答對題目來挑戰館主，獲得徽章。')+'</p>'+actions(button('開始挑戰','gym'),button('稍後再來','close','secondary')),'gym-confirm');break;
 case 'portal':mapsPanel();break;
 }
}
function shop(){show('冒險商店','<p>'+R('金幣')+' '+state.bag.coins+'</p><div class="list-row"><span>'+R('捕捉球')+' × 1</span>'+button('購買','buy-ball','secondary small')+'</div><p class="muted">5 '+R('金幣')+'</p><div class="list-row"><span>'+R('回復藥')+' × 1</span>'+button('購買','buy-potion','secondary small')+'</div><p class="muted">8 '+R('金幣')+'</p>'+actions(button('關閉','close','secondary')),'shop')}
function teamPanel(){
 teamSlot=Math.min(teamSlot,state.team.length);
 const slots=Array.from({length:3},(_,i)=>{
  const u=state.owned.find(x=>x.uid===state.team[i]);
  return '<div class="team-slot '+(teamSlot===i?'selected':'')+'">'+
   (u?sprite(u.id)+'<strong>'+name(u.id)+'</strong><div>'+R('綜合實力')+' '+power(u)+'</div>':'<div class="empty-slot">＋</div>'+R('空位'))+
   button('選擇位置','choose-slot','secondary small','data-index="'+i+'" '+(i>state.team.length?'disabled':''))+
   (u&&i>0?button('移出隊伍','remove','secondary small','data-uid="'+esc(u.uid)+'"'):'')+'</div>';
 }).join('');
 const owned=state.owned.map(u=>'<div class="tile-card">'+sprite(u.id)+'<strong>'+name(u.id)+'</strong>'+level(u.level)+
  '<div>'+R('綜合實力')+' '+power(u)+'</div><div class="muted">HP '+u.hp+'/'+maxHp(u)+'</div>'+
  button('查看詳情','creature-detail','secondary small','data-id="'+u.id+'" data-uid="'+esc(u.uid)+'"')+
  button('替換此位','replace-slot','primary small','data-uid="'+esc(u.uid)+'" '+(state.team[teamSlot]===u.uid?'disabled':''))+'</div>').join('');
 show('隊伍','<p>'+R('先選上方位置，再從下方選擇夥伴替換。')+'</p><div class="team-slots">'+slots+'</div>'+
  '<h3>'+R('所有寶貝')+'</h3><div class="grid-cards">'+owned+'</div>','team');
}
function replaceSlot(uid){
 if(!state.owned.some(u=>u.uid===uid)||teamSlot>state.team.length||teamSlot>2)return;
 const from=state.team.indexOf(uid),old=state.team[teamSlot];
 if(from===teamSlot)return;
 if(from>=0&&teamSlot===state.team.length){state.team.splice(from,1);state.team.push(uid)}
 else if(from>=0){state.team[from]=old;state.team[teamSlot]=uid}
 else if(teamSlot===state.team.length)state.team.push(uid);
 else state.team[teamSlot]=uid;
 save();updateHUD();teamPanel();
}
function creatureDetail(id,uid){
 const c=byId(id);if(!c)return;
 const u=state.owned.find(x=>x.uid===uid&&x.id===id)||state.owned.find(x=>x.id===id);
 let first=c,seen=new Set();
 while(!seen.has(first.id)){
  seen.add(first.id);const prev=D.creatures.find(x=>x.evolution?.next_id===first.id);
  if(!prev)break;first=prev;
 }
 const chain=[];seen=new Set();let next=first;
 while(next&&!seen.has(next.id)){
  seen.add(next.id);chain.push('<div class="evolution-step">'+sprite(next.id)+'<strong>'+name(next.id)+'</strong>'+
   (next.id===id?'<div>'+R('目前階段')+'</div>':'')+'</div>');
  if(!next.evolution)break;
  chain.push('<div class="evolution-arrow">→<br>'+R('進化等級')+' '+next.evolution.level+'</div>');
  next=byId(next.evolution.next_id);
 }
 const stats=u?'<p>'+R('綜合實力')+' '+power(u)+' · '+R('攻擊')+' '+atk(u)+' · '+R('防禦')+' '+defense(u)+'</p>':'';
 show('寶貝詳情','<div class="tile-card detail-art">'+sprite(id)+'<strong>'+name(id)+'</strong>'+
  '<div>'+R(c.element+'屬性')+' · '+R(c.rarity_label)+'</div>'+(u?level(u.level):'')+'</div>'+stats+
  '<p>'+R('專屬技能')+' '+R(c.skill,c.skill_zhuyin)+'</p><h3>'+R('進化資料')+'</h3>'+
  '<div class="evolution-chain">'+chain.join('')+'</div>'+actions(button('返回','close','secondary')),'creature-detail');
}
function bagPanel(){show('背包','<div class="list-row"><strong>'+R('捕捉球')+'</strong> × '+state.bag.balls+'</div><div class="list-row"><strong>'+R('回復藥')+'</strong> × '+state.bag.potions+'</div><div class="list-row"><strong>'+R('金幣')+'</strong> '+state.bag.coins+'</div>'+actions(button('使用回復藥','potion'),button('關閉','close','secondary')),'bag')}
function dexPanel(){
 let seen=new Set(state.owned.map(u=>u.id));
 show('寶貝圖鑑','<p>'+R('已收集')+' '+seen.size+' / 500</p><div class="grid-cards">'+D.creatures.map(c=>
  '<div class="tile-card '+(seen.has(c.id)?'':'locked')+'">'+(seen.has(c.id)?sprite(c.id):'<div class="quiz-icon">?</div>')+
  '<strong>#'+String(c.id).padStart(3,'0')+'</strong>'+(seen.has(c.id)?name(c.id):R('尚未捕捉'))+
  (seen.has(c.id)?button('查看詳情','creature-detail','secondary small','data-id="'+c.id+'"'):'')+'</div>').join('')+'</div>','dex');
}
function mapsPanel(){
 show('冒險地圖','<div class="grid-cards">'+D.maps.map((m,i)=>'<div class="tile-card '+(i>state.unlocked?'locked':'')+'"><div class="quiz-icon">'+(state.badges.includes(i)?'★':i<=state.unlocked?'◇':'🔒')+'</div><strong>'+R(m.name)+'</strong>'+(i<=state.unlocked?button(i===state.map?'目前位置':'前往','travel','secondary small','data-index="'+i+'" '+(i===state.map?'disabled':'')):'')+'</div>').join('')+'</div>'+
 actions(button('屬性相剋表','type-chart','secondary'))+'<h3>'+R('環境探索')+'</h3>'+
 world.zones.map((z,i)=>'<div class="list-row"><span>'+R(z.label[0],z.label[1])+' · '+R(z.element+'屬性')+'</span>'+button('前往','goto-zone','secondary small','data-index="'+i+'"')+'</div>').join('')+
 '<h3>'+R('本地訓練家')+'</h3>'+world.trainers.map(t=>'<div class="list-row"><span>'+R(t.name,t.reading)+' · '+R(t.element+'屬性')+'</span>'+button('前往','goto-trainer','secondary small','data-id="'+t.id+'"')+'</div>').join(''),'maps');
}
const kindLabels={listen:'聽音選詞',picture:'看圖選詞',cloze:'克漏字',category:'詞語分類',order:'句子排序',reading:'短文閱讀',count:'數數',compare:'數字比較',add:'加法',subtract:'減法',word:'生活應用',clock:'時鐘',time:'時間',money:'錢幣',shape:'圖形',pattern:'規律'};
function parentPanel(){
 const s=state.stats,{grade,subject}=state.settings,percent=(a,b)=>a?Math.round(b/a*100)+'%':'—';
 const subjects=availableSubjects(grade),scope=QUESTIONS.filter(q=>q.grade===grade&&subjects.includes(q.subject)&&(subject==='all'||q.subject===subject));
 const choice=(action,value,label,selected)=>'<button class="secondary small '+(selected?'selected':'')+'" data-action="'+action+'" data-value="'+esc(value)+'" aria-pressed="'+selected+'"><span class="button-label">'+R(label)+'</span></button>';
 const rows=subjects.map(name=>{const v=s.byGrade?.[grade]?.[name]||[0,0];return '<div class="list-row"><span>'+R(name)+'</span><strong>'+v[0]+' · '+percent(...v)+'</strong></div>'}).join('');
 show('家長專區','<div class="stat-grid"><div class="stat-box">'+R('答題數')+'<b>'+s.total+'</b></div><div class="stat-box">'+R('正確率')+'<b>'+percent(s.total,s.correct)+'</b></div></div>'+
 '<div class="setting"><span>'+R('選擇年級')+'</span><div class="subject-choices">'+[1,2,3,4,5,6].map(g=>choice('grade',g,'第'+g+'年級',grade===g)).join('')+'</div></div>'+
 '<div class="setting"><span>'+R('選擇科目')+'</span><div class="subject-choices">'+[['all','考科混合'],...subjects.map(n=>[n,n])].map(([v,n])=>choice('subject',v,n,subject===v)).join('')+'</div></div>'+
 (C.optionalSubjects[grade].length?'<div class="setting"><label><input type="checkbox" id="health" '+(state.settings.health?'checked':'')+'> '+R('包含健康考科')+'</label><p class="muted">'+R('依學校評量範圍選擇')+'</p></div>':'')+
 '<p class="muted">'+R('可用題數')+' '+scope.length+'</p>'+
 '<details class="grade-report"><summary>'+R('本年級學習報表')+'</summary>'+rows+'</details>'+
 '<div class="setting"><label><input type="checkbox" id="voice" '+(state.settings.voice?'checked':'')+'> '+R('語音朗讀')+'</label></div>'+
 actions(button('開始練習','practice'),button('錯題複習','wrong-review','secondary'),button('匯出存檔','export','secondary'),button('匯入存檔','import','secondary'),button('重設進度','reset-confirm','danger'))+
 '<input id="save-file" type="file" accept=".json,application/json" hidden><div id="import-status" class="feedback" role="status" aria-live="polite"></div>','parent');
 const fileInput=$('save-file');
 fileInput.onchange=()=>{const file=fileInput.files[0];fileInput.value='';if(file)prepareImport(file,fileInput)};
 $('voice').onchange=e=>{state.settings.voice=e.target.checked;save()};
 if($('health'))$('health').onchange=e=>{state.settings.health=e.target.checked;if(!availableSubjects().includes(state.settings.subject))state.settings.subject='all';save();parentPanel()};
}
async function prepareImport(file,input){
 const status=$('import-status');
 const report=message=>{if(input.isConnected&&mode==='parent')status.innerHTML=R(message)};
 if(file.size>5*1024*1024){report('存檔檔案過大。');return}
 let parsed;
 try{
  const text=await file.text();
  parsed=window.SaveData.decodeSave(text,{fresh,creatures:D.creatures,
   subjects:new Set(Object.values(C.subjects).flat().concat(Object.values(C.optionalSubjects).flat())),
   kinds:new Set(QUESTIONS.map(q=>q.kind)),questionIds:new Set(questionById.keys())});
 }catch(e){report(e.message==='version'?'存檔版本不支援。':'存檔格式錯誤，無法匯入。');return}
 if(!input.isConnected||mode!=='parent')return;
 pendingImport=parsed;
 show('確認匯入','<p>'+R('匯入會覆蓋目前進度。')+'</p><p>'+R(D.maps[parsed.map].name)+' · '+R('寶貝')+' '+parsed.owned.length+'</p>'+
  actions(button('確認匯入','import-confirm','danger'),button('取消','import-cancel','secondary')),'import-confirm');
}
function applyImport(){
 if(!pendingImport)return;
 try{localStorage.setItem(SAVE,JSON.stringify(pendingImport))}catch(e){
  show('確認匯入','<p>'+R('無法儲存到此裝置。')+'</p>'+actions(button('取消','import-cancel','secondary')),'import-confirm');return
 }
 state=pendingImport;pendingImport=null;world.load(state.map);world.avatar=state.avatar;
 if(state.position&&world.canStand(state.position.x,state.position.y))world.player={...state.position};
 if(!availableSubjects().includes(state.settings.subject))state.settings.subject='all';
 battle=null;quiz=null;locked=false;mode='';$('overlay').hidden=true;updateHUD();save();toast('存檔匯入成功');
 if(!state.owned.length)starter();
}
function travel(i){if(i<0||i>state.unlocked)return;state.map=i;world.load(i);state.position=null;mode='';battle=null;$('overlay').hidden=true;save();updateHUD();toast(D.maps[i].name)}
function usePotion(){let u=active();if(!u)return;if(state.bag.potions<=0){toast('回復藥不足');return}if(u.hp>=maxHp(u)){toast('體力已滿');return}state.bag.potions--;u.hp=Math.min(maxHp(u),u.hp+20);save();updateHUD();toast('體力已恢復')}
function resetConfirm(){show('重設進度','<p>'+R('確定要清除這個裝置的冒險紀錄嗎？')+'</p>'+actions(button('確認重設','reset','danger'),button('取消','parent','secondary')),'reset-confirm')}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-action]');if(!b||b.disabled||locked)return;let a=b.dataset.action,id=+b.dataset.id,i=+b.dataset.index,uid=b.dataset.uid;beep();
 switch(a){
 case 'avatar':if(['boy','girl'].includes(b.dataset.value)){state.avatar=b.dataset.value;world.avatar=state.avatar;save();if(active())avatarPanel();else starter()}break;
 case 'avatar-menu':if(active())avatarPanel();else starter();break;
 case 'trainer-battle':beginTrainer(id);break;
 case 'type-chart':typeChart();break;
 case 'switch-panel':switchPanel();break;
 case 'back-battle':renderBattle();break;
 case 'switch-fighter':{
  let u=team().find(x=>x.uid===uid&&x.hp>0);if(battle&&u&&u.uid!==state.team[0]){
   state.team=[u.uid,...state.team.filter(x=>x!==u.uid)];save();updateHUD();locked=true;renderBattle();
   let b=battle;setTimeout(()=>enemyTurn(b,u),340);
  }break;
 }
 case 'goto-zone':{close();if(!world.routeToZone(i))toast('目前無法前往');else toast('前往探索');break}
 case 'goto-trainer':{let t=world.trainers.find(t=>t.id===id);if(t){close();if(!world.route(Math.floor(t.x+.5),t.y))toast('目前無法前往');else toast('前往訓練家')}break}
 case 'starter':if(!state.owned.length&&[1,2,3].includes(id)){let u=unit(id);state.owned.push(u);state.team=[u.uid];mode='';$('overlay').hidden=true;save();updateHUD();toast('冒險開始')}break;
 case 'close':close();break;
 case 'interact':interact();break;
 case 'goto-building':{
  let building=world.buildings.find(o=>o.kind===b.dataset.kind);
  if(building){if(world.nearby()?.kind===building.kind)interact();
   else if(!world.route(building.door.x,building.door.y))toast('目前無法前往');
   else toast('前往'+labels[building.kind].text,'ㄑㄧㄢˊ ㄨㄤˇ '+labels[building.kind].reading.join(' '));
  }break;
 }
 case 'sound':state.settings.sound=!state.settings.sound;save();updateHUD();beep(600);break;
 case 'choose-slot':teamSlot=i;teamPanel();break;
 case 'replace-slot':replaceSlot(uid);break;
 case 'creature-detail':detailBack=mode==='dex'?'dex':'team';creatureDetail(id,uid);break;
 case 'team':teamSlot=0;teamPanel();break;case 'bag':bagPanel();break;case 'dex':dexPanel();break;case 'maps':mapsPanel();break;case 'parent':parentPanel();break;
 case 'starter-select':starter();break;
 case 'main':if(state.team.includes(uid)){state.team= [uid,...state.team.filter(x=>x!==uid)]}else if(state.owned.some(u=>u.uid===uid)){if(state.team.length>=3)state.team.pop();state.team.unshift(uid)}save();updateHUD();teamPanel();break;
 case 'add':if(state.team.length<3&&!state.team.includes(uid)){state.team.push(uid);save();teamPanel()}else toast('隊伍已滿');break;
 case 'remove':if(state.team.length>1){state.team=state.team.filter(x=>x!==uid);save();teamPanel()}break;
 case 'travel':travel(i);break;
 case 'quest':if(!state.quests.includes(state.map)){state.quests.push(state.map);state.bag.coins+=10;state.bag.balls+=3;save();updateHUD();toast('獲得任務獎勵')}close();break;
 case 'heal':team().forEach(u=>u.hp=maxHp(u));save();updateHUD();close();toast('體力已恢復');break;
 case 'buy-ball':if(state.bag.coins>=5){state.bag.coins-=5;state.bag.balls++;save();shop()}else toast('金幣不足');break;
 case 'buy-potion':if(state.bag.coins>=8){state.bag.coins-=8;state.bag.potions++;save();shop()}else toast('金幣不足');break;
 case 'potion':usePotion();bagPanel();break;
 case 'gym':beginEncounter(true);break;case 'fight':renderBattle();break;
 case 'attack':startQuiz('attack');break;
 case 'capture':if(battle&&(battle.gym||battle.trainer))break;if(state.bag.balls>0)startQuiz('capture');else toast('捕捉球不足');break;
 case 'flee':battle=null;close();toast('已離開對戰');break;
 case 'answer':answer(i);break;
 case 'speak':if(quiz&&!speak(quiz.q.speech||quiz.q.prompt,quiz.q.kind==='sentence'?'en-US':'zh-TW'))toast('語音無法使用');break;
 case 'skip':case 'cancel-quiz':if(battle){quiz=null;renderBattle()}else if(returnMode==='parent'){quiz=null;parentPanel()}else close();break;
 case 'grade':state.settings.grade=Number(b.dataset.value);if(!availableSubjects().includes(state.settings.subject))state.settings.subject='all';save();parentPanel();break;
 case 'subject':state.settings.subject=b.dataset.value;save();parentPanel();break;
 case 'practice':startQuiz('practice');break;
 case 'wrong-review':{let q=state.stats.wrong.map(id=>questionById.get(id)).find(q=>q&&q.grade===state.settings.grade&&availableSubjects().includes(q.subject)&&(state.settings.subject==='all'||q.subject===state.settings.subject));if(q)startQuiz('practice',q);else toast('目前沒有錯題');break}
 case 'reset-confirm':resetConfirm();break;
 case 'reset':state=fresh();world.avatar=state.avatar;world.load(0);battle=null;quiz=null;mode='';save();updateHUD();starter();break;
 case 'import':$('save-file').click();break;
 case 'import-cancel':pendingImport=null;parentPanel();break;
 case 'import-confirm':applyImport();break;
 case 'export':{save();let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='adventure-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break}
 }
});
$('overlay').addEventListener('click',e=>{if(e.target===$('overlay')&&!['starter','quiz','battle','encounter'].includes(mode))close()});
document.addEventListener('keydown',e=>{
 if(mode){
  if(e.key==='Escape'&&!$('close-dialog').hidden){e.preventDefault();close()}
  if(e.key==='Tab'){let focus=[...$('dialog').querySelectorAll('button:not([disabled]):not([hidden]),select,input,[tabindex="0"]')].filter(x=>x.getClientRects().length);if(focus.length){if(e.shiftKey&&document.activeElement===focus[0]){e.preventDefault();focus.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===focus.at(-1)){e.preventDefault();focus[0].focus()}}}
  return;
 }
 let k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys.add(k)}else if(k==='e'&&!e.repeat){e.preventDefault();interact()}
});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();touch=[0,0];save()});document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
worldCanvas.addEventListener('pointerdown',e=>{
 if(mode)return;let r=worldCanvas.getBoundingClientRect(),x=(e.clientX-r.left)*worldCanvas.width/r.width+world.camera.x,y=(e.clientY-r.top)*worldCanvas.height/r.height+world.camera.y;
 world.route(Math.floor(x/40),Math.floor(y/40));
});
for(let b of document.querySelectorAll('[data-dir]')){
 let dir=b.dataset.dir.split(',').map(Number);
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch=dir});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>touch=[0,0]);
}
let last=performance.now(),encounterCooldown=0,hudAt=0;
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);last=now;
 if(!mode&&active()){
  let dx=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft'))+touch[0],dy=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'))+touch[1];
  world.updateTrainers(dt);
  let step=world.update(dt,dx,dy);
  if(step&&step.tile==='wild'){
   encounterCooldown=Math.max(0,encounterCooldown-1);
   if(encounterCooldown===0&&Math.random()<.24){encounterCooldown=5;beginEncounter(false,step.element)}
  }
  if(now-saveTime>1800){saveTime=now;save()}
 }
 world.draw(ctx,worldCanvas,now,active()?imageFor(active().id):null);
 if(now-hudAt>250){hudAt=now;let near=world.nearby();if((near?.kind||null)!==lastInteract)updateHUD();else world.mini(mctx,mini)}
 requestAnimationFrame(frame);
}
document.querySelectorAll('[data-zh]').forEach(el=>el.innerHTML=R(el.dataset.zh));
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$('settings-button').innerHTML=icon('settings');updateHUD();if(!active())starter();requestAnimationFrame(frame);
})();

