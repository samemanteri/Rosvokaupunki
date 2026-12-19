const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage();
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForFunction(()=>ready&&clock>.01);

 await p.evaluate(()=>{
   cars=[];blocked=()=>false;
   cam.yaw=0;
   const cop=peds.find(a=>a.type==='cop');
   peds=[cop];Object.assign(cop,{x:player.x,y:player.y+5,heading:PI,wait:10});
 });
 await p.keyboard.press('Shift+f');
 assert(await p.evaluate(()=>player.wanted===1&&peds[0].down>0&&player.zapReady>clock));
 assert(await p.evaluate(()=>{
   const c=peds[0];c.down=0;player.wanted=2;
   for(let i=0;i<60;i++)policeStun(c,.01,true);
   const ok=player.down>1&&!canStrike();
   pose(player,0,.01);
   peds=[];cars=[];for(let i=0;i<160;i++)step(.012);
   return ok&&!player.down;
 }));
 console.log('Keyboard, player and police stun OK');
 }finally{await browser.close()}
})();
