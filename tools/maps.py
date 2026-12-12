import requests,math,time,json,subprocess,shutil
from PIL import Image
import numpy as np
from pathlib import Path
base=Path(__file__).resolve().parents[1]/'src'/'maps'
cacheDir=base.parents[1]/'.factory'/'map-cache'
cacheDir.mkdir(parents=True,exist_ok=True)
req=requests.Session()
req.headers.update({'User-Agent':'Rosvokaupunki-local/1.0'})
cities=[('Helsinki',60.1699,24.9384),('Tampere',61.4978,23.761),('Turku',60.4508,22.267),('Oulu',65.012,25.47),('Kuopio',62.8924,27.678),('Jyväskylä',62.2426,25.747),('Heinola',61.205,26.034),('Lahti',60.9827,25.6569)]
for i,(name,lat,lon) in enumerate(cities):
 try:
  step=111320*math.cos(math.radians(lat))
  p=cacheDir/('osm'+(str(i) if i else '')+'.json')
  if not p.exists():
   time.sleep(2)
   bbox=','.join(str(round(x,6)) for x in [lon-530/step,lat-530/111320,lon+530/step,lat+530/111320])
   r=req.get('https://api.openstreetmap.org/api/0.6/map.json?bbox='+bbox,timeout=22);r.raise_for_status();p.write_bytes(r.content)
  data=json.loads(p.read_bytes())['elements']
  coords={e['id']:[round((e['lon']-lon)*step,1),round((e['lat']-lat)*111320,1)] for e in data if e['type']=='node'}
  streets=[];houses=[];water=[];trees=[]
  for e in data:
   t=e.get('tags',{})
   if e['type']=='node' and t.get('natural')=='tree':trees.append(coords[e['id']])
   if e['type']!='way':continue
   g=[coords[k] for k in e['nodes'] if k in coords]
   if len(g)<2:continue
   if 'building' in t and len(g)>3 and g[0]==g[-1] and t.get('building') not in ['roof','no']:
    houses.append([e['id'],t.get('building:levels',''),g[:-1]])
   elif 'highway' in t and t.get('area')!='yes' and t.get('tunnel')!='yes' and t['highway'] in 'trunk primary secondary tertiary unclassified residential service living_street pedestrian motorway primary_link secondary_link'.split():
    streets.append([t['highway'],t.get('name',''),g])
   elif t.get('natural')=='water' and g[0]==g[-1]:water.append(g)
  grid=[]
  for y in range(-600,601,20):
   row=[]
   for x in range(-600,601,20):
    u=(lon+x/step+180)/360*4096;v=(1-math.asinh(math.tan(math.radians(lat+y/111320)))/math.pi)/2*4096
    key=(int(u),int(v));f=cacheDir/('dem%d-%d.png'%key)
    if not f.exists():
     r=req.get('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/%d/%d.png'%key,timeout=12);r.raise_for_status();f.write_bytes(r.content)
    if key not in globals().setdefault('cache',{}):cache[key]=np.asarray(Image.open(f)).astype(float)
    rr,gg,bb=cache[key][int((v%1)*256),int((u%1)*256),:3];row.append(rr*256+gg+bb/256-32768)
   grid.append(row)
  grid=np.array(grid)
  for _ in range(3):
   a=np.pad(grid,1,mode='edge');grid=sum(a[j:j+61,k:k+61] for j in range(3) for k in range(3))/9
  print(name,len(streets),len(houses),len(trees),len(water),grid.min(),grid.max())
  destination=base/(str(i)+'.json')
  staged=cacheDir/(str(i)+'.staged.json')
  staged.write_text(json.dumps(dict(name=name,lat=lat,lon=lon,streets=streets,houses=houses,water=water,trees=trees,h=grid.round(2).flatten().tolist()),separators=(',',':'),ensure_ascii=False),encoding='utf8')
  node=Path.home()/'.unsloth'/'node'/'node.exe'
  subprocess.run([str(node) if node.is_file() else (shutil.which('node') or 'node'), 'tools/import-shops.cjs', str(i), str(p), str(staged)],cwd=base.parents[1],check=True)
  staged.replace(destination)
 except Exception as e:print(name,e)

