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

 const report=await p.evaluate(()=>{
   const regular=[...cars,...peds].filter(o=>o.beat);
   const from=regular.map(o=>({x:o.x,y:o.y}));
   for(let i=0;i<180;i++)step(1/90);
   const moved=regular.map((o,i)=>dist(o,from[i]));
   const calm=regular.every(o=>!o.chasing)&&!player.wanted;
   wanted(3);dispatch(1/90);
   const units=[...peds.filter(p=>p.type==='cop'),...cars.filter(c=>c.ctrl==='cop')];
   const start=units.filter(o=>!o.beat).map(o=>dist(o,player)),air=flight.root.position;
   let far=hypot(air.x-player.x,air.z+player.y),maxGround=0,maxAir=0;
   for(let i=0;i<360&&alertTime<1;i++){
     const before=units.map(o=>({x:o.x,y:o.y})),pos=air.clone();
     step(1/90);
     maxGround=max(maxGround,...units.map((o,k)=>dist(o,before[k])*90));
     maxAir=max(maxAir,air.distanceTo(pos)*90);
   }
   const pursuit=units.every(o=>o.chasing);
   const pos=units.map(o=>({x:o.x,y:o.y}));
   player.wanted=0;syncCops();
   return {pursuit,moved,calm,start,far,maxGround,maxAir,same:units.every((o,k)=>(o.beat?!o.chasing:o.retiring)&&dist(o,pos[k])===0&&(cars.includes(o)||peds.includes(o)))};
 });
 console.log(report);assert(report.pursuit&&report.calm&&report.moved.length===4&&Math.max(...report.moved.slice(0,2))>1&&Math.max(...report.moved.slice(2))>1&&report.start.length===2&&Math.min(...report.start)>=60&&report.far>95&&report.maxGround<=16.01&&report.maxAir<=35&&report.same);
 assert.deepEqual(errors,[]);console.log('OK patrol');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
