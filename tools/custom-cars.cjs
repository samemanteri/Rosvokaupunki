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
 const shop=async()=>{await key('k');await click('fleet-shop')};
 await p.evaluate(()=>player.money=30000);
 await shop();await p.selectOption('#fleet-filter','Erikoiskorit');
 const sheet=await p.evaluate(()=>{
 const count=cars.length;
 const sheet=document.createElement('canvas');sheet.width=1100;sheet.height=260;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#213648';ctx.fillRect(0,0,1100,260);
 customCars.forEach((m,i)=>{
 document.querySelector('[data-model="'+m.id+'"]').click();
 const x=i%5*220,y=Math.floor(i/5)*130;
 ctx.save();ctx.translate(x,y+110);ctx.scale(1,-1);ctx.drawImage(document.querySelector('#offers canvas'),0,0,220,110);ctx.restore();
 ctx.fillStyle='#ffffff';ctx.font='14px Arial';ctx.textAlign='center';ctx.fillText(m.title,x+110,y+119);
 });
 if(customCars.length!==10||cars.length!==count||new Set(customCars.map(m=>m.id)).size!==10)throw Error('catalogue');
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(process.argv[2]||'qa/latest/customCars.png',Buffer.from(sheet,'base64'));

 const ids=await p.evaluate(()=>customCars.map(m=>m.id));
 for(const id of ids){
   await p.click('[data-model="'+id+'"]');await click('fleet-action');
 }
 await p.reload();await wait();
 assert(await p.evaluate(()=>customCars.every(m=>ownsModel(m.id,m.kind))&&player.money===30000-customCars.reduce((a,m)=>a+m.price,0)));
 for(const id of [ids[0],ids[8]]){
   await shop();await p.click('[data-model="'+id+'"]');await click('fleet-action');await key('e');
   assert(await p.evaluate(id=>player.inCar?.rideId===id,id));await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar.speed>.5);await p.keyboard.up('w');await key('e');
 }
 assert.deepEqual(errors,[]);console.log('OK Erikoiskorit');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

