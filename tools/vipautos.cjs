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
 await p.evaluate(()=>player.money=50000);await key('k');await click('vip-shop');
 const models=await p.evaluate(()=>vipModels.filter(m=>m.edition).map(m=>[m.id,carMaxKmh(m)]));
 assert.equal(models.length,6);
 for(const [id,speed] of models){
  await p.click('[data-model="'+id+'"]');
  assert(await p.locator('#offers').innerText().then(s=>s.includes(speed+' km/h')));
 }
 await p.locator('#offers canvas').screenshot({path:'tasks/vipautot/after/pulsari.png'});
 await click('fleet-delivery');await key('e');
 assert(await p.evaluate(()=>player.inCar?.model?.edition==='pulsari'&&player.money===2000&&Object.hasOwn(property.collection,'vip-pulsari')));
 assert.deepEqual(errors,[]);console.log(models);
 }finally{await browser.close()}
})();
