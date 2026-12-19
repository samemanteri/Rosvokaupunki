const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:800,height:540}});
 p.on('pageerror',console.error);
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForFunction(()=>ready&&clock>.01);
 await p.evaluate(()=>{cam.dist=3;cam.yaw=player.heading+1.25;cam.pitch=.17;cam.reach=null;document.body.classList.add('clean')});
 for(const [key,n] of [['c',1],['x',2],['x',0]]){
 await p.keyboard.press(key);
 await p.waitForFunction(n=>player.stance===n&&(n===0?player.flat<.01:n===1?player.low>.99:player.flat>.99),n);
 const info=await p.evaluate(()=>{
 const r={};player.g.updateMatrixWorld(true);
 for(const k of ['head','hips','lArm','lElbow','lKnee','lFoot']){
 const o=player.parts[k],v=o.getWorldPosition(V(0,0,0));
 r[k]=[+(v.y-height(v.x,-v.z)).toFixed(2),o.parent.name];
 }return r});
 console.log(n,info);
 if(n)await p.screenshot({path:'qa/latest/stance'+n+'.png'});
 assert(info.head[0]>(n===2?.18:n===1?.9:1.45));
 }
 }finally{await browser.close()}
})()
