const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:480,height:480}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForFunction(()=>ready&&clock>.01);
 await p.keyboard.press('Shift+g');
 await p.locator('#gestures button').filter({hasText:'Ilmakitara'}).click({timeout:8000});
 await p.waitForFunction(()=>gestureVoices.has(player),null,{timeout:5000});
 const result=await p.evaluate(async()=>{
  const analyser=soundContext.createAnalyser();
  gestureVoices.get(player).gain.connect(analyser);
  await new Promise(r=>setTimeout(r,160));
  const wave=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(wave);
  let count=0;
  gestureNames.forEach((name,id)=>{
   if(!hasGestureSound(id))return;
   const samples=gestureClip(id).getChannelData(0);
   if(!samples.every(Number.isFinite)||!samples.some(v=>Math.abs(v)>.04))throw Error(name);
   count++;
  });
  return {count,peak:Math.max(...wave)};
 });
 console.log(result);assert(result.peak>.01);
 await p.keyboard.down('w');
 await p.waitForFunction(()=>player.emote==null&&!gestureVoices.size,null,{timeout:5000});
 await p.keyboard.up('w');assert.deepEqual(errors,[]);
 console.log('Movement stops guitar OK');
 }finally{await browser.close()}
})()
