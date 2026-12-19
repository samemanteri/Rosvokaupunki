const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1024,height:850}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});

 await p.goto(require('url').pathToFileURL(process.argv[2]).href,{timeout:90000});
 const wait=()=>p.waitForFunction(()=>ready && clock>0.01);
 await wait();
 p.setDefaultTimeout(35000);
 const key=k=>p.keyboard.press(k),click=id=>p.click('#'+id);
 const shop=async()=>{await key('k');await click('fleet-shop')};
 await shop();
 const snap=async n=>p.screenshot({path:process.argv[3]+n+'.png'});
 await snap('shop');
 assert(await p.evaluate(()=>cars.some(c=>c.ctrl==='parked'&&c.model?.title==='Neon GT')&&new Set(cars.filter(c=>c.ctrl==='ai'&&c.model?.special!=null).map(c=>c.model.id)).size===6));
 await click('fleet-delivery');
 await p.waitForFunction(()=>cars.some(c=>c.owned));await snap('street');
 await key('e');await p.waitForFunction(()=>player.inCar);await snap('drive');
 assert.deepEqual(errors,[]);
 assert(await p.evaluate(()=>player.inCar.model.title==='Rantakirppu'&&player.money===0));
 console.log(errors,await p.evaluate(()=>[player.inCar.model.title,cars.length]));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
