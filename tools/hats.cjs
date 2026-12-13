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
 const click=s=>p.locator(s).click();
 const money=()=>p.evaluate(()=>player.money);
 const start=await money();
 await p.keyboard.press('k');await click('#clothes-shop');
 await click('[data-wear=hood]');await click('[aria-label="Väri #25ad80"]');await click('#wear-buy');
 await click('[data-slot=hat]');
 await click('#mirror + div button:nth-child(2)');
 await p.locator('#mirror').screenshot({path:'tasks/vaatekauppa/after/cap.png'});
 for(const id of ['beanie','bucket','fedora','beret','backcap','pom']){
   await click('[data-wear='+id+']');
   await p.locator('#mirror').screenshot({path:'tasks/vaatekauppa/after/'+id+'.png'});
 }
 await click('#wear-buy');await click('[aria-label="Väri #3583ed"]');await click('#wear-buy');
 await click('[aria-label="Väri #ffab22"]');
 await p.screenshot({path:'tasks/vaatekauppa/after/hats.png'});
 await p.keyboard.press('Escape');await p.reload();await wait();
 assert.equal(await money(),start-67);
 assert(await p.evaluate(()=>book.look.worn.hat==='pom'&&book.look.dyes.pom===0x3583ed&&book.look.dyes.hood===0x25ad80&&player.style.fabrics.pom.color.equals(col(0x3583ed))));
 await p.keyboard.press('y');await p.fill('#look-jacket','#c73355');await click('#save-look');
 assert(await p.evaluate(()=>book.look.worn.jacket==='hood'&&book.look.dyes.hood===0xc73355));
 assert.deepEqual(errors,[]);console.log('OK hats');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
