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
 const models=await p.evaluate(()=>vipModels.filter(m=>m.motoEdition).map(m=>[m.id,m.kmh]));
 assert.equal(models.length,6);
 for(const [id,speed] of models){
  await p.click('[data-model="'+id+'"]');
  assert(await p.locator('#offers').innerText().then(s=>s.includes(speed+' km/h')));
 }
 await p.locator('#offers canvas').screenshot({path:'tasks/vippyorat/after/salama.png'});
 await click('fleet-delivery');await key('e');
 assert(await p.evaluate(()=>player.inCar?.model?.motoEdition==='salamoto'&&player.money===17500&&Object.hasOwn(property.collection,'vip-moto-salamoto')));

 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar?.speed>1);await p.keyboard.up('w');
 await p.evaluate(()=>saveGame());await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.model?.motoEdition==='salamoto'&&!!player.inCar.body.getObjectByName('VIP Moto')));
 assert(await p.evaluate(()=>{
  unlockVip();const c=player.inCar;
  return vipModels.filter(m=>m.motoEdition).every(m=>{
   c.model=m;c.speed=150;drive(c,.001);
   return Object.hasOwn(property.collection,m.id)&&Math.abs(c.speed*3.6-m.kmh)<1;
  });
 }));
 assert.deepEqual(errors,[]);console.log(models);
 }finally{await browser.close()}
})();
