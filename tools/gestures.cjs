const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:920,height:620}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForFunction(()=>ready&&clock>.01);
 await p.evaluate(()=>{cam.dist=3;cam.mode=1;cam.pitch=.09;cam.reach=null});
 await p.keyboard.press('Shift+g');await p.waitForSelector('#gestures');
 await p.screenshot({path:'tasks/hassut-eleet/after/menu.png'});
 await p.keyboard.press('1');
 await p.waitForFunction(()=>player.emote===0&&player.parts.rElbow.rotation.z>.84);
 await p.screenshot({path:'tasks/hassut-eleet/after/wave.png'});
 assert(await p.evaluate(()=>!finder.open&&!paused&&gestureMenu.hidden));
 await p.keyboard.down('w');await p.waitForFunction(()=>player.emote==null);await p.keyboard.up('w');
 await p.keyboard.press('Shift+g');await p.keyboard.press('Escape');
 assert(await p.evaluate(()=>gestureMenu.hidden&&!paused));
 await p.keyboard.press('Shift+g');
 assert.equal(await p.locator('#gestures>div button').count(),130);
 await p.selectOption('#gestures select','Tanssit');await p.fill('#gestures input','moon walk');await p.keyboard.press('Enter');
 await p.waitForFunction(()=>player.emote===101);
 assert(await p.evaluate(()=>{
   const {x,y}=player;
   const angles=[.75,1.25].map(t=>{
    player.emoteStart=clock-t;pose(player,0,0);
    const angle=s=>['Leg','Knee','Foot'].reduce((sum,j)=>sum+player.parts[s+j].rotation.x,0);
    return angle('l')-angle('r');
   });
   return angles[0]<-.45&&angles[1]>.45&&player.x===x&&player.y===y;
 }));
 const count=await p.evaluate(()=>{
   const poses=new Set();
   for(let id=0;id<130;id++){
     const samples=[];
     for(const age of [.53,1.3,2.1]){
      player.emote=id;player.emoteStart=clock-age;pose(player,0,0);
      for(const joint of ['head','chest','lArm','rArm','lElbow','rElbow']){
       const r=player.parts[joint].rotation;samples.push(r.x,r.y,r.z);
      }
     }
     if(!samples.every(Number.isFinite))throw Error('Invalid pose '+id);
     poses.add(JSON.stringify(samples));
   }
   return poses.size;
 });
 assert.equal(count,130);
 await p.keyboard.press('Shift+g');await p.fill('#gestures input','67');await p.keyboard.press('Enter');
 await p.waitForFunction(()=>player.emote===102);
 await p.keyboard.press('Shift+g');await p.selectOption('#gestures select','Meemit');
 assert.equal(await p.locator('#gestures>div button').count(),8);
 await p.screenshot({path:'tasks/hassut-eleet/after/memes.png'});
 await p.fill('#gestures input','scuuba');await p.keyboard.press('Enter');
 await p.waitForFunction(()=>player.emote===103&&player.parts.hips.position.y<.68);
 await p.screenshot({path:'tasks/hassut-eleet/after/scuuba.png'});
 await p.keyboard.press('Shift+g');await p.selectOption('#gestures select','Hassut');
 assert.equal(await p.locator('#gestures>div button').count(),15);
 await p.screenshot({path:'tasks/hassut-eleet/after/hassut.png'});
 await p.getByText('Matotamppaaja',{exact:false}).first().click();
 await p.waitForFunction(()=>player.emote===124);
 assert.deepEqual(errors,[]);console.log('Gesture menu, wave, move, Esc OK');
 }finally{await browser.close()}
})();
