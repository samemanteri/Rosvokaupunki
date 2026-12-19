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
 await p.locator('#gestures>div button').filter({hasText:'Moonwalk'}).click({timeout:20000});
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
 console.log('Movement stops Moonwalk OK');
 await p.keyboard.press('Shift+g');
 const chooser=p.waitForEvent('filechooser');
 await p.locator('#gestures small button').click();
 const wav=Buffer.alloc(8044);
 wav.write('RIFF');wav.writeUInt32LE(8036,4);wav.write('WAVEfmt ',8);
 wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
 wav.writeUInt32LE(8000,24);wav.writeUInt32LE(8000,28);wav.writeUInt16LE(1,32);wav.writeUInt16LE(8,34);
 wav.write('data',36);wav.writeUInt32LE(8000,40);wav.fill(128,44);
 await (await chooser).setFiles({name:'test.wav',mimeType:'audio/wav',buffer:wav});
 await p.waitForFunction(()=>gestureClip(101).duration===1);
 await p.evaluate(()=>moonStorage());
 await p.reload();await p.waitForFunction(()=>ready&&gestureClips.get(101)?.duration===1);
 await p.keyboard.press('Shift+g');
 await p.locator('#gestures>div button').filter({hasText:'Moonwalk'}).click();
 await p.waitForFunction(()=>gestureVoices.get(player)?.source.buffer.duration===1);
 assert.equal(p.context().pages().length,1);assert.deepEqual(errors,[]);
 console.log('Import, reload and playback without popup OK');
 }finally{await browser.close()}
})()