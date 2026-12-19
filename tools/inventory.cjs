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
 await key('t');await p.waitForSelector('#bag-tabs');
 await p.getByText('Lähikauppa',{exact:true}).first().click();
 await click('add-apple');await click('add-soda-sprite');await click('market-pay');await key('Escape');
 await key('t');await p.waitForSelector('#use-apple');
 await p.locator('#bag-tabs').getByText('Juomat').click();
 assert(!await p.locator('#use-apple').count());await click('use-soda-sprite');await p.waitForSelector('#meal-view',{state:'detached'});
 await p.locator('#bag-tabs').getByText('Ruoat').click();await click('use-apple');await p.waitForSelector('#meal-view',{state:'detached'});
 await key('t');assert(await p.evaluate(()=>!paused&&!book.market.bag.apple&&!book.market.bag['soda-sprite']));
 await key('t');await key('Escape');assert(await p.evaluate(()=>!paused));
 assert.deepEqual(errors,[]);console.log('Inventory OK');
 }finally{await browser.close()}
})();
