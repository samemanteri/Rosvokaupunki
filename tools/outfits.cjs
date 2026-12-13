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
 await p.keyboard.press('k');await p.click('#clothes-shop');
 const suit=()=>p.click('[data-slot=outfit]');
 await suit();
 const image=await p.evaluate(()=>{
 const sets=clothingRack.filter(x=>x.slot==='outfit'&&!x.stage);
 if(new Set(sets.map(x=>x.id)).size!==50)throw Error('count');
 const sheet=document.createElement('canvas');sheet.width=1650;sheet.height=1125;
 const c=sheet.getContext('2d');c.fillStyle='#153040';c.fillRect(0,0,sheet.width,sheet.height);
 sets.forEach((item,i)=>{
 document.querySelector('[data-wear="'+item.id+'"]').click();
 const x=i%10*165,y=Math.floor(i/10)*225;
 c.save();c.translate(x,y+193);c.scale(1,-1);c.drawImage($('mirror'),0,0,158,193);c.restore();
 c.fillStyle='#ffffff';c.font='13px Arial';c.textAlign='center';c.fillText(item.title,x+80,y+210,156);
 });
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(process.argv[2]||'qa/latest/outfits.png',Buffer.from(image,'base64'));
 assert.equal(await p.evaluate(()=>player.money),150);
 await p.fill('[type=search][aria-label="Hae asua tai teemaa"]','talvi');
 assert.equal(await p.locator('[data-wear^="set-"]:visible').count(),7);
 await p.click('[data-wear=set-puffer-lumi-pom]');await p.click('#wear-buy');
 await p.keyboard.press('Escape');await p.reload();await wait();
 assert(await p.evaluate(()=>book.look.worn.outfit==='set-puffer-lumi-pom'&&player.money===42&&player.style.garments.pom[0].visible));
 await p.keyboard.press('k');await p.click('#clothes-shop');await suit();
 await p.click('[data-wear=""]');await p.click('#wear-buy');
 assert(await p.evaluate(()=>!player.style.garments.pom[0].visible&&player.money===42));
 assert.deepEqual(errors,[]);console.log('OK 50');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
