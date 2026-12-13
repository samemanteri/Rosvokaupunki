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
 await p.keyboard.press('e');
 assert(await p.evaluate(()=>{
 const car=player.inCar;
 if(!car)return false;
 Object.assign(car,{x:490,y:0,speed:14,heading:PI/2});
 Object.assign(player,{x:490,y:0});
 return crossDistrict()&&world.name==='Harjula'&&player.inCar?.paint===car.paint&&player.inCar.speed>0&&player.inCar.brokenDoor===car.brokenDoor;
 }));
 assert.deepEqual(errors,[]);console.log('OK Helsinki → Harjula');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
