const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage();
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForFunction(()=>ready&&clock>.01);
 assert.deepEqual(await p.evaluate(()=>{
   const cop={type:'cop',down:0,chasing:true,x:0,y:0,heading:0};
   cars=[];peds=[cop];height=()=>0;blocked=()=>false;
   Object.assign(player,{x:0,y:20,stance:0,wanted:1,inCar:null});
   const seen=()=>{lastSeen=clock-1;updateWanted(.1);return lastSeen===clock};
   const results=[seen()];player.stance=1;results.push(seen());
   player.y=11;results.push(seen());player.stance=2;results.push(seen());
   player.y=1;blocked=()=>true;results.push(seen(),searchPoint().y,alertTime);
   const b=level.userData.bushes[0];
   blocked=()=>false;
   Object.assign(player,b);Object.assign(cop,{x:b.x,y:b.y-4});
   results.push(seen());player.stance=1;results.push(seen());
   extraHud();results.push(document.getElementById('risk').textContent.startsWith('Puskassa'));
   player.stance=0;results.push(seen());player.stance=1;player.y+=2;results.push(seen());
   return results;
 }),[true,false,true,false,false,11,0,false,false,true,true,true]);
 console.log('Browser stealth OK');
 }finally{await browser.close()}
})();
