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
 await p.evaluate(()=>{player.money=321;saveGame();const s=JSON.parse(localStorage.getItem(SLOT));localStorage.setItem(SLOT,JSON.stringify({...s,hp:0,healDelay:4}))});
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.money===321&&!document.querySelector('#defeat,#hpText,#hpFill')&&!('hp' in player)&&vipModels.filter(m=>m.motoEdition).length===6));
 await p.keyboard.down('w');await p.waitForFunction(()=>player.speed>0);await p.keyboard.up('w');
 assert.deepEqual(errors,[]);console.log('old save ok')
 }finally{await browser.close()}
})();
