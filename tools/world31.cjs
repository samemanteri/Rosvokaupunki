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
 await p.keyboard.press('m');
 await p.locator('#districts').screenshot({path:'tasks/kartta31/after/map.png'});
 const rect=await p.locator('#districts').boundingBox();
 await p.mouse.click(rect.x+rect.width*.3,rect.y+rect.height/14);
 await p.waitForFunction(()=>world===presets[8]&&!paused);
 await p.screenshot({path:'tasks/kartta31/after/town.png'});
 await p.reload();await wait();
 assert(await p.evaluate(()=>world===presets[8]));
 const report=await p.evaluate(()=>{
   const results=[];
   if(new Set(districtOrder.filter(x=>x!=null)).size!==31)throw Error('map');
   for(const town of presets){
     mount(town);
     if(!stamp||level.userData.lots.length!==3||!doors.length||blocked(player.x,player.y))throw Error(town.name+' start');
     for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
       if(!neighbour(dx,dy))continue;
       const s={crossing:{dx,dy,offset:0}};
       districtEntry(s);
       if(hull(s.x,s.y,s.heading))throw Error(town.name+' crossing');
     }
     results.push([town.name,doors.length,roads.length]);
   }
   return results;
 });
 console.log(report);
 await p.reload();await wait();
 assert.equal(await p.evaluate(()=>book.visits.length),31);
 assert(await p.evaluate(()=>{const target=neighbour(0,1);player.y=490;player.x=0;return crossDistrict()&&world===target}));
 assert.deepEqual(errors,[]);console.log('OK 31');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
