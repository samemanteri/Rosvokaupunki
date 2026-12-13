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
 const e=()=>p.keyboard.press('e');
 assert(await p.evaluate(()=>lockedCar(nearCar())&&getActions().includes('Riko ovi')));
 await p.evaluate(()=>{window.notes=[];const original=tone;tone=(freq,...args)=>{notes.push(freq);original(freq,...args)}});
 await e();
 await p.waitForFunction(()=>player.inCar?.alarmBeat>=0);
 assert(await p.evaluate(()=>player.wanted===1&&player.inCar.flashers.length===4&&getActions().includes('Varashälytin')));
 await p.evaluate(()=>{cam.orbit=-player.inCar.brokenDoor*PI/2;cam.yaw=player.heading+cam.orbit;cam.dist=4;cam.reach=null;updateCamera(0)});
 await p.waitForFunction(()=>notes.includes(730)&&notes.includes(980)&&player.inCar.flashers[0].visible);
 await p.screenshot({path:'tasks/autohalytin/after/alarm.png'});
 await p.reload();await wait();
 const end=await p.evaluate(()=>player.inCar.alarmUntil);
 assert(await p.evaluate(()=>player.inCar.brokenDoor&&player.inCar.alarmUntil>clock));
 await e();await e();
 assert.equal(await p.evaluate(()=>player.inCar.alarmUntil),end);
 await p.evaluate(()=>{const c=player.inCar;c.alarmUntil=clock;tickAlarm(c)});
 assert(await p.evaluate(()=>!player.inCar.flashers&&!getActions().includes('Varashälytin')));
 await e();
 await p.evaluate(()=>{const c=nearCar();c.owned=true;c.brokenDoor=0;c.alarmUntil=0});
 await e();
 assert(await p.evaluate(()=>player.inCar.owned&&!player.inCar.flashers&&!player.inCar.brokenDoor));
 assert.deepEqual(errors,[]);console.log('OK alarm');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
