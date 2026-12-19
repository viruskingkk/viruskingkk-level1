"""Build individual sprites and 4x4 frame atlases from source sheets.
Requires Python, Pillow, NumPy and ImageMagick 7 (magick).
Image manipulation is performed by ImageMagick.
"""
import argparse, json, pathlib, subprocess, tempfile, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parents[1]
SIZE=192
def run(*args):
 subprocess.run([str(a) for a in args],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,env={**os.environ,'MAGICK_THREAD_LIMIT':'1'})
def cuts(weights,n):
 length=len(weights); out=[0]
 for k in range(1,n):
  expected=length*k/n; radius=int(length/n*.14)
  candidates=range(max(out[-1]+1,int(expected)-radius),min(length,int(expected)+radius+1))
  # Prefer transparent gutters, with a small bias toward the nominal grid.
  best=min(candidates,key=lambda i:float(weights[max(0,i-2):min(length,i+3)].mean())+0.025*abs(i-expected)/max(radius,1)*255)
  out.append(best)
 return out+[length]
def boxes(path):
 with Image.open(path) as im:
  a=np.asarray(im.getchannel('A'),dtype=np.float32)
  # Suppress translucent halos for boundary estimation.
  w=np.clip((a-205)/50,0,1)*255
  ys=cuts(w.mean(axis=1),2); result=[]
  for y0,y1 in zip(ys,ys[1:]):
   xs=cuts(w[y0:y1].mean(axis=0),5)
   result.extend((x0,y0,x1,y1) for x0,x1 in zip(xs,xs[1:]))
  return result
# Each sequence uses a body pose and fixed corner anchors. Small deformations
# keep the silhouette stable while adding breathing, stride and impact.
POSES=[
 (0,0,1,1,0), (0,-1,1.012,1.018,0), (0,-1,1,1.025,0), (0,0,1.008,1.01,0),
 (-2,-2,1,1,-2), (0,0,1.025,.985,1), (2,-2,1,1,2), (0,0,1.025,.985,-1),
 (-5,0,.98,1.02,-5), (-8,-1,.96,1.03,-8), (7,-2,1.04,.98,8), (2,0,1.01,1,3),
 (0,0,1,1,0), (-5,-1,.98,1.02,-4), (-3,0,1.02,.98,-5), (0,0,1,1,0)]
EDGE_CROPS={87:'146x192+0+0',137:'140x192+0+0',343:'164x192+28+0',447:'175x192+0+0'}
def clean_edges(sprite,cid,tmp):
 if cid not in EDGE_CROPS and cid!=138:return
 clean=tmp/'clean.png'
 if cid in EDGE_CROPS:
  run('magick',sprite,'-crop',EDGE_CROPS[cid],'+repage','-trim','+repage',clean)
 else:
  mask=tmp/'mask.png'; masked=tmp/'masked.png'
  run('magick',sprite,'-alpha','extract','-fill','black','-draw',
      'polygon 136,50 191,50 191,135 157,135 145,113 136,96',mask)
  run('magick',sprite,mask,'-compose','CopyOpacity','-composite','-trim','+repage',masked)
  clean=masked
 run('magick',clean,'-resize','176x176','-gravity','center','-background','none','-extent','192x192',sprite)
def warp(pose):
 dx,dy,sx,sy,lean=pose
 pairs=[(0,0,0,0),(191,0,191,0),(0,191,0,191),(191,191,191,191)]
 for x,y in [(48,40),(96,30),(144,40),(40,100),(96,95),(150,100),(53,163),(95,165),(140,163)]:
  height=(170-y)/140
  nx=96+(x-96)*sx+dx+lean*height
  ny=170+(y-170)*sy+dy
  pairs.append((x,y,round(nx,2),round(ny,2)))
 return ' '.join(f'{x},{y} {a},{b}' for x,y,a,b in pairs)
def build_one(sheet,slot,box,cid,tmp):
 x0,y0,x1,y1=box; sprite=ROOT/'assets/sprites'/f'{cid:03}.png'
 level='65%,95%' if sheet.name=='batch_44.png' else '45%,95%'
 run('magick',sheet,'-crop',f'{x1-x0}x{y1-y0}+{x0}+{y0}','+repage',
     '-channel','A','-level',level,'+channel','-trim','+repage',
     '-resize','176x176','-gravity','center','-background','none','-extent','192x192',sprite)
 clean_edges(sprite,cid,tmp)
 frames=[]
 for i,pose in enumerate(POSES):
  f=tmp/f'f{i:02}.png'
  if pose==(0,0,1,1,0): run('magick',sprite,f)
  else: run('magick',sprite,'-virtual-pixel','transparent','-filter','Lanczos',
            '-distort','Shepards',warp(pose),'+repage',f)
  frames.append(f)
 atlas=ROOT/'assets/animations'/f'{cid:03}.webp'
 run('magick','montage',*frames,'-tile','4x4','-geometry','192x192+0+0',
     '-background','none','-quality','86',atlas)
 return {'id':cid,'sheet':sheet.name,'slot':slot,'crop':[x0,y0,x1,y1]}
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--limit',type=int,default=500)
 ap.add_argument('--ids',type=int,nargs='+');args=ap.parse_args()
 data=json.loads((ROOT/'data/creatures.json').read_text()); mapping=[]
 cache={}
 jobs=[]
 for r in data[:args.limit]:
  if args.ids and r['id'] not in args.ids:continue
  sheet=ROOT/'assets/source'/f"batch_{r['sheet']:02}.png"
  if sheet not in cache: cache[sheet]=boxes(sheet)
  jobs.append((sheet,r['slot'],cache[sheet][r['slot']-1],r['id']))
 def worker(job):
  with tempfile.TemporaryDirectory() as td:
   return build_one(*job,pathlib.Path(td))
 with ThreadPoolExecutor(max_workers=4) as pool:
  for result in pool.map(worker,jobs):
   mapping.append(result)
   if result['id']%50==0: print('built',result['id'],flush=True)
 if not args.ids and args.limit==500:
  (ROOT/'data/crops.json').write_text(json.dumps(mapping,indent=2))
if __name__=='__main__': main()
