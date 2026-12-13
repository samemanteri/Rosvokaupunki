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
 const shot=name=>p.screenshot({path:'tasks/car-eyes/after/'+name+'.png'});
 const key=k=>p.keyboard.press(k);
 await key('e');await p.waitForFunction(()=>player.inCar?.kind==='car');
 await key('F2');await key('F2');await p.waitForFunction(()=>!!cabin);
 await shot('eyes');
 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar.speed>3);
 await p.keyboard.down('d');await p.waitForFunction(()=>Math.abs(cabin.wheel.rotation.z)>.2);
 await shot('drive');await p.keyboard.up('d');await p.keyboard.up('w');
 await key('F2');await p.waitForFunction(()=>viewMode()===0&&player.inCar.g.visible&&renderer.autoClear);
 await key('g');await key('F2');await key('F2');await p.waitForFunction(()=>viewMode()===2);
 await shot('film');await key('g');
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
