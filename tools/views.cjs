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
 const shot=name=>p.screenshot({path:'tasks/kameramoodit/after/'+name+'.png'});
 const key=k=>p.keyboard.press(k);
 const mode=async n=>{await p.waitForFunction(n=>viewMode()===n,n);await p.waitForTimeout(380)};
 await p.click('#view-mode');await mode(1);await shot('front');
 assert.ok(await p.evaluate(()=>player.group.visible));
 await key('F2');await mode(2);await shot('eyes');
 assert.ok(await p.evaluate(()=>!player.group.visible));
 await p.reload();await wait();await mode(2);
 await key('F2');await mode(0);
 await key('g');await mode(2);await p.click('#lens-video');
 await p.click('#lens-mode');await mode(0);await key('F2');await mode(1);await shot('film');
 await key('v');await p.waitForFunction(()=>finder.selfie);
 await key('g');await mode(0);
 await key('e');await p.waitForFunction(()=>!!player.inCar);
 await key('F2');await mode(1);await key('F2');await mode(2);await shot('car');
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
