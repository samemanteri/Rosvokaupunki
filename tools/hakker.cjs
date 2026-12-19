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
 await p.evaluate(()=>player.money=6500);await key('k');await click('vip-shop');await p.click('[data-model="vip-156"]');
 await p.locator('#offers canvas').screenshot({path:process.argv[2]||'qa/latest/hakker.png'});
 await click('fleet-delivery');await key('e');await key('q');
 assert(await p.evaluate(()=>player.inCar?.pilot&&player.inCar.model.hakker));
 const data=await p.evaluate(()=>{
 const c=player.inCar,start={x:c.x,y:c.y};
 for(let i=0;i<270;i++)step(1/90);
 return [dist(start,c),c.speed,!!c.pilot,c.x,c.y];
 });
 console.log('street',data);
 await p.keyboard.down('w');await p.waitForFunction(()=>!player.inCar.pilot);await p.keyboard.up('w');
 console.log(await p.evaluate(()=>{
 const c=player.inCar;
 const r=roads.find(r=>r.len>42&&r.type!=='pedestrian'&&max(abs(r.x),abs(r.y))<390&&!cars.some(o=>dist(o,r)<24)&&!peds.some(o=>dist(o,r)<24)&&!hull(r.x,r.y,r.angle));
 Object.assign(c,{x:r.x,y:r.y,heading:r.angle,speed:0});toggleHakker(c);
 for(let i=0;i<135;i++)chauffeur(c,1/90);
 const d=dist(c,r);if(d<3)throw Error('no motion '+d);
 const dummy={x:c.x+sin(c.heading)*6,y:c.y+cos(c.heading)*6};
 peds.push(dummy);
 for(let i=0;i<180;i++)chauffeur(c,1/90);
 if(c.speed!==0||dist(c,dummy)<2.6)throw Error('stop');
 peds.pop();return [d,dist(c,dummy)];
 }));
 await key('q');assert(await p.evaluate(()=>!player.inCar.pilot));
 assert.deepEqual(errors,[]);console.log('OK Hakker');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
