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
 const menu=async()=>{await p.keyboard.press('Escape');await p.click('#vip-settings summary')};
 const change=async()=>{await Promise.all([p.waitForEvent('load'),p.click('#vip-switch')]);await wait()};
 await menu();await p.fill('#vip-code','wrong');await p.click('#vip-switch');await p.waitForSelector('#vip-note:not(:empty)');
 assert(await p.evaluate(()=>!vipMode&&!read(vipSlot)));
 await p.fill('#vip-code',process.env.ROSVO_VIP_CODE);await change();
 assert(await p.evaluate(()=>vipMode&&!testMode&&player.money===150&&book.clothes.includes('infinity')&&capeRack.every(m=>book.clothes.includes(m.id))&&vipModels.every(m=>Object.hasOwn(property.collection,m.id))));
 await p.keyboard.press('k');await p.click('#vip-shop');await p.click('#fleet-action');await p.keyboard.press('e');
 assert(await p.evaluate(()=>player.inCar?.model?.infinity&&player.money===150));
 await p.reload();await wait();assert(await p.evaluate(()=>vipMode&&player.inCar?.model?.infinity));
 await menu();await change();
 assert(await p.evaluate(()=>!vipMode&&!testMode&&!player.inCar&&!book.clothes.includes('infinity')&&!property.vehicles.car&&player.money===150));
 assert.deepEqual(errors,[]);console.log('OK VIP mode');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
