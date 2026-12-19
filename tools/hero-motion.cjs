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
 await p.evaluate(()=>{book.clothes.push('gala',...stormRules.heroes.map(h=>h.id));book.look.worn={outfit:'gala'};applyJacket();renderer.setSize(420,420);camera.aspect=1;camera.updateProjectionMatrix()});
 const toggle=async()=>{await p.keyboard.down('4');await p.keyboard.press('2');await p.keyboard.up('4')};
 const fs=require('fs');fs.mkdirSync('tasks/kokoliike/after',{recursive:true});
 for(const id of ['myrsky','kuura','loimu','haive','koko']){
  await p.evaluate(id=>book.look.lastHero=id,id);
  for(const on of [true,false]){
   await toggle();
   const pic=await p.evaluate(({id,on})=>{
    const buf=player.heroVoice?.source.buffer;
    if(!buf||buf!==gestureClip(id+(on?'/on':'/off')))throw Error('wrong sound');
    const data=buf.getChannelData(0);
    if(!data.every(Number.isFinite)||!data.slice(15100,16700).some(x=>Math.abs(x)>.05))throw Error('quiet change');
    const a=player.change;
    if(!a||a.hero.id!==id||a.on!==on)throw Error('wrong change');
    a.start=clock-.79;pose(player,0,.01);
    if(!player.style.garments[on?id:'gala'][0].visible)throw Error('outfit');
    const v=V(player.x,floorY(player.x,player.y)+1,-player.y);
    camera.position.copy(v).addScaledVector(V(sin(player.heading+.35),.21,-cos(player.heading+.35)),2.65);
    camera.lookAt(v);renderer.render(scene,camera);
    const pic=renderer.domElement.toDataURL('image/jpeg',.91);
    a.start=clock-2;if(player.style.cast)player.style.cast.start=clock-2;pose(player,0,.01);
    if(player.change||player.heroFX.visible||player.style.cape.visible!==on)throw Error('cleanup');
    return pic;
   },{id,on});
   fs.writeFileSync('tasks/kokoliike/after/'+id+on+'.jpg',Buffer.from(pic.split(',')[1],'base64'));
  }
 }
 await p.evaluate(()=>{
  heroSound(player,'koko',true);const old=player.heroVoice;
  heroSound(player,'haive',false);
  if(old===player.heroVoice)throw Error('interrupt');
  book.prefs.volume=0;heroSound(player,'loimu',true);
  if(player.heroVoice)throw Error('mute');
 });
 assert.deepEqual(errors,[]);console.log('5 transformations and returns OK');
 }finally{await browser.close()}
})();
