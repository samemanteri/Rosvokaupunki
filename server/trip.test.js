import assert from 'node:assert/strict';
import {simulation,accept} from './simulation.js';
const w=simulation(),p=w.join(1,'Sky'),peer=w.join(2,'Peer');
function input(action='',lift=0,f=0){
 return accept(p,{seq:p.seq+1,f,s:0,yaw:0,run:lift===1,action,lift});
}
function send(action='',lift=0,f=0){
 assert(input(action,lift,f));w.step();
}
function wait(n){while(n--)send()}
send('planet1');assert(!p.trip);
for(let i=0;i<7;i++){
 for(const a of [p,peer])Object.assign(a,{ownsStorm:true,outfit:['storm',0,0,0,0x142954,0,0],z:1600,flying:true});
 send('planet'+i);assert.equal(p.trip.id,i);
 assert(!w.frame(peer).list.some(a=>a.id===p.id));
 const tell=action=>accept(peer,{seq:peer.seq+1,f:0,s:0,yaw:0,run:false,action,lift:0});
 tell('planet'+i);wait(125);assert(w.frame(peer).list.some(a=>a.id===p.id));
 send('stormFly');wait(105);assert(!p.trip.fly);
 send('',0,1);assert(p.trip.y>0);send('jump');assert(p.trip.z>0);wait(100);
 send('stormFly');assert(p.trip.fly&&p.trip.z>0);
 for(let j=0;j<600;j++)send('',0,1);
 assert(p.trip.y<=(i<3?175:48));tell('earth');send('earth');assert(!p.trip&&!peer.trip);
}
console.log('All seven trips OK');
send('planet2');wait(130);
for(let i of [7,0,1,2,3,4,5,6,7]){
 for(let j=0;j<160;j++)send('',1);
 function steer(angle){
  assert(accept(p,{seq:p.seq+1,f:1,s:0,yaw:angle,run:false,action:'',lift:0}));w.step();
 }
 const prev=p.trip.id;
 for(let j=0;j<30;j++)steer(stormRules.bearings[i]);
 steer(1.7);assert.equal(p.trip.lock,0);assert.equal(p.trip.id,prev);
 for(let j=0;j<44;j++)steer(stormRules.bearings[i]);
 assert.equal(p.trip.id,i);wait(125);send('stormFly');wait(105);assert(!p.trip.fly);
 send('',0,1);assert(p.trip.y>0);send('stormFly');
}
for(let j=0;j<160;j++)send('',1);
for(let j=0;j<44;j++){assert(accept(p,{seq:p.seq+1,f:1,s:0,yaw:2.78,run:false,action:'',lift:0}));w.step()}
assert(!p.trip);console.log('direct routes OK');