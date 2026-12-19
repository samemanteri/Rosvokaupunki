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
 await p.click('[data-wear=myrsky]');
 assert(await p.evaluate(()=>book.look.worn.outfit!=='myrsky'));
 assert(await p.isDisabled('#wear-buy'));
 await p.evaluate(()=>player.money=6717);
 await p.click('[data-wear=myrsky]');
 await p.locator('#mirror').screenshot({path:'tasks/supersankari/after/myrsky.png'});
 await p.click('#wear-buy');
 assert(await p.evaluate(()=>book.look.worn.outfit==='myrsky'&&player.money===50));
 await p.reload();await wait();
 assert(await p.evaluate(()=>book.look.worn.outfit==='myrsky'&&player.style.cape.visible&&player.style.garments.myrsky.length>20));
 assert(await p.evaluate(()=>stormPower()));
 const pics=await p.evaluate(()=>{
 paused=true;const out={};renderer.setSize(520,440);camera.aspect=520/440;camera.updateProjectionMatrix();
 const aim=V(player.x,floorY(player.x,player.y)+8.92,-player.y);
 player.flying=true;player.jumpY=8;player.heading=0;
 for(const [name,v,turnRate,angle] of [['hover',0,0,.62],['cruise',16,0,1.3],['boost',120,0,-1.23],['bank',40,3,2.7],['brake',0,0,.63]]){
  for(let i=0;i<36;i++){clock+=1/60;player.heading+=turnRate/60;pose(player,v,1/60)}
  const a=angle+player.heading;
  camera.position.copy(aim).addScaledVector(V(sin(a),.21,-cos(a)),2.55);
  camera.lookAt(aim);renderer.render(scene,camera);
  out[name]=renderer.domElement.toDataURL('image/jpeg',.91);
  if(name==='boost'&&player.parts.hips.rotation.x> -1.35)throw Error('pitch');
  if(name==='bank'&&player.glidePose.bank<.5)throw Error('bank');
 }
 player.flying=false;player.jumpY=0;pose(player,0,1/60);
 if(player.thrusters.some(o=>o.visible)||player.parts.hips.rotation.y||player.glidePose)throw Error('landing');
 return out;
 });
 const fs=require('fs');fs.mkdirSync('tasks/lentoliike/after',{recursive:true});
 for(const [id,url] of Object.entries(pics))fs.writeFileSync('tasks/lentoliike/after/'+id+'.jpg',Buffer.from(url.split(',')[1],'base64'));
 assert.deepEqual(errors,[]);console.log('Flight poses OK');
 }finally{await browser.close()}
})();
