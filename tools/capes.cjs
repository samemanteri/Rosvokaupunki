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
 await p.click('[data-slot=cape]');
 const sheet=await p.evaluate(()=>{
 const sheet=document.createElement('canvas');sheet.width=760;sheet.height=750;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#153040';ctx.fillRect(0,0,760,750);
 capeRack.forEach((m,i)=>{
 document.querySelector('[data-wear="'+m.id+'"]').click();
 const x=i%4*190,y=Math.floor(i/4)*250;
 ctx.save();ctx.translate(x,y+216);ctx.scale(1,-1);ctx.drawImage(document.querySelector('#mirror'),0,0,180,216);ctx.restore();
 ctx.fillStyle='#fff';ctx.font='14px Arial';ctx.textAlign='center';ctx.fillText(m.title+' · '+m.price+' €',x+95,y+232);
 });
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(process.argv[2]||'qa/latest/capes.png',Buffer.from(sheet,'base64'));
 assert(await p.isDisabled('#wear-buy'));
 await p.click('[data-wear=cape-star]');await p.locator('#wear-color').fill('#cc5522');await p.click('#wear-buy');
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.money===115&&book.look.worn.cape==='cape-star'&&book.look.dyes['cape-star']===0xcc5522&&player.style.cape.visible));
 await p.keyboard.press('k');await p.click('#clothes-shop');await p.click('[data-slot=cape]');
 await p.click('[data-wear=""]');await p.click('#wear-buy');
 assert(await p.evaluate(()=>!player.style.cape.visible&&player.money===115));
 await p.click('[data-wear=cape-star]');await p.click('#wear-buy');
 assert(await p.evaluate(()=>player.style.cape.visible&&player.money===115));
 assert.deepEqual(errors,[]);console.log('OK capes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
