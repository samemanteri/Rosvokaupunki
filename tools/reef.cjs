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


 await key('b');await p.waitForFunction(()=>room?.bunker);
 await key('t');await click('hall-walls');await click('wall-19');await p.selectOption('#wall-art','8');await click('wall-done');await click('hall-save');
 await p.reload();await wait();
 assert(await p.evaluate(()=>room.bay.deed.walls[19]===8&&!!roomScene.getObjectByName('wall-art-19').getObjectByName('koralliriutta')));
 await p.waitForFunction(()=>roomScene.userData.reef.map.version>3);
 const png=await p.evaluate(()=>roomScene.userData.reef.ctx.canvas.toDataURL().split(',')[1]);
 require('fs').writeFileSync('qa/latest/reef.png',Buffer.from(png,'base64'));
 assert.deepEqual(errors,[]);console.log('OK aquarium');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
