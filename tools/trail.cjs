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
 await shop();await p.selectOption('#fleet-filter','Maasto & triket');
 const sheet=await p.evaluate(()=>{
 const count=cars.length;
 const sheet=document.createElement('canvas');sheet.width=1100;sheet.height=260;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#213648';ctx.fillRect(0,0,1100,260);
 trailRides.forEach((m,i)=>{
 document.querySelector('[data-model="'+m.id+'"]').click();
 const x=i%5*220,y=Math.floor(i/5)*130;
 ctx.save();ctx.translate(x,y+110);ctx.scale(1,-1);ctx.drawImage(document.querySelector('#offers canvas'),0,0,220,110);ctx.restore();
 ctx.fillStyle='#ffffff';ctx.font='14px Arial';ctx.textAlign='center';ctx.fillText(m.title,x+110,y+119);
 });
 if(trailRides.length!==10||cars.length!==count||new Set(trailRides.map(m=>m.id)).size!==10)throw Error('catalogue');
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(process.argv[2]||'qa/latest/trailRides.png',Buffer.from(sheet,'base64'));

 const ids=await p.evaluate(()=>trailRides.map(m=>m.id));
 for(const id of ids){
   await p.click('[data-model="'+id+'"]');await click('fleet-action');
 }
 await p.reload();await wait();
 assert(await p.evaluate(()=>trailRides.every(m=>ownsModel(m.id,m.kind))&&player.money===30000-trailRides.reduce((a,m)=>a+m.price,0)));
 for(const id of [ids[0],ids[3],ids[4],ids[5]]){
   await shop();await p.click('[data-model="'+id+'"]');await click('fleet-action');
   console.log(id,await p.evaluate(()=>cars.filter(c=>c.preferred).map(c=>[c.rideId,dist(c,player),c.tires.length])));
   await p.evaluate(id=>{
     const c=cars.find(c=>c.rideId===id);
     if(!c)throw Error('Missing '+id);
     if(dist(c,player)>4.3)for(const s of [-1,1]){
       const x=c.x+s*1.9*cos(c.heading),y=c.y-s*1.9*sin(c.heading);
       if(!footBlocked(x,y)){Object.assign(player,{x,y});break}
     }
   },id);await key('e');
   assert(await p.evaluate(id=>player.inCar?.rideId===id&&player.inCar.tires.length===trailModel(id).wheels,id));
   if(id===ids[0]){
     assert(await p.evaluate(()=>{
       const c=player.inCar;keys.KeyW=keys.KeyD=true;
       for(let i=0;i<15;i++)step(1/90);
       placeCar(c,0);release();
       return c.speed>0&&c.tires.every(t=>t.position.z<0?!!t.rotation.y:!t.rotation.y)&&c.rider.g.visible&&saveGame();
     }));
     await p.reload();await wait();assert(await p.evaluate(()=>player.inCar?.rideId==='trail-0'));
   }
   await key('e');
 }
 assert.deepEqual(errors,[]);console.log('OK Trail');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

