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
 await p.keyboard.press('t');await p.waitForSelector('#bag-search',{timeout:6000});
 assert.equal(await p.locator('#bag-items article').count(),102);
 await p.locator('#bag-search').fill('kitara');
 assert(await p.locator('#bag-items article:visible button').first().isEnabled());
 await p.keyboard.press('Escape');await p.click('#bag-open',{timeout:7000});
 assert(await p.isVisible('#bag-search'));assert.deepEqual(errors,[]);console.log('net ok');
 }finally{await browser.close()}
})();
