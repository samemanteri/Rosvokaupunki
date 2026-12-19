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
 const dir=process.argv[2]||'qa/latest/';
 await key('k');
 assert(await p.evaluate(()=>{player.money=3000;const lot=level.userData.lots[0];return buyLot(lot)&&visitLot(lot,0)}));
 const shop=async()=>{await key('k');await click('yard-shop')};
 await shop();
 const money=()=>p.evaluate(()=>player.money);
 const before=await money();
 console.log(await p.locator('#yard-slot').innerText());
 const slot=await p.inputValue('#yard-slot');assert(slot);
 const sheet=await p.evaluate(()=>{
 const sheet=document.createElement('canvas');sheet.width=900;sheet.height=840;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#213648';ctx.fillRect(0,0,900,840);
 const sel=document.querySelector('#yard-product');
 Array.from(sel.options).forEach((opt,i)=>{
 sel.value=opt.value;sel.onchange();
 const x=i%4*225,y=Math.floor(i/4)*140;
 ctx.save();ctx.translate(x,y+116);ctx.scale(1,-1);ctx.drawImage(document.querySelector('#offers canvas'),0,0,225,116);ctx.restore();
 ctx.fillStyle='#fff';ctx.font='14px Arial';ctx.textAlign='center';ctx.fillText(opt.text,x+112,y+130);
 });
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(dir+'yard.png',Buffer.from(sheet,'base64'));
 await p.selectOption('#yard-product','100');await click('yard-buy');
 assert.equal(await money(),before-95);assert(await p.isDisabled('#yard-buy'));
 await p.getByText('Käännä 90°',{exact:true}).click();await click('yard-buy');
 assert.equal(await money(),before-95);
 await p.screenshot({path:dir+'yard-ui.png'});
 await p.reload();await wait();
 assert(await p.evaluate(()=>{const l=level.userData.lots[0],o=lotDeed(l).yard[0],q=yardPoint(l,o.slot);return o.id===100&&o.turn===1&&l.yardItems.size===1&&blocked(q.x,q.y)&&!blocked(l.door.x,l.door.y)}));
 await shop();
 await p.selectOption('#yard-slot','1');await p.selectOption('#yard-product','86');await click('yard-buy');
 assert.equal(await money(),before-139);
 await p.getByText('Käy pihassa',{exact:true}).click();
 await p.evaluate(()=>{cam.pitch=.51;cam.dist=11});
 await p.waitForFunction(()=>!paused&&cam.reach>8);
 await p.screenshot({path:dir+'yard-outside.png'});
 await shop();await p.selectOption('#yard-slot',slot);await click('yard-sell');
 assert.equal(await money(),before-92);
 assert(await p.evaluate(()=>level.userData.lots[0].yardItems.size===1));
 await p.evaluate(()=>player.money=0);await p.selectOption('#yard-product','101');assert(await p.isDisabled('#yard-buy'));
 assert.deepEqual(errors,[]);console.log('OK yard');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
