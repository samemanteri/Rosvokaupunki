const fs=require('fs'),assert=require('node:assert/strict');
const motion=fs.readFileSync('src/motion.js','utf8');
const models=fs.readFileSync('src/fleet.js','utf8').split('function applyFinish')[0];
const {max,min,sin,cos,abs,hypot,atan2}=Math;
const lakeDepth=()=>0,cars=[],peds=[],keys={},player={},clamp=(v,l,h)=>max(l,min(h,v)),mix=(a,b,t)=>a+(b-a)*t,damp=()=>1;
let limiter=false,limitKmh=40;
const driveAxis=()=>keys.KeyW?1:0,sideAxis=()=>0,traction=()=>0,tyrePrints=()=>{},hull=()=>false,height=()=>0,hasPart=(c,k)=>k==='engine'&&c.tuned;
eval(models+motion.slice(motion.indexOf('function carMaxKmh'),motion.indexOf('function autoStep'))+`
for(const model of [null,...allRides.filter(m=>m.kind==='car')])for(const tuned of [false,true]){
 const c={kind:'car',model,tuned,x:0,y:0,speed:0,heading:0,slip:0,steer:0,roll:0};
 keys.KeyW=true;keys.Space=false;limiter=false;
 const run=n=>{for(let i=0;i<n*90;i++)drive(c,1/90)};
 run(20);
 assert(Math.abs(c.speed*3.6-carMaxKmh(model)*(tuned&&!model?.hakker&&!model?.infinity?1.2:1))<.1);
 if(!model||model.special===0||model.special===3)console.log(model?.title,tuned,c.speed*3.6);
 limiter=true;run(model?.infinity?11:model?.hakker?9:7);assert(Math.abs(c.speed*3.6-40)<.1);
 keys.KeyW=false;keys.Space=true;run(2);assert.equal(c.speed,0);
}
`);
