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
 await p.evaluate(()=>player.money=20001);
 for(const id of ['kuura','loimu','haive']){
  await p.click('[data-wear='+id+']');
  await p.locator('#mirror').screenshot({path:'tasks/sankarit/after/'+id+'.png'});
  await p.click('#wear-buy');
  assert(await p.evaluate(id=>book.look.worn.outfit===id&&player.style.cape.visible,id));
 }
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.money===0&&book.look.worn.outfit==='haive'&&stormPower()));
 assert.deepEqual(errors,[]);console.log('Hero outfits OK');
 }finally{await browser.close()}
})();
