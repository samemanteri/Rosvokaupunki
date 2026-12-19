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
 await p.evaluate(()=>mount(presets.find(m=>m.name==='Hallala')));
 const vip=async()=>{await key('k');await click('vip-shop')};
 await vip();assert(await p.isDisabled('#fleet-action'));
 const sheet=await p.evaluate(()=>{
 const sheet=document.createElement('canvas');sheet.width=1000;sheet.height=810;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#132437';ctx.fillRect(0,0,1000,810);
 vipModels.forEach((m,i)=>{
 document.querySelector('[data-model="'+m.id+'"]').click();
 const x=i%4*250,y=Math.floor(i/4)*270;
 ctx.save();ctx.translate(x,y+196);ctx.scale(1,-1);ctx.drawImage(document.querySelector('#offers canvas'),0,0,250,140);ctx.restore();
 ctx.fillStyle='#ffda78';ctx.font='bold 17px Arial';ctx.textAlign='center';ctx.fillText(m.title,x+125,y+216);
 ctx.font='15px Arial';ctx.fillStyle='#f0f5ff';ctx.fillText((m.type||modelsForSale[m.kind].title)+' · '+m.price+' €',x+125,y+241);
 });
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(process.argv[2]||'qa/latest/vip.png',Buffer.from(sheet,'base64'));
 await p.evaluate(()=>player.money=15000);
 for(const id of ['vip-0','vip-6']){
 await p.click('[data-model="'+id+'"]');await click('fleet-delivery');
 if(id==='vip-0')await key('e');
 const verify=()=>p.evaluate(id=>{const c=player.inCar;return c?.model.id===id&&!!c.body.getObjectByName('VIP diamond')&&!!c.body.getObjectByName('VIP gold')&&c.finish===c.model.finish},id);
 assert(await verify());await p.reload();await wait();assert(await verify());
 if(id==='vip-0'){await key('e');await vip()}
 }
 assert.deepEqual(errors,[]);console.log('OK VIP');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
