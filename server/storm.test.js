import assert from 'node:assert/strict';
import {simulation,accept} from './simulation.js';
const w=simulation(),p=w.join(1,'Test');
function send(action,f=0){
 p.cool=0;
 assert(accept(p,{seq:p.seq+1,f,s:0,yaw:0,run:true,action}));
 w.step();
}
send('stormToggle');send('stormBuy');assert(!p.ownsStorm);assert.equal(p.money,150);
p.money=6700;send('stormBuy');send('stormBuy');
assert.equal(p.money,33);assert.equal(p.outfit[0],'storm');
const copy=simulation(JSON.parse(JSON.stringify(w.save()))).join(1,'Test');
assert(copy.ownsStorm);assert.equal(copy.outfit[0],'storm');
send('',1);assert.equal(p.v,300/3.6);
send('stormToggle',1);assert.equal(p.v,5.8);
send('stormToggle');send('jump');assert(p.vz>7.5);
console.log('Storm ownership, balance, restore, running, toggle, jump OK');
