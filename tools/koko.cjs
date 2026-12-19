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
 await p.evaluate(()=>player.money=8000);
 for(const id of ['gala','koko']){
  await p.click('[data-wear='+id+']');await p.click('#wear-buy');
 }
 await p.reload();await wait();
 const toggle=async()=>{await p.keyboard.down('4');await p.keyboard.press('2');await p.keyboard.up('4')};
 await toggle();assert.equal(await p.evaluate(()=>book.look.worn.outfit),'gala');
 await p.reload();await wait();await toggle();assert.equal(await p.evaluate(()=>book.look.worn.outfit),'koko');
 for(const size of [3,.45,.001,1]){
  await p.keyboard.press('Shift+b');
  await p.waitForFunction(v=>Math.abs(player.body.scale.x-v)<Math.min(.015,v*.01),size,{timeout:20000});
  assert(await p.evaluate(()=>player.group.visible&&camera.near<cam.reach));
  await p.screenshot({path:'tasks/mikrokoko/after/'+size+'.jpg'});
 }
 assert.deepEqual(errors,[]);console.log('All sizes and restored outfit OK');
 }finally{await browser.close()}
})();
