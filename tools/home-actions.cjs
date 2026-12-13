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
 const shot=name=>p.screenshot({path:'tasks/huonetoimet/after/'+name+'.png'});
 const key=k=>p.keyboard.press(k);
 const click=id=>p.click('#'+id);
 await p.evaluate(()=>{player.money=8000;property.vehicles.car=0xff8020;property.wear.car=newRideCondition()});
 await key('k');await click('lot-shop');await click('site-1');await click('lot-buy');
 await p.getByRole('button',{name:'Luksus',exact:true}).click();
 await p.getByRole('button',{name:'Hovi',exact:true}).click();
 await shot('shop');await click('lot-build');await click('lot-confirm');
 await p.waitForFunction(()=>!paused&&property.plots[0].model===65);
 await shot('house'); await key('f');await p.waitForFunction(()=>room?.plan?.villa);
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
 await use('kitchen');await p.waitForSelector('#cook-0');await key('Escape');
 await use('sofa');await click('home-music');await p.waitForSelector('#phone');await key('Escape');
 await use('table');await click('home-cancel');
 await use('dining');const cash=await p.evaluate(()=>player.money);await click('home-meal');
 assert.equal(await p.evaluate(()=>player.money),cash-15);
 await use('fire');assert.ok(await p.evaluate(()=>homeStudio().fireOff&&!roomScene.userData.flames[0].visible));
 await lift(2);await use('closet');await p.waitForSelector('.fit-layout');await key('Escape');
 await use('bed');await click('home-sleep-8');assert.ok(await p.evaluate(()=>book.market.boost.juoksu>165));
 await lift(3);await use('books');await click('home-read');await shot('books');await key('Escape');
 await use('cinema');await p.waitForSelector('.movie-panel');await key('Escape');
 await lift(4);await use('spa');assert.ok(await p.evaluate(()=>book.market.boost.hyppy>110));
 await use('bed');await click('home-sleep-1');
 await p.reload();await wait();await lift(1);
 assert.ok(await p.evaluate(()=>homeStudio().fireOff&&!roomScene.userData.flames[0].visible));
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
