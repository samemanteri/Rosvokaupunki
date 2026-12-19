import assert from 'node:assert/strict';
import {accept,simulation} from './simulation.js';
const s=simulation(),p=s.join(1,'one'),b=s.join(2,'two');
const send=(action,f=0)=>accept(p,{seq:p.seq+1,f,s:0,yaw:0,run:false,action});
const peer=()=>s.frame(b).list.find(o=>o.id===1);
assert(!send('emote130'));
for(let i=0;i<130;i++){
 assert(send('emote'+i));s.step();assert.equal(peer().emote,i);
 for(let j=0;j<90;j++)s.step();
 assert.equal(peer().emote,undefined);
}
assert(send('emote0'));s.step();send('',1);s.step();assert.equal(peer().emote,undefined);
console.log('130 gestures shared, invalid choice rejected, timeout and movement OK');
