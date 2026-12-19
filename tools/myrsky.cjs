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
 for(const on of [false,true]){
  await p.keyboard.down('4');await p.keyboard.press('2');await p.keyboard.up('4');
  await p.waitForFunction(()=>player.style.cast?.distance>.24&&player.style.cast?.distance<.72);
  assert(await p.evaluate(()=>player.style.cape.visible&&player.style.cape.position.x>1));
  await p.screenshot({path:'tasks/viittalento/after/'+(on?'paluu':'lahto')+'.jpg'});
  await p.waitForFunction(()=>!player.style.cast);
  assert.equal(await p.evaluate(()=>player.style.cape.visible),on);
  assert.equal(await p.evaluate(()=>stormPower()),on);
 }
 await p.evaluate(()=>{
  const style=player.style;
  castCape(player,false);style.cast.start-=.56;updateCastCape(style);
  const x=style.cape.position.x;
  castCape(player,true);
  if(Math.abs(x-style.cape.position.x)>.001)throw Error('Cape jumped');
  style.cast.start-=2;updateCastCape(style);
  if(style.cast||style.cape.position.length()||!style.cape.visible)throw Error('Cape reset');
 });
 await p.keyboard.press('Shift+q');
 await p.waitForFunction(()=>!stormPanel.hidden&&stormButtons.length===13);
 await p.getByText('Estä poliisin lamautus',{exact:false}).first().click({timeout:5000});
 assert(await p.evaluate(()=>stormEffect(1)));
 await p.keyboard.press('Shift+e');
 await p.waitForFunction(()=>player.flying&&player.jumpY>2);
 await p.keyboard.down('Space');
 await p.waitForFunction(()=>player.jumpY>7);
 await p.keyboard.down('Shift');
 await p.evaluate(()=>{for(let i=0;i<420;i++)updatePlayerFoot(1/90)});
 await p.keyboard.up('Space');await p.keyboard.up('Shift');
 await p.waitForFunction(()=>player.jumpY>=1000&&sky.material.uniforms.orbit.value===1);
 await p.screenshot({path:'tasks/avaruus/after/space.jpg'});
 await p.mouse.move(420,420);await p.mouse.down();await p.mouse.move(515,290);await p.mouse.up();
 await p.keyboard.down('w');assert(await p.evaluate(()=>flightLift()>0));await p.keyboard.up('w');
 await p.keyboard.press('a');await p.keyboard.press('a');
 await p.waitForFunction(()=>player.flipKey==='A');
 await p.evaluate(()=>{
   for(const k of ['W','S','A','D']){
    player.flipKey=k;player.flipStart=clock-.43;pose(player,16,1/60);
    if(Math.abs(player.parts.hips.quaternion.w)>.84)throw Error('Spin '+k);
   }
   player.flipStart=clock-1;pose(player,0,1/60);cam.pitch=.208;
 });

 await p.keyboard.press('Shift+e');
 await p.evaluate(()=>{for(let i=0;i<1200&&player.flying;i++)updatePlayerFoot(1/90)});
 await p.waitForFunction(()=>!player.flying&&!player.jumpY);
 const kmh=await p.evaluate(()=>{
  keys.KeyW=keys.ShiftLeft=true;
  let peak=0;
  for(let i=0;i<80;i++){updatePlayerFoot(1/90);peak=Math.max(peak,player.speed*3.6)}
  release();return peak;
 });
 console.log('Sprint km/h',kmh);assert(kmh>299&&kmh<=300.01);
 await p.evaluate(()=>{jumpRequest=.1;updatePlayerFoot(1/90)});
 assert(await p.evaluate(()=>player.jumpY>0));
 assert.deepEqual(errors,[]);console.log('Myrsky OK');
 }finally{await browser.close()}
})();
