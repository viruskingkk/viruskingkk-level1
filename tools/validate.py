import json,pathlib,struct,subprocess,shutil,collections
root=pathlib.Path(__file__).resolve().parents[1]
d=json.loads((root/'data/creatures.json').read_text())
assert len(d)==500 and [r['id'] for r in d]==list(range(1,501))
assert len({r['name'] for r in d})==500
assert collections.Counter(r['rarity'] for r in d)=={'N':250,'R':120,'SR':75,'SSR':40,'UR':15}
for r in d:
 for key in ['name','skill','map','element']:
  assert len(r[key])==len(r[key+'_zhuyin'].split()),(r['id'],key)
 for key in ['sprite','atlas','source']:
  assert (root/r['art'][key]).is_file(),(r['id'],key)
 with (root/r['art']['sprite']).open('rb') as f:
  h=f.read(24); assert h[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',h[16:24])==(192,192)
 assert r['evolution'] is None or 1<=r['evolution']['next_id']<=500
 frames=[i for a in r['animation']['actions'].values() for i in a['frames']]
 assert sorted(frames)==list(range(16))
if shutil.which('magick'):
 for r in d:
  out=subprocess.check_output(['magick','identify','-format','%wx%h',str(root/r['art']['atlas'])],text=True)
  assert out=='768x768',(r['id'],out)
print('PASS: 500 records, sprites, animation atlases and evolution links')
