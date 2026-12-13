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
 await p.keyboard.press('k');await p.click('#clothes-shop');
 const suit=()=>p.click('[data-slot=outfit]');
 await suit();await p.click('[data-wear=gala]');
 await p.locator('#mirror').screenshot({path:process.argv[2]||'qa/latest/gala.png'});
 assert.equal(await p.evaluate(()=>player.money),150);
 await p.click('#wear-buy');await p.keyboard.press('Escape');
 await p.reload();await wait();
 assert(await p.evaluate(()=>book.look.worn.outfit==='gala'&&player.money===30&&player.style.garments.gala[0].visible));
 await p.keyboard.press('k');await p.click('#clothes-shop');
 await p.click('[data-wear=""]');await p.click('#wear-buy');
 assert(await p.evaluate(()=>!player.style.garments.gala[0].visible&&player.money===30));
 assert.deepEqual(errors,[]);console.log('OK gala');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
