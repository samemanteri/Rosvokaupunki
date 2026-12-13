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
 const menu=async()=>{await p.keyboard.press('Escape');await p.click('#test-settings summary')};
 await menu();
 await p.fill('#test-code','wrong');await p.click('#test-switch');await p.waitForSelector('#test-note:not(:empty)');
 assert.ok(await p.evaluate(()=>!testMode&&player.money===150));
 await p.fill('#test-code',process.env.ROSVO_TEST_CODE);
 await Promise.all([p.waitForEvent('load'),p.click('#test-switch')]);await wait();
 assert.ok(await p.evaluate(()=>testMode&&player.money===Infinity));
 await p.keyboard.press('k');await p.click('#buy-car');await p.click('#buy-bike');
 assert.ok(await p.evaluate(()=>player.money===Infinity&&snapshot().property.vehicles.car&&snapshot().property.vehicles.bike&&read(normalSlot).money===150));
 await p.keyboard.press('Escape');await p.screenshot({path:'tasks/testiraha/after/test.png'});
 await p.reload();await wait();
 assert.ok(await p.evaluate(()=>testMode&&player.money===Infinity&&property.vehicles.car));
 await menu();await Promise.all([p.waitForEvent('load'),p.click('#test-switch')]);await wait();
 assert.ok(await p.evaluate(()=>!testMode&&player.money===150&&!property.vehicles.car&&!property.vehicles.bike));
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
