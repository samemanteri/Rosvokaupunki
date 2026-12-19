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
 p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text().slice(-400))});
 await p.evaluate(()=>{mount(presets.find(m=>m.name==='Hallala'));player.money=4000});
 await shop();
 const sheet=await p.evaluate(()=>{
 const sheet=document.createElement('canvas');sheet.width=960;sheet.height=750;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#213648';ctx.fillRect(0,0,960,750);
 const canvas=document.querySelector('#offers canvas'),sel=document.querySelector('#finish');
 if(sel.hidden||sel.options.length!==22)throw Error('palette');
 const ids=['custom-0','ride6-0','craft-boat','craft-yacht','craft-jet','craft-heli'];
 for(const [j,id] of ids.entries()){
 document.querySelector('[data-model="'+id+'"]').click();
 const pics=new Set();
 for(let i=9;i<=21;i++){
 sel.value=String(i);sel.onchange();
 const k=i-9,x=k%4*240,y=Math.floor(k/4)*150;
 const thumb=document.createElement('canvas');thumb.width=120;thumb.height=65;
 thumb.getContext('2d').drawImage(canvas,0,0,120,65);pics.add(thumb.toDataURL());
 if(j===0||i===11){
 const u=j?((j+12)%4)*240:x,v=j?Math.floor((j+12)/4)*150:y;
 ctx.save();ctx.translate(u,v+129);ctx.scale(1,-1);ctx.drawImage(canvas,0,0,240,129);ctx.restore();
 ctx.fillStyle='#ffffff';ctx.font='14px Arial';ctx.textAlign='center';ctx.fillText(j?allRides.find(m=>m.id===id).title:finishes[i][0],u+120,v+142);
 }
 }
 if(pics.size!==13)throw Error(id+' '+pics.size);
 }
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(process.argv[2]||'qa/latest/luxury.png',Buffer.from(sheet,'base64'));
 await p.selectOption('#finish','11');await click('fleet-delivery');
 assert(await p.evaluate(()=>player.inCar?.kind==='heli'&&player.inCar.finish===11));
 await p.reload();await wait();
 assert(await p.evaluate(()=>player.inCar?.finish===11&&property.finishes['craft-heli']===11));
 assert.deepEqual(errors,[]);console.log('OK luxury 6 x 13 + reload');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
