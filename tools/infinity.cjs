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
 await p.keyboard.press('k');await p.click('#clothes-shop');
 const suit=()=>p.click('[data-slot=outfit]');
 await suit();
 const pick=()=>p.click('[data-wear=infinity]');
 await pick();assert(await p.isDisabled('#wear-buy'));
 assert(await p.evaluate(()=>clothingRack.every(o=>o.id==='infinity'||o.price<99999)));
 for(let n=0;n<4;n++)await p.locator('.fit-photo button').first().click();
 await p.locator('#mirror').screenshot({path:process.argv[2]||'qa/latest/infinity.png'});
 await p.evaluate(()=>player.money=100000);
 await pick();await p.click('#wear-buy');
 assert(await p.evaluate(()=>player.money===1&&book.look.worn.outfit==='infinity'));
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.money===1&&book.look.worn.outfit==='infinity'&&player.style.garments.infinity.length>30));
 assert(await p.evaluate(()=>{
 const cape=player.style.cape;
 const pos=cape.geometry.attributes.position;
 pose(player,0,0);const z=pos.getZ(pos.count-1);
 pose(player,5.8,.016);return cape.visible&&pos.getZ(pos.count-1)>z+.3;
 }));
 const result=await p.evaluate(()=>{
   const {x,y}=player;
   function sample(outfit,run,jump){
     book.look.worn.outfit=outfit;stopMotion();Object.assign(player,{x,y});
     keys.KeyW=!jump;keys.ShiftLeft=run;jumpRequest=jump?.1:0;
     let peak=0;
     for(let i=0;i<(jump?90:1);i++){updatePlayerFoot(1/90);peak=Math.max(peak,player.jumpY)}
     release();return jump?peak:Math.hypot(player.vx,player.vyPlanar);
   }
   const ratios=[[false,false],[true,false],[false,true]].map(([r,j])=>sample('infinity',r,j)/sample('',r,j));
   book.look.worn.outfit='infinity';updateHUD();
   return {ratios,hud:document.querySelector('#mode').textContent};
 });
 console.log(result);assert(result.ratios.every(v=>Math.abs(v-1.5)<.02));assert(result.hud.includes('+50 %'));
 assert.deepEqual(errors,[]);console.log('OK Infinity');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
