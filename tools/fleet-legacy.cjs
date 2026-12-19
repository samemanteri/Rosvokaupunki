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
 const legacy=await p.evaluate(()=>{const s=snapshot();s.property.vehicles={car:0x148bcd,bike:0x991122};delete s.property.collection;delete s.property.activeRide;return [SLOT,s]});
 await p.addInitScript(([key,s])=>localStorage.setItem(key,JSON.stringify(s)),legacy);
 await p.reload();await wait();
 assert(await p.evaluate(()=>property.collection['base-car']===0x148bcd&&property.collection['base-bike']===0x991122));
 assert.deepEqual(errors,[]);console.log('OK legacy');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
