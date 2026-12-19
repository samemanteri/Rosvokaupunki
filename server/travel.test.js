import assert from 'node:assert/strict';
import {simulation,accept} from './simulation.js';
const w=simulation(),t=w.town(0),p=w.join(91,'traveller');
t.actors=[];t.blocked=()=>false;
function step(f,yaw,action=''){
 assert(accept(p,{seq:p.seq+1,f,s:0,yaw,run:false,action}));w.step();
}
Object.assign(p,{x:490,y:0,job:[470,0]});
step(0,0);assert.equal(p.city,0);
step(1,-Math.PI/2);assert.equal(p.city,0);
p.wanted=1;p.heat=120;step(1,Math.PI/2);assert.equal(p.city,0);
p.wanted=0;step(1,Math.PI/2);assert.equal(p.city,t.next(1,0));
assert.equal(w.frame(p).self.meters,20);
const saved=simulation(JSON.parse(JSON.stringify(w.save())));
assert.equal(saved.frame(saved.join(91,'traveller')).self.meters,20);
step(0,0,'work');assert.equal(p.money,150);
p.cool=0;p.x+=41;step(0,0,'work');assert.equal(p.money,185);assert.equal(p.job,null);
console.log('Stationary, inward, wanted, outward, saved delivery and payout OK');
