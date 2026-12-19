const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1024,height:850}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text().slice(-600))}); await p.route('**/*',r=>r.request().url()==='https://game.test/'?r.fulfill({path:'index.html'}):r.abort());
 await p.goto('https://game.test/');
 const wait=()=>p.waitForFunction(()=>ready && clock>0.01);
 await wait();
 p.setDefaultTimeout(35000);
 const key=k=>p.keyboard.press(k),click=id=>p.click('#'+id);
 const dir=process.argv[2]||'qa/latest/';
 console.log(await p.evaluate(()=>{
 const shops=level.userData.shops;
 const failed=shops.filter(d=>{player.x=d.x;player.y=d.y;return entrance()!==d||blocked(d.x,d.y)});
 if(failed.length||shops.length!==level.userData.street.labels.length)throw Error('shop doors');
 const a=shops.find(d=>!footBlocked(d.x,d.y)&&d.kind===1&&Math.max(Math.abs(d.x),Math.abs(d.y))<440);
 if(!a)throw Error('missing shop');
 Object.assign(player,{x:a.x,y:a.y,heading:a.angle+PI});cam.yaw=player.heading;
 return [shops.length,level.userData.street.labels.length,failed.length,a.shopId];
 }));
 await key('f');await p.waitForFunction(()=>room?.shopId);
 const id=await p.evaluate(()=>room.shopId);
 await p.screenshot({path:dir+'boutique.png'});
 await p.reload();await wait();assert.equal(await p.evaluate(()=>room?.shopId),id);
 await key('f');await p.waitForFunction(()=>!room);
 console.log(await p.evaluate(()=>{
 mount(makeDistrict('Vesitesti',4));
 const ring=world.water.find(g=>g.every(([x,y])=>max(abs(x),abs(y))<450));
 const x=(ring[0][0]+ring[9][0])/2,y=(ring[0][1]+ring[9][1])/2;
 Object.assign(player,{x,y});cam.pitch=.38;cam.yaw=0;
 if(lakeDepth(x,y)<1)throw Error('depth');
 let gap=0;
 for(const c of cars){
 placeCar(c,0);c.g.updateMatrixWorld(true);
 for(const hub of c.tires){
 const v=hub.getWorldPosition(new T.Vector3());
 gap=max(gap,abs(v.y-height(v.x,-v.z)-.343));
 }}
 if(gap>.01)throw Error('tyres '+gap);
 if(roads.some(r=>lakeDepth(r.x,r.y)>.05))throw Error('bridge');
 return {gap,depth:lakeDepth(x,y)};
 }));
 await p.keyboard.down('w');await p.waitForFunction(()=>player.speed>1);await key('Space');
 await p.screenshot({path:dir+'lake.png'});
 assert(await p.evaluate(()=>player.speed>0&&player.speed<2&&player.jumpY===0&&player.body.position.y<-.9));
 await p.keyboard.up('w');
 console.log(await p.evaluate(()=>{
 const y=player.y;
 let x=player.x;
 while(lakeDepth(x,y)>.01)x+=.1;
 const c=cars[0];
 Object.assign(c,{x:x+.3,y,heading:-PI/2,speed:14,slip:0});
 for(let i=0;i<120;i++)drive(c,1/90);
 if(c.speed!==0||lakeDepth(c.x,y)>.83||lakeDepth(c.x,y)<.4)throw Error('shore stop');
 keys.KeyS=true;
 for(let i=0;i<360;i++)drive(c,1/90);
 keys.KeyS=false;
 if(lakeDepth(c.x,y)>.05)throw Error('shore reverse');
 return 'OK shoreline';
 }));
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
