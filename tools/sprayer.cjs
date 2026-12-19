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
 for(const id of [100,101]){
  await key('t');await click('buy-tool-'+id);await click('tool-'+id);
  await p.waitForFunction(()=>clock>=nextSpray);
  await p.mouse.click(512,400);
  assert.equal(await p.evaluate(()=>streetPaint.size),id===100?1:0);
  await key('x');assert(await p.evaluate(()=>!sprayer&&!player.stance));
 }
 assert.equal(await p.evaluate(()=>player.money),100);
 assert.deepEqual(errors,[]);console.log('Sprayers OK')
 }finally{await browser.close()}
})();
