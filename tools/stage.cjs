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
 await p.fill('[aria-label="Hae asua tai teemaa"]','mj');
 assert.equal(await p.locator('[data-wear^="mj-"]:visible').count(),10);
 for(const id of ['red','ivory','leather','gold','moon','beat','speed','light','jam','royal']){
 await p.click('[data-wear=mj-'+id+']');
 await p.locator('#mirror').screenshot({path:'tasks/vaatekauppa/after/mj-'+id+'.png'});
 }
 await p.click('#wear-buy');await p.keyboard.press('Escape');
 await p.reload();await wait();
 assert(await p.evaluate(()=>book.look.worn.outfit==='mj-royal'&&player.money===5&&player.style.garments['mj-royal'][0].visible));
 assert.deepEqual(errors,[]);console.log('OK 10 MJ');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
