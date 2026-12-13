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
 const shot=name=>p.screenshot({path:'tasks/luksustallit/after/'+name+'.png'});
 const key=k=>p.keyboard.press(k);
 const click=id=>p.click('#'+id);
 await p.evaluate(()=>{player.money=8000;property.vehicles.car=0xff8020;property.wear.car=newRideCondition()});
 await key('k');await click('lot-shop');await click('site-1');await click('lot-buy');
 await p.getByRole('button',{name:'Luksus',exact:true}).click();
 await p.getByRole('button',{name:'Hovi',exact:true}).click();
 await shot('shop');await click('lot-build');await click('lot-confirm');
 await p.waitForFunction(()=>!paused&&property.plots[0].model===65);
 await shot('house');
 await p.evaluate(()=>{
 const lot=level.userData.lots[0], q=lotPoint(lot,lot.door.plan.w*.305,lot.door.plan.d/2+3.4);
 const c=ownedRide('car',q.x,q.y,lot.angle+PI,'player');
 Object.assign(player,q,{inCar:c,heading:c.heading});cam.yaw=c.heading;
 });
 await key('f');await p.waitForFunction(()=>property.plots[0].parked==='car'&&!player.inCar);
 await p.reload();await wait();
 assert.ok(await p.evaluate(()=>villaBay()?.deed.parked==='car'));
 await key('f');await p.waitForFunction(()=>player.inCar?.owned&&!property.plots[0].parked);
 await shot('out');
 await key('f');await p.waitForFunction(()=>!!property.plots[0].parked);
 await key('k');await click('summon-car');await p.waitForFunction(()=>!paused);
 assert.ok(await p.evaluate(()=>!property.plots[0].parked&&cars.filter(c=>c.owned).length===1));
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
