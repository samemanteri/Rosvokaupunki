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
 await click('bag-open');
 const find=p.locator('#bag-search'),rows=p.locator('#bag-items article:visible');
 assert(await rows.count()>=206);
 for(const q of ['kitara','skeitti','skuutti','polkupyora','parkkipaikka','puhelin']){
  await find.fill(q);assert(await rows.count()>0,q);
 }
 assert((await find.boundingBox()).width>250);await find.fill('kitara');
 await p.screenshot({path:'tasks/tavarahaku/after/search.jpg'});
 await key('Escape');await key('t');assert(await rows.count()>=206);
 assert.deepEqual(errors,[]);console.log('offline ok');
 }finally{await browser.close()}
})();
