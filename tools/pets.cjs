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
 const key=k=>p.keyboard.press(k),click=id=>p.click('#'+id);
 const shop=async()=>{await key('k');await click('pet-shop')};
 await shop();await p.fill('#pet-name-dog','Keksi');await click('pet-dog');
 assert(await p.isDisabled('#pet-cat'));
 await p.screenshot({path:'tasks/lemmikki/after/shop.png'});
 await key('Escape');await p.reload();await wait();
 assert(await p.evaluate(()=>book.pets.names.dog==='Keksi'&&player.money===55&&level.userData.companion.root.visible));
 await p.evaluate(()=>{cam.dist=3.1;cam.yaw=player.heading+PI;cam.reach=null;updateCamera(0)});
 await p.screenshot({path:'tasks/lemmikki/after/dog.png'});
 await p.evaluate(()=>{cam.yaw=player.heading});
 await p.keyboard.down('w');await p.waitForFunction(()=>level.userData.companion.phase>3);await p.keyboard.up('w');
 await shop();await click('pet-rabbit');await key('Escape');
 await p.waitForFunction(()=>level.userData.companion?.id==='rabbit');
 await shop();await click('pet-dog');await click('pet-rest');await key('Escape');
 await p.waitForFunction(()=>!level.userData.companion);
 assert.equal(await p.evaluate(()=>player.money),10);
 await p.evaluate(()=>{player.money=70});
 await shop();await click('pet-cat');await key('Escape');
 await p.waitForFunction(()=>level.userData.companion?.id==='cat');
 assert.equal(await p.evaluate(()=>player.money),0);
 assert.deepEqual(errors,[]);console.log('OK pets');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
