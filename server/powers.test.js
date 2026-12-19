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
assert(!input('power12'));assert(!input('',2));
send('stormFly');assert(!p.flying);wait(15);
p.money=6667;send('stormBuy');wait(15);send('stormFly');wait(15);
assert(p.flying&&p.z>=3);
assert(w.frame(peer).list.find(q=>q.id===p.id).flying);
send('flipW');assert.equal(w.frame(peer).list.find(q=>q.id===p.id).flip.key,'W');
wait(27);assert(!w.frame(peer).list.find(q=>q.id===p.id).flip);
for(let i=0;i<290;i++)send('',1);
assert.equal(p.z,2400);
send('stormFly');wait(360);assert(!p.flying&&!p.z);
send('power1');const end=p.effects[1];wait(6);send('power1');assert.equal(p.effects[1],end);
for(let i=0;i<12;i++){
 const a={x:0,y:0,wanted:2,z:0};
 let affected=0;
 const actors=['cop','traffic','ped'].map(role=>({x:1,y:0,role,affect(){affected++}}));
 assert.equal(stormRules.cast(a,i,10,actors),stormRules.list[i][0]);
 if(i>=3&&i<=5)assert.equal(affected,1);
 if(i===6)assert.equal(a.wanted,1);
 if(i===8)assert.equal(a.vz,15);
 assert(a.recharge[i]>10);
 assert.match(stormRules.cast(a,i,11,actors),/latautuu/);
}
const roof={flying:true,z:22,landing:true};
for(let i=0;i<90;i++)stormRules.fly(roof,-1,1/30,18);
assert.equal(roof.z,18);
console.log('12 powers, cooldowns, roof, flight, peer, landing, validation OK');
