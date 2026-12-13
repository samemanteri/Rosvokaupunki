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
 await suit();
 await p.fill('[aria-label="Hae asua tai teemaa"]','one piece');
 assert.equal(await p.locator('[data-wear^="sea-"]:visible').count(),8);
 for(const id of ['jade','sun','ember','coral','night','reef','wind','tide']){
 await p.click('[data-wear=sea-'+id+']');
 await p.locator('#mirror').screenshot({path:'tasks/vaatekauppa/after/sea-'+id+'.png'});
 }
 await p.click('#wear-buy');await p.keyboard.press('Escape');
 await p.reload();await wait();
 assert(await p.evaluate(()=>book.look.worn.outfit==='sea-tide'&&player.money===15&&player.style.garments['sea-tide'][0].visible));
 assert.deepEqual(errors,[]);console.log('OK 8 sea');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

