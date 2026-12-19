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
 const results=await p.evaluate(()=>{
  player.money=2000;
  const rows=[];
  for(const m of urbanRides){
   openInventory('Kulkupelit');
   const button=$('call-'+m.id);button.click();
   if(paused)throw Error(m.id+' '+$('shopmsg').textContent);
   const parked=cars.find(c=>c.rideId===m.id);
   if(dist(parked,player)>4.3){player.x=mix(parked.x,player.x,.15);player.y=mix(parked.y,player.y,.15)}
   enterExitCar();
   const c=player.inCar;
   if(c?.model!==m)throw Error('entry '+m.id);
   keys.KeyW=true;
   for(let j=0;j<20;j++)drive(c,1/90);
   placeCar(c,.05);
   const v=c.speed;keys.KeyW=false;keys.Space=true;
   for(let j=0;j<18;j++)drive(c,1/90);
   release();enterExitCar();placeCar(c,.02);
   rows.push([m.id,v,c.speed,!player.inCar&&!c.rider.g.visible,c.tires.length]);
   if(player.inCar)throw Error('exit '+m.id);

  }
  saveGame();return rows;
 });
 console.log(results);
 assert(results.length===10&&results.every(([,v,end,exit])=>v>0&&Math.abs(end)<.1&&exit));
 await p.reload();await wait();assert(await p.evaluate(()=>urbanRides.every(m=>ownsModel(m.id,'bike'))&&player.money===2000-urbanRides.reduce((n,m)=>n+m.price,0)));
 assert.deepEqual(errors,[]);console.log('10 OK')
 }finally{await browser.close()}
})();
