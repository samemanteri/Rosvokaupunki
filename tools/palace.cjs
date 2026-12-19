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
 if(process.env.ROSVO_TEST_CODE){
   await p.keyboard.press('Escape');await p.click('#test-settings summary');
   await p.fill('#test-code',process.env.ROSVO_TEST_CODE);
   await Promise.all([p.waitForEvent('load'),p.click('#test-switch')]);await wait();
   assert(await p.evaluate(()=>testMode&&player.money===Infinity));
 }
 const menu=async()=>{await p.keyboard.press('Escape');await p.click('#vip-settings summary')};
 const change=async()=>{await Promise.all([p.waitForEvent('load'),p.click('#vip-switch')]);await wait()};
 await p.keyboard.press('k');await p.click('#lot-shop');await p.click('#vip-lot');
 assert(await p.isVisible('#vip-code'));
 await p.fill('#vip-code','wrong');await p.click('#vip-switch');await p.waitForSelector('#vip-note:has-text("Väärä")');
 assert(await p.evaluate(()=>!vipMode&&!read(vipSlot)));
 await p.fill('#vip-code',process.env.ROSVO_VIP_CODE);await change();
 assert(await p.evaluate(()=>vipMode&&ownsModel('vip-infinity-bike','bike')));
 const both=!!process.env.ROSVO_TEST_CODE;
 assert.equal(await p.evaluate(()=>testMode&&player.money===Infinity),both);
 const money=await p.evaluate(()=>player.money);
 await p.keyboard.press('k');await p.click('#lot-shop');await p.click('#vip-lot');
 await p.waitForFunction(()=>room?.plan?.vip);
 const check=async()=>p.evaluate(()=>[player.money,property.homes.filter(h=>h.id===palaceId).length,studioTier(),world.name,level.userData.lots[3].yardItems?.size]);
 console.log(await check());
 assert.deepEqual(await check(),[money,1,3,'Kultala',13]);
 await p.keyboard.press('F3');await p.click('#lift-4');
 await p.waitForFunction(()=>layoutNow().upper && layoutNow().penthouse);
 await p.reload();await wait();
 console.log(await check());
 assert.deepEqual(await check(),[money,1,3,'Kultala',13]);
 assert(await p.evaluate(()=>room?.plan?.vip && layoutNow().upper));
 await p.evaluate(()=>{leaveRoom();const p=level.userData.lots[3];Object.assign(player,lotPoint(p,0,13),{heading:p.angle+PI});cam.yaw=player.heading;cam.dist=11;cam.pitch=-.06;cam.reach=null;updateCamera(0)});
 await p.waitForTimeout(500);
 if(process.argv[2])await p.screenshot({path:process.argv[2]+'palace.png'});
 await menu();await change();
 assert(await p.evaluate(()=>!vipMode&&!property.homes.some(h=>h.id===palaceId)));
 if(both){
   assert(await p.evaluate(()=>testMode&&player.money===Infinity));
   const testSwitch=async(on)=>{
     await p.keyboard.press('Escape');await p.click('#test-settings summary');
     if(on)await p.fill('#test-code',process.env.ROSVO_TEST_CODE);
     await Promise.all([p.waitForEvent('load'),p.click('#test-switch')]);await wait();
   };
   await testSwitch(false);
   assert(await p.evaluate(()=>!testMode&&!vipMode&&player.money===150));
   await menu();await p.fill('#vip-code',process.env.ROSVO_VIP_CODE);await change();
   assert(await p.evaluate(()=>!testMode&&vipMode&&player.money===150));
   await testSwitch(true);
   assert(await p.evaluate(()=>testMode&&vipMode&&player.money===Infinity&&world.name==='Kultala'));
   await testSwitch(false);
   assert(await p.evaluate(()=>!testMode&&vipMode&&player.money===150));
 }
 assert.deepEqual(errors,[]);console.log('VIP OK');
 }finally{await browser.close()}
})();
