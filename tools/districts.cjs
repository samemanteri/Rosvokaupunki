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
 await wait();await p.keyboard.press('m');
 await p.locator('#districts').screenshot({path:'tasks/iso-kartta/after/map.png'});
 await p.keyboard.press('Escape');
 await p.keyboard.press('e');await p.waitForFunction(()=>player.inCar!==null);
 assert.equal(await p.evaluate(()=>presets.indexOf(neighbour(0,-1))),26);
 for(const [x,y,id] of [[-491,0,2],[0,491,1],[491,0,7],[0,491,6],[-491,0,5],[0,491,3],[491,0,4]]){
 const state=await p.evaluate(([x,y])=>{
 Object.assign(player,{x,y});Object.assign(player.inCar,{x,y});
 edgeReady=true;updateHUD();
 return [presets.indexOf(world),!!player.inCar,blocked(player.x,player.y),paused,world.name];
 },[x,y]);
 console.log(state);assert.deepEqual(state.slice(0,4),[id,true,false,false]);
 }
 await p.reload();await wait();
 assert.ok(await p.evaluate(()=>world===presets[4] && !!player.inCar));
 await p.keyboard.press('m');
 const r=await p.locator('#districts').boundingBox();
 await p.mouse.click(r.x+r.width*.7,r.y+r.height*4.5/7);
 await p.waitForFunction(()=>world===presets[0]&&!paused);
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
