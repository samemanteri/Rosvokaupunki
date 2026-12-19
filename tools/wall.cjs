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
 await p.evaluate(()=>{
  book.clothes.push('koko');book.look.worn.outfit='koko';applyJacket();
  for(const b of buildings){
   if(b.levels<3||Math.hypot(b.x0-player.x,b.y0-player.y)>80)continue;
   for(let i=0;i<b.g.length;i++){
    const [x,y]=b.g[i],[u,v]=b.g[(i+1)%b.g.length];
    if(Math.hypot(x-u,y-v)<6)continue;
    for(const a of [Math.atan2(y-v,u-x),Math.atan2(v-y,x-u)]){
     const px=(x+u)/2-.44*sin(a),py=(y+v)/2-.44*cos(a);
     if(footBlocked(px,py)||blocked(px-5*sin(a),py-5*cos(a))||poolDepth(px,py)>0||!stormRules.wallAt({x:px,y:py},a,nearby,height(px,py)))continue;
     player.x=px;player.y=py;player.heading=cam.yaw=a;return;
    }
   }
  }
  throw Error('fixture');
 });
 await p.keyboard.down('Shift');await p.keyboard.down('w');
 await p.waitForFunction(()=>player.wall&&player.jumpY>2,null,{timeout:8500});
 await p.screenshot({path:'tasks/seinajuoksu/after/wall.jpg'});
 await p.keyboard.press('Space');await p.keyboard.up('w');await p.keyboard.up('Shift');
 await p.waitForFunction(()=>!player.wall&&player.wallKick>0,null,{timeout:5000});
 assert.deepEqual(errors,[]);console.log('Wall run and kick OK');
 }finally{await browser.close()}
})();
