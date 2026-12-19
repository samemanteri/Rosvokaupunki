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
 for(const id of [2,4]){
 await p.keyboard.press('p');console.log(await p.evaluate(()=>[planetMenu.open,player.jumpY,player.flying,paused,!!room,finder.open]));await p.click('[data-planet="'+id+'"]',{timeout:12000});
 await p.evaluate(()=>{planetTrip.q.age=4;planetTrip.q.z=32;planetFrame(.01)});
 await p.keyboard.press('Shift+e');
 await p.evaluate(()=>planetFrame(3.4));
 assert.equal(await p.evaluate(()=>planetTrip.q.fly),false);
 await p.keyboard.down('w');await p.evaluate(()=>planetFrame(.5));await p.keyboard.up('w');
 assert(await p.evaluate(()=>planetTrip.q.y>0));
 await p.screenshot({path:'tasks/planeettalento/after/'+(id===2?'mars':'saturn')+'.jpg'});
 await p.keyboard.press('Shift+e');await p.evaluate(()=>planetFrame(.01));assert(await p.evaluate(()=>planetTrip.q.z>0));
 await p.keyboard.press('p');assert(await p.evaluate(()=>!planetTrip));
 }
 assert.deepEqual(errors,[]);console.log('trip ok');
 }finally{await browser.close()}
})();