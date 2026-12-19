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
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text().slice(0,500))});
 await p.selectOption('#fleet-filter','Erikoisautot');
 const data=await p.evaluate(()=>{
 const sheet=document.createElement('canvas');sheet.width=900;sheet.height=390;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#213648';ctx.fillRect(0,0,900,390);
 const canvas=document.querySelector('#offers canvas');
 specials.forEach((m,i)=>{
 document.querySelector('[data-model="'+m.id+'"]').click();
 const x=i%3*300,y=Math.floor(i/3)*195;
 ctx.save();ctx.translate(x,y+168);ctx.scale(1,-1);ctx.drawImage(canvas,0,0,300,168);ctx.restore();
 ctx.fillStyle='#ffffff';ctx.font='16px Arial';ctx.textAlign='center';ctx.fillText(m.title,x+150,y+180);
 });
 const pics=new Set();
 for(let i=0;i<22;i++){
 const sel=document.querySelector('#finish');sel.value=String(i);sel.onchange();pics.add(canvas.toDataURL());
 }
 return [sheet.toDataURL().split(',')[1],pics.size];
 });
 require('fs').writeFileSync(process.argv[2]||'qa/latest/special.png',Buffer.from(data[0],'base64'));
 assert.deepEqual(errors,[]);assert.equal(data[1],22);
 await p.click('[data-model="custom-2"]');await p.selectOption('#finish','1');
 await click('fleet-action');await click('fleet-action');await key('e');
 assert(await p.evaluate(()=>player.inCar?.finish===1));
 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar.speed>1);await p.keyboard.up('w');
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.model?.id==='custom-2'&&player.inCar.finish===1&&player.money===0));
 assert.deepEqual(errors,[]);console.log('OK special');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
