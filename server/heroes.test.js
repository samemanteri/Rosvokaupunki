import assert from 'node:assert/strict';
import {simulation,accept} from './simulation.js';
const w=simulation(),p=w.join(1,'Sky'),peer=w.join(2,'Peer');
function send(action){
 p.cool=0;
 assert(accept(p,{seq:p.seq+1,f:0,s:0,yaw:0,run:false,action}));w.step();
}
send('hero1');assert(!p.outfit);
p.money=20001;
for(let i=1;i<=3;i++){
 send('hero'+i);
 assert.equal(w.frame(peer).list.find(q=>q.id===p.id).outfit[1],i);
 send('stormToggle');send('stormToggle');
 assert.equal(p.outfit[1],i);
 assert.equal(p.money,20001-i*6667);
}
assert.deepEqual(simulation(JSON.parse(JSON.stringify(w.save()))).join(1,'Sky').heroes,[1,2,3]);
send('power2');assert(p.effects[2]-w.save().tick/30>13.9);
send('hero1');let ice=0;
stormRules.cast(p,4,0,[{role:'traffic',x:p.x+22,y:p.y,affect(i,d){ice=d}}]);assert.equal(ice,10);
send('hero2');send('power8');assert(p.vz>20);
console.log('Hero perks, ownership and sync OK');
const game=simulation(),a=game.join(17,'Size'),b=game.join(18,'Observer');
function use(action){
 a.cool=0;assert(accept(a,{seq:a.seq+1,f:0,s:0,yaw:0,run:false,action}));game.step();
}
a.money=6667;
use('resize');assert(!a.sizeIndex);
const previous=['suit',1,0,0,123,0,0];a.outfit=previous;
use('hero4');assert.equal(a.money,0);
for(const size of [1,2,3,0]){
 use('resize');assert.equal(game.frame(b).list.find(q=>q.id===a.id).sizeIndex,size);
}
use('stormToggle');assert.deepEqual(a.outfit,previous);use('stormToggle');assert.equal(a.outfit[1],4);
console.log('Koko, peer, prior suit OK');
