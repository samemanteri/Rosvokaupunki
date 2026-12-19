// Share deterministic geometry with the web game, without loading WebGL in Node.
const fs=require('fs');
function part(file,start,end){
 const src=fs.readFileSync('src/'+file+'.js','utf8');
 const i=src.indexOf(start),j=src.indexOf(end,i);
 if(i<0||j<0)throw Error(file);
 return src.slice(i,j);
}
fs.writeFileSync('server/map.js',[
"import {readFileSync} from 'node:fs';",
"const {sin,cos,atan2,abs,min,max,hypot,floor,PI}=Math,TAU=2*PI,clamp=(v,l,h)=>max(l,min(h,v)),mix=(a,b,t)=>a+(b-a)*t;",
part('core','function prng','let rand ='),
"export const presets=Array.from({length:8},(_,i)=>JSON.parse(readFileSync(new URL('../src/maps/'+i+'.json',import.meta.url))));",
part('travel','const newDistricts','function neighbour'),
"export function layout(world){let roads,edges,buildings,grid;",
part('core','function inside','function nearestBuilding'),
part('terrain','function sampleDEM','function buildRelief'),
part('terrain','function roadWidth','// Poly Haven'),
part('city','function footprints','function buildings3D').replace(/    if .*ShapeUtils.*\n/,''),
part('travel','function spawnPoint','function streetModel'),
part('travel','function neighbour','function districtEntry'),
"planStreets(); footprints();const sky=(x,y)=>nearby(x,y).reduce((h,b)=>b.levels&&inside(b.g,x,y)?max(h,sampleDEM(x,y)+b.levels*3.45+5):h,sampleDEM(x,y)+18);const roof=(x,y,r,h)=>nearby(x,y).some(b=>b.levels&&inside(b.g,x,y)&&sampleDEM(x,y)+b.levels*3.45+1>=h);return {sky,roof,bushes:coverBushes(),inBush,blocked,height:sampleDEM,roads,start:spawnPoint(),next:(dx,dy)=>presets.indexOf(neighbour(dx,dy))}}"
].join('\n'));
