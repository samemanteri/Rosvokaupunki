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
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const fs=require('fs');fs.mkdirSync('tasks/planeetat/after',{recursive:true});
 const images=await p.evaluate(()=>{
 paused=true;book.clothes.push('myrsky');book.look.worn.outfit='myrsky';applyJacket();
 player.flying=true;player.jumpY=1600;pose(player,0,.03);
 const base=cam.yaw,shots=[];
 for(const a of [0,1.23,2.17,-2.75,-1.44]){
  cam.yaw=base+a;player.heading=cam.yaw;cam.pitch=a===0?.208:0;
  pose(player,0,.03);updateCamera(.03);atmosphere(.03);renderer.render(scene,camera);
  shots.push(renderer.domElement.toDataURL('image/jpeg',.92));
 }
 player.jumpY=0;atmosphere(.03);if(sky.material.uniforms.orbit.value)throw Error('ground');
 return shots;
 });
 images.forEach((v,i)=>fs.writeFileSync('tasks/planeetat/after/'+i+'.jpg',Buffer.from(v.split(',')[1],'base64')));
 assert.deepEqual(errors,[]);console.log('Space views OK');
 }finally{await browser.close()}
})();
