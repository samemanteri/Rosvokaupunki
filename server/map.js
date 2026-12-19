import {readFileSync} from 'node:fs';
const {sin,cos,atan2,abs,min,max,hypot,floor,PI}=Math,TAU=2*PI,clamp=(v,l,h)=>max(l,min(h,v)),mix=(a,b,t)=>a+(b-a)*t;
function prng(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export const presets=Array.from({length:8},(_,i)=>JSON.parse(readFileSync(new URL('../src/maps/'+i+'.json',import.meta.url))));
const newDistricts=[
  'Lumivaara','Kuusirinne','Kaarila','Tunturila','Hallala','Kivikoski','Saarentaus',
  'Kultala','Rautala','Kallioharju','Metsälä','Vesilinna','Ruukki','Koivula',
  'Harjula','Tiililä','Länsikallio','Pajala','Merituuli','Aaltola','Aurinkola','Majakka','Satamala'
];
function makeDistrict(name,index){
  const rand=prng(718203+index*7919),streets=[],houses=[],trees=[],water=[],lots=[],h=[];
  const terrain=index%5, density=[.58,.71,.87,.94,.65][terrain];
  const phase=rand()*6.28, amplitude=[17,10,5,3,7][terrain];
  for(let j=-30;j<=30;j++)for(let i=-30;i<=30;i++)
    h.push(amplitude*(sin(i*.139+phase)*cos(j*.158)+.24*sin(.27*j+.11*i+phase)));
  const count=8+2*(index%3),mid=count/2;
  const nodes=Array.from({length:count+1},(_,x)=>Array.from({length:count+1},(_,y)=>{
    const bend=(i,j)=>i===0||i===count||i===mid?0:Math.round(15*sin(j*.64+i*.19+phase)+rand()*12-6);
    return [Math.round((x-mid)*1040/count)+bend(x,y),Math.round((y-mid)*1040/count)+bend(y,x)];
  }));
  const names=['Pihlaja','Puro','Aamu','Tähti','Koulu','Kirkko','Kauppa','Ranta','Paja','Kivi','Puisto','Asema','Torni'];
  for(let i=0;i<=count;i++)for(const north of [true,false]){
    const line=north?nodes[i]:nodes.map(col=>col[i]);
    streets.push([i===mid?'primary':i%3?'residential':'secondary',
      i===mid?(north?'Keskuskatu':'Valtatie'):names[(i+index)%names.length]+(north?'tie':'katu'),line]);
  }
  const slots=[[mid,mid],[mid-2,mid+1],[mid+1,mid-2]];
  let id=700000000+index*10000;
  for(let i=0;i<count;i++)for(let j=0;j<count;j++){
    const a=nodes[i][j],b=nodes[i+1][j],c=nodes[i+1][j+1],d=nodes[i][j+1];
    const point=(u,v)=>[0,1].map(k=>mix(mix(a[k],b[k],u),mix(d[k],c[k],u),v));
    const lot=slots.findIndex(([x,y])=>x===i&&y===j);
    if(lot>=0){
      lots[lot]=[...point(.5,.5),2,streets[2*j+1][1]];
      continue;
    }
    const park=rand()>density;
    if(park){
      if(rand()<(terrain===4 ? .78:.27)){
        const pool=Array.from({length:18},(_,t)=>point(.5+.32*cos(t*TAU/18),.5+.29*sin(t*TAU/18)));
        water.push([...pool,pool[0]]);
      }
      for(let t=0;t<22;t++)trees.push(point(.13+rand()*.74,rand()<.5 ? .14:.86));
      continue;
    }
    const inset=12*count/1040;
    for(const east of [false,true])for(const north of [false,true]){
      const w=.13+rand()*.18,depth=.13+rand()*.17;
      const x=east?1-inset-w:inset,y=north?1-inset-depth:inset;
      const floors=1+floor(rand()*(terrain===3?14:terrain===0?3:7));
      houses.push([id++,String(floors),[point(x,y),point(x+w,y),point(x+w,y+depth),point(x,y+depth)]]);
    }
    trees.push(point(.5,.5));
  }
  return {name,fictional:true,lat:-71-index*.01,lon:-151-index*.01,h,streets,houses,trees,water,lots};
}
presets.push(...newDistricts.map(makeDistrict));
const districtCols=5,districtRows=7;
const districtOrder=[
  null,8,9,10,null,
  11,12,3,4,13,
  14,15,5,6,16,
  17,18,1,7,19,
  20,21,2,0,22,
  23,24,25,26,27,
  null,28,29,30,null
];

export function layout(world){let roads,edges,buildings,grid;
function inside(g, x, y) {
  let hit = false;
  for (let i = 0, j = g.length - 1; i < g.length; j = i++) {
    const [a, b] = g[i],
      [c, d] = g[j];
    if (b > y != d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
}
function segment(x, y, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return hypot(x - a[0] - dx * t, y - a[1] - dy * t);
}
function boundary(b, x, y) {
  let d = Infinity,
    g = b.g;
  for (let i = 0; i < g.length; i++) d = min(d, segment(x, y, g[i], g[(i + 1) % g.length]));
  return d;
}
function indexBlock(b) {
  for (let i = floor((b.x0 - 7) / 25); i <= floor((b.x1 + 7) / 25); i++)
    for (let j = floor((b.y0 - 7) / 25); j <= floor((b.y1 + 7) / 25); j++) {
      let k = i * 10000 + j;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(b);
    }
}
function nearby(x, y) {
  return grid.get(floor(x / 25) * 10000 + floor(y / 25)) || [];
}
function blocked(x, y, r = 0.34) {
  if (max(abs(x), abs(y)) > 502) return true;
  for (const b of nearby(x, y)) {
    if (b.broken) continue;
    if (x < b.x0 - r || x > b.x1 + r || y < b.y0 - r || y > b.y1 + r) continue;
    if (b.radius ? hypot(x - b.x, y - b.y) < b.radius + r : inside(b.g, x, y) || boundary(b, x, y) < r)
      return true;
  }
  return false;
}

function sampleDEM(x, y) {
  let a = x / 20 + 30,
    b = y / 20 + 30,
    u = min(59, floor(a)),
    v = min(59, floor(b)),
    i = v * 61 + u,
    h = world.h;
  if (!h) return 8 * sin(x / 110 + world.lon) * cos(y / 126) + 4 * sin((x + y) / 88);
  return mix(mix(h[i], h[i + 1], a - u), mix(h[i + 61], h[i + 62], a - u), b - v) - h[1860];
}

function roadWidth(type) {
  return (
    {
      service: 4,
      pedestrian: 4.7,
      living_street: 5.2,
      residential: 6.7,
      primary: 9,
      secondary: 8,
      trunk: 10,
      motorway: 10,
    }[type] || 7.2
  );
}
function planStreets() {
  roads = [];
  edges = new Map();
  function add(a, b) {
    let k = a.join();
    if (!edges.has(k)) edges.set(k, []);
    edges.get(k).push(b);
  }
  for (const [type, name, g] of world.streets)
    for (let i = 1; i < g.length; i++) {
      const a = g[i - 1],
        b = g[i],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = hypot(dx, dy);
      if (len < 0.2 || len > 650 || max(...a.map(abs), ...b.map(abs)) > 590) continue;
      let r = {
        a,
        b,
        type,
        name,
        len,
        w: roadWidth(type),
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        angle: atan2(dx, dy),
      };
      roads.push(r);
      if (type !== 'pedestrian') {
        add(a, b);
        add(b, a);
      }
    }
  if (!roads.length) throw Error('Ei kulkukelpoisia katuja');
}

function footprints() {
  buildings = [];
  grid = new Map();
  for (let [id, n, g] of world.houses) {
    if (g.length < 3 || g.some((p) => max(abs(p[0]), abs(p[1])) > 750)) continue;
    const xs = g.map((p) => p[0]),
      ys = g.map((p) => p[1]),
      x0 = min(...xs),
      x1 = max(...xs),
      y0 = min(...ys),
      y1 = max(...ys);
    if ((x1 - x0) * (y1 - y0) < 12) continue;
    const levels = clamp(parseInt(n) || ((x1 - x0) * (y1 - y0) < 95 ? 1 : 2 + (id % 5)), 1, 24);
    let b = { id, g, x0, x1, y0, y1, levels };
    buildings.push(b);
    indexBlock(b);
  }
}
function coverBushes(){
  const sites=[],rng=prng(8317+floor(world.lat*10000));
  const candidates=roads.filter(r=>r.len>12);
  for(let i=0;i<1400&&sites.length<175&&candidates.length;i++){
    const r=candidates[floor(rng()*candidates.length)],along=(rng()-.5)*(r.len-6);
    const offset=(rng()<.5?-1:1)*(r.w/2+4.4+rng()*3);
    const x=r.x+along*sin(r.angle)+offset*cos(r.angle);
    const y=r.y+along*cos(r.angle)-offset*sin(r.angle);
    if(max(abs(x),abs(y))>490||blocked(x,y,1.65)||sites.some(b=>hypot(b.x-x,b.y-y)<9))continue;
    if(roads.some(s=>abs(x-s.x)+abs(y-s.y)<s.len+s.w+8&&segment(x,y,s.a,s.b)<s.w/2+3.1))continue;
    if(world.water.some(g=>inside(g,x,y)))continue;
    sites.push({x,y});
  }
  return sites;
}
function inBush(p,sites){
  return !p.spa&&!p.inCar&&(!p.kind||p.kind==='foot')&&!p.jumpY&&!p.z&&
    (p.stance===1||p.stance===2)&&sites.some(b=>(b.x-p.x)**2+(b.y-p.y)**2<=1);
}

function spawnPoint() {
  let candidates = roads.filter((r) => r.w >= 6.5 && r.len > 13).sort((a, b) => score(a) - score(b));
  function score(r) {
    return hypot(r.x, r.y) - min(r.len, 55) * 0.32 + (r.name ? 0 : 45) + (r.type === 'residential' ? 0 : 5);
  }
  for (let r of [...candidates, ...roads]) {
    if (hypot(r.x, r.y) > 425 || blocked(r.x, r.y, 1.3)) continue;
    for (let sign of [1, -1]) {
      let a = r.angle + (sign < 0 ? PI : 0);
      let x = r.x,
        y = r.y;
      if ([1, 4, 7, -2, -5].some((d) => blocked(x + sin(a) * d, y + cos(a) * d, 0.55))) continue;
      return { x, y, heading: a };
    }
  }
  return { x: 0, y: 0, heading: 0 };
}

function neighbour(dx,dy){
  const i=districtOrder.indexOf(presets.indexOf(world));
  if(i<0)return null;
  // Continue around the same row or column, skipping unoccupied corners.
  const col=i%districtCols,row=floor(i/districtCols);
  for(let n=1;n<(dx?districtCols:districtRows);n++){
    const x=(col+dx*n+districtCols)%districtCols;
    const y=(row-dy*n+districtRows)%districtRows;
    const id=districtOrder[y*districtCols+x];
    if(id!=null)return presets[id];
  }
  return null;
}


planStreets(); footprints();const sky=(x,y)=>nearby(x,y).reduce((h,b)=>b.levels&&inside(b.g,x,y)?max(h,sampleDEM(x,y)+b.levels*3.45+5):h,sampleDEM(x,y)+18);const roof=(x,y,r,h)=>nearby(x,y).some(b=>b.levels&&inside(b.g,x,y)&&sampleDEM(x,y)+b.levels*3.45+1>=h);return {sky,roof,nearby,bushes:coverBushes(),inBush,blocked,height:sampleDEM,roads,start:spawnPoint(),next:(dx,dy)=>presets.indexOf(neighbour(dx,dy))}}