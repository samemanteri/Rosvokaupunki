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
 const key=k=>p.keyboard.press(k),click=id=>p.click('#'+id);
 const shop=async()=>{await key('k');await click('fleet-shop')};
 await shop();
 const sheet=await p.evaluate(()=>{
 const count=cars.length;
 const sheet=document.createElement('canvas');sheet.width=1100;sheet.height=1300;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#213648';ctx.fillRect(0,0,1100,1300);
 fleet.forEach((m,i)=>{
 document.querySelector('[data-model="'+m.id+'"]').click();
 const x=i%5*220,y=Math.floor(i/5)*130;
 ctx.save();ctx.translate(x,y+110);ctx.scale(1,-1);ctx.drawImage(document.querySelector('#offers canvas'),0,0,220,110);ctx.restore();
 ctx.fillStyle='#ffffff';ctx.font='14px Arial';ctx.textAlign='center';ctx.fillText(m.title,x+110,y+119);
 });
 if(fleet.length!==50||cars.length!==count||new Set(fleet.map(m=>m.id)).size!==50)throw Error('catalogue');
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(process.argv[2]||'qa/latest/fleet.png',Buffer.from(sheet,'base64'));
 assert(await p.isDisabled('#fleet-action'));
 await p.selectOption('#fleet-filter','Katupyörä');
 await p.screenshot({path:'tasks/ajoneuvot50/after/shop.png'});
 await click('fleet-action');assert.equal(await p.evaluate(()=>player.money),15);
 await click('fleet-action');await key('e');
 assert(await p.evaluate(()=>player.inCar?.model?.title==='Kiuru'));
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.model?.title==='Kiuru'&&player.money===15));
 await key('e');await p.evaluate(()=>player.money=3000);await shop();
 for(const id of ['ride0-2','ride4-1']){
 await p.click('[data-model="'+id+'"]');await click('fleet-action');
 }
 await click('fleet-action');await key('e');
 assert(await p.evaluate(()=>player.inCar?.model?.title==='Kuriiri'));
 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar.speed>1);await p.keyboard.up('w');
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.model?.title==='Kuriiri'&&Object.keys(property.collection).length===3));
 assert.deepEqual(errors,[]);console.log('OK fleet');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
