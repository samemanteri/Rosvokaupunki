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
 await p.evaluate(()=>mount(presets.find(m=>m.name==='Hallala')));
 const vip=async()=>{await key('k');await click('vip-shop')};
 await vip();assert(await p.isDisabled('#fleet-action'));
 assert(await p.evaluate(()=>{const car=vipModels.find(m=>m.infinity);return allRides.every(m=>m===car||m.kind!=='car'||m.price<car.price&&carMaxKmh(m)*(m.hakker?1:1.2)<500)&&modelsForSale.car.price<car.price}));
 await p.locator('#offers canvas').screenshot({path:process.argv[2]||'qa/latest/infinity-car.png'});
 await p.evaluate(()=>player.money=100000);await p.click('[data-model="vip-infinity"]');await click('fleet-delivery');await key('e');
 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar?.speed>1);await p.keyboard.up('w');
 await p.evaluate(()=>saveGame());await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.model?.infinity&&player.money===1&&!!player.inCar.body.getObjectByName('Infinity')));
 const ratio=await p.evaluate(()=>{
   const c=player.inCar,{x,y,heading}=c;
   keys.KeyW=true;
   const sample=outfit=>{
     book.look.worn.outfit=outfit;
     Object.assign(c,{x,y,heading,speed:0,slip:0,steer:0});
     drive(c,1/90);return c.speed;
   };
   const value=sample('infinity')/sample('');release();return value;
 });
 console.log('Car ratio',ratio);assert(Math.abs(ratio-1.5)<.01);
 assert.deepEqual(errors,[]);console.log('OK Infinity car');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
