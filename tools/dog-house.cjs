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
 const shot=name=>p.screenshot({path:'tasks/lemmikki/after/'+name+'.png'});
 const key=k=>p.keyboard.press(k);
 const click=id=>p.click('#'+id);
 await p.evaluate(()=>{player.money=8000;property.vehicles.car=0xff8020;property.wear.car=newRideCondition()});
 await key('k');await click('pet-shop');await click('pet-dog');await key('Escape');await key('k');await click('lot-shop');await click('site-1');await click('lot-buy');
 await p.getByRole('button',{name:'Luksus',exact:true}).click();
 await p.getByRole('button',{name:'Hovi',exact:true}).click();
 await shot('shop');await click('lot-build');await click('lot-confirm');
 await p.waitForFunction(()=>!paused&&property.plots[0].model===65);
 await shot('house'); await key('f');await p.waitForFunction(()=>room?.plan?.villa);
 const check=async h=>p.waitForFunction(h=>{const d=roomScene?.userData.companion;return d?.root.visible&&d.root.parent===roomScene&&Math.abs(d.root.position.y-h)<.12&&!roomBlocked(d.x,d.y,.25)},h);
 await check(0);
 await p.evaluate(()=>{cam.yaw=PI;cam.dist=3.6;cam.reach=null;updateCamera(0)});
 await shot('inside-dog');
 assert(await p.evaluate(()=>{
 const a=layoutNow();player.x=a.rail-.93;player.heading=0;
 for(let y=a.lo-.3;y<a.hi+1;y+=.03){
 player.y=y;homeStep();followCompanion(.016);
 const d=roomScene.userData.companion;
 if(!d.root.visible||Math.abs(d.root.position.y-stairHeight(a,d.y))>.12)return false;
 }
 return a.upper;
 }));
 await key('F3');await click('lift-4');await check(3.1);
 await p.evaluate(()=>saveGame());await p.reload();await wait();await check(3.1);
 await key('F3');await click('lift-1');await check(0);
 await p.evaluate(()=>leaveRoom(false));
 await p.waitForFunction(()=>level.userData.companion?.root.visible);
 assert.deepEqual(errors,[]);console.log('OK dog house');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
