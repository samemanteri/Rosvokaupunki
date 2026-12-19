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
 await p.evaluate(()=>{book.market.bag.bread=2;book.market.hunger=80});
 await key('t');await click('use-bread');
 await p.waitForFunction(()=>document.querySelector('#meal-view progress')?.value>.58);
 await p.locator('#meal-view').screenshot({path:'tasks/ruokailu/after/bread.png'});
 assert.equal(await p.evaluate(()=>book.market.bag.bread),2);
 await key('Escape');assert.equal(await p.evaluate(()=>book.market.bag.bread),2);
 const start=Date.now();await click('use-bread');await p.waitForSelector('#meal-view',{state:'detached'});
 assert(Date.now()-start>=4900);assert.equal(await p.evaluate(()=>book.market.bag.bread),1);
 assert.deepEqual(errors,[]);console.log('Meal OK')
 }finally{await browser.close()}
})();
