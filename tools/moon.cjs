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
 await p.evaluate(()=>{book.clothes.push('myrsky');book.look.worn.outfit='myrsky';applyJacket();player.flying=true;player.jumpY=1600;player.landing=false});
 await p.evaluate(()=>{book.clothes.push('myrsky');book.look.worn.outfit='myrsky';applyJacket();player.flying=true;player.jumpY=1600;player.landing=false;cam.yaw=sky.material.uniforms.orbitYaw.value});
 await p.keyboard.down('w');await p.evaluate(()=>{if(!planetTrip)earthCourse(1.5)});await p.keyboard.up('w');
 assert.equal(await p.evaluate(()=>planetTrip.q.id),7);
 await p.evaluate(()=>{planetTrip.q.age=4;planetTrip.q.z=32;planetFrame(.01)});
 await p.keyboard.press('Shift+e');await p.evaluate(()=>planetFrame(3.4));
 assert.equal(await p.evaluate(()=>planetTrip.q.fly),false);
 await p.screenshot({path:'tasks/kuumatka/after/moon.jpg'});
 await p.keyboard.press('Shift+e');await p.evaluate(()=>planetFrame(.01));
 await p.keyboard.down('Space');await p.evaluate(()=>planetFrame(5));await p.keyboard.up('Space');
 await p.evaluate(()=>{cam.yaw=-.24;planetFrame(.02)});
 await p.screenshot({path:'tasks/kuumatka/after/orbit.jpg'});
 await p.keyboard.down('w');await p.evaluate(()=>planetFrame(1.5));await p.keyboard.up('w');
 assert.equal(await p.evaluate(()=>planetTrip.q.id),2);
 await p.evaluate(()=>{planetTrip.q.age=5;planetTrip.q.z=65;cam.yaw=2.78});
 await p.keyboard.down('w');await p.evaluate(()=>{if(planetTrip)planetFrame(1.5)});await p.keyboard.up('w');assert(await p.evaluate(()=>!planetTrip));assert.deepEqual(errors,[]);console.log('Earth Moon Mars Earth OK');
 }finally{await browser.close()}
})();
