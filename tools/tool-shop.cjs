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
 await key('k');await click('tool-shop');
 assert.equal(await p.locator('[data-tool]').count(),102);
 assert(await p.locator('#buy-tool-8').isDisabled());
 await click('buy-tool-6');
 assert.equal(await p.evaluate(()=>player.money),30);
 assert(await p.locator('#buy-tool-0').isDisabled());
 await p.reload();await wait();await key('t');
 await p.locator('#bag-tabs').getByText('Omat',{exact:true}).click();
 assert.equal(await p.locator('[data-tool]').count(),1);
 await click('tool-6');
 assert(await p.evaluate(()=>player.money===30&&book.tools.includes(6)));
 assert.deepEqual(errors,[]);console.log('Shop OK')
 }finally{await browser.close()}
})();
