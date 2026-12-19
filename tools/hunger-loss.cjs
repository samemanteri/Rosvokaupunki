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
 await p.evaluate(()=>{book.market.thirst=100;book.market.hunger=99;book.market.bag.apple=2;player.money=321});
 await p.waitForTimeout(500);assert(!await p.isVisible('#hunger-loss'));
 await p.evaluate(()=>book.market.hunger=99.9999);
 await p.waitForSelector('#hunger-loss[open]');await key('Escape');assert(await p.isVisible('#hunger-loss'));
 await p.reload();await p.waitForSelector('#hunger-loss[open]');
 await click('hunger-continue');await wait();
 assert(await p.evaluate(()=>!paused&&player.money===321&&book.market.bag.apple===2&&book.market.hunger<1&&book.market.thirst===100));
 assert.deepEqual(errors,[]);console.log('Hunger OK');
 }finally{await browser.close()}
})();
