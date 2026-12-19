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
 const key=k=>p.keyboard.press(k),click=id=>p.click('#'+id);
 const shop=async()=>{await key('k');await click('fleet-shop')};
 await p.evaluate(()=>player.money=3000);
 for(const id of ['custom-2','custom-0']){
   await shop();await p.click('[data-model="'+id+'"]');await click('fleet-delivery');
   await key('e');assert(await p.evaluate(id=>player.inCar?.rideId===id&&!player.wanted&&!player.inCar.brokenDoor,id));
   await key('e');
 }
 const owned=()=>p.evaluate(()=>cars.filter(c=>c.rideId).map(c=>[c.rideId,c.x,c.y,c.finish]).sort());
 const first=await owned();console.log(first);
 assert.equal(first.length,2);
 await p.reload();await wait();assert.deepEqual(await owned(),first);
 await key('k');await click('my-cars');
 assert.equal(await p.locator('[data-model]').count(),2);
 await p.click('[data-model="custom-2"]');await click('fleet-action');await key('e');
 assert(await p.evaluate(()=>player.money===1600&&player.inCar.rideId==='custom-2'&&!player.wanted));
 await p.reload();await wait();
 assert.equal((await owned()).length,2);
 assert(await p.evaluate(()=>player.inCar.rideId==='custom-2'&&cars.some(c=>!c.owned&&c.model?.id==='custom-0')));
 assert.deepEqual(errors,[]);console.log('OK personal cars');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
