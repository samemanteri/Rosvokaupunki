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
 const shot=name=>p.screenshot({path:'tasks/kokkaus/after/'+name+'.png'});
 const key=k=>p.keyboard.press(k);
 const click=id=>p.click('#'+id);
 await p.evaluate(()=>{player.money=8000;property.vehicles.car=0xff8020;property.wear.car=newRideCondition()});
 await key('k');await click('lot-shop');await click('site-1');await click('lot-buy');
 await p.getByRole('button',{name:'Luksus',exact:true}).click();
 await p.getByRole('button',{name:'Hovi',exact:true}).click();
 await click('lot-build');await click('lot-confirm');
 await p.waitForFunction(()=>!paused&&property.plots[0].model===65);
  await key('f');await p.waitForFunction(()=>room?.plan?.villa);
 assert.ok(await p.evaluate(()=>studioTier()===3 && !!roomScene.userData.studio));
 const use=async id=>{
 const ok=await p.evaluate(id=>{
 const a=layoutNow();
 for(let x=-a.X+.45;x<a.X-.4;x+=.25)for(let y=-a.Y+.45;y<a.Y-.4;y+=.25){
 if(roomBlocked(x,y,.4)||x<a.rail+.42)continue;
 Object.assign(player,{x,y});if(nearActivity()?.id===id)return true;
 }
 return false;
 },id);assert.ok(ok,id);await key('e');console.log(id);
 };
 const lift=async f=>{await key('F3');await click('lift-'+f)};
 await key('F4');await shot('guide');await key('Escape');
 await p.evaluate(()=>{book.market.bag.milk=1;player.money=50});
 assert.deepEqual(await p.evaluate(()=>kitchenRows().filter(r=>!r.out||r.parts.some(x=>!x||x===r.out))),[]);
 assert.equal(await p.evaluate(()=>new Set(kitchenRows().map(r=>r.out[0])).size),200);
 await use('kitchen');await p.waitForSelector('#prepare-home',{timeout:5000});
 assert.equal(await p.locator('#recipe-choice option').count(),100);
 await p.fill('#recipe-search','pizzatai');assert.equal(await p.locator('#recipe-choice option').count(),1);
 await p.fill('#recipe-search','');
 await click('prepare-home');
 await p.waitForFunction(()=>book.market.bag['menu-kaurapuuro']===1);
 assert(await p.evaluate(()=>player.money===47&&!book.market.bag.milk));
 await click('recipe-drink');assert.equal(await p.locator('#recipe-choice option').count(),100);
 for(const i of [9,10,11,12,13,14,15,8])await p.selectOption('#recipe-choice',String(i));
 await click('prepare-home');await p.waitForFunction(()=>book.market.bag['drink-keksipirtelö']===1);
 await shot('drink');
 await p.reload();await wait();
 assert(await p.evaluate(()=>book.market.bag['drink-keksipirtelö']===1&&book.market.bag['menu-kaurapuuro']===1));
 assert.deepEqual(errors,[]);console.log('Cooking OK');
 }finally{await browser.close()}
})();
