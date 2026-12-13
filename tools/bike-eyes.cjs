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
 const dir='tasks/bike-eyes/'+(process.argv[2]||'after')+'/';
 await p.evaluate(()=>{
   property.vehicles.bike=0xe54626;
   property.wear.bike=newRideCondition();
   mount(world,{...start,car:{owned:true,kind:'bike'},yaw:start.heading});
 });
 await p.waitForFunction(()=>player.inCar?.kind==='bike');
 const key=k=>p.keyboard.press(k);
 await key('F2');await key('F2');
 await p.waitForFunction(()=>viewMode()===2);
 await p.screenshot({path:dir+'eyes.png'});
 if(process.argv[2]==='before')return;
 const check=async eyes=>assert.ok(await p.evaluate(eyes=>{
 const c=player.inCar;
 return c.rider.g.visible&&c.helmet.visible!==eyes&&(!eyes||camera.getWorldDirection(V(0,0,0)).dot(V(sin(c.heading),0,-cos(c.heading)))>.8);
 },eyes));
 await check(true);
 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar.speed>3);
 await p.screenshot({path:dir+'drive.png'});await check(true);await p.keyboard.up('w');
 await key('F2');await p.waitForFunction(()=>viewMode()===0);await check(false);
 await p.screenshot({path:dir+'back.png'});
 await key('g');await key('F2');await key('F2');await check(true);
 await key('g');await check(false);
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
