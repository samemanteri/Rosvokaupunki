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

 const len=await p.evaluate(()=>{
   const lot=level.userData.lots[0],end=level.getObjectByName('front-walk-'+lot.id).userData.end;
   const a=lot.angle+PI;
   Object.assign(player,lotPoint(lot,0,end-.3),{heading:a});cam.yaw=a;cam.pitch=.32;cam.reach=null;updateCamera(0);
   return end-lot.door.plan.d/2;
 });
 console.log('Path length',len);await shot('walkway');
 await p.evaluate(()=>{book.prefs.hour=0;book.prefs.freeze=true;book.prefs.weather='sun'});
 await p.waitForFunction(()=>level.userData.pathGlows[0].opacity>.8);
 await shot('walk-night');
 assert(await p.evaluate(()=>{
   keys.KeyW=true;for(let i=0;i<850&&!entrance();i++)step(1/90);release();
   return entrance()===level.userData.lots[0].door;
 }));
 await key('f');assert(await p.evaluate(()=>room?.plan?.villa));
 await p.reload();await wait();assert(await p.evaluate(()=>!!level.getObjectByName('front-walk-'+level.userData.lots[0].id)));
 await key('f');
 const result=await p.evaluate(()=>{
   const lot=level.userData.lots[0],plan=lot.door.plan;
   const q=lotPoint(lot,plan.w*.305,lot.driveEnd),a=lot.angle+PI;
   const c=ownedRide('car',q.x,q.y,a,'player','base-car');
   Object.assign(player,q,{inCar:c,heading:a});cam.yaw=a;
   keys.KeyW=true;for(let i=0;i<220&&dist(c,lot)>plan.d/2+5.6;i++)step(1/90);
   release();keys.Space=true;for(let i=0;i<50;i++)step(1/90);release();
   return [lot.driveEnd-plan.d/2,dist(q,c),!!villaBay(),level.getObjectByName('path-lamps-'+lot.id).children.length];
 });
 console.log(result);assert(result[1]>2&&result[2]&&result[3]>=2);
 await key('f');assert(await p.evaluate(()=>property.plots[0].parked==='car'));
 assert.deepEqual(errors,[]);console.log('OK front walk');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
