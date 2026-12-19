import json,csv,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
p=root/'data/creatures.json'
data=json.loads(p.read_text())
def review(s):return s.replace('ㄊㄚˇ','ㄊㄚˋ')
actions={name:{'frames':list(range(start,start+4)),'frame_ms':ms,'loop':loop} for name,start,ms,loop in [('idle',0,180,True),('walk',4,100,True),('attack',8,100,False),('hit',12,110,False)]}
for r in data:
 for k in ['name_zhuyin','skill_zhuyin','map_zhuyin','element_zhuyin','rarity_zhuyin']:r[k]=review(r[k])
 r['art']={'sprite':f"assets/sprites/{r['id']:03}.png",'atlas':f"assets/animations/{r['id']:03}.webp",
           'source':f"assets/source/batch_{r['sheet']:02}.png",'source_slot':r['slot'],'frame_width':192,'frame_height':192,'columns':4,'rows':4}
 r['animation']['actions']=actions
 r['animation'].pop('preview',None)
 r['animation']['motion']='procedural_2d_deformation'
p.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
fields=['id','name','name_zhuyin','map','map_zhuyin','element','rarity','rarity_label','skill','skill_zhuyin','capture_base_probability','sheet','slot','line','stage']
with (root/'data/creatures.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fields,extrasaction='ignore');w.writeheader();w.writerows(data)
