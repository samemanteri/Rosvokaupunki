import {simulation,accept} from './simulation.js';
import assert from 'node:assert/strict';
const w=simulation(),p=w.join(1,'A'),b=w.join(2,'B');
const send=(a,action)=>{assert(accept(a,{seq:a.seq+1,f:0,s:0,yaw:0,run:false,action,lift:0}));w.step()};
send(p,'sprayPaint');assert.equal(w.frame(b).marks.length,0);
send(p,'tool100');send(b,'tool101');send(p,'sprayPaint');
assert.equal(w.frame(b).marks.length,1);
b.x=p.x;b.y=p.y-.5;send(b,'waterJet');assert.equal(w.frame(p).marks.length,0);
console.log('Shared street OK')
