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

 await p.evaluate(()=>{
   const c=cars.find(c=>c.ctrl==='cop');c.wait=5;c.speed=0;
   Object.assign(player,{x:c.x+1.6*cos(c.heading),y:c.y-1.6*sin(c.heading)});
 });
 await key('e');assert(await p.evaluate(()=>player.inCar?.policeCar&&player.inCar.ctrl==='player'&&player.wanted===2));
 await key('1');await key('2');
 await p.waitForFunction(()=>player.inCar.lights.some(l=>l.visible)&&motor.levelGain.gain.value>.1);
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.policeCar&&player.inCar.beacons&&player.inCar.siren));
 await key('1');assert(await p.evaluate(()=>!player.inCar.beacons&&player.inCar.siren));
 await key('2');assert(await p.evaluate(()=>!player.inCar.siren));
 await key('2');await key('e');await p.waitForFunction(()=>!player.inCar&&motor.levelGain.gain.value<.001);
 assert.deepEqual(errors,[]);console.log('OK police car');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
