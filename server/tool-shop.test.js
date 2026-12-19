import {simulation,accept} from './simulation.js';
import assert from 'node:assert/strict';
const w=simulation(),p=w.join(1,'Test');
const send=action=>accept(p,{seq:p.seq+1,f:0,s:0,yaw:0,run:false,action,lift:0});
assert.equal(stormRules.toolPrices.length,102);
assert(!send('tool35'));
for(const action of ['tool6','tool6','tool0']){assert(send(action));w.step()}
assert.equal(p.money,30);assert.deepEqual(w.frame(p).self.tools,[6]);
const world=simulation(JSON.parse(JSON.stringify(w.save()))),q=world.join(1,'Test');
assert.equal(q.money,30);assert.deepEqual(world.frame(q).self.tools,[6]);console.log('Online purchase OK');
