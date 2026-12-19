const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1024,height:850}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.route('**/*',r=>r.request().url()==='https://game.test/'?r.fulfill({path:'index.html'}):r.abort());
 await p.goto('https://game.test/');
 const wait=()=>p.waitForFunction(()=>ready && clock>0.01);
 await wait();
 p.setDefaultTimeout(35000);
 const shot=name=>p.screenshot({path:'tasks/kartano/after/'+name+'.png'});
 const key=k=>p.keyboard.press(k);
 const click=id=>p.click('#'+id);
 await p.evaluate(()=>{player.money=8000;property.collection['base-car']=property.vehicles.car=0xff8020;property.wear.car=newRideCondition()});
 await key('k');await click('lot-shop');await click('site-1');await click('lot-buy');
 await p.getByRole('button',{name:'Luksus',exact:true}).click();
 await p.getByRole('button',{name:'Hovi',exact:true}).click();
 await shot('shop');await click('lot-build');await click('lot-confirm');
 await p.waitForFunction(()=>!paused&&property.plots[0].model===65);
 await p.evaluate(()=>{const p=level.userData.lots[0];Object.assign(player,lotPoint(p,p.door.plan.w*.305,p.door.plan.d/2+1.6))});
 await key('f');await p.waitForFunction(()=>room?.garage);
 assert(await p.evaluate(()=>!roomScene.getObjectByName('garage-ride')));
 await key('f');await p.waitForFunction(()=>!room);
 await p.evaluate(()=>{
 const lot=level.userData.lots[0], q=lotPoint(lot,lot.door.plan.w*.305,lot.door.plan.d/2+3.4);
 const c=ownedRide('car',q.x,q.y,lot.angle+PI,'player');
 Object.assign(player,q,{inCar:c,heading:c.heading});cam.yaw=c.heading;
 });
 await key('f');await p.waitForFunction(()=>property.plots[0].parked==='car'&&!player.inCar);
 await p.reload();await wait();
 assert.ok(await p.evaluate(()=>villaBay()?.deed.parked==='car'));
 assert(await p.evaluate(()=>{
   const {p,plan}=villaBay();
   return [0,plan.w*.305].every(u=>{
     const q=lotPoint(p,u,plan.d/2+3.4);
     return blocksEntrance(q.x,q.y)&&!cars.some(c=>!c.owned&&c.ctrl==='parked'&&dist(q,c)<4);
   });
 }));
 await key('f');await p.waitForFunction(()=>room?.garage);
 await shot('garage-room');
 await p.evaluate(()=>{Object.assign(player,{x:3.55,y:-1.6,heading:PI/2});cam.yaw=PI/2;cam.reach=null;updateCamera(0)});
 await shot('koti-door');
 await key('f');assert(await p.evaluate(()=>room?.plan?.villa&&passageNear()&&!roomBlocked(player.x,player.y)));
 await p.reload();await wait();
 assert(await p.evaluate(()=>room?.plan?.villa&&passageNear()&&!!roomScene.getObjectByName('garage-passage')));
 await key('f');assert(await p.evaluate(()=>room?.garage&&passageNear()&&!roomBlocked(player.x,player.y)&&!!roomScene.getObjectByName('garage-ride')));
 await key('t');await p.waitForSelector('#style-save');
 await p.selectOption('#style-spokes','8');
 await p.selectOption('#style-sidewall','white');
 for(const [k,v] of Object.entries({body:'#1949ac',door:'#a52833',stripe:'#ffda66',light:'#44ffcd',rubber:'#282035'}))await p.fill('#style-'+k,v);
 for(const [key,n] of Object.entries({body:11,door:1,rim:4,rubber:10,stripe:6,light:7}))await p.selectOption('#coat-'+key,String(n));
 await shot('tuning');await click('style-save');
 assert(await p.evaluate(()=>property.styles['base-car'].door===0xa52833));
 assert(await p.evaluate(()=>!!roomScene.getObjectByName('garage-ride')&&roomBlocked(0,0)&&!roomBlocked(player.x,player.y)));
 await p.reload();await wait();
 assert(await p.evaluate(()=>room?.garage&&!!roomScene.getObjectByName('garage-ride')));
 await key('e');await p.waitForFunction(()=>player.inCar?.owned&&!property.plots[0].parked);
 assert(await p.evaluate(()=>property.finishes['base-car']===11&&Object.keys(property.styles['base-car'].coats).length===5&&player.inCar.body.children.some(o=>o.name==='garage-style'&&o.material.customProgramCacheKey()==='ride-paint-1')));
 assert(await p.evaluate(()=>player.inCar.paint===0x1949ac&&!!player.inCar.body.getObjectByName('garage-style')));
 await shot('out');
 await key('f');await p.waitForFunction(()=>!!property.plots[0].parked);
 await key('k');await click('summon-car');await p.waitForFunction(()=>!paused);
 assert.ok(await p.evaluate(()=>!property.plots[0].parked&&cars.filter(c=>c.owned).length===1));
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
