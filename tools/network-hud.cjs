const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.NET_ACCOUNT={name:'Testi',id:1};
  window.WebSocket=class{
   constructor(){window.socket=this;this.readyState=1;this.bufferedAmount=0}
   send(s){window.packet=JSON.parse(s)}
  };
 });
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForFunction(()=>window.socket&&ready);
 await p.evaluate(()=>{
   const self={id:1,city:0,x:player.x,y:player.y,a:player.heading,kind:'foot',name:'Testi',money:150,job:[0,0],meters:36,spa:false,v:0,z:0,wanted:0};
   window.pushStateTest=(delta={})=>socket.onmessage({data:JSON.stringify({self:{...self,...delta},tick:5400,healthy:true,list:[]})});
   pushStateTest();
 });
 await p.waitForFunction(()=>$('prompt').textContent.includes('24 m'));
 assert.equal(await p.evaluate(()=>hourText()),'18:00');
 assert.equal(await p.evaluate(()=>weatherNow()),'rain');
 await p.keyboard.press('F2');assert.equal(await p.evaluate(()=>cam.mode),1);
 await p.keyboard.press('v');assert.equal(await p.evaluate(()=>cam.mode),2);
 await p.keyboard.press('F2');await p.keyboard.press('h');
 await p.evaluate(()=>pushStateTest({meters:60}));
 await p.waitForFunction(()=>$('prompt').textContent.includes('35'));
 await p.screenshot({path:'tasks/viimeistely-hud/after/network.png'});
 await p.evaluate(()=>{const input=document.createElement('input');document.body.append(input);input.focus()});
 await p.keyboard.down('w');await p.keyboard.press('v');await p.waitForTimeout(200);
 assert.deepEqual(await p.evaluate(()=>[packet.f,cam.mode]),[0,0]);
 await p.keyboard.up('w');
 await p.evaluate(()=>pushStateTest({x:460,y:0,wanted:1,escape:12}));
 await p.waitForFunction(()=>$('locname').textContent.includes('Karista'));
 assert.deepEqual(errors,[]);console.log('Network HUD, clock, weather, focus, camera and border OK');
 }finally{await browser.close()}
})();
