import assert from 'node:assert/strict';
import {simulation,accept} from './simulation.js';
const w=simulation(),t=w.town(0),a=w.join(1,'one'),b=w.join(2,'two');
for(let i=0;i<31;i++)assert.ok(w.town(i).start);
const send=(action='',f=0)=>({seq:a.seq+1,f,s:0,yaw:0,run:false,action});
for(const bad of [{money:10000},{x:1},{city:2},{f:5},{yaw:Infinity},{action:'admin'},{seq:9}])
 assert.equal(accept(a,{...send(),...bad}),false);
accept(a,send('gift'));w.step();assert.equal(a.money,150);
a.cool=0;a.earned=10;
const gift=send('gift');
assert.ok(accept(a,gift));assert.equal(accept(a,gift),false);
w.step();assert.equal(a.money,140);assert.equal(b.money,160);
const after=simulation(JSON.parse(JSON.stringify(w.save())));
assert.equal(after.join(1,'one').money,140);assert.equal(after.join(2,'two').money,160);
const p=t.actors.find(p=>p.role==='ped'),cop=t.actors.find(p=>p.role==='cop');
const {x,y}=t.start;
Object.assign(a,{x,y,cool:0});Object.assign(b,{x:x+1,y});
Object.assign(p,{x,y:y+1.3});Object.assign(cop,{x:x+8,y});
const cash=p.cash;
accept(a,send('rob'));accept(b,{...send('rob'),seq:1});
w.step();assert.equal(p.cash,0);assert.equal(a.money+b.money,300+cash);assert.equal(a.wanted,1);
assert.ok(w.frame(b).list.some(q=>q.id===1&&q.wanted===1));
Object.assign(cop,{x:x-1,y});w.step();assert.equal(a.wanted,0);assert.equal(a.money,140+cash-55);
Object.assign(b,{x,y:y+.71});accept(a,send('',1));w.step();assert.equal(a.y,y);
a.cool=0;accept(a,send('bike'));w.step();assert.equal(a.money,140+cash-55-80);
const bike=t.actors.find(q=>q.owner===1);assert.ok(bike);
a.cool=0;accept(a,send('bike'));w.step();assert.equal(t.actors.filter(q=>q.owner===1).length,1);
const game=simulation(),u=game.join(100,'test');
assert(!accept(u,{seq:1,f:0,s:0,yaw:0,run:false,action:['wear',0,0,0,1,1,1,'bad']}));
const craft=['car',1,111,222,333,444,2,'f'.repeat(1024)],wear=['wear',2,1,0,444,555,666,'a'.repeat(1024)];
function create(action){
 u.cool=0;assert(accept(u,{seq:u.seq+1,f:0,s:0,yaw:0,run:false,action}));game.step()
}
create(craft);assert.equal(u.money,150);
create('spa');assert(u.spa);create(craft);assert.equal(u.money,150);
const friend=game.join(101,'friend');
accept(friend,{seq:1,f:0,s:0,yaw:0,run:false,action:'spa'});game.step();
assert(game.frame(u).list.some(q=>q.id===101));
for(const i of [3,4,5]){
 create('floor'+i);assert.equal(u.deck,i);assert.equal(game.frame(u).list.length,0);
}
create('floor2');assert(game.frame(u).list.some(q=>q.id===101));
u.x=21;u.y=.7;create(craft);assert.equal(u.money,30);
create(craft);assert.equal(u.money,30);
create(wear);assert.deepEqual(game.frame(u).self.outfit,wear);
const suit=['suit',49,0,0,0xff8844,0,0,'b'.repeat(1024)];
create(suit);assert.deepEqual(game.frame(friend).list.find(q=>q.id===100).outfit,suit);
const rebuilt=simulation(JSON.parse(JSON.stringify(game.save())));
const restored=rebuilt.join(100,'test');
assert.deepEqual(restored.outfit,suit);
assert.deepEqual(rebuilt.frame(restored).list.find(q=>q.kit).kit,craft);
console.log('Workshop range, pricing, outfit and car restoration OK');
console.log('31 maps, invalid inputs, replay, money conservation, save, robbery, police fine, collision and ownership OK');
