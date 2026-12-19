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
 const expected=await p.evaluate(()=>{
   const c=player.inCar;
   const town=presets[22];
   mount(town,{crossing:{dx:1,dy:0,offset:0},car:{kind:'car',paint:c.paint}});
   Object.assign(player.inCar,{x:490,y:0,heading:PI/2,speed:0});
   Object.assign(player,{x:490,y:0,heading:PI/2});
   updateHUD();
   if(world!==town)throw Error('Stationary crossing');
   player.inCar.speed=-3;
   updateHUD();
   if(world!==town)throw Error('Inward crossing');
   property.collection['base-bike']=0x112233;
   ownedRide('bike',470,0,0,'parked','base-bike');
   Object.assign(player.inCar,{x:477,y:0,heading:PI/2,speed:21});
   Object.assign(player,{x:477,y:0,heading:PI/2});
   return [neighbour(1,0).name,c.paint];
 });
 await p.keyboard.down('w');
 await p.waitForFunction(name=>world.name===name,expected[0]);
 const result=await p.evaluate(()=>[world.name,player.inCar?.paint,player.inCar?.speed,paused,keys.KeyW,player.x]);
 console.log(result);
 assert.equal(result[1],expected[1]);assert(result[2]>15&&!result[3]&&result[4]&&result[5]<0);
 await p.keyboard.up('w');
 await p.reload();await wait();
 assert(await p.evaluate(name=>world.name===name&&!!player.inCar,expected[0]));
 assert(await p.evaluate(()=>property.streetParking['base-bike']?.lat===presets[22].lat));
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
