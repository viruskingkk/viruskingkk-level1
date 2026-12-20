/* Deterministic, collision-aware worlds. Coordinates are measured in tiles. */
(function(){
'use strict';
const W=68,H=44,T=40;
const palettes=[
 ['#83c56f','#72b862','#e4cb8d','#5db9bf','#32834e','#63a853','#ffda76','leaf'],
 ['#9acb8d','#80bd7f','#eed59a','#51b7d0','#268e9d','#72ac64','#f6ae65','palm'],
 ['#a5a287','#918e76','#d6bc91','#71b8c2','#857e8a','#aaa38e','#ffd065','crystal'],
 ['#e9a9c8','#d994b9','#f3d6ac','#a48cdb','#cc6798','#f0bbd4','#fff3a7','candy'],
 ['#c8e8f1','#afd7e8','#e6dfcc','#6aaed8','#6999cb','#a0cbdc','#f4fcff','ice'],
 ['#a87660','#93614e','#d5a377','#e87846','#5c515c','#b48867','#ffca66','volcano'],
 ['#a6d793','#91ca80','#ead2a1','#6abed1','#63a563','#87bb75','#f7a5cd','flower'],
 ['#e8c487','#dcaf72','#f3d4a2','#70bdb5','#b98453','#d9a66c','#f7dc89','desert'],
 ['#777eb3','#686b9e','#b6a5ca','#729bd0','#63579e','#8880b7','#cfb4ff','moon'],
 ['#626db0','#54609e','#b3a1d1','#6daee0','#7564ad','#8084c5','#ffdf83','star']
];
const primaryElements=['草','水','岩石','糖果','冰','火','彩虹','沙','月光','星光'];
const secondaryElements=['火','冰','沙','草','月光','岩石','星光','水','彩虹','糖果'];
const thirdElements=['月光','彩虹','草','星光','糖果','沙','冰','火','水','岩石'];
const elementPlaces={
 '草':['草原','ㄘㄠˇ ㄩㄢˊ'],'水':['湖畔','ㄏㄨˊ ㄆㄢˋ'],'岩石':['山麓','ㄕㄢ ㄌㄨˋ'],
 '糖果':['糖果地','ㄊㄤˊ ㄍㄨㄛˇ ㄉㄧˋ'],'冰':['冰原','ㄅㄧㄥ ㄩㄢˊ'],'火':['火山地','ㄏㄨㄛˇ ㄕㄢ ㄉㄧˋ'],
 '彩虹':['彩虹原','ㄘㄞˇ ㄏㄨㄥˊ ㄩㄢˊ'],'沙':['沙丘','ㄕㄚ ㄑㄧㄡ'],
 '月光':['月光林','ㄩㄝˋ ㄍㄨㄤ ㄌㄧㄣˊ'],'星光':['星光地','ㄒㄧㄥ ㄍㄨㄤ ㄉㄧˋ']
};
const trainerNames=[['小晴','ㄒㄧㄠˇ ㄑㄧㄥˊ'],['小岳','ㄒㄧㄠˇ ㄩㄝˋ'],['小葵','ㄒㄧㄠˇ ㄎㄨㄟˊ'],
 ['小宇','ㄒㄧㄠˇ ㄩˇ'],['小月','ㄒㄧㄠˇ ㄩㄝˋ'],['小川','ㄒㄧㄠˇ ㄔㄨㄢ'],
 ['小星','ㄒㄧㄠˇ ㄒㄧㄥ'],['小雨','ㄒㄧㄠˇ ㄩˇ'],['小森','ㄒㄧㄠˇ ㄙㄣ'],['小霞','ㄒㄧㄠˇ ㄒㄧㄚˊ']];
const biomeColors={'草':'#83bd66','水':'#72b5a5','岩石':'#aa9b84','糖果':'#e8a5c4','冰':'#a6d5e5',
 '火':'#c47b55','彩虹':'#9fc879','沙':'#dfb66c','月光':'#817fb4','星光':'#777fbd'};
const strongAgainst={'草':['水','沙'],'水':['火','沙'],'火':['冰','草'],'冰':['草','彩虹'],
 '岩石':['火','冰'],'沙':['岩石','星光'],'糖果':['月光','沙'],'彩虹':['月光','糖果'],
 '月光':['星光','岩石'],'星光':['彩虹','水']};
function multiplier(att,def){
 if(att===def)return .85;
 if(strongAgainst[att]?.includes(def))return 1.5;
 if(strongAgainst[def]?.includes(att))return .75;
 return 1;
}
function hash(x,y,s=0){let n=Math.imul(x+97,374761393)^Math.imul(y+53,668265263)^Math.imul(s+11,1274126177);n=(n^(n>>>13));return ((Math.imul(n,1274126177)^(n>>>16))>>>0)/4294967296}
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const buildingLabels={
 home:{text:'小屋',reading:['ㄒㄧㄠˇ','ㄨ'],color:'#426b58',icon:'⌂'},
 heal:{text:'休息站',reading:['ㄒㄧㄡ','ㄒㄧˊ','ㄓㄢˋ'],color:'#a75054',icon:'✚'},
 shop:{text:'商店',reading:['ㄕㄤ','ㄉㄧㄢˋ'],color:'#935722',icon:'◆'},
 gym:{text:'道館',reading:['ㄉㄠˋ','ㄍㄨㄢˇ'],color:'#345e91',icon:'★'}
};
const people={};
if(typeof Image!=='undefined'){
 for(const [kind,file] of Object.entries({boy:'explorer',girl:'explorer-girl',npc:'guide'})){
  const im=new Image();im.src='game/characters/'+file+'.png?v=2';people[kind]=im;
 }
}

function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function poly(c,pts,color){c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function round(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function drawAnnotated(c,text,readings,x,y,size,color,readingColor){
 const fs=size*.58,cell=size+fs*1.45+2,start=x-text.length*cell/2;
 c.save();c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<text.length;i++){
  let left=start+i*cell,sound=readings[i]||'',tone=(sound.match(/[ˊˇˋ˙]/)||[])[0]||'',
   letters=[...sound.replace(/[ˊˇˋ˙]/g,'')],rx=left+size+fs*.48;
  c.font='bold '+size+'px "Microsoft JhengHei","Noto Sans TC",sans-serif';c.fillStyle=color;
  c.fillText(text[i],left+size/2,y);
  c.font='bold '+fs+'px "Microsoft JhengHei","Noto Sans TC",sans-serif';c.fillStyle=readingColor;
  letters.forEach((l,j)=>c.fillText(l,rx,y+(j-(letters.length-1)/2)*fs*.92));
  if(tone==='˙')c.fillText(tone,rx,y-letters.length*fs*.46-fs*.3);
  else if(tone)c.fillText(tone,rx+fs*.72,y+(letters.length-1)*fs*.46);
 }
 c.restore();
}
function shade(hex,k){let a=parseInt(hex.slice(1),16),v=[a>>16,(a>>8)&255,a&255].map(n=>Math.max(0,Math.min(255,Math.round(n*k))));return '#'+v.map(n=>n.toString(16).padStart(2,'0')).join('')}
class World{
 constructor(index=0){this.load(index)}
 load(index){
  this.index=index;this.p=palettes[index];this.avatar=this.avatar||'boy';
  this.tiles=Array.from({length:H},()=>Array(W).fill('grass'));
  this.biomes=Array.from({length:H},()=>Array(W).fill(primaryElements[index]));
  this.objects=[];this.blocked=new Set();this.path=[];this.target=null;this.face=1;this.moving=false;this.steps=0;
  const tile=(x,y,v)=>{if(x>=0&&x<W&&y>=0&&y<H)this.tiles[y][x]=v};
  const inside=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  const primary=primaryElements[index],secondary=secondaryElements[index],third=thirdElements[index];
  this.zones=[
   {x:30,y:8,element:primary,label:elementPlaces[primary]},
   {x:12,y:9,element:'水',label:elementPlaces['水']},
   {x:59,y:10,element:'岩石',label:elementPlaces['岩石']},
   {x:14,y:34,element:secondary,label:elementPlaces[secondary]},
   {x:53,y:34,element:third,label:elementPlaces[third]}
  ];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let biome=primary,zone=false;
   if(inside(x,y,30,10,8,7)){biome=primary;zone=true}
   if(inside(x,y,12,9,9,7)){biome='水';zone=true}
   if(inside(x,y,59,10,9,8)){biome='岩石';zone=true}
   if(inside(x,y,14,34,12,8)){biome=secondary;zone=true}
   if(inside(x,y,53,34,14,8)){biome=third;zone=true}
   this.biomes[y][x]=biome;
   if(zone||((x>3&&x<W-4&&y>3&&y<H-4)&&hash(x,y,index+30)>.68))tile(x,y,'wild');
   if(inside(x,y,12,9,5.2,3.4)||x===44||x===45)tile(x,y,'water');
   if((y>=21&&y<=23&&x>=3&&x<=65)||
      ((x===15||x===16||x===34||x===35||x===54||x===55)&&y>=7&&y<=36)||
      (y===29&&x>=15&&x<=55))tile(x,y,'path');
   if((x===44||x===45)&&((y>=21&&y<=23)||y===29))tile(x,y,'bridge');
  }
  this.buildings=[
   {kind:'home',x:10,y:17,w:4,h:3,door:{x:12,y:21}},
   {kind:'heal',x:19,y:14,w:4,h:3,door:{x:21,y:21}},
   {kind:'shop',x:30,y:17,w:4,h:3,door:{x:32,y:21}},
   {kind:'gym',x:57,y:17,w:5,h:3,door:{x:59,y:21}}
  ];
  this.npc={x:25,y:19,kind:'npc'};this.portal={x:65,y:22,kind:'portal'};
  const block=(x,y)=>this.blocked.add(y*W+x);
  for(const b of this.buildings)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)block(x,y);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   if(this.tiles[y][x]==='water'||this.tiles[y][x]==='bridge'||this.tiles[y][x]==='path'||this.blocked.has(y*W+x))continue;
   if([this.npc,this.portal,...this.buildings.map(b=>b.door)].some(o=>Math.abs(x-o.x)+Math.abs(y-o.y)<=2))continue;
   let r=hash(x,y,index+7),edge=x<3||y<2||y>H-3||x>W-3;
   if(this.biomes[y][x]==='岩石'&&inside(x,y,59,7,7,5)&&r<.23){
    this.objects.push({x,y,kind:'peak',variant:r});block(x,y);
   }else if(edge||((y<4||y>H-5||x<5||x>W-6)&&r<.5)||r<.028){
    this.objects.push({x,y,kind:'tree',variant:hash(x,y,index+7)});block(x,y);
   }else if(r>.978){this.objects.push({x,y,kind:'rock'});block(x,y)}
  }
  this.objects.push(this.npc,this.portal);
  const posts=[[8,21],[33,22],[60,23],[15,12],[45,11],[53,32],[23,34],[39,32]];
  this.trainers=posts.map(([home,y],i)=>{
   // Find a nearby walkable tile if a map's terrain blocks this post.
   let spot=null;
   for(let r=0;r<=8&&!spot;r++)for(let dy=-r;dy<=r&&!spot;dy++)for(let dx=-r;dx<=r;dx++){
    const x=home+dx,yy=y+dy;
    if(this.passable(x,yy)){spot=[x,yy];break}
   }
   const n=(index*3+i)%trainerNames.length,x=spot?.[0]??26,yy=spot?.[1]??22;
   return {kind:'trainer',id:i,name:trainerNames[n][0],reading:trainerNames[n][1],
    avatar:n%2?'girl':'boy',x,y:yy,home:x,dir:1,phase:i*1.3,element:[primary,secondary,third][i%3]};
  });
  this.player={x:26.5,y:22.5};this.camera={x:0,y:0};
 }
 passable(x,y){
  if(x<1||y<1||x>=W-1||y>=H-1)return false;
  return this.tiles[y][x]!=='water'&&!this.blocked.has(y*W+x);
 }
 encounterElement(x,y){return this.biomes[Math.floor(y)]?.[Math.floor(x)]||primaryElements[this.index]}
 routeToZone(index){
  const z=this.zones[index];if(!z)return false;
  const candidates=[];
  for(let y=Math.max(1,z.y-7);y<Math.min(H-1,z.y+8);y++)
   for(let x=Math.max(1,z.x-10);x<Math.min(W-1,z.x+11);x++)
    if(this.tiles[y][x]==='wild'&&this.biomes[y][x]===z.element&&this.passable(x,y))
     candidates.push({x,y,d:Math.hypot(x-z.x,y-z.y)});
  candidates.sort((a,b)=>a.d-b.d);
  return candidates.some(q=>this.route(q.x,q.y));
 }
 updateTrainers(dt){
  for(const t of this.trainers){
   let next=t.x+t.dir*dt*.68;
   if(next>t.home+2.4||next<t.home-2.4){t.dir*=-1;next=t.x+t.dir*dt*.68}
   if(this.passable(Math.floor(next+.5),t.y))t.x=next;else t.dir*=-1;
   t.phase+=dt*7;
  }
 }
 canStand(x,y){return [[-.21,-.21],[.21,-.21],[-.21,.21],[.21,.21]].every(([a,b])=>this.passable(Math.floor(x+a),Math.floor(y+b)))}
 route(tx,ty){
  tx=Math.floor(tx);ty=Math.floor(ty);if(!this.passable(tx,ty))return false;
  let sx=Math.floor(this.player.x),sy=Math.floor(this.player.y),start=sy*W+sx,goal=ty*W+tx;
  let queue=[start],prev=new Map([[start,-1]]);
  for(let i=0;i<queue.length;i++){let n=queue[i];if(n===goal)break;let x=n%W,y=Math.floor(n/W);
   for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=b*W+a;if(this.passable(a,b)&&!prev.has(k)){prev.set(k,n);queue.push(k)}}
  }
  if(!prev.has(goal))return false;let out=[];for(let n=goal;n!==start;n=prev.get(n))out.push({x:n%W+.5,y:Math.floor(n/W)+.5});
  this.path=out.reverse();return true;
 }
 nearby(){
  let p=this.player;
  return [...this.buildings.map(b=>({kind:b.kind,x:b.door.x,y:b.door.y})),this.npc,this.portal,...this.trainers]
   .map(o=>({...o,d:dist(p,{x:o.x+.5,y:o.y+.5})})).filter(o=>o.d<2.15).sort((a,b)=>a.d-b.d)[0]||null;
 }
 update(dt,dx,dy){
  let p=this.player;this.moving=false;if(dx||dy)this.path=[];
  else if(this.path.length){let q=this.path[0],vx=q.x-p.x,vy=q.y-p.y;if(Math.hypot(vx,vy)<.12){this.path.shift();return null}dx=vx;dy=vy}
  let len=Math.hypot(dx,dy);this.moving=false;if(!len)return null;
  let speed=3.45*dt;dx=dx/len*speed;dy=dy/len*speed;
  let oldX=Math.floor(p.x),oldY=Math.floor(p.y);
  if(this.canStand(p.x+dx,p.y)){p.x+=dx;this.moving=true}
  if(this.canStand(p.x,p.y+dy)){p.y+=dy;this.moving=true}
  if(dx)this.face=dx>0?1:-1;
  if(oldX!==Math.floor(p.x)||oldY!==Math.floor(p.y)){
   this.steps++;return {tile:this.tiles[Math.floor(p.y)][Math.floor(p.x)],element:this.encounterElement(p.x,p.y),steps:this.steps}
  }return null;
 }
 drawTree(c,x,y,v){
  const [g,g2,path,water,dark,light,accent,type]=this.p;
  c.save();c.translate(x,y);ellipse(c,0,2,24,8,'#17283b30');
  if(type==='crystal'||type==='star'){
   for(let j=0;j<3;j++){let xx=(j-1)*13,hh=30+hash(j,Math.floor(x),this.index)*24;
    poly(c,[[xx-12,0],[xx-9,-hh+12],[xx,-hh],[xx+10,-hh+13],[xx+12,0]],j===1?accent:light);
    poly(c,[[xx,-hh],[xx+10,-hh+13],[xx+12,0],[xx,0]],shade(dark,1.12));
    c.strokeStyle='#ffffff85';c.lineWidth=2;c.beginPath();c.moveTo(xx-5,-hh+15);c.lineTo(xx,-hh+4);c.stroke()}
  }else if(type==='desert'){
   round(c,-7,-42,14,43,7,dark);round(c,-20,-32,13,22,6,light);round(c,6,-36,13,23,6,light);
   c.strokeStyle=shade(dark,.8);c.lineWidth=1;for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(j*3,-35);c.lineTo(j*3,0);c.stroke()}
  }else if(type==='ice'||type==='volcano'||type==='moon'){
   round(c,-4,-19,8,21,3,'#735d52');
   for(let j=0;j<3;j++){let yy=-j*13;poly(c,[[-25+j*4,yy-8],[0,yy-39],[25-j*4,yy-8],[0,yy]],j%2?light:dark);
    if(type==='ice')poly(c,[[-12,yy-23],[0,yy-39],[12,yy-23],[1,yy-26]],'#effaff')}
  }else{
   round(c,-5,-24,10,26,4,'#805f46');round(c,-2,-19,3,19,2,'#a38360');
   ellipse(c,-13,-25,19,17,dark);ellipse(c,13,-26,18,17,dark);ellipse(c,0,-38,23,20,dark);
   ellipse(c,-12,-30,16,14,light);ellipse(c,11,-32,16,14,light);ellipse(c,0,-43,19,15,shade(light,1.1));
   ellipse(c,-7,-47,8,4,'#ffffff36');ellipse(c,-18,-32,5,3,'#ffffff28');
   if(type==='candy'||type==='flower'||v>.67)for(let j=0;j<3;j++){let xx=-15+j*15,yy=-28-hash(j,Math.floor(x),this.index)*18;ellipse(c,xx,yy,3.5,3.5,accent)}
  }c.restore();
 }
 drawSign(c,b,w){
  const label=buildingLabels[b.kind],sw=label.text.length*37+16,sh=46;
  c.save();c.translate(w/2,30);
  round(c,-sw/2+1,-sh+3,sw,sh,8,'#26364a55');
  round(c,-sw/2,-sh,sw,sh,8,label.color);
  round(c,-sw/2+2,-sh+2,sw-4,sh-4,6,'#fff9e6');
  drawAnnotated(c,label.text,label.reading,0,-sh/2,19,label.color,'#344b66');
  c.restore();
 }
 drawBuilding(c,b){
  const x=b.x*T,y=b.y*T,w=b.w*T,h=b.h*T,[g,g2,path,water,dark,light,accent]=this.p;
  c.save();c.translate(x,y);
  ellipse(c,w/2,h-3,w*.58,13,'#26364a35');
  round(c,8,23,w-16,h-26,8,'#e6bf87');round(c,12,25,w-24,h-35,5,'#f4d8a9');
  const roof=b.kind==='gym'?dark:b.kind==='heal'?'#dc746e':b.kind==='shop'?'#d48a5d':shade(dark,1.1);
  poly(c,[[-3,34],[w*.18,-7],[w*.82,-7],[w+3,34]],shade(roof,.8));
  poly(c,[[0,29],[w*.19,-12],[w*.81,-12],[w,29]],roof);
  c.strokeStyle='#ffffff30';c.lineWidth=2;
  for(let j=0;j<3;j++){let yy=-4+j*11;c.beginPath();c.moveTo(w*.17-j*4,yy);c.lineTo(w*.83+j*4,yy);c.stroke()}
  round(c,w/2-13,h-37,26,34,5,'#765743');round(c,w/2-9,h-34,18,28,3,'#9c7453');ellipse(c,w/2+6,h-18,2,2,'#f5d381');
  for(let xx of [w*.22,w*.78]){round(c,xx-13,h-37,26,23,4,'#87684f');round(c,xx-10,h-34,20,17,3,'#83c7da');c.fillStyle='#ffffff80';c.fillRect(xx-1,h-34,2,17)}
  const symbol={home:'⌂',heal:'✚',shop:'◆',gym:'★'}[b.kind];
  ellipse(c,w*.15,9,11,11,'#fff0c5');ellipse(c,w*.15,9,8,8,accent);
  c.fillStyle='#344056';c.font='bold 12px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(symbol,w*.15,9);
  if(b.kind==='gym'){poly(c,[[w-28,-7],[w-28,-40],[w+1,-31],[w-28,-23]],accent)}
  this.drawSign(c,b,w);
  c.restore();
 }
 drawPerson(c,x,y,face=1,npc=false,t=0,avatar='boy',walking=false){
  c.save();c.translate(x,y);c.scale(face*1.22,1.22);
  ellipse(c,0,2,18,6,'#17283b45');
  const im=people[npc?'npc':avatar]||people.boy;
  if(im&&im.complete&&im.naturalWidth){
   if(walking&&!npc){
    const stride=Math.sin(t)*.23,lift=Math.abs(Math.sin(t))*1.2;
    c.save();c.translate(-36,-70);c.scale(72/192,72/192);
    // Rotate each leg around the hip. The torso overlaps the joints.
    for(const [left,pivot,angle] of [[true,82,stride],[false,111,-stride]]){
     c.save();c.translate(pivot,135);c.rotate(angle);c.translate(-pivot,-135);
     c.beginPath();c.rect(left?0:96,132,left?96:96,60);c.clip();c.drawImage(im,0,0,192,192);c.restore();
    }
    c.save();c.translate(0,-lift);c.beginPath();c.rect(0,0,192,141);c.clip();c.drawImage(im,0,0,192,192);c.restore();c.restore();
   }else{c.translate(0,Math.sin(t)*.8);c.drawImage(im,-36,-70,72,72)}
   c.restore();return;
  }
  round(c,-9,-8,7,11,3,'#364460');round(c,2,-8,7,11,3,'#364460');
  round(c,-12,-26,24,22,8,npc?'#b96e83':'#4386bb');
  ellipse(c,0,-34,14,14,'#f3c494');ellipse(c,-2,-40,15,10,'#584b55');
  poly(c,[[-15,-40],[-10,-49],[3,-50],[13,-42],[20,-38],[-12,-38]],'#e9b454');
  c.restore();
 }
 drawZoneLabel(c,z){
  let [label,reading]=z.label,x=(z.x+.5)*T,y=(z.y+.5)*T,w=Math.max(76,label.length*37+18);
  c.save();round(c,x-w/2,y-23,w,46,9,'#243a4ed0');round(c,x-w/2+2,y-21,w-4,42,7,'#fff7df');
  drawAnnotated(c,label,reading.split(' '),x,y,19,'#36526b','#344b66');c.restore();
 }
 draw(c,canvas,time,partner){
  let viewW=canvas.width,viewH=canvas.height,p=this.player;
  let cx=Math.max(0,Math.min(W*T-viewW,p.x*T-viewW/2)),cy=Math.max(0,Math.min(H*T-viewH,p.y*T-viewH/2));
  this.camera={x:cx,y:cy};c.save();c.translate(-Math.round(cx),-Math.round(cy));
  const [g,g2,path,water,dark,light,accent]=this.p;
  let x0=Math.max(0,Math.floor(cx/T)-1),x1=Math.min(W,Math.ceil((cx+viewW)/T)+1),y0=Math.max(0,Math.floor(cy/T)-1),y1=Math.min(H,Math.ceil((cy+viewH)/T)+1);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   let xx=x*T,yy=y*T,tile=this.tiles[y][x],r=hash(x,y,this.index);
   const biome=this.biomes[y][x],tints=biomeColors;
   c.fillStyle=tile==='water'||tile==='bridge'?'#68b6cf':tile==='path'?path:tile==='wild'?shade(tints[biome]||g2,r>.55?1.04:.94):r>.55?g:g2;c.fillRect(xx,yy,T+1,T+1);
   if(tile==='water'||tile==='bridge'){
    c.strokeStyle='#ffffff65';c.lineWidth=2;let off=Math.sin(time/850+x)*3;c.beginPath();c.moveTo(xx+5,yy+13+off);c.quadraticCurveTo(xx+15,yy+9+off,xx+25,yy+13+off);c.stroke();
    if(tile==='bridge'){c.fillStyle='#a77a52';c.fillRect(xx,yy,T,T);for(let j=0;j<4;j++){round(c,xx+1,yy+j*10+1,T-2,8,2,j%2?'#c99a68':'#bd8b5d')}}
   }else if(tile==='path'){
    for(let j=0;j<3;j++)ellipse(c,xx+hash(x+j,y,4)*T,yy+hash(x,y+j,8)*T,2,1,'#987c5340');
   }else{
    for(let j=0;j<(tile==='wild'?4:2);j++){
     let ax=xx+5+hash(x+j,y,15)*30,ay=yy+8+hash(x,y+j,22)*28;
     c.strokeStyle=shade(tile==='wild'?(tints[biome]||g2):g2,.72);c.lineWidth=1.6;c.beginPath();c.moveTo(ax-3,ay);c.lineTo(ax-4,ay-5);c.moveTo(ax,ay);c.lineTo(ax+2,ay-(tile==='wild'?10:6));c.stroke();
     if(r>.72&&j===0){ellipse(c,ax+5,ay-3,3,3,accent);ellipse(c,ax+5,ay-3,1,1,'#fff5d3')}
     if(tile==='wild'&&j===1&&biome==='冰')poly(c,[[ax-4,ay],[ax,ay-10],[ax+5,ay]],'#effcff');
     if(tile==='wild'&&j===2&&biome==='水')ellipse(c,ax,ay-4,2,6,'#537e65');
     if(tile==='wild'&&j===2&&biome==='火')ellipse(c,ax,ay-2,4,2,'#ffbf65');
    }
   }
  }
  const objects=this.objects.filter(o=>o.x>=x0-1&&o.x<x1+1&&o.y>=y0-1&&o.y<y1+1).map(o=>({...o,depth:o.y+1}));
  for(const b of this.buildings)objects.push({...b,kind:'building',depth:b.y+b.h,building:b});
  for(const t of this.trainers)if(t.x>=x0-1&&t.x<x1+1&&t.y>=y0-1&&t.y<y1+1)objects.push({...t,depth:t.y+1});
  for(const z of this.zones)if(z.x>=x0-1&&z.x<x1+1&&z.y>=y0-1&&z.y<y1+1)this.drawZoneLabel(c,z);
  objects.push({kind:'player',depth:p.y,x:p.x,y:p.y});objects.sort((a,b)=>a.depth-b.depth);
  for(const o of objects){
   let x=(o.x+.5)*T,y=(o.y+.8)*T;
   if(o.kind==='tree')this.drawTree(c,x,y,o.variant);
   else if(o.kind==='peak'){
    ellipse(c,x,y,29,8,'#30405840');
    poly(c,[[x-29,y-3],[x-14,y-38],[x-3,y-59],[x+16,y-36],[x+30,y-4],[x+3,y+3]],'#6d7181');
    poly(c,[[x-29,y-3],[x-14,y-38],[x-3,y-59],[x+1,y-25],[x+3,y+3]],'#a7a494');
    poly(c,[[x-14,y-38],[x-3,y-59],[x+12,y-40],[x+2,y-43],[x-3,y-35]],'#dddac8');
   }
   else if(o.kind==='rock'){ellipse(c,x,y,15,5,'#30405835');poly(c,[[x-14,y],[x-10,y-14],[x+1,y-19],[x+15,y-9],[x+12,y]],dark);poly(c,[[x-10,y-14],[x+1,y-19],[x+15,y-9],[x,y-8]],light)}
   else if(o.kind==='building')this.drawBuilding(c,o.building);
   else if(o.kind==='npc')this.drawPerson(c,x,y,1,true,time/400);
   else if(o.kind==='trainer'){
    this.drawPerson(c,x,y,o.dir,false,o.phase,o.avatar,true);
    let width=70;c.save();round(c,x-width/2,y-99,width,32,7,'#29486bde');
    drawAnnotated(c,o.name,o.reading.split(' '),x,y-83,13,'#fff','#ffe9a5');c.restore();
   }
   else if(o.kind==='portal'){let s=Math.sin(time/380)*2;ellipse(c,x,y,18,7,'#30375845');ellipse(c,x,y-20,14+s,23,accent);ellipse(c,x,y-20,9,17,water);ellipse(c,x-3,y-25,3,9,'#ffffff95')}
   else if(o.kind==='player'){
    if(partner&&partner.complete&&partner.naturalWidth){let px=p.x*T-this.face*24,py=p.y*T+7;ellipse(c,px,py,11,4,'#26364a40');c.drawImage(partner,px-16,py-28+Math.sin(time/190)*1.2,32,32)}
    this.drawPerson(c,p.x*T,p.y*T+10,this.face,false,this.moving?time/85:time/450,this.avatar,this.moving);
   }
  }
  c.restore();
 }
 mini(c,canvas){let sx=canvas.width/W,sy=canvas.height/H;const [g,g2,p,w,d]=this.p;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let t=this.tiles[y][x];c.fillStyle=t==='water'?w:t==='path'||t==='bridge'?p:t==='wild'?g2:g;c.fillRect(x*sx,y*sy,sx+1,sy+1)}
  c.fillStyle=d;for(let b of this.buildings)c.fillRect(b.x*sx,b.y*sy,b.w*sx,b.h*sy);
  for(const z of this.zones){ellipse(c,z.x*sx,z.y*sy,2.5,2.5,'#fff2ab')}
  for(const t of this.trainers)ellipse(c,(t.x+.5)*sx,(t.y+.5)*sy,2.5,2.5,'#477fd1');
  ellipse(c,this.player.x*sx,this.player.y*sy,4,4,'#fff');ellipse(c,this.player.x*sx,this.player.y*sy,2.5,2.5,'#e15845');
 }
}
window.ElementRules={elements:primaryElements,multiplier,strongAgainst,places:elementPlaces};window.World=World;window.WorldSize={W,H,T};window.BuildingLabels=buildingLabels;
})();
