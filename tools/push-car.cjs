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

 await shop();await p.selectOption('#fleet-filter','Maasturi');await p.click('[data-model="louhi-4x4"]');
 await p.locator('#offers canvas').screenshot({path:'qa/latest/louhi.png'});
 await click('fleet-delivery');await key('e');await key('q');
 assert(await p.evaluate(()=>player.inCar?.lowRange&&player.inCar.model.offroad));

 const result=await p.evaluate(()=>{
   const c=player.inCar;
   const r=roads.find(r=>r.len>18&&r.w>5&&abs(r.x)<390&&abs(r.y)<390&&
     Array.from({length:13},(_,i)=>i-2).every(i=>{
       const x=r.x+sin(r.angle)*i,y=r.y+cos(r.angle)*i;
       return !hull(x,y,r.angle)&&lakeDepth(x,y)<.1&&!cars.some(o=>o!==c&&hypot(o.x-x,o.y-y)<6)&&!peds.some(o=>hypot(o.x-x,o.y-y)<4);
     }));
   if(!r)throw Error('fixture');
   const a=r.angle,at=d=>({x:r.x+sin(a)*d,y:r.y+cos(a)*d});
   Object.assign(c,at(0),{heading:a,speed:0});
   const t=vehicle(at(4.5).x,at(4.5).y,a,'parked');
   const run=n=>{for(let i=0;i<n;i++)drive(c,1/90)};
   keys.KeyW=true;run(54);
   const moved=dist(t,at(4.5)),gap=dist(t,c);
   const b={x:t.x+sin(a)*3,y:t.y+cos(a)*3,radius:.4};
   indexBlock({...b,x0:b.x-.4,x1:b.x+.4,y0:b.y-.4,y1:b.y+.4});
   const before={x:t.x,y:t.y};run(120);release();
   return {moved,gap,wall:dist(t,before),clear:!hull(t.x,t.y,a)};
 });
 console.log(result);assert(result.moved>.5&&result.gap>4.3&&result.wall<.4&&result.clear);
 assert.deepEqual(errors,[]);console.log('OK push');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
