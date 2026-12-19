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
 await key('t');const tab=name=>p.locator('#bag-tabs').getByText(name,{exact:true}).click();
 await tab('Esineet');
 assert.equal(await p.locator('#bag-items article').count(),102);
 assert(await p.evaluate(()=>new Set(bagTools().map(t=>t.name)).size===102&&bagTools().every(t=>t.name&&t.use)));
 await p.evaluate(()=>bagTools().slice(90,100).forEach(t=>t.use()));
 await p.evaluate(()=>{player.money+=35;syncToolCards()});await click('buy-tool-0');await click('tool-0');await key('t');
 for(const id of ['skate','scoot','cycle']){
  await tab('Kulkupelit');await click('call-light-'+id);await key('e');
  assert.equal(await p.evaluate(()=>player.inCar?.model?.lightRide),id);
  await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar.speed>.5);await p.keyboard.up('w');
  await p.screenshot({path:'tasks/kayttotavarat/after/'+id+'.jpg'});
  await p.keyboard.down('Space');await p.waitForFunction(()=>Math.abs(player.inCar.speed)<.25);await p.keyboard.up('Space');
  await key('e');assert(await p.evaluate(()=>!player.inCar));await key('t');
 }
 await key('t');await p.evaluate(()=>saveGame());await p.reload();await wait();
 assert(await p.evaluate(()=>lightRides.every(m=>ownsModel(m.id,'bike'))&&player.money===5));
 assert.deepEqual(errors,[]);console.log('Gear OK');
 }finally{await browser.close()}
})();
