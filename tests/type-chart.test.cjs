const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
test('rendered chart uses the battle rules for every element',()=>{
 const context={window:{}};vm.createContext(context);
 vm.runInContext(fs.readFileSync(path.join(root,'game/world.js'),'utf8'),context);
 let html='';
 Object.assign(context,{R:s=>String(s),show:(title,body)=>{html=body},actions:()=>'',button:()=>''});
 const source=fs.readFileSync(path.join(root,'game/game.js'),'utf8');
 const start=source.indexOf('function typeChart(){'),end=source.indexOf('\nfunction winBattle()',start);
 assert.ok(start>=0&&end>start);vm.runInContext(source.slice(start,end),context);
 vm.runInContext('typeChart()',context);
 const rows=[...html.matchAll(/<tr><th scope="row">(.*?)<\/th><td class="chart-good">.*?<\/span>(.*?)<\/td><td class="chart-bad">.*?<\/span>(.*?)<\/td><\/tr>/g)];
 const rules=context.window.ElementRules;
 assert.equal(rows.length,rules.elements.length);
 rows.forEach((row,i)=>{
  const element=rules.elements[i];
  assert.equal(row[1],element);
  assert.equal(row[2],rules.elements.filter(e=>rules.multiplier(element,e)===1.5).join('、'));
  assert.equal(row[3],rules.elements.filter(e=>rules.multiplier(element,e)===.75).join('、'));
 });
});
