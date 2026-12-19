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
 await p.evaluate(()=>player.money=30000);

 await shop();await p.selectOption('#fleet-filter','Maasturi');await p.click('[data-model="louhi-4x4"]');
 await p.locator('#offers canvas').screenshot({path:'qa/latest/louhi.png'});
 await click('fleet-delivery');await key('e');await key('q');
 assert(await p.evaluate(()=>player.inCar?.lowRange&&player.inCar.model.offroad));
 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar.speed>1);await p.keyboard.up('w');
 await p.evaluate(()=>saveGame());await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.rideId==='louhi-4x4'&&player.money===27150));
 assert.deepEqual(errors,[]);console.log('OK Louhi');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
