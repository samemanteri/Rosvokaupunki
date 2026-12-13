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
 require('fs').mkdirSync('tasks/vaatekauppa/after',{recursive:true});
 const newItems=await p.evaluate(()=>clothingRack.slice(0,19));
 assert.equal(new Set(newItems.map(x=>x.id)).size,19);
 for(const slot of ['jacket','pants','shoes']){
   await click('[data-slot='+slot+']');
   for(const item of newItems.filter(x=>x.slot===slot)){
     await click('[data-wear='+item.id+']');
     assert.equal(await money(),start);
     assert((await p.textContent('#wear-buy')).includes(String(item.price)));
     const png=await p.evaluate(()=>document.querySelector('#mirror').toDataURL().split(',')[1]);
     require('fs').writeFileSync('tasks/vaatekauppa/after/'+item.id+'.png',Buffer.from(png,'base64'));
   }
 }
 await click('[data-slot=jacket]');
 for(const id of ['coat','tee','hood','shorts']){
   if(id==='shorts')await click('[data-slot=pants]');
   await click('[data-wear='+id+']');
   await p.locator('#mirror').screenshot({path:'tasks/vaatekauppa/after/'+id+'.png'});
   if(id==='hood'||id==='shorts')await click('#wear-buy');
 }
 await p.keyboard.press('Escape');
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.style.garments.hood[0].visible&&player.style.garments.shorts[0].visible));
 await p.addInitScript(()=>{if(!sessionStorage.freshClothes){localStorage.clear();sessionStorage.freshClothes='1'}});
 await p.reload();await wait();
 await p.keyboard.press('k');await click('#clothes-shop');
 await click('[data-wear=kulta]');assert(await p.isDisabled('#wear-buy'));
 await click('[data-wear=meri]');assert.equal(await money(),start);
 await p.screenshot({path:'tasks/vaatekauppa/after/shop.png'});
 await click('#wear-buy');assert.equal(await money(),start-55);
 await click('[data-slot=pants]');await click('[data-wear=farkku]');await click('#wear-buy');
 await click('[data-slot=shoes]');await click('[data-wear=tossu]');await click('#wear-buy');
 await click('[data-wear=ilta]');await p.keyboard.press('Escape');
 await p.reload();await wait();
 assert.deepEqual(await p.evaluate(()=>book.look.worn),{jacket:'meri',pants:'farkku',shoes:'tossu'});
 await p.keyboard.press('k');await click('#clothes-shop');
 await click('[data-wear=""]');await click('#wear-buy');
 await click('[data-wear=meri]');await click('#wear-buy');
 assert.equal(await money(),start-115);assert.deepEqual(errors,[]);
 await click('[data-wear=tank]');await click('#wear-buy');
 await p.keyboard.press('Escape');await p.reload();await wait();
 assert(await p.evaluate(()=>book.look.worn.jacket==='tank'&&player.style.garments.tank.every(x=>x.visible)));
 assert.equal(await money(),start-133);
 assert.deepEqual(errors,[]);
 console.log('OK clothes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
