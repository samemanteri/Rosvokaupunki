import {simulation,accept} from './simulation.js';
import assert from 'node:assert/strict';
const w=simulation(),t=w.town(0),p=w.join(11,'Wall');
p.money=6667;
let yaw=0;
function step(action=''){
 assert(accept(p,{seq:p.seq+1,f:1,s:0,yaw,run:true,action}));w.step();
}
step('hero4');p.cool=0;
let spot;
outer:for(let x=-80;x<80;x++)for(let y=-80;y<80;y++)if(!t.blocked(x,y,.34)){
 for(yaw=0;yaw<6.28;yaw+=.34){
 const wall=stormRules.wallAt({x,y},yaw,t.nearby,t.height(x,y));
 if(wall&&wall.top>7){spot={x,y};break outer}
 }}
assert(spot);Object.assign(p,spot);
for(let i=0;i<15;i++)step();
assert(p.wall&&p.z>2.9);step('jump');assert(!p.wall&&p.vz>6);
Object.assign(p,{...spot,z:0,vz:0,wallKick:0});
step();assert(p.wall);const top=p.wall.top;
for(let i=0;i<500&&p.wall;i++)step();
assert(!p.wall&&p.z>top-.3);console.log('Wall jump and roof limit OK');
