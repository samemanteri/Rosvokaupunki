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
 await p.evaluate(()=>mount(presets.find(m=>m.name==='Hallala')));
 const vip=async()=>{await key('k');await click('vip-shop')};
 await vip();await p.click('[data-model="vip-infinity-bike"]');assert(await p.isDisabled('#fleet-action'));
 await p.locator('#offers canvas').screenshot({path:process.argv[2]||'qa/latest/infinity-bike.png'});
 await p.evaluate(()=>player.money=50000);await p.click('[data-model="vip-infinity-bike"]');await click('fleet-delivery');await key('e');
 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar?.speed>1);await p.keyboard.up('w');
 await p.evaluate(()=>saveGame());await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.model?.infinityBike&&player.money===1&&!!player.inCar.body.getObjectByName('Infinity Moto')));
 assert.deepEqual(errors,[]);console.log('OK Infinity Moto');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
