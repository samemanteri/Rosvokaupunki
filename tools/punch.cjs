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

 await p.mouse.move(512,424);await p.mouse.down();await p.mouse.move(550,424);await p.mouse.move(512,424);await p.mouse.up();
 assert(await p.evaluate(()=>player.strikeAt==null));
 await p.keyboard.press('7');
 assert.equal(await p.evaluate(()=>player.wanted),0);
 for(let i=1;i<=7;i++){
   await p.evaluate(()=>{
     cam.yaw=0;const target=peds.find(o=>o.type==='ped'&&!o.down);
     Object.assign(target,{x:player.x,y:player.y+1,heading:PI});
   });
   await p.mouse.click(512,424);
   await p.waitForFunction(n=>player.punchHits===n&&canStrike(),i%7,{timeout:8000});
   assert.equal(await p.evaluate(()=>player.wanted),i===7?1:0);
   if(i===4){await p.evaluate(()=>saveGame());await p.reload();await wait();assert.equal(await p.evaluate(()=>player.punchHits),4)}
 }
 assert.deepEqual(errors,[]);console.log('OK punch');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
