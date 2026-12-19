const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
const kind=process.argv.includes('--bike')?'bike':'car',id='base-'+kind;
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
 await key('b');assert(await p.evaluate(()=>!room.bay.deed.dig));
 await p.evaluate(()=>{player.money=1000100;property.collection['base-car']=property.vehicles.car=0xff8020;room.bay.deed.parked='car';room.bay.deed.parkedId='base-car'});
 p.once('dialog',d=>d.accept());
 await key('b');await p.waitForFunction(()=>player.money===100);await p.reload();await wait();
 assert(await p.evaluate(()=>room?.garage&&room.bay.deed.dig===1));
 await key('b');await key('b');

 if(kind==='bike')await p.evaluate(()=>{
   property.vehicles.bike=property.collection['base-bike']=modelsForSale.bike.paint;
   property.wear.bike=newRideCondition();
   Object.assign(room.bay.deed,{parked:'bike',parkedId:'base-bike'});
 });
 await key('e');assert(await p.evaluate(()=>!!player.inCar&&!!villaBay()));if(kind==='bike'){
   await p.evaluate(()=>player.inCar.owned=false);await key('b');
   assert(await p.evaluate(()=>!room&&!paused&&player.inCar.kind==='bike'));
   await p.evaluate(()=>player.inCar.owned=true);await key('f');await click('garage-cancel');
   assert(await p.evaluate(()=>!paused&&player.inCar.paint===modelsForSale.bike.paint));
   await key('b');await click('garage-confirm');
 }else await key('b');
 assert(await p.evaluate(()=>!!room?.rampRide));
 const go=async n=>p.evaluate(n=>{keys.KeyW=true;for(let i=0;i<n;i++)step(1/90);release();cam.reach=null;updateCamera(0);return [room?.bunker,player.y,roomScene?.userData.gate?.open]},n);
 console.log(await go(145));await shot('drive-ramp-'+kind);console.log(await go(270));
 assert(await p.evaluate(id=>room?.bunker&&!player.inCar&&room.bay.deed.hangar.includes(id),id));
 await p.reload();await wait();
 assert(await p.evaluate(id=>!!roomScene.getObjectByName('stored-'+id),id));
 if(kind==='bike'){
   await key('b');await click('bay-0');
   assert(await p.evaluate(()=>room.bay.deed.parked==='bike'));
   await key('b');await click('bay-0');
   await p.evaluate(()=>{property.streetParking['base-car']={lat:61,lon:25,heading:0,x:2,y:3,kind:'car'}});
   await key('b');await shot('royal-menu');await p.selectOption('#remote-ride','base-car');await p.selectOption('#remote-slot','17');
   await click('remote-transfer');await p.reload();await wait();
   await shot('royal-showroom');
   assert(await p.evaluate(()=>room.bay.deed.hangar[17]==='base-car'&&!property.streetParking['base-car']&&!!roomScene.getObjectByName('stored-base-car')));
 }
 await key('b');await click('ramp-out');console.log(await go(420));
 assert(await p.evaluate(({id,kind})=>!room&&player.inCar?.rideId===id&&player.inCar.kind===kind&&!property.plots.some(d=>d.hangar?.includes(id))&&(kind==='car'||player.inCar.paint===0x19deb3),{id,kind}));
 assert.deepEqual(errors,[]);console.log('OK drive');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});