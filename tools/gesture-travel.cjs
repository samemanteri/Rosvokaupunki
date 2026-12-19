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
 await key('Shift+g');await p.fill('#gestures input','Moonwalk');await key('Enter');
 const stats=await p.evaluate(()=>{
  const origin={x:player.x,y:player.y};
  if(player.emote!==101)throw Error('moonwalk');
  player.heading=0;player.emoteStart=clock;
  for(let i=0;i<270;i++){clock+=1/90;updatePlayerFoot(1/90)}
  const back=origin.y-player.y;
  chooseGesture(111);
  const old=player.y;
  for(let i=0;i<90;i++){clock+=1/90;updatePlayerFoot(1/90)}
  const march=player.y-old;
  keys.KeyW=true;updatePlayerFoot(1/90);keys.KeyW=false;
  const cancelled=player.emote==null;
  const saved=footBlocked;footBlocked=()=>true;
  try{
   player.vx=player.vyPlanar=player.speed=0;
   chooseGesture(122);player.emoteStart=clock-1;
   const start={x:player.x,y:player.y};
   updatePlayerFoot(1/90);
   return {back,march,cancelled,blocked:dist(start,player)===0};
  }finally{footBlocked=saved}
 });
 console.log(stats);assert(stats.back>2.9&&stats.march>.3&&stats.cancelled&&stats.blocked);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
