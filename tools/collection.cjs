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
 const result=await p.evaluate(()=>{
 const result={};
 const root=document.createElement('canvas');root.width=1200;root.height=1000;
 const ctx=root.getContext('2d');ctx.fillStyle='#153040';ctx.fillRect(0,0,1200,1000);
 let i=0;
 for(const slot of ['jacket','pants','shoes','hat']){
  document.querySelector('[data-slot='+slot+']').click();
  if(slot==='hat')document.querySelector('#mirror + div button:nth-child(2)').click();
  const items=clothingRack.filter(x=>x.slot===slot);
  result[slot]=items.length;
  for(const item of items){
   document.querySelector('[data-wear='+item.id+']').click();
   if(!$('wear-buy').textContent.includes(item.price>player.money?'Puuttuu '+(item.price-player.money):String(item.price)))throw Error(item.id);
   if(clothingRack.indexOf(item)<41)continue;
   const x=i%7*170,y=Math.floor(i/7)*200;
   const [sx,sy,w,h]={jacket:[100,85,300,300],pants:[133,260,234,234],hat:[53,0,394,394],shoes:[139,390,222,222]}[slot];
   ctx.save();ctx.translate(x,y+163);ctx.scale(1,-1);ctx.drawImage($('mirror'),sx,612-sy-h,w,h,0,0,164,164);ctx.restore();
   ctx.font='14px Arial';ctx.textAlign='center';ctx.fillStyle='#eefffa';ctx.fillText(item.title,x+82,y+181);i++;
  }
 }
 return [result,root.toDataURL().split(',')[1],player.money];
 });
 assert.deepEqual(result[0],{jacket:19,pants:19,shoes:19,hat:19});
 assert.equal(result[2],150);
 require('fs').writeFileSync(process.argv[2]||'qa/latest/collection.png',Buffer.from(result[1],'base64'));
 await p.click('[data-wear=wizard]');await p.click('#wear-buy');await p.keyboard.press('Escape');
 await p.reload();await wait();
 assert(await p.evaluate(()=>book.look.worn.hat==='wizard'&&player.money===86));
 assert.deepEqual(errors,[]);console.log('OK 76');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
